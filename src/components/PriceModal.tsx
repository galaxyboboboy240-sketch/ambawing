import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { PRODUCTS, ProductId, formatRupiah } from '../types/game';

interface PriceModalProps {
  productId: ProductId;
  initialPrice: number;
  marketPrice?: number;
  wholesaleBoxPrice?: number;
  onSave: (productId: ProductId, newPrice: number) => void;
  onClose: () => void;
}

export function PriceModal({
  productId,
  initialPrice,
  marketPrice,
  wholesaleBoxPrice,
  onSave,
  onClose,
}: PriceModalProps) {
  const def = PRODUCTS[productId];
  const [price, setPrice] = useState(initialPrice);
  const activeMarketPrice = marketPrice ?? def.basePrice;
  const activeBoxPrice = wholesaleBoxPrice ?? def.wholesaleBoxPrice;
  const unitCost = Math.round(activeBoxPrice / def.itemsPerBox);
  const margin = price - unitCost;
  const diffPct = Math.round(
    ((activeBoxPrice - def.wholesaleBoxPrice) / def.wholesaleBoxPrice) * 100
  );
  const marketDiffPct = Math.round(
    ((activeMarketPrice - def.basePrice) / def.basePrice) * 100
  );

  const updateClamped = (val: number) => {
    setPrice(Math.max(def.minPrice, Math.min(def.maxPrice, val)));
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-950/75 p-3 sm:p-4 safe-overlay-bottom">
      <div className="max-h-[calc(100dvh-5.5rem)] sm:max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-700/70 bg-stone-900 p-5 sm:p-6 text-stone-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-stone-400">Atur Harga Rak</div>
            <h2 className="font-display mt-0.5 text-xl font-bold text-white">
              {def.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-stone-800 py-3 text-xs text-stone-400">
          <span>
            Modal hari ini:{' '}
            <strong className="font-mono-num text-stone-200">{formatRupiah(unitCost)}</strong>
            {diffPct !== 0 && (
              <span
                className={`ml-1.5 font-mono-num font-semibold ${
                  diffPct < 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                ({diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`})
              </span>
            )}
          </span>
          <span>
            Rekomendasi:{' '}
            <strong className="font-mono-num text-sky-300">
              {formatRupiah(activeMarketPrice)}
            </strong>
            {marketDiffPct !== 0 && (
              <span
                className={`ml-1.5 font-mono-num font-semibold ${
                  marketDiffPct > 0 ? 'text-sky-300' : 'text-stone-400'
                }`}
              >
                ({marketDiffPct > 0 ? `+${marketDiffPct}%` : `${marketDiffPct}%`})
              </span>
            )}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => updateClamped(price - 500)}
            aria-label="Kurangi harga"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-800 text-white hover:bg-stone-700 active:scale-95"
          >
            <Minus className="h-4 w-4" />
          </button>
          <div className="text-center">
            <div
              className={`font-mono-num text-3xl font-bold ${
                price > activeMarketPrice ? 'text-rose-300' : 'text-amber-300'
              }`}
            >
              {formatRupiah(price)}
            </div>
            <div className={`mt-1 font-mono-num text-xs font-medium ${margin >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              Estimasi laba: {formatRupiah(margin)}/pcs
            </div>
            {price > activeMarketPrice ? (
              <div className="mt-1 text-xs font-medium text-rose-400">
                Melebihi rekomendasi (+{formatRupiah(price - activeMarketPrice)}) · Pembeli akan mengeluh!
              </div>
            ) : price <= activeMarketPrice * 0.85 ? (
              <div className="mt-1 text-xs font-medium text-emerald-400">
                Harga promo · Pembeli senang!
              </div>
            ) : (
              <div className="mt-1 text-xs text-stone-400">
                Sesuai rekomendasi harga pasar
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => updateClamped(price + 500)}
            aria-label="Tambah harga"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-700 bg-stone-800 text-white hover:bg-stone-700 active:scale-95"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <input
          type="range"
          min={def.minPrice}
          max={def.maxPrice}
          step={500}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          aria-label="Geser harga jual"
          className="mt-5 h-2.5 w-full cursor-pointer accent-emerald-500"
        />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setPrice(activeMarketPrice)}
            disabled={price === activeMarketPrice}
            className="min-h-[44px] rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            Pakai Rekomendasi
          </button>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-stone-700 bg-stone-800 px-4 py-2.5 text-sm font-medium text-stone-200 hover:bg-stone-700 whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(productId, price);
                onClose();
              }}
              className="min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              Simpan Harga
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
