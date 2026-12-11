import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import {
  DailySalesRecord,
  PRODUCT_LIST,
  ProductId,
  formatRupiah,
} from '../types/game';

interface SalesAnalyticsPanelProps {
  currentDay: number;
  dayRevenue: number;
  dayExpenses: number;
  dayOperatingCost?: number;
  dayCustomersServed?: number;
  dayProductSales: Record<ProductId, number>;
  salesHistory: DailySalesRecord[];
  compact?: boolean;
  onGoToStock?: () => void;
}

interface ProductChartRow {
  id: ProductId;
  name: string;
  fullName: string;
  sold: number;
  sharePct: number;
  color: string;
  categoryLabel: string;
}

interface TrendChartRow {
  label: string;
  day: number;
  revenue: number;
  netProfit: number;
  itemsSold: number;
  isLive: boolean;
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: ProductChartRow | TrendChartRow;
}

function ProductTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as ProductChartRow | undefined;
  if (!row) return null;

  return (
    <div className="rounded-lg border border-stone-700 bg-stone-950/95 px-3 py-2 text-xs text-stone-100 shadow-xl">
      <div className="font-semibold text-white">{row.fullName}</div>
      <div className="mt-0.5 text-[11px] text-stone-400">{row.categoryLabel}</div>
      <div className="mt-1.5 flex items-center justify-between gap-4 font-mono-num">
        <span className="text-stone-300">Terjual</span>
        <span className="font-bold text-emerald-400">
          {row.sold} pcs ({row.sharePct}%)
        </span>
      </div>
    </div>
  );
}

function TrendTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as TrendChartRow | undefined;
  if (!row) return null;

  return (
    <div className="rounded-lg border border-stone-700 bg-stone-950/95 px-3 py-2 text-xs text-stone-100 shadow-xl">
      <div className="font-semibold text-white">
        Hari ke-{row.day} {row.isLive ? '(Berjalan)' : ''}
      </div>
      <div className="mt-1.5 space-y-1 font-mono-num">
        <div className="flex items-center justify-between gap-4">
          <span className="text-stone-400">Pendapatan</span>
          <span className="font-semibold text-emerald-400">{formatRupiah(row.revenue)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-stone-400">Laba Bersih</span>
          <span
            className={`font-semibold ${
              row.netProfit >= 0 ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {row.netProfit >= 0 ? '+' : ''}
            {formatRupiah(row.netProfit)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-stone-400">Total Terjual</span>
          <span className="font-semibold text-stone-200">{row.itemsSold} pcs</span>
        </div>
      </div>
    </div>
  );
}

function formatCompactRupiah(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}rb`;
  return `${sign}${abs}`;
}

export function SalesAnalyticsPanel({
  currentDay,
  dayRevenue,
  dayExpenses,
  dayOperatingCost = 0,
  dayProductSales,
  salesHistory,
  compact = false,
  onGoToStock,
}: SalesAnalyticsPanelProps) {
  const [range, setRange] = useState<'daily' | 'weekly'>('daily');
  const [compactView, setCompactView] = useState<'products' | 'trend'>('products');

  const combinedDays = useMemo<TrendChartRow[]>(() => {
    const map = new Map<number, DailySalesRecord>();
    salesHistory.forEach((rec) => {
      map.set(rec.day, rec);
    });

    const todayInHistory = map.has(currentDay);
    if (!todayInHistory) {
      const todayItems = Object.values(dayProductSales).reduce((acc, n) => acc + n, 0);
      map.set(currentDay, {
        day: currentDay,
        revenue: dayRevenue,
        expenses: dayExpenses,
        operatingCost: dayOperatingCost,
        netProfit: dayRevenue - dayExpenses - dayOperatingCost,
        customersServed: 0,
        itemsSold: todayItems,
        productSales: { ...dayProductSales },
      });
    }

    return Array.from(map.values())
      .sort((a, b) => a.day - b.day)
      .slice(-7)
      .map((rec) => ({
        label: `H${rec.day}`,
        day: rec.day,
        revenue: rec.revenue,
        netProfit: rec.netProfit,
        itemsSold: rec.itemsSold,
        isLive: rec.day === currentDay && !todayInHistory,
      }));
  }, [currentDay, dayExpenses, dayOperatingCost, dayProductSales, dayRevenue, salesHistory]);

  const weeklyRecords = useMemo<DailySalesRecord[]>(() => {
    const map = new Map<number, DailySalesRecord>();
    salesHistory.forEach((rec) => map.set(rec.day, rec));
    if (!map.has(currentDay)) {
      const todayItems = Object.values(dayProductSales).reduce((acc, n) => acc + n, 0);
      map.set(currentDay, {
        day: currentDay,
        revenue: dayRevenue,
        expenses: dayExpenses,
        operatingCost: dayOperatingCost,
        netProfit: dayRevenue - dayExpenses - dayOperatingCost,
        customersServed: 0,
        itemsSold: todayItems,
        productSales: { ...dayProductSales },
      });
    }
    return Array.from(map.values())
      .sort((a, b) => a.day - b.day)
      .slice(-7);
  }, [currentDay, dayExpenses, dayOperatingCost, dayProductSales, dayRevenue, salesHistory]);

  const activeProductStats = useMemo(() => {
    const counts: Record<string, number> = {};
    if (range === 'daily') {
      PRODUCT_LIST.forEach((p) => {
        counts[p.id] = dayProductSales[p.id] ?? 0;
      });
    } else {
      PRODUCT_LIST.forEach((p) => {
        counts[p.id] = 0;
      });
      weeklyRecords.forEach((rec) => {
        PRODUCT_LIST.forEach((p) => {
          counts[p.id] += rec.productSales?.[p.id] ?? 0;
        });
      });
    }

    const totalSold = Object.values(counts).reduce((acc, n) => acc + n, 0);
    const rows: ProductChartRow[] = PRODUCT_LIST.map((p) => {
      const sold = counts[p.id] ?? 0;
      return {
        id: p.id,
        name: p.shortName,
        fullName: p.name,
        sold,
        sharePct: totalSold > 0 ? Math.round((sold / totalSold) * 100) : 0,
        color: p.primaryColor,
        categoryLabel:
          p.category === 'fruit'
            ? 'Buah Segar'
            : p.category === 'fridge'
              ? 'Minuman Kulkas'
              : 'Produk Umum',
      };
    })
      .filter((r) => r.sold > 0)
      .sort((a, b) => b.sold - a.sold);

    return {
      totalSold,
      topProduct: rows[0] ?? null,
      rows: compact ? rows.slice(0, 6) : rows,
    };
  }, [compact, dayProductSales, range, weeklyRecords]);

  const periodRevenue = useMemo(() => {
    if (range === 'daily') return dayRevenue;
    return weeklyRecords.reduce((acc, r) => acc + r.revenue, 0);
  }, [dayRevenue, range, weeklyRecords]);

  if (compact) {
    const hasTrendData = combinedDays.length > 0 && combinedDays.some((d) => d.revenue > 0 || d.itemsSold > 0);
    return (
      <div className="mt-4 border-t border-stone-800 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-white">
              {compactView === 'products' ? 'Produk Paling Laku Hari Ini' : 'Tren Penjualan 7 Hari'}
            </div>
            <div className="text-[11px] text-stone-400">
              {compactView === 'products'
                ? activeProductStats.topProduct
                  ? `Terlaris: ${activeProductStats.topProduct.name} (${activeProductStats.topProduct.sold} pcs)`
                  : 'Belum ada barang terjual hari ini'
                : `${combinedDays.length} hari tercatat`}
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-stone-950 p-1">
            <button
              type="button"
              onClick={() => setCompactView('products')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                compactView === 'products'
                  ? 'bg-emerald-600 text-white'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              Produk Terlaris
            </button>
            <button
              type="button"
              onClick={() => setCompactView('trend')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                compactView === 'trend'
                  ? 'bg-emerald-600 text-white'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              Tren Harian
            </button>
          </div>
        </div>

        <div className="mt-3 h-[170px] w-full min-w-0">
          {compactView === 'products' ? (
            activeProductStats.rows.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeProductStats.rows}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#292524" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#a8a29e', fontSize: 11 }}
                    axisLine={{ stroke: '#44403c' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={86}
                    tick={{ fill: '#e7e5e4', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ProductTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="sold" radius={[0, 4, 4, 0]} maxBarSize={18}>
                    {activeProductStats.rows.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-stone-800/80 bg-stone-950/40 px-4 text-center text-xs text-stone-400">
                Belum ada transaksi penjualan hari ini.
              </div>
            )
          ) : hasTrendData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={combinedDays} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="summaryRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#a8a29e', fontSize: 11 }}
                  axisLine={{ stroke: '#44403c' }}
                  tickLine={false}
                />
                <YAxis
                  width={48}
                  tickFormatter={formatCompactRupiah}
                  tick={{ fill: '#a8a29e', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<TrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#summaryRevFill)"
                />
                <Area
                  type="monotone"
                  dataKey="netProfit"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl border border-stone-800/80 bg-stone-950/40 px-4 text-center text-xs text-stone-400">
              Tren harian akan muncul setelah ada penjualan.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Range Switcher + Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800/80 bg-stone-900/80 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-1 rounded-lg bg-stone-950 p-1">
          <button
            type="button"
            onClick={() => setRange('daily')}
            className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              range === 'daily'
                ? 'bg-emerald-600 text-white'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            Harian (Hari ke-{currentDay})
          </button>
          <button
            type="button"
            onClick={() => setRange('weekly')}
            className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              range === 'weekly'
                ? 'bg-emerald-600 text-white'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            Mingguan (7 Hari)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
          <span>
            Terjual:{' '}
            <strong className="font-mono-num text-stone-100">
              {activeProductStats.totalSold} pcs
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Omzet:{' '}
            <strong className="font-mono-num text-emerald-400">
              {formatRupiah(periodRevenue)}
            </strong>
          </span>
          {activeProductStats.topProduct && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Terlaris:{' '}
                <strong className="text-amber-300">
                  {activeProductStats.topProduct.name} ({activeProductStats.topProduct.sold} pcs)
                </strong>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Charts Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-6">
        {/* Section 1: Best Selling Products Bar Chart */}
        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white">
                <BarChart3 className="h-4 w-4 text-emerald-400" />
                <span>
                  {range === 'daily'
                    ? `Produk Paling Laku · Hari ke-${currentDay}`
                    : 'Produk Paling Laku · 7 Hari Terakhir'}
                </span>
              </h3>
              <p className="text-xs text-stone-400">
                Urutan produk berdasarkan jumlah unit terjual untuk menentukan prioritas restok.
              </p>
            </div>
          </div>

          {activeProductStats.rows.length > 0 ? (
            <div className="h-[225px] w-full min-w-0 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeProductStats.rows}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#292524" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#a8a29e', fontSize: 11 }}
                    axisLine={{ stroke: '#44403c' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={96}
                    tick={{ fill: '#e7e5e4', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ProductTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="sold" radius={[0, 6, 6, 0]} maxBarSize={22}>
                    {activeProductStats.rows.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-2 flex flex-col items-center justify-center rounded-xl border border-stone-800 bg-stone-950/40 px-4 py-8 text-center">
              <p className="text-sm font-medium text-stone-300">
                Belum ada produk yang terjual pada periode ini.
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Pajang stok di rak dan layani pelanggan di kasir untuk melihat grafik produk terlaris.
              </p>
              {onGoToStock && (
                <button
                  type="button"
                  onClick={onGoToStock}
                  className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  Cek Stok Grosir
                </button>
              )}
            </div>
          )}
        </section>

        {/* Section 2: Multi-day Revenue & Net Profit Trend */}
        <section className="border-t border-stone-800 pt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white">
                <TrendingUp className="h-4 w-4 text-amber-300" />
                <span>Tren Pendapatan & Laba Bersih (7 Hari Terakhir)</span>
              </h3>
              <p className="text-xs text-stone-400">
                Garis hijau menampilkan omzet kotor; garis kuning menampilkan laba bersih setelah modal stok & listrik/sewa.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-stone-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-emerald-500" />
                Pendapatan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-amber-400" />
                Laba Bersih
              </span>
            </div>
          </div>

          <div className="h-[205px] w-full min-w-0 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={combinedDays} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                <defs>
                  <linearGradient id="pcRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#a8a29e', fontSize: 11 }}
                  axisLine={{ stroke: '#44403c' }}
                  tickLine={false}
                />
                <YAxis
                  width={56}
                  tickFormatter={formatCompactRupiah}
                  tick={{ fill: '#a8a29e', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<TrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2.2}
                  fill="url(#pcRevFill)"
                />
                <Area
                  type="monotone"
                  dataKey="netProfit"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
