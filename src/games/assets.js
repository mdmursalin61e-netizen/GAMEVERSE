import { draw3DPlate } from './draw.js';

const cache = new Map();

export function getCustomPNG(name) {
  if (!name) return null;
  if (cache.has(name)) return cache.get(name);
  const rec = { img: new Image(), loaded: false };
  rec.img.onload = () => { rec.loaded = true; };
  rec.img.onerror = () => { rec.loaded = false; };
  rec.img.src = `./assets/${name}`;
  cache.set(name, rec);
  return rec;
}

export function drawCardThumbnail(ctx, game) {
  const w = 171, h = 180;
  const g = ctx.createRadialGradient(w * 0.5, h * 0.32, 6, w * 0.5, h * 0.55, 135);
  g.addColorStop(0, `${game.accent}55`);
  g.addColorStop(0.55, game.theme);
  g.addColorStop(1, '#080316');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // পেছনের রিয়ালিস্টিক 3D রশ্মি ও স্টেজ প্লেট
  ctx.save();
  ctx.translate(w / 2, h * 0.45);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.045)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14, -95);
    ctx.lineTo(14, -95);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  draw3DPlate(ctx, 18, 20, w - 36, h - 40, 18, ['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.48)'], true);

  // 3D ব্যাজ ও শিরোনাম
  draw3DPlate(ctx, w / 2 - 22, 34, 44, 30, 10, ['#FFF3B0', '#FFC940', '#B7791F'], false);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#241200';
  ctx.font = '900 13px "Hind Siliguri", sans-serif';
  ctx.fillText('3D', w / 2, 54);

  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#FFF3B0';
  ctx.font = '900 19px "Hind Siliguri", sans-serif';
  ctx.fillText(game.title, w / 2, h * 0.64);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 11px "Hind Siliguri", sans-serif';
  ctx.fillText('ফ্রি ডেমো আর্কেড', w / 2, h * 0.78);
  ctx.restore();
}