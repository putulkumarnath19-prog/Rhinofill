import type { DocSourceKey, ImageSpec, StoredDocument, VaultDocuments } from '../types/vault';

export type AutoDocKind = 'passportPhoto' | 'signature' | 'marksheet' | 'unknown';

export interface DetectedFileRequirement {
  docKind: AutoDocKind;
  width: number;
  height: number;
  minKB: number;
  maxKB: number;
  fitMode: 'cover' | 'contain';
  confidence: number;
  rationale: string;
}

/**
 * Inspects a portal file-upload slot's label/hint text (and optional AI override)
 * to automatically choose the right master document and extract pixel & KB bounds.
 */
export function detectDocumentRequirement(
  hintText: string,
  fallbackKind?: AutoDocKind,
  overrides?: { width?: number; height?: number; minKB?: number; maxKB?: number }
): DetectedFileRequirement {
  const lower = hintText.toLowerCase();

  let docKind: AutoDocKind = fallbackKind || 'unknown';
  let rationale = 'Matched using portal upload label';
  let confidence = 0.86;

  if (/sign|signature|autograph|specimen/.test(lower)) {
    docKind = 'signature';
    rationale = 'Detected signature upload slot — keeping full stroke width in contain mode';
    confidence = 0.96;
  } else if (/marksheet|certificate|hslc|10th|matric|id proof|admit|pdf/.test(lower)) {
    docKind = 'marksheet';
    rationale = 'Detected marksheet / HSLC certificate / ID proof upload slot';
    confidence = 0.91;
  } else if (/photo|photograph|passport|postcard|portrait|picture|pic|image/.test(lower)) {
    docKind = 'passportPhoto';
    rationale = 'Detected passport photograph slot — framing face upper-center in cover mode';
    confidence = 0.95;
  }

  // Default exam-safe bounds per detected document type
  const defaults =
    docKind === 'signature'
      ? { width: 140, height: 60, minKB: 5, maxKB: 30, fitMode: 'contain' as const }
      : docKind === 'marksheet'
      ? { width: 640, height: 840, minKB: 20, maxKB: 250, fitMode: 'contain' as const }
      : { width: 210, height: 270, minKB: 15, maxKB: 100, fitMode: 'cover' as const };

  // Parse pixel dimensions like "210x270", "200 × 230 px", "320*400"
  let width = overrides?.width || defaults.width;
  let height = overrides?.height || defaults.height;
  const dimMatch = hintText.match(/(\d{2,4})\s*[x×*]\s*(\d{2,4})/i);
  if (dimMatch && !overrides?.width && !overrides?.height) {
    const w = Number(dimMatch[1]);
    const h = Number(dimMatch[2]);
    if (w >= 40 && w <= 2000 && h >= 40 && h <= 2000) {
      width = w;
      height = h;
      rationale += ` · parsed ${w}×${h} px`;
    }
  }

  // Parse KB range like "20-50 KB", "10 to 200KB", or "max 45 KB"
  let minKB = overrides?.minKB || defaults.minKB;
  let maxKB = overrides?.maxKB || defaults.maxKB;
  const rangeMatch = hintText.match(/(\d{1,3})\s*(?:[-–—]|to)\s*(\d{1,4})\s*kb/i);
  if (rangeMatch && !overrides?.minKB && !overrides?.maxKB) {
    const lo = Number(rangeMatch[1]);
    const hi = Number(rangeMatch[2]);
    if (lo > 0 && hi > lo && hi <= 2000) {
      minKB = lo;
      maxKB = hi;
      rationale += ` · parsed ${lo}–${hi} KB`;
    }
  } else {
    const maxMatch = hintText.match(/(?:max|upto|up to|below|under)\s*(\d{1,4})\s*kb/i);
    if (maxMatch && !overrides?.maxKB) {
      const hi = Number(maxMatch[1]);
      if (hi >= 5 && hi <= 2000) {
        maxKB = hi;
        minKB = Math.min(minKB, Math.max(2, Math.round(hi * 0.2)));
        rationale += ` · parsed max ${hi} KB`;
      }
    }
  }

  return {
    docKind,
    width,
    height,
    minKB,
    maxKB,
    fitMode: defaults.fitMode,
    confidence,
    rationale,
  };
}

export function getMasterDocByKind(
  documents: VaultDocuments,
  kind: AutoDocKind
): StoredDocument | null {
  if (kind === 'passportPhoto') return documents.passportPhoto;
  if (kind === 'signature') return documents.signature;
  if (kind === 'marksheet') return documents.marksheet;
  return null;
}

export function toImageSpec(
  req: DetectedFileRequirement,
  id: string,
  label: string
): ImageSpec {
  const sourceDoc: DocSourceKey =
    req.docKind === 'signature' ? 'signature' : 'passportPhoto';
  return {
    id,
    label,
    sourceDoc,
    fitMode: req.fitMode,
    width: req.width,
    height: req.height,
    minKB: req.minKB,
    maxKB: req.maxKB,
    format: 'JPG',
    downloadName: `RHINO_${req.docKind}_${req.width}x${req.height}.jpg`,
    note: `${req.width}×${req.height} px · ${req.minKB}–${req.maxKB} KB JPG`,
  };
}

/**
 * Converts a resized Blob into a real File object and attempts to attach it
 * to a DOM <input type="file"> element via the standard DataTransfer API.
 */
export function attachBlobToFileInput(
  input: HTMLInputElement | null,
  blob: Blob,
  fileName: string
): boolean {
  if (!input || typeof DataTransfer === 'undefined') return false;
  try {
    const file = new File([blob], fileName, {
      type: blob.type || 'image/jpeg',
      lastModified: Date.now(),
    });
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  } catch {
    return false;
  }
}
