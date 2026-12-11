import Peer, { DataConnection, util as peerUtil } from 'peerjs';
import {
  CleaningToolType,
  CoopPlayerInfo,
  CoopRole,
  CoopSimSnapshot,
  CoopStoreAction,
  CoopStoreSnapshot,
  HeldBoxState,
  ProductId,
} from '../types/game';
import { CoopRoomAuthority, generateRoomCode } from './coopAuthority';

export interface RoomJoinedPayload {
  roomCode: string;
  playerId: string;
  isHost: boolean;
  hostId: string;
  stateVersion: number;
  players: CoopPlayerInfo[];
  store: CoopStoreSnapshot;
  sim: CoopSimSnapshot;
}

export interface StoreEventPayload {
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
  storeXp?: number;
  players?: CoopPlayerInfo[];
}

export interface MultiplayerCallbacks {
  onJoined: (payload: RoomJoinedPayload) => void;
  onRoomError: (message: string) => void;
  onPlayerJoined: (player: CoopPlayerInfo, players: CoopPlayerInfo[]) => void;
  onPlayerLeft: (payload: {
    playerId: string;
    playerName: string;
    hostId: string;
    promotedHostId: string | null;
    players: CoopPlayerInfo[];
  }) => void;
  onPlayerMoved: (payload: {
    playerId: string;
    x: number;
    y: number;
    z: number;
    yaw: number;
    heldBox: HeldBoxState | null;
    heldTool?: CleaningToolType | null;
  }) => void;
  onStoreEvent: (payload: StoreEventPayload) => void;
  onStoreRejected: (reason: string) => void;
  onSimCustomerTook: (payload: {
    shelfIndex: number;
    slotIndex: number;
    productId: ProductId | null;
    count: number;
  }) => void;
  onSimSnapshot: (snapshot: CoopSimSnapshot) => void;
  onConnectionChange: (connected: boolean) => void;
}

type TransportMode = 'ws' | 'p2p';

const PEER_PREFIX = 'tokosegar3d-';
const EXTRA_STUN_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];
// Tight backpressure cap so stale positions/snapshots drop immediately on weak networks
// instead of queuing seconds of bufferbloat ahead of kasir/rak actions.
const VOLATILE_BACKPRESSURE_LIMIT = 16384;
const WS_VOLATILE_BACKPRESSURE_LIMIT = 24576;
// PeerJS `serialization: 'json'` enforces a hard 16,300-byte MTU without built-in chunking.
// Split any larger JSON payload (e.g. room:joined with full store/history or large sim:snapshot)
// into safe 6,000-char frames so large stores never silently fail to transmit.
const PEER_JSON_CHUNK_CHAR_LIMIT = 6000;

interface HostPeerEntry {
  playerId: string | null;
  conn: DataConnection;
  createdAt: number;
  lastHeardAt: number;
}

interface ChunkAssemblyState {
  parts: (string | undefined)[];
  received: number;
  total: number;
  createdAt: number;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private peer: Peer | null = null;
  private hostConnections = new Map<string, HostPeerEntry>();
  private guestConn: DataConnection | null = null;
  private authority: CoopRoomAuthority | null = null;
  private transportMode: TransportMode | null = null;
  private transportDetectPromise: Promise<TransportMode> | null = null;
  private hostStateProvider: (() => { store: CoopStoreSnapshot; sim: CoopSimSnapshot }) | null =
    null;

  private callbacks: MultiplayerCallbacks;
  private role: CoopRole = 'solo';
  private roomCode: string | null = null;
  private playerId: string | null = null;
  private playerName = 'Pemain';
  private pendingCreateStore: CoopStoreSnapshot | null = null;
  private pendingJoinCode: string | null = null;
  private lastMoveSentAt = 0;
  private lastSentX = Number.NaN;
  private lastSentY = Number.NaN;
  private lastSentZ = Number.NaN;
  private lastSentYaw = Number.NaN;
  private manualDisconnect = false;
  private reconnectTimer: number | null = null;
  private connectTimeoutTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private signalingReconnectTimer: number | null = null;
  private hostWatchdogTimer: number | null = null;
  private hostSignalingDownSince = 0;
  private hostSignalingRetryCount = 0;
  private wsReconnectAttempts = 0;
  private chunkSeq = 0;
  private lastPongAt = 0;
  private p2pReconnectAttempts = 0;
  private rttMs = 0;
  private lastVolatileDropAt = 0;
  private lastWsSyncSentAt = 0;
  private lastWsSyncActiveId: string | null = null;

  constructor(callbacks: MultiplayerCallbacks) {
    this.callbacks = callbacks;

    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', this.handleWindowUnload);
      window.addEventListener('beforeunload', this.handleWindowUnload);
    }
  }

  private handleWindowUnload = () => {
    if (this.isActiveCoop()) {
      this.leaveRoom();
    }
  };

  public getRole(): CoopRole {
    return this.role;
  }

  public getRoomCode(): string | null {
    return this.roomCode;
  }

  public getPlayerId(): string | null {
    return this.playerId;
  }

  public getPlayerName(): string {
    return this.playerName;
  }

  public setHostStateProvider(
    provider: (() => { store: CoopStoreSnapshot; sim: CoopSimSnapshot }) | null
  ) {
    this.hostStateProvider = provider;
  }

  public isConnected(): boolean {
    if (this.transportMode === 'p2p') {
      if (this.role === 'host') {
        return this.authority !== null && !this.manualDisconnect;
      }
      if (this.role === 'guest') {
        return this.guestConn !== null && this.guestConn.open;
      }
      return false;
    }
    if (this.role === 'host' && this.roomCode && !this.manualDisconnect) {
      return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    }
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  public isActiveCoop(): boolean {
    return this.role !== 'solo' && this.roomCode !== null;
  }

  public getRttMs(): number {
    return Math.round(this.rttMs);
  }

  private getMaxHostBufferedAmount(): number {
    if (this.transportMode === 'p2p') {
      let maxBuffered = 0;
      this.hostConnections.forEach((entry) => {
        if (!entry.playerId || !entry.conn.open) return;
        const dc = (entry.conn as unknown as { dataChannel?: RTCDataChannel }).dataChannel;
        if (dc && dc.bufferedAmount > maxBuffered) {
          maxBuffered = dc.bufferedAmount;
        }
      });
      return maxBuffered;
    }
    return this.ws ? this.ws.bufferedAmount : 0;
  }

  private getActiveBufferedAmount(): number {
    if (this.role === 'host') {
      return this.getMaxHostBufferedAmount();
    }
    if (this.transportMode === 'p2p' && this.guestConn?.open) {
      const dc = (this.guestConn as unknown as { dataChannel?: RTCDataChannel }).dataChannel;
      return dc ? dc.bufferedAmount : 0;
    }
    return this.ws ? this.ws.bufferedAmount : 0;
  }

  public getRecommendedSimInterval(): number {
    const buffered = this.getMaxHostBufferedAmount();
    const recentlyDropped = performance.now() - this.lastVolatileDropAt < 1800;
    if (buffered > 8192 || recentlyDropped) return 0.34;
    if (buffered > 3072 || this.rttMs > 220) return 0.24;
    return 0.15;
  }

  private getRecommendedMoveIntervalMs(): number {
    const buffered = this.getActiveBufferedAmount();
    const recentlyDropped = performance.now() - this.lastVolatileDropAt < 1500;
    if (buffered > 6144 || recentlyDropped || this.rttMs > 210) return 95;
    if (buffered > 2560 || this.rttMs > 120) return 75;
    return 55;
  }

  private getConfiguredWsUrl(): string {
    const raw = (import.meta.env.VITE_WS_URL || '').trim();
    if (!raw) return '';

    let normalized = raw;
    if (normalized.startsWith('https://')) {
      normalized = 'wss://' + normalized.slice('https://'.length);
    } else if (normalized.startsWith('http://')) {
      normalized = 'ws://' + normalized.slice('http://'.length);
    } else if (!normalized.startsWith('wss://') && !normalized.startsWith('ws://')) {
      const isLocal = normalized.startsWith('localhost') || normalized.startsWith('127.0.0.1');
      normalized = `${isLocal ? 'ws' : 'wss'}://${normalized}`;
    }

    try {
      const url = new URL(normalized);
      if (!url.pathname || url.pathname === '/') {
        url.pathname = '/ws';
      }
      return url.toString();
    } catch {
      return normalized.endsWith('/ws') ? normalized : `${normalized.replace(/\/+$/, '')}/ws`;
    }
  }

  private getWsUrl(): string {
    const configured = this.getConfiguredWsUrl();
    if (configured) return configured;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  private async resolveTransport(): Promise<TransportMode> {
    if (this.transportMode) return this.transportMode;
    if (this.getConfiguredWsUrl()) {
      this.transportMode = 'ws';
      return 'ws';
    }
    if (this.transportDetectPromise) {
      return this.transportDetectPromise;
    }

    this.transportDetectPromise = (async () => {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 900);
        const res = await fetch('/api/health', {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });
        window.clearTimeout(timer);
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as { ok?: boolean };
          if (data && data.ok === true) {
            this.transportMode = 'ws';
            return 'ws';
          }
        }
      } catch {
        // Static hosting (e.g. Netlify) without Node backend
      }
      this.transportMode = 'p2p';
      return 'p2p';
    })();

    return this.transportDetectPromise;
  }

  // ==================== WEBSOCKET TRANSPORT ====================

  private connectSocket(onOpenPayload: () => void, preserveRoomState = false) {
    this.clearTimers();
    this.manualDisconnect = false;
    this.cleanupConnectionsOnly(preserveRoomState);

    const ws = new WebSocket(this.getWsUrl());
    this.ws = ws;

    ws.onopen = () => {
      this.lastPongAt = Date.now();
      this.wsReconnectAttempts = 0;
      this.callbacks.onConnectionChange(true);
      onOpenPayload();

      let lastWsTick = Date.now();
      this.heartbeatTimer = window.setInterval(() => {
        if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
        const now = Date.now();
        if (now - lastWsTick > 18000) {
          this.lastPongAt = Math.max(this.lastPongAt, now - 16000);
        }
        lastWsTick = now;
        if (now - this.lastPongAt > 42000) {
          try {
            ws.close();
          } catch {
            // ignore
          }
          return;
        }
        this.sendRaw({ type: 'ping', t: now });
      }, 12000);
    };

    ws.onmessage = (event) => {
      this.lastPongAt = Date.now();
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (msg.type === 'pong') {
        if (typeof msg.t === 'number') {
          const sample = Math.max(0, Math.min(3000, Date.now() - msg.t));
          this.rttMs = this.rttMs === 0 ? sample : this.rttMs * 0.65 + sample * 0.35;
        }
        return;
      }
      this.handleIncomingServerMessage(msg);
    };

    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.clearHeartbeat();
      this.callbacks.onConnectionChange(false);
      if (this.manualDisconnect || !this.roomCode || this.role === 'solo') return;

      const savedCode = this.roomCode;
      const savedRole = this.role;
      const savedPlayerId = this.playerId;

      if (this.wsReconnectAttempts >= 10) {
        this.callbacks.onRoomError(
          savedRole === 'host'
            ? 'Koneksi ke server Co-op terputus terlalu lama.'
            : 'Koneksi ke server room terputus.'
        );
        return;
      }
      this.wsReconnectAttempts += 1;
      const delayMs = Math.min(5000, 1200 + this.wsReconnectAttempts * 500);

      this.clearReconnectTimer();
      this.reconnectTimer = window.setTimeout(() => {
        if (this.manualDisconnect || !savedCode || this.role !== savedRole) return;
        if (savedRole === 'host') {
          const snapshotState = this.hostStateProvider?.();
          this.connectSocket(() => {
            this.sendRaw({
              type: 'room:rehost',
              roomCode: savedCode,
              playerId: savedPlayerId,
              playerName: this.playerName,
              store: snapshotState?.store ?? this.pendingCreateStore,
              sim: snapshotState?.sim,
            });
          }, true);
        } else {
          this.connectSocket(() => {
            this.sendRaw({
              type: 'room:join',
              roomCode: savedCode,
              playerName: this.playerName,
              reconnectPlayerId: savedPlayerId ?? undefined,
            });
          }, true);
        }
      }, delayMs);
    };

    ws.onerror = () => {
      if (!this.roomCode) {
        this.callbacks.onRoomError('Gagal menghubungi server multiplayer.');
      }
    };
  }

  private handleIncomingServerMessage(msg: Record<string, unknown>) {
    const type = String(msg.type || '');
    switch (type) {
      case 'room:joined': {
        const payload = msg as unknown as RoomJoinedPayload;
        this.roomCode = payload.roomCode;
        this.playerId = payload.playerId;
        this.role = payload.isHost ? 'host' : 'guest';
        this.pendingCreateStore = null;
        this.pendingJoinCode = null;
        this.p2pReconnectAttempts = 0;
        this.wsReconnectAttempts = 0;
        try {
          localStorage.setItem('toko_segar_last_coop_room', payload.roomCode);
        } catch {
          // ignore
        }
        this.callbacks.onJoined(payload);
        break;
      }
      case 'room:error': {
        this.callbacks.onRoomError(String(msg.message || 'Gagal terhubung ke room.'));
        break;
      }
      case 'player:joined': {
        this.callbacks.onPlayerJoined(
          msg.player as CoopPlayerInfo,
          msg.players as CoopPlayerInfo[]
        );
        break;
      }
      case 'player:left': {
        const leftPayload = msg as unknown as {
          playerId: string;
          playerName: string;
          hostId: string;
          promotedHostId: string | null;
          players: CoopPlayerInfo[];
        };
        if (leftPayload.promotedHostId && leftPayload.promotedHostId === this.playerId) {
          this.role = 'host';
        }
        this.callbacks.onPlayerLeft(leftPayload);
        break;
      }
      case 'player:moved': {
        this.callbacks.onPlayerMoved(
          msg as unknown as {
            playerId: string;
            x: number;
            y: number;
            z: number;
            yaw: number;
            heldBox: HeldBoxState | null;
            heldTool?: CleaningToolType | null;
          }
        );
        break;
      }
      case 'store:event': {
        this.callbacks.onStoreEvent(msg as unknown as StoreEventPayload);
        break;
      }
      case 'store:rejected': {
        this.callbacks.onStoreRejected(String(msg.reason || 'Aksi ditolak server.'));
        break;
      }
      case 'sim:customer_took': {
        this.callbacks.onSimCustomerTook(
          msg as unknown as {
            shelfIndex: number;
            slotIndex: number;
            productId: ProductId | null;
            count: number;
          }
        );
        break;
      }
      case 'sim:snapshot': {
        if (msg.snapshot) {
          this.callbacks.onSimSnapshot(msg.snapshot as CoopSimSnapshot);
        }
        break;
      }
    }
  }

  // ==================== PEERJS WEBRTC P2P TRANSPORT (NETLIFY) ====================

  private createPeerInstance(peerId?: string): Peer {
    const defaultServers = (peerUtil?.defaultConfig?.iceServers ?? []) as RTCIceServer[];
    const options = {
      debug: 0,
      secure: window.location.protocol === 'https:',
      config: {
        ...peerUtil?.defaultConfig,
        iceCandidatePoolSize: 2,
        iceServers: [...EXTRA_STUN_SERVERS, ...defaultServers],
      },
    };
    return peerId ? new Peer(peerId, options) : new Peer(options);
  }

  private isChannelCongested(conn: DataConnection): boolean {
    const dc = (conn as unknown as { dataChannel?: RTCDataChannel }).dataChannel;
    return dc !== undefined && dc.bufferedAmount > VOLATILE_BACKPRESSURE_LIMIT;
  }

  private sendPeerJson(conn: DataConnection, payload: unknown, volatile = false) {
    if (!conn.open) return;
    if (volatile && this.isChannelCongested(conn)) {
      this.lastVolatileDropAt = performance.now();
      return;
    }
    try {
      const serialized = JSON.stringify(payload);
      if (serialized.length <= PEER_JSON_CHUNK_CHAR_LIMIT) {
        conn.send(payload);
        return;
      }
      if (volatile && serialized.length > 48000) {
        this.lastVolatileDropAt = performance.now();
        return;
      }
      const chunkId = `${Date.now().toString(36)}_${++this.chunkSeq}`;
      const total = Math.ceil(serialized.length / PEER_JSON_CHUNK_CHAR_LIMIT);
      for (let idx = 0; idx < total; idx++) {
        if (!conn.open) return;
        const part = serialized.slice(
          idx * PEER_JSON_CHUNK_CHAR_LIMIT,
          (idx + 1) * PEER_JSON_CHUNK_CHAR_LIMIT
        );
        conn.send({
          __pChunkId: chunkId,
          __pIdx: idx,
          __pTotal: total,
          __pData: part,
        });
      }
    } catch {
      // Ignore send errors on closing channel
    }
  }

  private createPeerChunkDecoder(onMessage: (msg: Record<string, unknown>) => void) {
    const chunkBuffers = new Map<string, ChunkAssemblyState>();
    return (raw: unknown) => {
      if (!raw || typeof raw !== 'object') return;
      const msg = raw as Record<string, unknown>;
      if (typeof msg.__pChunkId === 'string') {
        const chunkId = msg.__pChunkId;
        const idx = Number(msg.__pIdx);
        const total = Number(msg.__pTotal);
        const data = typeof msg.__pData === 'string' ? msg.__pData : '';
        if (!Number.isInteger(idx) || !Number.isInteger(total) || total <= 0 || idx < 0 || idx >= total) {
          return;
        }
        const now = Date.now();
        if (chunkBuffers.size > 8) {
          chunkBuffers.forEach((buf, key) => {
            if (now - buf.createdAt > 15000) chunkBuffers.delete(key);
          });
        }
        let entry = chunkBuffers.get(chunkId);
        if (!entry) {
          entry = {
            parts: new Array<string | undefined>(total),
            received: 0,
            total,
            createdAt: now,
          };
          chunkBuffers.set(chunkId, entry);
        }
        if (entry.parts[idx] === undefined) {
          entry.parts[idx] = data;
          entry.received += 1;
        }
        if (entry.received >= entry.total) {
          chunkBuffers.delete(chunkId);
          try {
            const parsed = JSON.parse(entry.parts.join('')) as Record<string, unknown>;
            if (parsed && typeof parsed === 'object') {
              onMessage(parsed);
            }
          } catch {
            // Ignore malformed chunked payload
          }
        }
        return;
      }
      onMessage(msg);
    };
  }

  private broadcastP2P(payload: unknown, excludePeerConnId?: string, volatile = false) {
    this.hostConnections.forEach((entry, connKey) => {
      if (excludePeerConnId && connKey === excludePeerConnId) return;
      if (entry.playerId && entry.conn.open) {
        this.sendPeerJson(entry.conn, payload, volatile);
      }
    });
  }

  private countOpenHostConnections(): number {
    let openCount = 0;
    this.hostConnections.forEach((entry) => {
      if (entry.conn.open) {
        openCount += 1;
      }
    });
    return openCount;
  }

  private startHostP2P(playerName: string, store: CoopStoreSnapshot, attempt = 0) {
    this.clearTimers();
    this.manualDisconnect = false;
    this.cleanupConnectionsOnly();

    if (attempt >= 5) {
      this.callbacks.onRoomError('Gagal membuat kode room unik. Silakan coba lagi.');
      return;
    }

    const code = generateRoomCode();
    const peerId = `${PEER_PREFIX}${code}`;
    const peer = this.createPeerInstance(peerId);
    this.peer = peer;
    this.hostSignalingDownSince = 0;
    this.hostSignalingRetryCount = 0;

    let opened = false;
    this.connectTimeoutTimer = window.setTimeout(() => {
      if (!opened && this.peer === peer) {
        this.cleanupConnectionsOnly();
        this.callbacks.onRoomError(
          'Koneksi ke server sinyal Co-op timeout. Periksa koneksi internetmu lalu coba lagi.'
        );
      }
    }, 12000);

    const bindHostPeer = (activePeer: Peer, initiallyOpened: boolean) => {
      let peerOpened = initiallyOpened;

      activePeer.on('open', () => {
        if (this.peer !== activePeer) return;
        this.clearSignalingReconnect();
        this.hostSignalingDownSince = 0;
        this.hostSignalingRetryCount = 0;
        if (peerOpened) {
          // Recovered signaling WebSocket after a transient disconnect
          return;
        }
        peerOpened = true;
        opened = true;
        this.clearConnectTimeout();

        if (!this.authority) {
          const authority = new CoopRoomAuthority(code, playerName, store);
          this.authority = authority;
          this.roomCode = code;
          this.playerId = authority.hostId;
          this.role = 'host';
          this.pendingCreateStore = null;
          try {
            localStorage.setItem('toko_segar_last_coop_room', code);
          } catch {
            // ignore
          }

          this.callbacks.onConnectionChange(true);
          this.callbacks.onJoined({
            roomCode: code,
            playerId: authority.hostId,
            isHost: true,
            hostId: authority.hostId,
            stateVersion: authority.stateVersion,
            players: authority.getPlayers(),
            store: authority.store,
            sim: authority.sim,
          });
        }
        this.startHostWatchdog(code);
      });

      activePeer.on('connection', (conn) => {
        if (this.peer !== activePeer || !this.authority) {
          conn.close();
          return;
        }
        this.attachHostGuestConnection(conn);
      });

      activePeer.on('disconnected', () => {
        if (this.manualDisconnect || this.peer !== activePeer) return;
        if (this.hostSignalingDownSince === 0) {
          this.hostSignalingDownSince = Date.now();
        }
        this.scheduleHostSignalingRetry(code);
      });

      activePeer.on('error', (err) => {
        if (this.peer !== activePeer) return;
        if (err.type === 'unavailable-id' && !opened) {
          this.cleanupConnectionsOnly();
          this.startHostP2P(playerName, store, attempt + 1);
          return;
        }
        if (!opened) {
          this.clearConnectTimeout();
          this.cleanupConnectionsOnly();
          this.callbacks.onRoomError(
            'Gagal membuka room Co-op Online. Pastikan koneksi internet aktif dan coba lagi.'
          );
          return;
        }
        // After room is already live, NEVER abandon the room on signaling glitches.
        // Mark signaling down and let retry/watchdog recover or reclaim the same room code.
        if (!this.manualDisconnect) {
          if (this.hostSignalingDownSince === 0) {
            this.hostSignalingDownSince = Date.now();
          }
          this.scheduleHostSignalingRetry(code);
        }
      });
    };

    bindHostPeer(peer, false);
  }

  private recreateHostSignalingPeer(code: string) {
    if (this.manualDisconnect || this.role !== 'host' || !this.authority) return;
    if (this.countOpenHostConnections() > 0 && this.peer && !this.peer.destroyed) {
      // Never kill active P2P DataConnections just to reset signaling
      return;
    }

    const oldPeer = this.peer;
    this.peer = null;
    if (oldPeer) {
      try {
        oldPeer.destroy();
      } catch {
        // Ignore
      }
    }

    const peerId = `${PEER_PREFIX}${code}`;
    const freshPeer = this.createPeerInstance(peerId);
    this.peer = freshPeer;
    this.hostSignalingRetryCount = 0;

    freshPeer.on('open', () => {
      if (this.peer !== freshPeer) return;
      this.clearSignalingReconnect();
      this.hostSignalingDownSince = 0;
      this.hostSignalingRetryCount = 0;
    });

    freshPeer.on('connection', (conn) => {
      if (this.peer !== freshPeer || !this.authority) {
        conn.close();
        return;
      }
      this.attachHostGuestConnection(conn);
    });

    freshPeer.on('disconnected', () => {
      if (this.manualDisconnect || this.peer !== freshPeer) return;
      if (this.hostSignalingDownSince === 0) {
        this.hostSignalingDownSince = Date.now();
      }
      this.scheduleHostSignalingRetry(code);
    });

    freshPeer.on('error', () => {
      if (this.manualDisconnect || this.peer !== freshPeer) return;
      if (this.hostSignalingDownSince === 0) {
        this.hostSignalingDownSince = Date.now();
      }
      this.scheduleHostSignalingRetry(code);
    });
  }

  private scheduleHostSignalingRetry(code: string) {
    if (this.manualDisconnect || this.role !== 'host' || !this.authority) return;
    if (this.signalingReconnectTimer !== null) return;

    const runAttempt = () => {
      this.signalingReconnectTimer = null;
      if (this.manualDisconnect || this.role !== 'host' || !this.authority) return;
      const peer = this.peer;

      if (!peer || peer.destroyed) {
        this.recreateHostSignalingPeer(code);
        this.signalingReconnectTimer = window.setTimeout(runAttempt, 5000);
        return;
      }

      if (peer.open && !peer.disconnected) {
        this.hostSignalingDownSince = 0;
        this.hostSignalingRetryCount = 0;
        return;
      }

      this.hostSignalingRetryCount += 1;
      const downElapsed = this.hostSignalingDownSince > 0 ? Date.now() - this.hostSignalingDownSince : 0;

      // If PeerJS signaling got wedged (e.g. unavailable-id loop or hung WS) and no guest is
      // currently attached, replace the signaling Peer cleanly using the exact same room code.
      if (
        this.countOpenHostConnections() === 0 &&
        (this.hostSignalingRetryCount >= 3 || downElapsed > 15000)
      ) {
        this.recreateHostSignalingPeer(code);
        this.signalingReconnectTimer = window.setTimeout(runAttempt, 5000);
        return;
      }

      if (peer.disconnected && !peer.destroyed) {
        try {
          peer.reconnect();
        } catch {
          // Will retry on next tick
        }
      }

      this.signalingReconnectTimer = window.setTimeout(runAttempt, 4500);
    };

    const peer = this.peer;
    if (peer && peer.disconnected && !peer.destroyed) {
      try {
        peer.reconnect();
      } catch {
        // Ignore immediate failure
      }
    }
    this.signalingReconnectTimer = window.setTimeout(runAttempt, 4500);
  }

  private startHostWatchdog(code: string) {
    this.clearHostWatchdog();
    this.hostWatchdogTimer = window.setInterval(() => {
      if (this.manualDisconnect || this.role !== 'host' || !this.authority) {
        this.clearHostWatchdog();
        return;
      }

      const now = Date.now();
      // Sweep truly dead/abandoned DataConnections so ghost guests never consume player slots
      this.hostConnections.forEach((entry, connKey) => {
        const silentTooLong = entry.playerId !== null && now - entry.lastHeardAt > 48000;
        const stuckOpening = !entry.conn.open && now - entry.createdAt > 18000;
        if (silentTooLong || stuckOpening) {
          this.removeHostGuestEntry(connKey);
          try {
            entry.conn.close();
          } catch {
            // ignore
          }
        }
      });

      const peer = this.peer;
      if (!peer || peer.destroyed || peer.disconnected || !peer.open) {
        if (this.hostSignalingDownSince === 0) {
          this.hostSignalingDownSince = now;
        }
        this.scheduleHostSignalingRetry(code);
      } else {
        this.hostSignalingDownSince = 0;
        this.hostSignalingRetryCount = 0;
      }
    }, 6000);
  }

  private removeHostGuestEntry(connKey: string) {
    const entry = this.hostConnections.get(connKey);
    if (!entry) return;
    this.hostConnections.delete(connKey);

    if (!entry.playerId || !this.authority) return;
    const removed = this.authority.removePlayer(entry.playerId);
    if (!removed.removedPlayer) return;

    if (removed.dropCrateEvent) {
      this.broadcastP2P({
        type: 'store:event',
        ...removed.dropCrateEvent,
      });
      this.callbacks.onStoreEvent(removed.dropCrateEvent);
    }

    const leftPayload = {
      playerId: removed.removedPlayer.id,
      playerName: removed.removedPlayer.name,
      hostId: this.authority.hostId,
      promotedHostId: null,
      players: removed.players,
    };
    this.broadcastP2P({ type: 'player:left', ...leftPayload });
    this.callbacks.onPlayerLeft(leftPayload);
  }

  private attachHostGuestConnection(conn: DataConnection) {
    const connKey = conn.connectionId || `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = Date.now();
    this.hostConnections.set(connKey, {
      playerId: null,
      conn,
      createdAt: now,
      lastHeardAt: now,
    });

    const cleanupGuest = () => {
      this.removeHostGuestEntry(connKey);
    };

    const monitorIceState = () => {
      const pc = (conn as unknown as { peerConnection?: RTCPeerConnection }).peerConnection;
      if (!pc) return;
      pc.addEventListener('iceconnectionstatechange', () => {
        if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed') {
          cleanupGuest();
        }
      });
    };

    conn.on('open', () => {
      const entry = this.hostConnections.get(connKey);
      if (entry) entry.lastHeardAt = Date.now();
      monitorIceState();
    });

    const handleGuestMessage = this.createPeerChunkDecoder((msg) => {
      if (!this.authority) return;
      const currentEntry = this.hostConnections.get(connKey);
      if (currentEntry) currentEntry.lastHeardAt = Date.now();
      const type = String(msg.type || '');

      if (type === 'ping') {
        this.sendPeerJson(conn, { type: 'pong', t: msg.t });
        return;
      }

      if (type === 'room:join') {
        const guestName = String(msg.playerName || 'Staf Toko');
        const reconnectPlayerId =
          typeof msg.reconnectPlayerId === 'string' ? msg.reconnectPlayerId : '';
        const existingRebind = reconnectPlayerId
          ? this.authority.getPlayer(reconnectPlayerId)
          : undefined;

        if (existingRebind && !existingRebind.isHost) {
          // Seamless reconnect: detach the stale DataConnection without kicking the player
          for (const [oldKey, oldEntry] of Array.from(this.hostConnections.entries())) {
            if (oldKey !== connKey && oldEntry.playerId === existingRebind.id) {
              this.hostConnections.delete(oldKey);
              try {
                oldEntry.conn.close();
              } catch {
                // Ignore
              }
            }
          }
          const entry = this.hostConnections.get(connKey);
          if (entry) entry.playerId = existingRebind.id;
          this.sendPeerJson(conn, {
            type: 'room:joined',
            roomCode: this.authority.code,
            playerId: existingRebind.id,
            isHost: false,
            hostId: this.authority.hostId,
            stateVersion: this.authority.stateVersion,
            players: this.authority.getPlayers(),
            store: this.authority.store,
            sim: this.authority.sim,
          });
          return;
        }

        // Sweep any dead closed connections before checking MAX_PLAYERS_PER_ROOM
        this.hostConnections.forEach((otherEntry, otherKey) => {
          if (otherKey !== connKey && !otherEntry.conn.open && Date.now() - otherEntry.createdAt > 5000) {
            this.removeHostGuestEntry(otherKey);
          }
        });

        const res = this.authority.addGuest(guestName);
        if (!res.ok) {
          this.sendPeerJson(conn, { type: 'room:error', message: res.reason });
          window.setTimeout(() => {
            try {
              conn.close();
            } catch {
              // Ignore
            }
          }, 150);
          return;
        }

        const entry = this.hostConnections.get(connKey);
        if (entry) entry.playerId = res.player.id;

        const players = this.authority.getPlayers();
        this.sendPeerJson(conn, {
          type: 'room:joined',
          roomCode: this.authority.code,
          playerId: res.player.id,
          isHost: false,
          hostId: this.authority.hostId,
          stateVersion: this.authority.stateVersion,
          players,
          store: this.authority.store,
          sim: this.authority.sim,
        });

        this.broadcastP2P(
          {
            type: 'player:joined',
            player: res.player,
            players,
          },
          connKey
        );
        this.callbacks.onPlayerJoined(res.player, players);
        return;
      }

      const entry = this.hostConnections.get(connKey);
      const guestId = entry?.playerId;
      if (!guestId) return;

      if (type === 'room:leave') {
        cleanupGuest();
        try {
          conn.close();
        } catch {
          // Ignore
        }
        return;
      }

      if (type === 'player:move') {
        const updated = this.authority.updatePlayerMove(
          guestId,
          Number(msg.x) || 0,
          Number(msg.y) || 1.65,
          Number(msg.z) || 0,
          Number(msg.yaw) || 0
        );
        if (!updated) return;
        const movePayload = {
          playerId: updated.id,
          x: updated.x,
          y: updated.y,
          z: updated.z,
          yaw: updated.yaw,
          heldBox: updated.heldBox,
          heldTool: updated.heldTool ?? null,
        };
        this.broadcastP2P({ type: 'player:moved', ...movePayload }, connKey, true);
        this.callbacks.onPlayerMoved(movePayload);
        return;
      }

      if (type === 'store:action') {
        const res = this.authority.applyAction(guestId, msg.action as CoopStoreAction);
        if (!res.ok) {
          this.sendPeerJson(conn, { type: 'store:rejected', reason: res.reason });
          return;
        }
        this.broadcastP2P({ type: 'store:event', ...res.event });
        this.callbacks.onStoreEvent(res.event);
      }
    });

    conn.on('data', handleGuestMessage);
    conn.on('close', cleanupGuest);
    conn.on('error', () => {
      if (!conn.open) {
        cleanupGuest();
      }
    });
  }

  private scheduleGuestP2PReconnect(cleanCode: string): boolean {
    if (this.manualDisconnect || this.role !== 'guest' || this.roomCode !== cleanCode) {
      return false;
    }
    if (this.p2pReconnectAttempts >= 12) {
      return false;
    }
    this.p2pReconnectAttempts += 1;
    const delayMs = Math.min(5000, 1100 + this.p2pReconnectAttempts * 450);
    this.clearReconnectTimer();
    this.reconnectTimer = window.setTimeout(() => {
      if (!this.manualDisconnect && this.role === 'guest' && this.roomCode === cleanCode) {
        this.startGuestP2P(cleanCode, this.playerName, this.playerId);
      }
    }, delayMs);
    return true;
  }

  private startGuestP2P(
    roomCode: string,
    playerName: string,
    reconnectPlayerId: string | null = null
  ) {
    this.clearTimers();
    this.manualDisconnect = false;
    this.cleanupConnectionsOnly(Boolean(reconnectPlayerId && this.role === 'guest'));

    const cleanCode = roomCode.trim().toUpperCase();
    const targetPeerId = `${PEER_PREFIX}${cleanCode}`;
    const isReconnecting = Boolean(reconnectPlayerId && this.role === 'guest' && this.roomCode === cleanCode);
    let joined = false;

    const peer = this.createPeerInstance();
    this.peer = peer;

    this.connectTimeoutTimer = window.setTimeout(() => {
      if (!joined && this.peer === peer) {
        this.cleanupConnectionsOnly(isReconnecting);
        if (isReconnecting && this.scheduleGuestP2PReconnect(cleanCode)) {
          return;
        }
        this.callbacks.onRoomError(
          `Tidak dapat terhubung ke room "${cleanCode}". Pastikan Host masih aktif di dalam toko.`
        );
      }
    }, 15000);

    peer.on('open', () => {
      if (this.peer !== peer) return;
      const conn = peer.connect(targetPeerId, {
        reliable: true,
        serialization: 'json',
      });
      this.guestConn = conn;

      conn.on('open', () => {
        if (this.guestConn !== conn) return;
        this.lastPongAt = Date.now();
        this.sendPeerJson(conn, {
          type: 'room:join',
          roomCode: cleanCode,
          playerName,
          reconnectPlayerId: isReconnecting ? reconnectPlayerId : undefined,
        });

        let lastHeartbeatTick = Date.now();
        this.heartbeatTimer = window.setInterval(() => {
          if (this.guestConn !== conn || !conn.open) return;
          const now = Date.now();
          // If the browser throttled timers (tab sleep / CPU hitch), grant a grace window
          // and probe immediately instead of kicking the player on wake-up.
          if (now - lastHeartbeatTick > 7000) {
            this.lastPongAt = Math.max(this.lastPongAt, now - 14000);
          }
          lastHeartbeatTick = now;

          if (now - this.lastPongAt > 42000) {
            try {
              conn.close();
            } catch {
              // Ignore
            }
            return;
          }
          // Non-volatile ping so weak-network congestion never drops heartbeats
          this.sendPeerJson(conn, { type: 'ping', t: now }, false);
        }, 3000);

        const pc = (conn as unknown as { peerConnection?: RTCPeerConnection }).peerConnection;
        if (pc) {
          pc.addEventListener('iceconnectionstatechange', () => {
            if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed') {
              try {
                conn.close();
              } catch {
                // Ignore
              }
            }
          });
        }
      });

      const handleHostMessage = this.createPeerChunkDecoder((msg) => {
        this.lastPongAt = Date.now();
        if (msg.type === 'pong') {
          this.p2pReconnectAttempts = 0;
          if (typeof msg.t === 'number') {
            const sample = Math.max(0, Math.min(3000, Date.now() - msg.t));
            this.rttMs = this.rttMs === 0 ? sample : this.rttMs * 0.65 + sample * 0.35;
          }
          return;
        }

        if (msg.type === 'room:joined') {
          joined = true;
          this.p2pReconnectAttempts = 0;
          this.clearConnectTimeout();
          this.callbacks.onConnectionChange(true);
        } else if (msg.type === 'room:error') {
          joined = true;
          this.clearConnectTimeout();
          this.manualDisconnect = true;
        }
        this.handleIncomingServerMessage(msg);
      });

      conn.on('data', handleHostMessage);

      conn.on('close', () => {
        if (this.guestConn !== conn) return;
        this.clearHeartbeat();
        this.callbacks.onConnectionChange(false);

        if (!this.manualDisconnect && (joined || isReconnecting) && this.role === 'guest') {
          if (this.scheduleGuestP2PReconnect(cleanCode)) {
            return;
          }
          this.callbacks.onRoomError('Koneksi ke Host room terputus.');
          return;
        }

        if (!joined && !this.manualDisconnect) {
          this.clearConnectTimeout();
          this.cleanupConnectionsOnly();
          this.callbacks.onRoomError(
            `Koneksi ke room "${cleanCode}" terputus sebelum masuk.`
          );
        }
      });

      conn.on('error', () => {
        if (this.guestConn !== conn || conn.open) return;
        this.clearConnectTimeout();
        this.cleanupConnectionsOnly(isReconnecting);
        if (isReconnecting && this.scheduleGuestP2PReconnect(cleanCode)) {
          return;
        }
        if (!joined) {
          this.callbacks.onRoomError(`Gagal menghubungi room "${cleanCode}".`);
        }
      });
    });

    peer.on('disconnected', () => {
      if (!this.manualDisconnect && this.peer === peer && !peer.destroyed) {
        try {
          peer.reconnect();
        } catch {
          // Ignore signaling reconnect error
        }
      }
    });

    peer.on('error', (err) => {
      if (this.peer !== peer) return;
      if (err.type === 'peer-unavailable') {
        this.clearConnectTimeout();
        this.cleanupConnectionsOnly(isReconnecting);
        // Give Host up to ~35s (8 retries) to recover signaling ID on 0.peerjs.com
        if (isReconnecting && this.p2pReconnectAttempts < 8 && this.scheduleGuestP2PReconnect(cleanCode)) {
          return;
        }
        this.callbacks.onRoomError(
          `Room "${cleanCode}" tidak ditemukan atau Host sudah tutup.`
        );
        return;
      }
      if (!joined) {
        this.clearConnectTimeout();
        this.cleanupConnectionsOnly(isReconnecting);
        if (isReconnecting && this.scheduleGuestP2PReconnect(cleanCode)) {
          return;
        }
        this.callbacks.onRoomError(
          `Gagal terhubung ke room "${cleanCode}". Periksa kode dan jaringanmu.`
        );
      }
    });
  }

  // ==================== SHARED LIFECYCLE & ACTIONS ====================

  private clearReconnectTimer() {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private clearConnectTimeout() {
    if (this.connectTimeoutTimer !== null) {
      window.clearTimeout(this.connectTimeoutTimer);
      this.connectTimeoutTimer = null;
    }
  }

  private clearHeartbeat() {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private clearSignalingReconnect() {
    if (this.signalingReconnectTimer !== null) {
      window.clearTimeout(this.signalingReconnectTimer);
      this.signalingReconnectTimer = null;
    }
  }

  private clearHostWatchdog() {
    if (this.hostWatchdogTimer !== null) {
      window.clearInterval(this.hostWatchdogTimer);
      this.hostWatchdogTimer = null;
    }
  }

  private clearTimers() {
    this.clearReconnectTimer();
    this.clearConnectTimeout();
    this.clearHeartbeat();
    this.clearSignalingReconnect();
    this.clearHostWatchdog();
  }

  private cleanupConnectionsOnly(preserveAuthority = false) {
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      } catch {
        // Ignore
      }
      this.ws = null;
    }

    if (!preserveAuthority) {
      this.hostConnections.forEach((entry) => {
        try {
          entry.conn.close();
        } catch {
          // Ignore
        }
      });
      this.hostConnections.clear();
    }

    if (this.guestConn) {
      try {
        this.guestConn.close();
      } catch {
        // Ignore
      }
      this.guestConn = null;
    }

    if (this.peer && !(preserveAuthority && this.role === 'host')) {
      try {
        this.peer.destroy();
      } catch {
        // Ignore
      }
      this.peer = null;
    }
    this.lastSentX = Number.NaN;
    this.lastSentY = Number.NaN;
    this.lastSentZ = Number.NaN;
    this.lastSentYaw = Number.NaN;
  }

  public createRoom(playerName: string, store: CoopStoreSnapshot) {
    this.manualDisconnect = true;
    this.clearTimers();
    this.cleanupConnectionsOnly();
    this.authority = null;
    this.role = 'solo';
    this.roomCode = null;
    this.playerId = null;

    this.playerName = playerName.trim() || 'Bos Toko';
    this.pendingCreateStore = store;
    this.pendingJoinCode = null;
    this.p2pReconnectAttempts = 0;
    this.wsReconnectAttempts = 0;

    void this.resolveTransport().then((mode) => {
      if (mode === 'ws') {
        this.connectSocket(() => {
          this.sendRaw({
            type: 'room:create',
            playerName: this.playerName,
            store: this.pendingCreateStore,
          });
        });
      } else {
        this.startHostP2P(this.playerName, store);
      }
    });
  }

  public joinRoom(roomCode: string, playerName: string) {
    this.manualDisconnect = true;
    this.clearTimers();
    this.cleanupConnectionsOnly();
    this.authority = null;
    this.role = 'solo';
    this.roomCode = null;
    this.playerId = null;

    this.playerName = playerName.trim() || 'Staf Toko';
    this.pendingJoinCode = roomCode.trim().toUpperCase();
    this.pendingCreateStore = null;
    this.p2pReconnectAttempts = 0;
    this.wsReconnectAttempts = 0;

    void this.resolveTransport().then((mode) => {
      if (mode === 'ws') {
        this.connectSocket(() => {
          this.sendRaw({
            type: 'room:join',
            roomCode: this.pendingJoinCode,
            playerName: this.playerName,
          });
        });
      } else {
        this.startGuestP2P(this.pendingJoinCode || roomCode, this.playerName);
      }
    });
  }

  public leaveRoom() {
    this.manualDisconnect = true;
    this.clearTimers();

    if (this.transportMode === 'ws' && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendRaw({ type: 'room:leave' });
    } else if (this.transportMode === 'p2p' && this.role === 'guest' && this.guestConn?.open) {
      this.sendPeerJson(this.guestConn, { type: 'room:leave' });
    }

    this.cleanupConnectionsOnly();
    this.authority = null;
    this.role = 'solo';
    this.roomCode = null;
    this.playerId = null;
    this.callbacks.onConnectionChange(false);
  }

  public sendMove(x: number, y: number, z: number, yaw: number) {
    if (!this.isConnected() || this.role === 'solo') return;
    const now = performance.now();
    if (now - this.lastMoveSentAt < this.getRecommendedMoveIntervalMs()) return;

    const nx = Number(x.toFixed(2));
    const ny = Number(y.toFixed(2));
    const nz = Number(z.toFixed(2));
    const nyaw = Number(yaw.toFixed(2));
    if (
      Math.abs(nx - this.lastSentX) < 0.008 &&
      Math.abs(ny - this.lastSentY) < 0.008 &&
      Math.abs(nz - this.lastSentZ) < 0.008 &&
      Math.abs(nyaw - this.lastSentYaw) < 0.008
    ) {
      return;
    }
    this.lastMoveSentAt = now;
    this.lastSentX = nx;
    this.lastSentY = ny;
    this.lastSentZ = nz;
    this.lastSentYaw = nyaw;

    if (this.transportMode === 'p2p') {
      if (this.role === 'host' && this.authority && this.playerId) {
        const updated = this.authority.updatePlayerMove(this.playerId, nx, ny, nz, nyaw);
        if (!updated) return;
        this.broadcastP2P(
          {
            type: 'player:moved',
            playerId: updated.id,
            x: updated.x,
            y: updated.y,
            z: updated.z,
            yaw: updated.yaw,
            heldBox: updated.heldBox,
            heldTool: updated.heldTool ?? null,
          },
          undefined,
          true
        );
      } else if (this.role === 'guest' && this.guestConn?.open) {
        this.sendPeerJson(
          this.guestConn,
          { type: 'player:move', x: nx, y: ny, z: nz, yaw: nyaw },
          true
        );
      }
      return;
    }

    if (this.ws && this.ws.bufferedAmount > WS_VOLATILE_BACKPRESSURE_LIMIT) {
      this.lastVolatileDropAt = performance.now();
      return;
    }
    this.sendRaw({
      type: 'player:move',
      x: nx,
      y: ny,
      z: nz,
      yaw: nyaw,
    });
  }

  public sendAction(action: CoopStoreAction): boolean {
    if (!this.isConnected() || this.role === 'solo') return false;

    if (this.transportMode === 'p2p') {
      if (this.role === 'host' && this.authority && this.playerId) {
        const res = this.authority.applyAction(this.playerId, action);
        if (!res.ok) {
          queueMicrotask(() => this.callbacks.onStoreRejected(res.reason));
          return true;
        }
        this.broadcastP2P({ type: 'store:event', ...res.event });
        queueMicrotask(() => this.callbacks.onStoreEvent(res.event));
        return true;
      }
      if (this.role === 'guest' && this.guestConn?.open) {
        this.sendPeerJson(this.guestConn, { type: 'store:action', action });
        return true;
      }
      return false;
    }

    this.sendRaw({ type: 'store:action', action });
    return true;
  }

  public sendCustomerTook(shelfIndex: number, slotIndex: number) {
    if (!this.isConnected() || this.role !== 'host') return;

    if (this.transportMode === 'p2p' && this.authority) {
      const updated = this.authority.applyCustomerTook(shelfIndex, slotIndex);
      if (!updated) return;
      this.broadcastP2P({
        type: 'sim:customer_took',
        shelfIndex,
        slotIndex,
        productId: updated.productId,
        count: updated.count,
      });
      return;
    }

    this.sendRaw({ type: 'sim:customer_took', shelfIndex, slotIndex });
  }

  public syncHostAuthoritySim(snapshot: CoopSimSnapshot) {
    if (!this.isConnected() || this.role !== 'host') return;
    if (this.transportMode === 'p2p' && this.authority) {
      this.authority.updateSimSnapshot(snapshot);
      return;
    }
    const now = performance.now();
    const activeKey = snapshot.activeCustomerIds
      ? snapshot.activeCustomerIds.map((id) => id ?? '').join(',')
      : (snapshot.activeCustomerId ?? '');
    const activeChanged = activeKey !== (this.lastWsSyncActiveId ?? '');
    if (!activeChanged && now - this.lastWsSyncSentAt < 450) return;
    if (!activeChanged && this.ws && this.ws.bufferedAmount > WS_VOLATILE_BACKPRESSURE_LIMIT) return;
    this.lastWsSyncSentAt = now;
    this.lastWsSyncActiveId = activeKey || null;
    this.sendRaw({ type: 'sim:snapshot', snapshot });
  }

  public sendSimSnapshot(snapshot: CoopSimSnapshot, reliable = false) {
    if (!this.isConnected() || this.role !== 'host') return;

    if (this.transportMode === 'p2p' && this.authority) {
      this.authority.updateSimSnapshot(snapshot);
      this.broadcastP2P({ type: 'sim:snapshot', snapshot }, undefined, !reliable);
      return;
    }

    if (!reliable && this.ws && this.ws.bufferedAmount > WS_VOLATILE_BACKPRESSURE_LIMIT) {
      this.lastVolatileDropAt = performance.now();
      return;
    }
    const activeKey = snapshot.activeCustomerIds
      ? snapshot.activeCustomerIds.map((id) => id ?? '').join(',')
      : (snapshot.activeCustomerId ?? '');
    this.lastWsSyncSentAt = performance.now();
    this.lastWsSyncActiveId = activeKey || null;
    this.sendRaw({ type: 'sim:snapshot', snapshot });
  }

  public dispose() {
    this.leaveRoom();
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', this.handleWindowUnload);
      window.removeEventListener('beforeunload', this.handleWindowUnload);
    }
  }

  private sendRaw(payload: unknown) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }
}
