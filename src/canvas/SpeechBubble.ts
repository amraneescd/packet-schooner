import { COLORS, TIMING, FONTS } from '../style/DesignTokens';
import { SpeechBubble as SpeechBubbleType } from '../types';
import { setSeed, drawWobblyCircle, randomRange } from './SketchUtils';

export class SpeechBubbleRenderer {
  private bubbles: SpeechBubbleType[] = [];
  private lastEmotion: string = '';
  private emotionTimer: number = 0;
  private bubbleCooldown: number = 0;
  private shownTexts: Set<string> = new Set();
  private phaseStartTime: number = 0;
  private lastPhase: string = '';

  // Predefined reactions for each emotion/phase
  private reactions: Record<string, string[]> = {
    idle: [
      "Nice day for sailing...",
      "I could use some coffee ☕",
      "Waiting for the wind...",
      "Beautiful horizon today",
    ],
    happy: [
      "Here we go! ⚓",
      "Feeling good! 🌊",
      "Nice breeze today!",
      "Smooth sailing! ⛵",
    ],
    surprised: [
      "Whoa! 🎉",
      "That was fast!",
      "Did you see that?!",
      "Hold on! 🎩",
    ],
    worried: [
      "Is it supposed to rain? 🌧️",
      "The waves are getting big...",
      "Maybe we should turn back?",
      "My hat! 💨",
    ],
    excited: [
      "WHEEE! 🚀",
      "We're flying! ✨",
      "Hold my hat! 🎩",
      "This is amazing! 🌟",
      "Full speed ahead! ⚡",
    ],
    nervous: [
      "Everything okay? 🤔",
      "Did we lose something?",
      "Feeling a bit shaky...",
      "Is that normal?",
    ],
    sleepy: [
      "Just resting my eyes...",
      "So peaceful... 🌙",
      "Maybe a quick nap?",
      "Zzz...",
    ],
    confused: [
      "Hmm? 🤨",
      "What happened?",
      "Did I miss something?",
      "That's odd...",
    ],
    proud: [
      "We made it! 🏆",
      "Great voyage! ⚓",
      "Another successful trip!",
      "Time to celebrate! 🎉",
    ],
    sick: [
      "Oof... 🤢",
      "My stomach...",
      "Too many waves...",
      "I need to sit down...",
    ],
    'test-start': [
      "Anchors away! ⚓",
      "Let's test the waters!",
      "Ready when you are!",
      "Setting sail! 🌊",
    ],
    'test-complete': [
      "Voyage complete! 📜",
      "Back to port! 🏠",
      "What a journey! ☕",
      "Time for a break!",
    ],
    'test-downloading': [
      "Downloading the mainframe...",
      "So much data! 📊",
      "Keep it coming!",
      "Loading... loading...",
    ],
  };

  update(
    emotion: string,
    testPhase: string,
    frameCount: number,
    boatX: number,
    boatY: number
  ) {
    this.emotionTimer++;
    this.bubbleCooldown = Math.max(0, this.bubbleCooldown - 1);

    // Remove expired bubbles and reposition active ones every frame
    const now = Date.now();
    this.bubbles = this.bubbles.filter(b => now - b.createdAt < b.duration);
    for (const b of this.bubbles) {
      b.x = boatX;
      b.y = boatY - 60;
    }

    // Detect phase changes
    if (testPhase !== this.lastPhase) {
      this.phaseStartTime = frameCount;
      this.shownTexts.clear(); // Clear shown texts on phase change
      this.lastPhase = testPhase;

      // Show phase-specific bubble immediately on change
      if (testPhase === 'download') {
        this.showBubble('test-start', boatX, boatY - 60, emotion, true);
      } else if (testPhase === 'complete') {
        this.showBubble('test-complete', boatX, boatY - 60, emotion, true);
      }
      return;
    }

    // Don't show bubbles during cooldown
    if (this.bubbleCooldown > 0) return;

    // Determine if we should show a new bubble
    const shouldShowBubble = this.shouldShowBubble(emotion, testPhase, frameCount);

    if (shouldShowBubble) {
      const key = this.getReactionKey(emotion, testPhase);
      const options = this.reactions[key] || this.reactions.idle;

      // Filter out already-shown texts
      const availableOptions = options.filter(t => !this.shownTexts.has(t));

      // If all shown, reset for this phase
      if (availableOptions.length === 0) {
        this.shownTexts.clear();
      }

      const text = availableOptions.length > 0 
        ? availableOptions[Math.floor(Math.random() * availableOptions.length)]
        : options[Math.floor(Math.random() * options.length)];

      this.showBubble(key, boatX, boatY - 60, emotion, false, text);
      this.emotionTimer = 0;
      this.lastEmotion = emotion;
    }
  }

  private shouldShowBubble(emotion: string, testPhase: string, frameCount: number): boolean {
    // Phase-specific rules
    if (testPhase === 'idle') {
      // Only show idle bubbles occasionally
      return this.emotionTimer > 300 && Math.random() < 0.02;
    }

    if (testPhase === 'latency') {
      return false; // Too quick, no bubbles
    }

    if (testPhase === 'download') {
      // Show bubbles during download, spaced out
      const timeInPhase = frameCount - this.phaseStartTime;
      return timeInPhase > 60 && this.emotionTimer > 180 && Math.random() < 0.03;
    }

    if (testPhase === 'upload') {
      return this.emotionTimer > 120 && Math.random() < 0.05;
    }

    if (testPhase === 'complete') {
      // Only show completion bubbles once
      return this.emotionTimer > 60 && this.bubbles.length === 0;
    }

    return false;
  }

  private getReactionKey(emotion: string, testPhase: string): string {
    if (testPhase === 'download') return 'test-downloading';
    if (testPhase === 'complete') return 'test-complete';
    if (testPhase === 'idle') return emotion;
    return emotion;
  }

  private showBubble(
    key: string,
    x: number,
    y: number,
    emotion: string,
    force: boolean = false,
    specificText?: string
  ) {
    // Don't stack too many
    if (this.bubbles.length >= 2 && !force) {
      return;
    }

    const text = specificText || '';
    if (!text) return;

    // Mark as shown
    this.shownTexts.add(text);

    // Set cooldown (120 frames = ~2 seconds at 60fps)
    this.bubbleCooldown = 180;

    this.bubbles.push({
      id: Math.random().toString(36).substr(2, 9),
      text,
      emotion: emotion as any,
      x,
      y,
      createdAt: Date.now(),
      duration: TIMING.speechBubbleDuration,
    });
  }

  addBubble(text: string, x: number, y: number, emotion: string) {
    if (this.bubbles.length >= 2) {
      this.bubbles.shift();
    }

    this.bubbles.push({
      id: Math.random().toString(36).substr(2, 9),
      text,
      emotion: emotion as any,
      x,
      y,
      createdAt: Date.now(),
      duration: TIMING.speechBubbleDuration,
    });
  }

  draw(ctx: CanvasRenderingContext2D, frameCount: number) {
    const now = Date.now();

    this.bubbles.forEach((bubble, index) => {
      const age = now - bubble.createdAt;
      const progress = age / bubble.duration;

      // Pop in animation
      let scale = 1;
      let opacity = 1;

      if (progress < 0.1) {
        scale = (progress / 0.1) * 1.2;
      } else if (progress < 0.15) {
        scale = 1 - (progress - 0.1) / 0.05 * 0.2;
      } else if (progress > 0.8) {
        opacity = 1 - (progress - 0.8) / 0.2;
      }

      this.drawSingleBubble(ctx, bubble, scale, opacity, index);
    });
  }

  private drawSingleBubble(
    ctx: CanvasRenderingContext2D,
    bubble: SpeechBubbleType,
    scale: number,
    opacity: number,
    index: number
  ) {
    setSeed(Math.floor(Date.now() / 100) * 1000 + index);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(bubble.x, bubble.y);
    ctx.scale(scale, scale);

    // Measure text
    ctx.font = `18px ${FONTS.body}`;
    const metrics = ctx.measureText(bubble.text);
    const textWidth = metrics.width;
    const padding = 16;
    const bubbleWidth = textWidth + padding * 2;
    const bubbleHeight = 36;

    // Paper shadow
    ctx.save();
    ctx.globalAlpha = 0.3 * opacity;
    ctx.fillStyle = COLORS.paperShadow;
    ctx.beginPath();
    ctx.ellipse(
      bubbleWidth / 2 + 3,
      bubbleHeight / 2 + 4,
      bubbleWidth / 2,
      bubbleHeight / 2,
      0, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // Bubble body
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    const segments = 16;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const rx = bubbleWidth / 2 + randomRange(-1, 1);
      const ry = bubbleHeight / 2 + randomRange(-1, 1);
      const px = Math.cos(angle) * rx;
      const py = Math.sin(angle) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail pointing down to character
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.moveTo(0, bubbleHeight / 2);
    ctx.lineTo(-6, bubbleHeight / 2 + 12);
    ctx.lineTo(6, bubbleHeight / 2 + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = COLORS.ink;
    ctx.font = `18px ${FONTS.body}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubble.text, 0, 0);

    ctx.restore();
  }

  clear() {
    this.bubbles = [];
    this.shownTexts.clear();
    this.bubbleCooldown = 0;
  }
}

export default SpeechBubbleRenderer;
