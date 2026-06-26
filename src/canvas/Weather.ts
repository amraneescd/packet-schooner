import { COLORS } from '../style/DesignTokens';
import { setSeed, drawSketchyLine, drawWobblyCircle, drawSparkle, randomRange } from './SketchUtils';

export interface WeatherState {
  type: 'calm' | 'breezy' | 'choppy' | 'stormy' | 'hurricane';
  intensity: number;
  lightningActive: boolean;
  frameCount: number;
}

export class Weather {
  private rainDrops: Array<{ x: number; y: number; speed: number; length: number }> = [];
  private lightningTimer: number = 0;
  private lightningFlash: boolean = false;
  private lightningBolt: Array<[number, number]> = [];
  private onThunderCallback: (() => void) | null = null;

  setThunderCallback(callback: () => void) {
    this.onThunderCallback = callback;
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, state: WeatherState) {
    const { type, intensity, frameCount } = state;

    setSeed(Math.floor(frameCount / 5) * 5000);

    if (intensity > 0.4) {
      this.drawRain(ctx, width, height, intensity, frameCount);
    }

    if (intensity > 0.7 && frameCount % 120 === 0) {
      this.triggerLightning(width, height);
    }
    if (this.lightningFlash) {
      this.drawLightning(ctx, width, height);
    }

    if (intensity > 0.3) {
      this.drawWind(ctx, width, height, intensity, frameCount);
    }

    if (intensity > 0.5) {
      ctx.save();
      ctx.fillStyle = '#3A3A45';
      ctx.globalAlpha = (intensity - 0.5) * 0.4;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  private drawRain(ctx: CanvasRenderingContext2D, width: number, height: number, intensity: number, frameCount: number) {
    const dropCount = Math.floor(intensity * 150);

    while (this.rainDrops.length < dropCount) {
      this.rainDrops.push({
        x: randomRange(0, width + 100),
        y: randomRange(-100, 0),
        speed: randomRange(8, 15) + intensity * 10,
        length: randomRange(10, 20),
      });
    }

    ctx.save();
    ctx.strokeStyle = '#B0C4D4';
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.5 + intensity * 0.3;

    this.rainDrops = this.rainDrops.filter(drop => {
      drop.y += drop.speed;
      drop.x -= drop.speed * 0.2;

      if (drop.y > height) {
        return false;
      }

      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 2, drop.y + drop.length);
      ctx.stroke();

      return true;
    });

    ctx.restore();
  }

  private triggerLightning(width: number, height: number) {
    this.lightningFlash = true;
    this.lightningTimer = 5;

    this.lightningBolt = [];
    let x = randomRange(width * 0.3, width * 0.7);
    let y = 0;

    while (y < height * 0.5) {
      this.lightningBolt.push([x, y]);
      x += randomRange(-30, 30);
      y += randomRange(20, 40);
    }

    // Trigger thunder sound
    if (this.onThunderCallback) {
      this.onThunderCallback();
    }
  }

  private drawLightning(ctx: CanvasRenderingContext2D, width: number, height: number) {
    this.lightningTimer--;
    if (this.lightningTimer <= 0) {
      this.lightningFlash = false;
      return;
    }

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.3;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#8BBCD4';
    ctx.shadowBlur = 20;

    ctx.beginPath();
    this.lightningBolt.forEach((point, i) => {
      if (i === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0] + randomRange(-2, 2), point[1]);
    });
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    this.lightningBolt.forEach((point, i) => {
      const offsetX = randomRange(-5, 5);
      if (i === 0) ctx.moveTo(point[0] + offsetX, point[1]);
      else ctx.lineTo(point[0] + offsetX, point[1]);
    });
    ctx.stroke();

    ctx.restore();
  }

  private drawWind(ctx: CanvasRenderingContext2D, width: number, height: number, intensity: number, frameCount: number) {
    ctx.save();
    ctx.strokeStyle = COLORS.paper;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.2 + intensity * 0.2;

    const windLines = Math.floor(intensity * 8);
    for (let i = 0; i < windLines; i++) {
      const y = 100 + i * 50 + randomRange(-10, 10);
      const x = ((frameCount * 3 + i * 100) % (width + 200)) - 100;
      const length = 30 + intensity * 40;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length, y + randomRange(-3, 3));
      ctx.stroke();
    }

    ctx.restore();
  }
}

export default Weather;
