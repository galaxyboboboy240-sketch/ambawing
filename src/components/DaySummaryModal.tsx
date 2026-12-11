import { ArrowRight } from 'lucide-react';
import {
  DAILY_EVENT_BY_ID,
  DailySalesRecord,
  DaySummaryData,
  formatGameTime,
  formatRupiah,
} from '../types/game';
import { SalesAnalyticsPanel } from './SalesAnalyticsPanel';

interface DaySummaryModalProps {
  summary: DaySummaryData;
  minuteOfDay: number;
  salesHistory: DailySalesRecord[];
  onNextDay: () => void;
}

export function DaySummaryModal({
  summary,
  minuteOfDay,
  salesHistory,
  onNextDay,
}: DaySummaryModalProps) {
  const positive = summary.netProfit >= 0;
  const eventDef =
    (summary.dailyEvent ? DAILY_EVENT_BY_ID[summary.dailyEvent] : null) ??
    DAILY_EVENT_BY_ID.normal;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-950/85 p-3 sm:p-4 safe-overlay-bottom">
      <div className="max-h-[calc(100dvh-5.5rem)] sm:max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-700/70 bg-stone-900 p-5 text-stone-100 shadow-2xl sm:p-6">
        <div className="text-xs font-semibold text-emerald-400">
          Toko Tutup · {formatGameTime(minuteOfDay)} · {eventDef.name}
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-white">
          Laporan Hari ke-{summary.day}
        </h2>
        <p className="mt-1 text-xs text-stone-400">
          Ringkasan penjualan, belanja stok, dan tagihan operasional hari ini.
        </p>

        <div className="mt-4 space-y-2.5 border-y border-stone-800 py-3.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-stone-300">Pelanggan Dilayani</span>
            <span className="font-mono-num font-semibold text-white">
              {summary.customersServed} orang ({summary.itemsSold} item)
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-300">Rating & Level Toko</span>
            <span className="font-mono-num font-semibold text-amber-300">
              ★ {summary.storeRating.toFixed(1)} / 5.0 · Lv.{summary.storeLevel ?? 1}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-300">Total Pendapatan</span>
            <span className="font-mono-num font-semibold text-emerald-400">
              +{formatRupiah(summary.revenue)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-300">Belanja Stok, Lisensi & Rak</span>
            <span className="font-mono-num font-semibold text-rose-400">
              -{formatRupiah(summary.expenses)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-stone-300">Tagihan Listrik & Sewa</span>
            <span className="font-mono-num font-semibold text-amber-300">
              -{formatRupiah(summary.operatingCost)}
            </span>
          </div>
          {summary.staffWages > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-stone-300">Gaji Staf Gudang</span>
              <span className="font-mono-num font-semibold text-amber-300">
                -{formatRupiah(summary.staffWages)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-stone-800 pt-2.5">
            <span className="font-semibold text-white">Laba Bersih</span>
            <span
              className={`font-mono-num text-lg font-bold ${
                positive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {positive ? '+' : ''}
              {formatRupiah(summary.netProfit)}
            </span>
          </div>
        </div>

        <SalesAnalyticsPanel
          compact
          currentDay={summary.day}
          dayRevenue={summary.revenue}
          dayExpenses={summary.expenses}
          dayOperatingCost={summary.operatingCost}
          dayProductSales={summary.productSales}
          salesHistory={salesHistory}
        />

        <div className="mt-4 flex items-center justify-between border-t border-stone-800 pt-3.5 text-xs text-stone-400">
          <span>Saldo Toko Saat Ini</span>
          <span className="font-mono-num text-sm font-bold text-white">
            {formatRupiah(summary.endingBalance)}
          </span>
        </div>

        <button
          type="button"
          onClick={onNextDay}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 active:bg-emerald-700 whitespace-nowrap shrink-0"
        >
          <span>Lanjut Hari Berikutnya</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
