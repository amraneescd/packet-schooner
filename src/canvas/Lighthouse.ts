import { COLORS, TIMING } from '../style/DesignTokens';
import { setSeed, drawWobblyCircle, drawSketchyLine, drawCrossHatch, drawPaperShadow, randomRange } from './SketchUtils';

export interface LighthouseState {
  x: number;
  y: number;
  frameCount: number;
  beamAngle: number;
  keeperVisible: boolean;
}

export class Lighthouse {
  draw(ctx: CanvasRenderingContext2D, state: LighthouseState) {
    const { x, y, frameCount, beamAngle, keeperVisible } = state;

    setSeed(Math.floor(frameCount / 5) * 6000);

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    drawPaperShadow(ctx, -25, 0, 50, 120, { offsetX: 5, offsetY: 8, opacity: 0.25 });

    // Rocks base
    ctx.save();
    ctx.fillStyle = '#8A8A8A';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-35, 100);
    ctx.lineTo(-30, 85);
    ctx.lineTo(-20, 80);
    ctx.lineTo(-10, 88);
    ctx.lineTo(0, 82);
    ctx.lineTo(10, 88);
    ctx.lineTo(20, 80);
    ctx.lineTo(30, 85);
    ctx.lineTo(35, 100);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Tower
    ctx.save();
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;

    ctx.beginPath();
    ctx.moveTo(-20, 85);
    ctx.lineTo(-15, 20);
    ctx.lineTo(15, 20);
    ctx.lineTo(20, 85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Horizontal stripes
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const stripeY = 35 + i * 18;
      const leftX = -18 + i * 1.5;
      const rightX = 18 - i * 1.5;
      ctx.beginPath();
      ctx.moveTo(leftX, stripeY);
      ctx.lineTo(rightX, stripeY);
      ctx.stroke();
    }

    // Vertical texture lines
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.3;
    for (let i = -10; i <= 10; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 22);
      ctx.lineTo(i + 2, 83);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Lantern room
    ctx.save();
    ctx.fillStyle = '#F5E6A8';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-18, 20);
    ctx.lineTo(-18, 5);
    ctx.lineTo(18, 5);
    ctx.lineTo(18, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glass panes
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(18, 12);
    ctx.stroke();

    ctx.restore();

    // Roof
    ctx.save();
    ctx.fillStyle = COLORS.ink;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 5);
    ctx.lineTo(0, -15);
    ctx.lineTo(22, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Light beam
    this.drawBeam(ctx, beamAngle, frameCount);

    // Keeper in window
    if (keeperVisible) {
      this.drawKeeper(ctx, frameCount);
    }

    ctx.restore();
  }

  private drawBeam(ctx: CanvasRenderingContext2D, angle: number, frameCount: number) {
    ctx.save();
    ctx.translate(0, 12);
    ctx.rotate(angle);

    // Beam cone
    ctx.save();
    ctx.fillStyle = '#F5E6A8';
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(120, -25);
    ctx.lineTo(120, 25);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Beam dashed lines
    ctx.strokeStyle = '#F5E6A8';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    ctx.setLineDash([8, 8]);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(120, -20);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(120, 20);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  private drawKeeper(ctx: CanvasRenderingContext2D, frameCount: number) {
    const bob = Math.sin(frameCount * 0.05) * 2;

    ctx.save();
    ctx.translate(0, 12 + bob);

    // Tiny person
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(0, 8);
    ctx.stroke();

    // Arms waving
    const wave = Math.sin(frameCount * 0.1) * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(-4 + wave, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(4 - wave, 2);
    ctx.stroke();

    ctx.restore();
  }
}

export default Lighthouse;
