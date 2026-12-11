export type ProductCategory = 'general' | 'fruit' | 'fridge';

export type ProductId =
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

export interface ProductDef {
  id: ProductId;
  category: ProductCategory;
  fridgeDrink?: boolean;
  name: string;
  shortName: string;
  unitLabel: string;
  wholesaleBoxPrice: number; // Cost per box
  itemsPerBox: number;
  basePrice: number; // Recommended retail price per unit
  minPrice: number;
  maxPrice: number;
  primaryColor: string;
  accentColor: string;
  labelBg: string;
}

export const PRODUCTS: Record<ProductId, ProductDef> = {
  milk: {
    id: 'milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Segar UHT',
    shortName: 'Susu Segar',
    unitLabel: '1L',
    wholesaleBoxPrice: 90000,
    itemsPerBox: 6,
    basePrice: 16000,
    minPrice: 13000,
    maxPrice: 18000,
    primaryColor: '#2563eb',
    accentColor: '#dbeafe',
    labelBg: '#eff6ff',
  },
  bread: {
    id: 'bread',
    category: 'general',
    name: 'Roti Tawar Gandum',
    shortName: 'Roti Tawar',
    unitLabel: '400g',
    wholesaleBoxPrice: 78000,
    itemsPerBox: 6,
    basePrice: 14500,
    minPrice: 11000,
    maxPrice: 19500,
    primaryColor: '#d97706',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  coffee: {
    id: 'coffee',
    category: 'general',
    name: 'Kopi Arabika Bubuk',
    shortName: 'Kopi Arabika',
    unitLabel: '200g',
    wholesaleBoxPrice: 147000,
    itemsPerBox: 6,
    basePrice: 27000,
    minPrice: 21000,
    maxPrice: 36500,
    primaryColor: '#78350f',
    accentColor: '#fde68a',
    labelBg: '#fefce8',
  },
  juice: {
    id: 'juice',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Jus Jeruk Murni',
    shortName: 'Jus Jeruk',
    unitLabel: '500ml',
    wholesaleBoxPrice: 84000,
    itemsPerBox: 6,
    basePrice: 15000,
    minPrice: 12000,
    maxPrice: 16500,
    primaryColor: '#ea580c',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  cereal: {
    id: 'cereal',
    category: 'general',
    name: 'Sereal Sarapan Madu',
    shortName: 'Sereal Madu',
    unitLabel: '350g',
    wholesaleBoxPrice: 123000,
    itemsPerBox: 6,
    basePrice: 22500,
    minPrice: 17000,
    maxPrice: 30500,
    primaryColor: '#059669',
    accentColor: '#d1fae5',
    labelBg: '#ecfdf5',
  },
  chips: {
    id: 'chips',
    category: 'general',
    name: 'Keripik Kentang BBQ',
    shortName: 'Keripik BBQ',
    unitLabel: '120g',
    wholesaleBoxPrice: 75000,
    itemsPerBox: 6,
    basePrice: 13500,
    minPrice: 10500,
    maxPrice: 18500,
    primaryColor: '#b91c1c',
    accentColor: '#fecaca',
    labelBg: '#fef2f2',
  },
  chocolate: {
    id: 'chocolate',
    category: 'general',
    name: 'Cokelat Batang Susu',
    shortName: 'Cokelat Susu',
    unitLabel: '90g',
    wholesaleBoxPrice: 99000,
    itemsPerBox: 6,
    basePrice: 18000,
    minPrice: 14000,
    maxPrice: 24500,
    primaryColor: '#6b21a8',
    accentColor: '#e9d5ff',
    labelBg: '#faf5ff',
  },
  biscuit: {
    id: 'biscuit',
    category: 'general',
    name: 'Biskuit Krim Cokelat',
    shortName: 'Biskuit Krim',
    unitLabel: '160g',
    wholesaleBoxPrice: 63000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9000,
    maxPrice: 15500,
    primaryColor: '#1d4ed8',
    accentColor: '#bfdbfe',
    labelBg: '#eff6ff',
  },
  wafer: {
    id: 'wafer',
    category: 'general',
    name: 'Wafer Krim Vanila',
    shortName: 'Wafer Vanila',
    unitLabel: '140g',
    wholesaleBoxPrice: 69000,
    itemsPerBox: 6,
    basePrice: 12500,
    minPrice: 9500,
    maxPrice: 17000,
    primaryColor: '#0284c7',
    accentColor: '#bae6fd',
    labelBg: '#f0f9ff',
  },
  crackers: {
    id: 'crackers',
    category: 'general',
    name: 'Biskuit Krekers Asin',
    shortName: 'Krekers Asin',
    unitLabel: '180g',
    wholesaleBoxPrice: 57000,
    itemsPerBox: 6,
    basePrice: 10500,
    minPrice: 8000,
    maxPrice: 14500,
    primaryColor: '#be123c',
    accentColor: '#fecdd3',
    labelBg: '#fff1f2',
  },
  noodle_cup: {
    id: 'noodle_cup',
    category: 'general',
    name: 'Mi Gelas Kuah Pedas',
    shortName: 'Mi Gelas',
    unitLabel: '75g',
    wholesaleBoxPrice: 48000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 6500,
    maxPrice: 11500,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  soda: {
    id: 'soda',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Minuman Soda Lemon',
    shortName: 'Soda Lemon',
    unitLabel: '330ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#0d9488',
    accentColor: '#ccfbf1',
    labelBg: '#f0fdfa',
  },
  tea_bottle: {
    id: 'tea_bottle',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Teh Melati Dingin',
    shortName: 'Teh Melati',
    unitLabel: '350ml',
    wholesaleBoxPrice: 48000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 7000,
    maxPrice: 9500,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  nuts: {
    id: 'nuts',
    category: 'general',
    name: 'Kacang Panggang Gurih',
    shortName: 'Kacang Gurih',
    unitLabel: '130g',
    wholesaleBoxPrice: 87000,
    itemsPerBox: 6,
    basePrice: 16000,
    minPrice: 12500,
    maxPrice: 21500,
    primaryColor: '#b45309',
    accentColor: '#fde68a',
    labelBg: '#fffbeb',
  },
  popcorn: {
    id: 'popcorn',
    category: 'general',
    name: 'Popcorn Karamel Manis',
    shortName: 'Popcorn Manis',
    unitLabel: '110g',
    wholesaleBoxPrice: 81000,
    itemsPerBox: 6,
    basePrice: 15000,
    minPrice: 11500,
    maxPrice: 20500,
    primaryColor: '#c2410c',
    accentColor: '#fed7aa',
    labelBg: '#fff7ed',
  },
  rice: {
    id: 'rice',
    category: 'general',
    name: 'Beras Pulen Premium',
    shortName: 'Beras 2kg',
    unitLabel: '2kg',
    wholesaleBoxPrice: 156000,
    itemsPerBox: 6,
    basePrice: 28500,
    minPrice: 22000,
    maxPrice: 38000,
    primaryColor: '#15803d',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  cooking_oil: {
    id: 'cooking_oil',
    category: 'general',
    name: 'Minyak Goreng Sawit',
    shortName: 'Minyak 1L',
    unitLabel: '1L',
    wholesaleBoxPrice: 96000,
    itemsPerBox: 6,
    basePrice: 17500,
    minPrice: 13500,
    maxPrice: 23500,
    primaryColor: '#ca8a04',
    accentColor: '#fef08a',
    labelBg: '#fefce8',
  },
  sugar: {
    id: 'sugar',
    category: 'general',
    name: 'Gula Pasir Putih',
    shortName: 'Gula 1kg',
    unitLabel: '1kg',
    wholesaleBoxPrice: 90000,
    itemsPerBox: 6,
    basePrice: 16500,
    minPrice: 12500,
    maxPrice: 22000,
    primaryColor: '#0284c7',
    accentColor: '#e0f2fe',
    labelBg: '#f0f9ff',
  },
  flour: {
    id: 'flour',
    category: 'general',
    name: 'Tepung Terigu Serbaguna',
    shortName: 'Tepung 1kg',
    unitLabel: '1kg',
    wholesaleBoxPrice: 69000,
    itemsPerBox: 6,
    basePrice: 12500,
    minPrice: 9500,
    maxPrice: 17000,
    primaryColor: '#2563eb',
    accentColor: '#dbeafe',
    labelBg: '#eff6ff',
  },
  noodle_pack: {
    id: 'noodle_pack',
    category: 'general',
    name: 'Mi Instan Goreng',
    shortName: 'Mi Goreng',
    unitLabel: '85g',
    wholesaleBoxPrice: 21000,
    itemsPerBox: 6,
    basePrice: 4000,
    minPrice: 3000,
    maxPrice: 5500,
    primaryColor: '#dc2626',
    accentColor: '#fee2e2',
    labelBg: '#fef2f2',
  },
  soy_sauce: {
    id: 'soy_sauce',
    category: 'general',
    name: 'Kecap Manis Botol',
    shortName: 'Kecap 275ml',
    unitLabel: '275ml',
    wholesaleBoxPrice: 78000,
    itemsPerBox: 6,
    basePrice: 14500,
    minPrice: 11000,
    maxPrice: 19500,
    primaryColor: '#451a03',
    accentColor: '#fde68a',
    labelBg: '#fffbeb',
  },
  chili_sauce: {
    id: 'chili_sauce',
    category: 'general',
    name: 'Saus Sambal Pedas',
    shortName: 'Saus Sambal',
    unitLabel: '335ml',
    wholesaleBoxPrice: 75000,
    itemsPerBox: 6,
    basePrice: 14000,
    minPrice: 10500,
    maxPrice: 19000,
    primaryColor: '#b91c1c',
    accentColor: '#fecaca',
    labelBg: '#fef2f2',
  },
  sardines: {
    id: 'sardines',
    category: 'general',
    name: 'Sarden Saus Tomat',
    shortName: 'Sarden Kaleng',
    unitLabel: '155g',
    wholesaleBoxPrice: 60000,
    itemsPerBox: 6,
    basePrice: 11000,
    minPrice: 8500,
    maxPrice: 15000,
    primaryColor: '#991b1b',
    accentColor: '#fecaca',
    labelBg: '#fef2f2',
  },
  cheese: {
    id: 'cheese',
    category: 'general',
    name: 'Keju Cheddar Blok',
    shortName: 'Keju Blok',
    unitLabel: '165g',
    wholesaleBoxPrice: 120000,
    itemsPerBox: 6,
    basePrice: 22000,
    minPrice: 17000,
    maxPrice: 29500,
    primaryColor: '#d97706',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  yogurt: {
    id: 'yogurt',
    category: 'general',
    name: 'Yogurt Stroberi Segar',
    shortName: 'Yogurt Cup',
    unitLabel: '180ml',
    wholesaleBoxPrice: 54000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 7500,
    maxPrice: 13500,
    primaryColor: '#db2777',
    accentColor: '#fce7f3',
    labelBg: '#fdf2f8',
  },
  butter: {
    id: 'butter',
    category: 'general',
    name: 'Mentega Asin Kemasan',
    shortName: 'Mentega 200g',
    unitLabel: '200g',
    wholesaleBoxPrice: 102000,
    itemsPerBox: 6,
    basePrice: 18500,
    minPrice: 14500,
    maxPrice: 25000,
    primaryColor: '#eab308',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  condensed_milk: {
    id: 'condensed_milk',
    category: 'general',
    name: 'Susu Kental Manis',
    shortName: 'SKM Kaleng',
    unitLabel: '370g',
    wholesaleBoxPrice: 69000,
    itemsPerBox: 6,
    basePrice: 12500,
    minPrice: 9500,
    maxPrice: 17000,
    primaryColor: '#0369a1',
    accentColor: '#e0f2fe',
    labelBg: '#f0f9ff',
  },
  chocolate_spread: {
    id: 'chocolate_spread',
    category: 'general',
    name: 'Selai Cokelat Hazelnut',
    shortName: 'Selai Cokelat',
    unitLabel: '250g',
    wholesaleBoxPrice: 135000,
    itemsPerBox: 6,
    basePrice: 24500,
    minPrice: 19000,
    maxPrice: 33000,
    primaryColor: '#78350f',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  ice_cream: {
    id: 'ice_cream',
    category: 'general',
    name: 'Es Krim Vanila Cup',
    shortName: 'Es Krim Cup',
    unitLabel: '150ml',
    wholesaleBoxPrice: 57000,
    itemsPerBox: 6,
    basePrice: 10500,
    minPrice: 8000,
    maxPrice: 14500,
    primaryColor: '#0891b2',
    accentColor: '#cffafe',
    labelBg: '#ecfeff',
  },
  oats: {
    id: 'oats',
    category: 'general',
    name: 'Oatmeal Sarapan Sehat',
    shortName: 'Oatmeal 400g',
    unitLabel: '400g',
    wholesaleBoxPrice: 111000,
    itemsPerBox: 6,
    basePrice: 20500,
    minPrice: 16000,
    maxPrice: 27500,
    primaryColor: '#0f766e',
    accentColor: '#ccfbf1',
    labelBg: '#f0fdfa',
  },
  candy: {
    id: 'candy',
    category: 'general',
    name: 'Permen Mint Segar',
    shortName: 'Permen Mint',
    unitLabel: '120g',
    wholesaleBoxPrice: 45000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 6500,
    maxPrice: 11500,
    primaryColor: '#059669',
    accentColor: '#d1fae5',
    labelBg: '#ecfdf5',
  },
  cassava_chips: {
    id: 'cassava_chips',
    category: 'general',
    name: 'Keripik Singkong Balado',
    shortName: 'Keripik Balado',
    unitLabel: '150g',
    wholesaleBoxPrice: 63000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9000,
    maxPrice: 15500,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  pudding: {
    id: 'pudding',
    category: 'general',
    name: 'Puding Cokelat Instan',
    shortName: 'Puding Instan',
    unitLabel: '145g',
    wholesaleBoxPrice: 54000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 7500,
    maxPrice: 13500,
    primaryColor: '#9333ea',
    accentColor: '#f3e8ff',
    labelBg: '#faf5ff',
  },
  honey: {
    id: 'honey',
    category: 'general',
    name: 'Madu Hutan Murni',
    shortName: 'Madu 250ml',
    unitLabel: '250ml',
    wholesaleBoxPrice: 150000,
    itemsPerBox: 6,
    basePrice: 27500,
    minPrice: 21500,
    maxPrice: 37000,
    primaryColor: '#b45309',
    accentColor: '#fde68a',
    labelBg: '#fffbeb',
  },
  coffee_milk: {
    id: 'coffee_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Kopi Susu Botol Dingin',
    shortName: 'Kopi Susu',
    unitLabel: '250ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#57534e',
    accentColor: '#e7e5e4',
    labelBg: '#f5f5f4',
  },
  marshmallow: {
    id: 'marshmallow',
    category: 'general',
    name: 'Marshmallow Stroberi Manis',
    shortName: 'Marshmallow',
    unitLabel: '80g',
    wholesaleBoxPrice: 54000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 7500,
    maxPrice: 13500,
    primaryColor: '#ec4899',
    accentColor: '#fbcfe8',
    labelBg: '#fdf2f8',
  },
  seaweed: {
    id: 'seaweed',
    category: 'general',
    name: 'Rumput Laut Panggang Crispy',
    shortName: 'Nori Panggang',
    unitLabel: '30g',
    wholesaleBoxPrice: 45000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 6500,
    maxPrice: 11500,
    primaryColor: '#166534',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  granola: {
    id: 'granola',
    category: 'general',
    name: 'Granola Kismis Panggang',
    shortName: 'Granola 250g',
    unitLabel: '250g',
    wholesaleBoxPrice: 126000,
    itemsPerBox: 6,
    basePrice: 23000,
    minPrice: 18000,
    maxPrice: 31000,
    primaryColor: '#92400e',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  soy_milk: {
    id: 'soy_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Kedelai Murni',
    shortName: 'Susu Kedelai',
    unitLabel: '300ml',
    wholesaleBoxPrice: 48000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 7000,
    maxPrice: 9500,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  tuna_can: {
    id: 'tuna_can',
    category: 'general',
    name: 'Tuna Kaleng Pedas',
    shortName: 'Tuna Kaleng',
    unitLabel: '185g',
    wholesaleBoxPrice: 96000,
    itemsPerBox: 6,
    basePrice: 17500,
    minPrice: 13500,
    maxPrice: 23500,
    primaryColor: '#0f766e',
    accentColor: '#ccfbf1',
    labelBg: '#f0fdfa',
  },
  mayonnaise: {
    id: 'mayonnaise',
    category: 'general',
    name: 'Mayones Creamy Botol',
    shortName: 'Mayones 250ml',
    unitLabel: '250ml',
    wholesaleBoxPrice: 84000,
    itemsPerBox: 6,
    basePrice: 15500,
    minPrice: 12000,
    maxPrice: 21000,
    primaryColor: '#ca8a04',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  pasta: {
    id: 'pasta',
    category: 'general',
    name: 'Spaghetti Pasta Italia',
    shortName: 'Spaghetti 450g',
    unitLabel: '450g',
    wholesaleBoxPrice: 75000,
    itemsPerBox: 6,
    basePrice: 14000,
    minPrice: 10500,
    maxPrice: 19000,
    primaryColor: '#b45309',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  donut_pack: {
    id: 'donut_pack',
    category: 'general',
    name: 'Donat Cokelat Mini',
    shortName: 'Donat Mini',
    unitLabel: '180g',
    wholesaleBoxPrice: 72000,
    itemsPerBox: 6,
    basePrice: 13000,
    minPrice: 10000,
    maxPrice: 17500,
    primaryColor: '#be185d',
    accentColor: '#fce7f3',
    labelBg: '#fdf2f8',
  },
  peanut_butter: {
    id: 'peanut_butter',
    category: 'general',
    name: 'Selai Kacang Creamy',
    shortName: 'Selai Kacang',
    unitLabel: '250g',
    wholesaleBoxPrice: 114000,
    itemsPerBox: 6,
    basePrice: 21000,
    minPrice: 16000,
    maxPrice: 28500,
    primaryColor: '#a16207',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  coconut_water: {
    id: 'coconut_water',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Air Kelapa Segar Kaleng',
    shortName: 'Air Kelapa',
    unitLabel: '330ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#0284c7',
    accentColor: '#e0f2fe',
    labelBg: '#f0f9ff',
  },
  mineral_water: {
    id: 'mineral_water',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Air Mineral Pegunungan',
    shortName: 'Air Mineral',
    unitLabel: '600ml',
    wholesaleBoxPrice: 24000,
    itemsPerBox: 6,
    basePrice: 4500,
    minPrice: 3500,
    maxPrice: 5000,
    primaryColor: '#0284c7',
    accentColor: '#e0f2fe',
    labelBg: '#f0f9ff',
  },
  matcha_latte: {
    id: 'matcha_latte',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Matcha Latte Dingin',
    shortName: 'Matcha Latte',
    unitLabel: '300ml',
    wholesaleBoxPrice: 66000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9500,
    maxPrice: 13000,
    primaryColor: '#15803d',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  lychee_tea: {
    id: 'lychee_tea',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Teh Leci Segar',
    shortName: 'Teh Leci',
    unitLabel: '350ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  mango_juice: {
    id: 'mango_juice',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Jus Mangga Harum',
    shortName: 'Jus Mangga',
    unitLabel: '500ml',
    wholesaleBoxPrice: 84000,
    itemsPerBox: 6,
    basePrice: 15000,
    minPrice: 12000,
    maxPrice: 16500,
    primaryColor: '#f59e0b',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  isotonic_drink: {
    id: 'isotonic_drink',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Minuman Isotonik Ion',
    shortName: 'Isotonik Ion',
    unitLabel: '500ml',
    wholesaleBoxPrice: 48000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 7000,
    maxPrice: 9500,
    primaryColor: '#0ea5e9',
    accentColor: '#bae6fd',
    labelBg: '#f0f9ff',
  },
  lemon_tea: {
    id: 'lemon_tea',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Teh Lemon Es',
    shortName: 'Teh Lemon',
    unitLabel: '350ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#ca8a04',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  chocolate_milk: {
    id: 'chocolate_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Cokelat UHT',
    shortName: 'Susu Cokelat',
    unitLabel: '1L',
    wholesaleBoxPrice: 93000,
    itemsPerBox: 6,
    basePrice: 16500,
    minPrice: 13500,
    maxPrice: 18500,
    primaryColor: '#78350f',
    accentColor: '#fde68a',
    labelBg: '#fffbeb',
  },
  strawberry_milk: {
    id: 'strawberry_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Stroberi Segar',
    shortName: 'Susu Stroberi',
    unitLabel: '1L',
    wholesaleBoxPrice: 93000,
    itemsPerBox: 6,
    basePrice: 16500,
    minPrice: 13500,
    maxPrice: 18500,
    primaryColor: '#db2777',
    accentColor: '#fce7f3',
    labelBg: '#fdf2f8',
  },
  almond_milk: {
    id: 'almond_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Almond Panggang',
    shortName: 'Susu Almond',
    unitLabel: '1L',
    wholesaleBoxPrice: 126000,
    itemsPerBox: 6,
    basePrice: 22500,
    minPrice: 18500,
    maxPrice: 25000,
    primaryColor: '#b45309',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  apple_juice: {
    id: 'apple_juice',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Jus Apel Kemasan',
    shortName: 'Jus Apel',
    unitLabel: '1L',
    wholesaleBoxPrice: 87000,
    itemsPerBox: 6,
    basePrice: 15500,
    minPrice: 12500,
    maxPrice: 17500,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  oat_milk: {
    id: 'oat_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Oat Barista',
    shortName: 'Susu Oat',
    unitLabel: '1L',
    wholesaleBoxPrice: 114000,
    itemsPerBox: 6,
    basePrice: 20500,
    minPrice: 17000,
    maxPrice: 22500,
    primaryColor: '#a16207',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  taro_milk: {
    id: 'taro_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Taro Dingin',
    shortName: 'Susu Taro',
    unitLabel: '350ml',
    wholesaleBoxPrice: 63000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9500,
    maxPrice: 12500,
    primaryColor: '#7e22ce',
    accentColor: '#f3e8ff',
    labelBg: '#faf5ff',
  },
  thai_tea: {
    id: 'thai_tea',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Thai Tea Susu',
    shortName: 'Thai Tea',
    unitLabel: '350ml',
    wholesaleBoxPrice: 60000,
    itemsPerBox: 6,
    basePrice: 11000,
    minPrice: 9000,
    maxPrice: 12000,
    primaryColor: '#c2410c',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  yogurt_drink: {
    id: 'yogurt_drink',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Minuman Yogurt Berry',
    shortName: 'Yogurt Berry',
    unitLabel: '250ml',
    wholesaleBoxPrice: 57000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 8500,
    maxPrice: 11500,
    primaryColor: '#be185d',
    accentColor: '#fce7f3',
    labelBg: '#fdf2f8',
  },
  sparkling_peach: {
    id: 'sparkling_peach',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Soda Persik Dingin',
    shortName: 'Soda Persik',
    unitLabel: '330ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  cola_zero: {
    id: 'cola_zero',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Kola Segar Zero',
    shortName: 'Kola Zero',
    unitLabel: '330ml',
    wholesaleBoxPrice: 48000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 7000,
    maxPrice: 9500,
    primaryColor: '#991b1b',
    accentColor: '#fee2e2',
    labelBg: '#fef2f2',
  },
  green_tea_honey: {
    id: 'green_tea_honey',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Teh Hijau Madu',
    shortName: 'Teh Hijau',
    unitLabel: '500ml',
    wholesaleBoxPrice: 54000,
    itemsPerBox: 6,
    basePrice: 9500,
    minPrice: 8000,
    maxPrice: 11000,
    primaryColor: '#16a34a',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  guava_juice: {
    id: 'guava_juice',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Jus Jambu Merah',
    shortName: 'Jus Jambu',
    unitLabel: '500ml',
    wholesaleBoxPrice: 78000,
    itemsPerBox: 6,
    basePrice: 14000,
    minPrice: 11500,
    maxPrice: 15500,
    primaryColor: '#be123c',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  iced_americano: {
    id: 'iced_americano',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Kopi Americano Dingin',
    shortName: 'Americano',
    unitLabel: '330ml',
    wholesaleBoxPrice: 57000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 8500,
    maxPrice: 11500,
    primaryColor: '#451a03',
    accentColor: '#fde68a',
    labelBg: '#fffbeb',
  },
  ginger_ale: {
    id: 'ginger_ale',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Soda Jahe Hangat',
    shortName: 'Soda Jahe',
    unitLabel: '330ml',
    wholesaleBoxPrice: 54000,
    itemsPerBox: 6,
    basePrice: 9500,
    minPrice: 8000,
    maxPrice: 11000,
    primaryColor: '#ca8a04',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  vanilla_latte: {
    id: 'vanilla_latte',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Vanila Latte Dingin',
    shortName: 'Vanila Latte',
    unitLabel: '300ml',
    wholesaleBoxPrice: 66000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9500,
    maxPrice: 13000,
    primaryColor: '#a16207',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  melon_milk: {
    id: 'melon_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Melon Segar',
    shortName: 'Susu Melon',
    unitLabel: '1L',
    wholesaleBoxPrice: 93000,
    itemsPerBox: 6,
    basePrice: 16500,
    minPrice: 13500,
    maxPrice: 18500,
    primaryColor: '#16a34a',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  banana_milk: {
    id: 'banana_milk',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Susu Pisang Korea',
    shortName: 'Susu Pisang',
    unitLabel: '250ml',
    wholesaleBoxPrice: 60000,
    itemsPerBox: 6,
    basePrice: 11000,
    minPrice: 9000,
    maxPrice: 12000,
    primaryColor: '#eab308',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  kiwi_juice: {
    id: 'kiwi_juice',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Jus Kiwi Segar',
    shortName: 'Jus Kiwi',
    unitLabel: '500ml',
    wholesaleBoxPrice: 87000,
    itemsPerBox: 6,
    basePrice: 15500,
    minPrice: 12500,
    maxPrice: 17000,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  berry_smoothie: {
    id: 'berry_smoothie',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Smoothie Berry Mix',
    shortName: 'Smoothie Berry',
    unitLabel: '350ml',
    wholesaleBoxPrice: 72000,
    itemsPerBox: 6,
    basePrice: 13000,
    minPrice: 10500,
    maxPrice: 14500,
    primaryColor: '#7e22ce',
    accentColor: '#f3e8ff',
    labelBg: '#faf5ff',
  },
  orange_soda: {
    id: 'orange_soda',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Soda Jeruk Segar',
    shortName: 'Soda Jeruk',
    unitLabel: '330ml',
    wholesaleBoxPrice: 48000,
    itemsPerBox: 6,
    basePrice: 8500,
    minPrice: 7000,
    maxPrice: 9500,
    primaryColor: '#ea580c',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  grape_soda: {
    id: 'grape_soda',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Soda Anggur Dingin',
    shortName: 'Soda Anggur',
    unitLabel: '330ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#6d28d9',
    accentColor: '#ede9fe',
    labelBg: '#f5f3ff',
  },
  oolong_tea: {
    id: 'oolong_tea',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Teh Oolong Tanpa Gula',
    shortName: 'Teh Oolong',
    unitLabel: '500ml',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10500,
    primaryColor: '#92400e',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  cranberry_juice: {
    id: 'cranberry_juice',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Jus Cranberry Asli',
    shortName: 'Jus Cranberry',
    unitLabel: '1L',
    wholesaleBoxPrice: 108000,
    itemsPerBox: 6,
    basePrice: 19500,
    minPrice: 16000,
    maxPrice: 21500,
    primaryColor: '#9f1239',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  sparkling_water: {
    id: 'sparkling_water',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Air Soda Mineral',
    shortName: 'Air Soda',
    unitLabel: '330ml',
    wholesaleBoxPrice: 42000,
    itemsPerBox: 6,
    basePrice: 7500,
    minPrice: 6000,
    maxPrice: 8500,
    primaryColor: '#0284c7',
    accentColor: '#e0f2fe',
    labelBg: '#f0f9ff',
  },
  apple: {
    id: 'apple',
    category: 'fruit',
    name: 'Apel Merah Segar',
    shortName: 'Apel Merah',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 72000,
    itemsPerBox: 6,
    basePrice: 12500,
    minPrice: 10500,
    maxPrice: 13500,
    primaryColor: '#dc2626',
    accentColor: '#fee2e2',
    labelBg: '#fef2f2',
  },
  orange: {
    id: 'orange',
    category: 'fruit',
    name: 'Jeruk Manis Navel',
    shortName: 'Jeruk Manis',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 66000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9500,
    maxPrice: 12500,
    primaryColor: '#ea580c',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  banana: {
    id: 'banana',
    category: 'fruit',
    name: 'Pisang Cavendish',
    shortName: 'Pisang Segar',
    unitLabel: '1 sisir',
    wholesaleBoxPrice: 78000,
    itemsPerBox: 6,
    basePrice: 13500,
    minPrice: 11500,
    maxPrice: 14500,
    primaryColor: '#ca8a04',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  watermelon: {
    id: 'watermelon',
    category: 'fruit',
    name: 'Semangka Merah',
    shortName: 'Semangka',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 96000,
    itemsPerBox: 6,
    basePrice: 17000,
    minPrice: 14000,
    maxPrice: 18000,
    primaryColor: '#16a34a',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  grape: {
    id: 'grape',
    category: 'fruit',
    name: 'Anggur Ungu Manis',
    shortName: 'Anggur Ungu',
    unitLabel: '500g',
    wholesaleBoxPrice: 108000,
    itemsPerBox: 6,
    basePrice: 19000,
    minPrice: 16000,
    maxPrice: 20500,
    primaryColor: '#7e22ce',
    accentColor: '#f3e8ff',
    labelBg: '#faf5ff',
  },
  mango: {
    id: 'mango',
    category: 'fruit',
    name: 'Mangga Harum Manis',
    shortName: 'Mangga Harum',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 84000,
    itemsPerBox: 6,
    basePrice: 14500,
    minPrice: 12000,
    maxPrice: 15500,
    primaryColor: '#eab308',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  strawberry: {
    id: 'strawberry',
    category: 'fruit',
    name: 'Stroberi Segar',
    shortName: 'Stroberi',
    unitLabel: '250g',
    wholesaleBoxPrice: 90000,
    itemsPerBox: 6,
    basePrice: 15500,
    minPrice: 13000,
    maxPrice: 17000,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  pineapple: {
    id: 'pineapple',
    category: 'fruit',
    name: 'Nanas Madu Subang',
    shortName: 'Nanas Madu',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 69000,
    itemsPerBox: 6,
    basePrice: 12000,
    minPrice: 10000,
    maxPrice: 13000,
    primaryColor: '#d97706',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  avocado: {
    id: 'avocado',
    category: 'fruit',
    name: 'Alpukat Mentega',
    shortName: 'Alpukat',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 99000,
    itemsPerBox: 6,
    basePrice: 17500,
    minPrice: 14500,
    maxPrice: 18500,
    primaryColor: '#3f6212',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  papaya: {
    id: 'papaya',
    category: 'fruit',
    name: 'Pepaya California',
    shortName: 'Pepaya',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 57000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 8000,
    maxPrice: 11000,
    primaryColor: '#ea580c',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  melon: {
    id: 'melon',
    category: 'fruit',
    name: 'Melon Madu Hijau',
    shortName: 'Melon Madu',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 102000,
    itemsPerBox: 6,
    basePrice: 18000,
    minPrice: 15000,
    maxPrice: 19000,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  dragonfruit: {
    id: 'dragonfruit',
    category: 'fruit',
    name: 'Buah Naga Merah',
    shortName: 'Buah Naga',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 84000,
    itemsPerBox: 6,
    basePrice: 14500,
    minPrice: 12000,
    maxPrice: 16000,
    primaryColor: '#be185d',
    accentColor: '#fce7f3',
    labelBg: '#fdf2f8',
  },
  kiwi: {
    id: 'kiwi',
    category: 'fruit',
    name: 'Kiwi Hijau Segar',
    shortName: 'Kiwi Hijau',
    unitLabel: '500g',
    wholesaleBoxPrice: 114000,
    itemsPerBox: 6,
    basePrice: 20000,
    minPrice: 16500,
    maxPrice: 21500,
    primaryColor: '#854d0e',
    accentColor: '#fef3c7',
    labelBg: '#fefce8',
  },
  pear: {
    id: 'pear',
    category: 'fruit',
    name: 'Pir Madu Segar',
    shortName: 'Pir Madu',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 90000,
    itemsPerBox: 6,
    basePrice: 15500,
    minPrice: 13000,
    maxPrice: 17000,
    primaryColor: '#84cc16',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  durian: {
    id: 'durian',
    category: 'fruit',
    name: 'Durian Monthong',
    shortName: 'Durian',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 138000,
    itemsPerBox: 6,
    basePrice: 24500,
    minPrice: 20500,
    maxPrice: 26000,
    primaryColor: '#a16207',
    accentColor: '#fef08a',
    labelBg: '#fefce8',
  },
  mangosteen: {
    id: 'mangosteen',
    category: 'fruit',
    name: 'Manggis Segar',
    shortName: 'Manggis',
    unitLabel: '500g',
    wholesaleBoxPrice: 93000,
    itemsPerBox: 6,
    basePrice: 16500,
    minPrice: 13500,
    maxPrice: 17500,
    primaryColor: '#581c87',
    accentColor: '#f3e8ff',
    labelBg: '#faf5ff',
  },
  rambutan: {
    id: 'rambutan',
    category: 'fruit',
    name: 'Rambutan Binjai',
    shortName: 'Rambutan',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 66000,
    itemsPerBox: 6,
    basePrice: 11500,
    minPrice: 9500,
    maxPrice: 12500,
    primaryColor: '#dc2626',
    accentColor: '#fee2e2',
    labelBg: '#fef2f2',
  },
  salak: {
    id: 'salak',
    category: 'fruit',
    name: 'Salak Pondoh',
    shortName: 'Salak Pondoh',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 57000,
    itemsPerBox: 6,
    basePrice: 10000,
    minPrice: 8000,
    maxPrice: 11000,
    primaryColor: '#78350f',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  guava: {
    id: 'guava',
    category: 'fruit',
    name: 'Jambu Kristal',
    shortName: 'Jambu Kristal',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 63000,
    itemsPerBox: 6,
    basePrice: 11000,
    minPrice: 9000,
    maxPrice: 12000,
    primaryColor: '#22c55e',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  lemon: {
    id: 'lemon',
    category: 'fruit',
    name: 'Lemon Kuning Impor',
    shortName: 'Lemon',
    unitLabel: '500g',
    wholesaleBoxPrice: 81000,
    itemsPerBox: 6,
    basePrice: 14000,
    minPrice: 11500,
    maxPrice: 15500,
    primaryColor: '#eab308',
    accentColor: '#fef9c3',
    labelBg: '#fefce8',
  },
  blueberry: {
    id: 'blueberry',
    category: 'fruit',
    name: 'Blueberry Segar',
    shortName: 'Blueberry',
    unitLabel: '125g',
    wholesaleBoxPrice: 120000,
    itemsPerBox: 6,
    basePrice: 21000,
    minPrice: 17500,
    maxPrice: 22500,
    primaryColor: '#1d4ed8',
    accentColor: '#dbeafe',
    labelBg: '#eff6ff',
  },
  cherry: {
    id: 'cherry',
    category: 'fruit',
    name: 'Ceri Merah Manis',
    shortName: 'Ceri Merah',
    unitLabel: '250g',
    wholesaleBoxPrice: 126000,
    itemsPerBox: 6,
    basePrice: 22000,
    minPrice: 18500,
    maxPrice: 23500,
    primaryColor: '#be123c',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  pomegranate: {
    id: 'pomegranate',
    category: 'fruit',
    name: 'Delima Merah',
    shortName: 'Delima',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 102000,
    itemsPerBox: 6,
    basePrice: 18000,
    minPrice: 15000,
    maxPrice: 19500,
    primaryColor: '#9f1239',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  starfruit: {
    id: 'starfruit',
    category: 'fruit',
    name: 'Belimbing Madu',
    shortName: 'Belimbing',
    unitLabel: '1 kg',
    wholesaleBoxPrice: 60000,
    itemsPerBox: 6,
    basePrice: 10500,
    minPrice: 8500,
    maxPrice: 11500,
    primaryColor: '#ca8a04',
    accentColor: '#fef08a',
    labelBg: '#fefce8',
  },
  coconut: {
    id: 'coconut',
    category: 'fruit',
    name: 'Kelapa Muda Segar',
    shortName: 'Kelapa Muda',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 51000,
    itemsPerBox: 6,
    basePrice: 9000,
    minPrice: 7500,
    maxPrice: 10000,
    primaryColor: '#15803d',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  lychee: {
    id: 'lychee',
    category: 'fruit',
    name: 'Leci Manis Segar',
    shortName: 'Leci Manis',
    unitLabel: '500g',
    wholesaleBoxPrice: 96000,
    itemsPerBox: 6,
    basePrice: 17000,
    minPrice: 14000,
    maxPrice: 18500,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  soursop: {
    id: 'soursop',
    category: 'fruit',
    name: 'Sirsak Segar',
    shortName: 'Sirsak',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 75000,
    itemsPerBox: 6,
    basePrice: 13000,
    minPrice: 11000,
    maxPrice: 14500,
    primaryColor: '#15803d',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  longan: {
    id: 'longan',
    category: 'fruit',
    name: 'Kelengkeng Manis',
    shortName: 'Kelengkeng',
    unitLabel: '500g',
    wholesaleBoxPrice: 87000,
    itemsPerBox: 6,
    basePrice: 15000,
    minPrice: 12500,
    maxPrice: 16500,
    primaryColor: '#b45309',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  passionfruit: {
    id: 'passionfruit',
    category: 'fruit',
    name: 'Markisa Ungu',
    shortName: 'Markisa Ungu',
    unitLabel: '500g',
    wholesaleBoxPrice: 78000,
    itemsPerBox: 6,
    basePrice: 13500,
    minPrice: 11500,
    maxPrice: 15000,
    primaryColor: '#6d28d9',
    accentColor: '#ede9fe',
    labelBg: '#f5f3ff',
  },
  jackfruit: {
    id: 'jackfruit',
    category: 'fruit',
    name: 'Nangka Madu Segar',
    shortName: 'Nangka Madu',
    unitLabel: '1 buah',
    wholesaleBoxPrice: 105000,
    itemsPerBox: 6,
    basePrice: 18500,
    minPrice: 15500,
    maxPrice: 20000,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  olive_oil: {
    id: 'olive_oil',
    category: 'general',
    name: 'Minyak Zaitun 250ml',
    shortName: 'Minyak Zaitun',
    unitLabel: '250ml',
    wholesaleBoxPrice: 198000,
    itemsPerBox: 6,
    basePrice: 36000,
    minPrice: 28000,
    maxPrice: 48500,
    primaryColor: '#65a30d',
    accentColor: '#ecfccb',
    labelBg: '#f7fee7',
  },
  maple_syrup: {
    id: 'maple_syrup',
    category: 'general',
    name: 'Sirup Maple 250ml',
    shortName: 'Sirup Maple',
    unitLabel: '250ml',
    wholesaleBoxPrice: 180000,
    itemsPerBox: 6,
    basePrice: 33000,
    minPrice: 25500,
    maxPrice: 44500,
    primaryColor: '#b45309',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  cornflakes: {
    id: 'cornflakes',
    category: 'general',
    name: 'Cornflakes Madu 300g',
    shortName: 'Cornflakes',
    unitLabel: '300g',
    wholesaleBoxPrice: 114000,
    itemsPerBox: 6,
    basePrice: 21000,
    minPrice: 16000,
    maxPrice: 28500,
    primaryColor: '#f59e0b',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  strawberry_jam: {
    id: 'strawberry_jam',
    category: 'general',
    name: 'Selai Stroberi 250g',
    shortName: 'Selai Stroberi',
    unitLabel: '250g',
    wholesaleBoxPrice: 126000,
    itemsPerBox: 6,
    basePrice: 23000,
    minPrice: 18000,
    maxPrice: 31000,
    primaryColor: '#e11d48',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  matcha_powder: {
    id: 'matcha_powder',
    category: 'general',
    name: 'Bubuk Matcha 150g',
    shortName: 'Bubuk Matcha',
    unitLabel: '150g',
    wholesaleBoxPrice: 144000,
    itemsPerBox: 6,
    basePrice: 26500,
    minPrice: 20500,
    maxPrice: 35500,
    primaryColor: '#15803d',
    accentColor: '#dcfce7',
    labelBg: '#f0fdf4',
  },
  bbq_sauce: {
    id: 'bbq_sauce',
    category: 'general',
    name: 'Saus Barbeku 300ml',
    shortName: 'Saus BBQ',
    unitLabel: '300ml',
    wholesaleBoxPrice: 90000,
    itemsPerBox: 6,
    basePrice: 16500,
    minPrice: 12500,
    maxPrice: 22500,
    primaryColor: '#7c2d12',
    accentColor: '#ffedd5',
    labelBg: '#fff7ed',
  },
  pancake_mix: {
    id: 'pancake_mix',
    category: 'general',
    name: 'Tepung Panekuk 400g',
    shortName: 'Tepung Panekuk',
    unitLabel: '400g',
    wholesaleBoxPrice: 96000,
    itemsPerBox: 6,
    basePrice: 17500,
    minPrice: 13500,
    maxPrice: 23500,
    primaryColor: '#d97706',
    accentColor: '#fef3c7',
    labelBg: '#fffbeb',
  },
  cold_brew: {
    id: 'cold_brew',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Kopi Cold Brew',
    shortName: 'Cold Brew',
    unitLabel: '250ml',
    wholesaleBoxPrice: 75000,
    itemsPerBox: 6,
    basePrice: 13500,
    minPrice: 11000,
    maxPrice: 15000,
    primaryColor: '#451a03',
    accentColor: '#fde68a',
    labelBg: '#fefce8',
  },
  peach_tea: {
    id: 'peach_tea',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Teh Persik Dingin',
    shortName: 'Teh Persik',
    unitLabel: '350ml',
    wholesaleBoxPrice: 54000,
    itemsPerBox: 6,
    basePrice: 9500,
    minPrice: 8000,
    maxPrice: 11000,
    primaryColor: '#fb7185',
    accentColor: '#ffe4e6',
    labelBg: '#fff1f2',
  },
  kombucha: {
    id: 'kombucha',
    category: 'fridge',
    fridgeDrink: true,
    name: 'Kombucha Berry',
    shortName: 'Kombucha',
    unitLabel: '330ml',
    wholesaleBoxPrice: 84000,
    itemsPerBox: 6,
    basePrice: 15000,
    minPrice: 12500,
    maxPrice: 17000,
    primaryColor: '#be185d',
    accentColor: '#fce7f3',
    labelBg: '#fdf2f8',
  },
};

export const PRODUCT_LIST: ProductDef[] = Object.values(PRODUCTS);
export const GENERAL_PRODUCT_LIST: ProductDef[] = PRODUCT_LIST.filter(
  (p) => p.category === 'general'
);
export const FRUIT_PRODUCT_LIST: ProductDef[] = PRODUCT_LIST.filter(
  (p) => p.category === 'fruit'
);
export const FRIDGE_PRODUCT_LIST: ProductDef[] = PRODUCT_LIST.filter(
  (p) => p.category === 'fridge'
);

export function createInitialPrices(): Record<ProductId, number> {
  const result = {} as Record<ProductId, number>;
  for (let i = 0; i < PRODUCT_LIST.length; i++) {
    const p = PRODUCT_LIST[i];
    result[p.id] = p.basePrice;
  }
  return result;
}

export function createInitialWholesalePrices(): Record<ProductId, number> {
  const result = {} as Record<ProductId, number>;
  for (let i = 0; i < PRODUCT_LIST.length; i++) {
    const p = PRODUCT_LIST[i];
    result[p.id] = p.wholesaleBoxPrice;
  }
  return result;
}

export function createEmptyProductCounts(): Record<ProductId, number> {
  const result = {} as Record<ProductId, number>;
  for (let i = 0; i < PRODUCT_LIST.length; i++) {
    result[PRODUCT_LIST[i].id] = 0;
  }
  return result;
}

export type ShelfCategory = 'general' | 'fruit' | 'fridge';
export type ShelfTier = 1 | 2 | 3;

export function canPlaceProductInShelfCategory(
  productId: ProductId,
  category: ShelfCategory
): boolean {
  const def = PRODUCTS[productId];
  if (!def) return false;
  return def.category === category;
}

export interface ShelfCatalogDef {
  category: ShelfCategory;
  tier: ShelfTier;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  slotCount: number;
  itemsPerSlot: number;
  totalCapacity: number;
  buyPrice: number;
  accentHex: string;
}

export const SHELF_CATALOG: Record<ShelfTier, ShelfCatalogDef> = {
  1: {
    category: 'general',
    tier: 1,
    name: 'Rak Gondola Standar',
    shortName: 'Rak Standar',
    badge: '6 SLOT',
    description: '2 tingkat display aktif · 6 barang per slot',
    slotCount: 6,
    itemsPerSlot: 6,
    totalCapacity: 36,
    buyPrice: 180000,
    accentHex: '#15803d',
  },
  2: {
    category: 'general',
    tier: 2,
    name: 'Rak Minimarket Pro',
    shortName: 'Rak Pro',
    badge: '9 SLOT',
    description: '3 tingkat display penuh · 6 barang per slot',
    slotCount: 9,
    itemsPerSlot: 6,
    totalCapacity: 54,
    buyPrice: 320000,
    accentHex: '#0f766e',
  },
  3: {
    category: 'general',
    tier: 3,
    name: 'Rak Supermarket Jumbo',
    shortName: 'Rak Jumbo',
    badge: '12 SLOT',
    description: '4 tingkat LED premium · 6 barang per slot',
    slotCount: 12,
    itemsPerSlot: 6,
    totalCapacity: 72,
    buyPrice: 480000,
    accentHex: '#b45309',
  },
};

export const FRUIT_SHELF_CATALOG: Record<ShelfTier, ShelfCatalogDef> = {
  1: {
    category: 'fruit',
    tier: 1,
    name: 'Rak Buah Kayu Standar',
    shortName: 'Buah Standar',
    badge: '3 SLOT',
    description: '3 peti kayu segar · 6 buah per slot',
    slotCount: 3,
    itemsPerSlot: 6,
    totalCapacity: 18,
    buyPrice: 150000,
    accentHex: '#15803d',
  },
  2: {
    category: 'fruit',
    tier: 2,
    name: 'Rak Buah Segar Pro',
    shortName: 'Buah Pro',
    badge: '4 SLOT',
    description: '4 peti kayu kanopi teal · 6 buah per slot',
    slotCount: 4,
    itemsPerSlot: 6,
    totalCapacity: 24,
    buyPrice: 240000,
    accentHex: '#0f766e',
  },
  3: {
    category: 'fruit',
    tier: 3,
    name: 'Rak Buah Pasar Jumbo',
    shortName: 'Buah Jumbo',
    badge: '5 SLOT',
    description: '5 peti kayu LED premium · 6 buah per slot',
    slotCount: 5,
    itemsPerSlot: 6,
    totalCapacity: 30,
    buyPrice: 340000,
    accentHex: '#b45309',
  },
};

export const FRIDGE_CATALOG: Record<ShelfTier, ShelfCatalogDef> = {
  1: {
    category: 'fridge',
    tier: 1,
    name: 'Kulkas Kaca Standar',
    shortName: 'Kulkas Standar',
    badge: '3 SLOT',
    description: '1 pintu kaca · 3 rak vertikal × 6 minuman',
    slotCount: 3,
    itemsPerSlot: 6,
    totalCapacity: 18,
    buyPrice: 220000,
    accentHex: '#0284c7',
  },
  2: {
    category: 'fridge',
    tier: 2,
    name: 'Kulkas 2 Pintu Pro',
    shortName: 'Kulkas Pro',
    badge: '4 SLOT',
    description: '2 pintu kaca simetris · 2 rak × 2 kolom × 6 minuman',
    slotCount: 4,
    itemsPerSlot: 6,
    totalCapacity: 24,
    buyPrice: 340000,
    accentHex: '#0f766e',
  },
  3: {
    category: 'fridge',
    tier: 3,
    name: 'Kulkas 2 Pintu Jumbo',
    shortName: 'Kulkas Jumbo',
    badge: '6 SLOT',
    description: '2 pintu kaca LED premium · 3 rak × 2 kolom × 6 minuman',
    slotCount: 6,
    itemsPerSlot: 6,
    totalCapacity: 36,
    buyPrice: 490000,
    accentHex: '#b45309',
  },
};

export const SHELF_TIERS: ShelfCatalogDef[] = [
  SHELF_CATALOG[1],
  SHELF_CATALOG[2],
  SHELF_CATALOG[3],
];

export const FRUIT_SHELF_TIERS: ShelfCatalogDef[] = [
  FRUIT_SHELF_CATALOG[1],
  FRUIT_SHELF_CATALOG[2],
  FRUIT_SHELF_CATALOG[3],
];

export const FRIDGE_TIERS: ShelfCatalogDef[] = [
  FRIDGE_CATALOG[1],
  FRIDGE_CATALOG[2],
  FRIDGE_CATALOG[3],
];

export function getShelfCatalog(category: ShelfCategory): Record<ShelfTier, ShelfCatalogDef> {
  if (category === 'fruit') return FRUIT_SHELF_CATALOG;
  if (category === 'fridge') return FRIDGE_CATALOG;
  return SHELF_CATALOG;
}

export function getShelfTiers(category: ShelfCategory): ShelfCatalogDef[] {
  if (category === 'fruit') return FRUIT_SHELF_TIERS;
  if (category === 'fridge') return FRIDGE_TIERS;
  return SHELF_TIERS;
}

export function getShelfUpgradePrice(
  currentTier: ShelfTier,
  targetTier: ShelfTier,
  category: ShelfCategory = 'general'
): number {
  if (targetTier <= currentTier) return 0;
  const catalog = getShelfCatalog(category);
  return catalog[targetTier].buyPrice - catalog[currentTier].buyPrice + 20000;
}

// ==================== STORE LEVEL & PRODUCT LICENSES ====================

export type LicenseId =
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

export interface ProductLicenseDef {
  id: LicenseId;
  name: string;
  badge: string;
  category: ShelfCategory | 'mixed';
  requiredLevel: number;
  price: number;
  description: string;
  productIds: ProductId[];
}

export const PRODUCT_LICENSES: ProductLicenseDef[] = [
  {
    id: 'starter',
    name: 'Paket Awal Minimarket',
    badge: 'GRATIS',
    category: 'mixed',
    requiredLevel: 1,
    price: 0,
    description: '18 produk kebutuhan pokok, buah populer, dan minuman dasar untuk membuka toko.',
    productIds: [
      'bread', 'coffee', 'cereal', 'chips', 'biscuit', 'noodle_pack', 'rice', 'cooking_oil',
      'apple', 'orange', 'banana', 'papaya', 'watermelon',
      'milk', 'juice', 'tea_bottle', 'soda', 'mineral_water',
    ],
  },
  {
    id: 'lic_kitchen',
    name: 'Lisensi Dapur & Sembako',
    badge: 'LEVEL 2',
    category: 'general',
    requiredLevel: 2,
    price: 150000,
    description: 'Buka 10 bahan masak & sarapan: gula, tepung, kecap, saus, sarden, pasta, oats, dan granola.',
    productIds: [
      'sugar', 'flour', 'soy_sauce', 'chili_sauce', 'sardines',
      'tuna_can', 'pasta', 'mayonnaise', 'oats', 'granola',
    ],
  },
  {
    id: 'lic_drinks_fresh',
    name: 'Lisensi Teh & Jus Segar',
    badge: 'LEVEL 2',
    category: 'fridge',
    requiredLevel: 2,
    price: 170000,
    description: 'Buka 11 minuman dingin populer seperti teh leci, lemon tea, isotonik, dan jus mangga/apel.',
    productIds: [
      'coffee_milk', 'soy_milk', 'coconut_water', 'lychee_tea', 'lemon_tea',
      'green_tea_honey', 'oolong_tea', 'isotonic_drink', 'mango_juice', 'apple_juice', 'guava_juice',
    ],
  },
  {
    id: 'lic_fruit_local',
    name: 'Lisensi Buah Tropis Lokal',
    badge: 'LEVEL 3',
    category: 'fruit',
    requiredLevel: 3,
    price: 190000,
    description: 'Buka 10 buah segar pilihan: mangga, alpukat, melon, buah naga, nanas, dan kelapa muda.',
    productIds: [
      'pineapple', 'mango', 'avocado', 'melon', 'dragonfruit',
      'guava', 'coconut', 'salak', 'rambutan', 'starfruit',
    ],
  },
  {
    id: 'lic_snacks',
    name: 'Lisensi Camilan & Kue',
    badge: 'LEVEL 3',
    category: 'general',
    requiredLevel: 3,
    price: 220000,
    description: 'Buka 12 makanan ringan favorit pelanggan: cokelat, wafer, mi gelas, popcorn, donat, dan nori.',
    productIds: [
      'chocolate', 'wafer', 'crackers', 'noodle_cup', 'nuts', 'popcorn',
      'candy', 'cassava_chips', 'pudding', 'marshmallow', 'seaweed', 'donut_pack',
    ],
  },
  {
    id: 'lic_pantry_dairy',
    name: 'Lisensi Susu, Selai & Beku',
    badge: 'LEVEL 4',
    category: 'general',
    requiredLevel: 4,
    price: 280000,
    description: 'Buka 8 produk bernilai tinggi: keju blok, yogurt, mentega, es krim, madu murni, dan selai.',
    productIds: [
      'cheese', 'yogurt', 'butter', 'condensed_milk',
      'chocolate_spread', 'ice_cream', 'honey', 'peanut_butter',
    ],
  },
  {
    id: 'lic_drinks_cafe',
    name: 'Lisensi Minuman Kafe & Susu',
    badge: 'LEVEL 4',
    category: 'fridge',
    requiredLevel: 4,
    price: 300000,
    description: 'Buka 11 minuman kekinian: Matcha Latte, Thai Tea, Taro, Americano, Susu Almond & Oat.',
    productIds: [
      'matcha_latte', 'thai_tea', 'taro_milk', 'chocolate_milk', 'strawberry_milk',
      'melon_milk', 'banana_milk', 'iced_americano', 'vanilla_latte', 'almond_milk', 'oat_milk',
    ],
  },
  {
    id: 'lic_drinks_premium',
    name: 'Lisensi Soda & Smoothie Spesial',
    badge: 'LEVEL 5',
    category: 'fridge',
    requiredLevel: 5,
    price: 340000,
    description: 'Buka 10 minuman premium: Berry Smoothie, Jus Kiwi, Cranberry, Yogurt Berry, dan Soda Varian.',
    productIds: [
      'yogurt_drink', 'sparkling_peach', 'cola_zero', 'ginger_ale', 'kiwi_juice',
      'berry_smoothie', 'orange_soda', 'grape_soda', 'cranberry_juice', 'sparkling_water',
    ],
  },
  {
    id: 'lic_fruit_premium',
    name: 'Lisensi Buah Impor & Eksotis',
    badge: 'LEVEL 5',
    category: 'fruit',
    requiredLevel: 5,
    price: 380000,
    description: 'Buka 15 buah bermargin tinggi: Durian, Anggur, Stroberi, Kiwi, Blueberry, Ceri, dan Delima.',
    productIds: [
      'grape', 'strawberry', 'kiwi', 'pear', 'durian', 'mangosteen', 'lemon',
      'blueberry', 'cherry', 'pomegranate', 'lychee', 'soursop', 'longan', 'passionfruit', 'jackfruit',
    ],
  },
  {
    id: 'lic_gourmet_pantry',
    name: 'Lisensi Dapur Gourmet & Minuman',
    badge: 'LEVEL 6',
    category: 'mixed',
    requiredLevel: 6,
    price: 420000,
    description: 'Buka 10 produk premium: Minyak Zaitun, Sirup Maple, Bubuk Matcha, Saus BBQ, Cold Brew & Kombucha.',
    productIds: [
      'olive_oil', 'maple_syrup', 'cornflakes', 'strawberry_jam', 'matcha_powder',
      'bbq_sauce', 'pancake_mix', 'cold_brew', 'peach_tea', 'kombucha',
    ],
  },
];

export const LICENSE_BY_ID: Record<LicenseId, ProductLicenseDef> = PRODUCT_LICENSES.reduce(
  (acc, lic) => {
    acc[lic.id] = lic;
    return acc;
  },
  {} as Record<LicenseId, ProductLicenseDef>
);

export const PRODUCT_TO_LICENSE: Record<ProductId, LicenseId> = (() => {
  const map = {} as Record<ProductId, LicenseId>;
  PRODUCT_LICENSES.forEach((lic) => {
    lic.productIds.forEach((pid) => {
      map[pid] = lic.id;
    });
  });
  return map;
})();

export function isProductUnlocked(productId: ProductId, unlockedLicenses: LicenseId[]): boolean {
  const licId = PRODUCT_TO_LICENSE[productId];
  if (!licId || licId === 'starter') return true;
  return unlockedLicenses.includes(licId);
}

const LEVEL_XP_THRESHOLDS = [0, 120, 320, 620, 1050, 1600, 2250, 3000, 3850, 4800];

export function getXpThresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  const idx = level - 1;
  if (idx < LEVEL_XP_THRESHOLDS.length) {
    return LEVEL_XP_THRESHOLDS[idx];
  }
  const extraLevels = idx - (LEVEL_XP_THRESHOLDS.length - 1);
  return LEVEL_XP_THRESHOLDS[LEVEL_XP_THRESHOLDS.length - 1] + extraLevels * 1000;
}

export function getStoreLevelProgress(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressRatio: number;
} {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (safeXp >= getXpThresholdForLevel(level + 1)) {
    level += 1;
  }
  const base = getXpThresholdForLevel(level);
  const next = getXpThresholdForLevel(level + 1);
  const span = Math.max(1, next - base);
  return {
    level,
    currentLevelXp: safeXp - base,
    nextLevelXp: span,
    progressRatio: Math.min(1, Math.max(0, (safeXp - base) / span)),
  };
}

// ==================== WAREHOUSE STAFF (RESTOCKER ONLY) ====================

export type WarehouseStaffId = 'budi' | 'sari' | 'riko';

export interface WarehouseStaffDef {
  id: WarehouseStaffId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  requiredLevel: number;
  hireCost: number;
  dailyWage: number;
  walkSpeed: number;
  placeInterval: number;
  vestColor: string;
}

export const WAREHOUSE_STAFF_CATALOG: WarehouseStaffDef[] = [
  {
    id: 'budi',
    name: 'Budi · Staf Gudang Junior',
    shortName: 'Budi',
    badge: 'JUNIOR',
    description: 'Mengambil kotak dari gudang dan menata stok ke rak umum, rak buah, maupun kulkas secara otomatis.',
    requiredLevel: 1,
    hireCost: 180000,
    dailyWage: 65000,
    walkSpeed: 2.35,
    placeInterval: 0.72,
    vestColor: '#ea580c',
  },
  {
    id: 'sari',
    name: 'Sari · Staf Gudang Senior',
    shortName: 'Sari',
    badge: 'SENIOR',
    description: 'Berjalan lebih cepat dan menata stok rak lebih cekatan saat toko mulai ramai.',
    requiredLevel: 3,
    hireCost: 320000,
    dailyWage: 95000,
    walkSpeed: 2.9,
    placeInterval: 0.48,
    vestColor: '#0284c7',
  },
  {
    id: 'riko',
    name: 'Riko · Kepala Gudang Pro',
    shortName: 'Riko',
    badge: 'PRO',
    description: 'Staf gudang super gesit untuk menjaga seluruh rak dan kulkas tetap penuh di toko besar.',
    requiredLevel: 5,
    hireCost: 480000,
    dailyWage: 130000,
    walkSpeed: 3.45,
    placeInterval: 0.34,
    vestColor: '#7c3aed',
  },
];

export const WAREHOUSE_STAFF_BY_ID: Record<WarehouseStaffId, WarehouseStaffDef> =
  WAREHOUSE_STAFF_CATALOG.reduce(
    (acc, s) => {
      acc[s.id] = s;
      return acc;
    },
    {} as Record<WarehouseStaffId, WarehouseStaffDef>
  );

export interface HiredStaffState {
  id: WarehouseStaffId;
  active: boolean;
}

export type StaffWorkPhase =
  | 'idle'
  | 'to_crate'
  | 'to_shelf'
  | 'stocking'
  | 'returning_crate';

export interface WarehouseStaffHudItem {
  id: WarehouseStaffId;
  name: string;
  shortName: string;
  badge: string;
  dailyWage: number;
  hired: boolean;
  active: boolean;
  phase: StaffWorkPhase;
  statusText: string;
  heldProductId: ProductId | null;
  heldCount: number;
}

export interface CoopStaffSnapshot {
  id: WarehouseStaffId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  phase: StaffWorkPhase;
  statusText: string;
  heldBox: HeldBoxState | null;
}

export type CleaningToolType = 'mop' | 'broom';
export type DirtSpotKind = 'spill' | 'trash';

export const DIRT_VISITOR_THRESHOLD = 30;
export const DIRT_SPAWN_INTERVAL_VISITORS = 5;
export const MAX_ACTIVE_DIRT_SPOTS = 10;

export interface DirtSpotSnapshot {
  id: string;
  kind: DirtSpotKind;
  x: number;
  z: number;
  rotY: number;
  scale: number;
}

export type CleaningStaffId = 'tono' | 'lina' | 'bagus';

export interface CleaningStaffDef {
  id: CleaningStaffId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  requiredLevel: number;
  hireCost: number;
  dailyWage: number;
  walkSpeed: number;
  cleanDuration: number;
  vestColor: string;
}

export const CLEANING_STAFF_CATALOG: CleaningStaffDef[] = [
  {
    id: 'tono',
    name: 'Tono · Staf Kebersihan Junior',
    shortName: 'Tono',
    badge: 'JUNIOR',
    description:
      'Berjaga membawa pel dan sapu untuk membersihkan tumpahan maupun sampah lantai secara otomatis.',
    requiredLevel: 1,
    hireCost: 180000,
    dailyWage: 65000,
    walkSpeed: 2.35,
    cleanDuration: 0.9,
    vestColor: '#0d9488',
  },
  {
    id: 'lina',
    name: 'Lina · Staf Kebersihan Senior',
    shortName: 'Lina',
    badge: 'SENIOR',
    description:
      'Berjalan lebih cepat dan mengepel serta menyapu noda membandel jauh lebih cekatan.',
    requiredLevel: 3,
    hireCost: 320000,
    dailyWage: 95000,
    walkSpeed: 2.9,
    cleanDuration: 0.6,
    vestColor: '#059669',
  },
  {
    id: 'bagus',
    name: 'Bagus · Kepala Kebersihan Pro',
    shortName: 'Bagus',
    badge: 'PRO',
    description:
      'Staf kebersihan paling gesit untuk menjaga seluruh lantai supermarket tetap kinclong sepanjang hari.',
    requiredLevel: 5,
    hireCost: 480000,
    dailyWage: 130000,
    walkSpeed: 3.45,
    cleanDuration: 0.4,
    vestColor: '#0891b2',
  },
];

export const CLEANING_STAFF_BY_ID: Record<CleaningStaffId, CleaningStaffDef> =
  CLEANING_STAFF_CATALOG.reduce(
    (acc, s) => {
      acc[s.id] = s;
      return acc;
    },
    {} as Record<CleaningStaffId, CleaningStaffDef>
  );

export interface HiredCleaningStaffState {
  id: CleaningStaffId;
  active: boolean;
}

export type CleaningStaffWorkPhase = 'idle' | 'to_dirt' | 'cleaning';

export interface CleaningStaffHudItem {
  id: CleaningStaffId;
  name: string;
  shortName: string;
  badge: string;
  dailyWage: number;
  hired: boolean;
  active: boolean;
  phase: CleaningStaffWorkPhase;
  statusText: string;
  heldTool: CleaningToolType | null;
}

export interface CoopCleaningStaffSnapshot {
  id: CleaningStaffId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  phase: CleaningStaffWorkPhase;
  statusText: string;
  heldTool: CleaningToolType | null;
}

// ==================== SECOND CHECKOUT & CASHIER STAFF ====================

export const SECOND_CHECKOUT_PRICE = 280000;

export type CashierStaffId = 'dina' | 'fajar' | 'nadia';

export interface CashierStaffDef {
  id: CashierStaffId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  requiredLevel: number;
  hireCost: number;
  dailyWage: number;
  walkSpeed: number;
  scanInterval: number;
  paymentDuration: number;
  vestColor: string;
}

export const CASHIER_STAFF_CATALOG: CashierStaffDef[] = [
  {
    id: 'dina',
    name: 'Dina · Kasir Junior',
    shortName: 'Dina',
    badge: 'JUNIOR',
    description:
      'Menjaga meja kasir, memindai belanjaan pelanggan, dan memproses pembayaran tunai, kartu, maupun QRIS secara otomatis.',
    requiredLevel: 1,
    hireCost: 200000,
    dailyWage: 75000,
    walkSpeed: 2.4,
    scanInterval: 0.72,
    paymentDuration: 1.1,
    vestColor: '#0f766e',
  },
  {
    id: 'fajar',
    name: 'Fajar · Kasir Senior',
    shortName: 'Fajar',
    badge: 'SENIOR',
    description:
      'Memindai produk dan menghitung kembalian lebih cepat sehingga antrean kasir tidak cepat menumpuk.',
    requiredLevel: 3,
    hireCost: 350000,
    dailyWage: 110000,
    walkSpeed: 2.9,
    scanInterval: 0.45,
    paymentDuration: 0.75,
    vestColor: '#0369a1',
  },
  {
    id: 'nadia',
    name: 'Nadia · Kepala Kasir Pro',
    shortName: 'Nadia',
    badge: 'PRO',
    description:
      'Kasir super cekatan berkecepatan tinggi; ideal untuk mengelola Meja Kasir 1 & 2 saat jam sibuk.',
    requiredLevel: 5,
    hireCost: 520000,
    dailyWage: 150000,
    walkSpeed: 3.45,
    scanInterval: 0.28,
    paymentDuration: 0.5,
    vestColor: '#6d28d9',
  },
];

export const CASHIER_STAFF_BY_ID: Record<CashierStaffId, CashierStaffDef> =
  CASHIER_STAFF_CATALOG.reduce(
    (acc, s) => {
      acc[s.id] = s;
      return acc;
    },
    {} as Record<CashierStaffId, CashierStaffDef>
  );

export interface HiredCashierStaffState {
  id: CashierStaffId;
  active: boolean;
}

export type CashierStaffWorkPhase =
  | 'idle'
  | 'walking_to_counter'
  | 'scanning'
  | 'processing_payment';

export interface CashierStaffHudItem {
  id: CashierStaffId;
  name: string;
  shortName: string;
  badge: string;
  dailyWage: number;
  hired: boolean;
  active: boolean;
  phase: CashierStaffWorkPhase;
  statusText: string;
  assignedCounterIndex: 0 | 1 | null;
}

export interface CoopCashierStaffSnapshot {
  id: CashierStaffId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  phase: CashierStaffWorkPhase;
  statusText: string;
  assignedCounterIndex: 0 | 1;
}

export type StoreExpansionLevel = 0 | 1 | 2 | 3;

export interface StoreExpansionDef {
  level: StoreExpansionLevel;
  name: string;
  badge: string;
  areaSqm: number;
  depthMeters: number;
  extraDepthMeters: number;
  upgradePrice: number;
  extraDailyRent: number;
  customerBonus: number;
  unlockedBaysLabel: string;
  description: string;
}

export const STORE_EXPANSIONS: Record<StoreExpansionLevel, StoreExpansionDef> = {
  0: {
    level: 0,
    name: 'Toko Awal',
    badge: 'Dasar',
    areaSqm: 195,
    depthMeters: 13,
    extraDepthMeters: 0,
    upgradePrice: 0,
    extraDailyRent: 0,
    customerBonus: 0,
    unlockedBaysLabel: '6 Rak Umum · 3 Rak Buah · 3 Kulkas',
    description: 'Ukuran toko awal 15m × 13m yang nyaman untuk memulai usaha.',
  },
  1: {
    level: 1,
    name: 'Ekspansi Tahap 1 (+¼ Ruangan)',
    badge: '+25% Luas',
    areaSqm: 243.75,
    depthMeters: 16.25,
    extraDepthMeters: 3.25,
    upgradePrice: 750000,
    extraDailyRent: 20000,
    customerBonus: 1,
    unlockedBaysLabel: '+2 Rak Umum · +1 Kulkas Minuman',
    description: 'Memperluas bagian belakang toko sebesar 1/4 ruangan (+48,75 m²) dan kapasitas +1 pelanggan.',
  },
  2: {
    level: 2,
    name: 'Ekspansi Tahap 2 (+½ Ruangan)',
    badge: '+50% Luas',
    areaSqm: 292.5,
    depthMeters: 19.5,
    extraDepthMeters: 6.5,
    upgradePrice: 1450000,
    extraDailyRent: 40000,
    customerBonus: 2,
    unlockedBaysLabel: '+1 Rak Umum · +1 Rak Buah · +1 Kulkas',
    description: 'Menambah 1/4 ruangan lagi (total 292,5 m²), area buah tropis tambahan, dan +2 kapasitas pelanggan.',
  },
  3: {
    level: 3,
    name: 'Ekspansi Tahap 3 (+¾ Ruangan)',
    badge: 'Maksimal',
    areaSqm: 341.25,
    depthMeters: 22.75,
    extraDepthMeters: 9.75,
    upgradePrice: 2400000,
    extraDailyRent: 65000,
    customerBonus: 3,
    unlockedBaysLabel: '+1 Rak Premium · +1 Rak Buah · +1 Kulkas',
    description: 'Ekspansi penuh 3x (total 341,25 m²) untuk supermarket besar dengan +3 kapasitas pelanggan.',
  },
};

export const STORE_EXPANSION_LIST: StoreExpansionDef[] = [
  STORE_EXPANSIONS[1],
  STORE_EXPANSIONS[2],
  STORE_EXPANSIONS[3],
];

export const DEFAULT_STORE_NAME = 'TOKO SEGAR';

export function sanitizeStoreName(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 22);
  return cleaned.length > 0 ? cleaned : DEFAULT_STORE_NAME;
}

export interface ShelfLayoutTransform {
  x: number;
  z: number;
  rotY: number;
}

export type FloorThemeId =
  | 'terrazzo_klasik'
  | 'marmer_putih'
  | 'kayu_hangat'
  | 'keramik_modern';

export interface FloorThemeDef {
  id: FloorThemeId;
  name: string;
  description: string;
  price: number;
  ratingBonus: number;
  swatchPrimary: string;
  swatchSecondary: string;
}

export const FLOOR_THEMES: FloorThemeDef[] = [
  {
    id: 'terrazzo_klasik',
    name: 'Terazo Klasik',
    description: 'Lantai ubin batu hangat bawaan toko dengan nat slate yang rapi.',
    price: 0,
    ratingBonus: 0,
    swatchPrimary: '#d9cfc0',
    swatchSecondary: '#9c8f7d',
  },
  {
    id: 'marmer_putih',
    name: 'Marmer Putih Emas',
    description: 'Ubin marmer mewah berkilau dengan urat abu-emas lembut.',
    price: 220000,
    ratingBonus: 0.08,
    swatchPrimary: '#f1f5f9',
    swatchSecondary: '#d4af37',
  },
  {
    id: 'kayu_hangat',
    name: 'Parket Kayu Ek',
    description: 'Lantai papan kayu ek alami bergaya butik organik yang nyaman.',
    price: 185000,
    ratingBonus: 0.06,
    swatchPrimary: '#c08552',
    swatchSecondary: '#7c4a26',
  },
  {
    id: 'keramik_modern',
    name: 'Granit Abu Modern',
    description: 'Porselen granit abu-charcoal minimalis berkesan supermarket modern.',
    price: 260000,
    ratingBonus: 0.1,
    swatchPrimary: '#64748b',
    swatchSecondary: '#334155',
  },
];

export const FLOOR_THEME_BY_ID: Record<FloorThemeId, FloorThemeDef> = FLOOR_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FloorThemeId, FloorThemeDef>
);

export type WallThemeId =
  | 'sage_klasik'
  | 'krem_hangat'
  | 'biru_segar'
  | 'batubara_elegan'
  | 'terakota_hangat';

export interface WallThemeDef {
  id: WallThemeId;
  name: string;
  description: string;
  price: number;
  ratingBonus: number;
  swatchUpper: string;
  swatchAccent: string;
  swatchLower: string;
}

export const WALL_THEMES: WallThemeDef[] = [
  {
    id: 'sage_klasik',
    name: 'Sage & Walnut Klasik',
    description: 'Cat hijau sage lembut dengan lis hutan & panel kayu walnut.',
    price: 0,
    ratingBonus: 0,
    swatchUpper: '#c2ccb9',
    swatchAccent: '#166534',
    swatchLower: '#8b5a36',
  },
  {
    id: 'krem_hangat',
    name: 'Krem Vanila & Ek',
    description: 'Dinding krem hangat cerah dengan panel kayu madu yang ramah.',
    price: 140000,
    ratingBonus: 0.06,
    swatchUpper: '#f5ebd6',
    swatchAccent: '#b45309',
    swatchLower: '#b68149',
  },
  {
    id: 'biru_segar',
    name: 'Biru Laut & Putih Bersih',
    description: 'Nuansa segar biru pesisir yang membuat area belanja terasa luas.',
    price: 165000,
    ratingBonus: 0.07,
    swatchUpper: '#dbeafe',
    swatchAccent: '#1d4ed8',
    swatchLower: '#475569',
  },
  {
    id: 'terakota_hangat',
    name: 'Terakota Pasar Segar',
    description: 'Dinding bata terakota hangat ala pasar artisan Eropa.',
    price: 195000,
    ratingBonus: 0.08,
    swatchUpper: '#fed7aa',
    swatchAccent: '#c2410c',
    swatchLower: '#78350f',
  },
  {
    id: 'batubara_elegan',
    name: 'Batubara & Emas Elegan',
    description: 'Finishing gelap premium bergaya supermarket gourmet.',
    price: 245000,
    ratingBonus: 0.1,
    swatchUpper: '#475569',
    swatchAccent: '#ca8a04',
    swatchLower: '#1e293b',
  },
];

export const WALL_THEME_BY_ID: Record<WallThemeId, WallThemeDef> = WALL_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WallThemeId, WallThemeDef>
);

export type DecorationId =
  | 'pendant_lamps'
  | 'indoor_greenery'
  | 'promo_bunting'
  | 'customer_lounge'
  | 'wall_gallery';

export interface StoreDecorationDef {
  id: DecorationId;
  name: string;
  description: string;
  price: number;
  ratingBonus: number;
  badge: string;
  accentColor: string;
}

export const STORE_DECORATIONS: StoreDecorationDef[] = [
  {
    id: 'pendant_lamps',
    name: 'Lampu Gantung Kuningan',
    description: 'Rangkaian lampu gantung hangat di langit-langit lorong utama.',
    price: 175000,
    ratingBonus: 0.12,
    badge: 'Pencahayaan',
    accentColor: '#eab308',
  },
  {
    id: 'indoor_greenery',
    name: 'Tanaman Hias Jendela',
    description: 'Bak tanaman hijau & bunga segar di depan jendela kaca.',
    price: 145000,
    ratingBonus: 0.1,
    badge: 'Botanical',
    accentColor: '#16a34a',
  },
  {
    id: 'promo_bunting',
    name: 'Dekorasi Papan Promo',
    description: 'Banner & bendera gantung promo warna-warni di area masuk.',
    price: 120000,
    ratingBonus: 0.08,
    badge: 'Branding',
    accentColor: '#ea580c',
  },
  {
    id: 'customer_lounge',
    name: 'Bangku Tunggu & Rak Majalah',
    description: 'Sudut santai kayu ek di dekat kaca depan untuk kenyamanan pembeli.',
    price: 230000,
    ratingBonus: 0.14,
    badge: 'Fasilitas',
    accentColor: '#0284c7',
  },
  {
    id: 'wall_gallery',
    name: 'Galeri Bingkai Panen',
    description: 'Lukisan berbingkai tema buah & kopi di dinding kiri toko.',
    price: 160000,
    ratingBonus: 0.1,
    badge: 'Estetika',
    accentColor: '#9333ea',
  },
];

export const STORE_DECORATION_BY_ID: Record<DecorationId, StoreDecorationDef> =
  STORE_DECORATIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<DecorationId, StoreDecorationDef>
  );

export function computeCustomizationRatingBonus(
  floorTheme: FloorThemeId,
  wallTheme: WallThemeId,
  activeDecorations: DecorationId[]
): number {
  const floorBonus = FLOOR_THEME_BY_ID[floorTheme]?.ratingBonus ?? 0;
  const wallBonus = WALL_THEME_BY_ID[wallTheme]?.ratingBonus ?? 0;
  const decoBonus = activeDecorations.reduce(
    (sum, id) => sum + (STORE_DECORATION_BY_ID[id]?.ratingBonus ?? 0),
    0
  );
  return Number((floorBonus + wallBonus + decoBonus).toFixed(2));
}

export interface MovingShelfHudState {
  bayIndex: number;
  label: string;
  category: ShelfCategory;
  tier: ShelfTier;
  x: number;
  z: number;
  rotY: number;
  valid: boolean;
  reason: string | null;
}

export interface ShelfStatusHud {
  bayIndex: number;
  category: ShelfCategory;
  label: string;
  tier: ShelfTier | null;
  slotCount: number;
  stockedItemCount: number;
  requiredExpansion: StoreExpansionLevel;
  x: number;
  z: number;
  rotY: number;
}

export type PaymentMethod = 'cash' | 'card' | 'qris';

export type InteractionType =
  | 'crate'
  | 'shelf_slot'
  | 'price_tag'
  | 'fridge_door'
  | 'checkout_item'
  | 'cash_drawer'
  | 'card_terminal'
  | 'qris_stand'
  | 'computer'
  | 'door_sign'
  | 'light_switch'
  | 'cleaning_stand_mop'
  | 'cleaning_stand_broom'
  | 'dirt_spot'
  | null;

export interface HoverTarget {
  type: InteractionType;
  prompt: string;
  secondaryPrompt?: string;
  productId?: ProductId;
  shelfIndex?: number;
  slotIndex?: number;
  crateId?: string;
  counterIndex?: number;
  checkoutItemIndex?: number;
  canTakeFromShelf?: boolean;
  fridgeDoorOpen?: boolean;
  cleaningTool?: CleaningToolType;
  dirtId?: string;
  dirtKind?: DirtSpotKind;
}

export interface HeldBoxState {
  productId: ProductId;
  count: number;
  maxCount: number;
}

export interface CheckoutDisplayState {
  active: boolean;
  counterIndex?: number;
  customerName: string;
  items: {
    productId: ProductId;
    name: string;
    price: number;
    scanned: boolean;
  }[];
  scannedTotal: number;
  totalAmount: number;
  allScanned: boolean;
  paymentMethod: PaymentMethod;
  cashGiven: number;
  patienceRemaining?: number;
  patienceMax?: number;
}

export type DailyEventId =
  | 'normal'
  | 'hot_weather'
  | 'rainy_day'
  | 'weekend_rush'
  | 'fruit_festival'
  | 'payday_boom'
  | 'wholesale_promo';

export type DailyWeatherKind = 'sunny' | 'hot' | 'rainy' | 'cloudy';

export interface DailyEventDef {
  id: DailyEventId;
  name: string;
  shortLabel: string;
  weather: DailyWeatherKind;
  description: string;
  highlights: string[];
  favoredCategories: ProductCategory[];
  accentTone: 'emerald' | 'amber' | 'sky' | 'rose';
}

export const DAILY_EVENTS: DailyEventDef[] = [
  {
    id: 'normal',
    name: 'Hari Cerah Normal',
    shortLabel: 'Cerah Normal',
    weather: 'sunny',
    description: 'Cuaca cerah bersahabat dengan permintaan merata di seluruh rak.',
    highlights: ['Permintaan seimbang di semua kategori', 'Lalu lintas pelanggan stabil'],
    favoredCategories: [],
    accentTone: 'emerald',
  },
  {
    id: 'hot_weather',
    name: 'Cuaca Terik',
    shortLabel: 'Terik · Minuman',
    weather: 'hot',
    description: 'Suhu siang menyengat membuat minuman dingin dan buah segar diburu pembeli.',
    highlights: [
      'Minuman kulkas diburu +220%, buah +80%',
      'Kapasitas maks +1 pelanggan & datang lebih cepat',
      'Harga jual minuman cenderung lebih tinggi',
    ],
    favoredCategories: ['fridge', 'fruit'],
    accentTone: 'amber',
  },
  {
    id: 'rainy_day',
    name: 'Hujan Deras',
    shortLabel: 'Hujan · Rak Umum',
    weather: 'rainy',
    description: 'Hujan deras di luar; pembeli menyetok mi, camilan, dan bahan dapur di rak umum.',
    highlights: [
      'Rak umum diburu +160%, minuman dingin turun',
      'Keranjang belanja lebih banyak (2–4 item/orang)',
      'Suasana langit mendung & cahaya toko lebih hangat',
    ],
    favoredCategories: ['general'],
    accentTone: 'sky',
  },
  {
    id: 'weekend_rush',
    name: 'Akhir Pekan Ramai',
    shortLabel: 'Akhir Pekan Ramai',
    weather: 'sunny',
    description: 'Hari libur membawa gelombang keluarga berbelanja lebih ramai dari biasanya.',
    highlights: [
      'Kapasitas maks +2 pelanggan di dalam toko',
      'Pelanggan baru datang lebih cepat sepanjang hari',
    ],
    favoredCategories: [],
    accentTone: 'rose',
  },
  {
    id: 'fruit_festival',
    name: 'Panen Buah Segar',
    shortLabel: 'Panen Buah',
    weather: 'sunny',
    description: 'Pemasok panen raya! Harga grosir buah turun dan pembeli mencari buah segar.',
    highlights: [
      'Diskon ekstra kotak buah di grosir (-10% s.d. -14%)',
      'Permintaan rak buah melonjak +240%',
    ],
    favoredCategories: ['fruit'],
    accentTone: 'emerald',
  },
  {
    id: 'payday_boom',
    name: 'Tanggal Muda (Gajian)',
    shortLabel: 'Tanggal Muda',
    weather: 'sunny',
    description: 'Hari gajian tiba! Pembeli belanja lebih banyak dan lebih sabar menunggu di kasir.',
    highlights: [
      'Keranjang belanja naik (2–4 item/pelanggan)',
      'Kesabaran kasir lebih longgar (35 detik)',
      'Harga pasar cenderung menguat',
    ],
    favoredCategories: ['general', 'fridge', 'fruit'],
    accentTone: 'amber',
  },
  {
    id: 'wholesale_promo',
    name: 'Promo Agen Grosir',
    shortLabel: 'Promo Grosir',
    weather: 'cloudy',
    description: 'Distributor menawarkan diskon besar hari ini—saat tepat mengisi stok gudang.',
    highlights: [
      'Banyak produk mendapat diskon grosir (-8% s.d. -14%)',
      'Cocok untuk restok besar sebelum hari ramai',
    ],
    favoredCategories: [],
    accentTone: 'emerald',
  },
];

export const DAILY_EVENT_BY_ID: Record<DailyEventId, DailyEventDef> = DAILY_EVENTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<DailyEventId, DailyEventDef>
);

export function isValidDailyEventId(value: unknown): value is DailyEventId {
  return typeof value === 'string' && value in DAILY_EVENT_BY_ID;
}

export function pickNextDailyEvent(currentEvent: DailyEventId, nextDay: number): DailyEventId {
  if (nextDay <= 1) return 'normal';
  const weights: Record<DailyEventId, number> = {
    normal: 1.1,
    hot_weather: 1.5,
    rainy_day: 1.4,
    weekend_rush: 1.35,
    fruit_festival: 1.25,
    payday_boom: 1.25,
    wholesale_promo: 1.25,
  };
  const candidates = DAILY_EVENTS.filter((e) => e.id !== currentEvent);
  const totalWeight = candidates.reduce((sum, e) => sum + (weights[e.id] ?? 1), 0);
  let r = Math.random() * totalWeight;
  for (const ev of candidates) {
    r -= weights[ev.id] ?? 1;
    if (r <= 0) return ev.id;
  }
  return candidates[0]?.id ?? 'normal';
}

export function isProductFavoredByEvent(
  category: ProductCategory,
  eventId: DailyEventId
): boolean {
  const def = DAILY_EVENT_BY_ID[eventId];
  return Boolean(def && def.favoredCategories.includes(category));
}

export interface DailySalesRecord {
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

export interface DaySummaryData {
  day: number;
  dailyEvent?: DailyEventId;
  revenue: number;
  expenses: number;
  operatingCost: number;
  staffWages: number;
  netProfit: number;
  customersServed: number;
  itemsSold: number;
  endingBalance: number;
  storeRating: number;
  storeLevel: number;
  productSales: Record<ProductId, number>;
}

export type CoopRole = 'solo' | 'host' | 'guest';

export interface CoopPlayerInfo {
  id: string;
  name: string;
  color: string;
  isHost: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  heldBox: HeldBoxState | null;
  heldTool?: CleaningToolType | null;
}

export interface CoopStateHud {
  enabled: boolean;
  role: CoopRole;
  roomCode: string | null;
  connected: boolean;
  playerId: string | null;
  playerName: string;
  players: CoopPlayerInfo[];
}

export interface CoopCrateSnapshot {
  id: string;
  productId: ProductId;
  count: number;
  maxCount: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export interface CoopShelfSlotSnapshot {
  shelfIndex: number;
  slotIndex: number;
  productId: ProductId | null;
  count: number;
}

export interface CoopCustomerSnapshot {
  id: string;
  name: string;
  shirtColor: number;
  hairColor: number;
  phase: 'entering' | 'browsing' | 'picking' | 'queuing' | 'at_register' | 'paying' | 'leaving';
  x: number;
  y: number;
  z: number;
  rotY: number;
  paymentMethod: PaymentMethod;
  cashGiven: number;
  queueIndex: number;
  checkoutCounterIndex?: number;
  basketProductIds: ProductId[];
  patienceRemaining: number;
  maxPatience: number;
  reactionText?: string;
  reactionTone?: 'good' | 'warn' | 'bad';
  reactionTimer?: number;
}

export interface CoopBeltItemSnapshot {
  productId: ProductId;
  name: string;
  price: number;
  scanned: boolean;
  targetX: number;
  targetY: number;
  targetZ: number;
  counterIndex?: number;
}

export interface CoopSimSnapshot {
  minuteOfDay: number;
  isStoreClosing: boolean;
  lightsOn?: boolean;
  storeRating: number;
  storeXp?: number;
  dailyEvent?: DailyEventId;
  totalCustomersEntered?: number;
  activeCustomerId: string | null;
  activeCustomerIds?: (string | null)[];
  customers: CoopCustomerSnapshot[];
  beltItems: CoopBeltItemSnapshot[];
  beltItemsByCounter?: CoopBeltItemSnapshot[][];
  staffMembers?: CoopStaffSnapshot[];
  cleaningStaffMembers?: CoopCleaningStaffSnapshot[];
  cashierStaffMembers?: CoopCashierStaffSnapshot[];
  daySummary: DaySummaryData | null;
}

export interface CoopStoreSnapshot {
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
  shelfSlots: CoopShelfSlotSnapshot[];
  crates: CoopCrateSnapshot[];
  expansionLevel: StoreExpansionLevel;
  storeName?: string;
  floorTheme?: FloorThemeId;
  wallTheme?: WallThemeId;
  unlockedFloorThemes?: FloorThemeId[];
  unlockedWallThemes?: WallThemeId[];
  ownedDecorations?: DecorationId[];
  activeDecorations?: DecorationId[];
}

export type CoopStoreAction =
  | { kind: 'order_box'; productId: ProductId; x: number; y: number; z: number; rotY: number }
  | {
      kind: 'order_boxes';
      items: { productId: ProductId; x: number; y: number; z: number; rotY: number }[];
    }
  | { kind: 'pickup_crate'; crateId: string }
  | { kind: 'drop_crate'; x: number; y: number; z: number; rotY: number; productId: ProductId; count: number; maxCount: number }
  | { kind: 'pickup_tool'; tool: CleaningToolType }
  | { kind: 'drop_tool' }
  | { kind: 'spawn_dirt'; dirt: DirtSpotSnapshot }
  | { kind: 'clean_dirt'; dirtId: string }
  | { kind: 'place_on_shelf'; shelfIndex: number; slotIndex: number; productId: ProductId }
  | { kind: 'take_from_shelf'; shelfIndex: number; slotIndex: number }
  | { kind: 'set_price'; productId: ProductId; newPrice: number }
  | { kind: 'buy_shelf'; tier: ShelfTier; category: ShelfCategory }
  | { kind: 'upgrade_shelf'; bayIndex: number; targetTier: ShelfTier }
  | { kind: 'move_shelf'; bayIndex: number; x: number; z: number; rotY: number }
  | { kind: 'reset_layout' }
  | { kind: 'rename_store'; storeName: string }
  | { kind: 'buy_floor_theme'; themeId: FloorThemeId }
  | { kind: 'apply_floor_theme'; themeId: FloorThemeId }
  | { kind: 'buy_wall_theme'; themeId: WallThemeId }
  | { kind: 'apply_wall_theme'; themeId: WallThemeId }
  | { kind: 'buy_decoration'; decorationId: DecorationId }
  | { kind: 'toggle_decoration'; decorationId: DecorationId }
  | { kind: 'buy_second_checkout' }
  | { kind: 'expand_store' }
  | { kind: 'unlock_license'; licenseId: LicenseId }
  | { kind: 'hire_staff'; staffId: WarehouseStaffId }
  | { kind: 'toggle_staff'; staffId: WarehouseStaffId }
  | { kind: 'dismiss_staff'; staffId: WarehouseStaffId }
  | { kind: 'hire_cleaning_staff'; staffId: CleaningStaffId }
  | { kind: 'toggle_cleaning_staff'; staffId: CleaningStaffId }
  | { kind: 'dismiss_cleaning_staff'; staffId: CleaningStaffId }
  | { kind: 'hire_cashier_staff'; staffId: CashierStaffId }
  | { kind: 'toggle_cashier_staff'; staffId: CashierStaffId }
  | { kind: 'dismiss_cashier_staff'; staffId: CashierStaffId }
  | { kind: 'staff_clean_dirt'; staffId: CleaningStaffId; dirtId: string }
  | { kind: 'staff_pickup_crate'; staffId: WarehouseStaffId; crateId: string }
  | { kind: 'staff_place_on_shelf'; staffId: WarehouseStaffId; shelfIndex: number; slotIndex: number; productId: ProductId; amount?: number }
  | { kind: 'staff_drop_crate'; staffId: WarehouseStaffId; x: number; y: number; z: number; rotY: number; productId: ProductId; count: number; maxCount: number }
  | {
      kind: 'staff_scan_item';
      staffId: CashierStaffId;
      counterIndex: number;
      itemIndex: number;
      targetX: number;
      targetY: number;
      targetZ: number;
    }
  | { kind: 'staff_complete_checkout'; staffId: CashierStaffId; counterIndex: number; method: PaymentMethod }
  | { kind: 'scan_item'; counterIndex?: number; itemIndex: number; targetX: number; targetY: number; targetZ: number }
  | { kind: 'complete_checkout'; counterIndex?: number; method: PaymentMethod }
  | { kind: 'toggle_door' }
  | { kind: 'toggle_lights' }
  | { kind: 'toggle_fridge_door'; bayIndex: number; isOpen: boolean }
  | { kind: 'toggle_timescale' }
  | { kind: 'close_day' }
  | {
      kind: 'next_day';
      nextDailyEvent?: DailyEventId;
      nextMarketPrices: Record<ProductId, number>;
      nextWholesalePrices: Record<ProductId, number>;
      nextPrices: Record<ProductId, number>;
    };

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type FpsLimit = 30 | 45 | 60 | 90 | 0;

export type SaveSlotId = 1 | 2 | 3;
export const SAVE_SLOTS: SaveSlotId[] = [1, 2, 3];

export interface SaveSlotSummary {
  slot: SaveSlotId;
  hasProgress: boolean;
  storeName: string;
  day: number;
  balance: number;
  storeLevel: number;
  updatedAt: number | null;
}

export const DEFAULT_TOUCH_SENSITIVITY = 1.0;
export const MIN_TOUCH_SENSITIVITY = 0.4;
export const MAX_TOUCH_SENSITIVITY = 2.2;

export interface GameHudState {
  balance: number;
  day: number;
  dailyEvent: DailyEventId;
  minuteOfDay: number; // 480 (08:00) to 1200 (20:00)
  isStoreClosing: boolean;
  lightsOn: boolean;
  isPointerLocked: boolean;
  isFreeCursorMode: boolean;
  hasStarted: boolean;
  activeModal:
    | 'none'
    | 'computer'
    | 'price'
    | 'summary'
    | 'cash_register'
    | 'card_terminal'
    | 'paused';
  heldBox: HeldBoxState | null;
  heldTool: CleaningToolType | null;
  dirtCount: number;
  totalCustomersEntered: number;
  hoverTarget: HoverTarget | null;
  checkout: CheckoutDisplayState;
  prices: Record<ProductId, number>;
  marketPrices: Record<ProductId, number>;
  wholesalePrices: Record<ProductId, number>;
  shelfStockCounts: Record<ProductId, number>;
  warehouseBoxCounts: Record<ProductId, number>;
  dayProductSales: Record<ProductId, number>;
  salesHistory: DailySalesRecord[];
  toastMessage: string | null;
  daySummary: DaySummaryData | null;
  editingPriceProduct: ProductId | null;
  dayRevenue: number;
  dayExpenses: number;
  storeRating: number;
  storeXp: number;
  storeLevel: number;
  storeLevelCurrentXp: number;
  storeLevelNextXp: number;
  unlockedLicenses: LicenseId[];
  warehouseStaff: WarehouseStaffHudItem[];
  cleaningStaff: CleaningStaffHudItem[];
  cashierStaff: CashierStaffHudItem[];
  secondCheckoutOwned: boolean;
  hasSavedProgress: boolean;
  activeSaveSlot: SaveSlotId;
  saveSlots: SaveSlotSummary[];
  timeScale: 1 | 3;
  activeCustomersCount: number;
  isTouchMode: boolean;
  graphicsQuality: GraphicsQuality;
  fpsLimit: FpsLimit;
  touchSensitivity: number;
  expansionLevel: StoreExpansionLevel;
  shelves: ShelfStatusHud[];
  storeName: string;
  floorTheme: FloorThemeId;
  wallTheme: WallThemeId;
  unlockedFloorThemes: FloorThemeId[];
  unlockedWallThemes: WallThemeId[];
  ownedDecorations: DecorationId[];
  activeDecorations: DecorationId[];
  ambianceBonus: number;
  movingShelf: MovingShelfHudState | null;
  coop: CoopStateHud;
  webglError?: string | null;
}

export interface SavedStoreState {
  version: 1;
  updatedAt?: number;
  fruitBalanceVersion?: number;
  drinkBalanceVersion?: number;
  expansionLevel?: StoreExpansionLevel;
  storeName?: string;
  floorTheme?: FloorThemeId;
  wallTheme?: WallThemeId;
  unlockedFloorThemes?: FloorThemeId[];
  unlockedWallThemes?: WallThemeId[];
  ownedDecorations?: DecorationId[];
  activeDecorations?: DecorationId[];
  shelfLayouts?: ShelfLayoutTransform[];
  balance: number;
  day: number;
  dailyEvent?: DailyEventId;
  minuteOfDay: number;
  isStoreClosing: boolean;
  lightsOn?: boolean;
  storeRating: number;
  storeXp?: number;
  unlockedLicenses?: LicenseId[];
  hiredStaff?: HiredStaffState[];
  hiredCleaningStaff?: HiredCleaningStaffState[];
  hiredCashierStaff?: HiredCashierStaffState[];
  secondCheckoutOwned?: boolean;
  totalCustomersEntered?: number;
  dirtSpots?: DirtSpotSnapshot[];
  dayRevenue: number;
  dayExpenses: number;
  dayOperatingCost?: number;
  dayOperatingCostCharged?: boolean;
  dayStaffWages?: number;
  dayCustomersServed: number;
  dayItemsSold: number;
  dayProductSales?: Record<ProductId, number>;
  salesHistory?: DailySalesRecord[];
  prices: Record<ProductId, number>;
  marketPrices?: Record<ProductId, number>;
  wholesalePrices?: Record<ProductId, number>;
  shelfTiers?: (ShelfTier | null)[];
  shelfSlots: {
    shelfIndex: number;
    slotIndex: number;
    productId: ProductId | null;
    count: number;
  }[];
  crates: {
    productId: ProductId;
    count: number;
    x: number;
    y: number;
    z: number;
    rotY: number;
  }[];
  heldBox: HeldBoxState | null;
}

const IDR_FORMATTER = new Intl.NumberFormat('id-ID');

export function formatRupiah(amount: number): string {
  return 'Rp ' + IDR_FORMATTER.format(Math.round(amount));
}

export function formatGameTime(minuteOfDay: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.floor(minuteOfDay)));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

