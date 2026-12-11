import { useMemo, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { soundFX } from '../game/audio';
import { CheckoutDisplayState, formatRupiah } from '../types/game';

interface CashRegisterModalProps {
  checkout: CheckoutDisplayState;
  onConfirm: () => void;
  onClose: () => void;
}

interface Denomination {
  value: number;
  label: string;
  isCoin?: boolean;
  bgClass: string;
}

const DENOMINATIONS: Denomination[] = [
  { value: 50000, label: 'Rp 50.000', bgClass: 'bg-sky-700 border-sky-400/50 hover:bg-sky-600' },
  { value: 20000, label: 'Rp 20.000', bgClass: 'bg-emerald-700 border-emerald-400/50 hover:bg-emerald-600' },
  { value: 10000, label: 'Rp 10.000', bgClass: 'bg-purple-700 border-purple-400/50 hover:bg-purple-600' },
  { value: 5000, label: 'Rp 5.000', bgClass: 'bg-amber-700 border-amber-400/50 hover:bg-amber-600' },
  { value: 2000, label: 'Rp 2.000', bgClass: 'bg-stone-600 border-stone-400/50 hover:bg-stone-500' },
  { value: 1000, label: 'Rp 1.000', bgClass: 'bg-yellow-700 border-yellow-400/50 hover:bg-yellow-600' },
  { value: 500, label: 'Rp 500', isCoin: true, bgClass: 'bg-zinc-600 border-zinc-300/60 hover:bg-zinc-500' },
];

export function CashRegisterModal({ checkout, onConfirm, onClose }: CashRegisterModalProps) {
  const [selectedBills, setSelectedBills] = useState<number[]>([]);

  const totalAmount = checkout.totalAmount;
  const cashGiven = checkout.cashGiven;
  const changeDue = Math.max(0, cashGiven - totalAmount);

  const selectedTotal = useMemo(
    () => selectedBills.reduce((acc, v) => acc + v, 0),
    [selectedBills]
  );

  const diff = changeDue - selectedTotal;
  const isExact = diff === 0;

  const countsByValue = useMemo(() => {
    const map = new Map<number, number>();
    selectedBills.forEach((v) => {
      map.set(v, (map.get(v) ?? 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [selectedBills]);

  const handleAddBill = (value: number) => {
    soundFX.playClick();
    setSelectedBills((prev) => [...prev, value]);
  };

  const handleRemoveOne = (value: number) => {
    soundFX.playClick();
    setSelectedBills((prev) => {
      const idx = prev.indexOf(value);
      if (idx === -1) return prev;
      const next = [...prev];
      next.splice(idx, 1);
      return next;
    });
  };

  const handleReset = () => {
    soundFX.playClick();
    setSelectedBills([]);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-950/80 p-3 sm:p-4 safe-overlay-bottom">
      <div className="max-h-[calc(100dvh-5.5rem)] sm:max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-700/70 bg-stone-900 text-stone-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <div className="text-xs font-medium text-stone-400">
              Laci Kasir Tunai · {checkout.customerName}
            </div>
            <h2 className="font-display mt-0.5 text-base sm:text-lg font-bold text-white">
              Hitung Uang Kembalian
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup laci kasir"
            className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {/* 3-Column Transaction Math */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 border-b border-stone-800 pb-4 sm:pb-5">
            <div>
              <div className="text-[11px] sm:text-xs text-stone-400">Total Belanja</div>
              <div className="font-mono-num mt-1 text-sm sm:text-lg font-bold text-white">
                {formatRupiah(totalAmount)}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-xs text-stone-400">Uang Pelanggan</div>
              <div className="font-mono-num mt-1 text-sm sm:text-lg font-bold text-sky-400">
                {formatRupiah(cashGiven)}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-xs text-stone-400">Harus Kembali</div>
              <div className="font-mono-num mt-1 text-sm sm:text-lg font-bold text-amber-300">
                {formatRupiah(changeDue)}
              </div>
            </div>
          </div>

          {/* Selected Change Status & Tray */}
          <div className="mt-5 rounded-xl border border-stone-800 bg-stone-950/80 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-stone-400">Kembalian Dipilih</div>
                <div
                  className={`font-mono-num mt-0.5 text-2xl font-bold ${
                    isExact
                      ? 'text-emerald-400'
                      : selectedTotal > changeDue
                        ? 'text-rose-400'
                        : 'text-white'
                  }`}
                >
                  {formatRupiah(selectedTotal)}
                </div>
              </div>
              <div className="text-right">
                <div
                  className={`text-xs font-semibold ${
                    isExact
                      ? 'text-emerald-400'
                      : diff > 0
                        ? 'text-amber-300'
                        : 'text-rose-400'
                  }`}
                >
                  {isExact
                    ? 'Kembalian Pas'
                    : diff > 0
                      ? `Kurang ${formatRupiah(diff)}`
                      : `Kelebihan ${formatRupiah(Math.abs(diff))}`}
                </div>
                {selectedBills.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-stone-400 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Selected Tray Chips (Click to remove 1) */}
            {countsByValue.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-800 pt-3">
                {countsByValue.map(([val, qty]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleRemoveOne(val)}
                    title="Klik untuk kurangi 1 lembar/koin"
                    className="font-mono-num rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-200 hover:border-rose-500/50 hover:bg-stone-700"
                  >
                    {formatRupiah(val)} × {qty}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-3 border-t border-stone-800 pt-3 text-xs text-stone-500">
                {changeDue === 0
                  ? 'Uang pelanggan sudah pas (kembalian Rp 0).'
                  : 'Klik pecahan uang di bawah untuk menyiapkan kembalian.'}
              </div>
            )}
          </div>

          {/* Banknotes & Coins Grid */}
          <div className="mt-5">
            <div className="mb-2.5 text-xs font-medium text-stone-400">
              Pecahan Uang di Laci Kasir (Klik untuk tambah)
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 sm:grid-cols-4">
              {DENOMINATIONS.map((denom) => (
                <button
                  key={denom.value}
                  type="button"
                  onClick={() => handleAddBill(denom.value)}
                  className={`flex h-13 sm:h-14 items-center justify-center rounded-xl border text-center font-mono-num text-xs sm:text-sm font-bold text-white shadow-sm transition-transform active:scale-95 ${denom.bgClass}`}
                >
                  {denom.isCoin ? `Koin ${denom.label}` : denom.label}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-800 pt-4 sm:pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-stone-700 bg-stone-800 px-4 py-2.5 text-sm font-medium text-stone-200 hover:bg-stone-700 whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={!isExact}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap shrink-0"
            >
              <Check className="h-4 w-4" />
              <span>Berikan Kembalian</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
