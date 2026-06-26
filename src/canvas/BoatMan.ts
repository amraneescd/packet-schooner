import { COLORS, TIMING, FONTS } from '../style/DesignTokens';
import { CharacterEmotion } from '../types';
import {
  setSeed,
  jitter,
  drawWobblyCircle,
  drawSketchyLine,
  drawCrossHatch,
  drawZzz,
  drawSparkle,
  randomRange,
} from './SketchUtils';

export interface BoatManState {
  emotion: CharacterEmotion;
  frameCount: number;
  boatSpeed: number;
  latency: number;
  jitter: number;
  packetLoss: number;
  isMoving: boolean;
  testPhase: string;
}

export class BoatMan {
  private blinkTimer: number = 0;
  private isBlinking: boolean = false;
  private sweatDropTimer: number = 0;
  private sweatDrops: Array<{ x: number; y: number; offset: number }> = [];
  private hairBlowAmount: number = 0;
  private bodyBob: number = 0;
  private armPose: number = 0; // 0=relaxed, 1=holding, 2=up, 3=rowing

  update(state: BoatManState) {
    const { frameCount, boatSpeed, latency, emotion, isMoving } = state;

    // Blinking
    this.blinkTimer++;
    if (this.blinkTimer > 120 + Math.random() * 180) {
      this.isBlinking = true;
      if (this.blinkTimer > 125 + Math.random() * 180) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    // Sweat drops for worried/nervous states
    if (emotion === 'worried' || emotion === 'nervous') {
      this.sweatDropTimer++;
      if (this.sweatDropTimer > 60 && this.sweatDrops.length < 3) {
        this.sweatDrops.push({
          x: randomRange(-8, 8),
          y: -15,
          offset: randomRange(0, 10),
        });
        this.sweatDropTimer = 0;
      }
    } else {
      this.sweatDrops = [];
    }

    // Hair blow based on speed
    this.hairBlowAmount = Math.min(boatSpeed / 100, 1);

    // Body bob
    this.bodyBob = Math.sin(frameCount * 0.05) * 2;

    // Arm pose based on emotion and speed
    if (emotion === 'excited' || emotion === 'surprised') {
      this.armPose = 2; // hands up
    } else if (emotion === 'worried' || emotion === 'nervous') {
      this.armPose = 1; // holding on
    } else if (boatSpeed < 5 && isMoving) {
      this.armPose = 3; // rowing
    } else {
      this.armPose = 0; // relaxed
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number = 1,
    state: BoatManState
  ) {
    setSeed(Math.floor(state.frameCount / 5) * 1000); // Consistent jitter per stop-motion frame

    const { emotion, frameCount, boatSpeed, latency } = state;
    const baseX = x;
    const baseY = y + this.bodyBob;

    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(scale, scale);

    // Shadow
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.ellipse(0, 22, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Legs (sitting pose)
    this.drawLegs(ctx, emotion);

    // Body / Shirt
    this.drawBody(ctx, emotion);

    // Arms
    this.drawArms(ctx, emotion, this.armPose);

    // Head
    this.drawHead(ctx, emotion, frameCount, boatSpeed);

    // Accessories based on emotion
    if (emotion === 'sleepy') {
      drawZzz(ctx, 12, -35, frameCount, 0.8);
    }

    if (emotion === 'sick') {
      this.drawGreenFace(ctx);
    }

    if (emotion === 'confused') {
      this.drawQuestionMark(ctx, frameCount);
    }

    // Sweat drops
    if (this.sweatDrops.length > 0) {
      this.drawSweatDrops(ctx);
    }

    ctx.restore();
  }

  private drawLegs(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion) {
    const legColor = COLORS.shirt;
    const pantColor = '#3A3A3A';

    // Left leg (bent)
    ctx.save();
    ctx.fillStyle = pantColor;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.thin;
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(-14, 18);
    ctx.lineTo(-6, 20);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right leg (bent)
    ctx.save();
    ctx.fillStyle = pantColor;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.thin;
    ctx.beginPath();
    ctx.moveTo(2, 10);
    ctx.lineTo(8, 18);
    ctx.lineTo(16, 16);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Shoes
    drawWobblyCircle(ctx, -10, 20, 4, { fill: '#2A2A2A', width: 1.5 });
    drawWobblyCircle(ctx, 12, 17, 4, { fill: '#2A2A2A', width: 1.5 });
  }

  private drawBody(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion) {
    const shirtColor = emotion === 'sick' ? '#C4D4A8' : COLORS.shirt;

    ctx.save();
    ctx.fillStyle = shirtColor;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;

    // Slightly squash/stretch based on emotion
    let scaleY = 1;
    let scaleX = 1;
    if (emotion === 'excited') { scaleY = 1.1; scaleX = 0.95; }
    if (emotion === 'surprised') { scaleY = 0.9; scaleX = 1.05; }

    ctx.scale(scaleX, scaleY);

    // Shirt body (rounded rectangle-ish)
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-14, 10);
    ctx.quadraticCurveTo(0, 14, 14, 10);
    ctx.lineTo(12, -5);
    ctx.quadraticCurveTo(0, -8, -12, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stripes on shirt (like reference image)
    ctx.save();
    ctx.strokeStyle = COLORS.inkLight;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    for (let i = -8; i < 10; i += 4) {
      ctx.beginPath();
      ctx.moveTo(-13, i);
      ctx.lineTo(13, i);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  private drawArms(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion, pose: number) {
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.thin;
    ctx.lineCap = 'round';

    const skinColor = emotion === 'sick' ? '#C4D4A8' : COLORS.skin;

    if (pose === 0) {
      // Relaxed - one on boat, one free
      // Left arm (resting on boat edge)
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(-20, 5);
      ctx.lineTo(-18, 12);
      ctx.stroke();
      drawWobblyCircle(ctx, -18, 12, 3, { fill: skinColor, width: 1.5 });

      // Right arm (relaxed)
      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(20, 4);
      ctx.lineTo(18, 10);
      ctx.stroke();
      drawWobblyCircle(ctx, 18, 10, 3, { fill: skinColor, width: 1.5 });
    } else if (pose === 1) {
      // Holding on for dear life
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(-20, 2);
      ctx.lineTo(-22, 8);
      ctx.stroke();
      drawWobblyCircle(ctx, -22, 8, 3, { fill: skinColor, width: 1.5 });

      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(20, 2);
      ctx.lineTo(22, 8);
      ctx.stroke();
      drawWobblyCircle(ctx, 22, 8, 3, { fill: skinColor, width: 1.5 });
    } else if (pose === 2) {
      // Hands up!
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(-18, -12);
      ctx.lineTo(-16, -18);
      ctx.stroke();
      drawWobblyCircle(ctx, -16, -18, 3, { fill: skinColor, width: 1.5 });

      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(18, -12);
      ctx.lineTo(16, -18);
      ctx.stroke();
      drawWobblyCircle(ctx, 16, -18, 3, { fill: skinColor, width: 1.5 });
    } else if (pose === 3) {
      // Rowing
      const rowOffset = Math.sin(Date.now() * 0.005) * 5;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(-22 + rowOffset, 8);
      ctx.lineTo(-20 + rowOffset, 16);
      ctx.stroke();
      drawWobblyCircle(ctx, -20 + rowOffset, 16, 3, { fill: skinColor, width: 1.5 });

      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(22 + rowOffset, 8);
      ctx.lineTo(20 + rowOffset, 16);
      ctx.stroke();
      drawWobblyCircle(ctx, 20 + rowOffset, 16, 3, { fill: skinColor, width: 1.5 });
    }
  }

  private drawHead(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion, frameCount: number, boatSpeed: number) {
    const skinColor = emotion === 'sick' ? '#C4D4A8' : COLORS.skin;

    ctx.save();

    // Head shape (slightly oval)
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = TIMING.lineWidth.medium;
    ctx.beginPath();
    ctx.ellipse(0, -18, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair
    this.drawHair(ctx, emotion, boatSpeed);

    // Face features
    this.drawFace(ctx, emotion);

    // Hat (if not in storm)
    if (emotion !== 'worried' && emotion !== 'nervous') {
      this.drawHat(ctx, emotion, boatSpeed);
    }

    ctx.restore();
  }

  private drawHair(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion, boatSpeed: number) {
    ctx.save();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';

    // Hair blowing in wind based on speed
    const blowX = Math.min(boatSpeed * 0.3, 8);

    // Top hair
    ctx.beginPath();
    ctx.moveTo(-12, -28);
    ctx.lineTo(-8 + blowX * 0.5, -34);
    ctx.lineTo(0 + blowX * 0.3, -33);
    ctx.lineTo(8 + blowX * 0.5, -34);
    ctx.lineTo(12, -28);
    ctx.stroke();

    // Hair strands
    for (let i = 0; i < 5; i++) {
      const startX = -10 + i * 5;
      const endX = startX + blowX + randomRange(-2, 2);
      ctx.beginPath();
      ctx.moveTo(startX, -30);
      ctx.lineTo(endX, -36 + randomRange(-2, 2));
      ctx.stroke();
    }

    // Side hair
    ctx.beginPath();
    ctx.moveTo(-14, -20);
    ctx.lineTo(-16, -10);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, -20);
    ctx.lineTo(16, -10);
    ctx.stroke();

    ctx.restore();
  }

  private drawFace(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion) {
    ctx.save();

    // Eyes
    if (this.isBlinking && emotion !== 'surprised' && emotion !== 'sleepy') {
      // Closed eyes (lines)
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, -18);
      ctx.lineTo(-4, -18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.lineTo(8, -18);
      ctx.stroke();
    } else {
      switch (emotion) {
        case 'sleepy':
          // Closed eyes with lines
          ctx.strokeStyle = COLORS.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-8, -18);
          ctx.lineTo(-4, -18);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(4, -18);
          ctx.lineTo(8, -18);
          ctx.stroke();
          break;

        case 'surprised':
        case 'excited':
          // Wide eyes - large circles
          drawWobblyCircle(ctx, -6, -20, 4, { fill: COLORS.ink, width: 1 });
          drawWobblyCircle(ctx, 6, -20, 4, { fill: COLORS.ink, width: 1 });
          // Highlights
          drawWobblyCircle(ctx, -7, -22, 1.5, { fill: COLORS.paper, width: 0 });
          drawWobblyCircle(ctx, 5, -22, 1.5, { fill: COLORS.paper, width: 0 });
          break;

        case 'worried':
        case 'nervous':
          // Small worried eyes
          drawWobblyCircle(ctx, -6, -18, 2.5, { fill: COLORS.ink, width: 1 });
          drawWobblyCircle(ctx, 6, -18, 2.5, { fill: COLORS.ink, width: 1 });
          // Eyebrows angled down
          ctx.strokeStyle = COLORS.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-10, -24);
          ctx.lineTo(-4, -22);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(4, -22);
          ctx.lineTo(10, -24);
          ctx.stroke();
          break;

        case 'confused':
          // One eye bigger
          drawWobblyCircle(ctx, -6, -18, 3, { fill: COLORS.ink, width: 1 });
          drawWobblyCircle(ctx, 6, -18, 2, { fill: COLORS.ink, width: 1 });
          // Raised eyebrow
          ctx.strokeStyle = COLORS.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-10, -24);
          ctx.lineTo(-4, -25);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(4, -23);
          ctx.lineTo(10, -24);
          ctx.stroke();
          break;

        case 'sick':
          // X eyes
          ctx.strokeStyle = COLORS.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-9, -21);
          ctx.lineTo(-3, -15);
          ctx.moveTo(-3, -21);
          ctx.lineTo(-9, -15);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(3, -21);
          ctx.lineTo(9, -15);
          ctx.moveTo(9, -21);
          ctx.lineTo(3, -15);
          ctx.stroke();
          break;

        default:
          // Normal dot eyes
          drawWobblyCircle(ctx, -6, -18, 2.5, { fill: COLORS.ink, width: 1 });
          drawWobblyCircle(ctx, 6, -18, 2.5, { fill: COLORS.ink, width: 1 });
      }
    }

    // Blush (for happy/excited/idle)
    if (['happy', 'excited', 'idle', 'proud'].includes(emotion)) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = COLORS.blush;
      ctx.beginPath();
      ctx.ellipse(-10, -12, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, -12, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Mouth
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();

    switch (emotion) {
      case 'happy':
      case 'proud':
        ctx.arc(0, -10, 5, 0.2, Math.PI - 0.2);
        ctx.stroke();
        break;
      case 'excited':
        ctx.arc(0, -10, 6, 0.1, Math.PI - 0.1);
        ctx.stroke();
        break;
      case 'surprised':
      case 'confused':
        drawWobblyCircle(ctx, 0, -8, 3, { width: 1.5 });
        break;
      case 'worried':
      case 'nervous':
        ctx.arc(0, -6, 5, Math.PI + 0.2, -0.2);
        ctx.stroke();
        break;
      case 'sleepy':
        ctx.moveTo(-4, -8);
        ctx.lineTo(4, -8);
        ctx.stroke();
        break;
      case 'sick':
        // Wavy mouth
        ctx.moveTo(-5, -8);
        ctx.lineTo(-2, -10);
        ctx.lineTo(0, -8);
        ctx.lineTo(2, -10);
        ctx.lineTo(5, -8);
        ctx.stroke();
        break;
      default:
        // Small smile
        ctx.arc(0, -10, 4, 0.2, Math.PI - 0.2);
        ctx.stroke();
    }

    ctx.restore();
  }

  private drawHat(ctx: CanvasRenderingContext2D, emotion: CharacterEmotion, boatSpeed: number) {
    const hatBlow = Math.min(boatSpeed * 0.2, 5);

    ctx.save();
    ctx.fillStyle = COLORS.hat;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;

    // Hat brim
    ctx.beginPath();
    ctx.ellipse(0 + hatBlow, -32, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hat dome
    ctx.beginPath();
    ctx.ellipse(0 + hatBlow * 0.5, -35, 10, 8, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Hat band
    ctx.strokeStyle = COLORS.hatBand;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10 + hatBlow * 0.5, -34);
    ctx.lineTo(10 + hatBlow * 0.5, -34);
    ctx.stroke();

    // If worried, hat is tilted
    if (emotion === 'worried') {
      ctx.save();
      ctx.translate(0, -32);
      ctx.rotate(0.3);
      ctx.translate(0, 32);
      // Redraw just the dome tilted
      ctx.fillStyle = COLORS.hat;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -35, 10, 8, 0, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawGreenFace(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#7A9E7E';
    ctx.beginPath();
    ctx.ellipse(0, -18, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawQuestionMark(ctx: CanvasRenderingContext2D, frameCount: number) {
    const float = Math.sin(frameCount * 0.05) * 3;
    ctx.save();
    ctx.font = `20px ${FONTS.body}`;
    ctx.fillStyle = COLORS.ink;
    ctx.fillText('?', 12, -35 + float);
    ctx.restore();
  }

  private drawSweatDrops(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.fillStyle = '#8BBCD4';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 0.8;

    this.sweatDrops.forEach((drop, i) => {
      drop.y += 0.3; // Fall slowly
      if (drop.y > 10) drop.y = -15;

      const x = drop.x + Math.sin(Date.now() * 0.003 + i) * 2;
      drawWobblyCircle(ctx, x, drop.y, 2, { fill: '#8BBCD4', width: 0.8 });
    });
    ctx.restore();
  }
}

export default BoatMan;
