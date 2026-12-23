import { useState } from 'react';
import { Delete, ShieldAlert } from 'lucide-react';
import type { PinMeta } from '../types/vault';
import { verifyPin } from '../utils/crypto';
import { RhinoMark } from './RhinoLogo';

interface PinLockScreenProps {
  pinMeta: PinMeta;
  onUnlock: () => void;
  onResetAllData: () => void;
}

export function PinLockScreen({ pinMeta, onUnlock, onResetAllData }: PinLockScreenProps) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  async function handleDigitPress(d: string) {
    if (digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    setError(null);

    if (next.length === 4) {
      const valid = await verifyPin(next, pinMeta);
      if (valid) {
        onUnlock();
      } else {
        setError('Incorrect 4-digit PIN. Please try again.');
        setTimeout(() => setDigits(''), 250);
      }
    }
  }

  function handleBackspace() {
    setDigits((prev) => prev.slice(0, -1));
    setError(null);
  }

  return (
    <div className="min-h-screen bg-[#183231] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#214443] p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#183231] border border-[#F2AC29]/50 flex items-center justify-center text-[#F2AC29]">
            <RhinoMark className="h-9 w-9" />
          </div>
          <h1 className="font-display text-xl font-bold tracking-tight">RHINO Vault Locked</h1>
          <p className="text-xs text-white/75">
            Enter your 4-digit PIN to access your locally stored Assam exam documents.
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 py-2" aria-label="PIN progress">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border transition-all ${
                  filled
                    ? 'bg-[#F2AC29] border-[#F2AC29] scale-110'
                    : 'bg-[#183231] border-white/40'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p role="alert" className="text-center text-xs font-medium text-amber-300">
            {error}
          </p>
        )}

        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => void handleDigitPress(num)}
              className="min-h-[56px] rounded-2xl bg-[#183231] hover:bg-[#102423] border border-white/10 active:scale-[0.97] text-lg font-mono font-semibold text-white transition-all cursor-pointer"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => void handleDigitPress('0')}
            className="min-h-[56px] rounded-2xl bg-[#183231] hover:bg-[#102423] border border-white/10 active:scale-[0.97] text-lg font-mono font-semibold text-white transition-all cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete last digit"
            className="min-h-[56px] rounded-2xl bg-[#183231]/60 hover:bg-[#102423] border border-white/10 active:scale-[0.97] flex items-center justify-center text-white/80 transition-all cursor-pointer"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        <div className="border-t border-white/15 pt-4 text-center">
          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-4"
            >
              Forgot PIN? Wipe &amp; Reset Vault
            </button>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-rose-900/60 bg-rose-950/40 p-3">
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-rose-300">
                <ShieldAlert className="h-4 w-4" />
                <span>This permanently erases all local vault data.</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="min-h-[40px] rounded-lg bg-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onResetAllData}
                  className="min-h-[40px] rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Wipe All Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
