import { COLORS } from '../style/DesignTokens';
import { setSeed, drawSketchyLine, drawSketchyCurve, drawWobblyCircle, randomRange } from './SketchUtils';

export interface OceanState {
  waveOffset: number;
  weatherIntensity: number;
  frameCount: number;
  boatX: number;
  boatSpeed: number;
}

export class Ocean {
  private foamParticles: Array<{ x: number; y: number; life: number; size: number }> = [];

  // Pre-generated wave shape for seamless tiling
  private waveCache: Array<{ x: number; y: number }> = [];
  private wavePeriod: number = 800; // Pixel period for seamless tiling
  private cacheResolution: number = 2; // pixels per sample

  constructor() {
    this.generateWaveCache();
  }

  private generateWaveCache() {
    // Generate one full period of wave shape
    const samples = Math.ceil(this.wavePeriod / this.cacheResolution);
    this.waveCache = [];

    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      const x = (i / samples) * this.wavePeriod;
      // Combine multiple sine waves for organic shape
      const y = 
        Math.sin(t) * 8 +
        Math.sin(t * 2) * 4 +
        Math.sin(t * 1) * 6;
      this.waveCache.push({ x, y });
    }
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, state: OceanState) {
    const { waveOffset, weatherIntensity, frameCount, boatX, boatSpeed } = state;
    const horizonY = height * 0.45;
    const oceanHeight = height - horizonY;

    // Set seed for drawing wobble only (not position)
    setSeed(Math.floor(frameCount / 5) * 2000);

    // Background ocean fill
    ctx.save();
    ctx.fillStyle = weatherIntensity > 0.6 ? COLORS.oceanDark : COLORS.ocean;
    ctx.fillRect(0, horizonY, width, oceanHeight);
    ctx.restore();

    // Draw 3 wave layers with seamless tiling
    this.drawWaveLayer(ctx, width, horizonY, waveOffset, 0, 0.3, weatherIntensity, frameCount);
    this.drawWaveLayer(ctx, width, horizonY + 40, waveOffset * 0.8, 1, 0.6, weatherIntensity, frameCount);
    this.drawWaveLayer(ctx, width, horizonY + 90, waveOffset * 0.5, 2, 1.0, weatherIntensity, frameCount);

    // Foam particles near boat (smooth position)
    this.updateFoam(boatX, horizonY + 60, boatSpeed, frameCount);
    this.drawFoam(ctx);

    // Reflection of boat on calm water
    if (weatherIntensity < 0.3 && boatSpeed < 50) {
      this.drawReflection(ctx, boatX, horizonY + 80, frameCount);
    }
  }

  private drawWaveLayer(
    ctx: CanvasRenderingContext2D,
    width: number,
    baseY: number,
    offset: number,
    layerIndex: number,
    parallaxSpeed: number,
    weatherIntensity: number,
    frameCount: number
  ) {
    const waveHeight = 8 + layerIndex * 6 + weatherIntensity * 15;
    const waveCount = 3 + layerIndex;

    // Apply parallax to the scroll offset
    const scroll = offset * parallaxSpeed * 0.02;

    // The period of our cached wave
    const period = this.wavePeriod;

    ctx.save();
    ctx.strokeStyle = layerIndex === 2 ? COLORS.oceanDark : COLORS.ocean;
    ctx.lineWidth = layerIndex === 0 ? 1 : layerIndex === 1 ? 1.5 : 2;
    ctx.lineCap = 'round';

    // Draw multiple wave lines
    for (let w = 0; w < waveCount; w++) {
      const yOffset = w * 25;
      const phaseShift = w * 1.5;

      ctx.beginPath();

      // Draw across the entire width using seamless tiling
      for (let screenX = 0; screenX <= width; screenX += this.cacheResolution) {
        // Map screen position to wave cache with scroll offset
        // Use modulo to wrap seamlessly within the period
        const waveX = (screenX + scroll * 50 + phaseShift * 30) % period;

        // Find the cached sample (with interpolation and seamless wrapping)
        const N = this.waveCache.length;
        const cacheIndex = (waveX / period) * N;
        const idx1 = Math.floor(cacheIndex) % N;
        const idx2 = (idx1 + 1) % N;
        const frac = cacheIndex - Math.floor(cacheIndex);

        // Linear interpolation between cached samples
        const cachedY1 = this.waveCache[idx1]?.y ?? 0;
        const cachedY2 = this.waveCache[idx2]?.y ?? 0;
        const interpolatedY = cachedY1 + (cachedY2 - cachedY1) * frac;

        // Scale and position
        const waveY = baseY + yOffset + interpolatedY * (waveHeight / 8);

        // Add subtle drawing wobble (NOT position jitter)
        const drawX = screenX + randomRange(-0.5, 0.5);
        const drawY = waveY + randomRange(-0.5, 0.5);

        if (screenX === 0) {
          ctx.moveTo(drawX, drawY);
        } else {
          ctx.lineTo(drawX, drawY);
        }

        // Foam on wave crests for top layer
        if (layerIndex === 2 && interpolatedY > 6 && randomRange(0, 1) > 0.92) {
          this.addFoamParticle(screenX, waveY - 3);
        }
      }

      ctx.stroke();

      // Fill between waves for top layer
      if (layerIndex === 2) {
        ctx.lineTo(width, baseY + 150);
        ctx.lineTo(0, baseY + 150);
        ctx.closePath();
        ctx.fillStyle = COLORS.oceanDark;
        ctx.globalAlpha = 0.3;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    ctx.restore();

    // Draw foam shapes on top
    if (layerIndex === 2) {
      this.drawFoamShapes(ctx, width, baseY, offset, weatherIntensity);
    }
  }

  private drawFoamShapes(ctx: CanvasRenderingContext2D, width: number, baseY: number, offset: number, weatherIntensity: number) {
    ctx.save();
    ctx.fillStyle = COLORS.foam;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.8;

    const foamCount = Math.floor(20 + weatherIntensity * 10);

    for (let i = 0; i < foamCount; i++) {
      // Use a deterministic position based on index + offset for seamless feel
      const cyclePos = ((i * 73.3 + offset * 0.3) % 1000) / 1000;
      const x = cyclePos * width;
      const y = baseY + Math.sin(cyclePos * Math.PI * 4 + i) * 8 + 5;
      const size = 3 + Math.sin(i * 2.5) * 3 + 2;

      ctx.beginPath();
      ctx.ellipse(x, y, size, size * 0.6, Math.sin(i) * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private addFoamParticle(x: number, y: number) {
    if (this.foamParticles.length < 30) {
      this.foamParticles.push({
        x: x + randomRange(-5, 5),
        y: y + randomRange(-3, 3),
        life: 1,
        size: randomRange(2, 5),
      });
    }
  }

  private updateFoam(boatX: number, boatY: number, boatSpeed: number, frameCount: number) {
    const foamRate = Math.min(boatSpeed * 0.3, 5);
    for (let i = 0; i < foamRate; i++) {
      this.addFoamParticle(
        boatX - randomRange(20, 60),
        boatY + randomRange(-10, 10)
      );
    }

    this.foamParticles = this.foamParticles.filter(p => {
      p.life -= 0.02;
      p.x -= 0.5;
      p.y += randomRange(-0.5, 0.5);
      return p.life > 0;
    });
  }

  private drawFoam(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.fillStyle = COLORS.foam;
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 0.5;

    this.foamParticles.forEach(p => {
      ctx.globalAlpha = p.life * 0.7;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * p.life, p.size * 0.6 * p.life, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  private drawReflection(ctx: CanvasRenderingContext2D, boatX: number, y: number, frameCount: number) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);

    const wobble = Math.sin(frameCount * 0.03) * 3;
    ctx.beginPath();
    ctx.moveTo(boatX - 15, y);
    ctx.lineTo(boatX - 10 + wobble, y + 15);
    ctx.lineTo(boatX + 5, y + 25);
    ctx.lineTo(boatX + 15 + wobble, y + 15);
    ctx.lineTo(boatX + 10, y);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.restore();
  }
}

export default Ocean;
