/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { CardTerminalModal } from './components/CardTerminalModal';
import { CashRegisterModal } from './components/CashRegisterModal';
import { ComputerModal } from './components/ComputerModal';
import { DaySummaryModal } from './components/DaySummaryModal';
import { GameHUD } from './components/GameHUD';
import { MobileControls } from './components/MobileControls';
import { PauseModal } from './components/PauseModal';
import { PriceModal } from './components/PriceModal';
import { StartOverlay } from './components/StartOverlay';
import { soundFX } from './game/audio';
import { SupermarketEngine } from './game/SupermarketEngine';
import { useFullscreen, useWakeLock } from './hooks/useFullscreenAndInstall';
import {
  CASHIER_STAFF_CATALOG,
  DEFAULT_STORE_NAME,
  DEFAULT_TOUCH_SENSITIVITY,
  GameHudState,
  SAVE_SLOTS,
  createEmptyProductCounts,
  createInitialPrices,
  createInitialWholesalePrices,
} from './types/game';

const INITIAL_HUD: GameHudState = {
  balance: 500000,
  day: 1,
  dailyEvent: 'normal',
  minuteOfDay: 480,
  isStoreClosing: false,
  lightsOn: false,
  isPointerLocked: false,
  isFreeCursorMode: false,
  isTouchMode: false,
  hasStarted: false,
  activeModal: 'none',
  heldBox: null,
  heldTool: null,
  dirtCount: 0,
  totalCustomersEntered: 0,
  hoverTarget: null,
  checkout: {
    active: false,
    counterIndex: 0,
    customerName: '',
    items: [],
    scannedTotal: 0,
    totalAmount: 0,
    allScanned: false,
    paymentMethod: 'cash',
    cashGiven: 0,
  },
  prices: createInitialPrices(),
  marketPrices: createInitialPrices(),
  wholesalePrices: createInitialWholesalePrices(),
  shelfStockCounts: createEmptyProductCounts(),
  warehouseBoxCounts: createEmptyProductCounts(),
  dayProductSales: createEmptyProductCounts(),
  salesHistory: [],
  toastMessage: null,
  daySummary: null,
  editingPriceProduct: null,
  dayRevenue: 0,
  dayExpenses: 0,
  storeRating: 4.2,
  storeXp: 0,
  storeLevel: 1,
  storeLevelCurrentXp: 0,
  storeLevelNextXp: 120,
  unlockedLicenses: ['starter'],
  warehouseStaff: [],
  cleaningStaff: [],
  cashierStaff: CASHIER_STAFF_CATALOG.map((s) => ({
    id: s.id,
    name: s.name,
    shortName: s.shortName,
    badge: s.badge,
    dailyWage: s.dailyWage,
    hired: false,
    active: false,
    phase: 'idle' as const,
    statusText: 'Belum direkrut',
    assignedCounterIndex: null,
  })),
  secondCheckoutOwned: false,
  hasSavedProgress: false,
  activeSaveSlot: 1,
  saveSlots: SAVE_SLOTS.map((slot) => ({
    slot,
    hasProgress: false,
    storeName: DEFAULT_STORE_NAME,
    day: 1,
    balance: 500000,
    storeLevel: 1,
    updatedAt: null,
  })),
  timeScale: 1,
  activeCustomersCount: 0,
  graphicsQuality: 'medium',
  fpsLimit: 60,
  touchSensitivity: DEFAULT_TOUCH_SENSITIVITY,
  expansionLevel: 0,
  shelves: [],
  storeName: DEFAULT_STORE_NAME,
  floorTheme: 'terrazzo_klasik',
  wallTheme: 'sage_klasik',
  unlockedFloorThemes: ['terrazzo_klasik'],
  unlockedWallThemes: ['sage_klasik'],
  ownedDecorations: [],
  activeDecorations: [],
  ambianceBonus: 0,
  movingShelf: null,
  coop: {
    enabled: false,
    role: 'solo',
    roomCode: null,
    connected: false,
    playerId: null,
    playerName: 'Pemain',
    players: [],
  },
  webglError: null,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SupermarketEngine | null>(null);
  const [hud, setHud] = useState<GameHudState>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(() => soundFX.isMusicEnabled());
  const [engineRetryKey, setEngineRetryKey] = useState(0);
  const { isFullscreen, canFullscreen, toggleFullscreen, enterFullscreen } = useFullscreen();
  useWakeLock(hud.hasStarted && hud.isTouchMode && hud.activeModal !== 'paused');
  const [initialRoomCode] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return (params.get('room') || '').trim().toUpperCase();
    } catch {
      return '';
    }
  });

  useEffect(() => {
    soundFX.initMusic();
    const unsubMusic = soundFX.onMusicChange((enabled) => {
      setMusicEnabled(enabled);
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.code !== 'KeyM') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const next = soundFX.toggleMusic();
      engineRef.current?.showToast(next ? 'Musik dinyalakan' : 'Musik dimatikan');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unsubMusic();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new SupermarketEngine(mount, (nextState) => {
      setHud(nextState);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [engineRetryKey]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  };

  const handleToggleMusic = () => {
    const next = soundFX.toggleMusic();
    engineRef.current?.showToast(next ? 'Musik dinyalakan' : 'Musik dimatikan');
  };

  const handleTouchMove = useCallback((x: number, z: number) => {
    engineRef.current?.setTouchMove(x, z);
  }, []);

  const handlePrimaryAction = useCallback(() => {
    engineRef.current?.triggerPrimaryAction();
  }, []);

  const handleSecondaryAction = useCallback(() => {
    engineRef.current?.triggerSecondaryAction();
  }, []);

  const handleDropBox = useCallback(() => {
    engineRef.current?.triggerDropBox();
  }, []);

  const handleTakeFromShelf = useCallback(() => {
    engineRef.current?.triggerTakeFromShelf();
  }, []);

  const handleStartMoveShelf = useCallback((bayIndex: number) => {
    engineRef.current?.startMovingShelf(bayIndex);
  }, []);

  const handleRotateMovingShelf = useCallback(() => {
    engineRef.current?.rotateMovingShelf();
  }, []);

  const handleConfirmMovingShelf = useCallback(() => {
    engineRef.current?.confirmMovingShelf();
  }, []);

  const handleCancelMovingShelf = useCallback(() => {
    engineRef.current?.cancelMovingShelf();
  }, []);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-stone-950 select-none">
      {/* Dedicated WebGL mount container */}
      <div
        ref={canvasMountRef}
        className="touch-none-surface h-full w-full"
        aria-label="Dunia 3D Toko Segar"
      />

      {/* Minimalist HUD */}
      {hud.hasStarted && (
        <GameHUD
          hud={hud}
          muted={muted}
          musicEnabled={musicEnabled}
          isFullscreen={isFullscreen}
          canFullscreen={canFullscreen}
          onToggleFullscreen={() => void toggleFullscreen()}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onRequestLock={() => engineRef.current?.lockCameraFromHud()}
          onOpenPause={() => engineRef.current?.openPauseMenu()}
          onToggleTimeScale={() => engineRef.current?.toggleTimeScale()}
          onCloseDayEarly={() => engineRef.current?.closeDayEarly()}
        />
      )}

      {/* Dual-Thumb Android / Touch Controls */}
      {hud.hasStarted && hud.isTouchMode && hud.activeModal === 'none' && (
        <MobileControls
          hud={hud}
          onMove={handleTouchMove}
          onPrimaryAction={handlePrimaryAction}
          onSecondaryAction={handleSecondaryAction}
          onDropBox={handleDropBox}
          onTakeFromShelf={handleTakeFromShelf}
          onStartMoveShelf={handleStartMoveShelf}
          onRotateMovingShelf={handleRotateMovingShelf}
          onConfirmMovingShelf={handleConfirmMovingShelf}
          onCancelMovingShelf={handleCancelMovingShelf}
        />
      )}

      {/* WebGL Error / Context Block Recovery Overlay */}
      {hud.webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/90 p-5">
          <div className="w-full max-w-md rounded-2xl border border-stone-700/70 bg-stone-900 p-6 text-stone-100 shadow-2xl">
            <div className="text-xs font-semibold tracking-wide text-amber-400">
              PEMULIHAN GRAFIS 3D
            </div>
            <h2 className="font-display mt-1.5 text-xl font-bold text-white">
              Grafis 3D Perlu Dimuat Ulang
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
              {hud.webglError}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setHud((prev) => ({ ...prev, webglError: null }));
                  setEngineRetryKey((k) => k + 1);
                }}
                className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] flex-1 rounded-xl border border-stone-700 bg-stone-800 px-4 py-2.5 text-sm font-semibold text-stone-200 transition-colors hover:bg-stone-700"
              >
                Muat Ulang Halaman
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Overlay */}
      {!hud.hasStarted && !hud.webglError && (
        <StartOverlay
          hasSavedProgress={hud.hasSavedProgress}
          activeSaveSlot={hud.activeSaveSlot}
          saveSlots={hud.saveSlots}
          storeName={hud.storeName}
          isTouchMode={hud.isTouchMode}
          graphicsQuality={hud.graphicsQuality}
          fpsLimit={hud.fpsLimit}
          touchSensitivity={hud.touchSensitivity}
          savedDay={hud.day}
          savedBalance={hud.balance}
          initialRoomCode={initialRoomCode}
          isFullscreen={isFullscreen}
          canFullscreen={canFullscreen}
          onToggleFullscreen={() => void toggleFullscreen()}
          onSelectSaveSlot={(slot) => engineRef.current?.switchSaveSlot(slot)}
          onDeleteSaveSlot={(slot) => engineRef.current?.deleteSaveSlot(slot)}
          onRenameStore={(name, silent) => engineRef.current?.renameStore(name, { silent })}
          onChangeGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onChangeFpsLimit={(limit) => engineRef.current?.setFpsLimit(limit)}
          onChangeTouchSensitivity={(val) => engineRef.current?.setTouchSensitivity(val)}
          onStart={() => {
            if (hud.isTouchMode && canFullscreen && !isFullscreen) {
              void enterFullscreen();
            }
            engineRef.current?.startGame();
          }}
          onHostCoop={(name) => {
            if (hud.isTouchMode && canFullscreen && !isFullscreen) {
              void enterFullscreen();
            }
            return engineRef.current
              ? engineRef.current.hostCoopGame(name)
              : Promise.resolve({ ok: false, error: 'Engine belum siap.' });
          }}
          onJoinCoop={(code, name) => {
            if (hud.isTouchMode && canFullscreen && !isFullscreen) {
              void enterFullscreen();
            }
            return engineRef.current
              ? engineRef.current.joinCoopGame(code, name)
              : Promise.resolve({ ok: false, error: 'Engine belum siap.' });
          }}
        />
      )}

      {/* Wholesale Restock PC Modal */}
      {hud.activeModal === 'computer' && (
        <ComputerModal
          balance={hud.balance}
          day={hud.day}
          dailyEvent={hud.dailyEvent}
          dayRevenue={hud.dayRevenue}
          dayExpenses={hud.dayExpenses}
          prices={hud.prices}
          marketPrices={hud.marketPrices}
          wholesalePrices={hud.wholesalePrices}
          shelfStock={hud.shelfStockCounts}
          warehouseBoxes={hud.warehouseBoxCounts}
          dayProductSales={hud.dayProductSales}
          salesHistory={hud.salesHistory}
          shelves={hud.shelves}
          expansionLevel={hud.expansionLevel}
          storeLevel={hud.storeLevel}
          storeLevelCurrentXp={hud.storeLevelCurrentXp}
          storeLevelNextXp={hud.storeLevelNextXp}
          unlockedLicenses={hud.unlockedLicenses}
          warehouseStaff={hud.warehouseStaff}
          cleaningStaff={hud.cleaningStaff}
          cashierStaff={hud.cashierStaff}
          secondCheckoutOwned={hud.secondCheckoutOwned}
          dirtCount={hud.dirtCount}
          totalCustomersEntered={hud.totalCustomersEntered}
          storeName={hud.storeName}
          floorTheme={hud.floorTheme}
          wallTheme={hud.wallTheme}
          unlockedFloorThemes={hud.unlockedFloorThemes}
          unlockedWallThemes={hud.unlockedWallThemes}
          ownedDecorations={hud.ownedDecorations}
          activeDecorations={hud.activeDecorations}
          ambianceBonus={hud.ambianceBonus}
          onOrderBox={(pid) => engineRef.current?.orderBox(pid)}
          onOrderBoxes={(items) => engineRef.current?.orderBoxes(items) ?? false}
          onChangePrice={(pid, price) => engineRef.current?.setProductPrice(pid, price)}
          onBuyShelf={(tier, category) => engineRef.current?.buyShelf(tier, category)}
          onUpgradeShelf={(bayIndex, tier) => engineRef.current?.upgradeShelf(bayIndex, tier)}
          onStartMoveShelf={(bayIndex) => engineRef.current?.startMovingShelf(bayIndex)}
          onResetLayout={() => engineRef.current?.resetShelfLayout()}
          onBuySecondCheckout={() => engineRef.current?.buySecondCheckout()}
          onRenameStore={(name) => engineRef.current?.renameStore(name)}
          onFloorTheme={(themeId) => engineRef.current?.buyOrApplyFloorTheme(themeId)}
          onWallTheme={(themeId) => engineRef.current?.buyOrApplyWallTheme(themeId)}
          onDecoration={(decorationId) => engineRef.current?.buyOrToggleDecoration(decorationId)}
          onExpandStore={() => engineRef.current?.expandStore()}
          onUnlockLicense={(licenseId) => engineRef.current?.unlockLicense(licenseId)}
          onHireStaff={(staffId) => engineRef.current?.hireStaff(staffId)}
          onToggleStaff={(staffId) => engineRef.current?.toggleStaffActive(staffId)}
          onDismissStaff={(staffId) => engineRef.current?.dismissStaff(staffId)}
          onHireCleaningStaff={(staffId) => engineRef.current?.hireCleaningStaff(staffId)}
          onToggleCleaningStaff={(staffId) => engineRef.current?.toggleCleaningStaffActive(staffId)}
          onDismissCleaningStaff={(staffId) => engineRef.current?.dismissCleaningStaff(staffId)}
          onHireCashierStaff={(staffId) => engineRef.current?.hireCashierStaff(staffId)}
          onToggleCashierStaff={(staffId) => engineRef.current?.toggleCashierStaffActive(staffId)}
          onDismissCashierStaff={(staffId) => engineRef.current?.dismissCashierStaff(staffId)}
          onClose={() => engineRef.current?.closeModal(true)}
        />
      )}

      {/* Shelf Price Editor Modal */}
      {hud.activeModal === 'price' && hud.editingPriceProduct && (
        <PriceModal
          productId={hud.editingPriceProduct}
          initialPrice={hud.prices[hud.editingPriceProduct]}
          marketPrice={hud.marketPrices[hud.editingPriceProduct]}
          wholesaleBoxPrice={hud.wholesalePrices[hud.editingPriceProduct]}
          onSave={(pid, price) => engineRef.current?.setProductPrice(pid, price)}
          onClose={() => engineRef.current?.closeModal(true)}
        />
      )}

      {/* Cash Register Change Modal */}
      {hud.activeModal === 'cash_register' && hud.checkout.active && (
        <CashRegisterModal
          checkout={hud.checkout}
          onConfirm={() => engineRef.current?.confirmCashRegisterCheckout()}
          onClose={() => engineRef.current?.closeModal(true)}
        />
      )}

      {/* EDC / ATM Card Terminal Modal */}
      {hud.activeModal === 'card_terminal' && hud.checkout.active && (
        <CardTerminalModal
          checkout={hud.checkout}
          onConfirm={() => engineRef.current?.confirmCardTerminalCheckout()}
          onClose={() => engineRef.current?.closeModal(true)}
        />
      )}

      {/* Pause Menu Modal */}
      {hud.activeModal === 'paused' && (
        <PauseModal
          day={hud.day}
          minuteOfDay={hud.minuteOfDay}
          balance={hud.balance}
          storeRating={hud.storeRating}
          activeCustomersCount={hud.activeCustomersCount}
          activeSaveSlot={hud.activeSaveSlot}
          storeName={hud.storeName}
          muted={muted}
          musicEnabled={musicEnabled}
          graphicsQuality={hud.graphicsQuality}
          fpsLimit={hud.fpsLimit}
          touchSensitivity={hud.touchSensitivity}
          isFullscreen={isFullscreen}
          canFullscreen={canFullscreen}
          coop={hud.coop}
          onRenameStore={(name) => engineRef.current?.renameStore(name)}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onToggleFullscreen={() => void toggleFullscreen()}
          onChangeGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onChangeFpsLimit={(limit) => engineRef.current?.setFpsLimit(limit)}
          onChangeTouchSensitivity={(val) => engineRef.current?.setTouchSensitivity(val)}
          onResume={() => engineRef.current?.closeModal(true)}
          onReturnToLobby={() => engineRef.current?.returnToLobby()}
          onCloseDayEarly={() => engineRef.current?.closeDayEarly()}
          onResetStore={() => engineRef.current?.resetStore()}
          onLeaveCoop={() => engineRef.current?.leaveCoopToSolo()}
        />
      )}

      {/* End-of-Day Summary Modal */}
      {hud.activeModal === 'summary' && hud.daySummary && (
        <DaySummaryModal
          summary={hud.daySummary}
          minuteOfDay={hud.minuteOfDay}
          salesHistory={hud.salesHistory}
          onNextDay={() => engineRef.current?.nextDay()}
        />
      )}
    </main>
  );
}
