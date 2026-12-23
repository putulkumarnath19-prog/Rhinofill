import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  FolderLock,
  Globe,
  Image as ImageIcon,
  Lock,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { ExamPresetKey, VaultData } from '../types/vault';
import { formatKB } from '../utils/imageEngine';
import { EXAM_PRESETS } from '../utils/presets';
import { validateVaultProfile } from '../utils/validator';
import { RhinoMark } from './RhinoLogo';

interface DashboardViewProps {
  vault: VaultData;
  hasPin: boolean;
  onNavigate: (
    tab: 'home' | 'dashboard' | 'vault' | 'resizer' | 'simulator' | 'extension'
  ) => void;
  onOpenPreset: (preset: ExamPresetKey) => void;
  onLoadSample: () => void;
  onOpenSecurity: () => void;
  onDownloadStandalone: () => void;
}

export function DashboardView({
  vault,
  hasPin,
  onNavigate,
  onOpenPreset,
  onLoadSample,
  onOpenSecurity,
  onDownloadStandalone,
}: DashboardViewProps) {
  const profileEntries = Object.values(vault.profile);
  const filledFields = profileEntries.filter((v) => v.trim().length > 0).length;
  const totalFields = profileEntries.length;
  const profilePct = Math.round((filledFields / totalFields) * 100);

  const docsList = [
    {
      key: 'passportPhoto' as const,
      label: 'Passport Photo',
      doc: vault.documents.passportPhoto,
      hint: 'Required for all Assam & national forms',
    },
    {
      key: 'signature' as const,
      label: 'Signature Scan',
      doc: vault.documents.signature,
      hint: 'Blue/black ink on clean white sheet',
    },
    {
      key: 'marksheet' as const,
      label: '10th Marksheet / ID',
      doc: vault.documents.marksheet,
      hint: 'Quick reference for roll no. & DOB',
    },
  ];
  const uploadedDocs = docsList.filter((d) => Boolean(d.doc)).length;
  const validation = validateVaultProfile(vault);
  const overallReadyPct = validation.scorePct;

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - overallReadyPct / 100);

  const greetingName = vault.profile.fullName
    ? vault.profile.fullName.split(' ')[0]
    : 'Applicant';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Comfortable Forest-Teal Welcome Banner */}
      <section className="rounded-3xl bg-[#214443] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#F2AC29]">
            <RhinoMark className="h-5 w-5 text-[#F2AC29]" />
            <span>RHINO Dashboard · Assam &amp; National Exam Hub</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Nomoskar, {greetingName}.
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            {overallReadyPct >= 80
              ? 'Your local vault is ready! Format images for APSC, SLPRB, ADRE, NEET, or SSC — or use the RHINO Extension directly on government websites.'
              : 'Complete your one-time Master Vault once, or load sample student data to explore the resizer, portal simulator, and browser extension right away.'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('vault')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] text-[#162B2A] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FolderLock className="h-4 w-4" />
              <span>{filledFields > 0 ? 'Edit Master Vault' : 'Setup Master Vault'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('extension')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Puzzle className="h-4 w-4 text-[#F2AC29]" />
              <span>Use On Other Websites</span>
            </button>
            {filledFields === 0 && (
              <button
                type="button"
                onClick={onLoadSample}
                className="min-h-[44px] px-4 py-2 rounded-full border border-[#F2AC29]/50 text-[#F2AC29] hover:bg-[#F2AC29]/10 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Load Sample Data</span>
              </button>
            )}
          </div>
        </div>

        {/* Readiness Progress Ring */}
        <div className="flex items-center gap-5 bg-[#183231] border border-white/10 rounded-2xl p-4 sm:p-5 shrink-0">
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90">
              <circle
                cx="48"
                cy="48"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r={ringRadius}
                fill="none"
                stroke="#F2AC29"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-xl font-extrabold tabular-nums">
                {overallReadyPct}%
              </span>
              <span className="text-[10px] text-white/70">Ready</span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <p className="text-white/65">Profile Fields</p>
              <p className="font-mono font-semibold text-white tabular-nums">
                {filledFields}/{totalFields} saved ({profilePct}%)
              </p>
            </div>
            <div>
              <p className="text-white/65">Master Documents</p>
              <p className="font-mono font-semibold text-emerald-300 tabular-nums">
                {uploadedDocs}/3 uploaded
              </p>
            </div>
            <div>
              <p className="text-white/65">Profile Checks</p>
              <p
                className={`font-semibold inline-flex items-center gap-1 ${
                  validation.errors.length === 0 ? 'text-emerald-300' : 'text-[#F2AC29]'
                }`}
              >
                {validation.errors.length === 0 ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                <span>
                  {validation.errors.length === 0
                    ? `${validation.warnings.length} warning(s)`
                    : `${validation.errors.length} error(s)`}
                </span>
              </p>
            </div>
            <div>
              <p className="text-white/65">Vault Security</p>
              <p className="font-semibold text-[#F2AC29]">
                {hasPin ? '4-Digit PIN On' : 'PIN Optional'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Workspace Action Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('vault')}
          className="text-left rounded-2xl border border-[#DCE6E5] bg-white hover:border-[#214443] p-5 transition-colors space-y-3 cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-[#214443] text-white flex items-center justify-center">
            <FolderLock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-[#162B2A]">Master Vault</h2>
            <p className="text-xs text-[#536867] mt-1">
              {filledFields} of {totalFields} fields filled locally
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('resizer')}
          className="text-left rounded-2xl border border-[#DCE6E5] bg-white hover:border-[#214443] p-5 transition-colors space-y-3 cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-[#214443] text-white flex items-center justify-center">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-[#162B2A]">Exam Image Resizer</h2>
            <p className="text-xs text-[#536867] mt-1">
              6 presets · Exact px &amp; KB tuning
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('simulator')}
          className="text-left rounded-2xl border border-[#DCE6E5] bg-white hover:border-[#214443] p-5 transition-colors space-y-3 cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-[#214443] text-white flex items-center justify-center">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-[#162B2A]">Portal Simulator</h2>
            <p className="text-xs text-[#536867] mt-1">
              AI mapping, auto-attach &amp; submit gate
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('extension')}
          className="text-left rounded-2xl border border-[#F2AC29]/70 bg-[#FFFBF2] hover:border-[#E0991B] p-5 transition-colors space-y-3 cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-[#F2AC29] text-[#162B2A] flex items-center justify-center">
            <Puzzle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-[#162B2A]">Browser Extension v2</h2>
            <p className="text-xs text-[#536867] mt-1">
              Live sync &amp; cross-site AI autofill
            </p>
          </div>
        </button>
      </section>

      {/* Main 2-Column Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Assam & National Exam Presets */}
        <section className="lg:col-span-7 rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-[#162B2A]">
                Assam &amp; National Exam Presets
              </h2>
              <p className="text-xs text-[#536867] mt-0.5">
                Jump directly into your target portal&apos;s exact image specification.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resizer')}
              className="text-xs font-semibold text-[#214443] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {EXAM_PRESETS.map((preset) => (
              <div
                key={preset.key}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#162B2A]">
                      {preset.title}
                    </span>
                    <span className="text-[11px] font-medium text-[#536867]">
                      · {preset.region}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#536867] mt-0.5 truncate">
                    {preset.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPreset(preset.key)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#E8F0F0] hover:bg-[#214443] text-[#214443] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 w-fit cursor-pointer"
                >
                  <span>Format</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Document Readiness & Privacy Controls */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <h2 className="font-display text-base font-bold text-[#162B2A]">
                Document Readiness
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('vault')}
                className="text-xs font-semibold text-[#214443] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Manage</span>
              </button>
            </div>

            <div className="space-y-3.5">
              {docsList.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center gap-3.5 py-2 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  {item.doc ? (
                    <img
                      src={item.doc.dataUrl}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-xl border border-slate-200 object-cover bg-slate-50 shrink-0"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#162B2A]">{item.label}</p>
                    <p className="text-xs text-[#536867] truncate">
                      {item.doc
                        ? `${item.doc.width}×${item.doc.height} px · ${formatKB(item.doc.sizeBytes)}`
                        : item.hint}
                    </p>
                  </div>

                  {item.doc ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400 shrink-0">Pending</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#162B2A]">
              Local Privacy &amp; Offline Tools
            </h2>
            <p className="text-xs text-[#536867] leading-relaxed">
              {vault.updatedAt
                ? `Last saved on this device at ${new Date(vault.updatedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}. Zero external requests made.`
                : 'All profile records stay inside browser localStorage only.'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenSecurity}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-[#DCE6E5] hover:border-[#214443] text-xs font-semibold text-[#162B2A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-[#214443]" />
                <span>{hasPin ? 'PIN & Backup' : 'Set PIN Lock'}</span>
              </button>
              <button
                type="button"
                onClick={onDownloadStandalone}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-[#214443] hover:bg-[#183231] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Offline HTML</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
