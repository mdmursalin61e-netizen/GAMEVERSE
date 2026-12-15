import { draw3DPlate } from './draw.js';

const CARD_THEMES = {
  cards: {
    bg1: '#059669', bg2: '#065F46', bg3: '#022C22',
    badgeLeft: 'JILI', badgeTag: '1500x', emblem: '👑', sub: '♠ ♥ ♦ ♣'
  },
  flight: {
    bg1: '#1E1B4B', bg2: '#312E81', bg3: '#090D16',
    badgeLeft: 'WG', badgeTag: 'CRASH', emblem: '✈', sub: '1.00x - 100x'
  },
  gems: {
    bg1: '#B45309', bg2: '#78350F', bg3: '#271200',
    badgeLeft: 'JILI', badgeTag: '15x', emblem: '💎', sub: 'RUBY • WILD'
  },
  symbols: {
    bg1: '#9D174D', bg2: '#6B21A8', bg3: '#1E0938',
    badgeLeft: 'WG', badgeTag: '777', emblem: '777', sub: 'SCATTER • 10x'
  },
  reflex: {
    bg1: '#991B1B', bg2: '#450A0A', bg3: '#180404',
    badgeLeft: 'JILI', badgeTag: '2000x', emblem: '🥊', sub: 'RING • 2x FS'
  },
  'cards-pro': {
    bg1: '#047857', bg2: '#064E3B', bg3: '#021A14',
    badgeLeft: 'JILI', badgeTag: 'GOLD', emblem: '👑', sub: 'CROWN WILD'
  },
  maze: {
    bg1: '#1E3A8A', bg2: '#0F172A', bg3: '#040814',
    badgeLeft: 'MINI', badgeTag: 'MINE', emblem: '💎', sub: '5x5 GRID'
  },
  ball: {
    bg1: '#7E22CE', bg2: '#3B0764', bg3: '#140324',
    badgeLeft: 'MINI', badgeTag: '10x', emblem: '◉', sub: 'DROP SLOTS'
  },
  wheel: {
    bg1: '#B45309', bg2: '#451A03', bg3: '#1C0A00',
    badgeLeft: 'HOT', badgeTag: '6x', emblem: '🎡', sub: '20 SEGMENTS'
  },
  fishing: {
    bg1: '#0369A1', bg2: '#0C4A6E', bg3: '#031926',
    badgeLeft: 'FISH', badgeTag: '30x', emblem: '🦈', sub: 'OCEAN HUNT'
  }
};

export function drawCardThumbnail(ctx, game) {
  const w = 171, h = 180;
  const t = CARD_THEMES[game.id] || {
    bg1: game.accent, bg2: game.theme, bg3: '#031A10',
    badgeLeft: 'GV', badgeTag: '3D', emblem: '★', sub: 'DEMO'
  };

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, t.bg1);
  bg.addColorStop(0.55, t.bg2);
  bg.addColorStop(1, t.bg3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.36, 4, w * 0.5, h * 0.42, 92);
  glow.addColorStop(0, 'rgba(255, 247, 194, 0.34)');
  glow.addColorStop(0.6, 'rgba(250, 204, 21, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.44);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-9, -95);
    ctx.lineTo(9, -95);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  draw3DPlate(ctx, 8, 8, 42, 18, 6, ['#FEF08A', '#F59E0B', '#92400E'], false);
  ctx.fillStyle = '#1E1000';
  ctx.font = '900 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t.badgeLeft, 29, 20);

  draw3DPlate(ctx, w - 52, 8, 44, 18, 6, ['#F87171', '#DC2626', '#7F1D1D'], false);
  ctx.fillStyle = '#FFFBEB';
  ctx.font = '900 9px sans-serif';
  ctx.fillText(t.badgeTag, w - 30, 20);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#FFF7C2';
  ctx.font = t.emblem === '777' ? 'italic 900 32px Georgia, serif' : '900 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(t.emblem, w * 0.5, 92);

  ctx.shadowBlur = 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 16px "Hind Siliguri", sans-serif';
  ctx.fillText(game.title, w * 0.5, 126);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 10px "Hind Siliguri", sans-serif';
  ctx.fillText(`${t.sub} • ফ্রি ডেমো`, w * 0.5, 145);
  ctx.restore();
}