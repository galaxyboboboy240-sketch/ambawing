import {
  CASHIER_STAFF_BY_ID,
  CashierStaffId,
  CLEANING_STAFF_BY_ID,
  CleaningStaffId,
  CleaningToolType,
  CoopBeltItemSnapshot,
  CoopCrateSnapshot,
  CoopPlayerInfo,
  CoopShelfSlotSnapshot,
  CoopSimSnapshot,
  CoopStoreAction,
  CoopStoreSnapshot,
  DEFAULT_STORE_NAME,
  DailyEventId,
  DailySalesRecord,
  DecorationId,
  DirtSpotKind,
  DirtSpotSnapshot,
  FLOOR_THEME_BY_ID,
  FloorThemeId,
  HiredCashierStaffState,
  HiredCleaningStaffState,
  HiredStaffState,
  LICENSE_BY_ID,
  LicenseId,
  MAX_ACTIVE_DIRT_SPOTS,
  PRODUCTS,
  ProductId,
  SECOND_CHECKOUT_PRICE,
  SHELF_CATALOG,
  FRUIT_SHELF_CATALOG,
  FRIDGE_CATALOG,
  STORE_DECORATION_BY_ID,
  STORE_EXPANSIONS,
  ShelfCategory,
  ShelfLayoutTransform,
  ShelfTier,
  StoreExpansionLevel,
  WALL_THEME_BY_ID,
  WallThemeId,
  WAREHOUSE_STAFF_BY_ID,
  WarehouseStaffId,
  canPlaceProductInShelfCategory,
  computeCustomizationRatingBonus,
  createEmptyProductCounts,
  getStoreLevelProgress,
  isProductUnlocked,
  isValidDailyEventId,
  sanitizeStoreName,
} from '../types/game';

const PLAYER_COLORS = ['#2563eb', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#db2777'];
export const MAX_PLAYERS_PER_ROOM = 6;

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

function getShelfBuyPrice(category: ShelfCategory, tier: ShelfTier): number {
  if (category === 'fruit') return FRUIT_SHELF_CATALOG[tier].buyPrice;
  if (category === 'fridge') return FRIDGE_CATALOG[tier].buyPrice;
  return SHELF_CATALOG[tier].buyPrice;
}

function getShelfSlotCount(category: ShelfCategory, tier: ShelfTier): number {
  if (category === 'fruit') return FRUIT_SHELF_CATALOG[tier].slotCount;
  if (category === 'fridge') return FRIDGE_CATALOG[tier].slotCount;
  return SHELF_CATALOG[tier].slotCount;
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function sanitizeStoreSnapshot(raw: CoopStoreSnapshot): CoopStoreSnapshot {
  const crates: CoopCrateSnapshot[] = Array.isArray(raw.crates)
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
      if (id in LICENSE_BY_ID) licSet.add(id);
    });
  }

  const hiredMap = new Map<WarehouseStaffId, boolean>();
  if (Array.isArray(raw.hiredStaff)) {
    raw.hiredStaff.forEach((s) => {
      if (s && s.id in WAREHOUSE_STAFF_BY_ID && !hiredMap.has(s.id)) {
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
      if (id in FLOOR_THEME_BY_ID) floorSet.add(id);
    });
  }
  const floorTheme: FloorThemeId =
    raw.floorTheme && floorSet.has(raw.floorTheme) ? raw.floorTheme : 'terrazzo_klasik';

  const wallSet = new Set<WallThemeId>(['sage_klasik']);
  if (Array.isArray(raw.unlockedWallThemes)) {
    raw.unlockedWallThemes.forEach((id) => {
      if (id in WALL_THEME_BY_ID) wallSet.add(id);
    });
  }
  const wallTheme: WallThemeId =
    raw.wallTheme && wallSet.has(raw.wallTheme) ? raw.wallTheme : 'sage_klasik';

  const ownedDecoSet = new Set<DecorationId>();
  if (Array.isArray(raw.ownedDecorations)) {
    raw.ownedDecorations.forEach((id) => {
      if (id in STORE_DECORATION_BY_ID) ownedDecoSet.add(id);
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
      if (s && s.id in CLEANING_STAFF_BY_ID && !hiredCleanMap.has(s.id)) {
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
      if (s && s.id in CASHIER_STAFF_BY_ID && !hiredCashierMap.has(s.id)) {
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
    dailyEvent: isValidDailyEventId(raw.dailyEvent) ? raw.dailyEvent : 'normal',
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

export interface AuthorityStoreEvent {
  stateVersion: number;
  actorId: string;
  actorName: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: any;
  balance: number;
  dayExpenses: number;
  dayRevenue: number;
  dayCustomersServed: number;
  dayItemsSold: number;
  dayProductSales: Record<ProductId, number>;
  storeXp: number;
  players: CoopPlayerInfo[];
}

export class CoopRoomAuthority {
  public readonly code: string;
  public readonly hostId: string;
  public stateVersion = 1;
  private nextCrateSeq = 1;
  private lastCompletedCustomerIds: (string | null)[] = [null, null];
  private lastCompletedCustomerAts: number[] = [0, 0];
  private players = new Map<string, CoopPlayerInfo>();
  public store: CoopStoreSnapshot;
  public sim: CoopSimSnapshot;

  constructor(code: string, hostName: string, initialStore: CoopStoreSnapshot) {
    this.code = code;
    this.hostId = generateId('p');
    this.store = sanitizeStoreSnapshot(initialStore);
    this.sim = {
      minuteOfDay: this.store.minuteOfDay,
      isStoreClosing: this.store.isStoreClosing,
      lightsOn: Boolean(this.store.lightsOn),
      storeRating: this.store.storeRating,
      storeXp: this.store.storeXp,
      dailyEvent: this.store.dailyEvent ?? 'normal',
      totalCustomersEntered: this.store.totalCustomersEntered ?? 0,
      activeCustomerId: null,
      activeCustomerIds: [null, null],
      customers: [],
      beltItems: [],
      beltItemsByCounter: [[], []],
      staffMembers: [],
      cleaningStaffMembers: [],
      cashierStaffMembers: [],
      daySummary: null,
    };

    this.players.set(this.hostId, {
      id: this.hostId,
      name: hostName.trim().slice(0, 18) || 'Bos Toko',
      color: PLAYER_COLORS[0],
      isHost: true,
      x: 0.4,
      y: 1.65,
      z: 3.8,
      yaw: 0,
      heldBox: null,
      heldTool: null,
    });
  }

  public getPlayers(): CoopPlayerInfo[] {
    return Array.from(this.players.values()).map((p) => ({
      ...p,
      heldBox: p.heldBox ? { ...p.heldBox } : null,
      heldTool: p.heldTool ?? null,
    }));
  }

  public getPlayer(playerId: string): CoopPlayerInfo | undefined {
    return this.players.get(playerId);
  }

  public addGuest(
    guestName: string
  ): { ok: true; player: CoopPlayerInfo } | { ok: false; reason: string } {
    if (this.players.size >= MAX_PLAYERS_PER_ROOM) {
      return {
        ok: false,
        reason: `Room "${this.code}" sudah penuh (maks ${MAX_PLAYERS_PER_ROOM} pemain).`,
      };
    }

    const usedColors = new Set(Array.from(this.players.values()).map((p) => p.color));
    const color =
      PLAYER_COLORS.find((c) => !usedColors.has(c)) ??
      PLAYER_COLORS[this.players.size % PLAYER_COLORS.length];
    const playerId = generateId('p');
    const spawnOffset = (this.players.size % 4) * 0.65 - 0.8;
    const player: CoopPlayerInfo = {
      id: playerId,
      name: guestName.trim().slice(0, 18) || 'Staf Toko',
      color,
      isHost: false,
      x: 0.4 + spawnOffset,
      y: 1.65,
      z: 4.3,
      yaw: 0,
      heldBox: null,
      heldTool: null,
    };
    this.players.set(playerId, player);
    return { ok: true, player };
  }

  public removePlayer(playerId: string): {
    removedPlayer: CoopPlayerInfo | null;
    dropCrateEvent: AuthorityStoreEvent | null;
    players: CoopPlayerInfo[];
  } {
    const player = this.players.get(playerId);
    if (!player) {
      return { removedPlayer: null, dropCrateEvent: null, players: this.getPlayers() };
    }
    this.players.delete(playerId);

    let dropCrateEvent: AuthorityStoreEvent | null = null;
    if (player.heldBox && player.heldBox.count > 0) {
      const droppedCrate: CoopCrateSnapshot = {
        id: `crate_p2p_${this.nextCrateSeq++}`,
        productId: player.heldBox.productId,
        count: player.heldBox.count,
        maxCount: player.heldBox.maxCount,
        x: Math.max(-6.2, Math.min(4.8, Number(player.x) || -4.5)),
        y: 0,
        z: Math.max(-6.0 - (this.store.expansionLevel ?? 0) * 3.25, Math.min(5.2, Number(player.z) || 4.0)),
        rotY: 0,
      };
      this.store.crates.push(droppedCrate);
      this.stateVersion += 1;
      dropCrateEvent = this.buildEventPayload(player.id, player.name, {
        kind: 'drop_crate',
        crate: droppedCrate,
      });
    }

    return {
      removedPlayer: player,
      dropCrateEvent,
      players: this.getPlayers(),
    };
  }

  public updatePlayerMove(
    playerId: string,
    x: number,
    y: number,
    z: number,
    yaw: number
  ): CoopPlayerInfo | null {
    const player = this.players.get(playerId);
    if (!player) return null;
    player.x = Number(x) || 0;
    player.y = Number(y) || 1.65;
    player.z = Number(z) || 0;
    player.yaw = Number(yaw) || 0;
    return player;
  }

  public applyCustomerTook(
    shelfIndex: number,
    slotIndex: number
  ): { productId: ProductId | null; count: number } | null {
    const slot = this.findOrCreateSlot(shelfIndex, slotIndex);
    if (!slot || !slot.productId || slot.count <= 0) return null;
    slot.count -= 1;
    if (slot.count <= 0) {
      slot.count = 0;
      slot.productId = null;
    }
    return { productId: slot.productId, count: slot.count };
  }

  public updateSimSnapshot(snap: CoopSimSnapshot) {
    const incomingActiveIds: (string | null)[] = [
      snap.activeCustomerIds?.[0] ?? snap.activeCustomerId ?? null,
      snap.activeCustomerIds?.[1] ?? null,
    ];
    const existingActiveIds: (string | null)[] = [
      this.sim.activeCustomerIds?.[0] ?? this.sim.activeCustomerId ?? null,
      this.sim.activeCustomerIds?.[1] ?? null,
    ];
    const incomingBelts: CoopBeltItemSnapshot[][] = [
      Array.isArray(snap.beltItemsByCounter?.[0])
        ? snap.beltItemsByCounter[0].map((b) => ({ ...b }))
        : Array.isArray(snap.beltItems)
          ? snap.beltItems.map((b) => ({ ...b }))
          : [],
      Array.isArray(snap.beltItemsByCounter?.[1])
        ? snap.beltItemsByCounter[1].map((b) => ({ ...b }))
        : [],
    ];
    const existingBelts: CoopBeltItemSnapshot[][] = [
      this.sim.beltItemsByCounter?.[0] ?? this.sim.beltItems ?? [],
      this.sim.beltItemsByCounter?.[1] ?? [],
    ];

    const nextActiveIds: (string | null)[] = [null, null];
    const nextBelts: CoopBeltItemSnapshot[][] = [[], []];
    const now = Date.now();

    for (let c = 0; c < 2; c++) {
      const incomingId = incomingActiveIds[c];
      const isStale =
        incomingId !== null &&
        incomingId === this.lastCompletedCustomerIds[c] &&
        now - (this.lastCompletedCustomerAts[c] ?? 0) < 3000;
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

      if (nextActiveIds[c] !== null && nextActiveIds[c] !== this.lastCompletedCustomerIds[c]) {
        this.lastCompletedCustomerIds[c] = null;
      }
    }

    this.sim = {
      minuteOfDay: Number(snap.minuteOfDay) || this.sim.minuteOfDay,
      isStoreClosing: Boolean(snap.isStoreClosing),
      lightsOn: typeof snap.lightsOn === 'boolean' ? snap.lightsOn : Boolean(this.store.lightsOn),
      storeRating: Number(snap.storeRating) || this.store.storeRating,
      storeXp: typeof snap.storeXp === 'number' ? Math.max(0, Math.floor(snap.storeXp)) : this.store.storeXp,
      dailyEvent: isValidDailyEventId(snap.dailyEvent) ? snap.dailyEvent : (this.store.dailyEvent ?? 'normal'),
      totalCustomersEntered:
        typeof snap.totalCustomersEntered === 'number'
          ? Math.max(0, Math.floor(snap.totalCustomersEntered))
          : (this.store.totalCustomersEntered ?? 0),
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
    this.store.minuteOfDay = this.sim.minuteOfDay;
    this.store.isStoreClosing = this.sim.isStoreClosing;
    this.store.lightsOn = Boolean(this.sim.lightsOn);
    this.store.storeRating = this.sim.storeRating;
    if (typeof this.sim.storeXp === 'number') {
      this.store.storeXp = this.sim.storeXp;
    }
    if (typeof this.sim.totalCustomersEntered === 'number') {
      this.store.totalCustomersEntered = this.sim.totalCustomersEntered;
    }
    if (this.sim.dailyEvent) {
      this.store.dailyEvent = this.sim.dailyEvent;
    }
  }

  private findOrCreateSlot(shelfIndex: number, slotIndex: number): CoopShelfSlotSnapshot | null {
    const bayMeta = SHELF_BAYS_META[shelfIndex];
    const tier = this.store.shelfTiers[shelfIndex];
    if (!bayMeta || !tier) return null;
    const maxSlots = getShelfSlotCount(bayMeta.category, tier);
    if (slotIndex < 0 || slotIndex >= maxSlots) return null;

    let slot = this.store.shelfSlots.find(
      (s) => s.shelfIndex === shelfIndex && s.slotIndex === slotIndex
    );
    if (!slot) {
      slot = { shelfIndex, slotIndex, productId: null, count: 0 };
      this.store.shelfSlots.push(slot);
    }
    return slot;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private buildEventPayload(actorId: string, actorName: string, action: any): AuthorityStoreEvent {
    return {
      stateVersion: this.stateVersion,
      actorId,
      actorName,
      action,
      balance: this.store.balance,
      dayExpenses: this.store.dayExpenses,
      dayRevenue: this.store.dayRevenue,
      dayCustomersServed: this.store.dayCustomersServed,
      dayItemsSold: this.store.dayItemsSold,
      dayProductSales: { ...this.store.dayProductSales },
      storeXp: this.store.storeXp,
      players: this.getPlayers(),
    };
  }

  public applyAction(
    actorId: string,
    action: CoopStoreAction
  ): { ok: true; event: AuthorityStoreEvent } | { ok: false; reason: string } {
    const player = this.players.get(actorId);
    if (!player) {
      return { ok: false, reason: 'Pemain tidak ditemukan di room.' };
    }

    const store = this.store;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let resolvedAction: any = null;

    switch (action?.kind) {
      case 'order_box': {
        const pid = action.productId;
        const meta = PRODUCTS[pid];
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
        const crate: CoopCrateSnapshot = {
          id: `crate_p2p_${this.nextCrateSeq++}`,
          productId: pid,
          count: meta.itemsPerBox,
          maxCount: meta.itemsPerBox,
          x: Number(action.x) || -4.5,
          y: Number(action.y) || 0,
          z: Number(action.z) || 4.0,
          rotY: Number(action.rotY) || 0,
        };
        store.crates.push(crate);
        resolvedAction = { ...action, crate };
        break;
      }

      case 'order_boxes': {
        const rawItems = Array.isArray(action.items) ? action.items : [];
        if (rawItems.length === 0 || rawItems.length > 60) {
          return { ok: false, reason: 'Jumlah pesanan grosir tidak valid.' };
        }
        let totalCost = 0;
        const prepared: {
          pid: ProductId;
          meta: (typeof PRODUCTS)[ProductId];
          x: number;
          y: number;
          z: number;
          rotY: number;
        }[] = [];
        for (const entry of rawItems) {
          const pid = entry?.productId as ProductId;
          const meta = PRODUCTS[pid];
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
        const crates: CoopCrateSnapshot[] = prepared.map((item) => {
          const crate: CoopCrateSnapshot = {
            id: `crate_p2p_${this.nextCrateSeq++}`,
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
        resolvedAction = { kind: 'order_boxes', crates };
        break;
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
        resolvedAction = { kind: 'pickup_crate', crateId, crate };
        break;
      }

      case 'drop_crate': {
        if (!player.heldBox) {
          return { ok: false, reason: 'Tidak ada kotak di tangan.' };
        }
        const crate: CoopCrateSnapshot = {
          id: `crate_p2p_${this.nextCrateSeq++}`,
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
        resolvedAction = { kind: 'drop_crate', crate };
        break;
      }

      case 'pickup_tool': {
        if (player.heldBox) {
          return { ok: false, reason: 'Taruh kotak barang terlebih dahulu!' };
        }
        const tool: CleaningToolType = action.tool === 'broom' ? 'broom' : 'mop';
        player.heldTool = tool;
        resolvedAction = { kind: 'pickup_tool', tool };
        break;
      }

      case 'drop_tool': {
        if (!player.heldTool) {
          return { ok: false, reason: 'Tidak ada alat kebersihan di tangan.' };
        }
        const prevTool = player.heldTool;
        player.heldTool = null;
        resolvedAction = { kind: 'drop_tool', prevTool };
        break;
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
        resolvedAction = { kind: 'spawn_dirt', dirt };
        break;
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
        this.sim.storeXp = store.storeXp;
        resolvedAction = { kind: 'clean_dirt', dirtId: dirt.id, dirtKind: dirt.kind };
        break;
      }

      case 'place_on_shelf': {
        if (!player.heldBox || player.heldBox.count <= 0) {
          return { ok: false, reason: 'Tidak ada barang di tangan.' };
        }
        const shelfIndex = Number(action.shelfIndex);
        const slotIndex = Number(action.slotIndex);
        const bayMeta = SHELF_BAYS_META[shelfIndex];
        const slot = this.findOrCreateSlot(shelfIndex, slotIndex);
        if (!bayMeta || !slot) {
          return { ok: false, reason: 'Slot rak tidak ditemukan.' };
        }
        const pid = player.heldBox.productId;
        const meta = PRODUCTS[pid];
        if (!meta || !canPlaceProductInShelfCategory(pid, bayMeta.category)) {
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
          return { ok: false, reason: `Slot ini sudah berisi ${PRODUCTS[slot.productId].shortName}!` };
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
        resolvedAction = {
          kind: 'place_on_shelf',
          shelfIndex,
          slotIndex,
          productId: pid,
          slotCount: slot.count,
          remainingHeld: player.heldBox ? { ...player.heldBox } : null,
        };
        break;
      }

      case 'take_from_shelf': {
        if (player.heldTool) {
          return { ok: false, reason: 'Kembalikan alat kebersihan di tangan dulu!' };
        }
        const shelfIndex = Number(action.shelfIndex);
        const slotIndex = Number(action.slotIndex);
        const slot = this.findOrCreateSlot(shelfIndex, slotIndex);
        if (!slot || !slot.productId || slot.count <= 0) {
          return { ok: false, reason: 'Slot rak ini sudah kosong.' };
        }
        const pid = slot.productId;
        const meta = PRODUCTS[pid];
        if (player.heldBox) {
          if (player.heldBox.productId !== pid) {
            return {
              ok: false,
              reason: `Kotak di tangan berisi ${PRODUCTS[player.heldBox.productId].shortName}!`,
            };
          }
          if (player.heldBox.count >= player.heldBox.maxCount) {
            return {
              ok: false,
              reason: `Kotak sudah penuh (maks ${player.heldBox.maxCount} pcs)!`,
            };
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
        resolvedAction = {
          kind: 'take_from_shelf',
          shelfIndex,
          slotIndex,
          productId: pid,
          slotCount: slot.count,
          nextHeld: player.heldBox ? { ...player.heldBox } : null,
        };
        break;
      }

      case 'set_price': {
        const pid = action.productId;
        const meta = PRODUCTS[pid];
        if (!meta) return { ok: false, reason: 'Produk tidak valid.' };
        const raw = Number(action.newPrice);
        const clamped = Math.max(meta.minPrice, Math.min(meta.maxPrice, Math.round(raw / 500) * 500));
        store.prices[pid] = clamped;
        resolvedAction = { kind: 'set_price', productId: pid, newPrice: clamped };
        break;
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
        const price = getShelfBuyPrice(category, tier);
        if (store.balance < price) {
          return { ok: false, reason: 'Saldo tidak cukup untuk membeli rak ini!' };
        }
        store.balance -= price;
        store.dayExpenses += price;
        store.shelfTiers[emptyBay.index] = tier;
        resolvedAction = { kind: 'buy_shelf', bayIndex: emptyBay.index, tier, category };
        break;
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
        const cost =
          getShelfBuyPrice(bayMeta.category, targetTier) -
          getShelfBuyPrice(bayMeta.category, currentTier) +
          20000;
        if (store.balance < cost) {
          return { ok: false, reason: 'Saldo tidak cukup untuk upgrade rak ini!' };
        }
        store.balance -= cost;
        store.dayExpenses += cost;
        store.shelfTiers[bayIndex] = targetTier;
        resolvedAction = { kind: 'upgrade_shelf', bayIndex, targetTier, category: bayMeta.category };
        break;
      }

      case 'expand_store': {
        const currentLevel = store.expansionLevel ?? 0;
        if (currentLevel >= 3) {
          return { ok: false, reason: 'Toko sudah mencapai ekspansi maksimal (3/3)!' };
        }
        const nextLevel = (currentLevel + 1) as StoreExpansionLevel;
        const def = STORE_EXPANSIONS[nextLevel];
        if (store.balance < def.upgradePrice) {
          return { ok: false, reason: 'Saldo tidak cukup untuk memperluas toko!' };
        }
        store.balance -= def.upgradePrice;
        store.dayExpenses += def.upgradePrice;
        store.expansionLevel = nextLevel;
        resolvedAction = { kind: 'expand_store', expansionLevel: nextLevel };
        break;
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
        resolvedAction = { kind: 'move_shelf', bayIndex, x: clampedX, z: clampedZ, rotY };
        break;
      }

      case 'reset_layout': {
        store.shelfLayouts = getDefaultShelfLayouts();
        resolvedAction = { kind: 'reset_layout' };
        break;
      }

      case 'rename_store': {
        const nextName = sanitizeStoreName(String(action.storeName || DEFAULT_STORE_NAME));
        store.storeName = nextName;
        resolvedAction = { kind: 'rename_store', storeName: nextName };
        break;
      }

      case 'buy_floor_theme': {
        const themeId = action.themeId as FloorThemeId;
        const def = FLOOR_THEME_BY_ID[themeId];
        if (!def) return { ok: false, reason: 'Tema lantai tidak dikenal.' };
        const unlocked = new Set<FloorThemeId>(store.unlockedFloorThemes ?? ['terrazzo_klasik']);
        if (unlocked.has(themeId)) {
          store.floorTheme = themeId;
          resolvedAction = {
            kind: 'apply_floor_theme',
            themeId,
            unlockedFloorThemes: Array.from(unlocked),
          };
          break;
        }
        if (store.balance < def.price) {
          return { ok: false, reason: 'Saldo tidak cukup untuk membeli tema lantai ini!' };
        }
        store.balance -= def.price;
        store.dayExpenses += def.price;
        unlocked.add(themeId);
        store.unlockedFloorThemes = Array.from(unlocked);
        store.floorTheme = themeId;
        resolvedAction = {
          kind: 'buy_floor_theme',
          themeId,
          unlockedFloorThemes: [...store.unlockedFloorThemes],
        };
        break;
      }

      case 'apply_floor_theme': {
        const themeId = action.themeId as FloorThemeId;
        const unlocked = new Set<FloorThemeId>(store.unlockedFloorThemes ?? ['terrazzo_klasik']);
        if (!(themeId in FLOOR_THEME_BY_ID) || !unlocked.has(themeId)) {
          return { ok: false, reason: 'Tema lantai belum dimiliki.' };
        }
        store.floorTheme = themeId;
        resolvedAction = {
          kind: 'apply_floor_theme',
          themeId,
          unlockedFloorThemes: Array.from(unlocked),
        };
        break;
      }

      case 'buy_wall_theme': {
        const themeId = action.themeId as WallThemeId;
        const def = WALL_THEME_BY_ID[themeId];
        if (!def) return { ok: false, reason: 'Cat dinding tidak dikenal.' };
        const unlocked = new Set<WallThemeId>(store.unlockedWallThemes ?? ['sage_klasik']);
        if (unlocked.has(themeId)) {
          store.wallTheme = themeId;
          resolvedAction = {
            kind: 'apply_wall_theme',
            themeId,
            unlockedWallThemes: Array.from(unlocked),
          };
          break;
        }
        if (store.balance < def.price) {
          return { ok: false, reason: 'Saldo tidak cukup untuk membeli cat dinding ini!' };
        }
        store.balance -= def.price;
        store.dayExpenses += def.price;
        unlocked.add(themeId);
        store.unlockedWallThemes = Array.from(unlocked);
        store.wallTheme = themeId;
        resolvedAction = {
          kind: 'buy_wall_theme',
          themeId,
          unlockedWallThemes: [...store.unlockedWallThemes],
        };
        break;
      }

      case 'apply_wall_theme': {
        const themeId = action.themeId as WallThemeId;
        const unlocked = new Set<WallThemeId>(store.unlockedWallThemes ?? ['sage_klasik']);
        if (!(themeId in WALL_THEME_BY_ID) || !unlocked.has(themeId)) {
          return { ok: false, reason: 'Cat dinding belum dimiliki.' };
        }
        store.wallTheme = themeId;
        resolvedAction = {
          kind: 'apply_wall_theme',
          themeId,
          unlockedWallThemes: Array.from(unlocked),
        };
        break;
      }

      case 'buy_decoration': {
        const decorationId = action.decorationId as DecorationId;
        const def = STORE_DECORATION_BY_ID[decorationId];
        if (!def) return { ok: false, reason: 'Dekorasi tidak dikenal.' };
        const owned = new Set<DecorationId>(store.ownedDecorations ?? []);
        const active = new Set<DecorationId>(store.activeDecorations ?? []);
        if (owned.has(decorationId)) {
          if (active.has(decorationId)) active.delete(decorationId);
          else active.add(decorationId);
          store.activeDecorations = Array.from(active);
          resolvedAction = {
            kind: 'toggle_decoration',
            decorationId,
            ownedDecorations: Array.from(owned),
            activeDecorations: [...store.activeDecorations],
          };
          break;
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
        resolvedAction = {
          kind: 'buy_decoration',
          decorationId,
          ownedDecorations: [...store.ownedDecorations],
          activeDecorations: [...store.activeDecorations],
        };
        break;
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
        resolvedAction = {
          kind: 'toggle_decoration',
          decorationId,
          ownedDecorations: Array.from(owned),
          activeDecorations: [...store.activeDecorations],
        };
        break;
      }

      case 'unlock_license': {
        const licenseId = action.licenseId as LicenseId;
        const def = LICENSE_BY_ID[licenseId];
        if (!def) {
          return { ok: false, reason: 'Lisensi tidak dikenal.' };
        }
        if ((store.unlockedLicenses ?? ['starter']).includes(licenseId)) {
          return { ok: false, reason: `${def.name} sudah terbuka!` };
        }
        const storeLevel = getStoreLevelProgress(store.storeXp ?? 0).level;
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
        resolvedAction = {
          kind: 'unlock_license',
          licenseId,
          unlockedLicenses: [...store.unlockedLicenses],
        };
        break;
      }

      case 'hire_staff': {
        const staffId = action.staffId as WarehouseStaffId;
        const def = WAREHOUSE_STAFF_BY_ID[staffId];
        if (!def) {
          return { ok: false, reason: 'Staf tidak dikenal.' };
        }
        if ((store.hiredStaff ?? []).some((s) => s.id === staffId)) {
          return { ok: false, reason: `${def.shortName} sudah menjadi staf gudang!` };
        }
        const storeLevel = getStoreLevelProgress(store.storeXp ?? 0).level;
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
        resolvedAction = {
          kind: 'hire_staff',
          staffId,
          hiredStaff: store.hiredStaff.map((s) => ({ ...s })),
        };
        break;
      }

      case 'toggle_staff': {
        const staffId = action.staffId as WarehouseStaffId;
        const entry = (store.hiredStaff ?? []).find((s) => s.id === staffId);
        if (!entry) {
          return { ok: false, reason: 'Staf tidak ditemukan.' };
        }
        entry.active = !entry.active;
        resolvedAction = {
          kind: 'toggle_staff',
          staffId,
          active: entry.active,
          hiredStaff: store.hiredStaff.map((s) => ({ ...s })),
        };
        break;
      }

      case 'dismiss_staff': {
        const staffId = action.staffId as WarehouseStaffId;
        const idx = (store.hiredStaff ?? []).findIndex((s) => s.id === staffId);
        if (idx === -1) {
          return { ok: false, reason: 'Staf tidak ditemukan.' };
        }
        store.hiredStaff.splice(idx, 1);
        resolvedAction = {
          kind: 'dismiss_staff',
          staffId,
          hiredStaff: store.hiredStaff.map((s) => ({ ...s })),
        };
        break;
      }

      case 'hire_cleaning_staff': {
        const staffId = action.staffId as CleaningStaffId;
        const def = CLEANING_STAFF_BY_ID[staffId];
        if (!def) {
          return { ok: false, reason: 'Staf kebersihan tidak dikenal.' };
        }
        if ((store.hiredCleaningStaff ?? []).some((s) => s.id === staffId)) {
          return { ok: false, reason: `${def.shortName} sudah menjadi staf kebersihan!` };
        }
        const storeLevel = getStoreLevelProgress(store.storeXp ?? 0).level;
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
        resolvedAction = {
          kind: 'hire_cleaning_staff',
          staffId,
          hiredCleaningStaff: store.hiredCleaningStaff.map((s) => ({ ...s })),
        };
        break;
      }

      case 'toggle_cleaning_staff': {
        const staffId = action.staffId as CleaningStaffId;
        const entry = (store.hiredCleaningStaff ?? []).find((s) => s.id === staffId);
        if (!entry) {
          return { ok: false, reason: 'Staf kebersihan tidak ditemukan.' };
        }
        entry.active = !entry.active;
        resolvedAction = {
          kind: 'toggle_cleaning_staff',
          staffId,
          active: entry.active,
          hiredCleaningStaff: (store.hiredCleaningStaff ?? []).map((s) => ({ ...s })),
        };
        break;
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
        resolvedAction = {
          kind: 'dismiss_cleaning_staff',
          staffId,
          hiredCleaningStaff: list.map((s) => ({ ...s })),
        };
        break;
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
        resolvedAction = { kind: 'buy_second_checkout', secondCheckoutOwned: true };
        break;
      }

      case 'hire_cashier_staff': {
        const staffId = action.staffId as CashierStaffId;
        const def = CASHIER_STAFF_BY_ID[staffId];
        if (!def) {
          return { ok: false, reason: 'Staf kasir tidak dikenal.' };
        }
        if ((store.hiredCashierStaff ?? []).some((s) => s.id === staffId)) {
          return { ok: false, reason: `${def.shortName} sudah menjadi staf kasir!` };
        }
        const storeLevel = getStoreLevelProgress(store.storeXp ?? 0).level;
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
        resolvedAction = {
          kind: 'hire_cashier_staff',
          staffId,
          hiredCashierStaff: store.hiredCashierStaff.map((s) => ({ ...s })),
        };
        break;
      }

      case 'toggle_cashier_staff': {
        const staffId = action.staffId as CashierStaffId;
        const entry = (store.hiredCashierStaff ?? []).find((s) => s.id === staffId);
        if (!entry) {
          return { ok: false, reason: 'Staf kasir tidak ditemukan.' };
        }
        entry.active = !entry.active;
        resolvedAction = {
          kind: 'toggle_cashier_staff',
          staffId,
          active: entry.active,
          hiredCashierStaff: (store.hiredCashierStaff ?? []).map((s) => ({ ...s })),
        };
        break;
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
        resolvedAction = {
          kind: 'dismiss_cashier_staff',
          staffId,
          hiredCashierStaff: list.map((s) => ({ ...s })),
        };
        break;
      }

      case 'staff_clean_dirt': {
        if (!player.isHost) {
          return { ok: false, reason: 'Hanya Host yang mengendalikan staf kebersihan.' };
        }
        const staffId = action.staffId as CleaningStaffId;
        if (!(staffId in CLEANING_STAFF_BY_ID)) {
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
        this.sim.storeXp = store.storeXp;
        resolvedAction = {
          kind: 'staff_clean_dirt',
          staffId,
          dirtId: dirt.id,
          dirtKind: dirt.kind,
        };
        break;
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
        resolvedAction = { kind: 'staff_pickup_crate', staffId, crateId, crate };
        break;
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
        const slot = this.findOrCreateSlot(shelfIndex, slotIndex);
        const meta = PRODUCTS[pid];
        if (!bayMeta || !slot || !meta || !canPlaceProductInShelfCategory(pid, bayMeta.category)) {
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
        resolvedAction = {
          kind: 'staff_place_on_shelf',
          staffId,
          shelfIndex,
          slotIndex,
          productId: pid,
          slotCount: slot.count,
          added,
        };
        break;
      }

      case 'staff_drop_crate': {
        if (!player.isHost) {
          return { ok: false, reason: 'Hanya Host yang mengendalikan staf gudang.' };
        }
        const staffId = action.staffId as WarehouseStaffId;
        const pid = action.productId as ProductId;
        const meta = PRODUCTS[pid];
        if (!meta) {
          return { ok: false, reason: 'Produk tidak valid.' };
        }
        const count = Math.max(1, Math.min(meta.itemsPerBox, Math.floor(Number(action.count) || 1)));
        const crate: CoopCrateSnapshot = {
          id: `crate_p2p_${this.nextCrateSeq++}`,
          productId: pid,
          count,
          maxCount: meta.itemsPerBox,
          x: Number(action.x) || -4.5,
          y: Number(action.y) || 0,
          z: Number(action.z) || 4.0,
          rotY: Number(action.rotY) || 0,
        };
        store.crates.push(crate);
        resolvedAction = { kind: 'staff_drop_crate', staffId, crate };
        break;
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
        if (!this.sim.beltItemsByCounter) {
          this.sim.beltItemsByCounter = [this.sim.beltItems ?? [], []];
        }
        const belt = this.sim.beltItemsByCounter[counterIndex] ?? [];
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
          this.sim.beltItems = belt;
        }
        resolvedAction = {
          kind: action.kind,
          ...(isStaff ? { staffId: action.staffId as CashierStaffId } : {}),
          counterIndex,
          itemIndex: idx,
          targetX: item.targetX,
          targetY: item.targetY,
          targetZ: item.targetZ,
          allScanned: belt.every((i) => i.scanned),
        };
        break;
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
        if (!this.sim.activeCustomerIds) {
          this.sim.activeCustomerIds = [this.sim.activeCustomerId ?? null, null];
        }
        if (!this.sim.beltItemsByCounter) {
          this.sim.beltItemsByCounter = [this.sim.beltItems ?? [], []];
        }
        const activeId = this.sim.activeCustomerIds[counterIndex] ?? null;
        const belt = this.sim.beltItemsByCounter[counterIndex] ?? [];
        if (!activeId || belt.length === 0) {
          return { ok: false, reason: 'Transaksi sudah diselesaikan pemain lain!' };
        }
        if (!belt.every((i) => i.scanned)) {
          return { ok: false, reason: 'Pindai semua barang terlebih dahulu!' };
        }
        const method =
          action.method === 'card'
            ? 'card'
            : action.method === 'qris'
              ? 'qris'
              : 'cash';
        const total = belt.reduce((acc, i) => acc + i.price, 0);
        const xpGain = 15 + belt.length * 10;
        store.balance += total;
        store.dayRevenue += total;
        store.dayCustomersServed += 1;
        store.dayItemsSold += belt.length;
        store.storeXp = (store.storeXp ?? 0) + xpGain;
        this.sim.storeXp = store.storeXp;
        belt.forEach((item) => {
          store.dayProductSales[item.productId] =
            (store.dayProductSales[item.productId] ?? 0) + 1;
        });
        const completedCustomerId = activeId;
        this.lastCompletedCustomerIds[counterIndex] = completedCustomerId;
        this.lastCompletedCustomerAts[counterIndex] = Date.now();
        this.sim.beltItemsByCounter[counterIndex] = [];
        this.sim.activeCustomerIds[counterIndex] = null;
        if (counterIndex === 0) {
          this.sim.beltItems = [];
          this.sim.activeCustomerId = null;
        }
        resolvedAction = {
          kind: action.kind,
          ...(isStaff ? { staffId: action.staffId as CashierStaffId } : {}),
          counterIndex,
          method,
          total,
          completedCustomerId,
        };
        break;
      }

      case 'toggle_door': {
        store.isStoreClosing = !store.isStoreClosing;
        this.sim.isStoreClosing = store.isStoreClosing;
        resolvedAction = { kind: 'toggle_door', isStoreClosing: store.isStoreClosing };
        break;
      }

      case 'toggle_lights': {
        store.lightsOn = !store.lightsOn;
        this.sim.lightsOn = store.lightsOn;
        resolvedAction = { kind: 'toggle_lights', lightsOn: store.lightsOn };
        break;
      }

      case 'toggle_fridge_door': {
        const bayIndex = Number(action.bayIndex);
        const bayMeta = SHELF_BAYS_META[bayIndex];
        if (!bayMeta || bayMeta.category !== 'fridge' || !store.shelfTiers[bayIndex]) {
          return { ok: false, reason: 'Kulkas tidak ditemukan.' };
        }
        resolvedAction = {
          kind: 'toggle_fridge_door',
          bayIndex,
          isOpen: Boolean(action.isOpen),
        };
        break;
      }

      case 'toggle_timescale': {
        store.timeScale = store.timeScale === 1 ? 3 : 1;
        resolvedAction = { kind: 'toggle_timescale', timeScale: store.timeScale };
        break;
      }

      case 'close_day': {
        const anyActiveAtRegister =
          Boolean(this.sim.activeCustomerId) ||
          Boolean(this.sim.activeCustomerIds?.some((id) => id !== null));
        if (this.sim.customers.length > 0 || anyActiveAtRegister) {
          return { ok: false, reason: 'Layani atau tunggu pelanggan yang masih di toko keluar dahulu!' };
        }
        store.isStoreClosing = true;
        this.sim.isStoreClosing = true;
        const installedCount = store.shelfTiers.filter((t) => t !== null).length;
        const warehouseWages = (store.hiredStaff ?? []).reduce((sum, s) => {
          if (!s.active) return sum;
          const def = WAREHOUSE_STAFF_BY_ID[s.id];
          return sum + (def ? def.dailyWage : 0);
        }, 0);
        const cleaningWages = (store.hiredCleaningStaff ?? []).reduce((sum, s) => {
          if (!s.active) return sum;
          const def = CLEANING_STAFF_BY_ID[s.id];
          return sum + (def ? def.dailyWage : 0);
        }, 0);
        const cashierWages = (store.hiredCashierStaff ?? []).reduce((sum, s) => {
          if (!s.active) return sum;
          const def = CASHIER_STAFF_BY_ID[s.id];
          return sum + (def ? def.dailyWage : 0);
        }, 0);
        const activeWages = warehouseWages + cleaningWages + cashierWages;
        if (!store.dayOperatingCostCharged) {
          const extraRent = STORE_EXPANSIONS[store.expansionLevel ?? 0].extraDailyRent;
          const opCost = 55000 + installedCount * 12000 + extraRent;
          store.dayOperatingCost = opCost;
          store.dayStaffWages = activeWages;
          store.dayOperatingCostCharged = true;
          store.balance = Math.max(0, store.balance - opCost - activeWages);
        }
        const staffWages = store.dayStaffWages ?? activeWages;
        const storeLevel = getStoreLevelProgress(store.storeXp ?? 0).level;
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
        const activeEvent: DailyEventId = isValidDailyEventId(store.dailyEvent)
          ? store.dailyEvent
          : 'normal';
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
        this.sim.daySummary = summary;
        resolvedAction = {
          kind: 'close_day',
          daySummary: summary,
          salesHistory: store.salesHistory,
          operatingCost: store.dayOperatingCost,
        };
        break;
      }

      case 'next_day': {
        const nextDailyEvent: DailyEventId = isValidDailyEventId(action.nextDailyEvent)
          ? action.nextDailyEvent
          : 'normal';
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
        store.dayProductSales = createEmptyProductCounts();
        if (action.nextMarketPrices) store.marketPrices = { ...action.nextMarketPrices };
        if (action.nextWholesalePrices) store.wholesalePrices = { ...action.nextWholesalePrices };
        if (action.nextPrices) store.prices = { ...action.nextPrices };
        this.sim.minuteOfDay = 480;
        this.sim.isStoreClosing = false;
        this.sim.lightsOn = false;
        this.sim.dailyEvent = nextDailyEvent;
        this.sim.daySummary = null;
        resolvedAction = {
          kind: 'next_day',
          day: store.day,
          dailyEvent: nextDailyEvent,
          marketPrices: store.marketPrices,
          wholesalePrices: store.wholesalePrices,
          prices: store.prices,
        };
        break;
      }

      default:
        return { ok: false, reason: 'Aksi tidak dikenal.' };
    }

    this.stateVersion += 1;
    return {
      ok: true,
      event: this.buildEventPayload(player.id, player.name, resolvedAction),
    };
  }
}
