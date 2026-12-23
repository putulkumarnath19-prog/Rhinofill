import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Puzzle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { VaultData } from '../types/vault';
import {
  buildExtensionFiles,
  createZipBlob,
  generateAutofillBookmarklet,
} from '../utils/extensionBuilder';
import { validateVaultProfile } from '../utils/validator';
import { RhinoMark } from './RhinoLogo';

interface ExtensionHubTabProps {
  vault: VaultData;
  onLoadSample: () => void;
  onGoToVault: () => void;
}

interface ParsedSnippetMapping {
  fieldLabel: string;
  vaultKey: string;
  confidence: number;
  reason: string;
}

export function ExtensionHubTab({
  vault,
  onLoadSample,
  onGoToVault,
}: ExtensionHubTabProps) {
  const [includeAadhaar, setIncludeAadhaar] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [extensionDetected, setExtensionDetected] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // AI HTML / Form Field Analyzer state
  const [snippetInput, setSnippetInput] = useState(
    `Applicant's Pita's Full Name\nMata's Name\nDate of Birth (DD/MM/YYYY)\nPermanent Zilla / Dist.\nHSLC / Matriculation Roll No\nHS / 10+2 Aggregate Percentage\nPassport Size Photograph (210x270 px, 20-50 KB)\nSpecimen Signature (180x60 px, 10-30 KB)\nSecurity Captcha Code`
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    detectedPortal: string;
    mappings: ParsedSnippetMapping[];
  } | null>(null);

  const serverOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const validation = useMemo(() => validateVaultProfile(vault), [vault]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window || !event.data) return;
      if (event.data.type === 'RHINO_EXTENSION_READY') {
        setExtensionDetected(true);
      } else if (event.data.type === 'RHINO_VAULT_SYNC_ACK') {
        setExtensionDetected(true);
        setLastSyncedAt(event.data.syncedAt || new Date().toISOString());
        setStatusNotice('Live vault synced directly into the installed RHINO browser extension!');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const bookmarkletHref = useMemo(
    () => generateAutofillBookmarklet(vault.profile, includeAadhaar),
    [vault.profile, includeAadhaar]
  );

  const extensionFiles = useMemo(
    () => buildExtensionFiles(vault.profile, vault.documents, includeAadhaar, serverOrigin),
    [vault.profile, vault.documents, includeAadhaar, serverOrigin]
  );

  const filledCount = Object.values(vault.profile).filter((v) => v.trim().length > 0).length;

  function triggerLiveSync() {
    window.postMessage(
      {
        type: 'RHINO_VAULT_SYNC',
        serverOrigin,
        payload: {
          profile: {
            ...vault.profile,
            aadhaarNumber: includeAadhaar ? vault.profile.aadhaarNumber : '',
          },
          documents: {
            passportPhoto: vault.documents.passportPhoto?.dataUrl || '',
            signature: vault.documents.signature?.dataUrl || '',
            marksheet: vault.documents.marksheet?.dataUrl || '',
          },
        },
      },
      '*'
    );
    if (!extensionDetected) {
      setStatusNotice(
        'Sync broadcast sent. Install rhino-assam-extension.zip once in chrome://extensions for live automatic syncing.'
      );
    }
  }

  function triggerCopy(key: string, text: string, label: string) {
    void navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setStatusNotice(`Copied ${label} to clipboard.`);
      setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 2000);
    });
  }

  function downloadExtensionZip() {
    const zipBlob = createZipBlob(extensionFiles);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rhino-assam-extension.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusNotice(
      'Downloaded RHINO v2.0 extension ZIP (AI recognition + auto file resize & attach + submit guard).'
    );
  }

  function downloadSingleFile(fileName: string, content: string) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusNotice(`Downloaded ${fileName}.`);
  }

  async function handleAnalyzeSnippet() {
    setAnalyzing(true);
    setAiError(null);
    setAiResult(null);
    try {
      const resp = await fetch('/api/ai/parse-html-snippet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: snippetInput }),
      });
      const data = (await resp.json()) as {
        detectedPortal?: string;
        mappings?: ParsedSnippetMapping[];
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'AI analysis request failed.');
      }
      setAiResult({
        detectedPortal: data.detectedPortal || 'Analyzed Portal Form',
        mappings: Array.isArray(data.mappings) ? data.mappings : [],
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI field recognizer.');
    } finally {
      setAnalyzing(false);
    }
  }

  const copyHelperFields: { key: string; label: string; value: string }[] = [
    { key: 'fullName', label: 'Full Name', value: vault.profile.fullName },
    { key: 'fatherName', label: "Father's Name", value: vault.profile.fatherName },
    { key: 'motherName', label: "Mother's Name", value: vault.profile.motherName },
    { key: 'dob', label: 'Date of Birth', value: vault.profile.dob },
    { key: 'mobile', label: 'Mobile', value: vault.profile.mobile },
    { key: 'email', label: 'Email', value: vault.profile.email },
    { key: 'permanentAddress', label: 'Address', value: vault.profile.permanentAddress },
    { key: 'district', label: 'District', value: vault.profile.district },
    { key: 'state', label: 'State', value: vault.profile.state },
    { key: 'pinCode', label: 'PIN Code', value: vault.profile.pinCode },
    { key: 'tenthRollNo', label: '10th Roll No', value: vault.profile.tenthRollNo },
    { key: 'tenthPercentage', label: '10th %', value: vault.profile.tenthPercentage },
    { key: 'twelfthRollNo', label: '12th Roll No', value: vault.profile.twelfthRollNo },
    { key: 'twelfthPercentage', label: '12th %', value: vault.profile.twelfthPercentage },
  ];

  const supportedSites = [
    { name: 'APSC Recruitment', url: 'apscrecruitment.in' },
    { name: 'SLPRB Assam Police', url: 'slprbassam.in' },
    { name: 'ADRE / SEBA Online', url: 'site.sebaonline.org' },
    { name: 'NTA NEET UG', url: 'examinationservices.nic.in' },
    { name: 'SSC Official Portal', url: 'ssc.gov.in' },
    { name: 'UPSC Online', url: 'upsconline.nic.in' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#DCE6E5] pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#214443] mb-1">
            <Puzzle className="h-4 w-4 text-[#F2AC29]" />
            <span>Cross-Website Autofill · Extension v2.0</span>
          </div>
          <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#162B2A] tracking-tight">
            Use RHINO On Other Websites
          </h1>
          <p className="mt-1 text-sm text-[#536867]">
            Real Manifest V3 browser extension with live vault sync, Gemini AI field recognition, automatic document resizing &amp; attachment, and submit confirmation.
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 rounded-xl border border-[#DCE6E5] bg-white px-3.5 py-2.5 text-xs font-medium text-[#162B2A] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={includeAadhaar}
            onChange={(e) => setIncludeAadhaar(e.target.checked)}
            className="h-4 w-4 accent-[#214443] rounded"
          />
          <span>Include Aadhaar in extension pack</span>
        </label>
      </div>

      {/* Profile Validation Check Before Syncing/Exporting */}
      {validation.errors.length > 0 && (
        <div className="rounded-2xl border border-[#F2AC29]/70 bg-[#FFFBF2] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-bold text-[#162B2A]">
              Profile validation found {validation.errors.length} required field(s) missing before external autofill
            </p>
            <p className="text-xs text-[#536867]">
              Complete your vault or load sample Assam student data so your Extension &amp; Bookmarklet fill cleanly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadSample}
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] text-[#162B2A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load Sample Data</span>
            </button>
            <button
              type="button"
              onClick={onGoToVault}
              className="min-h-[42px] px-4 py-2 rounded-full border border-[#214443] text-[#214443] text-xs font-semibold cursor-pointer"
            >
              Fix in Vault
            </button>
          </div>
        </div>
      )}

      {statusNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-900 flex items-center gap-2.5"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Two Main Cross-Site Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Method 1: Real Manifest V3 Browser Extension v2.0 */}
        <section className="rounded-3xl bg-[#214443] text-white p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="h-12 w-12 rounded-2xl bg-[#F2AC29] text-[#162B2A] flex items-center justify-center">
                <Puzzle className="h-5 w-5" />
              </div>
              <span className="text-xs font-mono text-[#F2AC29]">
                {extensionDetected ? 'Extension Connected' : 'Manifest V3 · v2.0'}
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold">
                1. Installable Chrome / Edge / Brave Extension
              </h2>
              <p className="text-xs sm:text-sm text-white/80 mt-1.5 leading-relaxed">
                Includes AI field recognition, automatic document selection &amp; Canvas resizing into real file inputs via DataTransfer, live app sync, and a Confirm-Before-Submit overlay on every external portal.
              </p>
            </div>

            <ol className="space-y-2 text-xs text-white/85 bg-[#183231] border border-white/10 rounded-2xl p-4">
              <li>
                <span className="font-mono text-[#F2AC29] mr-2">01.</span>
                Download and unzip <strong className="text-white">rhino-assam-extension.zip</strong>.
              </li>
              <li>
                <span className="font-mono text-[#F2AC29] mr-2">02.</span>
                Open <span className="font-mono text-white">chrome://extensions</span> → turn ON <strong className="text-white">Developer mode</strong>.
              </li>
              <li>
                <span className="font-mono text-[#F2AC29] mr-2">03.</span>
                Click <strong className="text-white">Load unpacked</strong> → select the extracted folder.
              </li>
            </ol>
          </div>

          <div className="space-y-3 pt-2 border-t border-white/15">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={downloadExtensionZip}
                className="min-h-[46px] px-4 py-2.5 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] text-[#162B2A] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Extension (.zip)</span>
              </button>
              <button
                type="button"
                onClick={triggerLiveSync}
                className="min-h-[46px] px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Sync Live to Extension</span>
              </button>
            </div>

            {lastSyncedAt && (
              <p className="text-[11px] text-emerald-300 font-mono">
                Last synced to extension: {new Date(lastSyncedAt).toLocaleTimeString()}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/75">
              <span>Files:</span>
              {Object.keys(extensionFiles).map((fname) => (
                <button
                  key={fname}
                  type="button"
                  onClick={() => downloadSingleFile(fname, extensionFiles[fname])}
                  className="underline hover:text-[#F2AC29] font-mono cursor-pointer"
                >
                  {fname}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Method 2: Instant Bookmarklet (Zero Install!) */}
        <section className="rhino-corner-card p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="h-12 w-12 rounded-2xl bg-[#214443] text-white flex items-center justify-center">
                <Bookmark className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-emerald-700">Zero Install</span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-[#162B2A]">
                2. Drag-to-Bookmarks Autofill Button
              </h2>
              <p className="text-xs sm:text-sm text-[#536867] mt-1.5 leading-relaxed">
                Works on any browser immediately without developer mode. Drag the golden button to your bookmarks bar and click it on any exam form to autofill fields and activate the submit confirmation guard.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F6F9F9] border border-[#DCE6E5] p-5 flex flex-col items-center justify-center gap-3 text-center">
              <a
                href={bookmarkletHref}
                onClick={(e) => {
                  e.preventDefault();
                  setStatusNotice(
                    'Drag this button directly onto your browser bookmarks bar — or use "Copy Bookmarklet Code" below.'
                  );
                }}
                draggable
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] text-[#162B2A] font-display text-sm font-extrabold shadow-md inline-flex items-center gap-2 cursor-grab active:cursor-grabbing"
              >
                <RhinoMark className="h-5 w-5 text-[#162B2A]" />
                <span>RHINO Autofill</span>
              </a>
              <p className="text-[11px] text-[#536867]">
                ↑ Drag to Bookmarks Bar (press <span className="font-mono">Ctrl+Shift+B</span> if hidden)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => triggerCopy('bookmarklet', bookmarkletHref, 'Bookmarklet code')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#214443] hover:bg-[#183231] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedKey === 'bookmarklet' ? (
                <Check className="h-4 w-4 text-[#F2AC29]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copiedKey === 'bookmarklet' ? 'Copied!' : 'Copy Bookmarklet Code'}</span>
            </button>
            <span className="text-[11px] text-[#536867] font-mono tabular-nums">
              {filledCount} fields · Submit Guard Included
            </span>
          </div>
        </section>
      </div>

      {/* AI Form Field Recognizer Sandbox */}
      <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-[#214443]" />
              <h2 className="font-display text-base font-bold text-[#162B2A]">
                AI Field Recognizer (Test Any Unfamiliar Portal Form)
              </h2>
            </div>
            <p className="text-xs text-[#536867] mt-1">
              Paste raw HTML or labels from any portal below. Only field labels are sent to Gemini AI — your personal values never leave your device.
            </p>
          </div>
          <button
            type="button"
            disabled={analyzing || !snippetInput.trim()}
            onClick={() => void handleAnalyzeSnippet()}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#214443] hover:bg-[#183231] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-60 cursor-pointer"
          >
            {analyzing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#F2AC29]" />
            )}
            <span>{analyzing ? 'Analyzing with AI...' : 'Analyze Fields with AI'}</span>
          </button>
        </div>

        <textarea
          value={snippetInput}
          onChange={(e) => setSnippetInput(e.target.value)}
          rows={5}
          placeholder="Paste form HTML (<label>, <input>) or one field label per line..."
          className="w-full rounded-xl border border-[#CBD8D7] bg-[#F6F9F9] p-3.5 text-xs font-mono text-[#162B2A] focus:border-[#214443] focus:outline-none focus:ring-2 focus:ring-[#214443]/15"
        />

        {aiError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#162B2A]">
                Detected: {aiResult.detectedPortal}
              </span>
              <span className="font-mono text-[#536867]">
                {aiResult.mappings.length} fields classified by Gemini AI
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#DCE6E5]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F6F9F9] text-[#536867] border-b border-[#DCE6E5]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Portal Field Label</th>
                    <th className="py-2.5 px-3 font-semibold">Mapped RHINO Key</th>
                    <th className="py-2.5 px-3 font-semibold">Confidence</th>
                    <th className="py-2.5 px-3 font-semibold">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {aiResult.mappings.map((m, idx) => (
                    <tr key={`${m.fieldLabel}-${idx}`} className="bg-white">
                      <td className="py-2.5 px-3 font-medium text-[#162B2A]">{m.fieldLabel}</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-emerald-700">
                        {m.vaultKey === 'ignore' ? (
                          <span className="text-slate-400">skip (user input)</span>
                        ) : (
                          m.vaultKey
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-[#536867]">
                        {Math.round(m.confidence * 100)}%
                      </td>
                      <td className="py-2.5 px-3 text-[#536867]">{m.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Supported Portals List */}
      <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#214443]" />
          <h2 className="font-display text-base font-bold text-[#162B2A]">
            Portal Compatibility
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {supportedSites.map((site) => (
            <div
              key={site.url}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE6E5] bg-[#F6F9F9] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#162B2A] truncate">{site.name}</p>
                <p className="text-[11px] font-mono text-[#536867] truncate">{site.url}</p>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-[#536867] shrink-0" />
            </div>
          ))}
        </div>
      </section>

      {/* One-Click Copy Helper Bar */}
      <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6 space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="font-display text-base font-bold text-[#162B2A]">
            Quick Copy-Paste Helper (For Strict Portals)
          </h2>
          <p className="text-xs text-[#536867] mt-0.5">
            If any government website blocks scripts, tap any field below to copy its exact value immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {copyHelperFields.map((item) => {
            const isEmpty = !item.value.trim();
            return (
              <button
                key={item.key}
                type="button"
                disabled={isEmpty}
                onClick={() => triggerCopy(item.key, item.value, item.label)}
                className={`text-left min-h-[54px] rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                  isEmpty
                    ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                    : 'border-[#DCE6E5] bg-white hover:border-[#214443] text-[#162B2A] cursor-pointer'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#536867]">{item.label}</p>
                  <p className="text-xs font-mono font-semibold truncate mt-0.5">
                    {item.value || 'Not saved yet'}
                  </p>
                </div>
                {!isEmpty &&
                  (copiedKey === item.key ? (
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#536867] shrink-0" />
                  ))}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
