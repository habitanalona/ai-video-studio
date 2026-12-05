import type { CaptionStyle, KenBurnsEffect } from '../types/video.types';

export async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load scene image: ${src}`));
    img.src = src;
  });
}

export function createProceduralSceneBackdrop(
  width: number,
  height: number,
  _promptText: string,
  sceneIndex: number,
  progress = 0
): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return offscreen;

  const palettes = [
    ['#090d16', '#1e1b4b', '#4338ca'],
    ['#050b14', '#0c4a6e', '#0284c7'],
    ['#0d0714', '#3b0764', '#7e22ce'],
    ['#06120e', '#064e3b', '#059669'],
  ];
  const [c1, c2, c3] = palettes[sceneIndex % palettes.length];

  // 1. Deep cinematic base gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.55, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 2. Drifting ambient light orbs (animated across scene progress 0 -> 1)
  const angle = progress * Math.PI * 2;
  const orb1X = width * (0.28 + Math.cos(angle) * 0.12);
  const orb1Y = height * (0.35 + Math.sin(angle) * 0.1);
  const radial1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, width * 0.42);
  radial1.addColorStop(0, 'rgba(99, 102, 241, 0.34)');
  radial1.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = radial1;
  ctx.fillRect(0, 0, width, height);

  const orb2X = width * (0.74 - Math.cos(angle) * 0.14);
  const orb2Y = height * (0.62 - Math.sin(angle) * 0.12);
  const radial2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, width * 0.38);
  radial2.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
  radial2.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = radial2;
  ctx.fillRect(0, 0, width, height);

  // 3. Subtle moving horizon grid lines for depth
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  const gridSpacing = Math.round(height / 8);
  const shiftY = (progress * gridSpacing * 2) % gridSpacing;
  for (let y = shiftY; y < height; y += gridSpacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 4. Animated audio-wave equalizer bars in the upper-center focal area
  const barCount = 24;
  const barWidth = Math.max(4, Math.round(width * 0.006));
  const barGap = Math.max(4, Math.round(width * 0.005));
  const totalWaveWidth = barCount * (barWidth + barGap);
  const startX = (width - totalWaveWidth) / 2;
  const centerY = height * 0.42;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  for (let i = 0; i < barCount; i++) {
    const wave =
      Math.sin(progress * Math.PI * 10 + i * 0.55) * 0.5 +
      Math.cos(progress * Math.PI * 6 - i * 0.35) * 0.5;
    const barHeight = Math.max(10, Math.abs(wave) * height * 0.14);
    ctx.beginPath();
    ctx.roundRect(
      startX + i * (barWidth + barGap),
      centerY - barHeight / 2,
      barWidth,
      barHeight,
      4
    );
    ctx.fill();
  }

  return offscreen;
}

export function drawFrameWithKenBurns(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  progress: number, // 0.0 to 1.0 across scene
  effect: KenBurnsEffect
): void {
  const canvasWidth = ctx.canvas.width;
  const canvasHeight = ctx.canvas.height;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  const coverScale = Math.max(canvasWidth / sourceWidth, canvasHeight / sourceHeight);
  let zoom = 1.0;
  let offsetX = 0;
  let offsetY = 0;

  switch (effect) {
    case 'zoom-in':
      zoom = 1.0 + progress * 0.14;
      break;
    case 'zoom-out':
      zoom = 1.14 - progress * 0.14;
      break;
    case 'pan-left':
      zoom = 1.12;
      offsetX = (0.5 - progress) * canvasWidth * 0.08;
      break;
    case 'pan-right':
      zoom = 1.12;
      offsetX = (progress - 0.5) * canvasWidth * 0.08;
      break;
    case 'none':
    default:
      zoom = 1.0;
      break;
  }

  const drawWidth = sourceWidth * coverScale * zoom;
  const drawHeight = sourceHeight * coverScale * zoom;
  const drawX = (canvasWidth - drawWidth) / 2 + offsetX;
  const drawY = (canvasHeight - drawHeight) / 2 + offsetY;

  ctx.drawImage(source, drawX, drawY, drawWidth, drawHeight);
}

export function drawCaptionOverlay(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: CaptionStyle
): void {
  if (!style.enabled || !text.trim()) return;

  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const scaledFontSize = Math.round((style.fontSize / 720) * height);

  ctx.save();
  ctx.font = `700 ${scaledFontSize}px ${style.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(text);
  const padX = scaledFontSize * 0.65;
  const padY = scaledFontSize * 0.35;
  const boxWidth = Math.min(width * 0.9, metrics.width + padX * 2);
  const boxHeight = scaledFontSize + padY * 2;

  let centerY = height * 0.86;
  if (style.position === 'center') centerY = height * 0.5;
  if (style.position === 'top') centerY = height * 0.14;

  ctx.fillStyle = style.backgroundColor;
  ctx.beginPath();
  ctx.roundRect(width / 2 - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight, 12);
  ctx.fill();

  ctx.fillStyle = style.textColor;
  ctx.fillText(text, width / 2, centerY, width * 0.86);
  ctx.restore();
}
