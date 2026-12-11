import { useMemo, useState } from 'react';
import {
  Apple,
  ArrowUpCircle,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Flame,
  KeyRound,
  Layers,
  Lock,
  Maximize2,
  Minus,
  Move,
  Paintbrush,
  Pause,
  Percent,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Snowflake,
  Sparkles,
  Store,
  Sun,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  CASHIER_STAFF_CATALOG,
  CLEANING_STAFF_CATALOG,
  CashierStaffHudItem,
  CashierStaffId,
  CleaningStaffHudItem,
  CleaningStaffId,
  DAILY_EVENT_BY_ID,
  DIRT_VISITOR_THRESHOLD,
  DailyEventId,
  DailySalesRecord,
  DecorationId,
  FLOOR_THEMES,
  FRIDGE_PRODUCT_LIST,
  FRUIT_PRODUCT_LIST,
  FloorThemeId,
  GENERAL_PRODUCT_LIST,
  LICENSE_BY_ID,
  LicenseId,
  PRODUCT_LICENSES,
  PRODUCT_LIST,
  PRODUCT_TO_LICENSE,
  PRODUCTS,
  ProductDef,
  ProductId,
  SECOND_CHECKOUT_PRICE,
  STORE_DECORATIONS,
  STORE_EXPANSIONS,
  STORE_EXPANSION_LIST,
  ShelfCategory,
  ShelfStatusHud,
  ShelfTier,
  StoreExpansionLevel,
  WALL_THEMES,
  WAREHOUSE_STAFF_CATALOG,
  WallThemeId,
  WarehouseStaffHudItem,
  WarehouseStaffId,
  formatRupiah,
  getShelfCatalog,
  getShelfTiers,
  getShelfUpgradePrice,
  isProductFavoredByEvent,
  isProductUnlocked,
} from '../types/game';
import { SalesAnalyticsPanel } from './SalesAnalyticsPanel';

interface ComputerModalProps {
  balance: number;
  day: number;
  dailyEvent: DailyEventId;
  dayRevenue: number;
  dayExpenses: number;
  prices: Record<ProductId, number>;
  marketPrices: Record<ProductId, number>;
  wholesalePrices: Record<ProductId, number>;
  shelfStock: Record<ProductId, number>;
  warehouseBoxes: Record<ProductId, number>;
  dayProductSales: Record<ProductId, number>;
  salesHistory: DailySalesRecord[];
  shelves: ShelfStatusHud[];
  expansionLevel: StoreExpansionLevel;
  storeLevel: number;
  storeLevelCurrentXp: number;
  storeLevelNextXp: number;
  unlockedLicenses: LicenseId[];
  warehouseStaff: WarehouseStaffHudItem[];
  cleaningStaff: CleaningStaffHudItem[];
  cashierStaff: CashierStaffHudItem[];
  secondCheckoutOwned: boolean;
  dirtCount: number;
  totalCustomersEntered: number;
  storeName: string;
  floorTheme: FloorThemeId;
  wallTheme: WallThemeId;
  unlockedFloorThemes: FloorThemeId[];
  unlockedWallThemes: WallThemeId[];
  ownedDecorations: DecorationId[];
  activeDecorations: DecorationId[];
  ambianceBonus: number;
  onOrderBox?: (productId: ProductId) => void;
  onOrderBoxes: (items: { productId: ProductId; quantity: number }[]) => boolean;
  onChangePrice: (productId: ProductId, newPrice: number) => void;
  onBuyShelf: (tier: ShelfTier, category: ShelfCategory) => void;
  onUpgradeShelf: (bayIndex: number, targetTier: ShelfTier) => void;
  onStartMoveShelf: (bayIndex: number) => void;
  onResetLayout: () => void;
  onBuySecondCheckout: () => void;
  onRenameStore: (storeName: string) => void;
  onFloorTheme: (themeId: FloorThemeId) => void;
  onWallTheme: (themeId: WallThemeId) => void;
  onDecoration: (decorationId: DecorationId) => void;
  onExpandStore: () => void;
  onUnlockLicense: (licenseId: LicenseId) => void;
  onHireStaff: (staffId: WarehouseStaffId) => void;
  onToggleStaff: (staffId: WarehouseStaffId) => void;
  onDismissStaff: (staffId: WarehouseStaffId) => void;
  onHireCleaningStaff: (staffId: CleaningStaffId) => void;
  onToggleCleaningStaff: (staffId: CleaningStaffId) => void;
  onDismissCleaningStaff: (staffId: CleaningStaffId) => void;
  onHireCashierStaff: (staffId: CashierStaffId) => void;
  onToggleCashierStaff: (staffId: CashierStaffId) => void;
  onDismissCashierStaff: (staffId: CashierStaffId) => void;
  onClose: () => void;
}

export function ComputerModal({
  balance,
  day,
  dailyEvent,
  dayRevenue,
  dayExpenses,
  prices,
  marketPrices,
  wholesalePrices,
  shelfStock,
  warehouseBoxes,
  dayProductSales,
  salesHistory,
  shelves,
  expansionLevel,
  storeLevel,
  storeLevelCurrentXp,
  storeLevelNextXp,
  unlockedLicenses,
  warehouseStaff,
  cleaningStaff,
  cashierStaff,
  secondCheckoutOwned,
  dirtCount,
  totalCustomersEntered,
  storeName,
  floorTheme,
  wallTheme,
  unlockedFloorThemes,
  unlockedWallThemes,
  ownedDecorations,
  activeDecorations,
  ambianceBonus,
  onOrderBoxes,
  onChangePrice,
  onBuyShelf,
  onUpgradeShelf,
  onStartMoveShelf,
  onResetLayout,
  onBuySecondCheckout,
  onRenameStore,
  onFloorTheme,
  onWallTheme,
  onDecoration,
  onExpandStore,
  onUnlockLicense,
  onHireStaff,
  onToggleStaff,
  onDismissStaff,
  onHireCleaningStaff,
  onToggleCleaningStaff,
  onDismissCleaningStaff,
  onHireCashierStaff,
  onToggleCashierStaff,
  onDismissCashierStaff,
  onClose,
}: ComputerModalProps) {
  const [activeTab, setActiveTab] = useState<
    'stock' | 'licenses' | 'shelves' | 'decor' | 'expansion' | 'staff' | 'analytics'
  >('stock');
  const [stockCategory, setStockCategory] = useState<'all' | ShelfCategory>('general');
  const [stockFilter, setStockFilter] = useState<
    'all' | 'unlocked' | 'trending' | 'low' | 'empty' | 'discount' | 'market_up' | 'overpriced'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<Partial<Record<ProductId, number>>>({});
  const [cartExpanded, setCartExpanded] = useState(false);
  const [shelfCategory, setShelfCategory] = useState<ShelfCategory>('general');
  const [draftStoreName, setDraftStoreName] = useState(storeName);
  const dailyEventDef = DAILY_EVENT_BY_ID[dailyEvent] ?? DAILY_EVENT_BY_ID.normal;

  const unlockedShelves = shelves.filter((s) => (s.requiredExpansion ?? 0) <= expansionLevel);
  const totalEmptyBays = unlockedShelves.filter((s) => s.tier === null).length;
  const currentExpansionDef = STORE_EXPANSIONS[expansionLevel];
  const totalUnlockedProducts = PRODUCT_LIST.filter((p) =>
    isProductUnlocked(p.id, unlockedLicenses)
  ).length;
  const activeWarehouseCount = warehouseStaff.filter((s) => s.hired && s.active).length;
  const activeCleaningCount = cleaningStaff.filter((s) => s.hired && s.active).length;
  const activeCashierCount = cashierStaff.filter((s) => s.hired && s.active).length;
  const activeStaffCount = activeWarehouseCount + activeCleaningCount + activeCashierCount;
  const totalActiveDailyWages =
    warehouseStaff.reduce((sum, s) => sum + (s.hired && s.active ? s.dailyWage : 0), 0) +
    cleaningStaff.reduce((sum, s) => sum + (s.hired && s.active ? s.dailyWage : 0), 0) +
    cashierStaff.reduce((sum, s) => sum + (s.hired && s.active ? s.dailyWage : 0), 0);
  const availableLicensesCount = PRODUCT_LICENSES.filter(
    (lic) => !unlockedLicenses.includes(lic.id) && storeLevel >= lic.requiredLevel
  ).length;

  const categoryBaseProducts: ProductDef[] = useMemo(() => {
    if (stockCategory === 'all') return PRODUCT_LIST;
    if (stockCategory === 'fruit') return FRUIT_PRODUCT_LIST;
    if (stockCategory === 'fridge') return FRIDGE_PRODUCT_LIST;
    return GENERAL_PRODUCT_LIST;
  }, [stockCategory]);

  const installedCategorySet = useMemo(() => {
    const set = new Set<ShelfCategory>();
    for (const s of shelves) {
      if (s.tier !== null) set.add(s.category);
    }
    return set;
  }, [shelves]);

  const isLowStockProduct = (p: ProductDef): boolean => {
    if (!isProductUnlocked(p.id, unlockedLicenses)) return false;
    if (!installedCategorySet.has(p.category)) return false;
    const boxes = warehouseBoxes[p.id] ?? 0;
    const onShelf = shelfStock[p.id] ?? 0;
    const threshold = Math.max(3, Math.ceil(p.itemsPerBox * 0.5));
    return boxes === 0 && onShelf <= threshold;
  };

  const lowStockInCategory = useMemo(
    () =>
      categoryBaseProducts
        .filter(isLowStockProduct)
        .sort((a, b) => (shelfStock[a.id] ?? 0) - (shelfStock[b.id] ?? 0)),
    [categoryBaseProducts, installedCategorySet, shelfStock, unlockedLicenses, warehouseBoxes]
  );

  const unlockedCategoryCount = categoryBaseProducts.filter((p) =>
    isProductUnlocked(p.id, unlockedLicenses)
  ).length;
  const emptyStockCount = categoryBaseProducts.filter(
    (p) =>
      isProductUnlocked(p.id, unlockedLicenses) &&
      (shelfStock[p.id] ?? 0) === 0 &&
      (warehouseBoxes[p.id] ?? 0) === 0
  ).length;
  const discountedCount = categoryBaseProducts.filter(
    (p) =>
      isProductUnlocked(p.id, unlockedLicenses) &&
      (wholesalePrices[p.id] ?? p.wholesaleBoxPrice) < p.wholesaleBoxPrice
  ).length;
  const retailHikedCount = categoryBaseProducts.filter(
    (p) =>
      isProductUnlocked(p.id, unlockedLicenses) &&
      (marketPrices[p.id] ?? p.basePrice) > p.basePrice
  ).length;
  const trendingCategoryCount = categoryBaseProducts.filter(
    (p) =>
      isProductUnlocked(p.id, unlockedLicenses) &&
      isProductFavoredByEvent(p.category, dailyEvent)
  ).length;
  const overpricedCount = categoryBaseProducts.filter(
    (p) =>
      isProductUnlocked(p.id, unlockedLicenses) &&
      prices[p.id] > (marketPrices[p.id] ?? p.basePrice)
  ).length;

  const filteredProducts: ProductDef[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = categoryBaseProducts.filter((p) => {
      if (q) {
        const matchName =
          p.name.toLowerCase().includes(q) || p.shortName.toLowerCase().includes(q);
        if (!matchName) return false;
      }
      const unlocked = isProductUnlocked(p.id, unlockedLicenses);
      if (stockFilter === 'unlocked') {
        return unlocked;
      }
      if (stockFilter === 'trending') {
        return unlocked && isProductFavoredByEvent(p.category, dailyEvent);
      }
      if (stockFilter === 'low') {
        return isLowStockProduct(p);
      }
      if (stockFilter === 'empty') {
        return unlocked && (shelfStock[p.id] ?? 0) === 0 && (warehouseBoxes[p.id] ?? 0) === 0;
      }
      if (stockFilter === 'discount') {
        return unlocked && (wholesalePrices[p.id] ?? p.wholesaleBoxPrice) < p.wholesaleBoxPrice;
      }
      if (stockFilter === 'market_up') {
        return unlocked && (marketPrices[p.id] ?? p.basePrice) > p.basePrice;
      }
      if (stockFilter === 'overpriced') {
        return unlocked && prices[p.id] > (marketPrices[p.id] ?? p.basePrice);
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const aUnlocked = isProductUnlocked(a.id, unlockedLicenses) ? 0 : 1;
      const bUnlocked = isProductUnlocked(b.id, unlockedLicenses) ? 0 : 1;
      if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
      const aReq = LICENSE_BY_ID[PRODUCT_TO_LICENSE[a.id]]?.requiredLevel ?? 1;
      const bReq = LICENSE_BY_ID[PRODUCT_TO_LICENSE[b.id]]?.requiredLevel ?? 1;
      return aReq - bReq;
    });
  }, [
    categoryBaseProducts,
    dailyEvent,
    installedCategorySet,
    marketPrices,
    prices,
    searchQuery,
    shelfStock,
    stockFilter,
    unlockedLicenses,
    warehouseBoxes,
    wholesalePrices,
  ]);

  const cartEntries = useMemo(() => {
    const entries: { product: ProductDef; quantity: number; unitBoxPrice: number; subtotal: number }[] = [];
    for (const prod of PRODUCT_LIST) {
      const qty = cart[prod.id] ?? 0;
      if (qty > 0 && isProductUnlocked(prod.id, unlockedLicenses)) {
        const unitBoxPrice = wholesalePrices[prod.id] ?? prod.wholesaleBoxPrice;
        entries.push({
          product: prod,
          quantity: qty,
          unitBoxPrice,
          subtotal: unitBoxPrice * qty,
        });
      }
    }
    return entries;
  }, [cart, unlockedLicenses, wholesalePrices]);

  const totalCartBoxes = cartEntries.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartCost = cartEntries.reduce((sum, item) => sum + item.subtotal, 0);
  const canAffordCart = totalCartBoxes > 0 && balance >= totalCartCost;
  const minCartBoxPrice =
    cartEntries.length > 0
      ? Math.min(...cartEntries.map((item) => item.unitBoxPrice))
      : Infinity;
  const canFitAtLeastOneBox = totalCartCost > balance && balance >= minCartBoxPrice;

  const updateCartQty = (productId: ProductId, nextQty: number) => {
    setCart((prev) => {
      const currentQty = prev[productId] ?? 0;
      const otherBoxes = Object.entries(prev).reduce(
        (sum, [pid, q]) => (pid === productId ? sum : sum + (q ?? 0)),
        0
      );
      const maxAllowed = Math.max(0, 60 - otherBoxes);
      const clamped = Math.max(0, Math.min(20, maxAllowed, Math.floor(nextQty)));
      if (clamped === currentQty) return prev;
      const next = { ...prev };
      if (clamped <= 0) {
        delete next[productId];
      } else {
        next[productId] = clamped;
      }
      return next;
    });
  };

  const handleQuickRestockLowStock = () => {
    if (lowStockInCategory.length === 0) return;
    setCart((prev) => {
      const next = { ...prev };
      let currentTotal = Object.values(next).reduce((sum, q) => sum + (q ?? 0), 0);
      for (const prod of lowStockInCategory) {
        if (currentTotal >= 60) break;
        if ((next[prod.id] ?? 0) === 0) {
          next[prod.id] = 1;
          currentTotal++;
        }
      }
      return next;
    });
  };

  const handleFitCartToBalance = () => {
    if (cartEntries.length === 0 || balance >= totalCartCost) return;
    // Prioritize out-of-stock / lowest total inventory items first
    const prioritized = [...cartEntries].sort((a, b) => {
      const stockA =
        (shelfStock[a.product.id] ?? 0) +
        (warehouseBoxes[a.product.id] ?? 0) * a.product.itemsPerBox;
      const stockB =
        (shelfStock[b.product.id] ?? 0) +
        (warehouseBoxes[b.product.id] ?? 0) * b.product.itemsPerBox;
      if (stockA !== stockB) return stockA - stockB;
      return a.unitBoxPrice - b.unitBoxPrice;
    });

    let remaining = balance;
    const fitted: Partial<Record<ProductId, number>> = {};

    // Pass 1: secure at least 1 box of each critical item
    for (const entry of prioritized) {
      if (remaining >= entry.unitBoxPrice) {
        fitted[entry.product.id] = 1;
        remaining -= entry.unitBoxPrice;
      }
    }

    // Pass 2: distribute remaining budget across items with desired qty > 1
    let progress = true;
    while (progress) {
      progress = false;
      for (const entry of prioritized) {
        const cur = fitted[entry.product.id] ?? 0;
        if (cur < entry.quantity && remaining >= entry.unitBoxPrice) {
          fitted[entry.product.id] = cur + 1;
          remaining -= entry.unitBoxPrice;
          progress = true;
        }
      }
    }

    setCart(fitted);
    if (Object.keys(fitted).length === 0) {
      setCartExpanded(false);
    }
  };

  const handleCheckoutCart = () => {
    if (cartEntries.length === 0) return;
    const ok = onOrderBoxes(
      cartEntries.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }))
    );
    if (ok) {
      setCart({});
      setCartExpanded(false);
    }
  };

  const categoryShelves = unlockedShelves.filter((s) => s.category === shelfCategory);
  const lockedCategoryBaysCount = shelves.filter(
    (s) => s.category === shelfCategory && (s.requiredExpansion ?? 0) > expansionLevel
  ).length;
  const categoryEmptyCount = categoryShelves.filter((s) => s.tier === null).length;
  const installedCategoryShelves = categoryShelves.filter(
    (s): s is ShelfStatusHud & { tier: ShelfTier } => s.tier !== null
  );
  const currentCatalog = getShelfCatalog(shelfCategory);
  const currentTiers = getShelfTiers(shelfCategory);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-950/75 p-3 sm:p-4 safe-overlay-bottom">
      <div className="flex max-h-[calc(100dvh-5.5rem)] sm:max-h-[92dvh] w-full max-w-3xl flex-col rounded-2xl border border-stone-700/70 bg-stone-900 text-stone-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-stone-800 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
              {activeTab === 'stock'
                ? 'Komputer Grosir · Pemesanan Stok'
                : activeTab === 'licenses'
                  ? 'Komputer Toko · Lisensi Produk'
                  : activeTab === 'shelves'
                    ? 'Komputer Toko · Tata Letak & Rak'
                    : activeTab === 'decor'
                      ? 'Komputer Toko · Dekorasi & Papan Toko'
                      : activeTab === 'expansion'
                        ? 'Komputer Toko · Ekspansi Ruangan'
                        : activeTab === 'staff'
                          ? 'Komputer Toko · Staf Kasir, Gudang & Kebersihan'
                          : 'Komputer Toko · Analisis Penjualan'}
            </h2>
            <p className="text-[11px] sm:text-xs text-stone-400">
              {activeTab === 'stock'
                ? 'Kotak pesanan akan langsung dikirim ke Area Gudang di dekat pintu masuk.'
                : activeTab === 'licenses'
                  ? `Naikkan Level Toko (Lv.${storeLevel}) lewat transaksi kasir untuk membuka lisensi produk baru.`
                  : activeTab === 'shelves'
                    ? 'Beli meja kasir tambahan, rak, upgrade, atau pindahkan posisi & arah hadap rak dalam mode 3D.'
                    : activeTab === 'decor'
                      ? 'Ganti nama papan toko, cat dinding, lantai, serta pasang dekorasi untuk mendongkrak rating toko.'
                      : activeTab === 'expansion'
                        ? 'Perluas ruangan toko hingga 3x (+¼ ruangan per tahap) untuk menambah slot rak dan pelanggan.'
                        : activeTab === 'staff'
                          ? 'Rekrut staf kasir untuk melayani antrean kasir, staf gudang untuk restok rak, dan staf kebersihan.'
                          : 'Pantau produk paling laku dan tren pendapatan harian maupun mingguan.'}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-stone-400">Saldo Toko</div>
              <div className="font-mono-num text-sm sm:text-base font-bold text-emerald-400">
                {formatRupiah(balance)}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup komputer"
              className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-300 transition-colors hover:bg-stone-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-stone-800 bg-stone-950/40 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'stock'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Pesan Stok</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('licenses')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'licenses'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Lisensi</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                activeTab === 'licenses'
                  ? 'bg-emerald-800/80 text-emerald-100'
                  : availableLicensesCount > 0
                    ? 'bg-amber-500/25 text-amber-300'
                    : 'bg-stone-700 text-stone-300'
              }`}
            >
              {totalUnlockedProducts}/{PRODUCT_LIST.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shelves')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'shelves'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Rak &amp; Letak</span>
            {totalEmptyBays > 0 && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === 'shelves'
                    ? 'bg-emerald-800/80 text-emerald-100'
                    : 'bg-stone-700 text-emerald-400'
                }`}
              >
                +{totalEmptyBays}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setDraftStoreName(storeName);
              setActiveTab('decor');
            }}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'decor'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <Paintbrush className="h-3.5 w-3.5" />
            <span>Dekorasi</span>
            {ambianceBonus > 0 && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === 'decor'
                    ? 'bg-emerald-800/80 text-emerald-100'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                +★{ambianceBonus.toFixed(2)}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('expansion')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'expansion'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Ekspansi</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                activeTab === 'expansion'
                  ? 'bg-emerald-800/80 text-emerald-100'
                  : 'bg-stone-700 text-amber-300'
              }`}
            >
              {expansionLevel}/3
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'staff'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Staf Toko</span>
            {activeStaffCount > 0 && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === 'staff'
                    ? 'bg-emerald-800/80 text-emerald-100'
                    : 'bg-sky-500/20 text-sky-300'
                }`}
              >
                {activeStaffCount} aktif
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'analytics'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-stone-700/80 bg-stone-800/80 text-stone-300 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Analisis</span>
          </button>
        </div>

        {/* Content */}
        {activeTab === 'analytics' ? (
          <SalesAnalyticsPanel
            currentDay={day}
            dayRevenue={dayRevenue}
            dayExpenses={dayExpenses}
            dayProductSales={dayProductSales}
            salesHistory={salesHistory}
            onGoToStock={() => setActiveTab('stock')}
          />
        ) : activeTab === 'licenses' ? (
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
            <div className="rounded-xl border border-stone-700/80 bg-stone-950/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <Award className="h-4 w-4" />
                    <span>Level Toko Saat Ini · Level {storeLevel}</span>
                  </div>
                  <p className="mt-1 text-xs text-stone-300">
                    Setiap transaksi kasir yang selesai menambah XP toko (+15 XP dasar &amp; +10 XP per item).
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-stone-400">Produk Terbuka</div>
                  <div className="font-mono-num text-sm font-bold text-white">
                    {totalUnlockedProducts} / {PRODUCT_LIST.length} item
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((storeLevelCurrentXp / Math.max(1, storeLevelNextXp)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <span className="font-mono-num text-xs font-semibold text-stone-300 shrink-0">
                  {storeLevelCurrentXp} / {storeLevelNextXp} XP menuju Lv.{storeLevel + 1}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {PRODUCT_LICENSES.map((lic) => {
                const isUnlocked = unlockedLicenses.includes(lic.id);
                const levelMet = storeLevel >= lic.requiredLevel;
                const canAfford = balance >= lic.price;
                const previewNames = lic.productIds
                  .slice(0, 6)
                  .map((pid) => PRODUCTS[pid]?.shortName ?? pid)
                  .join(', ');
                const extraCount = Math.max(0, lic.productIds.length - 6);

                return (
                  <div
                    key={lic.id}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 rounded-xl border p-4 ${
                      isUnlocked
                        ? 'border-emerald-500/35 bg-emerald-950/20'
                        : levelMet
                          ? 'border-stone-600 bg-stone-800/70'
                          : 'border-stone-800 bg-stone-950/45 opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-bold text-white">
                          {lic.name}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            isUnlocked
                              ? 'bg-emerald-600/80 text-white'
                              : levelMet
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : 'bg-stone-800 text-stone-400'
                          }`}
                        >
                          {isUnlocked ? 'Terbuka' : lic.badge}
                        </span>
                        <span className="rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-stone-300">
                          {lic.productIds.length} produk
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-stone-300">{lic.description}</p>
                      <div className="text-[11px] text-stone-400">
                        Termasuk: <span className="text-stone-200">{previewNames}</span>
                        {extraCount > 0 ? ` (+${extraCount} lainnya)` : ''}
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end justify-center gap-1.5 shrink-0 sm:min-w-[185px]">
                      {isUnlocked ? (
                        <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-4 py-2 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{lic.price === 0 ? 'Paket Awal' : 'Sudah Dibuka'}</span>
                        </div>
                      ) : !levelMet ? (
                        <>
                          <div className="font-mono-num text-xs font-semibold text-stone-400 sm:text-right">
                            {formatRupiah(lic.price)}
                          </div>
                          <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-400">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Butuh Level {lic.requiredLevel}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-mono-num text-sm font-bold text-emerald-400 sm:text-right">
                            {formatRupiah(lic.price)}
                          </div>
                          <button
                            type="button"
                            onClick={() => onUnlockLicense(lic.id)}
                            disabled={!canAfford}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>{canAfford ? 'Beli Lisensi' : 'Saldo Kurang'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'staff' ? (
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
            {/* Cashier Staff & Second Counter Summary */}
            <div className="rounded-xl border border-emerald-500/35 bg-stone-950/60 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <UserCheck className="h-4 w-4" />
                    <span>Manajemen Staf Kasir (Kasir Otomatis)</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-300">
                    Staf kasir berdiri di belakang meja kasir, memindai produk di conveyor belt, dan menyelesaikan pembayaran tunai, kartu, maupun QRIS secara otomatis.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-stone-400">Gaji Harian Aktif</div>
                  <div className="font-mono-num text-sm font-bold text-amber-300">
                    {formatRupiah(totalActiveDailyWages)}/hr
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Dipotong saat Tutup Buku ({activeStaffCount} staf aktif)
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-lg border border-stone-800 bg-stone-900/75 px-3 py-2.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white">
                    <span>Meja Kasir 2 (Jalur Antrean Tambahan)</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        secondCheckoutOwned
                          ? 'bg-emerald-600/80 text-white'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {secondCheckoutOwned ? 'Aktif · 2 Meja Kasir' : 'Belum Dipasang'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-stone-400">
                    {secondCheckoutOwned
                      ? 'Pembeli otomatis memilih antrean terpendek di Kasir 1 atau Kasir 2.'
                      : 'Pasang Meja Kasir 2 supaya pelanggan tidak menumpuk di satu kasir saja saat staf kasir bekerja.'}
                  </p>
                </div>
                {secondCheckoutOwned ? (
                  <div className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-600/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Terpasang</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onBuySecondCheckout}
                    disabled={balance < SECOND_CHECKOUT_PRICE}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap shrink-0"
                  >
                    <Store className="h-3.5 w-3.5" />
                    <span>
                      {balance >= SECOND_CHECKOUT_PRICE
                        ? `Beli Kasir 2 · ${formatRupiah(SECOND_CHECKOUT_PRICE)}`
                        : `Saldo Kurang (${formatRupiah(SECOND_CHECKOUT_PRICE)})`}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {CASHIER_STAFF_CATALOG.map((def) => {
                const hudItem = cashierStaff.find((s) => s.id === def.id);
                const hired = Boolean(hudItem?.hired);
                const active = Boolean(hudItem?.active);
                const levelMet = storeLevel >= def.requiredLevel;
                const canAfford = balance >= def.hireCost;
                const assignedCounterLabel =
                  hudItem?.assignedCounterIndex === 0
                    ? 'Kasir 1'
                    : hudItem?.assignedCounterIndex === 1
                      ? 'Kasir 2'
                      : null;

                return (
                  <div
                    key={def.id}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 rounded-xl border p-4 ${
                      hired
                        ? active
                          ? 'border-emerald-500/40 bg-emerald-950/20'
                          : 'border-stone-700 bg-stone-900/80'
                        : levelMet
                          ? 'border-stone-700/80 bg-stone-800/60'
                          : 'border-stone-800 bg-stone-950/45 opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: def.vestColor }}
                        />
                        <span className="font-display text-sm sm:text-base font-bold text-white">
                          {def.name}
                        </span>
                        <span className="rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-bold text-stone-300">
                          {def.badge}
                        </span>
                        {hired && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-emerald-600/80 text-white'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {active ? 'Aktif Bekerja' : 'Istirahat'}
                          </span>
                        )}
                        {hired && active && assignedCounterLabel && (
                          <span className="rounded-md border border-teal-500/40 bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                            {assignedCounterLabel}
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-stone-300">{def.description}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-400">
                        <span>
                          Gaji:{' '}
                          <strong className="font-mono-num text-amber-300">
                            {formatRupiah(def.dailyWage)}/hari
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Pindai {def.scanInterval.toFixed(2)} dtk/item</span>
                        <span aria-hidden="true">·</span>
                        <span>Syarat Level {def.requiredLevel}</span>
                        {hired && hudItem && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-300 font-medium">
                              Status: {hudItem.statusText}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end justify-center gap-2 shrink-0 sm:min-w-[205px]">
                      {hired ? (
                        <div className="flex flex-wrap sm:flex-col items-stretch gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => onToggleCashierStaff(def.id)}
                            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'border border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500'
                            }`}
                          >
                            {active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            <span>{active ? 'Istirahatkan' : 'Aktifkan Lagi'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDismissCashierStaff(def.id)}
                            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            <span>Berhentikan</span>
                          </button>
                        </div>
                      ) : !levelMet ? (
                        <>
                          <div className="font-mono-num text-xs font-semibold text-stone-400 sm:text-right">
                            Rekrut {formatRupiah(def.hireCost)}
                          </div>
                          <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-400">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Butuh Level {def.requiredLevel}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-mono-num text-sm font-bold text-emerald-400 sm:text-right">
                            Rekrut {formatRupiah(def.hireCost)}
                          </div>
                          <button
                            type="button"
                            onClick={() => onHireCashierStaff(def.id)}
                            disabled={!canAfford}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            <span>{canAfford ? 'Rekrut Staf Kasir' : 'Saldo Kurang'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-stone-700/80 bg-stone-950/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-sky-400">
                    Manajemen Staf Gudang (Restocker Otomatis)
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-300">
                    Staf gudang mengambil kotak di area gudang dan menata barang ke rak umum, rak buah, dan kulkas secara otomatis.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-stone-400">Staf Gudang Aktif</div>
                  <div className="font-mono-num text-sm font-bold text-sky-300">
                    {activeWarehouseCount} / {WAREHOUSE_STAFF_CATALOG.length}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {WAREHOUSE_STAFF_CATALOG.map((def) => {
                const hudItem = warehouseStaff.find((s) => s.id === def.id);
                const hired = Boolean(hudItem?.hired);
                const active = Boolean(hudItem?.active);
                const levelMet = storeLevel >= def.requiredLevel;
                const canAfford = balance >= def.hireCost;
                const heldDef = hudItem?.heldProductId ? PRODUCTS[hudItem.heldProductId] : null;

                return (
                  <div
                    key={def.id}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 rounded-xl border p-4 ${
                      hired
                        ? active
                          ? 'border-sky-500/40 bg-sky-950/20'
                          : 'border-stone-700 bg-stone-900/80'
                        : levelMet
                          ? 'border-stone-700/80 bg-stone-800/60'
                          : 'border-stone-800 bg-stone-950/45 opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: def.vestColor }}
                        />
                        <span className="font-display text-sm sm:text-base font-bold text-white">
                          {def.name}
                        </span>
                        <span className="rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-bold text-stone-300">
                          {def.badge}
                        </span>
                        {hired && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-emerald-600/80 text-white'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {active ? 'Aktif Bekerja' : 'Istirahat'}
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-stone-300">{def.description}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-400">
                        <span>
                          Gaji: <strong className="font-mono-num text-amber-300">{formatRupiah(def.dailyWage)}/hari</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Syarat Level {def.requiredLevel}</span>
                        {hired && hudItem && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-300 font-medium">
                              Status: {hudItem.statusText}
                              {heldDef ? ` (${heldDef.shortName} ${hudItem.heldCount} pcs)` : ''}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end justify-center gap-2 shrink-0 sm:min-w-[205px]">
                      {hired ? (
                        <div className="flex flex-wrap sm:flex-col items-stretch gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => onToggleStaff(def.id)}
                            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'border border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500'
                            }`}
                          >
                            {active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            <span>{active ? 'Istirahatkan' : 'Aktifkan Lagi'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDismissStaff(def.id)}
                            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            <span>Berhentikan</span>
                          </button>
                        </div>
                      ) : !levelMet ? (
                        <>
                          <div className="font-mono-num text-xs font-semibold text-stone-400 sm:text-right">
                            Rekrut {formatRupiah(def.hireCost)}
                          </div>
                          <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-400">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Butuh Level {def.requiredLevel}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-mono-num text-sm font-bold text-emerald-400 sm:text-right">
                            Rekrut {formatRupiah(def.hireCost)}
                          </div>
                          <button
                            type="button"
                            onClick={() => onHireStaff(def.id)}
                            disabled={!canAfford}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            <span>{canAfford ? 'Rekrut Staf Gudang' : 'Saldo Kurang'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Store Cleanliness & Cleaning Staff Section */}
            <div className="rounded-xl border border-teal-500/35 bg-stone-950/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-400">
                    <Sparkles className="h-4 w-4" />
                    <span>Manajemen Staf Kebersihan (Pel &amp; Sapu Otomatis)</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-300">
                    Setelah <strong className="text-white">{DIRT_VISITOR_THRESHOLD} pembeli</strong> masuk ke toko, lantai dapat mulai kotor oleh tumpahan maupun sampah. Kamu bisa mengambil Pel &amp; Sapu di pojok area kasir atau merekrut staf kebersihan.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-stone-400">Status Lantai</div>
                  <div
                    className={`font-mono-num text-sm font-bold ${
                      dirtCount > 0 ? 'text-amber-300' : 'text-emerald-400'
                    }`}
                  >
                    {dirtCount > 0 ? `${dirtCount} Titik Kotor` : 'Bersih Kinclong'}
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Total Pengunjung: {totalCustomersEntered}
                    {totalCustomersEntered < DIRT_VISITOR_THRESHOLD
                      ? ` (${DIRT_VISITOR_THRESHOLD - totalCustomersEntered} lagi)`
                      : ''}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {CLEANING_STAFF_CATALOG.map((def) => {
                const hudItem = cleaningStaff.find((s) => s.id === def.id);
                const hired = Boolean(hudItem?.hired);
                const active = Boolean(hudItem?.active);
                const levelMet = storeLevel >= def.requiredLevel;
                const canAfford = balance >= def.hireCost;

                return (
                  <div
                    key={def.id}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 rounded-xl border p-4 ${
                      hired
                        ? active
                          ? 'border-teal-500/40 bg-teal-950/20'
                          : 'border-stone-700 bg-stone-900/80'
                        : levelMet
                          ? 'border-stone-700/80 bg-stone-800/60'
                          : 'border-stone-800 bg-stone-950/45 opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-block h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: def.vestColor }}
                        />
                        <span className="font-display text-sm sm:text-base font-bold text-white">
                          {def.name}
                        </span>
                        <span className="rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-bold text-stone-300">
                          {def.badge}
                        </span>
                        {hired && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-emerald-600/80 text-white'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {active ? 'Aktif Bekerja' : 'Istirahat'}
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-stone-300">{def.description}</p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-400">
                        <span>
                          Gaji:{' '}
                          <strong className="font-mono-num text-amber-300">
                            {formatRupiah(def.dailyWage)}/hari
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Syarat Level {def.requiredLevel}</span>
                        {hired && hudItem && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-teal-300 font-medium">
                              Status: {hudItem.statusText}
                              {hudItem.heldTool
                                ? ` (${hudItem.heldTool === 'mop' ? 'Pel' : 'Sapu'})`
                                : ''}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end justify-center gap-2 shrink-0 sm:min-w-[205px]">
                      {hired ? (
                        <div className="flex flex-wrap sm:flex-col items-stretch gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => onToggleCleaningStaff(def.id)}
                            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'border border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500'
                            }`}
                          >
                            {active ? (
                              <Pause className="h-3.5 w-3.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5" />
                            )}
                            <span>{active ? 'Istirahatkan' : 'Aktifkan Lagi'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDismissCleaningStaff(def.id)}
                            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            <span>Berhentikan</span>
                          </button>
                        </div>
                      ) : !levelMet ? (
                        <>
                          <div className="font-mono-num text-xs font-semibold text-stone-400 sm:text-right">
                            Rekrut {formatRupiah(def.hireCost)}
                          </div>
                          <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-400">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Butuh Level {def.requiredLevel}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-mono-num text-sm font-bold text-emerald-400 sm:text-right">
                            Rekrut {formatRupiah(def.hireCost)}
                          </div>
                          <button
                            type="button"
                            onClick={() => onHireCleaningStaff(def.id)}
                            disabled={!canAfford}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            <span>{canAfford ? 'Rekrut Staf Kebersihan' : 'Saldo Kurang'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'expansion' ? (
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-5">
            {/* Current Store Footprint Summary */}
            <div className="rounded-xl border border-stone-700/80 bg-stone-950/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-emerald-400">
                    Status Ruangan Saat Ini · Tahap {expansionLevel} / 3
                  </div>
                  <h3 className="font-display mt-0.5 text-base sm:text-lg font-bold text-white">
                    {currentExpansionDef.name}
                  </h3>
                  <p className="mt-1 text-xs text-stone-400">
                    {currentExpansionDef.description}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-right shrink-0">
                  <div>
                    <div className="text-[11px] text-stone-400">Luas Toko</div>
                    <div className="font-mono-num text-sm font-bold text-white">
                      {currentExpansionDef.areaSqm.toLocaleString('id-ID')} m²
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-stone-400">Bonus Pelanggan</div>
                    <div className="font-mono-num text-sm font-bold text-sky-300">
                      +{currentExpansionDef.customerBonus} maks
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-stone-400">Sewa Tambahan</div>
                    <div className="font-mono-num text-sm font-bold text-amber-300">
                      {formatRupiah(currentExpansionDef.extraDailyRent)}/hr
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-segment visual floor progress bar */}
              <div className="mt-3.5 grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((stage) => (
                  <div
                    key={stage}
                    className={`h-2 rounded-sm ${
                      stage <= expansionLevel ? 'bg-emerald-500' : 'bg-stone-800'
                    }`}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-stone-400">
                <span>15m × {currentExpansionDef.depthMeters.toLocaleString('id-ID')}m</span>
                <span>Target Maksimal: 15m × 22,75m (341,25 m²)</span>
              </div>
            </div>

            {/* 3 Expansion Stages */}
            <div className="grid grid-cols-1 gap-3">
              {STORE_EXPANSION_LIST.map((stage) => {
                const isUnlocked = expansionLevel >= stage.level;
                const isNext = expansionLevel + 1 === stage.level;
                const canAfford = balance >= stage.upgradePrice;
                const incrementalRent =
                  stage.extraDailyRent -
                  STORE_EXPANSIONS[(stage.level - 1) as StoreExpansionLevel].extraDailyRent;

                return (
                  <div
                    key={stage.level}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 rounded-xl border p-4 ${
                      isUnlocked
                        ? 'border-emerald-500/35 bg-emerald-950/20'
                        : isNext
                          ? 'border-stone-600 bg-stone-800/70'
                          : 'border-stone-800 bg-stone-950/40 opacity-75'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-bold text-white">
                          {stage.name}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            isUnlocked
                              ? 'bg-emerald-600/80 text-white'
                              : isNext
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : 'bg-stone-800 text-stone-400'
                          }`}
                        >
                          {isUnlocked ? 'Terbuka' : stage.badge}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-stone-300">
                        {stage.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-400">
                        <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                          <Layers className="h-3 w-3" />
                          {stage.unlockedBaysLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-sky-300 font-medium">
                          <Users className="h-3 w-3" />
                          +1 Pelanggan serentak
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Sewa +{formatRupiah(incrementalRent)}/hari
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end justify-center gap-1.5 shrink-0 sm:min-w-[190px]">
                      {isUnlocked ? (
                        <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-4 py-2 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Sudah Dibuka</span>
                        </div>
                      ) : isNext ? (
                        <>
                          <div className="font-mono-num text-sm font-bold text-emerald-400 sm:text-right">
                            {formatRupiah(stage.upgradePrice)}
                          </div>
                          <button
                            type="button"
                            onClick={onExpandStore}
                            disabled={!canAfford}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                            <span>{canAfford ? 'Perluas Toko Sekarang' : 'Saldo Belum Cukup'}</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="font-mono-num text-xs font-semibold text-stone-400 sm:text-right">
                            {formatRupiah(stage.upgradePrice)}
                          </div>
                          <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-800 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-500">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Buka Tahap {stage.level - 1} Dulu</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'stock' ? (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Stock Category Switcher + Search + Quick Filters */}
            <div className="space-y-2.5 border-b border-stone-800/80 bg-stone-900/80 px-4 py-2.5 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => setStockCategory('all')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      stockCategory === 'all'
                        ? 'bg-emerald-500 text-stone-950'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    <span>Semua ({PRODUCT_LIST.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockCategory('general')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      stockCategory === 'general'
                        ? 'bg-stone-100 text-stone-950'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    <Store className="h-3.5 w-3.5" />
                    <span>Umum ({GENERAL_PRODUCT_LIST.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockCategory('fridge')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      stockCategory === 'fridge'
                        ? 'bg-sky-400 text-stone-950'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    <Snowflake className="h-3.5 w-3.5" />
                    <span>Minuman ({FRIDGE_PRODUCT_LIST.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockCategory('fruit')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      stockCategory === 'fruit'
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    <Apple className="h-3.5 w-3.5" />
                    <span>Buah ({FRUIT_PRODUCT_LIST.length})</span>
                  </button>
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-64 shrink-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama produk..."
                    aria-label="Cari nama produk"
                    className="h-9 w-full rounded-lg border border-stone-700 bg-stone-950/90 pl-8 pr-8 text-xs text-stone-100 placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-stone-400 hover:bg-stone-800 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Interactive Filters + Quick Restock */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setStockFilter('all')}
                    className={`inline-flex min-h-[30px] items-center rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stockFilter === 'all'
                        ? 'border-stone-500 bg-stone-700 text-white'
                        : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                    }`}
                  >
                    Semua ({categoryBaseProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockFilter(stockFilter === 'unlocked' ? 'all' : 'unlocked')}
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stockFilter === 'unlocked'
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                        : 'border-stone-800 bg-stone-900 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <span>Terbuka ({unlockedCategoryCount})</span>
                  </button>
                  {trendingCategoryCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setStockFilter(stockFilter === 'trending' ? 'all' : 'trending')}
                      className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                        stockFilter === 'trending'
                          ? 'border-amber-400/60 bg-amber-500/25 text-amber-200'
                          : 'border-amber-500/35 bg-amber-500/10 text-amber-300 hover:border-amber-400/50'
                      }`}
                    >
                      <Flame className="h-3 w-3" />
                      <span>Tren Hari Ini ({trendingCategoryCount})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStockFilter(stockFilter === 'low' ? 'all' : 'low')}
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stockFilter === 'low'
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                        : 'border-stone-800 bg-stone-900 text-amber-300/90 hover:border-stone-700'
                    }`}
                  >
                    <span>Hampir Habis ({lowStockInCategory.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockFilter(stockFilter === 'empty' ? 'all' : 'empty')}
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stockFilter === 'empty'
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                        : 'border-stone-800 bg-stone-900 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <span>Stok Kosong ({emptyStockCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockFilter(stockFilter === 'discount' ? 'all' : 'discount')}
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stockFilter === 'discount'
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                        : 'border-stone-800 bg-stone-900 text-emerald-300/90 hover:border-stone-700'
                    }`}
                  >
                    <TrendingDown className="h-3 w-3" />
                    <span>Grosir Diskon ({discountedCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockFilter(stockFilter === 'market_up' ? 'all' : 'market_up')}
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stockFilter === 'market_up'
                        ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                        : 'border-stone-800 bg-stone-900 text-sky-300/90 hover:border-stone-700'
                    }`}
                  >
                    <TrendingUp className="h-3 w-3" />
                    <span>Pasar Naik ({retailHikedCount})</span>
                  </button>
                  {overpricedCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setStockFilter(stockFilter === 'overpriced' ? 'all' : 'overpriced')
                      }
                      className={`inline-flex min-h-[30px] items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                        stockFilter === 'overpriced'
                          ? 'border-rose-400/60 bg-rose-500/25 text-rose-200'
                          : 'border-rose-500/35 bg-rose-500/10 text-rose-300 hover:border-rose-400/50'
                      }`}
                    >
                      <span>Terlalu Mahal ({overpricedCount})</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleQuickRestockLowStock}
                  disabled={lowStockInCategory.length === 0}
                  className="inline-flex min-h-[36px] sm:min-h-[32px] items-center justify-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:border-stone-800 disabled:bg-stone-900 disabled:text-stone-500 whitespace-nowrap shrink-0"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  <span>
                    {lowStockInCategory.length > 0
                      ? `Restok Cepat (${lowStockInCategory.length})`
                      : 'Stok Aman'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-stone-800 px-4 sm:px-6">
              {/* Daily Weather & Market Event Banner */}
              <div
                className={`my-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                  dailyEventDef.accentTone === 'amber'
                    ? 'border-amber-500/35 bg-amber-500/10'
                    : dailyEventDef.accentTone === 'sky'
                      ? 'border-sky-500/35 bg-sky-500/10'
                      : dailyEventDef.accentTone === 'rose'
                        ? 'border-rose-500/35 bg-rose-500/10'
                        : 'border-emerald-500/35 bg-emerald-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    {dailyEventDef.id === 'hot_weather' ? (
                      <Flame className="h-4 w-4 text-amber-400 shrink-0" />
                    ) : dailyEventDef.id === 'rainy_day' ? (
                      <CloudRain className="h-4 w-4 text-sky-300 shrink-0" />
                    ) : dailyEventDef.id === 'weekend_rush' ? (
                      <Users className="h-4 w-4 text-rose-300 shrink-0" />
                    ) : dailyEventDef.id === 'payday_boom' ? (
                      <Wallet className="h-4 w-4 text-amber-300 shrink-0" />
                    ) : dailyEventDef.id === 'wholesale_promo' ? (
                      <Percent className="h-4 w-4 text-emerald-300 shrink-0" />
                    ) : (
                      <Sun className="h-4 w-4 text-emerald-300 shrink-0" />
                    )}
                    <span>
                      Hari ke-{day} · {dailyEventDef.name}
                    </span>
                  </div>
                  {dailyEventDef.favoredCategories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setStockCategory('all');
                        setStockFilter(stockFilter === 'trending' ? 'all' : 'trending');
                      }}
                      className="rounded-md border border-stone-700 bg-stone-900/90 px-2 py-0.5 text-[11px] font-semibold text-amber-300 hover:bg-stone-800 whitespace-nowrap"
                    >
                      {stockFilter === 'trending' ? 'Lihat Semua' : 'Filter Produk Dicari'}
                    </button>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-stone-300">{dailyEventDef.description}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-stone-300">
                  {dailyEventDef.highlights.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-current opacity-70" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              {((stockCategory === 'fridge' && !shelves.some((s) => s.category === 'fridge' && s.tier !== null)) ||
                (stockCategory === 'fruit' && !shelves.some((s) => s.category === 'fruit' && s.tier !== null))) && (
                <div className="my-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                  <span>
                    {stockCategory === 'fridge'
                      ? 'Kamu belum memiliki Kulkas. Beli Kulkas terlebih dahulu agar minuman dingin bisa dipajang.'
                      : 'Kamu belum memiliki Rak Buah. Beli Rak Buah terlebih dahulu agar buah segar bisa dipajang.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShelfCategory(stockCategory === 'fridge' ? 'fridge' : 'fruit');
                      setActiveTab('shelves');
                    }}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-stone-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
                  >
                    Beli di Rak &amp; Letak
                  </button>
                </div>
              )}
              {filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm font-medium text-stone-300">
                    Tidak ada produk yang cocok dengan pencarian atau filter saat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStockFilter('all');
                      setStockCategory('all');
                    }}
                    className="mt-3 min-h-[40px] rounded-lg border border-stone-700 bg-stone-800 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-700"
                  >
                    Tampilkan Semua Produk
                  </button>
                </div>
              ) : (
                filteredProducts.map((prod) => {
                const unlocked = isProductUnlocked(prod.id, unlockedLicenses);
                const licenseDef = LICENSE_BY_ID[PRODUCT_TO_LICENSE[prod.id]];
                const currentPrice = prices[prod.id];
                const todayMarketPrice = marketPrices[prod.id] ?? prod.basePrice;
                const retailDiffPct = Math.round(
                  ((todayMarketPrice - prod.basePrice) / prod.basePrice) * 100
                );
                const todayBoxPrice = wholesalePrices[prod.id] ?? prod.wholesaleBoxPrice;
                const diffPct = Math.round(
                  ((todayBoxPrice - prod.wholesaleBoxPrice) / prod.wholesaleBoxPrice) * 100
                );
                const unitCost = Math.round(todayBoxPrice / prod.itemsPerBox);
                const profitPerUnit = currentPrice - unitCost;
                const isOverRecommended = currentPrice > todayMarketPrice;
                const lowStock = isLowStockProduct(prod);
                const cartQty = cart[prod.id] ?? 0;

                return (
                  <div
                    key={prod.id}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 py-2.5 sm:py-3 ${
                      unlocked ? '' : 'opacity-70'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: prod.primaryColor }}
                          />
                          <span>{prod.name}</span>
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {prod.category === 'fridge'
                            ? 'Kulkas'
                            : prod.category === 'fruit'
                              ? 'Rak Buah'
                              : 'Rak Umum'}
                        </span>
                        {!unlocked && licenseDef && (
                          <span className="inline-flex items-center gap-1 rounded bg-stone-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            <Lock className="h-2.5 w-2.5" />
                            <span>
                              {licenseDef.name} · Lv.{licenseDef.requiredLevel}
                            </span>
                          </span>
                        )}
                        {unlocked && isProductFavoredByEvent(prod.category, dailyEvent) && (
                          <>
                            <span aria-hidden="true" className="text-stone-600 text-[11px]">·</span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-300">
                              <Flame className="h-3 w-3" />
                              <span>Dicari</span>
                            </span>
                          </>
                        )}
                        {unlocked && retailDiffPct !== 0 && (
                          <>
                            <span aria-hidden="true" className="text-stone-600 text-[11px]">·</span>
                            <span
                              className={`font-mono-num text-[11px] font-semibold ${
                                retailDiffPct > 0 ? 'text-sky-300' : 'text-stone-400'
                              }`}
                            >
                              Pasar {retailDiffPct > 0 ? `+${retailDiffPct}%` : `${retailDiffPct}%`}
                            </span>
                          </>
                        )}
                        {unlocked && diffPct !== 0 && (
                          <>
                            <span aria-hidden="true" className="text-stone-600 text-[11px]">·</span>
                            <span
                              className={`font-mono-num text-[11px] font-semibold ${
                                diffPct < 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              Grosir {diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-stone-400">
                        <span>Isi {prod.itemsPerBox}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Modal <strong className="font-mono-num text-stone-200">{formatRupiah(unitCost)}</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Rek <strong className="font-mono-num text-sky-300">{formatRupiah(todayMarketPrice)}</strong>
                        </span>
                        {unlocked && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              Rak <strong className="font-mono-num text-stone-200">{shelfStock[prod.id]}</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Gudang <strong className="font-mono-num text-stone-200">{warehouseBoxes[prod.id]}</strong>
                            </span>
                          </>
                        )}
                        {unlocked && lowStock && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-amber-300">
                              {(shelfStock[prod.id] ?? 0) === 0 ? 'Stok habis' : 'Hampir habis'}
                            </span>
                          </>
                        )}
                        {unlocked && isOverRecommended && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-rose-400">
                              Terlalu mahal (+{formatRupiah(currentPrice - todayMarketPrice)})
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Compact Retail Price Adjust + Cart Stepper (or Unlock License shortcut) */}
                    {!unlocked ? (
                      <div className="flex items-center justify-end shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveTab('licenses')}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>Buka Lisensi</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 shrink-0">
                        <div className="flex items-center gap-1.5">
                          <div className="mr-1 text-left sm:text-right">
                            <div
                              className={`font-mono-num text-[11px] font-medium ${
                                profitPerUnit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              Laba {formatRupiah(profitPerUnit)}
                            </div>
                            {currentPrice !== todayMarketPrice && (
                              <button
                                type="button"
                                onClick={() => onChangePrice(prod.id, todayMarketPrice)}
                                className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 underline underline-offset-2 whitespace-nowrap"
                              >
                                = Rek
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onChangePrice(prod.id, currentPrice - 500)}
                            disabled={currentPrice <= prod.minPrice}
                            aria-label={`Kurangi harga ${prod.shortName}`}
                            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            className={`font-mono-num w-20 sm:w-22 text-center text-xs sm:text-sm font-semibold ${
                              isOverRecommended ? 'text-rose-300' : 'text-white'
                            }`}
                          >
                            {formatRupiah(currentPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onChangePrice(prod.id, currentPrice + 500)}
                            disabled={currentPrice >= prod.maxPrice}
                            aria-label={`Tambah harga ${prod.shortName}`}
                            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {cartQty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateCartQty(prod.id, 1)}
                            disabled={totalCartBoxes >= 60}
                            title={
                              diffPct !== 0
                                ? `Harga normal ${formatRupiah(prod.wholesaleBoxPrice)}`
                                : undefined
                            }
                            className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap shrink-0 ${
                              diffPct < 0
                                ? 'bg-emerald-600 hover:bg-emerald-500 ring-1 ring-emerald-400/50'
                                : diffPct > 0
                                  ? 'bg-amber-600 hover:bg-amber-500'
                                  : 'bg-emerald-600 hover:bg-emerald-500'
                            }`}
                          >
                            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                            <span className="font-mono-num">+ Keranjang · {formatRupiah(todayBoxPrice)}</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/50 bg-emerald-950/35 p-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQty(prod.id, cartQty - 1)}
                              aria-label={`Kurangi keranjang ${prod.shortName}`}
                              className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-stone-800 text-stone-200 transition-colors hover:bg-stone-700"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <div className="min-w-[68px] px-1.5 text-center">
                              <div className="font-mono-num text-xs font-bold text-emerald-300 leading-tight">
                                {cartQty} kotak
                              </div>
                              <div className="font-mono-num text-[10px] text-stone-400 leading-tight">
                                {formatRupiah(todayBoxPrice * cartQty)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => updateCartQty(prod.id, cartQty + 1)}
                              disabled={totalCartBoxes >= 60 || cartQty >= 20}
                              aria-label={`Tambah keranjang ${prod.shortName}`}
                              className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
              )}
            </div>

            {/* Wholesale Shopping Cart Checkout Bar */}
            {totalCartBoxes > 0 && (
              <div className="border-t border-stone-700/80 bg-stone-950/95">
                {cartExpanded && (
                  <div className="max-h-48 overflow-y-auto divide-y divide-stone-800/80 border-b border-stone-800 px-4 sm:px-6">
                    {cartEntries.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-center justify-between gap-2.5 py-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block h-2 w-2 rounded-sm shrink-0"
                              style={{ backgroundColor: item.product.primaryColor }}
                            />
                            <span className="font-medium text-stone-100 truncate">
                              {item.product.name}
                            </span>
                            <span className="font-mono-num text-[11px] text-stone-400 shrink-0 hidden sm:inline">
                              {formatRupiah(item.unitBoxPrice)}/ktk
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                            aria-label={`Kurangi ${item.product.shortName}`}
                            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-num w-7 text-center font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                            disabled={totalCartBoxes >= 60 || item.quantity >= 20}
                            aria-label={`Tambah ${item.product.shortName}`}
                            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-num w-20 text-right font-semibold text-emerald-300">
                            {formatRupiah(item.subtotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, 0)}
                            aria-label={`Hapus ${item.product.shortName} dari keranjang`}
                            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-800 hover:text-rose-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-emerald-400 shrink-0" />
                      <div>
                        <div className="font-mono-num text-xs sm:text-sm font-bold text-white">
                          {totalCartBoxes} kotak · {cartEntries.length} produk
                        </div>
                        <div className="font-mono-num text-[11px] text-stone-400">
                          {balance >= totalCartCost ? (
                            <span>Sisa saldo: {formatRupiah(balance - totalCartCost)}</span>
                          ) : (
                            <span className="font-semibold text-rose-400">
                              Saldo kurang {formatRupiah(totalCartCost - balance)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCartExpanded((v) => !v)}
                      className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-200 transition-colors hover:bg-stone-700 whitespace-nowrap"
                    >
                      {cartExpanded ? (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          <span>Tutup Rincian</span>
                        </>
                      ) : (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          <span>Lihat Rincian</span>
                        </>
                      )}
                    </button>

                    {canFitAtLeastOneBox && (
                      <button
                        type="button"
                        onClick={handleFitCartToBalance}
                        className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-amber-500/45 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
                      >
                        <Zap className="h-3.5 w-3.5 text-amber-400" />
                        <span>Sesuaikan ke Saldo</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setCart({});
                        setCartExpanded(false);
                      }}
                      className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-stone-700/80 bg-stone-900 px-2.5 py-1 text-xs font-medium text-stone-400 transition-colors hover:bg-stone-800 hover:text-rose-300 whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Kosongkan</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3 ml-auto shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] text-stone-400">Total Keranjang</div>
                      <div
                        className={`font-mono-num text-sm sm:text-base font-bold ${
                          canAffordCart ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatRupiah(totalCartCost)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCheckoutCart}
                      disabled={!canAffordCart}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap shrink-0"
                    >
                      <ShoppingCart className="h-4 w-4 shrink-0" />
                      <span>{canAffordCart ? `Pesan ${totalCartBoxes} Kotak` : 'Saldo Kurang'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : activeTab === 'decor' ? (
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-6">
            {/* Store Signboard Branding + Ambiance Bonus Summary */}
            <div className="rounded-xl border border-stone-700/80 bg-stone-950/60 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Sparkles className="h-4 w-4" />
                    <span>Identitas &amp; Suasana Toko</span>
                  </div>
                  <p className="mt-1 text-xs text-stone-300">
                    Lantai, cat dinding, dan dekorasi 3D memberikan bonus rating langsung sehingga pelanggan datang lebih ramai.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-stone-400">Bonus Suasana Saat Ini</div>
                  <div className="font-mono-num text-base font-bold text-amber-300">
                    +★ {ambianceBonus.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="border-t border-stone-800 pt-3">
                <label
                  htmlFor="store-name-input"
                  className="block text-xs font-semibold text-stone-200 mb-1.5"
                >
                  Nama Papan Toko (Tampil di Fasad Luar, Pintu Masuk &amp; Layar Kasir)
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onRenameStore(draftStoreName);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    id="store-name-input"
                    type="text"
                    maxLength={22}
                    value={draftStoreName}
                    onChange={(e) => setDraftStoreName(e.target.value)}
                    placeholder="Contoh: MART NUSANTARA"
                    className="h-10 flex-1 rounded-xl border border-stone-700 bg-stone-900 px-3.5 text-sm font-semibold text-white placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
                  >
                    <Store className="h-3.5 w-3.5" />
                    <span>Simpan Nama Toko</span>
                  </button>
                </form>
                <div className="mt-1 text-[11px] text-stone-400">
                  Nama aktif saat ini: <strong className="text-stone-200">{storeName}</strong> (maks 22 karakter)
                </div>
              </div>
            </div>

            {/* Section 1: Flooring Themes */}
            <section>
              <div className="mb-3">
                <h3 className="font-display text-sm font-bold text-white">Tema Lantai Toko</h3>
                <p className="text-xs text-stone-400">
                  Pilih material lantai baru. Tema yang sudah dibeli bisa diganti kapan saja secara gratis.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FLOOR_THEMES.map((theme) => {
                  const unlocked = unlockedFloorThemes.includes(theme.id);
                  const active = floorTheme === theme.id;
                  const canAfford = balance >= theme.price;

                  return (
                    <div
                      key={theme.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        active
                          ? 'border-emerald-500/60 bg-emerald-950/25'
                          : unlocked
                            ? 'border-stone-700 bg-stone-800/60'
                            : 'border-stone-800 bg-stone-900/75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="flex h-6 w-9 overflow-hidden rounded-md border border-white/15 shrink-0">
                              <span className="flex-1" style={{ backgroundColor: theme.swatchPrimary }} />
                              <span className="w-2.5" style={{ backgroundColor: theme.swatchSecondary }} />
                            </span>
                            <h4 className="font-display text-sm font-bold text-white truncate">
                              {theme.name}
                            </h4>
                          </div>
                          {theme.ratingBonus > 0 && (
                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                              +★ {theme.ratingBonus.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                          {theme.description}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-between gap-2">
                        <span className="font-mono-num text-xs font-bold text-emerald-400">
                          {unlocked ? (theme.price === 0 ? 'Gratis' : 'Dimiliki') : formatRupiah(theme.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onFloorTheme(theme.id)}
                          disabled={active || (!unlocked && !canAfford)}
                          className={`inline-flex min-h-[36px] items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'border border-emerald-500/40 bg-emerald-600/20 text-emerald-300 cursor-default'
                              : unlocked
                                ? 'bg-stone-200 text-stone-950 hover:bg-white'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500'
                          }`}
                        >
                          {active
                            ? 'Dipakai'
                            : unlocked
                              ? 'Terapkan'
                              : canAfford
                                ? 'Beli & Pakai'
                                : 'Saldo Kurang'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 2: Wall Paint Themes */}
            <section>
              <div className="mb-3">
                <h3 className="font-display text-sm font-bold text-white">Cat &amp; Panel Dinding</h3>
                <p className="text-xs text-stone-400">
                  Ubah warna cat interior serta panel kayu pelindung dinding toko.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WALL_THEMES.map((theme) => {
                  const unlocked = unlockedWallThemes.includes(theme.id);
                  const active = wallTheme === theme.id;
                  const canAfford = balance >= theme.price;

                  return (
                    <div
                      key={theme.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        active
                          ? 'border-emerald-500/60 bg-emerald-950/25'
                          : unlocked
                            ? 'border-stone-700 bg-stone-800/60'
                            : 'border-stone-800 bg-stone-900/75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="flex flex-col h-6 w-9 overflow-hidden rounded-md border border-white/15 shrink-0">
                              <span className="flex-1" style={{ backgroundColor: theme.swatchUpper }} />
                              <span className="h-1" style={{ backgroundColor: theme.swatchAccent }} />
                              <span className="h-2" style={{ backgroundColor: theme.swatchLower }} />
                            </span>
                            <h4 className="font-display text-sm font-bold text-white truncate">
                              {theme.name}
                            </h4>
                          </div>
                          {theme.ratingBonus > 0 && (
                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono-num text-[10px] font-bold text-amber-300 shrink-0">
                              +★ {theme.ratingBonus.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                          {theme.description}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-stone-800/80 flex items-center justify-between gap-2">
                        <span className="font-mono-num text-xs font-bold text-emerald-400">
                          {unlocked ? (theme.price === 0 ? 'Gratis' : 'Dimiliki') : formatRupiah(theme.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onWallTheme(theme.id)}
                          disabled={active || (!unlocked && !canAfford)}
                          className={`inline-flex min-h-[36px] items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'border border-emerald-500/40 bg-emerald-600/20 text-emerald-300 cursor-default'
                              : unlocked
                                ? 'bg-stone-200 text-stone-950 hover:bg-white'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500'
                          }`}
                        >
                          {active
                            ? 'Dipakai'
                            : unlocked
                              ? 'Terapkan'
                              : canAfford
                                ? 'Beli & Pakai'
                                : 'Saldo Kurang'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 3: 3D Store Decorations */}
            <section>
              <div className="mb-3">
                <h3 className="font-display text-sm font-bold text-white">Dekorasi 3D Toko</h3>
                <p className="text-xs text-stone-400">
                  Setiap dekorasi langsung tampil di dunia 3D dan menambah bonus rating saat terpasang.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {STORE_DECORATIONS.map((deco) => {
                  const owned = ownedDecorations.includes(deco.id);
                  const active = activeDecorations.includes(deco.id);
                  const canAfford = balance >= deco.price;

                  return (
                    <div
                      key={deco.id}
                      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border p-3.5 ${
                        active
                          ? 'border-emerald-500/45 bg-emerald-950/20'
                          : owned
                            ? 'border-stone-700 bg-stone-800/60'
                            : 'border-stone-800 bg-stone-900/75'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: deco.accentColor }}
                          />
                          <h4 className="font-display text-sm font-bold text-white">
                            {deco.name}
                          </h4>
                          <span className="rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-stone-300">
                            {deco.badge}
                          </span>
                          <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono-num text-[10px] font-bold text-amber-300">
                            +★ {deco.ratingBonus.toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-stone-400">{deco.description}</p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="font-mono-num text-xs font-bold text-emerald-400">
                          {owned ? (active ? 'Terpasang' : 'Disimpan') : formatRupiah(deco.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDecoration(deco.id)}
                          disabled={!owned && !canAfford}
                          className={`inline-flex min-h-[38px] items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            owned
                              ? active
                                ? 'border border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                : 'bg-stone-200 text-stone-950 hover:bg-white'
                              : 'bg-emerald-600 text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500'
                          }`}
                        >
                          {owned
                            ? active
                              ? 'Simpan'
                              : 'Pasang'
                            : canAfford
                              ? 'Beli & Pasang'
                              : 'Saldo Kurang'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Shelf Category Switcher: Rak Umum vs Rak Buah vs Kulkas */}
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-800/80 bg-stone-900/80 px-4 py-2.5 sm:px-6">
              <button
                type="button"
                onClick={() => setShelfCategory('general')}
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  shelfCategory === 'general'
                    ? 'bg-stone-100 text-stone-950'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                <span>Rak Produk Umum (6 / 9 / 12 Slot)</span>
              </button>
              <button
                type="button"
                onClick={() => setShelfCategory('fruit')}
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  shelfCategory === 'fruit'
                    ? 'bg-amber-400 text-stone-950'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <Apple className="h-3.5 w-3.5" />
                <span>Rak Buah-buahan (3 / 4 / 5 Slot)</span>
              </button>
              <button
                type="button"
                onClick={() => setShelfCategory('fridge')}
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  shelfCategory === 'fridge'
                    ? 'bg-sky-400 text-stone-950'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <Snowflake className="h-3.5 w-3.5" />
                <span>Kulkas Minuman (3 / 4 / 6 Slot)</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-6">
              {/* Section 0: Meja Kasir Tambahan (Kasir 2) */}
              <section className="rounded-xl border border-emerald-500/30 bg-stone-950/55 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-md bg-teal-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                        KASIR 2
                      </span>
                      <h3 className="font-display text-sm sm:text-base font-bold text-white">
                        Meja Kasir Tambahan (Rak &amp; Conveyor Kasir 2)
                      </h3>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          secondCheckoutOwned
                            ? 'bg-emerald-600/80 text-white'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {secondCheckoutOwned ? 'Sudah Terpasang' : 'Tersedia'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-stone-300">
                      Tambah jalur kasir kedua lengkap dengan mesin POS, laci uang, terminal EDC, dan stand QRIS di sebelah Kasir 1. Pelanggan otomatis membagi antrean ke kasir terpendek dan siap dilayani olehmu, partner co-op, maupun Staf Kasir.
                    </p>
                  </div>

                  <div className="flex flex-col items-stretch sm:items-end justify-center gap-1.5 shrink-0 sm:min-w-[195px]">
                    {secondCheckoutOwned ? (
                      <div className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-4 py-2 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Kasir 2 Aktif</span>
                      </div>
                    ) : (
                      <>
                        <div className="font-mono-num text-sm font-bold text-emerald-400 sm:text-right">
                          {formatRupiah(SECOND_CHECKOUT_PRICE)}
                        </div>
                        <button
                          type="button"
                          onClick={onBuySecondCheckout}
                          disabled={balance < SECOND_CHECKOUT_PRICE}
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                        >
                          <Store className="h-3.5 w-3.5" />
                          <span>
                            {balance >= SECOND_CHECKOUT_PRICE ? 'Beli & Pasang Kasir 2' : 'Saldo Kurang'}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </section>

              {/* Section 1: Buy New Shelf */}
              <section>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      {shelfCategory === 'fruit'
                        ? 'Beli & Pasang Rak Buah Baru'
                        : shelfCategory === 'fridge'
                          ? 'Beli & Pasang Kulkas Minuman Baru'
                          : 'Beli & Pasang Rak Produk Umum Baru'}
                    </h3>
                    <p className="text-xs text-stone-400">
                      {categoryEmptyCount > 0
                        ? `Tersedia ${categoryEmptyCount} lokasi ${
                            shelfCategory === 'fruit'
                              ? 'rak buah'
                              : shelfCategory === 'fridge'
                                ? 'kulkas'
                                : 'rak umum'
                          } kosong di area toko saat ini.`
                        : lockedCategoryBaysCount > 0
                          ? `Semua ${categoryShelves.length} lokasi di area saat ini terisi. Tersedia +${lockedCategoryBaysCount} lokasi baru lewat Ekspansi Toko!`
                          : `Semua ${categoryShelves.length} lokasi ${
                              shelfCategory === 'fruit'
                                ? 'rak buah'
                                : shelfCategory === 'fridge'
                                  ? 'kulkas'
                                  : 'rak umum'
                            } sudah terisi.`}
                    </p>
                  </div>
                  {categoryEmptyCount === 0 && lockedCategoryBaysCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('expansion')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Buka Ekspansi Toko</span>
                    </button>
                  )}
                </div>

                <div
                  className={`grid grid-cols-1 gap-3 ${
                    currentTiers.length === 1 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                  }`}
                >
                  {currentTiers.map((def) => {
                    const canAfford = balance >= def.buyPrice;
                    const disabled = categoryEmptyCount === 0 || !canAfford;

                    return (
                      <div
                        key={def.tier}
                        className="flex flex-col justify-between rounded-xl border border-stone-700/80 bg-stone-800/60 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide text-white"
                              style={{ backgroundColor: def.accentHex }}
                            >
                              {def.badge}
                            </span>
                            <span className="font-mono-num text-xs font-semibold text-stone-300">
                              Maks {def.totalCapacity}{' '}
                              {shelfCategory === 'fruit'
                                ? 'buah'
                                : shelfCategory === 'fridge'
                                  ? 'minuman'
                                  : 'brg'}
                            </span>
                          </div>
                          <h4 className="font-display mt-2 text-sm font-bold text-white">
                            {def.name}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-stone-400">
                            {def.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-stone-700/60">
                          <div className="font-mono-num text-sm font-bold text-emerald-400 mb-2">
                            {formatRupiah(def.buyPrice)}
                          </div>
                          <button
                            type="button"
                            onClick={() => onBuyShelf(def.tier, shelfCategory)}
                            disabled={disabled}
                            className="w-full min-h-[42px] rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-stone-700/70 disabled:text-stone-500"
                          >
                            {categoryEmptyCount === 0
                              ? 'Lokasi Penuh'
                              : canAfford
                                ? 'Beli & Pasang'
                                : 'Saldo Kurang'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Section 2: Upgrade / Move / Status Installed Shelves */}
              <section>
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      {shelfCategory === 'fruit'
                        ? 'Atur & Upgrade Rak Buah Terpasang'
                        : shelfCategory === 'fridge'
                          ? 'Atur & Upgrade Kulkas Terpasang'
                          : 'Atur & Upgrade Rak Umum Terpasang'}
                    </h3>
                    <p className="text-xs text-stone-400">
                      Klik Pindah 3D untuk menggeser atau memutar posisi rak secara bebas. Stok tetap aman tersimpan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onResetLayout}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-200 transition-colors hover:bg-stone-700 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Semua Posisi</span>
                  </button>
                </div>

                <div className="divide-y divide-stone-800 rounded-xl border border-stone-800 bg-stone-950/40 px-3.5">
                  {installedCategoryShelves.map((shelf) => {
                    const currentDef = currentCatalog[shelf.tier];
                    const nextTiers = currentTiers.filter((t) => t.tier > shelf.tier);

                    return (
                      <div
                        key={shelf.bayIndex}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-semibold text-white">
                              {shelf.label}
                            </span>
                            <span
                              className="rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                              style={{ backgroundColor: currentDef.accentHex }}
                            >
                              {currentDef.shortName} · {currentDef.badge}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-stone-400">
                            Terisi{' '}
                            <strong className="font-mono-num text-stone-200">
                              {shelf.stockedItemCount}
                            </strong>{' '}
                            / {currentDef.totalCapacity}{' '}
                            {shelfCategory === 'fruit'
                              ? 'buah'
                              : shelfCategory === 'fridge'
                                ? 'minuman'
                                : 'barang'}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onStartMoveShelf(shelf.bayIndex)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-600/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-600/35 whitespace-nowrap"
                          >
                            <Move className="h-3.5 w-3.5" />
                            <span>Pindah 3D</span>
                          </button>
                          {nextTiers.length === 0 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Kapasitas Maksimal</span>
                            </span>
                          ) : (
                            nextTiers.map((target) => {
                              const upgradeCost = getShelfUpgradePrice(
                                shelf.tier,
                                target.tier,
                                shelfCategory
                              );
                              const canAfford = balance >= upgradeCost;

                              return (
                                <button
                                  key={target.tier}
                                  type="button"
                                  onClick={() => onUpgradeShelf(shelf.bayIndex, target.tier)}
                                  disabled={!canAfford}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-600/90 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-500 whitespace-nowrap"
                                >
                                  <ArrowUpCircle className="h-3.5 w-3.5" />
                                  <span>
                                    {target.shortName} ({target.badge}) · {formatRupiah(upgradeCost)}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-stone-800 px-4 py-3 sm:px-6 sm:py-3.5 text-xs text-stone-400">
          <span className="hidden sm:inline">Tekan ESC atau klik Tutup untuk kembali bermain</span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto min-h-[44px] sm:min-h-0 rounded-lg border border-stone-700 bg-stone-800 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-700 whitespace-nowrap shrink-0"
          >
            Kembali ke Toko
          </button>
        </div>
      </div>
    </div>
  );
}
