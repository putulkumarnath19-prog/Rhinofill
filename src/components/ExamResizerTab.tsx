import { useEffect, useState } from 'react';
import { CheckCircle2, Download, RefreshCw, SlidersHorizontal } from 'lucide-react';
import type { ExamPresetKey, ProcessedImageResult, VaultDocuments } from '../types/vault';
import { formatKB, processImageToSpec } from '../utils/imageEngine';
import {
  DEFAULT_CUSTOM_SETTINGS,
  EXAM_PRESETS,
  getSpecsForPreset,
  type CustomPortalSettings,
} from '../utils/presets';

interface ExamResizerTabProps {
  documents: VaultDocuments;
  initialPreset?: ExamPresetKey;
  onGoToVault: () => void;
  onLoadSample: () => void;
}

export function ExamResizerTab({
  documents,
  initialPreset = 'apsc',
  onGoToVault,
  onLoadSample,
}: ExamResizerTabProps) {
  const [preset, setPreset] = useState<ExamPresetKey>(initialPreset);
  const [customSettings, setCustomSettings] = useState<CustomPortalSettings>(DEFAULT_CUSTOM_SETTINGS);
  const [results, setResults] = useState<ProcessedImageResult[]>([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setPreset(initialPreset);
  }, [initialPreset]);

  const specs = getSpecsForPreset(preset, customSettings);

  useEffect(() => {
    let cancelled = false;

    async function runEngine() {
      const specsToProcess = getSpecsForPreset(preset, customSettings);
      const runnable = specsToProcess.filter((spec) => Boolean(documents[spec.sourceDoc]));

      if (runnable.length === 0) {
        setResults([]);
        return;
      }

      setProcessing(true);
      try {
        const computed = await Promise.all(
          runnable.map((spec) => processImageToSpec(documents[spec.sourceDoc]!.dataUrl, spec))
        );
        if (!cancelled) {
          setResults(computed);
        }
      } finally {
        if (!cancelled) {
          setProcessing(false);
        }
      }
    }

    void runEngine();
    return () => {
      cancelled = true;
    };
  }, [preset, customSettings, documents.passportPhoto, documents.signature]);

  function handleDownload(result: ProcessedImageResult) {
    const link = document.createElement('a');
    link.href = result.dataUrl;
    link.download = result.spec.downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleDownloadAll() {
    results.forEach((item, idx) => {
      setTimeout(() => handleDownload(item), idx * 140);
    });
  }

  const activeMeta = EXAM_PRESETS.find((p) => p.key === preset) || EXAM_PRESETS[0];
  const missingBoth = !documents.passportPhoto && !documents.signature;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#DCE6E5] pb-5">
        <div>
          <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#162B2A] tracking-tight">
            RHINO Smart Exam Image Resizer
          </h1>
          <p className="mt-1 text-sm text-[#536867]">
            Client-side HTML5 Canvas calibration for APSC, SLPRB Assam, ADRE, NEET UG, SSC &amp; UPSC exact KB bounds.
          </p>
        </div>

        {results.length > 1 && (
          <button
            type="button"
            onClick={handleDownloadAll}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#214443] text-white text-xs font-semibold hover:bg-[#183231] transition-colors inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download All ({results.length})</span>
          </button>
        )}
      </div>

      {/* Preset Selector Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {EXAM_PRESETS.map((item) => {
          const isActive = preset === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setPreset(item.key)}
              className={`text-left rounded-2xl border p-4 transition-colors min-h-[96px] cursor-pointer ${
                isActive
                  ? 'border-[#214443] bg-[#214443] text-white'
                  : 'border-[#DCE6E5] bg-white text-[#162B2A] hover:border-[#214443]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base font-bold">{item.title}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? 'text-[#F2AC29]' : 'text-[#536867]'
                  }`}
                >
                  {isActive ? 'Active' : item.region}
                </span>
              </div>
              <p className={`mt-1 text-xs ${isActive ? 'text-white/75' : 'text-[#536867]'}`}>
                {item.authority}
              </p>
              <p
                className={`mt-2 text-xs font-mono tabular-nums ${
                  isActive ? 'text-[#F2AC29]' : 'text-[#162B2A]/80'
                }`}
              >
                {item.summary}
              </p>
            </button>
          );
        })}
      </section>

      {/* Custom Portal Sliders */}
      {preset === 'assam_custom' && (
        <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3.5 mb-5">
            <SlidersHorizontal className="h-4 w-4 text-[#214443]" />
            <h2 className="font-display text-base font-bold text-[#162B2A]">
              Custom Assam / University Portal Dimensions &amp; KB Limits
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#162B2A]">Photograph Rules</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-pw" className="block text-xs font-medium text-[#536867] mb-1">
                    Width (px)
                  </label>
                  <input
                    id="custom-pw"
                    type="number"
                    min={100}
                    max={1200}
                    value={customSettings.photoWidth}
                    onChange={(e) =>
                      setCustomSettings((s) => ({
                        ...s,
                        photoWidth: Math.max(80, Math.min(1200, Number(e.target.value) || 200)),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#CBD8D7] px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="custom-ph" className="block text-xs font-medium text-[#536867] mb-1">
                    Height (px)
                  </label>
                  <input
                    id="custom-ph"
                    type="number"
                    min={100}
                    max={1500}
                    value={customSettings.photoHeight}
                    onChange={(e) =>
                      setCustomSettings((s) => ({
                        ...s,
                        photoHeight: Math.max(80, Math.min(1500, Number(e.target.value) || 250)),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#CBD8D7] px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="custom-pkb" className="font-medium text-[#536867]">
                    Max Photo File Size
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#214443]">
                    {customSettings.photoMaxKB} KB max
                  </span>
                </div>
                <input
                  id="custom-pkb"
                  type="range"
                  min={15}
                  max={300}
                  step={5}
                  value={customSettings.photoMaxKB}
                  onChange={(e) =>
                    setCustomSettings((s) => ({ ...s, photoMaxKB: Number(e.target.value) }))
                  }
                  className="w-full accent-[#214443] h-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#162B2A]">Signature Rules</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-sw" className="block text-xs font-medium text-[#536867] mb-1">
                    Width (px)
                  </label>
                  <input
                    id="custom-sw"
                    type="number"
                    min={80}
                    max={800}
                    value={customSettings.sigWidth}
                    onChange={(e) =>
                      setCustomSettings((s) => ({
                        ...s,
                        sigWidth: Math.max(60, Math.min(800, Number(e.target.value) || 140)),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#CBD8D7] px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="custom-sh" className="block text-xs font-medium text-[#536867] mb-1">
                    Height (px)
                  </label>
                  <input
                    id="custom-sh"
                    type="number"
                    min={40}
                    max={400}
                    value={customSettings.sigHeight}
                    onChange={(e) =>
                      setCustomSettings((s) => ({
                        ...s,
                        sigHeight: Math.max(40, Math.min(400, Number(e.target.value) || 60)),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#CBD8D7] px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="custom-skb" className="font-medium text-[#536867]">
                    Max Signature File Size
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#214443]">
                    {customSettings.sigMaxKB} KB max
                  </span>
                </div>
                <input
                  id="custom-skb"
                  type="range"
                  min={10}
                  max={150}
                  step={5}
                  value={customSettings.sigMaxKB}
                  onChange={(e) =>
                    setCustomSettings((s) => ({ ...s, sigMaxKB: Number(e.target.value) }))
                  }
                  className="w-full accent-[#214443] h-2 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {missingBoth ? (
        <div className="rounded-2xl border border-[#DCE6E5] bg-white p-8 text-center space-y-4">
          <h2 className="font-display text-lg font-bold text-[#162B2A]">
            No Master Photo or Signature Found in RHINO Vault
          </h2>
          <p className="text-sm text-[#536867] max-w-md mx-auto">
            Upload your Passport Photo and Signature in the Master Vault tab, or load sample Assam student data to preview automatic {activeMeta.title} formatting immediately.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLoadSample}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F2AC29] text-[#162B2A] text-xs font-bold hover:bg-[#E0991B] transition-colors cursor-pointer"
            >
              Load Sample Student Data
            </button>
            <button
              type="button"
              onClick={onGoToVault}
              className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#214443] bg-white text-[#214443] text-xs font-semibold hover:bg-[#E8F0F0] transition-colors cursor-pointer"
            >
              Open Master Vault
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {specs.map((spec) => {
            const sourceDoc = documents[spec.sourceDoc];
            const result = results.find((r) => r.spec.id === spec.id);

            return (
              <article
                key={spec.id}
                className="rhino-corner-card p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#162B2A]">
                        {spec.label}
                      </h3>
                      <p className="text-xs text-[#536867] mt-0.5">{spec.note}</p>
                    </div>
                    {processing && (
                      <RefreshCw className="h-4 w-4 text-[#214443] animate-spin shrink-0" />
                    )}
                  </div>

                  <div className="rounded-xl border border-[#DCE6E5] bg-[#F6F9F9] p-4 flex items-center justify-center min-h-[190px]">
                    {result ? (
                      <img
                        src={result.dataUrl}
                        alt={spec.label}
                        referrerPolicy="no-referrer"
                        className="max-h-[168px] max-w-full rounded border border-slate-200 bg-white object-contain"
                      />
                    ) : (
                      <div className="text-center space-y-2">
                        <p className="text-xs text-[#536867]">
                          {spec.sourceDoc === 'passportPhoto'
                            ? 'Passport photo not uploaded yet'
                            : 'Signature scan not uploaded yet'}
                        </p>
                        <button
                          type="button"
                          onClick={onGoToVault}
                          className="text-xs font-bold text-[#214443] hover:underline cursor-pointer"
                        >
                          Upload in Master Vault
                        </button>
                      </div>
                    )}
                  </div>

                  <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 border-t border-slate-100 pt-3.5 text-xs">
                    <div>
                      <dt className="text-[#536867]">Required Size</dt>
                      <dd className="font-mono tabular-nums font-semibold text-[#162B2A] mt-0.5">
                        {spec.width}×{spec.height} px · {spec.minKB}–{spec.maxKB} KB
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#536867]">Original Source</dt>
                      <dd className="font-mono tabular-nums text-[#536867] mt-0.5">
                        {sourceDoc
                          ? `${sourceDoc.width}×${sourceDoc.height} · ${formatKB(sourceDoc.sizeBytes)}`
                          : 'Missing'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#536867]">Formatted Output</dt>
                      <dd className="font-mono tabular-nums font-semibold text-emerald-700 mt-0.5">
                        {result ? `${spec.width}×${spec.height} px · ${result.sizeKB} KB` : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#536867]">Calibration</dt>
                      <dd className="font-mono tabular-nums text-[#536867] mt-0.5">
                        {result ? `JPG Q${result.quality}% · ${result.elapsedMs}ms` : '—'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  {result ? (
                    <>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          result.withinRange ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{result.withinRange ? 'Spec Verified' : 'Closest Fit'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownload(result)}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#214443] text-white text-xs font-semibold hover:bg-[#183231] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">Waiting for source upload</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
