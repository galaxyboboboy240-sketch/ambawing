const MUSIC_PATH = '/assets/aistudio/Town_3_7018ca0c.mp3';
const MUSIC_PREF_KEY = 'toko_segar_music_enabled';

class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted = false;

  private musicAudio: HTMLAudioElement | null = null;
  private musicEnabled = true;
  private musicListeners = new Set<(enabled: boolean) => void>();
  private gestureHookAttached = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(MUSIC_PREF_KEY);
        if (saved === 'false') {
          this.musicEnabled = false;
        }
      } catch {
        // Ignore storage errors
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureMusicElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.musicAudio) {
      const audio = new Audio(MUSIC_PATH);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.28;
      this.musicAudio = audio;
    }
    return this.musicAudio;
  }

  private attachGestureHook() {
    if (this.gestureHookAttached || typeof window === 'undefined') return;
    this.gestureHookAttached = true;

    const handleFirstGesture = () => {
      if (this.musicEnabled && !this.muted) {
        this.tryPlayMusic();
      }
      if (this.musicAudio && !this.musicAudio.paused) {
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', handleFirstGesture, true);
      window.removeEventListener('keydown', handleFirstGesture, true);
      window.removeEventListener('touchstart', handleFirstGesture, true);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { capture: true, passive: true });
  }

  public initMusic() {
    this.ensureMusicElement();
    this.attachGestureHook();
    this.tryPlayMusic();
  }

  public tryPlayMusic() {
    const audio = this.ensureMusicElement();
    if (!audio) return;

    if (!this.musicEnabled || this.muted) {
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    if (audio.paused) {
      audio.play().catch(() => {
        // Browser blocked autoplay before user gesture; gesture hook / unlock() will start it
      });
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(MUSIC_PREF_KEY, String(enabled));
      } catch {
        // Ignore storage errors
      }
    }
    this.tryPlayMusic();
    this.musicListeners.forEach((cb) => cb(this.musicEnabled));
  }

  public toggleMusic(): boolean {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public onMusicChange(cb: (enabled: boolean) => void): () => void {
    this.musicListeners.add(cb);
    return () => {
      this.musicListeners.delete(cb);
    };
  }

  public unlock() {
    this.ensureContext();
    this.tryPlayMusic();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.tryPlayMusic();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  // Helper for short filtered noise burst (mechanical latch / receipt print)
  private playNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    filterType: BiquadFilterType,
    frequency: number,
    q: number,
    gainPeak: number
  ) {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(frequency, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  // Barcode scanner laser "Bip!"
  public playBeep() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Crisp scanner fundamental
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2480, now);
    osc.frequency.setValueAtTime(2440, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.004);
    gain.gain.setValueAtTime(0.2, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    // Subtle scanner overtone for authentic POS piezo bite
    const harmonic = ctx.createOscillator();
    const hGain = ctx.createGain();
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(4960, now);
    hGain.gain.setValueAtTime(0.001, now);
    hGain.gain.linearRampToValueAtTime(0.055, now + 0.003);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    harmonic.connect(hGain);
    hGain.connect(ctx.destination);
    harmonic.start(now);
    harmonic.stop(now + 0.08);
  }

  // Cash drawer mechanical latch + slide open
  public playDrawerOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Metallic latch click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);

    // Drawer rail slide
    this.playNoiseBurst(ctx, now + 0.015, 0.11, 'bandpass', 1100, 1.4, 0.08);
  }

  // Cash register "Ka-Ching!" when cash payment is accepted
  public playCashRegister() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Mechanical drawer slam / key snap ("Ka-")
    this.playNoiseBurst(ctx, now, 0.045, 'highpass', 1600, 0.8, 0.12);
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(195, now);
    thudOsc.frequency.exponentialRampToValueAtTime(85, now + 0.055);
    thudGain.gain.setValueAtTime(0.001, now);
    thudGain.gain.linearRampToValueAtTime(0.18, now + 0.004);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    thudOsc.connect(thudGain);
    thudGain.connect(ctx.destination);
    thudOsc.start(now);
    thudOsc.stop(now + 0.07);

    // 2. Quick pre-strike + bright metallic register bell ("-Ching!")
    const bellHits = [
      { offset: 0.045, gainScale: 0.55, dur: 0.14 },
      { offset: 0.105, gainScale: 1.0, dur: 0.48 },
    ];
    const partials = [
      { freq: 1567.98, amp: 0.12, type: 'sine' as OscillatorType },
      { freq: 2093.0, amp: 0.17, type: 'sine' as OscillatorType },
      { freq: 3135.96, amp: 0.08, type: 'triangle' as OscillatorType },
      { freq: 4186.01, amp: 0.05, type: 'sine' as OscillatorType },
    ];

    bellHits.forEach((hit) => {
      const start = now + hit.offset;
      partials.forEach((p) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(p.freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(p.amp * hit.gainScale, start + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, start + hit.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + hit.dur + 0.02);
      });
    });
  }

  // EDC / Card terminal keypad press
  public playKeypadBeep() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  // EDC / ATM card payment approved chime + thermal receipt zip
  public playCardApproved() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tones = [
      { offset: 0, freq: 1760, dur: 0.06, amp: 0.14 },
      { offset: 0.085, freq: 2349.32, dur: 0.085, amp: 0.16 },
      { offset: 0.21, freq: 1567.98, dur: 0.12, amp: 0.13 },
      { offset: 0.29, freq: 2093.0, dur: 0.28, amp: 0.16 },
    ];

    tones.forEach((t) => {
      const start = now + t.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(t.freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(t.amp, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, start + t.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + t.dur + 0.02);
    });

    // Subtle thermal receipt print zip
    this.playNoiseBurst(ctx, now + 0.22, 0.075, 'bandpass', 3200, 1.8, 0.055);
  }

  // Instant QRIS scan & confirmation chime
  public playQrisSuccess() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tones = [
      { offset: 0, freq: 1864.66, dur: 0.055, amp: 0.14 },
      { offset: 0.07, freq: 2489.02, dur: 0.18, amp: 0.16 },
    ];

    tones.forEach((t) => {
      const start = now + t.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(t.freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(t.amp, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, start + t.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + t.dur + 0.015);
    });
  }

  // Placing an item on shelf
  public playPop() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  // Picking up or dropping cardboard box
  public playPickup() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Entrance door chime when customer enters
  public playDoorChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tones = [783.99, 659.25];
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  // Subtle UI click or PC open
  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Error / insufficient funds buzz
  public playError() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.14);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Opening/closing refrigerator magnetic glass door
  public playFridgeDoor(isOpen: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    if (isOpen) {
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      this.playNoiseBurst(ctx, now, 0.05, 'highpass', 1800, 1.2, 0.045);
    } else {
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      this.playNoiseBurst(ctx, now + 0.02, 0.04, 'lowpass', 700, 1.0, 0.05);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // Wet mop swish vs crisp broom brush sweep
  public playClean(kind: 'spill' | 'trash') {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (kind === 'spill') {
      // Soft wet swish + sparkle chime
      this.playNoiseBurst(ctx, now, 0.16, 'bandpass', 620, 1.4, 0.12);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.16);
      gain.gain.setValueAtTime(0.001, now + 0.04);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.04);
      osc.stop(now + 0.2);
    } else {
      // Crisp double broom bristle brush
      this.playNoiseBurst(ctx, now, 0.08, 'highpass', 1500, 1.1, 0.1);
      this.playNoiseBurst(ctx, now + 0.09, 0.09, 'highpass', 1750, 1.2, 0.085);
    }
  }
}

export const soundFX = new SoundEffects();
