import { useCallback, useEffect, useState } from 'react';
import { Check, CreditCard, Delete, RotateCcw, X } from 'lucide-react';
import { soundFX } from '../game/audio';
import { CheckoutDisplayState, formatRupiah } from '../types/game';

interface CardTerminalModalProps {
  checkout: CheckoutDisplayState;
  onConfirm: () => void;
  onClose: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'] as const;

export function CardTerminalModal({ checkout, onConfirm, onClose }: CardTerminalModalProps) {
  const [inputDigits, setInputDigits] = useState<string>('');

  const totalAmount = checkout.totalAmount;
  const enteredAmount = inputDigits.length > 0 ? Number(inputDigits) : 0;
  const diff = totalAmount - enteredAmount;
  const isExact = enteredAmount > 0 && diff === 0;

  const appendDigits = useCallback((digits: string) => {
    soundFX.playKeypadBeep();
    setInputDigits((prev) => {
      if (prev === '0') {
        return digits === '000' ? '0' : digits;
      }
      const next = prev + digits;
      if (next.length > 9) return prev;
      return next;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    soundFX.playKeypadBeep();
    setInputDigits((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    soundFX.playKeypadBeep();
    setInputDigits('');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendDigits(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter' && isExact) {
        e.preventDefault();
        onConfirm();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigits, handleBackspace, handleClear, isExact, onConfirm]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-950/80 p-3 sm:p-4 safe-overlay-bottom">
      <div className="max-h-[calc(100dvh-5.5rem)] sm:max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-700/70 bg-stone-900 text-stone-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-stone-400 truncate">
                Mesin EDC / Kartu ATM · {checkout.customerName}
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Masukkan Nominal Belanja
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup mesin EDC"
            className="flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-6">
          {/* Left: Itemized Customer Receipt */}
          <div className="flex flex-col justify-between rounded-xl border border-stone-800 bg-stone-950/70 p-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                Rincian Belanja
              </div>
              <div className="mt-3 space-y-2 border-y border-stone-800 py-3">
                {checkout.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <span className="text-stone-200 truncate">{item.name}</span>
                    <span className="font-mono-num font-semibold text-stone-100 shrink-0">
                      {formatRupiah(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-medium text-stone-400">Total Tagihan</span>
              <span className="font-mono-num text-lg font-bold text-amber-300">
                {formatRupiah(totalAmount)}
              </span>
            </div>
          </div>

          {/* Right: Interactive EDC Screen & Numeric Keypad */}
          <div className="flex flex-col rounded-xl border border-stone-700/80 bg-stone-950 p-3.5 shadow-inner">
            {/* EDC Backlit LCD Display */}
            <div className="rounded-lg border border-sky-500/30 bg-slate-900 p-3">
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider text-sky-300">
                <span>TERMINAL EDC BANK</span>
                <span>TAP / CHIP</span>
              </div>
              <div className="mt-1.5 font-mono-num text-2xl font-bold tracking-tight text-white">
                {formatRupiah(enteredAmount)}
              </div>
              <div
                className={`mt-1 text-xs font-semibold ${
                  isExact
                    ? 'text-emerald-400'
                    : enteredAmount === 0
                      ? 'text-stone-400'
                      : diff > 0
                        ? 'text-amber-300'
                        : 'text-rose-400'
                }`}
              >
                {isExact
                  ? 'Nominal Sesuai — Siap Proses'
                  : enteredAmount === 0
                    ? 'Ketik total harga barang di keypad'
                    : diff > 0
                      ? `Kurang ${formatRupiah(diff)}`
                      : `Kelebihan ${formatRupiah(Math.abs(diff))}`}
              </div>
            </div>

            {/* Tactile Numeric Keypad */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {KEYPAD_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => appendDigits(key)}
                  className="flex h-12 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 font-mono-num text-base font-bold text-white transition-transform hover:bg-stone-700 active:scale-95"
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Hapus satu digit"
                className="flex h-12 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-600/20 text-amber-300 transition-transform hover:bg-amber-600/30 active:scale-95"
              >
                <Delete className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800 px-3 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={!isExact}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
              >
                <Check className="h-4 w-4" />
                <span>Proses Kartu</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
