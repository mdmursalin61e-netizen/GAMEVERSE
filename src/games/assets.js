export function drawCardThumbnail(ctx, game) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, game.theme); grad.addColorStop(1, '#022c15');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath(); ctx.arc(w*0.8, h*0.2, w*0.4, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = game.accent; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const icons = { gems: '💎', flight: '🚀', wheel: '🎡', cards: '🃏', fishing: '🐟' };
  ctx.fillText(icons[game.id] || '🎮', w/2, h/2 - 10);
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, 0, w, h/2);
}