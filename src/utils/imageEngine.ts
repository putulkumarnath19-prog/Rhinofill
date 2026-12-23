import type { ImageSpec, ProcessedImageResult } from '../types/vault';

export function formatKB(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function loadImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = dataUrl;
  });
}

export async function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  const img = await loadImageElement(dataUrl);
  return { width: img.naturalWidth || img.width, height: img.naturalHeight || img.height };
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas failed to export JPEG blob'));
        }
      },
      'image/jpeg',
      quality
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read blob'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Inserts standard JPEG COM (0xFF 0xFE) comment marker segments if a small-dimension
 * image (e.g. 140x60 signature) at max JPEG quality is still slightly below minKB.
 */
async function padJpegToMinBytes(blob: Blob, minBytes: number): Promise<Blob> {
  if (blob.size >= minBytes) return blob;
  const buffer = new Uint8Array(await blob.arrayBuffer());
  // Verify JPEG SOI marker (0xFF 0xD8)
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return blob;
  }

  let needed = minBytes - buffer.length + 128; // Aim slightly inside the valid range
  const chunks: Uint8Array[] = [];
  chunks.push(buffer.slice(0, 2)); // SOI

  while (needed > 0) {
    // Each COM segment payload up to 65000 bytes (+ 4 bytes header)
    const payloadSize = Math.min(65000, Math.max(16, needed - 4));
    const segmentLengthField = payloadSize + 2;
    const segment = new Uint8Array(4 + payloadSize);
    segment[0] = 0xff;
    segment[1] = 0xfe;
    segment[2] = (segmentLengthField >> 8) & 0xff;
    segment[3] = segmentLengthField & 0xff;
    segment.fill(0x20, 4); // harmless whitespace padding inside comment marker
    chunks.push(segment);
    needed -= segment.length;
  }

  chunks.push(buffer.slice(2));
  return new Blob(chunks as BlobPart[], { type: 'image/jpeg' });
}

export async function processImageToSpec(
  sourceDataUrl: string,
  spec: ImageSpec
): Promise<ProcessedImageResult> {
  const t0 = performance.now();
  const img = await loadImageElement(sourceDataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  // Always fill crisp white matte background so PNG transparency converts cleanly to JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, spec.width, spec.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const targetRatio = spec.width / spec.height;
  const srcRatio = srcW / srcH;

  if (spec.fitMode === 'cover') {
    let drawW = spec.width;
    let drawH = spec.height;
    let offsetX = 0;
    let offsetY = 0;

    if (srcRatio > targetRatio) {
      drawH = spec.height;
      drawW = srcW * (spec.height / srcH);
      offsetX = (spec.width - drawW) / 2;
    } else {
      drawW = spec.width;
      drawH = srcH * (spec.width / srcW);
      // Slight upper bias (0.28) keeps heads/faces nicely framed in passport photos
      offsetY = (spec.height - drawH) * 0.28;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  } else {
    // 'contain' mode for signatures / documents so zero strokes clip
    const padding = Math.round(Math.min(spec.width, spec.height) * 0.06);
    const availW = Math.max(10, spec.width - padding * 2);
    const availH = Math.max(10, spec.height - padding * 2);
    const scale = Math.min(availW / srcW, availH / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const offsetX = (spec.width - drawW) / 2;
    const offsetY = (spec.height - drawH) / 2;
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }

  const minBytes = Math.round(spec.minKB * 1024);
  const maxBytes = Math.round(spec.maxKB * 1024);

  let low = 0.05;
  let high = 0.98;
  let bestQuality = 0.9;
  let bestBlob = await canvasToJpegBlob(canvas, bestQuality);

  if (bestBlob.size > maxBytes || bestBlob.size < minBytes) {
    // Binary search JPEG quality from 0.05 to 0.98
    let fallbackBlob = bestBlob;
    let fallbackQuality = bestQuality;

    for (let i = 0; i < 10; i++) {
      const mid = Number(((low + high) / 2).toFixed(3));
      const candidate = await canvasToJpegBlob(canvas, mid);

      if (candidate.size >= minBytes && candidate.size <= maxBytes) {
        bestBlob = candidate;
        bestQuality = mid;
        // Prefer higher quality while still comfortably under maxBytes
        low = mid;
      } else if (candidate.size > maxBytes) {
        high = mid;
        fallbackBlob = candidate;
        fallbackQuality = mid;
      } else {
        low = mid;
        if (candidate.size <= maxBytes) {
          fallbackBlob = candidate;
          fallbackQuality = mid;
        }
      }
    }

    if (bestBlob.size > maxBytes || bestBlob.size < minBytes) {
      bestBlob = fallbackBlob;
      bestQuality = fallbackQuality;
    }

    // If still above maxBytes at lowest quality, test quality = 0.02
    if (bestBlob.size > maxBytes) {
      const minQBlob = await canvasToJpegBlob(canvas, 0.02);
      if (minQBlob.size < bestBlob.size) {
        bestBlob = minQBlob;
        bestQuality = 0.02;
      }
    }

    // If still below minBytes even at high quality, test quality = 1.0 then pad safely via COM segment
    if (bestBlob.size < minBytes) {
      const maxQBlob = await canvasToJpegBlob(canvas, 1.0);
      if (maxQBlob.size <= maxBytes) {
        bestBlob = maxQBlob;
        bestQuality = 1.0;
      }
      if (bestBlob.size < minBytes) {
        bestBlob = await padJpegToMinBytes(bestBlob, minBytes);
      }
    }
  }

  const dataUrl = await blobToDataUrl(bestBlob);
  const elapsedMs = Math.max(12, Math.round(performance.now() - t0));
  const sizeKB = Number((bestBlob.size / 1024).toFixed(1));

  return {
    spec,
    dataUrl,
    blob: bestBlob,
    sizeBytes: bestBlob.size,
    sizeKB,
    quality: Math.round(bestQuality * 100),
    withinRange: bestBlob.size >= minBytes && bestBlob.size <= maxBytes,
    elapsedMs,
  };
}
