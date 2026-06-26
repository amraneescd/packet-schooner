import { COLORS, TIMING, FONTS } from '../style/DesignTokens';

// Seeded random for consistent jitter within a frame
let _seed = 12345;
export function setSeed(seed: number) {
  _seed = seed;
}

export function random(): number {
  _seed = (_seed * 16807 + 0) % 2147483647;
  return (_seed - 1) / 2147483646;
}

export function randomRange(min: number, max: number): number {
  return min + random() * (max - min);
}

// Stop-motion timing for DRAWING only (visual wobble, not position)
export function shouldUpdateStopMotion(frameCount: number, fps: number = TIMING.stopMotionFps): boolean {
  const hold = Math.floor(60 / fps);
  return frameCount % hold === 0;
}

// Get a consistent jitter offset for a given frame (for drawing wobble only)
export function getFrameJitter(frameCount: number, intensity: number = TIMING.jitterIntensity): [number, number] {
  setSeed(Math.floor(frameCount / 5) * 9999);
  return [randomRange(-intensity, intensity), randomRange(-intensity, intensity)];
}

// Jitter position for stop-motion feel (use sparingly - only for static decorative elements)
export function jitter(x: number, y: number, intensity: number = TIMING.jitterIntensity): [number, number] {
  return [
    x + randomRange(-intensity, intensity),
    y + randomRange(-intensity, intensity),
  ];
}

// Draw a line with hand-drawn wobble (applies to SHAPE, not position)
export function drawSketchyLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  options: {
    segments?: number;
    wobble?: number;
    width?: number;
    color?: string;
    opacity?: number;
  } = {}
) {
  const {
    segments = TIMING.wobbleSegments,
    wobble = 2,
    width = TIMING.lineWidth.medium,
    color = COLORS.ink,
    opacity = 1,
  } = options;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);

  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const x = x1 + (x2 - x1) * t + randomRange(-wobble, wobble);
    const y = y1 + (y2 - y1) * t + randomRange(-wobble, wobble);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

// Draw a wobbly circle (hand-drawn feel - SHAPE wobble only)
export function drawWobblyCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  options: {
    wobble?: number;
    width?: number;
    color?: string;
    fill?: string;
    opacity?: number;
  } = {}
) {
  const {
    wobble = 1.5,
    width = TIMING.lineWidth.medium,
    color = COLORS.ink,
    fill,
    opacity = 1,
  } = options;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const segments = 12;
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const r = radius + randomRange(-wobble, wobble);
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.stroke();
  ctx.restore();
}

// Draw a wobbly rectangle with paper-cut feel
export function drawWobblyRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    wobble?: number;
    width?: number;
    color?: string;
    fill?: string;
    opacity?: number;
    radius?: number;
  } = {}
) {
  const {
    wobble = 1.5,
    width = TIMING.lineWidth.medium,
    color = COLORS.ink,
    fill,
    opacity = 1,
    radius = 0,
  } = options;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  if (radius > 0) {
    const corners = [
      [x + radius, y], [x + w - radius, y],
      [x + w, y + radius], [x + w, y + h - radius],
      [x + w - radius, y + h], [x + radius, y + h],
      [x, y + h - radius], [x, y + radius],
    ];

    ctx.moveTo(corners[0][0] + randomRange(-wobble, wobble), corners[0][1] + randomRange(-wobble, wobble));

    for (let i = 0; i < 3; i++) {
      const t = (i + 1) / 3;
      const px = corners[0][0] + (corners[1][0] - corners[0][0]) * t;
      ctx.lineTo(px + randomRange(-wobble, wobble), corners[0][1] + randomRange(-wobble, wobble));
    }

    ctx.arcTo(corners[2][0], corners[2][1], corners[3][0], corners[3][1], radius);

    for (let i = 0; i < 3; i++) {
      const t = (i + 1) / 3;
      const py = corners[2][1] + (corners[3][1] - corners[2][1]) * t;
      ctx.lineTo(corners[2][0] + randomRange(-wobble, wobble), py + randomRange(-wobble, wobble));
    }

    ctx.arcTo(corners[4][0], corners[4][1], corners[5][0], corners[5][1], radius);

    for (let i = 0; i < 3; i++) {
      const t = (i + 1) / 3;
      const px = corners[4][0] + (corners[5][0] - corners[4][0]) * t;
      ctx.lineTo(px + randomRange(-wobble, wobble), corners[4][1] + randomRange(-wobble, wobble));
    }

    ctx.arcTo(corners[6][0], corners[6][1], corners[7][0], corners[7][1], radius);

    for (let i = 0; i < 3; i++) {
      const t = (i + 1) / 3;
      const py = corners[6][1] + (corners[7][1] - corners[6][1]) * t;
      ctx.lineTo(corners[6][0] + randomRange(-wobble, wobble), py + randomRange(-wobble, wobble));
    }

    ctx.arcTo(corners[0][0], corners[0][1], corners[1][0], corners[1][1], radius);
  } else {
    ctx.moveTo(x + randomRange(-wobble, wobble), y + randomRange(-wobble, wobble));
    ctx.lineTo(x + w + randomRange(-wobble, wobble), y + randomRange(-wobble, wobble));
    ctx.lineTo(x + w + randomRange(-wobble, wobble), y + h + randomRange(-wobble, wobble));
    ctx.lineTo(x + randomRange(-wobble, wobble), y + h + randomRange(-wobble, wobble));
  }
  ctx.closePath();

  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.stroke();
  ctx.restore();
}

// Draw a curved path with sketchy quality
export function drawSketchyCurve(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  options: {
    wobble?: number;
    width?: number;
    color?: string;
    fill?: string;
    opacity?: number;
    close?: boolean;
  } = {}
) {
  const {
    wobble = 1.5,
    width = TIMING.lineWidth.medium,
    color = COLORS.ink,
    fill,
    opacity = 1,
    close = false,
  } = options;

  if (points.length < 2) return;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(points[0][0] + randomRange(-wobble, wobble), points[0][1] + randomRange(-wobble, wobble));

  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i];
    ctx.lineTo(px + randomRange(-wobble, wobble), py + randomRange(-wobble, wobble));
  }

  if (close) ctx.closePath();

  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.stroke();
  ctx.restore();
}

// Cross-hatching for shadows (hand-drawn shading)
export function drawCrossHatch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    spacing?: number;
    angle?: number;
    color?: string;
    opacity?: number;
  } = {}
) {
  const {
    spacing = 8,
    angle = 45,
    color = COLORS.ink,
    opacity = 0.15,
  } = options;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.8;

  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const diagonal = Math.sqrt(w * w + h * h);

  for (let i = -diagonal; i < diagonal; i += spacing) {
    const x1 = x + i * cos;
    const y1 = y;
    const x2 = x1 + h * sin;
    const y2 = y1 + h * cos;

    ctx.beginPath();
    ctx.moveTo(x1 + randomRange(-0.5, 0.5), y1);
    ctx.lineTo(x2 + randomRange(-0.5, 0.5), y2);
    ctx.stroke();
  }
  ctx.restore();
}

// Draw paper shadow (offset hard shadow for cutout feel)
export function drawPaperShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    offsetX?: number;
    offsetY?: number;
    color?: string;
    opacity?: number;
  } = {}
) {
  const {
    offsetX = 3,
    offsetY = 4,
    color = COLORS.paperShadow,
    opacity = 0.4,
  } = options;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.fillRect(x + offsetX, y + offsetY, w, h);
  ctx.restore();
}

// Draw a speech bubble tail
export function drawBubbleTail(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string = COLORS.ink
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = TIMING.lineWidth.medium;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = COLORS.paper;

  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX + randomRange(-1, 1), toY + randomRange(-1, 1));
  ctx.lineTo(fromX + (toX - fromX) * 0.3, fromY + (toY - fromY) * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Draw a simple star/cross (for sparkle effects)
export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string = COLORS.mustard
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();

  const d = size * 0.7;
  ctx.beginPath();
  ctx.moveTo(x - d, y - d);
  ctx.lineTo(x + d, y + d);
  ctx.moveTo(x + d, y - d);
  ctx.lineTo(x - d, y + d);
  ctx.stroke();
  ctx.restore();
}

// Draw "Zzz" for sleepy state
export function drawZzz(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  scale: number = 1
) {
  const offset = Math.sin(time * 0.05) * 5;
  ctx.save();
  ctx.font = `${16 * scale}px ${FONTS.body}`;
  ctx.fillStyle = COLORS.ink;
  ctx.globalAlpha = 0.6;
  ctx.fillText('Z', x + offset, y);
  ctx.font = `${12 * scale}px ${FONTS.body}`;
  ctx.fillText('z', x + 12 + offset * 0.7, y - 8);
  ctx.restore();
}

// Draw a simple arrow (for compass, pointers)
export function drawSketchyArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  color: string = COLORS.ink
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(length, 0);
  ctx.lineTo(length - 6, -4);
  ctx.moveTo(length, 0);
  ctx.lineTo(length - 6, 4);
  ctx.stroke();
  ctx.restore();
}
