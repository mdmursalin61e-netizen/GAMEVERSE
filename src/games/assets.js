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

const ICONS = {
  cards: '♠', flight: '✈', gems: '💎', symbols: '7', reflex: '🥊',
  'cards-pro': '👑', maze: '⛏', ball: '●', wheel: '🎡', fishing: '🐟'
};

const CAT_BADGE = {
  hot: 'সেরা', slot: 'স্লট', mini: 'মিনি', card: 'তাস', fish: 'মাছ'
};

export function drawCardThumbnail(ctx, game) {
  const w = 171, h = 180;
  const g = ctx.createRadialGradient(w * 0.5, h * 0.25, 6, w * 0.5, h * 0.55, 145);
  g.addColorStop(0, `${game.accent}99`); g.addColorStop(0.55, game.theme); g.addColorStop(1, '#02140A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h * 0.42);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.065)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-15, -96); ctx.lineTo(15, -96); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  draw3DPlate(ctx, 13, 15, w - 26, h - 30, 16, ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.06)', 'rgba(0,0,0,0.56)'], true);
  draw3DPlate(ctx, w / 2 - 29, 25, 58, 50, 15, ['#FFF7C2', '#FACC15', '#B45309'], false);
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = '#241200'; ctx.font = '900 24px "Hind Siliguri", sans-serif';
  ctx.fillText(ICONS[game.id] || '★', w / 2, 57);

  ctx.shadowColor = 'rgba(0,0,0,0.88)'; ctx.shadowBlur = 8;
  ctx.fillStyle = '#FFF3B0'; ctx.font = '900 18px "Hind Siliguri", sans-serif';
  ctx.fillText(game.title, w / 2, 107);

  ctx.shadowBlur = 0;
  const badgeText = `${CAT_BADGE[game.cat] || '3D'} • ফ্রি ডেমো`;
  draw3DPlate(ctx, w / 2 - 48, 118, 96, 22, 11, ['#22C55E', '#15803D', '#052E16'], false);
  ctx.fillStyle = '#ECFDF5'; ctx.font = '800 10px "Hind Siliguri", sans-serif';
  ctx.fillText(badgeText, w / 2, 133);
  ctx.restore();
}