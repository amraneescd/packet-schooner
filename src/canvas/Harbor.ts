import { COLORS, TIMING } from '../style/DesignTokens';
import { setSeed, drawSketchyLine, drawWobblyCircle, drawWobblyRect, drawPaperShadow, drawCrossHatch, randomRange } from './SketchUtils';

export interface HarborState {
  x: number;
  y: number;
  frameCount: number;
}

export class Harbor {
  draw(ctx: CanvasRenderingContext2D, state: HarborState) {
    const { x, y, frameCount } = state;

    setSeed(Math.floor(frameCount / 5) * 7000);

    ctx.save();
    ctx.translate(x, y);

    // Dock shadow
    drawPaperShadow(ctx, -60, -10, 120, 30, { offsetX: 4, offsetY: 6, opacity: 0.2 });

    // Dock planks
    ctx.save();
    ctx.fillStyle = COLORS.wood;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.thin;

    for (let i = 0; i < 5; i++) {
      const plankY = -10 + i * 6;
      const wobble = randomRange(-1, 1);

      ctx.fillRect(-60 + wobble, plankY, 120, 5);
      ctx.strokeRect(-60 + wobble, plankY, 120, 5);

      // Nail heads
      drawWobblyCircle(ctx, -50 + wobble, plankY + 2.5, 1, { fill: COLORS.ink, width: 0.5 });
      drawWobblyCircle(ctx, 50 + wobble, plankY + 2.5, 1, { fill: COLORS.ink, width: 0.5 });
    }
    ctx.restore();

    // Posts
    ctx.save();
    ctx.fillStyle = COLORS.woodDark;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;

    [-55, -20, 20, 55].forEach(px => {
      ctx.fillRect(px - 3, -25, 6, 15);
      ctx.strokeRect(px - 3, -25, 6, 15);

      // Post cap
      ctx.fillStyle = COLORS.wood;
      ctx.beginPath();
      ctx.ellipse(px, -26, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = COLORS.woodDark;
    });
    ctx.restore();

    // Rope coiled on dock
    ctx.save();
    ctx.strokeStyle = '#C4A882';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const ropeX = 35;
    const ropeY = -5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(ropeX, ropeY - i * 3, 8 - i * 2, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Barrels
    this.drawBarrel(ctx, -40, -15);
    this.drawBarrel(ctx, -45, -8);

    // Lantern on post
    this.drawLantern(ctx, -55, -30, frameCount);

    ctx.restore();
  }

  private drawBarrel(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);

    // Shadow
    drawPaperShadow(ctx, -8, 0, 16, 18, { offsetX: 2, offsetY: 3, opacity: 0.2 });

    ctx.fillStyle = COLORS.wood;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;

    // Barrel body
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-8, 14);
    ctx.quadraticCurveTo(0, 18, 8, 14);
    ctx.lineTo(8, 0);
    ctx.fill();
    ctx.stroke();

    // Bands
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 5, 8, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 10, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, frameCount: number) {
    const flicker = Math.sin(frameCount * 0.1) * 0.1 + 0.9;

    ctx.save();
    ctx.translate(x, y);

    // Glow
    ctx.save();
    ctx.globalAlpha = 0.3 * flicker;
    ctx.fillStyle = '#F5E6A8';
    ctx.beginPath();
    ctx.arc(0, 5, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lantern body
    ctx.fillStyle = '#F5E6A8';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-5, 10);
    ctx.lineTo(5, 10);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(0, -4);
    ctx.lineTo(6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Handle
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -4, 4, Math.PI, 0);
    ctx.stroke();

    ctx.restore();
  }
}

export default Harbor;
