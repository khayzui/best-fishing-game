// Canvas UI helpers: panels, text, buttons (rebuilt every frame for hit-testing).
import { UI } from './config.js';

export const buttons = [];

export function resetButtons() { buttons.length = 0; }

export function panel(ctx, x, y, w, h, fill = UI.panel, radius = 10) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = UI.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = opts.font || 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = opts.color || UI.ink;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  if (opts.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
  }
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function button(ctx, x, y, w, h, label, action, opts = {}) {
  buttons.push({ x, y, w, h, action });
  ctx.save();
  ctx.fillStyle = opts.active ? '#1f7a5c' : (opts.disabled ? 'rgba(60,80,95,0.85)' : 'rgba(18,60,86,0.95)');
  ctx.strokeStyle = opts.active ? UI.accent : UI.border;
  ctx.lineWidth = opts.active ? 2 : 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.font = opts.font || 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = opts.disabled ? '#8aa4b5' : UI.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

export function bar(ctx, x, y, w, h, frac, color, bg = 'rgba(10,30,45,0.9)') {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, fw, h, h / 2);
    ctx.fill();
  }
  ctx.strokeStyle = UI.border;
  ctx.stroke();
  ctx.restore();
}

export function stars(ctx, x, y, rarity, size = 14) {
  ctx.save();
  ctx.font = `bold ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < rarity ? UI.gold : 'rgba(150,175,195,0.4)';
    ctx.fillText('★', x + i * (size + 1), y);
  }
  ctx.restore();
}

export function hitButton(mx, my) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b;
  }
  return null;
}
