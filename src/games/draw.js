import { randFloat } from './random.js';

export function getSafeDpr(maxDpr = 2) {
  return Math.min(window.devicePixelRatio || 1, maxDpr);
}
export function createHiDPICanvas(w, h, className = '') {
  const canvas = document.createElement('canvas');
  if (className) canvas.className = className;
  resizeHiDPI(canvas, w, h);
  return canvas;
}
export function resizeHiDPI(canvas, w, h) {
  const dpr = getSafeDpr(2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
export function goldStroke(ctx, x, y, w, h, r = 8, lineW = 2) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#FFF7C2'); g.addColorStop(0.5, '#FFC940'); g.addColorStop(1, '#B7791F');
  roundPath(ctx, x, y, w, h, r);
  ctx.lineWidth = lineW; ctx.strokeStyle = g; ctx.stroke();
}
export function draw3DPlate(ctx, x, y, w, h, r, stops, withGold = true) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.56)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  const base = ctx.createLinearGradient(x, y, x, y + h);
  base.addColorStop(0, stops[0]); base.addColorStop(0.55, stops[1]); base.addColorStop(1, stops[2] || stops[1]);
  roundPath(ctx, x, y, w, h, r); ctx.fillStyle = base; ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  const glare = ctx.createLinearGradient(x, y, x, y + h * 0.48);
  glare.addColorStop(0, 'rgba(255, 255, 255, 0.45)'); glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
  roundPath(ctx, x + 1.5, y + 1.5, w - 3, h * 0.48, Math.max(2, r - 1.5));
  ctx.fillStyle = glare; ctx.fill();
  if (withGold) goldStroke(ctx, x, y, w, h, r, 2);
  ctx.restore();
}
export function roundPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
export class CoinShower {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas ? canvas.getContext('2d') : null;
    this.items = []; this.active = false; this.banner = ''; this.alpha = 0;
  }
  launch(count, fullBanner = '') {
    if (!this.canvas || !this.ctx) return;
    const dpr = getSafeDpr(2);
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fullBanner) { this.banner = fullBanner; this.alpha = 1; }
    const capped = Math.min(count, 55);
    for (let i = 0; i < capped; i++) {
      this.items.push({
        x: randFloat() * window.innerWidth, y: -20 - randFloat() * 180,
        vx: (randFloat() - 0.5) * 3.2, vy: 3.8 + randFloat() * 4.2,
        r: 9 + randFloat() * 5, rot: randFloat() * Math.PI * 2, vRot: 0.1 + randFloat() * 0.12
      });
    }
    if (!this.active) { this.active = true; requestAnimationFrame(() => this.tick()); }
  }
  tick() {
    const w = window.innerWidth, h = window.innerHeight;
    this.ctx.clearRect(0, 0, w, h);
    if (this.alpha > 0 && this.banner) {
      this.ctx.save();
      this.ctx.fillStyle = `rgba(6, 68, 37, ${0.86 * this.alpha})`;
      this.ctx.fillRect(0, h * 0.35, w, 100);
      this.ctx.font = '900 28px "Hind Siliguri", sans-serif'; this.ctx.textAlign = 'center';
      this.ctx.fillStyle = `rgba(255, 243, 176, ${this.alpha})`;
      this.ctx.fillText(this.banner, w / 2, h * 0.35 + 60);
      this.ctx.restore();
      this.alpha = Math.max(0, this.alpha - 0.012);
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const c = this.items[i];
      c.x += c.vx; c.y += c.vy; c.vy += 0.15; c.rot += c.vRot;
      const sx = Math.max(0.28, Math.abs(Math.cos(c.rot)));
      this.ctx.save(); this.ctx.translate(c.x, c.y); this.ctx.scale(sx, 1);
      draw3DPlate(this.ctx, -c.r, -c.r, c.r * 2, c.r * 2, c.r, ['#FFF7C2', '#FFC940', '#B7791F'], false);
      this.ctx.restore();
      if (c.y > h + 30) this.items.splice(i, 1);
    }
    if (this.items.length > 0 || this.alpha > 0) requestAnimationFrame(() => this.tick());
    else this.active = false;
  }
}