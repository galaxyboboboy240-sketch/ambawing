import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ProductCategory = 'general' | 'fruit' | 'fridge';
type ProductId =
  | 'milk'
  | 'bread'
  | 'coffee'
  | 'juice'
  | 'cereal'
  | 'chips'
  | 'chocolate'
  | 'biscuit'
  | 'wafer'
  | 'crackers'
  | 'noodle_cup'
  | 'soda'
  | 'tea_bottle'
  | 'nuts'
  | 'popcorn'
  | 'rice'
  | 'cooking_oil'
  | 'sugar'
  | 'flour'
  | 'noodle_pack'
  | 'soy_sauce'
  | 'chili_sauce'
  | 'sardines'
  | 'cheese'
  | 'yogurt'
  | 'butter'
  | 'condensed_milk'
  | 'chocolate_spread'
  | 'ice_cream'
  | 'oats'
  | 'candy'
  | 'cassava_chips'
  | 'pudding'
  | 'honey'
  | 'coffee_milk'
  | 'marshmallow'
  | 'seaweed'
  | 'granola'
  | 'soy_milk'
  | 'tuna_can'
  | 'mayonnaise'
  | 'pasta'
  | 'donut_pack'
  | 'peanut_butter'
  | 'coconut_water'
  | 'mineral_water'
  | 'matcha_latte'
  | 'lychee_tea'
  | 'mango_juice'
  | 'isotonic_drink'
  | 'lemon_tea'
  | 'chocolate_milk'
  | 'strawberry_milk'
  | 'almond_milk'
  | 'apple_juice'
  | 'oat_milk'
  | 'taro_milk'
  | 'thai_tea'
  | 'yogurt_drink'
  | 'sparkling_peach'
  | 'cola_zero'
  | 'green_tea_honey'
  | 'guava_juice'
  | 'iced_americano'
  | 'ginger_ale'
  | 'vanilla_latte'
  | 'melon_milk'
  | 'banana_milk'
  | 'kiwi_juice'
  | 'berry_smoothie'
  | 'orange_soda'
  | 'grape_soda'
  | 'oolong_tea'
  | 'cranberry_juice'
  | 'sparkling_water'
  | 'apple'
  | 'orange'
  | 'banana'
  | 'watermelon'
  | 'grape'
  | 'mango'
  | 'strawberry'
  | 'pineapple'
  | 'avocado'
  | 'papaya'
  | 'melon'
  | 'dragonfruit'
  | 'kiwi'
  | 'pear'
  | 'durian'
  | 'mangosteen'
  | 'rambutan'
  | 'salak'
  | 'guava'
  | 'lemon'
  | 'blueberry'
  | 'cherry'
  | 'pomegranate'
  | 'starfruit'
  | 'coconut'
  | 'lychee'
  | 'soursop'
  | 'longan'
  | 'passionfruit'
  | 'jackfruit'
  | 'olive_oil'
  | 'maple_syrup'
  | 'cornflakes'
  | 'strawberry_jam'
  | 'matcha_powder'
  | 'bbq_sauce'
  | 'pancake_mix'
  | 'cold_brew'
  | 'peach_tea'
  | 'kombucha';

type ShelfCategory = 'general' | 'fruit' | 'fridge';
type ShelfTier = 1 | 2 | 3;
type StoreExpansionLevel = 0 | 1 | 2 | 3;
type LicenseId =
  | 'starter'
  | 'lic_kitchen'
  | 'lic_drinks_fresh'
  | 'lic_fruit_local'
  | 'lic_snacks'
  | 'lic_pantry_dairy'
  | 'lic_drinks_cafe'
  | 'lic_drinks_premium'
  | 'lic_fruit_premium'
  | 'lic_gourmet_pantry';
type WarehouseStaffId = 'budi' | 'sari' | 'riko';
type CleaningToolType = 'mop' | 'broom';
type DirtSpotKind = 'spill' | 'trash';
type CleaningStaffId = 'tono' | 'lina' | 'bagus';
type CashierStaffId = 'dina' | 'fajar' | 'nadia';
const SECOND_CHECKOUT_PRICE = 280000;
const MAX_ACTIVE_DIRT_SPOTS = 10;
type FloorThemeId = 'terrazzo_klasik' | 'marmer_putih' | 'kayu_hangat' | 'keramik_modern';
type WallThemeId = 'sage_klasik' | 'krem_hangat' | 'biru_segar' | 'batubara_elegan' | 'terakota_hangat';
type DecorationId =
  | 'pendant_lamps'
  | 'indoor_greenery'
  | 'promo_bunting'
  | 'customer_lounge'
  | 'wall_gallery';
type DailyEventId =
  | 'normal'
  | 'hot_weather'
  | 'rainy_day'
  | 'weekend_rush'
  | 'fruit_festival'
  | 'payday_boom'
  | 'wholesale_promo';

const VALID_DAILY_EVENTS = new Set<DailyEventId>([
  'normal',
  'hot_weather',
  'rainy_day',
  'weekend_rush',
  'fruit_festival',
  'payday_boom',
  'wholesale_promo',
]);

function sanitizeDailyEventId(raw: unknown): DailyEventId {
  return typeof raw === 'string' && VALID_DAILY_EVENTS.has(raw as DailyEventId)
    ? (raw as DailyEventId)
    : 'normal';
}

const DEFAULT_STORE_NAME = 'TOKO SEGAR';

function sanitizeStoreName(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 22);
  return cleaned.length > 0 ? cleaned : DEFAULT_STORE_NAME;
}

const FLOOR_THEME_META: Record<FloorThemeId, { price: number; ratingBonus: number }> = {
  terrazzo_klasik: { price: 0, ratingBonus: 0 },
  marmer_putih: { price: 220000, ratingBonus: 0.08 },
  kayu_hangat: { price: 185000, ratingBonus: 0.06 },
  keramik_modern: { price: 260000, ratingBonus: 0.1 },
};

const WALL_THEME_META: Record<WallThemeId, { price: number; ratingBonus: number }> = {
  sage_klasik: { price: 0, ratingBonus: 0 },
  krem_hangat: { price: 140000, ratingBonus: 0.06 },
  biru_segar: { price: 165000, ratingBonus: 0.07 },
  terakota_hangat: { price: 195000, ratingBonus: 0.08 },
  batubara_elegan: { price: 245000, ratingBonus: 0.1 },
};

const DECORATION_META: Record<DecorationId, { price: number; ratingBonus: number }> = {
  pendant_lamps: { price: 175000, ratingBonus: 0.12 },
  indoor_greenery: { price: 145000, ratingBonus: 0.1 },
  promo_bunting: { price: 120000, ratingBonus: 0.08 },
  customer_lounge: { price: 230000, ratingBonus: 0.14 },
  wall_gallery: { price: 160000, ratingBonus: 0.1 },
};

function computeCustomizationRatingBonus(
  floorTheme: FloorThemeId,
  wallTheme: WallThemeId,
  activeDecorations: DecorationId[]
): number {
  const floorBonus = FLOOR_THEME_META[floorTheme]?.ratingBonus ?? 0;
  const wallBonus = WALL_THEME_META[wallTheme]?.ratingBonus ?? 0;
  const decoBonus = activeDecorations.reduce(
    (sum, id) => sum + (DECORATION_META[id]?.ratingBonus ?? 0),
    0
  );
  return Number((floorBonus + wallBonus + decoBonus).toFixed(2));
}

const LEVEL_XP_THRESHOLDS = [0, 120, 320, 620, 1050, 1600, 2250, 3000, 3850, 4800];

function getXpThresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  const idx = level - 1;
  if (idx < LEVEL_XP_THRESHOLDS.length) return LEVEL_XP_THRESHOLDS[idx];
  return LEVEL_XP_THRESHOLDS[LEVEL_XP_THRESHOLDS.length - 1] + (idx - (LEVEL_XP_THRESHOLDS.length - 1)) * 1000;
}

function getStoreLevel(totalXp: number): number {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (safeXp >= getXpThresholdForLevel(level + 1)) {
    level += 1;
  }
  return level;
}

const LICENSE_META: Record<
  LicenseId,
  { name: string; requiredLevel: number; price: number; productIds: ProductId[] }
> = {
  starter: {
    name: 'Paket Awal Minimarket',
    requiredLevel: 1,
    price: 0,
    productIds: [
      'bread', 'coffee', 'cereal', 'chips', 'biscuit', 'noodle_pack', 'rice', 'cooking_oil',
      'apple', 'orange', 'banana', 'papaya', 'watermelon',
      'milk', 'juice', 'tea_bottle', 'soda', 'mineral_water',
    ],
  },
  lic_kitchen: {
    name: 'Lisensi Dapur & Sembako',
    requiredLevel: 2,
    price: 150000,
    productIds: [
      'sugar', 'flour', 'soy_sauce', 'chili_sauce', 'sardines',
      'tuna_can', 'pasta', 'mayonnaise', 'oats', 'granola',
    ],
  },
  lic_drinks_fresh: {
    name: 'Lisensi Teh & Jus Segar',
    requiredLevel: 2,
    price: 170000,
    productIds: [
      'coffee_milk', 'soy_milk', 'coconut_water', 'lychee_tea', 'lemon_tea',
      'green_tea_honey', 'oolong_tea', 'isotonic_drink', 'mango_juice', 'apple_juice', 'guava_juice',
    ],
  },
  lic_fruit_local: {
    name: 'Lisensi Buah Tropis Lokal',
    requiredLevel: 3,
    price: 190000,
    productIds: [
      'pineapple', 'mango', 'avocado', 'melon', 'dragonfruit',
      'guava', 'coconut', 'salak', 'rambutan', 'starfruit',
    ],
  },
  lic_snacks: {
    name: 'Lisensi Camilan & Kue',
    requiredLevel: 3,
    price: 220000,
    productIds: [
      'chocolate', 'wafer', 'crackers', 'noodle_cup', 'nuts', 'popcorn',
      'candy', 'cassava_chips', 'pudding', 'marshmallow', 'seaweed', 'donut_pack',
    ],
  },
  lic_pantry_dairy: {
    name: 'Lisensi Susu, Selai & Beku',
    requiredLevel: 4,
    price: 280000,
    productIds: [
      'cheese', 'yogurt', 'butter', 'condensed_milk',
      'chocolate_spread', 'ice_cream', 'honey', 'peanut_butter',
    ],
  },
  lic_drinks_cafe: {
    name: 'Lisensi Minuman Kafe & Susu',
    requiredLevel: 4,
    price: 300000,
    productIds: [
      'matcha_latte', 'thai_tea', 'taro_milk', 'chocolate_milk', 'strawberry_milk',
      'melon_milk', 'banana_milk', 'iced_americano', 'vanilla_latte', 'almond_milk', 'oat_milk',
    ],
  },
  lic_drinks_premium: {
    name: 'Lisensi Soda & Smoothie Spesial',
    requiredLevel: 5,
    price: 340000,
    productIds: [
      'yogurt_drink', 'sparkling_peach', 'cola_zero', 'ginger_ale', 'kiwi_juice',
      'berry_smoothie', 'orange_soda', 'grape_soda', 'cranberry_juice', 'sparkling_water',
    ],
  },
  lic_fruit_premium: {
    name: 'Lisensi Buah Impor & Eksotis',
    requiredLevel: 5,
    price: 380000,
    productIds: [
      'grape', 'strawberry', 'kiwi', 'pear', 'durian', 'mangosteen', 'lemon',
      'blueberry', 'cherry', 'pomegranate', 'lychee', 'soursop', 'longan', 'passionfruit', 'jackfruit',
    ],
  },
  lic_gourmet_pantry: {
    name: 'Lisensi Dapur Gourmet & Minuman',
    requiredLevel: 6,
    price: 420000,
    productIds: [
      'olive_oil', 'maple_syrup', 'cornflakes', 'strawberry_jam', 'matcha_powder',
      'bbq_sauce', 'pancake_mix', 'cold_brew', 'peach_tea', 'kombucha',
    ],
  },
};

const PRODUCT_TO_LICENSE: Record<ProductId, LicenseId> = (() => {
  const map = {} as Record<ProductId, LicenseId>;
  (Object.keys(LICENSE_META) as LicenseId[]).forEach((licId) => {
    LICENSE_META[licId].productIds.forEach((pid) => {
      map[pid] = licId;
    });
  });
  return map;
})();

function isProductUnlocked(productId: ProductId, unlockedLicenses: LicenseId[]): boolean {
  const licId = PRODUCT_TO_LICENSE[productId];
  if (!licId || licId === 'starter') return true;
  return unlockedLicenses.includes(licId);
}

const WAREHOUSE_STAFF_META: Record<
  WarehouseStaffId,
  { shortName: string; requiredLevel: number; hireCost: number; dailyWage: number }
> = {
  budi: { shortName: 'Budi', requiredLevel: 1, hireCost: 180000, dailyWage: 65000 },
  sari: { shortName: 'Sari', requiredLevel: 3, hireCost: 320000, dailyWage: 95000 },
  riko: { shortName: 'Riko', requiredLevel: 5, hireCost: 480000, dailyWage: 130000 },
};

const CLEANING_STAFF_META: Record<
  CleaningStaffId,
  { shortName: string; requiredLevel: number; hireCost: number; dailyWage: number }
> = {
  tono: { shortName: 'Tono', requiredLevel: 1, hireCost: 180000, dailyWage: 65000 },
  lina: { shortName: 'Lina', requiredLevel: 3, hireCost: 320000, dailyWage: 95000 },
  bagus: { shortName: 'Bagus', requiredLevel: 5, hireCost: 480000, dailyWage: 130000 },
};

const CASHIER_STAFF_META: Record<
  CashierStaffId,
  { shortName: string; requiredLevel: number; hireCost: number; dailyWage: number }
> = {
  dina: { shortName: 'Dina', requiredLevel: 1, hireCost: 200000, dailyWage: 75000 },
  fajar: { shortName: 'Fajar', requiredLevel: 3, hireCost: 350000, dailyWage: 110000 },
  nadia: { shortName: 'Nadia', requiredLevel: 5, hireCost: 520000, dailyWage: 150000 },
};

const STORE_EXPANSION_PRICE: Record<StoreExpansionLevel, number> = {
  0: 0,
  1: 750000,
  2: 1450000,
  3: 2400000,
};

const STORE_EXPANSION_EXTRA_RENT: Record<StoreExpansionLevel, number> = {
  0: 0,
  1: 20000,
  2: 40000,
  3: 65000,
};

const FRIDGE_DRINK_IDS = new Set<ProductId>([
  'milk',
  'juice',
  'soda',
  'tea_bottle',
  'coffee_milk',
  'soy_milk',
  'coconut_water',
  'mineral_water',
  'matcha_latte',
  'lychee_tea',
  'mango_juice',
  'isotonic_drink',
  'lemon_tea',
  'chocolate_milk',
  'strawberry_milk',
  'almond_milk',
  'apple_juice',
  'oat_milk',
  'taro_milk',
  'thai_tea',
  'yogurt_drink',
  'sparkling_peach',
  'cola_zero',
  'green_tea_honey',
  'guava_juice',
  'iced_americano',
  'ginger_ale',
  'vanilla_latte',
  'melon_milk',
  'banana_milk',
  'kiwi_juice',
  'berry_smoothie',
  'orange_soda',
  'grape_soda',
  'oolong_tea',
  'cranberry_juice',
  'sparkling_water',
  'cold_brew',
  'peach_tea',
  'kombucha',
]);

interface ProductMeta {
  id: ProductId;
  category: ProductCategory;
  shortName: string;
  wholesaleBoxPrice: number;
  itemsPerBox: number;
  basePrice: number;
  minPrice: number;
  maxPrice: number;
}

const PRODUCT_META: Record<ProductId, ProductMeta> = {
  milk: { id: 'milk', category: 'fridge', shortName: 'Susu Segar', wholesaleBoxPrice: 90000, itemsPerBox: 6, basePrice: 16000, minPrice: 13000, maxPrice: 18000 },
  bread: { id: 'bread', category: 'general', shortName: 'Roti Tawar', wholesaleBoxPrice: 78000, itemsPerBox: 6, basePrice: 14500, minPrice: 11000, maxPrice: 19500 },
  coffee: { id: 'coffee', category: 'general', shortName: 'Kopi Arabika', wholesaleBoxPrice: 147000, itemsPerBox: 6, basePrice: 27000, minPrice: 21000, maxPrice: 36500 },
  juice: { id: 'juice', category: 'fridge', shortName: 'Jus Jeruk', wholesaleBoxPrice: 84000, itemsPerBox: 6, basePrice: 15000, minPrice: 12000, maxPrice: 16500 },
  cereal: { id: 'cereal', category: 'general', shortName: 'Sereal Madu', wholesaleBoxPrice: 123000, itemsPerBox: 6, basePrice: 22500, minPrice: 17000, maxPrice: 30500 },
  chips: { id: 'chips', category: 'general', shortName: 'Keripik BBQ', wholesaleBoxPrice: 75000, itemsPerBox: 6, basePrice: 13500, minPrice: 10500, maxPrice: 18500 },
  chocolate: { id: 'chocolate', category: 'general', shortName: 'Cokelat Susu', wholesaleBoxPrice: 99000, itemsPerBox: 6, basePrice: 18000, minPrice: 14000, maxPrice: 24500 },
  biscuit: { id: 'biscuit', category: 'general', shortName: 'Biskuit Krim', wholesaleBoxPrice: 63000, itemsPerBox: 6, basePrice: 11500, minPrice: 9000, maxPrice: 15500 },
  wafer: { id: 'wafer', category: 'general', shortName: 'Wafer Vanila', wholesaleBoxPrice: 69000, itemsPerBox: 6, basePrice: 12500, minPrice: 9500, maxPrice: 17000 },
  crackers: { id: 'crackers', category: 'general', shortName: 'Krekers Asin', wholesaleBoxPrice: 57000, itemsPerBox: 6, basePrice: 10500, minPrice: 8000, maxPrice: 14500 },
  noodle_cup: { id: 'noodle_cup', category: 'general', shortName: 'Mi Gelas', wholesaleBoxPrice: 48000, itemsPerBox: 6, basePrice: 8500, minPrice: 6500, maxPrice: 11500 },
  soda: { id: 'soda', category: 'fridge', shortName: 'Soda Lemon', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  tea_bottle: { id: 'tea_bottle', category: 'fridge', shortName: 'Teh Melati', wholesaleBoxPrice: 48000, itemsPerBox: 6, basePrice: 8500, minPrice: 7000, maxPrice: 9500 },
  nuts: { id: 'nuts', category: 'general', shortName: 'Kacang Gurih', wholesaleBoxPrice: 87000, itemsPerBox: 6, basePrice: 16000, minPrice: 12500, maxPrice: 21500 },
  popcorn: { id: 'popcorn', category: 'general', shortName: 'Popcorn Manis', wholesaleBoxPrice: 81000, itemsPerBox: 6, basePrice: 15000, minPrice: 11500, maxPrice: 20500 },
  rice: { id: 'rice', category: 'general', shortName: 'Beras 2kg', wholesaleBoxPrice: 156000, itemsPerBox: 6, basePrice: 28500, minPrice: 22000, maxPrice: 38000 },
  cooking_oil: { id: 'cooking_oil', category: 'general', shortName: 'Minyak 1L', wholesaleBoxPrice: 96000, itemsPerBox: 6, basePrice: 17500, minPrice: 13500, maxPrice: 23500 },
  sugar: { id: 'sugar', category: 'general', shortName: 'Gula 1kg', wholesaleBoxPrice: 90000, itemsPerBox: 6, basePrice: 16500, minPrice: 12500, maxPrice: 22000 },
  flour: { id: 'flour', category: 'general', shortName: 'Tepung 1kg', wholesaleBoxPrice: 69000, itemsPerBox: 6, basePrice: 12500, minPrice: 9500, maxPrice: 17000 },
  noodle_pack: { id: 'noodle_pack', category: 'general', shortName: 'Mi Goreng', wholesaleBoxPrice: 21000, itemsPerBox: 6, basePrice: 4000, minPrice: 3000, maxPrice: 5500 },
  soy_sauce: { id: 'soy_sauce', category: 'general', shortName: 'Kecap 275ml', wholesaleBoxPrice: 78000, itemsPerBox: 6, basePrice: 14500, minPrice: 11000, maxPrice: 19500 },
  chili_sauce: { id: 'chili_sauce', category: 'general', shortName: 'Saus Sambal', wholesaleBoxPrice: 75000, itemsPerBox: 6, basePrice: 14000, minPrice: 10500, maxPrice: 19000 },
  sardines: { id: 'sardines', category: 'general', shortName: 'Sarden Kaleng', wholesaleBoxPrice: 60000, itemsPerBox: 6, basePrice: 11000, minPrice: 8500, maxPrice: 15000 },
  cheese: { id: 'cheese', category: 'general', shortName: 'Keju Blok', wholesaleBoxPrice: 120000, itemsPerBox: 6, basePrice: 22000, minPrice: 17000, maxPrice: 29500 },
  yogurt: { id: 'yogurt', category: 'general', shortName: 'Yogurt Cup', wholesaleBoxPrice: 54000, itemsPerBox: 6, basePrice: 10000, minPrice: 7500, maxPrice: 13500 },
  butter: { id: 'butter', category: 'general', shortName: 'Mentega 200g', wholesaleBoxPrice: 102000, itemsPerBox: 6, basePrice: 18500, minPrice: 14500, maxPrice: 25000 },
  condensed_milk: { id: 'condensed_milk', category: 'general', shortName: 'SKM Kaleng', wholesaleBoxPrice: 69000, itemsPerBox: 6, basePrice: 12500, minPrice: 9500, maxPrice: 17000 },
  chocolate_spread: { id: 'chocolate_spread', category: 'general', shortName: 'Selai Cokelat', wholesaleBoxPrice: 135000, itemsPerBox: 6, basePrice: 24500, minPrice: 19000, maxPrice: 33000 },
  ice_cream: { id: 'ice_cream', category: 'general', shortName: 'Es Krim Cup', wholesaleBoxPrice: 57000, itemsPerBox: 6, basePrice: 10500, minPrice: 8000, maxPrice: 14500 },
  oats: { id: 'oats', category: 'general', shortName: 'Oatmeal 400g', wholesaleBoxPrice: 111000, itemsPerBox: 6, basePrice: 20500, minPrice: 16000, maxPrice: 27500 },
  candy: { id: 'candy', category: 'general', shortName: 'Permen Mint', wholesaleBoxPrice: 45000, itemsPerBox: 6, basePrice: 8500, minPrice: 6500, maxPrice: 11500 },
  cassava_chips: { id: 'cassava_chips', category: 'general', shortName: 'Keripik Balado', wholesaleBoxPrice: 63000, itemsPerBox: 6, basePrice: 11500, minPrice: 9000, maxPrice: 15500 },
  pudding: { id: 'pudding', category: 'general', shortName: 'Puding Instan', wholesaleBoxPrice: 54000, itemsPerBox: 6, basePrice: 10000, minPrice: 7500, maxPrice: 13500 },
  honey: { id: 'honey', category: 'general', shortName: 'Madu 250ml', wholesaleBoxPrice: 150000, itemsPerBox: 6, basePrice: 27500, minPrice: 21500, maxPrice: 37000 },
  coffee_milk: { id: 'coffee_milk', category: 'fridge', shortName: 'Kopi Susu', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  marshmallow: { id: 'marshmallow', category: 'general', shortName: 'Marshmallow', wholesaleBoxPrice: 54000, itemsPerBox: 6, basePrice: 10000, minPrice: 7500, maxPrice: 13500 },
  seaweed: { id: 'seaweed', category: 'general', shortName: 'Nori Panggang', wholesaleBoxPrice: 45000, itemsPerBox: 6, basePrice: 8500, minPrice: 6500, maxPrice: 11500 },
  granola: { id: 'granola', category: 'general', shortName: 'Granola 250g', wholesaleBoxPrice: 126000, itemsPerBox: 6, basePrice: 23000, minPrice: 18000, maxPrice: 31000 },
  soy_milk: { id: 'soy_milk', category: 'fridge', shortName: 'Susu Kedelai', wholesaleBoxPrice: 48000, itemsPerBox: 6, basePrice: 8500, minPrice: 7000, maxPrice: 9500 },
  tuna_can: { id: 'tuna_can', category: 'general', shortName: 'Tuna Kaleng', wholesaleBoxPrice: 96000, itemsPerBox: 6, basePrice: 17500, minPrice: 13500, maxPrice: 23500 },
  mayonnaise: { id: 'mayonnaise', category: 'general', shortName: 'Mayones 250ml', wholesaleBoxPrice: 84000, itemsPerBox: 6, basePrice: 15500, minPrice: 12000, maxPrice: 21000 },
  pasta: { id: 'pasta', category: 'general', shortName: 'Spaghetti 450g', wholesaleBoxPrice: 75000, itemsPerBox: 6, basePrice: 14000, minPrice: 10500, maxPrice: 19000 },
  donut_pack: { id: 'donut_pack', category: 'general', shortName: 'Donat Mini', wholesaleBoxPrice: 72000, itemsPerBox: 6, basePrice: 13000, minPrice: 10000, maxPrice: 17500 },
  peanut_butter: { id: 'peanut_butter', category: 'general', shortName: 'Selai Kacang', wholesaleBoxPrice: 114000, itemsPerBox: 6, basePrice: 21000, minPrice: 16000, maxPrice: 28500 },
  coconut_water: { id: 'coconut_water', category: 'fridge', shortName: 'Air Kelapa', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  mineral_water: { id: 'mineral_water', category: 'fridge', shortName: 'Air Mineral', wholesaleBoxPrice: 24000, itemsPerBox: 6, basePrice: 4500, minPrice: 3500, maxPrice: 5000 },
  matcha_latte: { id: 'matcha_latte', category: 'fridge', shortName: 'Matcha Latte', wholesaleBoxPrice: 66000, itemsPerBox: 6, basePrice: 11500, minPrice: 9500, maxPrice: 13000 },
  lychee_tea: { id: 'lychee_tea', category: 'fridge', shortName: 'Teh Leci', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  mango_juice: { id: 'mango_juice', category: 'fridge', shortName: 'Jus Mangga', wholesaleBoxPrice: 84000, itemsPerBox: 6, basePrice: 15000, minPrice: 12000, maxPrice: 16500 },
  isotonic_drink: { id: 'isotonic_drink', category: 'fridge', shortName: 'Isotonik Ion', wholesaleBoxPrice: 48000, itemsPerBox: 6, basePrice: 8500, minPrice: 7000, maxPrice: 9500 },
  lemon_tea: { id: 'lemon_tea', category: 'fridge', shortName: 'Teh Lemon', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  chocolate_milk: { id: 'chocolate_milk', category: 'fridge', shortName: 'Susu Cokelat', wholesaleBoxPrice: 93000, itemsPerBox: 6, basePrice: 16500, minPrice: 13500, maxPrice: 18500 },
  strawberry_milk: { id: 'strawberry_milk', category: 'fridge', shortName: 'Susu Stroberi', wholesaleBoxPrice: 93000, itemsPerBox: 6, basePrice: 16500, minPrice: 13500, maxPrice: 18500 },
  almond_milk: { id: 'almond_milk', category: 'fridge', shortName: 'Susu Almond', wholesaleBoxPrice: 126000, itemsPerBox: 6, basePrice: 22500, minPrice: 18500, maxPrice: 25000 },
  apple_juice: { id: 'apple_juice', category: 'fridge', shortName: 'Jus Apel', wholesaleBoxPrice: 87000, itemsPerBox: 6, basePrice: 15500, minPrice: 12500, maxPrice: 17500 },
  oat_milk: { id: 'oat_milk', category: 'fridge', shortName: 'Susu Oat', wholesaleBoxPrice: 114000, itemsPerBox: 6, basePrice: 20500, minPrice: 17000, maxPrice: 22500 },
  taro_milk: { id: 'taro_milk', category: 'fridge', shortName: 'Susu Taro', wholesaleBoxPrice: 63000, itemsPerBox: 6, basePrice: 11500, minPrice: 9500, maxPrice: 12500 },
  thai_tea: { id: 'thai_tea', category: 'fridge', shortName: 'Thai Tea', wholesaleBoxPrice: 60000, itemsPerBox: 6, basePrice: 11000, minPrice: 9000, maxPrice: 12000 },
  yogurt_drink: { id: 'yogurt_drink', category: 'fridge', shortName: 'Yogurt Berry', wholesaleBoxPrice: 57000, itemsPerBox: 6, basePrice: 10000, minPrice: 8500, maxPrice: 11500 },
  sparkling_peach: { id: 'sparkling_peach', category: 'fridge', shortName: 'Soda Persik', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  cola_zero: { id: 'cola_zero', category: 'fridge', shortName: 'Kola Zero', wholesaleBoxPrice: 48000, itemsPerBox: 6, basePrice: 8500, minPrice: 7000, maxPrice: 9500 },
  green_tea_honey: { id: 'green_tea_honey', category: 'fridge', shortName: 'Teh Hijau', wholesaleBoxPrice: 54000, itemsPerBox: 6, basePrice: 9500, minPrice: 8000, maxPrice: 11000 },
  guava_juice: { id: 'guava_juice', category: 'fridge', shortName: 'Jus Jambu', wholesaleBoxPrice: 78000, itemsPerBox: 6, basePrice: 14000, minPrice: 11500, maxPrice: 15500 },
  iced_americano: { id: 'iced_americano', category: 'fridge', shortName: 'Americano', wholesaleBoxPrice: 57000, itemsPerBox: 6, basePrice: 10000, minPrice: 8500, maxPrice: 11500 },
  ginger_ale: { id: 'ginger_ale', category: 'fridge', shortName: 'Soda Jahe', wholesaleBoxPrice: 54000, itemsPerBox: 6, basePrice: 9500, minPrice: 8000, maxPrice: 11000 },
  vanilla_latte: { id: 'vanilla_latte', category: 'fridge', shortName: 'Vanila Latte', wholesaleBoxPrice: 66000, itemsPerBox: 6, basePrice: 11500, minPrice: 9500, maxPrice: 13000 },
  melon_milk: { id: 'melon_milk', category: 'fridge', shortName: 'Susu Melon', wholesaleBoxPrice: 93000, itemsPerBox: 6, basePrice: 16500, minPrice: 13500, maxPrice: 18500 },
  banana_milk: { id: 'banana_milk', category: 'fridge', shortName: 'Susu Pisang', wholesaleBoxPrice: 60000, itemsPerBox: 6, basePrice: 11000, minPrice: 9000, maxPrice: 12000 },
  kiwi_juice: { id: 'kiwi_juice', category: 'fridge', shortName: 'Jus Kiwi', wholesaleBoxPrice: 87000, itemsPerBox: 6, basePrice: 15500, minPrice: 12500, maxPrice: 17000 },
  berry_smoothie: { id: 'berry_smoothie', category: 'fridge', shortName: 'Smoothie Berry', wholesaleBoxPrice: 72000, itemsPerBox: 6, basePrice: 13000, minPrice: 10500, maxPrice: 14500 },
  orange_soda: { id: 'orange_soda', category: 'fridge', shortName: 'Soda Jeruk', wholesaleBoxPrice: 48000, itemsPerBox: 6, basePrice: 8500, minPrice: 7000, maxPrice: 9500 },
  grape_soda: { id: 'grape_soda', category: 'fridge', shortName: 'Soda Anggur', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  oolong_tea: { id: 'oolong_tea', category: 'fridge', shortName: 'Teh Oolong', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10500 },
  cranberry_juice: { id: 'cranberry_juice', category: 'fridge', shortName: 'Jus Cranberry', wholesaleBoxPrice: 108000, itemsPerBox: 6, basePrice: 19500, minPrice: 16000, maxPrice: 21500 },
  sparkling_water: { id: 'sparkling_water', category: 'fridge', shortName: 'Air Soda', wholesaleBoxPrice: 42000, itemsPerBox: 6, basePrice: 7500, minPrice: 6000, maxPrice: 8500 },
  apple: { id: 'apple', category: 'fruit', shortName: 'Apel Merah', wholesaleBoxPrice: 72000, itemsPerBox: 6, basePrice: 12500, minPrice: 10500, maxPrice: 13500 },
  orange: { id: 'orange', category: 'fruit', shortName: 'Jeruk Manis', wholesaleBoxPrice: 66000, itemsPerBox: 6, basePrice: 11500, minPrice: 9500, maxPrice: 12500 },
  banana: { id: 'banana', category: 'fruit', shortName: 'Pisang Segar', wholesaleBoxPrice: 78000, itemsPerBox: 6, basePrice: 13500, minPrice: 11500, maxPrice: 14500 },
  watermelon: { id: 'watermelon', category: 'fruit', shortName: 'Semangka', wholesaleBoxPrice: 96000, itemsPerBox: 6, basePrice: 17000, minPrice: 14000, maxPrice: 18000 },
  grape: { id: 'grape', category: 'fruit', shortName: 'Anggur Ungu', wholesaleBoxPrice: 108000, itemsPerBox: 6, basePrice: 19000, minPrice: 16000, maxPrice: 20500 },
  mango: { id: 'mango', category: 'fruit', shortName: 'Mangga Harum', wholesaleBoxPrice: 84000, itemsPerBox: 6, basePrice: 14500, minPrice: 12000, maxPrice: 15500 },
  strawberry: { id: 'strawberry', category: 'fruit', shortName: 'Stroberi', wholesaleBoxPrice: 90000, itemsPerBox: 6, basePrice: 15500, minPrice: 13000, maxPrice: 17000 },
  pineapple: { id: 'pineapple', category: 'fruit', shortName: 'Nanas Madu', wholesaleBoxPrice: 69000, itemsPerBox: 6, basePrice: 12000, minPrice: 10000, maxPrice: 13000 },
  avocado: { id: 'avocado', category: 'fruit', shortName: 'Alpukat', wholesaleBoxPrice: 99000, itemsPerBox: 6, basePrice: 17500, minPrice: 14500, maxPrice: 18500 },
  papaya: { id: 'papaya', category: 'fruit', shortName: 'Pepaya', wholesaleBoxPrice: 57000, itemsPerBox: 6, basePrice: 10000, minPrice: 8000, maxPrice: 11000 },
  melon: { id: 'melon', category: 'fruit', shortName: 'Melon Madu', wholesaleBoxPrice: 102000, itemsPerBox: 6, basePrice: 18000, minPrice: 15000, maxPrice: 19000 },
  dragonfruit: { id: 'dragonfruit', category: 'fruit', shortName: 'Buah Naga', wholesaleBoxPrice: 84000, itemsPerBox: 6, basePrice: 14500, minPrice: 12000, maxPrice: 16000 },
  kiwi: { id: 'kiwi', category: 'fruit', shortName: 'Kiwi Hijau', wholesaleBoxPrice: 114000, itemsPerBox: 6, basePrice: 20000, minPrice: 16500, maxPrice: 21500 },
  pear: { id: 'pear', category: 'fruit', shortName: 'Pir Madu', wholesaleBoxPrice: 90000, itemsPerBox: 6, basePrice: 15500, minPrice: 13000, maxPrice: 17000 },
  durian: { id: 'durian', category: 'fruit', shortName: 'Durian', wholesaleBoxPrice: 138000, itemsPerBox: 6, basePrice: 24500, minPrice: 20500, maxPrice: 26000 },
  mangosteen: { id: 'mangosteen', category: 'fruit', shortName: 'Manggis', wholesaleBoxPrice: 93000, itemsPerBox: 6, basePrice: 16500, minPrice: 13500, maxPrice: 17500 },
  rambutan: { id: 'rambutan', category: 'fruit', shortName: 'Rambutan', wholesaleBoxPrice: 66000, itemsPerBox: 6, basePrice: 11500, minPrice: 9500, maxPrice: 12500 },
  salak: { id: 'salak', category: 'fruit', shortName: 'Salak Pondoh', wholesaleBoxPrice: 57000, itemsPerBox: 6, basePrice: 10000, minPrice: 8000, maxPrice: 11000 },
  guava: { id: 'guava', category: 'fruit', shortName: 'Jambu Kristal', wholesaleBoxPrice: 63000, itemsPerBox: 6, basePrice: 11000, minPrice: 9000, maxPrice: 12000 },
  lemon: { id: 'lemon', category: 'fruit', shortName: 'Lemon', wholesaleBoxPrice: 81000, itemsPerBox: 6, basePrice: 14000, minPrice: 11500, maxPrice: 15500 },
  blueberry: { id: 'blueberry', category: 'fruit', shortName: 'Blueberry', wholesaleBoxPrice: 120000, itemsPerBox: 6, basePrice: 21000, minPrice: 17500, maxPrice: 22500 },
  cherry: { id: 'cherry', category: 'fruit', shortName: 'Ceri Merah', wholesaleBoxPrice: 126000, itemsPerBox: 6, basePrice: 22000, minPrice: 18500, maxPrice: 23500 },
  pomegranate: { id: 'pomegranate', category: 'fruit', shortName: 'Delima', wholesaleBoxPrice: 102000, itemsPerBox: 6, basePrice: 18000, minPrice: 15000, maxPrice: 19500 },
  starfruit: { id: 'starfruit', category: 'fruit', shortName: 'Belimbing', wholesaleBoxPrice: 60000, itemsPerBox: 6, basePrice: 10500, minPrice: 8500, maxPrice: 11500 },
  coconut: { id: 'coconut', category: 'fruit', shortName: 'Kelapa Muda', wholesaleBoxPrice: 51000, itemsPerBox: 6, basePrice: 9000, minPrice: 7500, maxPrice: 10000 },
  lychee: { id: 'lychee', category: 'fruit', shortName: 'Leci Manis', wholesaleBoxPrice: 96000, itemsPerBox: 6, basePrice: 17000, minPrice: 14000, maxPrice: 18500 },
  soursop: { id: 'soursop', category: 'fruit', shortName: 'Sirsak', wholesaleBoxPrice: 75000, itemsPerBox: 6, basePrice: 13000, minPrice: 11000, maxPrice: 14500 },
  longan: { id: 'longan', category: 'fruit', shortName: 'Kelengkeng', wholesaleBoxPrice: 87000, itemsPerBox: 6, basePrice: 15000, minPrice: 12500, maxPrice: 16500 },
  passionfruit: { id: 'passionfruit', category: 'fruit', shortName: 'Markisa Ungu', wholesaleBoxPrice: 78000, itemsPerBox: 6, basePrice: 13500, minPrice: 11500, maxPrice: 15000 },
  jackfruit: { id: 'jackfruit', category: 'fruit', shortName: 'Nangka Madu', wholesaleBoxPrice: 105000, itemsPerBox: 6, basePrice: 18500, minPrice: 15500, maxPrice: 20000 },
  olive_oil: { id: 'olive_oil', category: 'general', shortName: 'Minyak Zaitun', wholesaleBoxPrice: 198000, itemsPerBox: 6, basePrice: 36000, minPrice: 28000, maxPrice: 48500 },
  maple_syrup: { id: 'maple_syrup', category: 'general', shortName: 'Sirup Maple', wholesaleBoxPrice: 180000, itemsPerBox: 6, basePrice: 33000, minPrice: 25500, maxPrice: 44500 },
  cornflakes: { id: 'cornflakes', category: 'general', shortName: 'Cornflakes', wholesaleBoxPrice: 114000, itemsPerBox: 6, basePrice: 21000, minPrice: 16000, maxPrice: 28500 },
  strawberry_jam: { id: 'strawberry_jam', category: 'general', shortName: 'Selai Stroberi', wholesaleBoxPrice: 126000, itemsPerBox: 6, basePrice: 23000, minPrice: 18000, maxPrice: 31000 },
  matcha_powder: { id: 'matcha_powder', category: 'general', shortName: 'Bubuk Matcha', wholesaleBoxPrice: 144000, itemsPerBox: 6, basePrice: 26500, minPrice: 20500, maxPrice: 35500 },
  bbq_sauce: { id: 'bbq_sauce', category: 'general', shortName: 'Saus BBQ', wholesaleBoxPrice: 90000, itemsPerBox: 6, basePrice: 16500, minPrice: 12500, maxPrice: 22500 },
  pancake_mix: { id: 'pancake_mix', category: 'general', shortName: 'Tepung Panekuk', wholesaleBoxPrice: 96000, itemsPerBox: 6, basePrice: 17500, minPrice: 13500, maxPrice: 23500 },
  cold_brew: { id: 'cold_brew', category: 'fridge', shortName: 'Cold Brew', wholesaleBoxPrice: 75000, itemsPerBox: 6, basePrice: 13500, minPrice: 11000, maxPrice: 15000 },
  peach_tea: { id: 'peach_tea', category: 'fridge', shortName: 'Teh Persik', wholesaleBoxPrice: 54000, itemsPerBox: 6, basePrice: 9500, minPrice: 8000, maxPrice: 11000 },
  kombucha: { id: 'kombucha', category: 'fridge', shortName: 'Kombucha', wholesaleBoxPrice: 84000, itemsPerBox: 6, basePrice: 15000, minPrice: 12500, maxPrice: 17000 },
};

function createEmptySalesCounts(): Record<ProductId, number> {
  const counts = {} as Record<ProductId, number>;
  for (const key of Object.keys(PRODUCT_META) as ProductId[]) {
    counts[key] = 0;
  }
  return counts;
}

const SHELF_BAYS_META: {
  index: number;
  category: ShelfCategory;
  requiredExpansion: StoreExpansionLevel;
  defaultX: number;
  defaultZ: number;
  defaultRotY: number;
}[] = [
  { index: 0, category: 'general', requiredExpansion: 0, defaultX: -3.2, defaultZ: -3.6, defaultRotY: 0 },
  { index: 1, category: 'general', requiredExpansion: 0, defaultX: 1.4, defaultZ: -3.6, defaultRotY: 0 },
  { index: 2, category: 'general', requiredExpansion: 0, defaultX: -3.2, defaultZ: -0.2, defaultRotY: 0 },
  { index: 3, category: 'general', requiredExpansion: 0, defaultX: 1.1, defaultZ: -5.92, defaultRotY: 0 },
  { index: 4, category: 'general', requiredExpansion: 0, defaultX: 5.0, defaultZ: -1.1, defaultRotY: -Math.PI / 2 },
  { index: 5, category: 'general', requiredExpansion: 0, defaultX: -3.2, defaultZ: 1.65, defaultRotY: 0 },
  { index: 6, category: 'fruit', requiredExpansion: 0, defaultX: -6.92, defaultZ: -1.9, defaultRotY: Math.PI / 2 },
  { index: 7, category: 'fruit', requiredExpansion: 0, defaultX: -4.45, defaultZ: 5.82, defaultRotY: Math.PI },
  { index: 8, category: 'fruit', requiredExpansion: 0, defaultX: 3.9, defaultZ: 5.82, defaultRotY: Math.PI },
  { index: 9, category: 'fridge', requiredExpansion: 0, defaultX: -5.15, defaultZ: -5.98, defaultRotY: 0 },
  { index: 10, category: 'fridge', requiredExpansion: 0, defaultX: -3.75, defaultZ: -5.98, defaultRotY: 0 },
  { index: 11, category: 'fridge', requiredExpansion: 0, defaultX: -2.35, defaultZ: -5.98, defaultRotY: 0 },
  { index: 12, category: 'general', requiredExpansion: 1, defaultX: -3.2, defaultZ: -8.15, defaultRotY: 0 },
  { index: 13, category: 'general', requiredExpansion: 1, defaultX: 2.0, defaultZ: -8.15, defaultRotY: 0 },
  { index: 14, category: 'fridge', requiredExpansion: 1, defaultX: 5.55, defaultZ: -8.15, defaultRotY: 0 },
  { index: 15, category: 'general', requiredExpansion: 2, defaultX: -3.2, defaultZ: -11.35, defaultRotY: 0 },
  { index: 16, category: 'fruit', requiredExpansion: 2, defaultX: -6.92, defaultZ: -11.35, defaultRotY: Math.PI / 2 },
  { index: 17, category: 'fridge', requiredExpansion: 2, defaultX: 2.0, defaultZ: -11.35, defaultRotY: 0 },
  { index: 18, category: 'general', requiredExpansion: 3, defaultX: 1.8, defaultZ: -14.7, defaultRotY: 0 },
  { index: 19, category: 'fruit', requiredExpansion: 3, defaultX: -6.92, defaultZ: -14.7, defaultRotY: Math.PI / 2 },
  { index: 20, category: 'fridge', requiredExpansion: 3, defaultX: -3.2, defaultZ: -14.7, defaultRotY: 0 },
];

interface ShelfLayoutTransform {
  x: number;
  z: number;
  rotY: number;
}

function getDefaultShelfLayouts(): ShelfLayoutTransform[] {
  return SHELF_BAYS_META.map((b) => ({ x: b.defaultX, z: b.defaultZ, rotY: b.defaultRotY }));
}

const STARTER_TIERS: (ShelfTier | null)[] = [
  1, null, null, null, null, null,
  null, null, null,
  null, null, null,
  null, null, null,
  null, null, null,
  null, null, null,
];

const SHELF_BUY_PRICE: Record<ShelfCategory, Record<ShelfTier, number>> = {
  general: { 1: 180000, 2: 320000, 3: 480000 },
  fruit: { 1: 150000, 2: 240000, 3: 340000 },
  fridge: { 1: 220000, 2: 340000, 3: 490000 },
};

const SHELF_SLOT_COUNTS: Record<ShelfCategory, Record<ShelfTier, number>> = {
  general: { 1: 6, 2: 9, 3: 12 },
  fruit: { 1: 3, 2: 4, 3: 5 },
  fridge: { 1: 3, 2: 4, 3: 6 },
};

const PLAYER_COLORS = ['#2563eb', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#db2777'];
const MAX_PLAYERS_PER_ROOM = 6;

interface HeldBoxState {
  productId: ProductId;
  count: number;
  maxCount: number;
}

interface CoopPlayer {
  id: string;
  name: string;
  color: string;
  isHost: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  heldBox: HeldBoxState | null;
  heldTool: CleaningToolType | null;
  ws: WebSocket;
}

interface CrateSnapshot {
  id: string;
  productId: ProductId;
  count: number;
  maxCount: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

interface ShelfSlotSnapshot {
  shelfIndex: number;
  slotIndex: number;
  productId: ProductId | null;
  count: number;
}

interface HiredStaffState {
  id: WarehouseStaffId;
  active: boolean;
}

interface HiredCleaningStaffState {
  id: CleaningStaffId;
  active: boolean;
}

interface HiredCashierStaffState {
  id: CashierStaffId;
  active: boolean;
}

interface DirtSpotSnapshot {
  id: string;
  kind: DirtSpotKind;
  x: number;
  z: number;
  rotY: number;
  scale: number;
}

interface DailySalesRecord {
  day: number;
  dailyEvent?: DailyEventId;
  revenue: number;
  expenses: number;
  operatingCost: number;
  staffWages?: number;
  netProfit: number;
  customersServed: number;
  itemsSold: number;
  productSales: Record<ProductId, number>;
}

interface StoreSnapshot {
  balance: number;
  day: number;
  dailyEvent?: DailyEventId;
  minuteOfDay: number;
  isStoreClosing: boolean;
  lightsOn?: boolean;
  storeRating: number;
  storeXp: number;
  unlockedLicenses: LicenseId[];
  hiredStaff: HiredStaffState[];
  hiredCleaningStaff?: HiredCleaningStaffState[];
  hiredCashierStaff?: HiredCashierStaffState[];
  secondCheckoutOwned?: boolean;
  totalCustomersEntered?: number;
  dirtSpots?: DirtSpotSnapshot[];
  timeScale: 1 | 3;
  dayRevenue: number;
  dayExpenses: number;
  dayOperatingCost: number;
  dayOperatingCostCharged: boolean;
  dayStaffWages?: number;
  dayCustomersServed: number;
  dayItemsSold: number;
  dayProductSales: Record<ProductId, number>;
  salesHistory: DailySalesRecord[];
  prices: Record<ProductId, number>;
  marketPrices: Record<ProductId, number>;
  wholesalePrices: Record<ProductId, number>;
  shelfTiers: (ShelfTier | null)[];
  shelfLayouts?: ShelfLayoutTransform[];
  shelfSlots: ShelfSlotSnapshot[];
  crates: CrateSnapshot[];
  expansionLevel: StoreExpansionLevel;
  storeName?: string;
  floorTheme?: FloorThemeId;
  wallTheme?: WallThemeId;
  unlockedFloorThemes?: FloorThemeId[];
  unlockedWallThemes?: WallThemeId[];
  ownedDecorations?: DecorationId[];
  activeDecorations?: DecorationId[];
}

interface BeltItemSnapshot {
  productId: ProductId;
  name: string;
  price: number;
  scanned: boolean;
  targetX: number;
  targetY: number;
  targetZ: number;
  counterIndex?: number;
}

interface SimSnapshot {
  minuteOfDay: number;
  isStoreClosing: boolean;
  lightsOn?: boolean;
  storeRating: number;
  storeXp?: number;
  dailyEvent?: DailyEventId;
  totalCustomersEntered?: number;
  activeCustomerId: string | null;
  activeCustomerIds?: (string | null)[];
  customers: unknown[];
  beltItems: BeltItemSnapshot[];
  beltItemsByCounter?: BeltItemSnapshot[][];
  staffMembers?: unknown[];
  cleaningStaffMembers?: unknown[];
  cashierStaffMembers?: unknown[];
  daySummary: Record<string, unknown> | null;
}

interface RoomState {
  code: string;
  hostId: string;
  stateVersion: number;
  nextCrateSeq: number;
  lastCompletedCustomerIds: (string | null)[];
  lastCompletedCustomerAts: number[];
  players: Map<string, CoopPlayer>;
  disconnectedPlayers: Map<
    string,
    {
      player: Omit<CoopPlayer, 'ws'>;
      timer: ReturnType<typeof setTimeout>;
    }
  >;
  emptyCleanupTimer: ReturnType<typeof setTimeout> | null;
  hostGraceTimer: ReturnType<typeof setTimeout> | null;
  store: StoreSnapshot;
  sim: SimSnapshot;
}

const rooms = new Map<string, RoomState>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return 'T' + Math.random().toString(36).slice(2, 6).toUpperCase();
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function serializePlayers(room: RoomState) {
  return Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    isHost: p.isHost,
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    heldBox: p.heldBox,
    heldTool: p.heldTool,
  }));
}

function sendJson(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastToRoom(room: RoomState, payload: unknown, excludePlayerId?: string) {
  const raw = JSON.stringify(payload);
  room.players.forEach((player) => {
    if (excludePlayerId && player.id === excludePlayerId) return;
    if (player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(raw);
    }
  });
}

function findOrCreateSlot(
  store: StoreSnapshot,
  shelfIndex: number,
  slotIndex: number
): ShelfSlotSnapshot | null {
  const bayMeta = SHELF_BAYS_META[shelfIndex];
  const tier = store.shelfTiers[shelfIndex];
  if (!bayMeta || !tier) return null;
  const maxSlots = SHELF_SLOT_COUNTS[bayMeta.category][tier];
  if (slotIndex < 0 || slotIndex >= maxSlots) return null;

  let slot = store.shelfSlots.find(
    (s) => s.shelfIndex === shelfIndex && s.slotIndex === slotIndex
  );
  if (!slot) {
    slot = { shelfIndex, slotIndex, productId: null, count: 0 };
    store.shelfSlots.push(slot);
  }
  return slot;
}

function sanitizeStoreSnapshot(raw: StoreSnapshot): StoreSnapshot {
  const crates = Array.isArray(raw.crates)
    ? raw.crates.map((c, idx) => ({
        id: c.id || generateId(`crate_${idx}`),
        productId: c.productId,
        count: Math.max(1, Math.floor(c.count || 1)),
        maxCount: Math.max(1, Math.floor(c.maxCount || 6)),
        x: Number(c.x) || 0,
        y: Number(c.y) || 0,
        z: Number(c.z) || 0,
        rotY: Number(c.rotY) || 0,
      }))
    : [];

  const prices = { ...(raw.prices || {}) } as Record<ProductId, number>;
  const marketPrices = { ...(raw.marketPrices || {}) } as Record<ProductId, number>;
  const wholesalePrices = { ...(raw.wholesalePrices || {}) } as Record<ProductId, number>;
  const dayProductSales = { ...(raw.dayProductSales || {}) } as Record<ProductId, number>;
  for (const key of Object.keys(PRODUCT_META) as ProductId[]) {
    const meta = PRODUCT_META[key];
    prices[key] = Number.isFinite(prices[key])
      ? Math.max(meta.minPrice, Math.min(meta.maxPrice, prices[key]))
      : meta.basePrice;
    marketPrices[key] = Number.isFinite(marketPrices[key])
      ? Math.max(meta.minPrice, Math.min(meta.maxPrice, marketPrices[key]))
      : meta.basePrice;
    wholesalePrices[key] = Number.isFinite(wholesalePrices[key])
      ? Math.max(Math.round(meta.wholesaleBoxPrice * 0.78), wholesalePrices[key])
      : meta.wholesaleBoxPrice;
    if (!Number.isFinite(dayProductSales[key])) dayProductSales[key] = 0;
  }

  const shelfTiers: (ShelfTier | null)[] = Array.isArray(raw.shelfTiers)
    ? SHELF_BAYS_META.map((_, i) => {
        if (i >= raw.shelfTiers.length) return STARTER_TIERS[i];
        const t = raw.shelfTiers[i];
        return t === 1 || t === 2 || t === 3 ? t : null;
      })
    : [...STARTER_TIERS];

  const expansionLevel: StoreExpansionLevel =
    raw.expansionLevel === 1 || raw.expansionLevel === 2 || raw.expansionLevel === 3
      ? raw.expansionLevel
      : 0;

  const licSet = new Set<LicenseId>(['starter']);
  if (Array.isArray(raw.unlockedLicenses)) {
    raw.unlockedLicenses.forEach((id) => {
      if (id in LICENSE_META) licSet.add(id);
    });
  }

  const hiredMap = new Map<WarehouseStaffId, boolean>();
  if (Array.isArray(raw.hiredStaff)) {
    raw.hiredStaff.forEach((s) => {
      if (s && s.id in WAREHOUSE_STAFF_META && !hiredMap.has(s.id)) {
        hiredMap.set(s.id, Boolean(s.active));
      }
    });
  }
  const hiredStaff: HiredStaffState[] = Array.from(hiredMap.entries()).map(([id, active]) => ({
    id,
    active,
  }));

  const floorSet = new Set<FloorThemeId>(['terrazzo_klasik']);
  if (Array.isArray(raw.unlockedFloorThemes)) {
    raw.unlockedFloorThemes.forEach((id) => {
      if (id in FLOOR_THEME_META) floorSet.add(id);
    });
  }
  const floorTheme: FloorThemeId =
    raw.floorTheme && floorSet.has(raw.floorTheme) ? raw.floorTheme : 'terrazzo_klasik';

  const wallSet = new Set<WallThemeId>(['sage_klasik']);
  if (Array.isArray(raw.unlockedWallThemes)) {
    raw.unlockedWallThemes.forEach((id) => {
      if (id in WALL_THEME_META) wallSet.add(id);
    });
  }
  const wallTheme: WallThemeId =
    raw.wallTheme && wallSet.has(raw.wallTheme) ? raw.wallTheme : 'sage_klasik';

  const ownedDecoSet = new Set<DecorationId>();
  if (Array.isArray(raw.ownedDecorations)) {
    raw.ownedDecorations.forEach((id) => {
      if (id in DECORATION_META) ownedDecoSet.add(id);
    });
  }
  const ownedDecorations = Array.from(ownedDecoSet);
  const activeDecorations = Array.isArray(raw.activeDecorations)
    ? Array.from(new Set(raw.activeDecorations.filter((id) => ownedDecoSet.has(id))))
    : [];

  const shelfLayouts: ShelfLayoutTransform[] = SHELF_BAYS_META.map((b, i) => {
    const saved = Array.isArray(raw.shelfLayouts) ? raw.shelfLayouts[i] : undefined;
    if (
      saved &&
      typeof saved.x === 'number' &&
      Number.isFinite(saved.x) &&
      typeof saved.z === 'number' &&
      Number.isFinite(saved.z) &&
      typeof saved.rotY === 'number' &&
      Number.isFinite(saved.rotY)
    ) {
      return { x: saved.x, z: saved.z, rotY: saved.rotY };
    }
    return { x: b.defaultX, z: b.defaultZ, rotY: b.defaultRotY };
  });

  const hiredCleanMap = new Map<CleaningStaffId, boolean>();
  if (Array.isArray(raw.hiredCleaningStaff)) {
    raw.hiredCleaningStaff.forEach((s) => {
      if (s && s.id in CLEANING_STAFF_META && !hiredCleanMap.has(s.id)) {
        hiredCleanMap.set(s.id, Boolean(s.active));
      }
    });
  }
  const hiredCleaningStaff: HiredCleaningStaffState[] = Array.from(
    hiredCleanMap.entries()
  ).map(([id, active]) => ({
    id,
    active,
  }));

  const dirtSpots: DirtSpotSnapshot[] = Array.isArray(raw.dirtSpots)
    ? raw.dirtSpots
        .filter((d) => d && (d.kind === 'spill' || d.kind === 'trash'))
        .slice(0, MAX_ACTIVE_DIRT_SPOTS)
        .map((d, idx) => ({
          id: typeof d.id === 'string' && d.id ? d.id : generateId(`dirt_${idx}`),
          kind: d.kind,
          x: Number(d.x) || 0,
          z: Number(d.z) || 0,
          rotY: Number(d.rotY) || 0,
          scale: Math.max(0.75, Math.min(1.25, Number(d.scale) || 1)),
        }))
    : [];

  const hiredCashierMap = new Map<CashierStaffId, boolean>();
  if (Array.isArray(raw.hiredCashierStaff)) {
    raw.hiredCashierStaff.forEach((s) => {
      if (s && s.id in CASHIER_STAFF_META && !hiredCashierMap.has(s.id)) {
        hiredCashierMap.set(s.id, Boolean(s.active));
      }
    });
  }
  const hiredCashierStaff: HiredCashierStaffState[] = Array.from(
    hiredCashierMap.entries()
  ).map(([id, active]) => ({
    id,
    active,
  }));

  return {
    ...raw,
    expansionLevel,
    balance: Math.max(0, Math.round(raw.balance || 0)),
    day: Math.max(1, Math.floor(raw.day || 1)),
    dailyEvent: sanitizeDailyEventId(raw.dailyEvent),
    minuteOfDay: Math.max(480, Math.min(1200, Number(raw.minuteOfDay) || 480)),
    lightsOn: Boolean(raw.lightsOn),
    storeXp: Math.max(0, Math.floor(Number(raw.storeXp) || 0)),
    unlockedLicenses: Array.from(licSet),
    hiredStaff,
    hiredCleaningStaff,
    hiredCashierStaff,
    secondCheckoutOwned: Boolean(raw.secondCheckoutOwned),
    totalCustomersEntered: Math.max(0, Math.floor(Number(raw.totalCustomersEntered) || 0)),
    dirtSpots,
    dayStaffWages: Math.max(0, Math.round(Number(raw.dayStaffWages) || 0)),
    timeScale: raw.timeScale === 3 ? 3 : 1,
    prices,
    marketPrices,
    wholesalePrices,
    dayProductSales,
    crates,
    shelfSlots: Array.isArray(raw.shelfSlots) ? raw.shelfSlots.map((s) => ({ ...s })) : [],
    shelfTiers,
    shelfLayouts,
    storeName: sanitizeStoreName(raw.storeName || DEFAULT_STORE_NAME),
    floorTheme,
    wallTheme,
    unlockedFloorThemes: Array.from(floorSet),
    unlockedWallThemes: Array.from(wallSet),
    ownedDecorations,
    activeDecorations,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function applyStoreAction(room: RoomState, player: CoopPlayer, action: any): { ok: true; resolvedAction: any } | { ok: false; reason: string } {
  const store = room.store;

  switch (action?.kind) {
    case 'order_box': {
      const pid = action.productId as ProductId;
      const meta = PRODUCT_META[pid];
      if (!meta) return { ok: false, reason: 'Produk tidak dikenal.' };
      if (!isProductUnlocked(pid, store.unlockedLicenses ?? ['starter'])) {
        return { ok: false, reason: 'Produk ini masih terkunci! Buka lisensinya di Komputer.' };
      }
      const cost = store.wholesalePrices[pid] ?? meta.wholesaleBoxPrice;
      if (store.balance < cost) {
        return { ok: false, reason: 'Saldo tidak cukup untuk memesan stok ini!' };
      }
      store.balance -= cost;
      store.dayExpenses += cost;
      const crate: CrateSnapshot = {
        id: `crate_srv_${room.nextCrateSeq++}`,
        productId: pid,
        count: meta.itemsPerBox,
        maxCount: meta.itemsPerBox,
        x: Number(action.x) || -4.5,
        y: Number(action.y) || 0,
        z: Number(action.z) || 4.0,
        rotY: Number(action.rotY) || 0,
      };
      store.crates.push(crate);
      return { ok: true, resolvedAction: { ...action, crate } };
    }

    case 'order_boxes': {
      const rawItems = Array.isArray(action.items) ? action.items : [];
      if (rawItems.length === 0 || rawItems.length > 60) {
        return { ok: false, reason: 'Jumlah pesanan grosir tidak valid.' };
      }
      let totalCost = 0;
      const prepared: {
        pid: ProductId;
        meta: (typeof PRODUCT_META)[ProductId];
        x: number;
        y: number;
        z: number;
        rotY: number;
      }[] = [];
      for (const entry of rawItems) {
        const pid = entry?.productId as ProductId;
        const meta = PRODUCT_META[pid];
        if (!meta) return { ok: false, reason: 'Produk tidak dikenal.' };
        if (!isProductUnlocked(pid, store.unlockedLicenses ?? ['starter'])) {
          return { ok: false, reason: 'Ada produk terkunci! Buka lisensinya di Komputer.' };
        }
        totalCost += store.wholesalePrices[pid] ?? meta.wholesaleBoxPrice;
        prepared.push({
          pid,
          meta,
          x: Number(entry.x) || -4.5,
          y: Number(entry.y) || 0,
          z: Number(entry.z) || 4.0,
          rotY: Number(entry.rotY) || 0,
        });
      }
      if (store.balance < totalCost) {
        return { ok: false, reason: 'Saldo tidak cukup untuk memesan semua stok di keranjang!' };
      }
      store.balance -= totalCost;
      store.dayExpenses += totalCost;
      const crates: CrateSnapshot[] = prepared.map((item) => {
        const crate: CrateSnapshot = {
          id: `crate_srv_${room.nextCrateSeq++}`,
          productId: item.pid,
          count: item.meta.itemsPerBox,
          maxCount: item.meta.itemsPerBox,
          x: item.x,
          y: item.y,
          z: item.z,
          rotY: item.rotY,
        };
        store.crates.push(crate);
        return crate;
      });
      return { ok: true, resolvedAction: { kind: 'order_boxes', crates } };
    }

    case 'pickup_crate': {
      if (player.heldTool) {
        return { ok: false, reason: 'Kembalikan alat kebersihan di tangan dulu!' };
      }
      if (player.heldBox) {
        return { ok: false, reason: 'Tangan kamu sedang membawa kotak!' };
      }
      const crateId = String(action.crateId || '');
      const idx = store.crates.findIndex((c) => c.id === crateId);
      if (idx === -1) {
        return { ok: false, reason: 'Kotak sudah diambil pemain lain!' };
      }
      const [crate] = store.crates.splice(idx, 1);
      player.heldBox = {
        productId: crate.productId,
        count: crate.count,
        maxCount: crate.maxCount,
      };
      return { ok: true, resolvedAction: { kind: 'pickup_crate', crateId, crate } };
    }

    case 'drop_crate': {
      if (!player.heldBox) {
        return { ok: false, reason: 'Tidak ada kotak di tangan.' };
      }
      const crate: CrateSnapshot = {
        id: `crate_srv_${room.nextCrateSeq++}`,
        productId: player.heldBox.productId,
        count: player.heldBox.count,
        maxCount: player.heldBox.maxCount,
        x: Number(action.x) || player.x,
        y: 0,
        z: Number(action.z) || player.z,
        rotY: Number(action.rotY) || 0,
      };
      player.heldBox = null;
      store.crates.push(crate);
      return { ok: true, resolvedAction: { kind: 'drop_crate', crate } };
    }

    case 'pickup_tool': {
      if (player.heldBox) {
        return { ok: false, reason: 'Taruh kotak barang terlebih dahulu!' };
      }
      const tool: CleaningToolType = action.tool === 'broom' ? 'broom' : 'mop';
      player.heldTool = tool;
      return { ok: true, resolvedAction: { kind: 'pickup_tool', tool } };
    }

    case 'drop_tool': {
      if (!player.heldTool) {
        return { ok: false, reason: 'Tidak ada alat kebersihan di tangan.' };
      }
      const prevTool = player.heldTool;
      player.heldTool = null;
      return { ok: true, resolvedAction: { kind: 'drop_tool', prevTool } };
    }

    case 'spawn_dirt': {
      if (!player.isHost) {
        return { ok: false, reason: 'Hanya Host yang memunculkan kotoran toko.' };
      }
      const dirtList = store.dirtSpots ?? [];
      if (dirtList.length >= MAX_ACTIVE_DIRT_SPOTS) {
        return { ok: false, reason: 'Batas kotoran aktif tercapai.' };
      }
      const rawDirt = action.dirt;
      const kind: DirtSpotKind = rawDirt?.kind === 'trash' ? 'trash' : 'spill';
      const dirt: DirtSpotSnapshot = {
        id: typeof rawDirt?.id === 'string' && rawDirt.id ? rawDirt.id : generateId('dirt'),
        kind,
        x: Number(rawDirt?.x) || 0,
        z: Number(rawDirt?.z) || 0,
        rotY: Number(rawDirt?.rotY) || 0,
        scale: Math.max(0.75, Math.min(1.25, Number(rawDirt?.scale) || 1)),
      };
      store.dirtSpots = [...dirtList, dirt];
      return { ok: true, resolvedAction: { kind: 'spawn_dirt', dirt } };
    }

    case 'clean_dirt': {
      const dirtId = String(action.dirtId || '');
      const dirtList = store.dirtSpots ?? [];
      const idx = dirtList.findIndex((d) => d.id === dirtId);
      if (idx === -1) {
        return { ok: false, reason: 'Kotoran ini sudah dibersihkan!' };
      }
      const dirt = dirtList[idx];
      const requiredTool: CleaningToolType = dirt.kind === 'spill' ? 'mop' : 'broom';
      if (player.heldTool !== requiredTool) {
        return {
          ok: false,
          reason:
            dirt.kind === 'spill'
              ? 'Gunakan Pel untuk membersihkan noda basah di lantai!'
              : 'Gunakan Sapu untuk menyapu sampah di lantai!',
        };
      }
      dirtList.splice(idx, 1);
      store.dirtSpots = dirtList;
      store.storeXp = (store.storeXp ?? 0) + 5;
      room.sim.storeXp = store.storeXp;
      return { ok: true, resolvedAction: { kind: 'clean_dirt', dirtId: dirt.id, dirtKind: dirt.kind } };
    }

    case 'place_on_shelf': {
      if (!player.heldBox || player.heldBox.count <= 0) {
        return { ok: false, reason: 'Tidak ada barang di tangan.' };
      }
      const shelfIndex = Number(action.shelfIndex);
      const slotIndex = Number(action.slotIndex);
      const bayMeta = SHELF_BAYS_META[shelfIndex];
      const slot = findOrCreateSlot(store, shelfIndex, slotIndex);
      if (!bayMeta || !slot) {
        return { ok: false, reason: 'Slot rak tidak ditemukan.' };
      }
      const pid = player.heldBox.productId;
      const meta = PRODUCT_META[pid];
      const canPlace =
        bayMeta.category === 'fridge'
          ? FRIDGE_DRINK_IDS.has(pid)
          : Boolean(meta && meta.category === bayMeta.category);
      if (!meta || !canPlace) {
        return {
          ok: false,
          reason:
            bayMeta.category === 'fridge'
              ? `${meta?.shortName ?? 'Barang'} bukan minuman! Kulkas khusus semua jenis minuman.`
              : meta?.category === 'fridge'
                ? `${meta.shortName} adalah minuman! Wajib ditaruh di Kulkas.`
                : bayMeta.category === 'fruit'
                  ? `${meta?.shortName ?? 'Barang'} bukan buah! Taruh di Rak Umum.`
                  : `${meta?.shortName ?? 'Buah'} harus ditaruh di Rak Buah.`,
        };
      }
      if (slot.productId && slot.productId !== pid && slot.count > 0) {
        return { ok: false, reason: `Slot ini sudah berisi ${PRODUCT_META[slot.productId].shortName}!` };
      }
      if (slot.count >= 6) {
        return { ok: false, reason: 'Slot rak ini sudah penuh (maks 6 pcs)!' };
      }
      slot.productId = pid;
      slot.count += 1;
      player.heldBox.count -= 1;
      if (player.heldBox.count <= 0) {
        player.heldBox = null;
      }
      return {
        ok: true,
        resolvedAction: {
          kind: 'place_on_shelf',
          shelfIndex,
          slotIndex,
          productId: pid,
          slotCount: slot.count,
          remainingHeld: player.heldBox,
        },
      };
    }

    case 'take_from_shelf': {
      if (player.heldTool) {
        return { ok: false, reason: 'Kembalikan alat kebersihan di tangan dulu!' };
      }
      const shelfIndex = Number(action.shelfIndex);
      const slotIndex = Number(action.slotIndex);
      const slot = findOrCreateSlot(store, shelfIndex, slotIndex);
      if (!slot || !slot.productId || slot.count <= 0) {
        return { ok: false, reason: 'Slot rak ini sudah kosong.' };
      }
      const pid = slot.productId;
      const meta = PRODUCT_META[pid];
      if (player.heldBox) {
        if (player.heldBox.productId !== pid) {
          return { ok: false, reason: `Kotak di tangan berisi ${PRODUCT_META[player.heldBox.productId].shortName}!` };
        }
        if (player.heldBox.count >= player.heldBox.maxCount) {
          return { ok: false, reason: `Kotak sudah penuh (maks ${player.heldBox.maxCount} pcs)!` };
        }
        player.heldBox.count += 1;
      } else {
        player.heldBox = {
          productId: pid,
          count: 1,
          maxCount: meta.itemsPerBox,
        };
      }
      slot.count -= 1;
      if (slot.count <= 0) {
        slot.count = 0;
        slot.productId = null;
      }
      return {
        ok: true,
        resolvedAction: {
          kind: 'take_from_shelf',
          shelfIndex,
          slotIndex,
          productId: pid,
          slotCount: slot.count,
          nextHeld: player.heldBox,
        },
      };
    }

    case 'set_price': {
      const pid = action.productId as ProductId;
      const meta = PRODUCT_META[pid];
      if (!meta) return { ok: false, reason: 'Produk tidak valid.' };
      const raw = Number(action.newPrice);
      const clamped = Math.max(meta.minPrice, Math.min(meta.maxPrice, Math.round(raw / 500) * 500));
      store.prices[pid] = clamped;
      return { ok: true, resolvedAction: { kind: 'set_price', productId: pid, newPrice: clamped } };
    }

    case 'buy_shelf': {
      const category: ShelfCategory =
        action.category === 'fruit'
          ? 'fruit'
          : action.category === 'fridge'
            ? 'fridge'
            : 'general';
      const tier = Number(action.tier) as ShelfTier;
      if (tier !== 1 && tier !== 2 && tier !== 3) {
        return { ok: false, reason: 'Tipe rak tidak valid.' };
      }
      const emptyBay = SHELF_BAYS_META.find(
        (b) =>
          b.category === category &&
          b.requiredExpansion <= (store.expansionLevel ?? 0) &&
          store.shelfTiers[b.index] === null
      );
      if (!emptyBay) {
        return { ok: false, reason: 'Semua lokasi rak di area saat ini sudah terisi! Perluas toko dahulu.' };
      }
      const price = SHELF_BUY_PRICE[category][tier];
      if (store.balance < price) {
        return { ok: false, reason: 'Saldo tidak cukup untuk membeli rak ini!' };
      }
      store.balance -= price;
      store.dayExpenses += price;
      store.shelfTiers[emptyBay.index] = tier;
      return {
        ok: true,
        resolvedAction: { kind: 'buy_shelf', bayIndex: emptyBay.index, tier, category },
      };
    }

    case 'upgrade_shelf': {
      const bayIndex = Number(action.bayIndex);
      const targetTier = Number(action.targetTier) as ShelfTier;
      const bayMeta = SHELF_BAYS_META[bayIndex];
      const currentTier = store.shelfTiers[bayIndex];
      if (
        !bayMeta ||
        !currentTier ||
        (targetTier !== 2 && targetTier !== 3) ||
        targetTier <= currentTier
      ) {
        return { ok: false, reason: 'Rak tidak dapat di-upgrade.' };
      }
      const cost = SHELF_BUY_PRICE[bayMeta.category][targetTier] - SHELF_BUY_PRICE[bayMeta.category][currentTier] + 20000;
      if (store.balance < cost) {
        return { ok: false, reason: 'Saldo tidak cukup untuk upgrade rak ini!' };
      }
      store.balance -= cost;
      store.dayExpenses += cost;
      store.shelfTiers[bayIndex] = targetTier;
      return {
        ok: true,
        resolvedAction: { kind: 'upgrade_shelf', bayIndex, targetTier, category: bayMeta.category },
      };
    }

    case 'expand_store': {
      const currentLevel = store.expansionLevel ?? 0;
      if (currentLevel >= 3) {
        return { ok: false, reason: 'Toko sudah mencapai ekspansi maksimal (3/3)!' };
      }
      const nextLevel = (currentLevel + 1) as StoreExpansionLevel;
      const upgradePrice = STORE_EXPANSION_PRICE[nextLevel];
      if (store.balance < upgradePrice) {
        return { ok: false, reason: 'Saldo tidak cukup untuk memperluas toko!' };
      }
      store.balance -= upgradePrice;
      store.dayExpenses += upgradePrice;
      store.expansionLevel = nextLevel;
      return { ok: true, resolvedAction: { kind: 'expand_store', expansionLevel: nextLevel } };
    }

    case 'move_shelf': {
      const bayIndex = Number(action.bayIndex);
      const x = Number(action.x);
      const z = Number(action.z);
      const rotY = Number(action.rotY);
      const bayMeta = SHELF_BAYS_META[bayIndex];
      if (
        !bayMeta ||
        !store.shelfTiers[bayIndex] ||
        !Number.isFinite(x) ||
        !Number.isFinite(z) ||
        !Number.isFinite(rotY)
      ) {
        return { ok: false, reason: 'Rak tidak valid untuk dipindahkan.' };
      }
      const zMin = -6.5 - (store.expansionLevel ?? 0) * 3.25;
      const clampedX = Math.max(-7.3, Math.min(7.3, Math.round(x * 100) / 100));
      const clampedZ = Math.max(zMin + 0.2, Math.min(6.3, Math.round(z * 100) / 100));
      if (!Array.isArray(store.shelfLayouts) || store.shelfLayouts.length < SHELF_BAYS_META.length) {
        store.shelfLayouts = getDefaultShelfLayouts();
      }
      store.shelfLayouts[bayIndex] = { x: clampedX, z: clampedZ, rotY };
      return {
        ok: true,
        resolvedAction: { kind: 'move_shelf', bayIndex, x: clampedX, z: clampedZ, rotY },
      };
    }

    case 'reset_layout': {
      store.shelfLayouts = getDefaultShelfLayouts();
      return { ok: true, resolvedAction: { kind: 'reset_layout' } };
    }

    case 'rename_store': {
      const nextName = sanitizeStoreName(String(action.storeName || DEFAULT_STORE_NAME));
      store.storeName = nextName;
      return { ok: true, resolvedAction: { kind: 'rename_store', storeName: nextName } };
    }

    case 'buy_floor_theme': {
      const themeId = action.themeId as FloorThemeId;
      const def = FLOOR_THEME_META[themeId];
      if (!def) return { ok: false, reason: 'Tema lantai tidak dikenal.' };
      const unlocked = new Set<FloorThemeId>(store.unlockedFloorThemes ?? ['terrazzo_klasik']);
      if (unlocked.has(themeId)) {
        store.floorTheme = themeId;
        return {
          ok: true,
          resolvedAction: {
            kind: 'apply_floor_theme',
            themeId,
            unlockedFloorThemes: Array.from(unlocked),
          },
        };
      }
      if (store.balance < def.price) {
        return { ok: false, reason: 'Saldo tidak cukup untuk membeli tema lantai ini!' };
      }
      store.balance -= def.price;
      store.dayExpenses += def.price;
      unlocked.add(themeId);
      store.unlockedFloorThemes = Array.from(unlocked);
      store.floorTheme = themeId;
      return {
        ok: true,
        resolvedAction: {
          kind: 'buy_floor_theme',
          themeId,
          unlockedFloorThemes: [...store.unlockedFloorThemes],
        },
      };
    }

    case 'apply_floor_theme': {
      const themeId = action.themeId as FloorThemeId;
      const unlocked = new Set<FloorThemeId>(store.unlockedFloorThemes ?? ['terrazzo_klasik']);
      if (!(themeId in FLOOR_THEME_META) || !unlocked.has(themeId)) {
        return { ok: false, reason: 'Tema lantai belum dimiliki.' };
      }
      store.floorTheme = themeId;
      return {
        ok: true,
        resolvedAction: {
          kind: 'apply_floor_theme',
          themeId,
          unlockedFloorThemes: Array.from(unlocked),
        },
      };
    }

    case 'buy_wall_theme': {
      const themeId = action.themeId as WallThemeId;
      const def = WALL_THEME_META[themeId];
      if (!def) return { ok: false, reason: 'Cat dinding tidak dikenal.' };
      const unlocked = new Set<WallThemeId>(store.unlockedWallThemes ?? ['sage_klasik']);
      if (unlocked.has(themeId)) {
        store.wallTheme = themeId;
        return {
          ok: true,
          resolvedAction: {
            kind: 'apply_wall_theme',
            themeId,
            unlockedWallThemes: Array.from(unlocked),
          },
        };
      }
      if (store.balance < def.price) {
        return { ok: false, reason: 'Saldo tidak cukup untuk membeli cat dinding ini!' };
      }
      store.balance -= def.price;
      store.dayExpenses += def.price;
      unlocked.add(themeId);
      store.unlockedWallThemes = Array.from(unlocked);
      store.wallTheme = themeId;
      return {
        ok: true,
        resolvedAction: {
          kind: 'buy_wall_theme',
          themeId,
          unlockedWallThemes: [...store.unlockedWallThemes],
        },
      };
    }

    case 'apply_wall_theme': {
      const themeId = action.themeId as WallThemeId;
      const unlocked = new Set<WallThemeId>(store.unlockedWallThemes ?? ['sage_klasik']);
      if (!(themeId in WALL_THEME_META) || !unlocked.has(themeId)) {
        return { ok: false, reason: 'Cat dinding belum dimiliki.' };
      }
      store.wallTheme = themeId;
      return {
        ok: true,
        resolvedAction: {
          kind: 'apply_wall_theme',
          themeId,
          unlockedWallThemes: Array.from(unlocked),
        },
      };
    }

    case 'buy_decoration': {
      const decorationId = action.decorationId as DecorationId;
      const def = DECORATION_META[decorationId];
      if (!def) return { ok: false, reason: 'Dekorasi tidak dikenal.' };
      const owned = new Set<DecorationId>(store.ownedDecorations ?? []);
      const active = new Set<DecorationId>(store.activeDecorations ?? []);
      if (owned.has(decorationId)) {
        if (active.has(decorationId)) active.delete(decorationId);
        else active.add(decorationId);
        store.activeDecorations = Array.from(active);
        return {
          ok: true,
          resolvedAction: {
            kind: 'toggle_decoration',
            decorationId,
            ownedDecorations: Array.from(owned),
            activeDecorations: [...store.activeDecorations],
          },
        };
      }
      if (store.balance < def.price) {
        return { ok: false, reason: 'Saldo tidak cukup untuk membeli dekorasi ini!' };
      }
      store.balance -= def.price;
      store.dayExpenses += def.price;
      owned.add(decorationId);
      active.add(decorationId);
      store.ownedDecorations = Array.from(owned);
      store.activeDecorations = Array.from(active);
      return {
        ok: true,
        resolvedAction: {
          kind: 'buy_decoration',
          decorationId,
          ownedDecorations: [...store.ownedDecorations],
          activeDecorations: [...store.activeDecorations],
        },
      };
    }

    case 'toggle_decoration': {
      const decorationId = action.decorationId as DecorationId;
      const owned = new Set<DecorationId>(store.ownedDecorations ?? []);
      if (!owned.has(decorationId)) {
        return { ok: false, reason: 'Dekorasi belum dibeli.' };
      }
      const active = new Set<DecorationId>(store.activeDecorations ?? []);
      if (active.has(decorationId)) active.delete(decorationId);
      else active.add(decorationId);
      store.activeDecorations = Array.from(active);
      return {
        ok: true,
        resolvedAction: {
          kind: 'toggle_decoration',
          decorationId,
          ownedDecorations: Array.from(owned),
          activeDecorations: [...store.activeDecorations],
        },
      };
    }

    case 'unlock_license': {
      const licenseId = action.licenseId as LicenseId;
      const def = LICENSE_META[licenseId];
      if (!def) {
        return { ok: false, reason: 'Lisensi tidak dikenal.' };
      }
      if ((store.unlockedLicenses ?? ['starter']).includes(licenseId)) {
        return { ok: false, reason: `${def.name} sudah terbuka!` };
      }
      const storeLevel = getStoreLevel(store.storeXp ?? 0);
      if (storeLevel < def.requiredLevel) {
        return {
          ok: false,
          reason: `Butuh Level Toko ${def.requiredLevel} untuk membuka ${def.name}!`,
        };
      }
      if (store.balance < def.price) {
        return { ok: false, reason: 'Saldo tidak cukup untuk membeli lisensi ini!' };
      }
      store.balance -= def.price;
      store.dayExpenses += def.price;
      store.unlockedLicenses = Array.from(
        new Set([...(store.unlockedLicenses ?? ['starter']), licenseId])
      );
      return {
        ok: true,
        resolvedAction: {
          kind: 'unlock_license',
          licenseId,
          unlockedLicenses: [...store.unlockedLicenses],
        },
      };
    }

    case 'hire_staff': {
      const staffId = action.staffId as WarehouseStaffId;
      const def = WAREHOUSE_STAFF_META[staffId];
      if (!def) {
        return { ok: false, reason: 'Staf tidak dikenal.' };
      }
      if ((store.hiredStaff ?? []).some((s) => s.id === staffId)) {
        return { ok: false, reason: `${def.shortName} sudah menjadi staf gudang!` };
      }
      const storeLevel = getStoreLevel(store.storeXp ?? 0);
      if (storeLevel < def.requiredLevel) {
        return {
          ok: false,
          reason: `Butuh Level Toko ${def.requiredLevel} untuk merekrut ${def.shortName}!`,
        };
      }
      if (store.balance < def.hireCost) {
        return { ok: false, reason: 'Saldo tidak cukup untuk biaya rekrut staf!' };
      }
      store.balance -= def.hireCost;
      store.dayExpenses += def.hireCost;
      store.hiredStaff = [...(store.hiredStaff ?? []), { id: staffId, active: true }];
      return {
        ok: true,
        resolvedAction: {
          kind: 'hire_staff',
          staffId,
          hiredStaff: store.hiredStaff.map((s) => ({ ...s })),
        },
      };
    }

    case 'toggle_staff': {
      const staffId = action.staffId as WarehouseStaffId;
      const entry = (store.hiredStaff ?? []).find((s) => s.id === staffId);
      if (!entry) {
        return { ok: false, reason: 'Staf tidak ditemukan.' };
      }
      entry.active = !entry.active;
      return {
        ok: true,
        resolvedAction: {
          kind: 'toggle_staff',
          staffId,
          active: entry.active,
          hiredStaff: store.hiredStaff.map((s) => ({ ...s })),
        },
      };
    }

    case 'dismiss_staff': {
      const staffId = action.staffId as WarehouseStaffId;
      const idx = (store.hiredStaff ?? []).findIndex((s) => s.id === staffId);
      if (idx === -1) {
        return { ok: false, reason: 'Staf tidak ditemukan.' };
      }
      store.hiredStaff.splice(idx, 1);
      return {
        ok: true,
        resolvedAction: {
          kind: 'dismiss_staff',
          staffId,
          hiredStaff: store.hiredStaff.map((s) => ({ ...s })),
        },
      };
    }

    case 'hire_cleaning_staff': {
      const staffId = action.staffId as CleaningStaffId;
      const def = CLEANING_STAFF_META[staffId];
      if (!def) {
        return { ok: false, reason: 'Staf kebersihan tidak dikenal.' };
      }
      if ((store.hiredCleaningStaff ?? []).some((s) => s.id === staffId)) {
        return { ok: false, reason: `${def.shortName} sudah menjadi staf kebersihan!` };
      }
      const storeLevel = getStoreLevel(store.storeXp ?? 0);
      if (storeLevel < def.requiredLevel) {
        return {
          ok: false,
          reason: `Butuh Level Toko ${def.requiredLevel} untuk merekrut ${def.shortName}!`,
        };
      }
      if (store.balance < def.hireCost) {
        return { ok: false, reason: 'Saldo tidak cukup untuk biaya rekrut staf kebersihan!' };
      }
      store.balance -= def.hireCost;
      store.dayExpenses += def.hireCost;
      store.hiredCleaningStaff = [...(store.hiredCleaningStaff ?? []), { id: staffId, active: true }];
      return {
        ok: true,
        resolvedAction: {
          kind: 'hire_cleaning_staff',
          staffId,
          hiredCleaningStaff: store.hiredCleaningStaff.map((s) => ({ ...s })),
        },
      };
    }

    case 'toggle_cleaning_staff': {
      const staffId = action.staffId as CleaningStaffId;
      const entry = (store.hiredCleaningStaff ?? []).find((s) => s.id === staffId);
      if (!entry) {
        return { ok: false, reason: 'Staf kebersihan tidak ditemukan.' };
      }
      entry.active = !entry.active;
      return {
        ok: true,
        resolvedAction: {
          kind: 'toggle_cleaning_staff',
          staffId,
          active: entry.active,
          hiredCleaningStaff: (store.hiredCleaningStaff ?? []).map((s) => ({ ...s })),
        },
      };
    }

    case 'dismiss_cleaning_staff': {
      const staffId = action.staffId as CleaningStaffId;
      const list = store.hiredCleaningStaff ?? [];
      const idx = list.findIndex((s) => s.id === staffId);
      if (idx === -1) {
        return { ok: false, reason: 'Staf kebersihan tidak ditemukan.' };
      }
      list.splice(idx, 1);
      store.hiredCleaningStaff = list;
      return {
        ok: true,
        resolvedAction: {
          kind: 'dismiss_cleaning_staff',
          staffId,
          hiredCleaningStaff: list.map((s) => ({ ...s })),
        },
      };
    }

    case 'buy_second_checkout': {
      if (store.secondCheckoutOwned) {
        return { ok: false, reason: 'Meja Kasir 2 sudah terpasang di toko!' };
      }
      if (store.balance < SECOND_CHECKOUT_PRICE) {
        return { ok: false, reason: 'Saldo tidak cukup untuk membeli Meja Kasir 2!' };
      }
      store.balance -= SECOND_CHECKOUT_PRICE;
      store.dayExpenses += SECOND_CHECKOUT_PRICE;
      store.secondCheckoutOwned = true;
      return {
        ok: true,
        resolvedAction: { kind: 'buy_second_checkout', secondCheckoutOwned: true },
      };
    }

    case 'hire_cashier_staff': {
      const staffId = action.staffId as CashierStaffId;
      const def = CASHIER_STAFF_META[staffId];
      if (!def) {
        return { ok: false, reason: 'Staf kasir tidak dikenal.' };
      }
      if ((store.hiredCashierStaff ?? []).some((s) => s.id === staffId)) {
        return { ok: false, reason: `${def.shortName} sudah menjadi staf kasir!` };
      }
      const storeLevel = getStoreLevel(store.storeXp ?? 0);
      if (storeLevel < def.requiredLevel) {
        return {
          ok: false,
          reason: `Butuh Level Toko ${def.requiredLevel} untuk merekrut ${def.shortName}!`,
        };
      }
      if (store.balance < def.hireCost) {
        return { ok: false, reason: 'Saldo tidak cukup untuk biaya rekrut staf kasir!' };
      }
      store.balance -= def.hireCost;
      store.dayExpenses += def.hireCost;
      store.hiredCashierStaff = [...(store.hiredCashierStaff ?? []), { id: staffId, active: true }];
      return {
        ok: true,
        resolvedAction: {
          kind: 'hire_cashier_staff',
          staffId,
          hiredCashierStaff: store.hiredCashierStaff.map((s) => ({ ...s })),
        },
      };
    }

    case 'toggle_cashier_staff': {
      const staffId = action.staffId as CashierStaffId;
      const entry = (store.hiredCashierStaff ?? []).find((s) => s.id === staffId);
      if (!entry) {
        return { ok: false, reason: 'Staf kasir tidak ditemukan.' };
      }
      entry.active = !entry.active;
      return {
        ok: true,
        resolvedAction: {
          kind: 'toggle_cashier_staff',
          staffId,
          active: entry.active,
          hiredCashierStaff: (store.hiredCashierStaff ?? []).map((s) => ({ ...s })),
        },
      };
    }

    case 'dismiss_cashier_staff': {
      const staffId = action.staffId as CashierStaffId;
      const list = store.hiredCashierStaff ?? [];
      const idx = list.findIndex((s) => s.id === staffId);
      if (idx === -1) {
        return { ok: false, reason: 'Staf kasir tidak ditemukan.' };
      }
      list.splice(idx, 1);
      store.hiredCashierStaff = list;
      return {
        ok: true,
        resolvedAction: {
          kind: 'dismiss_cashier_staff',
          staffId,
          hiredCashierStaff: list.map((s) => ({ ...s })),
        },
      };
    }

    case 'staff_clean_dirt': {
      if (!player.isHost) {
        return { ok: false, reason: 'Hanya Host yang mengendalikan staf kebersihan.' };
      }
      const staffId = action.staffId as CleaningStaffId;
      if (!(staffId in CLEANING_STAFF_META)) {
        return { ok: false, reason: 'Staf kebersihan tidak dikenal.' };
      }
      const dirtId = String(action.dirtId || '');
      const dirtList = store.dirtSpots ?? [];
      const idx = dirtList.findIndex((d) => d.id === dirtId);
      if (idx === -1) {
        return { ok: false, reason: 'Kotoran sudah tidak ada.' };
      }
      const [dirt] = dirtList.splice(idx, 1);
      store.dirtSpots = dirtList;
      store.storeXp = (store.storeXp ?? 0) + 3;
      room.sim.storeXp = store.storeXp;
      return {
        ok: true,
        resolvedAction: {
          kind: 'staff_clean_dirt',
          staffId,
          dirtId: dirt.id,
          dirtKind: dirt.kind,
        },
      };
    }

    case 'staff_pickup_crate': {
      if (!player.isHost) {
        return { ok: false, reason: 'Hanya Host yang mengendalikan staf gudang.' };
      }
      const staffId = action.staffId as WarehouseStaffId;
      const crateId = String(action.crateId || '');
      const idx = store.crates.findIndex((c) => c.id === crateId);
      if (idx === -1) {
        return { ok: false, reason: 'Kotak sudah tidak ada.' };
      }
      const [crate] = store.crates.splice(idx, 1);
      return { ok: true, resolvedAction: { kind: 'staff_pickup_crate', staffId, crateId, crate } };
    }

    case 'staff_place_on_shelf': {
      if (!player.isHost) {
        return { ok: false, reason: 'Hanya Host yang mengendalikan staf gudang.' };
      }
      const staffId = action.staffId as WarehouseStaffId;
      const shelfIndex = Number(action.shelfIndex);
      const slotIndex = Number(action.slotIndex);
      const pid = action.productId as ProductId;
      const bayMeta = SHELF_BAYS_META[shelfIndex];
      const slot = findOrCreateSlot(store, shelfIndex, slotIndex);
      const meta = PRODUCT_META[pid];
      const canPlace =
        bayMeta?.category === 'fridge'
          ? FRIDGE_DRINK_IDS.has(pid)
          : Boolean(meta && bayMeta && meta.category === bayMeta.category);
      if (!bayMeta || !slot || !meta || !canPlace) {
        return { ok: false, reason: 'Slot rak tidak valid untuk staf.' };
      }
      if (slot.productId && slot.productId !== pid && slot.count > 0) {
        return { ok: false, reason: 'Slot rak sudah berisi produk lain.' };
      }
      const space = Math.max(0, 6 - slot.count);
      if (space <= 0) {
        return { ok: false, reason: 'Slot rak sudah penuh.' };
      }
      const added = Math.min(space, Math.max(1, Math.floor(Number(action.amount) || 1)));
      slot.productId = pid;
      slot.count += added;
      return {
        ok: true,
        resolvedAction: {
          kind: 'staff_place_on_shelf',
          staffId,
          shelfIndex,
          slotIndex,
          productId: pid,
          slotCount: slot.count,
          added,
        },
      };
    }

    case 'staff_drop_crate': {
      if (!player.isHost) {
        return { ok: false, reason: 'Hanya Host yang mengendalikan staf gudang.' };
      }
      const staffId = action.staffId as WarehouseStaffId;
      const pid = action.productId as ProductId;
      const meta = PRODUCT_META[pid];
      if (!meta) {
        return { ok: false, reason: 'Produk tidak valid.' };
      }
      const count = Math.max(1, Math.min(meta.itemsPerBox, Math.floor(Number(action.count) || 1)));
      const crate: CrateSnapshot = {
        id: `crate_srv_${room.nextCrateSeq++}`,
        productId: pid,
        count,
        maxCount: meta.itemsPerBox,
        x: Number(action.x) || -4.5,
        y: Number(action.y) || 0,
        z: Number(action.z) || 4.0,
        rotY: Number(action.rotY) || 0,
      };
      store.crates.push(crate);
      return { ok: true, resolvedAction: { kind: 'staff_drop_crate', staffId, crate } };
    }

    case 'staff_scan_item':
    case 'scan_item': {
      const isStaff = action.kind === 'staff_scan_item';
      if (isStaff && !player.isHost) {
        return { ok: false, reason: 'Hanya Host yang mengendalikan staf kasir.' };
      }
      const counterIndex = action.counterIndex === 1 ? 1 : 0;
      if (counterIndex === 1 && !store.secondCheckoutOwned) {
        return { ok: false, reason: 'Meja Kasir 2 belum dimiliki.' };
      }
      if (!room.sim.beltItemsByCounter) {
        room.sim.beltItemsByCounter = [room.sim.beltItems ?? [], []];
      }
      const belt = room.sim.beltItemsByCounter[counterIndex] ?? [];
      const idx = Number(action.itemIndex);
      const item = belt[idx];
      if (!item) {
        return { ok: false, reason: 'Barang kasir sedang disinkronkan, coba klik lagi.' };
      }
      if (item.scanned) {
        return { ok: false, reason: 'Barang sudah dipindai!' };
      }
      item.scanned = true;
      item.targetX = Number(action.targetX) || item.targetX;
      item.targetY = Number(action.targetY) || item.targetY;
      item.targetZ = Number(action.targetZ) || item.targetZ;
      if (counterIndex === 0) {
        room.sim.beltItems = belt;
      }
      return {
        ok: true,
        resolvedAction: {
          kind: action.kind,
          ...(isStaff ? { staffId: action.staffId as CashierStaffId } : {}),
          counterIndex,
          itemIndex: idx,
          targetX: item.targetX,
          targetY: item.targetY,
          targetZ: item.targetZ,
          allScanned: belt.every((i) => i.scanned),
        },
      };
    }

    case 'staff_complete_checkout':
    case 'complete_checkout': {
      const isStaff = action.kind === 'staff_complete_checkout';
      if (isStaff && !player.isHost) {
        return { ok: false, reason: 'Hanya Host yang mengendalikan staf kasir.' };
      }
      const counterIndex = action.counterIndex === 1 ? 1 : 0;
      if (counterIndex === 1 && !store.secondCheckoutOwned) {
        return { ok: false, reason: 'Meja Kasir 2 belum dimiliki.' };
      }
      if (!room.sim.activeCustomerIds) {
        room.sim.activeCustomerIds = [room.sim.activeCustomerId ?? null, null];
      }
      if (!room.sim.beltItemsByCounter) {
        room.sim.beltItemsByCounter = [room.sim.beltItems ?? [], []];
      }
      const activeId = room.sim.activeCustomerIds[counterIndex] ?? null;
      const belt = room.sim.beltItemsByCounter[counterIndex] ?? [];
      if (!activeId || belt.length === 0) {
        return { ok: false, reason: 'Transaksi sudah diselesaikan pemain lain!' };
      }
      if (!belt.every((i) => i.scanned)) {
        return { ok: false, reason: 'Pindai semua barang terlebih dahulu!' };
      }
      const method =
        action.method === 'card' ? 'card' : action.method === 'qris' ? 'qris' : 'cash';
      const total = belt.reduce((acc, i) => acc + i.price, 0);
      const xpGain = 15 + belt.length * 10;
      store.balance += total;
      store.dayRevenue += total;
      store.dayCustomersServed += 1;
      store.dayItemsSold += belt.length;
      store.storeXp = (store.storeXp ?? 0) + xpGain;
      room.sim.storeXp = store.storeXp;
      belt.forEach((item) => {
        store.dayProductSales[item.productId] = (store.dayProductSales[item.productId] ?? 0) + 1;
      });
      const completedCustomerId = activeId;
      room.lastCompletedCustomerIds[counterIndex] = completedCustomerId;
      room.lastCompletedCustomerAts[counterIndex] = Date.now();
      room.sim.beltItemsByCounter[counterIndex] = [];
      room.sim.activeCustomerIds[counterIndex] = null;
      if (counterIndex === 0) {
        room.sim.beltItems = [];
        room.sim.activeCustomerId = null;
      }
      return {
        ok: true,
        resolvedAction: {
          kind: action.kind,
          ...(isStaff ? { staffId: action.staffId as CashierStaffId } : {}),
          counterIndex,
          method,
          total,
          completedCustomerId,
        },
      };
    }

    case 'toggle_door': {
      store.isStoreClosing = !store.isStoreClosing;
      room.sim.isStoreClosing = store.isStoreClosing;
      return { ok: true, resolvedAction: { kind: 'toggle_door', isStoreClosing: store.isStoreClosing } };
    }

    case 'toggle_lights': {
      store.lightsOn = !store.lightsOn;
      room.sim.lightsOn = store.lightsOn;
      return { ok: true, resolvedAction: { kind: 'toggle_lights', lightsOn: store.lightsOn } };
    }

    case 'toggle_fridge_door': {
      const bayIndex = Number(action.bayIndex);
      const bayMeta = SHELF_BAYS_META[bayIndex];
      if (!bayMeta || bayMeta.category !== 'fridge' || !store.shelfTiers[bayIndex]) {
        return { ok: false, reason: 'Kulkas tidak ditemukan.' };
      }
      return {
        ok: true,
        resolvedAction: {
          kind: 'toggle_fridge_door',
          bayIndex,
          isOpen: Boolean(action.isOpen),
        },
      };
    }

    case 'toggle_timescale': {
      store.timeScale = store.timeScale === 1 ? 3 : 1;
      return { ok: true, resolvedAction: { kind: 'toggle_timescale', timeScale: store.timeScale } };
    }

    case 'close_day': {
      const anyActiveAtRegister =
        Boolean(room.sim.activeCustomerId) ||
        Boolean(room.sim.activeCustomerIds?.some((id) => id !== null));
      if (room.sim.customers.length > 0 || anyActiveAtRegister) {
        return { ok: false, reason: 'Layani atau tunggu pelanggan yang masih di toko keluar dahulu!' };
      }
      store.isStoreClosing = true;
      room.sim.isStoreClosing = true;
      const installedCount = store.shelfTiers.filter((t) => t !== null).length;
      const warehouseWages = (store.hiredStaff ?? []).reduce((sum, s) => {
        if (!s.active) return sum;
        const def = WAREHOUSE_STAFF_META[s.id];
        return sum + (def ? def.dailyWage : 0);
      }, 0);
      const cleaningWages = (store.hiredCleaningStaff ?? []).reduce((sum, s) => {
        if (!s.active) return sum;
        const def = CLEANING_STAFF_META[s.id];
        return sum + (def ? def.dailyWage : 0);
      }, 0);
      const cashierWages = (store.hiredCashierStaff ?? []).reduce((sum, s) => {
        if (!s.active) return sum;
        const def = CASHIER_STAFF_META[s.id];
        return sum + (def ? def.dailyWage : 0);
      }, 0);
      const activeWages = warehouseWages + cleaningWages + cashierWages;
      if (!store.dayOperatingCostCharged) {
        const extraRent = STORE_EXPANSION_EXTRA_RENT[store.expansionLevel ?? 0] ?? 0;
        const opCost = 55000 + installedCount * 12000 + extraRent;
        store.dayOperatingCost = opCost;
        store.dayStaffWages = activeWages;
        store.dayOperatingCostCharged = true;
        store.balance = Math.max(0, store.balance - opCost - activeWages);
      }
      const staffWages = store.dayStaffWages ?? activeWages;
      const storeLevel = getStoreLevel(store.storeXp ?? 0);
      const netProfit = store.dayRevenue - store.dayExpenses - store.dayOperatingCost - staffWages;
      const ambianceBonus = computeCustomizationRatingBonus(
        store.floorTheme ?? 'terrazzo_klasik',
        store.wallTheme ?? 'sage_klasik',
        store.activeDecorations ?? []
      );
      const effectiveRating = Math.min(
        5,
        Math.max(1, Math.round((store.storeRating + ambianceBonus) * 10) / 10)
      );
      const activeEvent = sanitizeDailyEventId(store.dailyEvent);
      const summary = {
        day: store.day,
        dailyEvent: activeEvent,
        revenue: store.dayRevenue,
        expenses: store.dayExpenses,
        operatingCost: store.dayOperatingCost,
        staffWages,
        netProfit,
        customersServed: store.dayCustomersServed,
        itemsSold: store.dayItemsSold,
        endingBalance: store.balance,
        storeRating: effectiveRating,
        storeLevel,
        productSales: { ...store.dayProductSales },
      };
      const record: DailySalesRecord = {
        day: store.day,
        dailyEvent: activeEvent,
        revenue: store.dayRevenue,
        expenses: store.dayExpenses,
        operatingCost: store.dayOperatingCost,
        staffWages,
        netProfit,
        customersServed: store.dayCustomersServed,
        itemsSold: store.dayItemsSold,
        productSales: { ...store.dayProductSales },
      };
      const existingIdx = store.salesHistory.findIndex((r) => r.day === store.day);
      if (existingIdx !== -1) {
        store.salesHistory[existingIdx] = record;
      } else {
        store.salesHistory = [...store.salesHistory, record].slice(-14);
      }
      room.sim.daySummary = summary;
      return {
        ok: true,
        resolvedAction: {
          kind: 'close_day',
          daySummary: summary,
          salesHistory: store.salesHistory,
          operatingCost: store.dayOperatingCost,
        },
      };
    }

    case 'next_day': {
      const nextDailyEvent = sanitizeDailyEventId(action.nextDailyEvent);
      store.day += 1;
      store.dailyEvent = nextDailyEvent;
      store.minuteOfDay = 480;
      store.isStoreClosing = false;
      store.lightsOn = false;
      store.timeScale = 1;
      store.dayRevenue = 0;
      store.dayExpenses = 0;
      store.dayOperatingCost = 0;
      store.dayOperatingCostCharged = false;
      store.dayStaffWages = 0;
      store.dayCustomersServed = 0;
      store.dayItemsSold = 0;
      store.dayProductSales = createEmptySalesCounts();
      if (action.nextMarketPrices) store.marketPrices = { ...action.nextMarketPrices };
      if (action.nextWholesalePrices) store.wholesalePrices = { ...action.nextWholesalePrices };
      if (action.nextPrices) store.prices = { ...action.nextPrices };
      room.sim.minuteOfDay = 480;
      room.sim.isStoreClosing = false;
      room.sim.lightsOn = false;
      room.sim.dailyEvent = nextDailyEvent;
      room.sim.daySummary = null;
      return {
        ok: true,
        resolvedAction: {
          kind: 'next_day',
          day: store.day,
          dailyEvent: nextDailyEvent,
          marketPrices: store.marketPrices,
          wholesalePrices: store.wholesalePrices,
          prices: store.prices,
        },
      };
    }

    default:
      return { ok: false, reason: 'Aksi tidak dikenal.' };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use('/api', (_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false, message: 'Room tidak ditemukan.' });
      return;
    }
    res.json({
      exists: true,
      code: room.code,
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS_PER_ROOM,
      day: room.store.day,
    });
  });

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    let pathname = '';
    try {
      pathname = new URL(request.url || '/', 'http://localhost').pathname;
    } catch {
      socket.destroy();
      return;
    }
    if (pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    let currentRoom: RoomState | null = null;
    let currentPlayer: CoopPlayer | null = null;
    let isAlive = true;

    ws.on('pong', () => {
      isAlive = true;
    });

    const pingInterval = setInterval(() => {
      if (!isAlive) {
        clearInterval(pingInterval);
        try {
          ws.terminate();
        } catch {
          // ignore
        }
        return;
      }
      if (ws.readyState === WebSocket.OPEN) {
        isAlive = false;
        try {
          ws.ping();
        } catch {
          // ignore
        }
      }
    }, 20000);

    const finalizeRemovedPlayer = (
      room: RoomState,
      player: Omit<CoopPlayer, 'ws'>,
      immediateLeave: boolean
    ) => {
      // If disconnecting player held a box, drop it safely back onto the store floor so stock is never lost
      if (player.heldBox && player.heldBox.count > 0) {
        const droppedCrate: CrateSnapshot = {
          id: `crate_srv_${room.nextCrateSeq++}`,
          productId: player.heldBox.productId,
          count: player.heldBox.count,
          maxCount: player.heldBox.maxCount,
          x: Math.max(-6.2, Math.min(4.8, Number(player.x) || -4.5)),
          y: 0,
          z: Math.max(-5.2, Math.min(5.2, Number(player.z) || 4.0)),
          rotY: 0,
        };
        room.store.crates.push(droppedCrate);
        room.stateVersion += 1;
        broadcastToRoom(room, {
          type: 'store:event',
          stateVersion: room.stateVersion,
          actorId: player.id,
          actorName: player.name,
          action: { kind: 'drop_crate', crate: droppedCrate },
          balance: room.store.balance,
          dayExpenses: room.store.dayExpenses,
          dayRevenue: room.store.dayRevenue,
          dayCustomersServed: room.store.dayCustomersServed,
          dayItemsSold: room.store.dayItemsSold,
          dayProductSales: room.store.dayProductSales,
        });
      }

      if (room.players.size === 0) {
        if (immediateLeave && room.disconnectedPlayers.size === 0) {
          if (room.emptyCleanupTimer) clearTimeout(room.emptyCleanupTimer);
          if (room.hostGraceTimer) clearTimeout(room.hostGraceTimer);
          rooms.delete(room.code);
        } else if (!room.emptyCleanupTimer) {
          room.emptyCleanupTimer = setTimeout(() => {
            room.emptyCleanupTimer = null;
            if (room.players.size === 0 && room.disconnectedPlayers.size === 0) {
              if (room.hostGraceTimer) clearTimeout(room.hostGraceTimer);
              rooms.delete(room.code);
            }
          }, 60000);
        }
        return;
      }

      const promoteNextHost = () => {
        if (room.players.has(room.hostId)) return;
        const nextHost = room.players.values().next().value as CoopPlayer | undefined;
        if (!nextHost) return;
        nextHost.isHost = true;
        room.hostId = nextHost.id;
        broadcastToRoom(room, {
          type: 'player:left',
          playerId: player.id,
          playerName: player.name,
          hostId: room.hostId,
          promotedHostId: nextHost.id,
          players: serializePlayers(room),
        });
      };

      if (room.hostId === player.id) {
        if (immediateLeave) {
          promoteNextHost();
          return;
        }
        // Grace period so transient Host WebSocket hiccups don't immediately split-brain Host
        if (room.hostGraceTimer) clearTimeout(room.hostGraceTimer);
        room.hostGraceTimer = setTimeout(() => {
          room.hostGraceTimer = null;
          promoteNextHost();
        }, 15000);
      }

      broadcastToRoom(room, {
        type: 'player:left',
        playerId: player.id,
        playerName: player.name,
        hostId: room.hostId,
        promotedHostId: null,
        players: serializePlayers(room),
      });
    };

    const cleanupPlayer = (immediateLeave = false) => {
      if (!currentRoom || !currentPlayer) return;
      const room = currentRoom;
      const player = currentPlayer;
      currentRoom = null;
      currentPlayer = null;

      room.players.delete(player.id);

      if (immediateLeave) {
        const prevGrace = room.disconnectedPlayers.get(player.id);
        if (prevGrace) {
          clearTimeout(prevGrace.timer);
          room.disconnectedPlayers.delete(player.id);
        }
        finalizeRemovedPlayer(room, player, true);
        return;
      }

      // Unexpected socket drop: keep player's slot & held box reserved for 25s for seamless reconnect
      const snapshotPlayer: Omit<CoopPlayer, 'ws'> = {
        id: player.id,
        name: player.name,
        color: player.color,
        isHost: player.isHost,
        x: player.x,
        y: player.y,
        z: player.z,
        yaw: player.yaw,
        heldBox: player.heldBox,
        heldTool: player.heldTool,
      };
      const prevGrace = room.disconnectedPlayers.get(player.id);
      if (prevGrace) clearTimeout(prevGrace.timer);

      const graceTimer = setTimeout(() => {
        room.disconnectedPlayers.delete(player.id);
        if (!room.players.has(player.id)) {
          finalizeRemovedPlayer(room, snapshotPlayer, false);
        }
      }, 25000);

      room.disconnectedPlayers.set(player.id, {
        player: snapshotPlayer,
        timer: graceTimer,
      });

      if (room.players.size === 0 && !room.emptyCleanupTimer) {
        room.emptyCleanupTimer = setTimeout(() => {
          room.emptyCleanupTimer = null;
          if (room.players.size === 0 && room.disconnectedPlayers.size === 0) {
            if (room.hostGraceTimer) clearTimeout(room.hostGraceTimer);
            rooms.delete(room.code);
          }
        }, 60000);
      }
    };

    ws.on('message', (raw) => {
      isAlive = true;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (type === 'ping') {
        sendJson(ws, { type: 'pong', t: msg.t });
        return;
      }

      if (type === 'room:create') {
        cleanupPlayer(true);
        const playerName = String(msg.playerName || 'Pemain 1').trim().slice(0, 18) || 'Pemain 1';
        const initialStore = sanitizeStoreSnapshot(msg.store as StoreSnapshot);
        const code = generateRoomCode();
        const playerId = generateId('p');
        const player: CoopPlayer = {
          id: playerId,
          name: playerName,
          color: PLAYER_COLORS[0],
          isHost: true,
          x: 0.4,
          y: 1.65,
          z: 3.8,
          yaw: 0,
          heldBox: null,
          heldTool: null,
          ws,
        };

        const room: RoomState = {
          code,
          hostId: playerId,
          stateVersion: 1,
          nextCrateSeq: 1,
          lastCompletedCustomerIds: [null, null],
          lastCompletedCustomerAts: [0, 0],
          players: new Map([[playerId, player]]),
          disconnectedPlayers: new Map(),
          emptyCleanupTimer: null,
          hostGraceTimer: null,
          store: initialStore,
          sim: {
            minuteOfDay: initialStore.minuteOfDay,
            isStoreClosing: initialStore.isStoreClosing,
            lightsOn: Boolean(initialStore.lightsOn),
            storeRating: initialStore.storeRating,
            storeXp: initialStore.storeXp,
            dailyEvent: initialStore.dailyEvent ?? 'normal',
            totalCustomersEntered: initialStore.totalCustomersEntered ?? 0,
            activeCustomerId: null,
            activeCustomerIds: [null, null],
            customers: [],
            beltItems: [],
            beltItemsByCounter: [[], []],
            staffMembers: [],
            cleaningStaffMembers: [],
            cashierStaffMembers: [],
            daySummary: null,
          },
        };
        rooms.set(code, room);
        currentRoom = room;
        currentPlayer = player;

        sendJson(ws, {
          type: 'room:joined',
          roomCode: code,
          playerId,
          isHost: true,
          hostId: playerId,
          stateVersion: room.stateVersion,
          players: serializePlayers(room),
          store: room.store,
          sim: room.sim,
        });
        return;
      }

      if (type === 'room:rehost') {
        cleanupPlayer(true);
        const code = String(msg.roomCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (code.length < 4) {
          sendJson(ws, { type: 'room:error', message: 'Kode room tidak valid untuk pemulihan Host.' });
          return;
        }
        const playerName = String(msg.playerName || 'Bos Toko').trim().slice(0, 18) || 'Bos Toko';
        const requestedPlayerId =
          typeof msg.playerId === 'string' && msg.playerId ? msg.playerId : generateId('p');
        let room = rooms.get(code);

        if (!room) {
          const initialStore = sanitizeStoreSnapshot((msg.store || {}) as StoreSnapshot);
          const incomingSim = msg.sim as SimSnapshot | undefined;
          const player: CoopPlayer = {
            id: requestedPlayerId,
            name: playerName,
            color: PLAYER_COLORS[0],
            isHost: true,
            x: 0.4,
            y: 1.65,
            z: 3.8,
            yaw: 0,
            heldBox: null,
            heldTool: null,
            ws,
          };
          room = {
            code,
            hostId: requestedPlayerId,
            stateVersion: 1,
            nextCrateSeq: 1,
            lastCompletedCustomerIds: [null, null],
            lastCompletedCustomerAts: [0, 0],
            players: new Map([[requestedPlayerId, player]]),
            disconnectedPlayers: new Map(),
            emptyCleanupTimer: null,
            hostGraceTimer: null,
            store: initialStore,
            sim: incomingSim
              ? {
                  ...incomingSim,
                  customers: Array.isArray(incomingSim.customers) ? incomingSim.customers : [],
                  beltItems: Array.isArray(incomingSim.beltItems) ? incomingSim.beltItems : [],
                  activeCustomerIds: Array.isArray(incomingSim.activeCustomerIds)
                    ? incomingSim.activeCustomerIds
                    : [incomingSim.activeCustomerId ?? null, null],
                  beltItemsByCounter: Array.isArray(incomingSim.beltItemsByCounter)
                    ? incomingSim.beltItemsByCounter
                    : [Array.isArray(incomingSim.beltItems) ? incomingSim.beltItems : [], []],
                  cashierStaffMembers: Array.isArray(incomingSim.cashierStaffMembers)
                    ? incomingSim.cashierStaffMembers
                    : [],
                }
              : {
                  minuteOfDay: initialStore.minuteOfDay,
                  isStoreClosing: initialStore.isStoreClosing,
                  lightsOn: Boolean(initialStore.lightsOn),
                  storeRating: initialStore.storeRating,
                  storeXp: initialStore.storeXp,
                  dailyEvent: initialStore.dailyEvent ?? 'normal',
                  totalCustomersEntered: initialStore.totalCustomersEntered ?? 0,
                  activeCustomerId: null,
                  activeCustomerIds: [null, null],
                  customers: [],
                  beltItems: [],
                  beltItemsByCounter: [[], []],
                  staffMembers: [],
                  cleaningStaffMembers: [],
                  cashierStaffMembers: [],
                  daySummary: null,
                },
          };
          rooms.set(code, room);
          currentRoom = room;
          currentPlayer = player;
        } else {
          if (room.emptyCleanupTimer) {
            clearTimeout(room.emptyCleanupTimer);
            room.emptyCleanupTimer = null;
          }
          if (room.hostGraceTimer) {
            clearTimeout(room.hostGraceTimer);
            room.hostGraceTimer = null;
          }
          const grace = room.disconnectedPlayers.get(requestedPlayerId);
          if (grace) {
            clearTimeout(grace.timer);
            room.disconnectedPlayers.delete(requestedPlayerId);
          }
          const existingOnline = room.players.get(requestedPlayerId);
          if (existingOnline && existingOnline.ws !== ws) {
            try {
              existingOnline.ws.close();
            } catch {
              // ignore
            }
          }
          room.players.forEach((p) => {
            p.isHost = p.id === requestedPlayerId;
          });
          const restored: CoopPlayer = {
            id: requestedPlayerId,
            name: grace?.player.name || existingOnline?.name || playerName,
            color: grace?.player.color || existingOnline?.color || PLAYER_COLORS[0],
            isHost: true,
            x: grace?.player.x ?? existingOnline?.x ?? 0.4,
            y: grace?.player.y ?? existingOnline?.y ?? 1.65,
            z: grace?.player.z ?? existingOnline?.z ?? 3.8,
            yaw: grace?.player.yaw ?? existingOnline?.yaw ?? 0,
            heldBox: grace?.player.heldBox ?? existingOnline?.heldBox ?? null,
            heldTool: grace?.player.heldTool ?? existingOnline?.heldTool ?? null,
            ws,
          };
          room.players.set(requestedPlayerId, restored);
          room.hostId = requestedPlayerId;
          currentRoom = room;
          currentPlayer = restored;
        }

        sendJson(ws, {
          type: 'room:joined',
          roomCode: room.code,
          playerId: currentPlayer.id,
          isHost: true,
          hostId: room.hostId,
          stateVersion: room.stateVersion,
          players: serializePlayers(room),
          store: room.store,
          sim: room.sim,
        });
        return;
      }

      if (type === 'room:join') {
        cleanupPlayer(true);
        const code = String(msg.roomCode || '').trim().toUpperCase();
        const playerName = String(msg.playerName || 'Staf Toko').trim().slice(0, 18) || 'Staf Toko';
        const reconnectPlayerId =
          typeof msg.reconnectPlayerId === 'string' ? msg.reconnectPlayerId : '';
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, { type: 'room:error', message: `Room "${code}" tidak ditemukan atau sudah tutup.` });
          return;
        }

        if (room.emptyCleanupTimer) {
          clearTimeout(room.emptyCleanupTimer);
          room.emptyCleanupTimer = null;
        }

        // Seamless reconnect if player is still online or inside 25s disconnect grace window
        const graceEntry = reconnectPlayerId ? room.disconnectedPlayers.get(reconnectPlayerId) : undefined;
        const existingOnline = reconnectPlayerId ? room.players.get(reconnectPlayerId) : undefined;
        if (graceEntry || existingOnline) {
          if (graceEntry) {
            clearTimeout(graceEntry.timer);
            room.disconnectedPlayers.delete(reconnectPlayerId);
          }
          if (existingOnline && existingOnline.ws !== ws) {
            try {
              existingOnline.ws.close();
            } catch {
              // ignore
            }
          }
          const base = graceEntry?.player ?? existingOnline!;
          const reconnected: CoopPlayer = {
            id: base.id,
            name: base.name,
            color: base.color,
            isHost: base.id === room.hostId,
            x: base.x,
            y: base.y,
            z: base.z,
            yaw: base.yaw,
            heldBox: base.heldBox,
            heldTool: base.heldTool,
            ws,
          };
          room.players.set(reconnected.id, reconnected);
          if (reconnected.isHost && room.hostGraceTimer) {
            clearTimeout(room.hostGraceTimer);
            room.hostGraceTimer = null;
          }
          currentRoom = room;
          currentPlayer = reconnected;
          sendJson(ws, {
            type: 'room:joined',
            roomCode: room.code,
            playerId: reconnected.id,
            isHost: reconnected.isHost,
            hostId: room.hostId,
            stateVersion: room.stateVersion,
            players: serializePlayers(room),
            store: room.store,
            sim: room.sim,
          });
          return;
        }

        if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
          sendJson(ws, { type: 'room:error', message: `Room "${code}" sudah penuh (maks ${MAX_PLAYERS_PER_ROOM} pemain).` });
          return;
        }

        const usedColors = new Set(Array.from(room.players.values()).map((p) => p.color));
        const color = PLAYER_COLORS.find((c) => !usedColors.has(c)) ?? PLAYER_COLORS[room.players.size % PLAYER_COLORS.length];
        const playerId = generateId('p');
        const spawnOffset = (room.players.size % 4) * 0.65 - 0.8;
        const player: CoopPlayer = {
          id: playerId,
          name: playerName,
          color,
          isHost: false,
          x: 0.4 + spawnOffset,
          y: 1.65,
          z: 4.3,
          yaw: 0,
          heldBox: null,
          heldTool: null,
          ws,
        };

        room.players.set(playerId, player);
        currentRoom = room;
        currentPlayer = player;

        sendJson(ws, {
          type: 'room:joined',
          roomCode: room.code,
          playerId,
          isHost: false,
          hostId: room.hostId,
          stateVersion: room.stateVersion,
          players: serializePlayers(room),
          store: room.store,
          sim: room.sim,
        });

        broadcastToRoom(
          room,
          {
            type: 'player:joined',
            player: {
              id: player.id,
              name: player.name,
              color: player.color,
              isHost: player.isHost,
              x: player.x,
              y: player.y,
              z: player.z,
              yaw: player.yaw,
              heldBox: player.heldBox,
              heldTool: player.heldTool,
            },
            players: serializePlayers(room),
          },
          playerId
        );
        return;
      }

      if (type === 'room:leave') {
        cleanupPlayer(true);
        return;
      }

      if (!currentRoom || !currentPlayer) return;

      if (type === 'player:move') {
        currentPlayer.x = Number(msg.x) || 0;
        currentPlayer.y = Number(msg.y) || 1.65;
        currentPlayer.z = Number(msg.z) || 0;
        currentPlayer.yaw = Number(msg.yaw) || 0;
        broadcastToRoom(
          currentRoom,
          {
            type: 'player:moved',
            playerId: currentPlayer.id,
            x: currentPlayer.x,
            y: currentPlayer.y,
            z: currentPlayer.z,
            yaw: currentPlayer.yaw,
            heldBox: currentPlayer.heldBox,
            heldTool: currentPlayer.heldTool,
          },
          currentPlayer.id
        );
        return;
      }

      if (type === 'store:action') {
        const result = applyStoreAction(currentRoom, currentPlayer, msg.action);
        if (!result.ok) {
          sendJson(ws, { type: 'store:rejected', reason: result.reason });
          return;
        }
        currentRoom.stateVersion += 1;
        broadcastToRoom(currentRoom, {
          type: 'store:event',
          stateVersion: currentRoom.stateVersion,
          actorId: currentPlayer.id,
          actorName: currentPlayer.name,
          action: result.resolvedAction,
          balance: currentRoom.store.balance,
          dayExpenses: currentRoom.store.dayExpenses,
          dayRevenue: currentRoom.store.dayRevenue,
          dayCustomersServed: currentRoom.store.dayCustomersServed,
          dayItemsSold: currentRoom.store.dayItemsSold,
          dayProductSales: currentRoom.store.dayProductSales,
          storeXp: currentRoom.store.storeXp,
          players: serializePlayers(currentRoom),
        });
        return;
      }

      // Only the current room Host drives customer shelf picks & simulation snapshots
      if (type === 'sim:customer_took' && currentPlayer.isHost) {
        const shelfIndex = Number(msg.shelfIndex);
        const slotIndex = Number(msg.slotIndex);
        const slot = findOrCreateSlot(currentRoom.store, shelfIndex, slotIndex);
        if (slot && slot.productId && slot.count > 0) {
          slot.count -= 1;
          if (slot.count <= 0) {
            slot.count = 0;
            slot.productId = null;
          }
          broadcastToRoom(
            currentRoom,
            {
              type: 'sim:customer_took',
              shelfIndex,
              slotIndex,
              productId: slot.productId,
              count: slot.count,
            },
            currentPlayer.id
          );
        }
        return;
      }

      if (type === 'sim:snapshot' && currentPlayer.isHost) {
        const snap = msg.snapshot as SimSnapshot | undefined;
        if (!snap) return;

        const incomingActiveIds: (string | null)[] = [
          snap.activeCustomerIds?.[0] ?? snap.activeCustomerId ?? null,
          snap.activeCustomerIds?.[1] ?? null,
        ];
        const existingActiveIds: (string | null)[] = [
          currentRoom.sim.activeCustomerIds?.[0] ?? currentRoom.sim.activeCustomerId ?? null,
          currentRoom.sim.activeCustomerIds?.[1] ?? null,
        ];
        const incomingBelts: BeltItemSnapshot[][] = [
          Array.isArray(snap.beltItemsByCounter?.[0])
            ? snap.beltItemsByCounter[0].map((b) => ({ ...b }))
            : Array.isArray(snap.beltItems)
              ? snap.beltItems.map((b) => ({ ...b }))
              : [],
          Array.isArray(snap.beltItemsByCounter?.[1])
            ? snap.beltItemsByCounter[1].map((b) => ({ ...b }))
            : [],
        ];
        const existingBelts: BeltItemSnapshot[][] = [
          currentRoom.sim.beltItemsByCounter?.[0] ?? currentRoom.sim.beltItems ?? [],
          currentRoom.sim.beltItemsByCounter?.[1] ?? [],
        ];

        const nextActiveIds: (string | null)[] = [null, null];
        const nextBelts: BeltItemSnapshot[][] = [[], []];
        const now = Date.now();

        for (let c = 0; c < 2; c++) {
          const incomingId = incomingActiveIds[c];
          const isStale =
            incomingId !== null &&
            incomingId === currentRoom.lastCompletedCustomerIds[c] &&
            now - (currentRoom.lastCompletedCustomerAts[c] ?? 0) < 3000;
          nextActiveIds[c] = isStale ? null : incomingId;
          nextBelts[c] = isStale ? [] : incomingBelts[c];

          if (
            !isStale &&
            nextActiveIds[c] !== null &&
            nextActiveIds[c] === existingActiveIds[c] &&
            nextBelts[c].length === existingBelts[c].length
          ) {
            for (let i = 0; i < nextBelts[c].length; i++) {
              const existingItem = existingBelts[c][i];
              if (existingItem && existingItem.scanned && !nextBelts[c][i].scanned) {
                nextBelts[c][i] = {
                  ...nextBelts[c][i],
                  scanned: true,
                  targetX: existingItem.targetX,
                  targetY: existingItem.targetY,
                  targetZ: existingItem.targetZ,
                };
              }
            }
          }

          if (nextActiveIds[c] !== null && nextActiveIds[c] !== currentRoom.lastCompletedCustomerIds[c]) {
            currentRoom.lastCompletedCustomerIds[c] = null;
          }
        }

        currentRoom.sim = {
          minuteOfDay: Number(snap.minuteOfDay) || currentRoom.sim.minuteOfDay,
          isStoreClosing: Boolean(snap.isStoreClosing),
          lightsOn:
            typeof snap.lightsOn === 'boolean'
              ? snap.lightsOn
              : Boolean(currentRoom.store.lightsOn),
          storeRating: Number(snap.storeRating) || currentRoom.store.storeRating,
          storeXp:
            typeof snap.storeXp === 'number'
              ? Math.max(0, Math.floor(snap.storeXp))
              : currentRoom.store.storeXp,
          dailyEvent: snap.dailyEvent
            ? sanitizeDailyEventId(snap.dailyEvent)
            : (currentRoom.store.dailyEvent ?? 'normal'),
          totalCustomersEntered:
            typeof snap.totalCustomersEntered === 'number'
              ? Math.max(0, Math.floor(snap.totalCustomersEntered))
              : (currentRoom.store.totalCustomersEntered ?? 0),
          activeCustomerId: nextActiveIds[0],
          activeCustomerIds: nextActiveIds,
          customers: Array.isArray(snap.customers) ? snap.customers : [],
          beltItems: nextBelts[0],
          beltItemsByCounter: nextBelts,
          staffMembers: Array.isArray(snap.staffMembers) ? snap.staffMembers : [],
          cleaningStaffMembers: Array.isArray(snap.cleaningStaffMembers)
            ? snap.cleaningStaffMembers
            : [],
          cashierStaffMembers: Array.isArray(snap.cashierStaffMembers)
            ? snap.cashierStaffMembers
            : [],
          daySummary: snap.daySummary ?? null,
        };
        currentRoom.store.minuteOfDay = currentRoom.sim.minuteOfDay;
        currentRoom.store.isStoreClosing = currentRoom.sim.isStoreClosing;
        currentRoom.store.lightsOn = Boolean(currentRoom.sim.lightsOn);
        currentRoom.store.storeRating = currentRoom.sim.storeRating;
        if (typeof currentRoom.sim.storeXp === 'number') {
          currentRoom.store.storeXp = currentRoom.sim.storeXp;
        }
        if (typeof currentRoom.sim.totalCustomersEntered === 'number') {
          currentRoom.store.totalCustomersEntered = currentRoom.sim.totalCustomersEntered;
        }
        if (currentRoom.sim.dailyEvent) {
          currentRoom.store.dailyEvent = currentRoom.sim.dailyEvent;
        }

        broadcastToRoom(
          currentRoom,
          {
            type: 'sim:snapshot',
            snapshot: currentRoom.sim,
          },
          currentPlayer.id
        );
      }
    });

    ws.on('close', () => {
      clearInterval(pingInterval);
      cleanupPlayer();
    });
    ws.on('error', () => {
      clearInterval(pingInterval);
      cleanupPlayer();
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      plugins: disableHmr
        ? [
            {
              name: 'disable-vite-client-ws',
              enforce: 'post',
              transform(code, id) {
                const cleanId = id.split('?')[0].replace(/\\/g, '/');
                if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
                  return code.replace(
                    'transport.connect(createHMRHandler(handleMessage));',
                    '/* HMR WebSocket disabled when DISABLE_HMR=true */'
                  );
                }
              },
            },
          ]
        : [],
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer, path: '/vite-hmr' },
        ws: disableHmr ? false : { server: httpServer, path: '/vite-hmr' },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Toko Segar 3D server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
