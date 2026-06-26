import { COLORS } from '../style/DesignTokens';

export class SoundEngine {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private soundGains: Map<string, GainNode> = new Map();
  private oscillators: Map<string, OscillatorNode> = new Map();
  private noiseNodes: Map<string, AudioBufferSourceNode> = new Map();
  private isMuted: boolean = false;
  private lastWeatherIntensity: number = 0;
  private lightningTimer: number = 0;

  constructor() {
    // Initialize audio context on first user interaction
    this.ensureAudioContext();
  }

  private ensureAudioContext() {
    if (!this.audioCtx) {
      try {
        this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = 0.4; // Master volume
        this.masterGain.connect(this.audioCtx.destination);
      } catch (e) {
        console.warn('Web Audio API not available');
      }
    }
    return this.audioCtx;
  }

  // === OCEAN SOUNDS ===
  private createOceanNoise(intensity: number = 0.3): AudioBufferSourceNode | null {
    const ctx = this.ensureAudioContext();
    if (!ctx) return null;

    const bufferSize = ctx.sampleRate * 2; // 2 seconds
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Brown noise for deep ocean rumble
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + (0.02 * white)) / 1.02;
      lastOut *= 3.5;
      data[i] = lastOut * 0.3; // Gentle volume
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Lowpass filter for underwater feel
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400 + intensity * 300;

    const gain = ctx.createGain();
    gain.gain.value = 0.15 + intensity * 0.1;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    source.start();
    return source;
  }

  // === WAVE CRASH SOUNDS ===
  private playWaveCrash(intensity: number = 0.5) {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 0.5; // 0.5 seconds
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // White noise with envelope for splash
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const envelope = Math.exp(-t * 8); // Fast decay
      data[i] = (Math.random() * 2 - 1) * envelope * intensity;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 800;

    const gain = ctx.createGain();
    gain.gain.value = 0.1;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    source.start();

    // Clean up
    setTimeout(() => {
      source.stop();
      source.disconnect();
    }, 600);
  }

  // === RAIN SOUNDS ===
  private createRainNoise(intensity: number = 0): AudioBufferSourceNode | null {
    const ctx = this.ensureAudioContext();
    if (!ctx || intensity < 0.3) return null;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink noise for rain
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000 + intensity * 1000;
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.value = intensity * 0.2;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    source.start();
    return source;
  }

  // === THUNDER / LIGHTNING ===
  private playThunder() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 3; // 3 seconds
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Thunder rumble
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const envelope = Math.exp(-t * 2);
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + (0.01 * white)) / 1.01;
      data[i] = lastOut * envelope * 2;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;

    const gain = ctx.createGain();
    gain.gain.value = 0.3;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 3);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    source.start();
  }

  // === WIND SOUNDS ===
  private createWindNoise(intensity: number = 0): AudioBufferSourceNode | null {
    const ctx = this.ensureAudioContext();
    if (!ctx || intensity < 0.2) return null;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Modulated noise for wind
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const modulation = Math.sin(t * Math.PI * 4) * 0.5 + 0.5;
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + (0.03 * white)) / 1.03;
      data[i] = lastOut * modulation * 0.2;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 300 + intensity * 500;
    filter.Q.value = 0.3;

    const gain = ctx.createGain();
    gain.gain.value = intensity * 0.15;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    source.start();
    return source;
  }

  // === BOAT ENGINE / MOTOR ===
  private createMotorSound(speed: number = 0): OscillatorNode | null {
    const ctx = this.ensureAudioContext();
    if (!ctx || speed < 10) return null;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 50 + speed * 0.5;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200 + speed * 2;

    const gain = ctx.createGain();
    gain.gain.value = Math.min(speed * 0.001, 0.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    osc.start();
    return osc;
  }

  // === CHARACTER VOCALIZATIONS ===
  private playCharacterSound(emotion: string) {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(this.masterGain!);
    gain.gain.value = 0.15;
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    switch (emotion) {
      case 'excited':
        // High-pitched happy chirp
        this.playTone(ctx, 600, 800, 0.15, 'sine', gain);
        setTimeout(() => this.playTone(ctx, 800, 1000, 0.15, 'sine', gain), 100);
        break;
      case 'surprised':
        // Quick upward slide
        this.playTone(ctx, 300, 700, 0.2, 'sine', gain);
        break;
      case 'worried':
        // Low descending tone
        this.playTone(ctx, 400, 250, 0.3, 'sine', gain);
        break;
      case 'happy':
        // Two quick notes
        this.playTone(ctx, 500, 500, 0.1, 'sine', gain);
        setTimeout(() => this.playTone(ctx, 700, 700, 0.1, 'sine', gain), 120);
        break;
      case 'proud':
        // Triumphant fanfare-ish
        this.playTone(ctx, 400, 400, 0.15, 'triangle', gain);
        setTimeout(() => this.playTone(ctx, 600, 600, 0.15, 'triangle', gain), 150);
        setTimeout(() => this.playTone(ctx, 800, 800, 0.3, 'triangle', gain), 300);
        break;
      case 'sick':
        // Wobbly low tone
        this.playTone(ctx, 200, 150, 0.4, 'sine', gain);
        break;
    }
  }

  private playTone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    gainNode: GainNode
  ) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(endFreq, ctx.currentTime + duration);
    osc.connect(gainNode);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  // === UI SOUNDS ===
  playButtonClick() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);

    const gain = ctx.createGain();
    gain.gain.value = 0.1;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }

  playBubblePop() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.08);

    const gain = ctx.createGain();
    gain.gain.value = 0.08;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  playCompletionChime() {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    gain.connect(this.masterGain!);

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const noteGain = ctx.createGain();
      noteGain.gain.value = 0;
      noteGain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
      noteGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.15 + 0.05);
      noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);

      osc.connect(noteGain);
      noteGain.connect(gain);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.4);
    });
  }

  // === MAIN UPDATE LOOP ===
  update(latency: number, downloadSpeed: number, phase: string) {
    const weatherIntensity = this.getWeatherIntensity(latency);

    // Manage continuous ambient sounds
    this.manageAmbientSound('ocean', () => this.createOceanNoise(weatherIntensity));
    this.manageAmbientSound('rain', () => this.createRainNoise(weatherIntensity));
    this.manageAmbientSound('wind', () => this.createWindNoise(weatherIntensity));
    this.manageAmbientSound('motor', () => this.createMotorSound(downloadSpeed));

    // Lightning thunder
    if (weatherIntensity > 0.7 && this.lightningTimer <= 0) {
      if (Math.random() < 0.005) {
        this.playThunder();
        this.lightningTimer = 120; // Cooldown
      }
    }
    this.lightningTimer = Math.max(0, this.lightningTimer - 1);

    // Wave crashes
    if (weatherIntensity > 0.2 && Math.random() < 0.003) {
      this.playWaveCrash(weatherIntensity);
    }

    this.lastWeatherIntensity = weatherIntensity;
  }

  // === PHASE CHANGE HANDLER ===
  onPhaseChange(newPhase: string, latency: number, downloadSpeed: number) {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    switch (newPhase) {
      case 'latency':
        // Gentle start sound
        this.playTone(ctx, 300, 400, 0.3, 'sine', this.masterGain!);
        break;
      case 'download':
        this.playButtonClick();
        break;
      case 'upload':
        // Bottle splash sound
        this.playWaveCrash(0.5);
        break;
      case 'complete':
        this.playCompletionChime();
        this.playCharacterSound('proud');
        break;
    }
  }

  private manageAmbientSound(
    key: string,
    createFn: () => AudioBufferSourceNode | OscillatorNode | null
  ) {
    // Simple management: if sound exists, keep it; if not and needed, create it
    // For now, we recreate on significant changes
    // In a full implementation, you'd crossfade between intensities
  }

  private getWeatherIntensity(latency: number): number {
    if (latency < 10) return 0;
    if (latency < 30) return 0.2;
    if (latency < 60) return 0.4;
    if (latency < 100) return 0.6;
    if (latency < 300) return 0.8;
    return 1.0;
  }

  // === MUTE CONTROL ===
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.4;
    }
    return this.isMuted;
  }

  isAudioMuted() {
    return this.isMuted;
  }

  // Cleanup
  destroy() {
    this.noiseNodes.forEach(node => {
      try { node.stop(); } catch (e) {}
    });
    this.oscillators.forEach(osc => {
      try { osc.stop(); } catch (e) {}
    });
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  }
}

export default SoundEngine;
