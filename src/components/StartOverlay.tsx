import { useEffect, useState } from 'react';
import { Gauge, Hand, HardDrive, Loader2, Maximize2, Minimize2, Monitor, Play, Store, Trash2, UserPlus, Users } from 'lucide-react';
import {
  FpsLimit,
  GraphicsQuality,
  MAX_TOUCH_SENSITIVITY,
  MIN_TOUCH_SENSITIVITY,
  SaveSlotId,
  SaveSlotSummary,
  formatRupiah,
} from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface StartOverlayProps {
  hasSavedProgress: boolean;
  activeSaveSlot: SaveSlotId;
  saveSlots: SaveSlotSummary[];
  storeName: string;
  savedDay: number;
  savedBalance: number;
  isTouchMode: boolean;
  graphicsQuality: GraphicsQuality;
  fpsLimit: FpsLimit;
  touchSensitivity: number;
  initialRoomCode?: string;
  isFullscreen: boolean;
  canFullscreen: boolean;
  onToggleFullscreen: () => void;
  onSelectSaveSlot: (slot: SaveSlotId) => void;
  onDeleteSaveSlot: (slot: SaveSlotId) => void;
  onRenameStore: (storeName: string, silent?: boolean) => void;
  onChangeGraphicsQuality: (quality: GraphicsQuality) => void;
  onChangeFpsLimit: (limit: FpsLimit) => void;
  onChangeTouchSensitivity: (value: number) => void;
  onStart: () => void;
  onHostCoop: (playerName: string) => Promise<{ ok: boolean; error?: string }>;
  onJoinCoop: (roomCode: string, playerName: string) => Promise<{ ok: boolean; error?: string }>;
}

const NAME_STORAGE_KEY = 'toko_segar_coop_player_name';

const QUALITY_OPTIONS: { id: GraphicsQuality; label: string }[] = [
  { id: 'low', label: 'Ringan' },
  { id: 'medium', label: 'Seimbang' },
  { id: 'high', label: 'Tajam HD' },
];

const FPS_OPTIONS: { value: FpsLimit; label: string; hint: string }[] = [
  { value: 30, label: '30', hint: 'Hemat baterai' },
  { value: 45, label: '45', hint: 'Stabil & ringan' },
  { value: 60, label: '60', hint: 'Mulus & optimal' },
  { value: 90, label: '90', hint: 'Layar 90Hz+' },
  { value: 0, label: 'Maks', hint: 'Sesuai layar' },
];

export function StartOverlay({
  hasSavedProgress,
  activeSaveSlot,
  saveSlots,
  storeName,
  savedDay,
  savedBalance,
  isTouchMode,
  graphicsQuality,
  fpsLimit,
  touchSensitivity,
  initialRoomCode = '',
  isFullscreen,
  canFullscreen,
  onToggleFullscreen,
  onSelectSaveSlot,
  onDeleteSaveSlot,
  onRenameStore,
  onChangeGraphicsQuality,
  onChangeFpsLimit,
  onChangeTouchSensitivity,
  onStart,
  onHostCoop,
  onJoinCoop,
}: StartOverlayProps) {
  const [mode, setMode] = useState<'solo' | 'coop'>(() =>
    initialRoomCode.trim().length > 0 ? 'coop' : 'solo'
  );
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem(NAME_STORAGE_KEY) || 'Pemain';
    } catch {
      return 'Pemain';
    }
  });
  const [draftStoreName, setDraftStoreName] = useState(storeName);
  const [storeSavedBadge, setStoreSavedBadge] = useState(false);
  const [roomCode, setRoomCode] = useState(() => {
    const fromUrl = initialRoomCode.trim().toUpperCase();
    if (fromUrl) return fromUrl;
    try {
      return (localStorage.getItem('toko_segar_last_coop_room') || '').trim().toUpperCase();
    } catch {
      return '';
    }
  });
  const [busyAction, setBusyAction] = useState<'host' | 'join' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<SaveSlotId | null>(null);

  const activeSlotSummary = saveSlots.find((s) => s.slot === activeSaveSlot);

  useEffect(() => {
    setDraftStoreName(storeName);
  }, [storeName, activeSaveSlot]);

  useEffect(() => {
    if (initialRoomCode.trim().length > 0) {
      setMode('coop');
      setRoomCode(initialRoomCode.trim().toUpperCase());
    }
  }, [initialRoomCode]);

  const persistName = (name: string) => {
    try {
      localStorage.setItem(NAME_STORAGE_KEY, name.trim() || 'Pemain');
    } catch {
      // Ignore storage errors
    }
  };

  const commitStoreName = (silent: boolean) => {
    onRenameStore(draftStoreName, silent);
    if (!silent) {
      setStoreSavedBadge(true);
      window.setTimeout(() => setStoreSavedBadge(false), 1600);
    }
  };

  const handleHost = async () => {
    if (busyAction) return;
    setErrorMessage(null);
    setBusyAction('host');
    commitStoreName(true);
    const finalName = playerName.trim() || 'Bos Toko';
    persistName(finalName);
    const res = await onHostCoop(finalName);
    if (!res.ok) {
      setErrorMessage(res.error || 'Gagal membuat room Co-op.');
    }
    setBusyAction(null);
  };

  const handleJoin = async () => {
    if (busyAction) return;
    setErrorMessage(null);
    const cleanCode = roomCode.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setErrorMessage('Masukkan kode room dari temanmu (contoh: AB12C).');
      return;
    }
    setBusyAction('join');
    const finalName = playerName.trim() || 'Staf Toko';
    persistName(finalName);
    const res = await onJoinCoop(cleanCode, finalName);
    if (!res.ok) {
      setErrorMessage(res.error || 'Gagal bergabung ke room Co-op.');
    }
    setBusyAction(null);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-950/80 p-3.5 sm:p-6 safe-overlay-bottom">
      <div className="max-h-[calc(100dvh-5.5rem)] sm:max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-700/60 bg-stone-900 p-4 sm:p-8 text-stone-100 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-emerald-400">
              Simulasi Supermarket First-Person 3D
            </div>
            <h1 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Toko Segar 3D
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton compact />
            {canFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-200 transition-colors hover:bg-stone-700 hover:text-white whitespace-nowrap shrink-0"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5 text-sky-400" />
                    <span>Keluar Penuh</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Layar Penuh</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-stone-300">
          Kelola stok rak, atur harga jual, pindai belanjaan pelanggan di kasir, atau buka toko bareng teman secara real-time di mode Co-op Online.
        </p>

        {/* 3 Save Slots Selector */}
        <div className="mt-4 rounded-xl border border-stone-800 bg-stone-950/60 p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
              <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
              <span>Slot Simpanan Toko</span>
            </span>
            <span className="text-[11px] text-stone-400">
              Pisahkan progres Solo &amp; Host Co-op
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {saveSlots.map((slotInfo) => {
              const isSelected = slotInfo.slot === activeSaveSlot;
              return (
                <div
                  key={slotInfo.slot}
                  className={`relative flex items-stretch rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-emerald-500/70 bg-emerald-950/35'
                      : 'border-stone-800 bg-stone-900/80 hover:border-stone-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteSlot(null);
                      onSelectSaveSlot(slotInfo.slot);
                    }}
                    className="flex min-h-[60px] flex-1 flex-col items-start justify-center px-3 py-2 text-left min-w-0"
                  >
                    <div className="flex w-full items-center justify-between gap-1.5">
                      <span
                        className={`text-xs font-bold ${
                          isSelected ? 'text-emerald-300' : 'text-stone-200'
                        }`}
                      >
                        Slot {slotInfo.slot}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-semibold text-emerald-400">
                          Dipilih
                        </span>
                      )}
                    </div>
                    {slotInfo.hasProgress ? (
                      <>
                        <div className="mt-0.5 w-full truncate text-[11px] font-medium text-white">
                          {slotInfo.storeName}
                        </div>
                        <div className="font-mono-num text-[10px] text-stone-400">
                          Hr {slotInfo.day} · {formatRupiah(slotInfo.balance)}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="mt-0.5 text-[11px] font-medium text-stone-400">
                          Slot Kosong
                        </div>
                        <div className="font-mono-num text-[10px] text-stone-500">
                          Toko Baru · Rp 500.000
                        </div>
                      </>
                    )}
                  </button>
                  {slotInfo.hasProgress && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteSlot((prev) =>
                          prev === slotInfo.slot ? null : slotInfo.slot
                        );
                      }}
                      aria-label={`Kosongkan Slot ${slotInfo.slot}`}
                      title={`Kosongkan Slot ${slotInfo.slot}`}
                      className="flex w-9 items-center justify-center rounded-r-xl border-l border-stone-800/80 text-stone-500 transition-colors hover:bg-rose-950/50 hover:text-rose-300 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {confirmDeleteSlot !== null && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-950/45 px-3 py-2 text-xs">
              <span className="text-rose-200">
                Hapus progres <strong>Slot {confirmDeleteSlot}</strong> dan jadikan toko baru?
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteSlot(null)}
                  className="min-h-[34px] rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:bg-stone-700"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteSaveSlot(confirmDeleteSlot);
                    setConfirmDeleteSlot(null);
                  }}
                  className="min-h-[34px] rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          )}

          {/* Store Name Input for Active Slot */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitStoreName(false);
            }}
            className="mt-2.5 border-t border-stone-800/80 pt-2.5"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="lobby-store-name"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200"
              >
                <Store className="h-3.5 w-3.5 text-amber-400" />
                <span>Nama Toko (Slot {activeSaveSlot})</span>
              </label>
              <span className="text-[10px] text-stone-400">
                {storeSavedBadge ? 'Nama tersimpan!' : 'Tampil di papan depan & kasir'}
              </span>
            </div>
            <div className="flex items-stretch gap-2">
              <input
                id="lobby-store-name"
                type="text"
                maxLength={22}
                value={draftStoreName}
                onChange={(e) => setDraftStoreName(e.target.value)}
                onBlur={() => {
                  if (draftStoreName.trim() && draftStoreName.trim() !== storeName) {
                    commitStoreName(true);
                  }
                }}
                placeholder="Contoh: MART BERKAH"
                className="h-10 min-w-0 flex-1 rounded-xl border border-stone-700 bg-stone-900 px-3 text-xs sm:text-sm font-semibold text-white placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-600/30 whitespace-nowrap shrink-0"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>

        {/* Mode Switcher */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-stone-800 bg-stone-950/70 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('solo');
              setErrorMessage(null);
            }}
            className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'solo'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-stone-400 hover:bg-stone-800/80 hover:text-stone-200'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            <span>Main Solo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('coop');
              setErrorMessage(null);
            }}
            className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'coop'
                ? 'bg-sky-600 text-white shadow'
                : 'text-stone-400 hover:bg-stone-800/80 hover:text-stone-200'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Co-op Online</span>
          </button>
        </div>

        {mode === 'solo' ? (
          <>
            {isTouchMode ? (
              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-stone-800 py-4 text-sm">
                <div>
                  <div className="font-semibold text-white">Analog Kiri</div>
                  <div className="text-xs text-stone-400">Berjalan di dalam toko</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Geser Layar</div>
                  <div className="text-xs text-stone-400">Lihat sekeliling</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Ketuk Objek / Tombol</div>
                  <div className="text-xs text-stone-400">Ambil, isi rak, pindai kasir</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Tombol Menu</div>
                  <div className="text-xs text-stone-400">Jeda, tutup buku & reset</div>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-stone-800 py-4 text-sm">
                <div>
                  <div className="font-semibold text-white">W A S D</div>
                  <div className="text-xs text-stone-400">Berjalan di dalam toko</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Mouse · Ctrl</div>
                  <div className="text-xs text-stone-400">Geser kamera · Ctrl: munculkan/sembunyikan panah</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Klik Kiri / R</div>
                  <div className="text-xs text-stone-400">Ambil kotak, isi/ambil rak, pindai kasir</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Tombol E</div>
                  <div className="text-xs text-stone-400">Buka komputer atau ubah harga rak</div>
                </div>
                <div>
                  <div className="font-semibold text-white">G / Klik Kanan</div>
                  <div className="text-xs text-stone-400">Taruh kotak ke lantai</div>
                </div>
                <div>
                  <div className="font-semibold text-white">P / ESC</div>
                  <div className="text-xs text-stone-400">Buka menu jeda & reset toko</div>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-stone-400">
                {hasSavedProgress ? (
                  <span>
                    Slot {activeSaveSlot}: Hari ke-{savedDay} ·{' '}
                    <span className="font-mono-num font-semibold text-emerald-400">
                      {formatRupiah(savedBalance)}
                    </span>
                  </span>
                ) : (
                  <span>
                    Slot {activeSaveSlot} (Baru) · Modal:{' '}
                    <span className="font-mono-num font-semibold text-emerald-400">
                      Rp 500.000
                    </span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  commitStoreName(true);
                  onStart();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{hasSavedProgress ? 'Lanjutkan Main' : 'Mulai Main'}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="mt-4 space-y-4 border-t border-stone-800 pt-4">
            <div>
              <label
                htmlFor="coop-player-name"
                className="block text-xs font-semibold text-stone-300"
              >
                Nama Karakter Kamu
              </label>
              <input
                id="coop-player-name"
                type="text"
                maxLength={18}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Masukkan nama..."
                className="mt-1.5 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-sky-500 focus:outline-none"
              />
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {errorMessage}
              </div>
            )}

            {/* Host Room Section */}
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white">
                    Buka Room Toko Sendiri (Host)
                  </div>
                  <div className="mt-0.5 text-xs text-stone-400">
                    {activeSlotSummary?.hasProgress
                      ? `Memakai Slot ${activeSaveSlot} (${activeSlotSummary.storeName} · Hari ke-${savedDay} · ${formatRupiah(savedBalance)}) · maks 6 pemain`
                      : `Memakai Slot ${activeSaveSlot} (Toko Baru) · hingga 6 teman`}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleHost}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {busyAction === 'host' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Users className="h-4 w-4" />
                  )}
                  <span>{busyAction === 'host' ? 'Membuat...' : 'Buat Room'}</span>
                </button>
              </div>
            </div>

            {/* Join Room Section */}
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4">
              <div className="text-sm font-semibold text-white">
                Gabung ke Room Teman
              </div>
              <div className="mt-0.5 text-xs text-stone-400">
                Masukkan kode 5 huruf/angka dari Host toko.
              </div>
              <div className="mt-3 flex items-stretch gap-2">
                <input
                  type="text"
                  maxLength={8}
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                    setErrorMessage(null);
                  }}
                  placeholder="Kode room (cth: K7M2P)"
                  className="font-mono-num min-w-0 flex-1 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-sm font-bold uppercase tracking-widest text-sky-300 placeholder:font-sans placeholder:tracking-normal placeholder:font-normal placeholder:text-stone-500 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleJoin}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {busyAction === 'join' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  <span>{busyAction === 'join' ? 'Masuk...' : 'Gabung'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Compact Graphics & FPS Settings */}
        <div className="mt-4 rounded-xl border border-stone-800 bg-stone-950/60 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
              <Monitor className="h-3.5 w-3.5 text-emerald-400" />
              <span>Grafis</span>
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {QUALITY_OPTIONS.map((opt) => {
                const active = graphicsQuality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeGraphicsQuality(opt.id)}
                    className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-emerald-500/60 bg-emerald-600/20 text-emerald-300'
                        : 'border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-stone-800/80 pt-2.5">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
                <Gauge className="h-3.5 w-3.5 text-sky-400" />
                <span>FPS</span>
              </span>
              <div className="text-[10px] text-stone-400">
                {FPS_OPTIONS.find((f) => f.value === fpsLimit)?.hint}
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {FPS_OPTIONS.map((opt) => {
                const active = fpsLimit === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeFpsLimit(opt.value)}
                    className={`min-h-[32px] min-w-[38px] rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-sky-500/60 bg-sky-600/20 text-sky-300'
                        : 'border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="border-t border-stone-800/80 pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
                <Hand className="h-3.5 w-3.5 text-amber-400" />
                <span>Sensitivitas Kamera Sentuh</span>
              </span>
              <span className="font-mono-num text-xs font-semibold text-amber-300">
                {touchSensitivity.toFixed(1)}x
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2.5">
              <input
                type="range"
                aria-label="Sensitivitas Kamera Sentuh"
                min={MIN_TOUCH_SENSITIVITY}
                max={MAX_TOUCH_SENSITIVITY}
                step={0.1}
                value={touchSensitivity}
                onChange={(e) => onChangeTouchSensitivity(Number(e.target.value))}
                className="h-7 min-w-0 flex-1 cursor-pointer accent-amber-400"
              />
              <div className="grid grid-cols-3 gap-1 shrink-0">
                {[
                  { label: 'Pelan', val: 0.6 },
                  { label: 'Normal', val: 1.0 },
                  { label: 'Cepat', val: 1.5 },
                ].map((preset) => {
                  const active = Math.abs(touchSensitivity - preset.val) < 0.05;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChangeTouchSensitivity(preset.val)}
                      className={`min-h-[32px] rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-amber-500/60 bg-amber-600/20 text-amber-300'
                          : 'border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
