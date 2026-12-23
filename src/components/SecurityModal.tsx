import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Download,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { PinMeta, VaultData } from '../types/vault';
import { createPinMeta, decryptVaultBackup, encryptVaultBackup } from '../utils/crypto';
import { buildStandaloneHtml } from '../utils/standaloneHtml';

interface SecurityModalProps {
  open: boolean;
  onClose: () => void;
  vault: VaultData;
  pinMeta: PinMeta | null;
  onSetPin: (meta: PinMeta | null) => void;
  onLockNow: () => void;
  onImportVault: (imported: VaultData) => void;
  onClearAllData: () => void;
}

export function SecurityModal({
  open,
  onClose,
  vault,
  pinMeta,
  onSetPin,
  onLockNow,
  onImportVault,
  onClearAllData,
}: SecurityModalProps) {
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [exportPass, setExportPass] = useState('');
  const [importPass, setImportPass] = useState('');
  const [selectedBackupText, setSelectedBackupText] = useState<string | null>(null);
  const [selectedBackupName, setSelectedBackupName] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  async function handleSavePin(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!/^\d{4}$/.test(newPin)) {
      setFeedback({ type: 'err', text: 'PIN must be exactly 4 numeric digits.' });
      return;
    }
    if (newPin !== confirmPin) {
      setFeedback({ type: 'err', text: 'PIN confirmation does not match.' });
      return;
    }
    const meta = await createPinMeta(newPin);
    onSetPin(meta);
    setNewPin('');
    setConfirmPin('');
    setFeedback({ type: 'ok', text: '4-digit PIN lock enabled on this device.' });
  }

  async function handleExportEncrypted(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      const jsonBundle = await encryptVaultBackup(vault, exportPass);
      const blob = new Blob([jsonBundle], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `formflow-encrypted-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportPass('');
      setFeedback({ type: 'ok', text: 'AES-256-GCM encrypted backup exported.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to encrypt backup.',
      });
    }
  }

  async function handleBackupFilePick(file: File | undefined) {
    if (!file) return;
    setFeedback(null);
    const text = await file.text();
    setSelectedBackupText(text);
    setSelectedBackupName(file.name);
  }

  async function handleImportEncrypted(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!selectedBackupText) {
      setFeedback({ type: 'err', text: 'Choose a .json backup file first.' });
      return;
    }
    try {
      const decrypted = await decryptVaultBackup(selectedBackupText, importPass);
      onImportVault(decrypted);
      setImportPass('');
      setSelectedBackupText(null);
      setSelectedBackupName(null);
      setFeedback({ type: 'ok', text: 'Encrypted backup decrypted and restored locally.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Decryption failed.',
      });
    }
  }

  function handleDownloadStandaloneHtml() {
    const html = buildStandaloneHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rhino-assam-local.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'ok',
      text: 'Self-contained rhino-assam-local.html downloaded (zero dependencies).',
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Local Privacy, PIN Lock & Encrypted Backup"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#214443] text-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#F2AC29]" />
            <h2 className="font-display text-base sm:text-lg font-bold">
              RHINO Security, Backup &amp; Export
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close security modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {feedback && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
                feedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* 1. Optional 4-Digit PIN Lock */}
          <section className="rounded-2xl border border-[#DCE6E5] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#214443]" />
                <h3 className="font-display text-sm font-bold text-[#162B2A]">
                  On-Device 4-Digit PIN Lock
                </h3>
              </div>
              <span className="text-xs font-medium text-[#536867]">
                {pinMeta ? 'PIN Active' : 'Not Configured'}
              </span>
            </div>

            {pinMeta ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onLockNow();
                    onClose();
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#214443] text-white text-xs font-semibold hover:bg-[#183231] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  <span>Lock Vault Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetPin(null);
                    setFeedback({ type: 'ok', text: 'PIN lock removed.' });
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Disable PIN Lock
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSavePin(e)} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Enter 4-digit PIN"
                  className="min-h-[44px] rounded-xl border border-[#CBD8D7] px-3 py-2 text-sm font-mono tracking-widest"
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Confirm PIN"
                  className="min-h-[44px] rounded-xl border border-[#CBD8D7] px-3 py-2 text-sm font-mono tracking-widest"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#214443] text-white text-xs font-semibold hover:bg-[#183231] cursor-pointer"
                >
                  Enable PIN Lock
                </button>
              </form>
            )}
          </section>

          {/* 2. AES-GCM Encrypted Backup Export / Import */}
          <section className="rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-5">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                AES-256-GCM Encrypted Backup (.json)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Protected client-side using Web Crypto PBKDF2 + AES-GCM before saving to disk.
              </p>
            </div>

            <form
              onSubmit={(e) => void handleExportEncrypted(e)}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-4 border-b border-slate-100"
            >
              <input
                type="password"
                value={exportPass}
                onChange={(e) => setExportPass(e.target.value)}
                placeholder="Set backup passphrase (min 4 chars)"
                className="sm:col-span-2 min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-2"
              >
                <Download className="h-4 w-4" />
                <span>Export Backup</span>
              </button>
            </form>

            <form onSubmit={(e) => void handleImportEncrypted(e)} className="space-y-3">
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  void handleBackupFilePick(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center gap-2 truncate"
                >
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {selectedBackupName || 'Choose Backup .json'}
                  </span>
                </button>
                <input
                  type="password"
                  value={importPass}
                  onChange={(e) => setImportPass(e.target.value)}
                  placeholder="Enter backup passphrase"
                  className="min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-600"
                >
                  Import &amp; Restore
                </button>
              </div>
            </form>
          </section>

          {/* 3. Standalone Single-File HTML Export */}
          <section className="rounded-2xl border border-[#DCE6E5] bg-[#F6F9F9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[#214443]" />
                <h3 className="font-display text-sm font-bold text-[#162B2A]">
                  Standalone Single-File HTML Version
                </h3>
              </div>
              <p className="text-xs text-[#536867]">
                Download a complete, zero-dependency <span className="font-mono">rhino-assam-local.html</span> file using Tailwind CDN and vanilla JavaScript.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadStandaloneHtml}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#214443] text-white text-xs font-semibold hover:bg-[#183231] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download Offline HTML</span>
            </button>
          </section>

          {/* 4. Clear All Local Data */}
          <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 sm:p-5">
            {!confirmClear ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-sm font-bold text-rose-950">
                    Clear All Local Data
                  </h3>
                  <p className="text-xs text-rose-800 mt-0.5">
                    Erase profile details, uploaded photos, signatures, and PIN settings from this browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-300 bg-white text-rose-700 text-xs font-semibold hover:bg-rose-100 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Clear All Local Data</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-semibold text-rose-900">
                  Confirm permanent erasure of all localStorage vault records?
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmClear(false);
                      onClose();
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Yes, Erase Everything
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
