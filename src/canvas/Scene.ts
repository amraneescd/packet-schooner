import { COLORS } from '../style/DesignTokens';
import { CharacterEmotion, SpeedTestState } from '../types';
import { setSeed } from './SketchUtils';
import BoatMan, { BoatManState } from './BoatMan';
import SpeechBubbleRenderer from './SpeechBubble';
import Ocean, { OceanState } from './Ocean';
import Sky, { SkyState } from './Sky';
import Boat, { BoatState } from './Boat';
import Weather from './Weather';
import Lighthouse, { LighthouseState } from './Lighthouse';
import Harbor, { HarborState } from './Harbor';
import { SoundEngine } from './SoundEngine';

export interface SceneProps {
  width: number;
  height: number;
  speedTestState: SpeedTestState;
  frameCount: number;
}

export class Scene {
  private boatMan: BoatMan;
  private speechBubble: SpeechBubbleRenderer;
  private ocean: Ocean;
  private sky: Sky;
  private boat: Boat;
  private weather: Weather;
  private lighthouse: Lighthouse;
  private harbor: Harbor;
  private soundEngine: SoundEngine;
  private lastPhase: string = 'idle';

  // Boat position — accumulates smoothly, never resets
  private boatPosition: number = 0;
  private targetBoatPosition: number = 0;
  private boatVelocity: number = 0;

  // Wave scroll — continuous, never resets
  private waveScroll: number = 0;

  // Tier smoothing — hysteresis to prevent rapid flipping
  private smoothedTier: number = 0;
  private tierChangeTimer: number = 0;
  private lastTier: number = 0;

  // Text debounce
  private currentText: string = '';
  private textDebounceTimer: number = 0;
  private pendingText: string = '';

  constructor(width: number) {
    this.boatMan = new BoatMan();
    this.speechBubble = new SpeechBubbleRenderer();
    this.ocean = new Ocean();
    this.sky = new Sky(width);
    this.boat = new Boat();
    this.weather = new Weather();
    this.lighthouse = new Lighthouse();
    this.harbor = new Harbor();
    this.soundEngine = new SoundEngine();
    this.weather.setThunderCallback(() => {
      this.soundEngine.playThunder();
    });
  }

  draw(ctx: CanvasRenderingContext2D, props: SceneProps) {
    const { width, height, speedTestState, frameCount } = props;
    const { phase, downloadSpeed, uploadSpeed, latency, jitter: jitterVal, packetLoss, progress, currentBoatTier } = speedTestState;

    // Detect phase changes for sound triggers
    if (phase !== this.lastPhase) {
      this.soundEngine.onPhaseChange(phase, latency, downloadSpeed);
      this.lastPhase = phase;
    }
    this.soundEngine.update(latency, downloadSpeed, phase);

    const weatherIntensity = this.getWeatherIntensity(latency);
    const weatherType = this.getWeatherType(latency);
    const emotion = this.getEmotion(speedTestState);

    const horizonY = height * 0.45;
    const boatY = horizonY + 50;

    // === SEAMLESS BOAT MOVEMENT ===
    // Instead of snapping to progress, we accumulate velocity
    const startX = 120;
    const endX = width - 120;
    const journeyLength = endX - startX;

    if (phase === 'idle') {
      // Idle: boat gently bobs at start position
      this.targetBoatPosition = 0;
      this.boatVelocity *= 0.95; // Decelerate
    } else if (phase === 'complete') {
      // Complete: boat at end, gentle bob
      this.targetBoatPosition = journeyLength;
      this.boatVelocity *= 0.95;
    } else if (phase === 'download' || phase === 'upload') {
      // Moving: velocity proportional to speed
      const speedFactor = Math.min(downloadSpeed / 100, 3); // Cap at 3x base speed
      this.targetBoatPosition = journeyLength * progress;

      // Accelerate toward target with smooth easing
      const diff = this.targetBoatPosition - this.boatPosition;
      this.boatVelocity += diff * 0.02;
      this.boatVelocity *= 0.92; // Damping
    }

    // Apply velocity (accumulates, never resets)
    this.boatPosition += this.boatVelocity;

    // Clamp to journey bounds
    this.boatPosition = Math.max(0, Math.min(this.boatPosition, journeyLength));

    const boatX = startX + this.boatPosition;

    // === SEAMLESS BOBBING (no phase reset) ===
    // Use a continuous time-based sine, never reset
    const time = frameCount * 0.05;
    const bobOffset = Math.sin(time) * 3 + (weatherIntensity * 5);
    const tilt = Math.sin(time * 0.6) * 0.5 + (weatherIntensity * 2);

    // === SEAMLESS WAVE SCROLL ===
    // Continuous scroll, no modulo reset
    this.waveScroll += (1 + downloadSpeed * 0.01) * 0.5;

    // === TIER HYSTERESIS (prevents rapid flipping) ===
    if (currentBoatTier !== this.lastTier) {
      this.tierChangeTimer++;
      // Require 30 frames at new tier before switching (debounce)
      if (this.tierChangeTimer > 30) {
        this.smoothedTier = currentBoatTier;
        this.lastTier = currentBoatTier;
        this.tierChangeTimer = 0;
      }
    } else {
      this.tierChangeTimer = 0;
    }

    // === TEXT DEBOUNCE ===
    const newText = this.getStatusText(phase, this.smoothedTier, downloadSpeed);
    if (newText !== this.pendingText) {
      this.pendingText = newText;
      this.textDebounceTimer = 0;
    } else if (this.textDebounceTimer <= 15) {
      this.textDebounceTimer++;
      if (this.textDebounceTimer > 15) {
        this.currentText = this.pendingText;
      }
    }

    const boatManState: BoatManState = {
      emotion,
      frameCount,
      boatSpeed: downloadSpeed,
      latency,
      jitter: jitterVal,
      packetLoss,
      isMoving: phase === 'download' || phase === 'upload',
      testPhase: phase,
    };
    this.boatMan.update(boatManState);
    this.speechBubble.update(emotion, phase, frameCount, boatX, boatY);

    // Clear and draw background
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, width, height);
    this.drawPaperTexture(ctx, width, height);

    this.sky.draw(ctx, width, height, { weatherIntensity, frameCount, isNight: false });
    this.harbor.draw(ctx, { x: 80, y: horizonY + 45, frameCount });

    const beamAngle = (frameCount * 0.02) % (Math.PI * 2);
    this.lighthouse.draw(ctx, {
      x: width - 80,
      y: horizonY - 20,
      frameCount,
      beamAngle,
      keeperVisible: phase === 'complete' || frameCount % 300 < 60,
    });

    // Pass continuous wave scroll (no modulo)
    this.ocean.draw(ctx, width, height, {
      waveOffset: this.waveScroll,
      weatherIntensity,
      frameCount,
      boatX,
      boatSpeed: downloadSpeed,
    });

    this.weather.draw(ctx, width, height, {
      type: weatherType,
      intensity: weatherIntensity,
      lightningActive: weatherIntensity > 0.7,
      frameCount,
    });

    this.boat.draw(ctx, {
      x: boatX,
      y: boatY,
      tier: this.smoothedTier,
      speed: downloadSpeed,
      frameCount,
      bobOffset,
      tilt,
    });

    this.boatMan.draw(ctx, boatX, boatY - 15, 0.9, boatManState);
    this.speechBubble.draw(ctx, frameCount);

    if (weatherIntensity < 0.3) {
      this.drawForegroundElements(ctx, width, height, frameCount);
    }
  }

  private getStatusText(phase: string, tier: number, speed: number): string {
    if (phase === 'latency') return 'Checking the waters...';
    if (phase === 'upload') return 'Sending message in bottle...';
    if (phase === 'complete') return 'Voyage complete!';
    if (phase === 'idle') return 'Waiting for the wind...';

    // Download phase — stable tier-based text
    if (tier === 0) return 'Rowing along...';
    if (tier === 1) return 'Catching wind!';
    if (tier === 2) return 'Smooth sailing!';
    if (tier === 3) return 'Flying!';
    if (tier === 4) return 'Warp speed!';
    return 'Sailing...';
  }

  private getWeatherIntensity(latency: number): number {
    if (latency < 10) return 0;
    if (latency < 30) return 0.2;
    if (latency < 60) return 0.4;
    if (latency < 100) return 0.6;
    if (latency < 300) return 0.8;
    return 1.0;
  }

  private getWeatherType(latency: number): 'calm' | 'breezy' | 'choppy' | 'stormy' | 'hurricane' {
    if (latency < 10) return 'calm';
    if (latency < 30) return 'breezy';
    if (latency < 60) return 'choppy';
    if (latency < 100) return 'stormy';
    return 'hurricane';
  }

  private getEmotion(state: SpeedTestState): CharacterEmotion {
    const { phase, downloadSpeed, latency, jitter, packetLoss } = state;
    if (phase === 'idle') return 'sleepy';
    if (phase === 'complete') return 'proud';
    if (packetLoss > 5) return 'sick';
    if (packetLoss > 0) return 'nervous';
    if (latency > 300) return 'worried';
    if (latency > 100) return 'nervous';
    if (jitter > 50) return 'confused';
    if (downloadSpeed > 500) return 'excited';
    if (downloadSpeed > 100) return 'happy';
    if (downloadSpeed > 25) return 'happy';
    if (downloadSpeed > 5) return 'idle';
    return 'determined';
  }

  private drawPaperTexture(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = '#8B8680';
    const seed = 12345;
    let x = seed;
    for (let i = 0; i < 3000; i++) {
      x = (x * 16807 + 0) % 2147483647;
      const px = (x / 2147483647) * width;
      x = (x * 16807 + 0) % 2147483647;
      const py = (x / 2147483647) * height;
      x = (x * 16807 + 0) % 2147483647;
      const size = (x / 2147483647) * 1.5;
      ctx.fillRect(px, py, size, size);
    }
    ctx.restore();
  }

  private drawForegroundElements(ctx: CanvasRenderingContext2D, width: number, height: number, frameCount: number) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = '#8B8680';
    ctx.lineWidth = 1;
    const floatX = ((frameCount * 0.3 + 200) % (width + 100)) - 50;
    const floatY = height * 0.6 + Math.sin(frameCount * 0.02) * 5;
    ctx.beginPath();
    ctx.moveTo(floatX, floatY);
    ctx.lineTo(floatX + 8, floatY + 4);
    ctx.lineTo(floatX + 4, floatY + 8);
    ctx.lineTo(floatX - 4, floatY + 8);
    ctx.lineTo(floatX - 8, floatY + 4);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  resize(width: number) {
    this.sky = new Sky(width);
  }

  getSoundEngine(): SoundEngine {
    return this.soundEngine;
  }
}

export default Scene;
