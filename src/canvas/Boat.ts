import { COLORS, TIMING } from '../style/DesignTokens';
import { setSeed, drawSketchyLine, drawSketchyCurve, drawWobblyCircle, drawCrossHatch, drawPaperShadow, randomRange } from './SketchUtils';

export interface BoatState {
  x: number;
  y: number;
  tier: number;
  speed: number;
  frameCount: number;
  bobOffset: number;
  tilt: number;
}

export class Boat {
  private wakeParticles: Array<{ x: number; y: number; life: number; size: number }> = [];
  private currentTier: number = 0;
  private tierTransitionProgress: number = 1;
  private previousTier: number = 0;

  // For smooth wake that follows boat without gaps
  private lastWakeX: number = 0;
  private lastWakeY: number = 0;
  private wakeAccumulator: number = 0;

  draw(ctx: CanvasRenderingContext2D, state: BoatState) {
    const { x, y, tier, speed, frameCount, bobOffset, tilt } = state;

    // Handle tier transitions smoothly
    if (tier !== this.currentTier && this.tierTransitionProgress >= 1) {
      this.previousTier = this.currentTier;
      this.currentTier = tier;
      this.tierTransitionProgress = 0;
    }

    // Smooth transition animation
    if (this.tierTransitionProgress < 1) {
      this.tierTransitionProgress = Math.min(this.tierTransitionProgress + 0.04, 1);
    }

    // Set seed for drawing wobble only (NOT position)
    setSeed(Math.floor(frameCount / 5) * 4000);

    ctx.save();
    // Apply position — NO JITTER on x, y!
    ctx.translate(x, y + bobOffset);
    ctx.rotate(tilt * 0.05);

    // Draw shadow on water
    drawPaperShadow(ctx, -30, 5, 60, 15, { offsetX: 4, offsetY: 6, opacity: 0.2 });

    // If transitioning, draw both boats with crossfade
    if (this.tierTransitionProgress < 1 && this.previousTier !== this.currentTier) {
      const fadeOut = 1 - this.tierTransitionProgress;
      const fadeIn = this.tierTransitionProgress;

      // Previous boat fading out
      ctx.save();
      ctx.globalAlpha = fadeOut;
      this.drawTierBoat(ctx, this.previousTier, speed);
      ctx.restore();

      // New boat fading in
      ctx.save();
      ctx.globalAlpha = fadeIn;
      this.drawTierBoat(ctx, this.currentTier, speed);
      ctx.restore();
    } else {
      // Normal draw
      this.drawTierBoat(ctx, this.currentTier, speed);
    }

    ctx.restore();

    // Wake particles — continuous, no gaps
    this.updateWakeSmooth(x, y + bobOffset, speed, frameCount);
    this.drawWake(ctx);
  }

  private drawTierBoat(ctx: CanvasRenderingContext2D, tier: number, speed: number) {
    switch (tier) {
      case 0: this.drawRowboat(ctx, speed); break;
      case 1: this.drawSailboat(ctx, speed, 1); break;
      case 2: this.drawSailboat(ctx, speed, 2); break;
      case 3: this.drawSpeedboat(ctx, speed); break;
      case 4: this.drawSubmarine(ctx, speed); break;
      default: this.drawSailboat(ctx, speed, 1);
    }
  }

  private drawRowboat(ctx: CanvasRenderingContext2D, speed: number) {
    ctx.save();
    ctx.fillStyle = COLORS.wood;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;

    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.quadraticCurveTo(-20, 12, 0, 15);
    ctx.quadraticCurveTo(20, 12, 25, 0);
    ctx.lineTo(20, -5);
    ctx.quadraticCurveTo(0, -8, -20, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = COLORS.woodDark;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    for (let i = -15; i < 15; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, -4);
      ctx.lineTo(i + 3, 10);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const rowAngle = Math.sin(Date.now() * 0.003) * 0.3;
    ctx.strokeStyle = COLORS.woodDark;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-15, -2);
    ctx.lineTo(-25 + rowAngle * 10, -15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(15, -2);
    ctx.lineTo(25 - rowAngle * 10, -15);
    ctx.stroke();

    ctx.fillStyle = COLORS.woodDark;
    ctx.beginPath();
    ctx.ellipse(-25 + rowAngle * 10, -15, 4, 2, rowAngle, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(25 - rowAngle * 10, -15, 4, 2, -rowAngle, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawSailboat(ctx: CanvasRenderingContext2D, speed: number, sails: number) {
    ctx.save();
    ctx.fillStyle = COLORS.wood;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;

    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.quadraticCurveTo(-25, 15, 0, 18);
    ctx.quadraticCurveTo(25, 15, 30, 0);
    ctx.lineTo(25, -5);
    ctx.quadraticCurveTo(0, -8, -25, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = COLORS.woodDark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-20, -2);
    ctx.lineTo(20, -2);
    ctx.stroke();

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -50);
    ctx.stroke();

    const sailBillow = Math.min(speed * 0.02, 0.5) + Math.sin(Date.now() * 0.002) * 0.1;

    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(2, -45);
    ctx.quadraticCurveTo(25 + sailBillow * 20, -30, 2, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(5, -40);
    ctx.quadraticCurveTo(15 + sailBillow * 10, -28, 5, -12);
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (sails >= 2) {
      ctx.fillStyle = COLORS.paper;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, -42);
      ctx.quadraticCurveTo(-20 - sailBillow * 15, -30, -2, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = COLORS.coral;
    ctx.beginPath();
    ctx.moveTo(1, -50);
    ctx.lineTo(12, -46);
    ctx.lineTo(1, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(-20, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(20, -2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  private drawSpeedboat(ctx: CanvasRenderingContext2D, speed: number) {
    ctx.save();
    ctx.fillStyle = '#3A5A6A';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;

    ctx.beginPath();
    ctx.moveTo(-35, 0);
    ctx.quadraticCurveTo(-20, 12, 10, 12);
    ctx.lineTo(30, 8);
    ctx.lineTo(35, 0);
    ctx.lineTo(30, -3);
    ctx.quadraticCurveTo(0, -6, -30, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8BBCD4';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(5, -3);
    ctx.lineTo(15, -12);
    ctx.lineTo(25, -8);
    ctx.lineTo(20, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.ellipse(-32, -2, 5, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    if (speed > 50) {
      ctx.strokeStyle = COLORS.inkLight;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-40 - i * 10, -2 + i * 3);
        ctx.lineTo(-50 - i * 15, -2 + i * 3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private drawSubmarine(ctx: CanvasRenderingContext2D, speed: number) {
    ctx.save();
    ctx.fillStyle = '#4A6A7A';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;

    ctx.beginPath();
    ctx.ellipse(0, 0, 35, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8BBCD4';
    ctx.beginPath();
    ctx.ellipse(5, -8, 12, 6, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4A6A7A';
    ctx.beginPath();
    ctx.moveTo(-25, -5);
    ctx.lineTo(-35, -15);
    ctx.lineTo(-30, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-25, 5);
    ctx.lineTo(-35, 15);
    ctx.lineTo(-30, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#8BBCD4';
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-60, -8);
    ctx.lineTo(-60, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#8BBCD4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(20, -8);
    ctx.stroke();

    ctx.restore();
  }

  // === SMOOTH WAKE (no gaps, follows boat continuously) ===
  private updateWakeSmooth(x: number, y: number, speed: number, frameCount: number) {
    // Calculate distance moved since last frame
    const dx = x - this.lastWakeX;
    const dy = y - this.lastWakeY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    this.wakeAccumulator += distance;
    this.lastWakeX = x;
    this.lastWakeY = y;

    // Spawn foam based on distance traveled, not frame count
    const spawnInterval = Math.max(5 - speed * 0.02, 1); // pixels between spawns
    while (this.wakeAccumulator > spawnInterval) {
      this.wakeAccumulator -= spawnInterval;

      // Spawn at the back of the boat
      const spawnX = x - 25 - randomRange(0, 15);
      const spawnY = y + 12 + randomRange(-5, 5);

      if (this.wakeParticles.length < 40) {
        this.wakeParticles.push({
          x: spawnX,
          y: spawnY,
          life: 1,
          size: randomRange(2, 6) + speed * 0.01,
        });
      }
    }

    // Update existing particles
    this.wakeParticles = this.wakeParticles.filter(p => {
      p.life -= 0.015;
      // Drift with current (leftward)
      p.x -= 0.8 + speed * 0.005;
      // Gentle vertical spread
      p.y += Math.sin(p.x * 0.1) * 0.3;
      return p.life > 0;
    });
  }

  private drawWake(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.fillStyle = COLORS.foam;
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 0.5;

    this.wakeParticles.forEach(p => {
      ctx.globalAlpha = p.life * 0.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * p.life, p.size * 0.4 * p.life, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }
}

export default Boat;
