import { COLORS } from '../style/DesignTokens';
import { setSeed, drawWobblyCircle, drawSketchyLine, randomRange, drawSparkle } from './SketchUtils';

export interface SkyState {
  weatherIntensity: number;
  frameCount: number;
  isNight: boolean;
}

export class Sky {
  private stars: Array<{ x: number; y: number; size: number; twinkle: number }> = [];
  private clouds: Array<{ 
    baseX: number; 
    y: number; 
    size: number; 
    speed: number; 
    fluff: number;
    wrapWidth: number;
  }> = [];

  constructor(width: number) {
    for (let i = 0; i < 50; i++) {
      this.stars.push({
        x: Math.random() * width,
        y: Math.random() * 200,
        size: Math.random() * 2 + 1,
        twinkle: Math.random() * Math.PI * 2,
      });
    }

    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        baseX: Math.random() * width,
        y: 30 + Math.random() * 100,
        size: 40 + Math.random() * 60,
        speed: 0.15 + Math.random() * 0.2,
        fluff: Math.random(),
        wrapWidth: width + 200,
      });
    }
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, state: SkyState) {
    const { weatherIntensity, frameCount, isNight } = state;
    const horizonY = height * 0.45;

    // Set seed for drawing wobble only
    setSeed(Math.floor(frameCount / 5) * 3000);

    // Sky gradient
    ctx.save();
    const gradient = ctx.createLinearGradient(0, 0, 0, horizonY);

    if (weatherIntensity > 0.7) {
      gradient.addColorStop(0, '#5A5A6A');
      gradient.addColorStop(0.5, '#6B6B7B');
      gradient.addColorStop(1, '#7A7A8A');
    } else if (weatherIntensity > 0.3) {
      gradient.addColorStop(0, '#C4B8A8');
      gradient.addColorStop(0.5, '#D4C8B8');
      gradient.addColorStop(1, '#E0D4C4');
    } else {
      gradient.addColorStop(0, '#E8DDD0');
      gradient.addColorStop(0.5, '#F0E6D8');
      gradient.addColorStop(1, '#F5EDE0');
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, horizonY);
    ctx.restore();

    if (weatherIntensity < 0.6) {
      this.drawSun(ctx, width * 0.8, 60, frameCount);
    }

    if (isNight || weatherIntensity < 0.2) {
      this.drawStars(ctx, frameCount);
    }

    this.drawClouds(ctx, width, frameCount, weatherIntensity);

    if (weatherIntensity < 0.3) {
      this.drawBirds(ctx, width, frameCount);
    }
  }

  private drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, frameCount: number) {
    ctx.save();

    ctx.globalAlpha = 0.15;
    ctx.fillStyle = COLORS.mustard;
    drawWobblyCircle(ctx, x, y, 45, { fill: COLORS.mustard, width: 0, opacity: 0.3 });

    ctx.globalAlpha = 1;
    drawWobblyCircle(ctx, x, y, 25, { fill: COLORS.mustard, width: 2, color: COLORS.ink });

    ctx.strokeStyle = COLORS.mustard;
    ctx.lineWidth = 2;
    const rayCount = 12;
    const wobble = Math.sin(frameCount * 0.02) * 2;

    for (let i = 0; i < rayCount; i++) {
      const angle = (i / rayCount) * Math.PI * 2 + frameCount * 0.005;
      const innerR = 30;
      const outerR = 40 + wobble + randomRange(-2, 2);

      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * innerR, y + Math.sin(angle) * innerR);
      ctx.lineTo(x + Math.cos(angle) * outerR, y + Math.sin(angle) * outerR);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawStars(ctx: CanvasRenderingContext2D, frameCount: number) {
    ctx.save();
    ctx.fillStyle = COLORS.ink;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 0.5;

    this.stars.forEach(star => {
      const twinkle = Math.sin(frameCount * 0.05 + star.twinkle) * 0.5 + 0.5;
      ctx.globalAlpha = twinkle * 0.8;

      if (star.size > 2) {
        ctx.beginPath();
        ctx.moveTo(star.x - star.size, star.y);
        ctx.lineTo(star.x + star.size, star.y);
        ctx.moveTo(star.x, star.y - star.size);
        ctx.lineTo(star.x, star.y + star.size);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();
  }

  private drawClouds(ctx: CanvasRenderingContext2D, width: number, frameCount: number, weatherIntensity: number) {
    ctx.save();
    ctx.fillStyle = weatherIntensity > 0.5 ? '#B0A8A0' : COLORS.paper;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    this.clouds.forEach((cloud, i) => {
      // Smooth continuous movement
      cloud.baseX += cloud.speed * (1 + weatherIntensity * 2);

      // Seamless wrap — when cloud exits right, re-enter from left
      const drawX = cloud.baseX % cloud.wrapWidth;
      const wrappedX = drawX > width + cloud.size ? drawX - cloud.wrapWidth : drawX;

      // Gentle vertical bob (smooth sine)
      const cy = cloud.y + Math.sin(frameCount * 0.015 + i * 2) * 3;

      // Draw cloud as overlapping puffs
      const puffs = [
        { ox: 0, oy: 0, r: cloud.size * 0.5 },
        { ox: -cloud.size * 0.3, oy: cloud.size * 0.1, r: cloud.size * 0.35 },
        { ox: cloud.size * 0.3, oy: -cloud.size * 0.05, r: cloud.size * 0.4 },
        { ox: -cloud.size * 0.1, oy: -cloud.size * 0.15, r: cloud.size * 0.3 },
      ];

      ctx.beginPath();
      puffs.forEach(puff => {
        ctx.ellipse(wrappedX + puff.ox, cy + puff.oy, puff.r, puff.r * 0.6, 0, 0, Math.PI * 2);
      });
      ctx.fill();

      // Outline (sketchy wobble on drawing only)
      puffs.forEach(puff => {
        ctx.beginPath();
        ctx.ellipse(
          wrappedX + puff.ox + randomRange(-1, 1), 
          cy + puff.oy + randomRange(-1, 1), 
          puff.r, puff.r * 0.6, 0, 0, Math.PI * 2
        );
        ctx.stroke();
      });
    });

    ctx.restore();
  }

  private drawBirds(ctx: CanvasRenderingContext2D, width: number, frameCount: number) {
    ctx.save();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';

    const birdCount = 3;
    for (let i = 0; i < birdCount; i++) {
      // Smooth bird movement using continuous time
      const birdTime = frameCount * 0.5 + i * 200;
      const x = (birdTime % (width + 150)) - 75;
      const y = 80 + i * 30 + Math.sin(frameCount * 0.03 + i) * 10;
      const wingFlap = Math.sin(frameCount * 0.1 + i) * 5;

      ctx.beginPath();
      ctx.moveTo(x - 8, y - wingFlap);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 8, y - wingFlap);
      ctx.stroke();
    }

    ctx.restore();
  }
}

export default Sky;
