import { draw3DPlate } from './draw.js';

const CARD_META = {
  cards: { topLeft: 'CARD', topRight: '1x-5x', mark: '♠ ♥', sub: 'তাসের ঝড় • ফ্রি ডেমো', bgA: '#065F46', bgB: '#022C22' },
  flight: { topLeft: 'AIR', topRight: '1.0x+', mark: '✈', sub: 'আকাশ যাত্রা • ফ্রি ডেমো', bgA: '#1E293B', bgB: '#090D16' },
  gems: { topLeft: 'TEMPLE', topRight: '5x-15x', mark: '◆', sub: 'রত্ন ভাণ্ডার • ফ্রি ডেমো', bgA: '#78350F', bgB: '#1F0D04' },
  symbols: { topLeft: 'REEL', topRight: '777', mark: '777', sub: 'ভাগ্য সাত • ফ্রি ডেমো', bgA: '#7F1D1D', bgB: '#260707' },
  reflex: { topLeft: 'ARENA', topRight: 'VS', mark: '🥊', sub: 'রিং ফাইট • ফ্রি ডেমো', bgA: '#581C87', bgB: '#180629' },
  'cards-pro': { topLeft: 'GOLD', topRight: 'WILD', mark: '♛', sub: 'তাসের ঝড় প্লাস • ফ্রি ডেমো', bgA: '#064E3B', bgB: '#021C15' },
  maze: { topLeft: 'GRID', topRight: '5x5', mark: '❖', sub: 'গুপ্ত ধন • ফ্রি ডেমো', bgA: '#1E3A8A', bgB: '#070E24' },
  ball: { topLeft: 'DROP', topRight: 'SLOTS', mark: '◉', sub: 'বল ড্রপ • ফ্রি ডেমো', bgA: '#4C1D95', bgB: '#14062E' },
  wheel: { topLeft: 'WHEEL', topRight: '20x', mark: '◎', sub: 'ভাগ্যের চাকা • ফ্রি ডেমো', bgA: '#92400E', bgB: '#210C02' },
  fishing: { topLeft: 'HOOK', topRight: 'CATCH', mark: '🎣', sub: 'মাছ ধরা • ফ্রি ডেমো', bgA: '#0C4A6E', bgB: '#031724' }
};

export function drawCardThumbnail(ctx, game) {
  const w = 171, h = 182;
  const m = CARD_META[game.id] || { topLeft: 'GV', topRight: '3D', mark: '★', sub: 'ফ্রি ডেমো', bgA: '#065F46', bgB: '#022C22' };

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, m.bgA);
  grad.addColorStop(1, m.bgB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.24)';
  ctx.lineWidth = 1;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  draw3DPlate(ctx, 10, 10, 44, 18, 5, ['#334155', '#1E293B', '#0F172A'], false);
  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(m.topLeft, 32, 22);

  draw3DPlate(ctx, w - 54, 10, 44, 18, 5, ['#991B1B', '#7F1D1D', '#450A0A'], false);
  ctx.fillStyle = '#FFFBEB';
  ctx.font = '800 9px sans-serif';
  ctx.fillText(m.topRight, w - 32, 22);

  const ring = ctx.createRadialGradient(w * 0.5, 76, 4, w * 0.5, 76, 42);
  ring.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
  ring.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(w * 0.5, 76, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF7C2';
  ctx.font = m.mark.length >= 3 ? 'italic 900 28px Georgia, serif' : '900 34px sans-serif';
  ctx.fillText(m.mark, w * 0.5, 86);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 16px "Hind Siliguri", sans-serif';
  ctx.fillText(game.title, w * 0.5, 128);

  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 10px "Hind Siliguri", sans-serif';
  ctx.fillText(m.sub, w * 0.5, 148);
}