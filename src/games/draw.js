import { randFloat } from './random.js';

export function createHiDPICanvas(w, h, className = '') {
  const canvas = document.createElement('canvas');
  if (className) canvas.className = className;
  resizeHiDPI(canvas, w, h);
  return canvas;
}

export function resizeHiDPI(canvas, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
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
  g.addColorStop(0, '#FFF3B0');
  g.addColorStop(0.5, '#FFC940');
  g.addColorStop(1, '#B7791F');
  roundPath(ctx, x, y, w, h, r);
  ctx.lineWidth = lineW;
  ctx.strokeStyle = g;
  ctx.stroke();
}

export function draw3DPlate(ctx, x, y, w, h, r, stops, withGold = true) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;

  const base = ctx.createLinearGradient(x, y, x, y + h);
  base.addColorStop(0, stops[0]);
  base.addColorStop(0.55, stops[1]);
  base.addColorStop(1, stops[2] || stops[1]);
  roundPath(ctx, x, y, w, h, r);
  ctx.fillStyle = base;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const glare = ctx.createLinearGradient(x, y, x, y + h * 0.48);
  glare.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
  glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
  roundPath(ctx, x + 1.5, y + 1.5, w - 3, h * 0.48, Math.max(2, r - 1.5));
  ctx.fillStyle = glare;
  ctx.fill();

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
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.items = [];
    this.active = false;
    this.banner = '';
    this.alpha = 0;
  }

  launch(count, fullBanner = '') {
    if (!this.canvas || !this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fullBanner) {
      this.banner = fullBanner;
      this.alpha = 1;
    }
    for (let i = 0; i < count; i++) {
      this.items.push({
        x: randFloat() * window.innerWidth,
        y: -20 - randFloat() * 240,
        vx: (randFloat() - 0.5) * 3,
        vy: 3.5 + randFloat() * 4.5,
        r: 9 + randFloat() * 6,
        rot: randFloat() * Math.PI * 2,
        vRot: 0.08 + randFloat() * 0.14
      });
    }
    if (!this.active) {
      this.active = true;
      requestAnimationFrame(() => this.tick());
    }
  }

  tick() {
    const w = window.innerWidth, h = window.innerHeight;
    this.ctx.clearRect(0, 0, w, h);

    if (this.alpha > 0 && this.banner) {
      this.ctx.save();
      this.ctx.fillStyle = `rgba(18, 10, 42, ${0.78 * this.alpha})`;
      this.ctx.fillRect(0, h * 0.35, w, 104);
      this.ctx.font = '900 30px "Hind Siliguri", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = `rgba(255, 201, 64, ${this.alpha})`;
      this.ctx.fillText(this.banner, w / 2, h * 0.35 + 62);
      this.ctx.restore();
      this.alpha = Math.max(0, this.alpha - 0.008);
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const c = this.items[i];
      c.x += c.vx; c.y += c.vy; c.vy += 0.14; c.rot += c.vRot;
      const sx = Math.max(0.25, Math.abs(Math.cos(c.rot)));
      this.ctx.save();
      this.ctx.translate(c.x, c.y);
      this.ctx.scale(sx, 1);
      draw3DPlate(this.ctx, -c.r, -c.r, c.r * 2, c.r * 2, c.r, ['#FFF3B0', '#FFC940', '#B7791F'], false);
      this.ctx.restore();
      if (c.y > h + 30) this.items.splice(i, 1);
    }

    if (this.items.length > 0 || this.alpha > 0) requestAnimationFrame(() => this.tick());
    else this.active = false;
  }
}