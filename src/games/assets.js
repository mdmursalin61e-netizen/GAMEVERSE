export function drawCardThumbnail(ctx, game) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  
  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, game.theme);
  grad.addColorStop(1, '#022c15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  
  // Decorative circles
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath(); ctx.arc(w*0.8, h*0.2, w*0.4, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(w*0.2, h*0.8, w*0.3, 0, Math.PI*2); ctx.fill();
  
  // Icon/Text
  ctx.fillStyle = game.accent;
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  let icon = '🎮';
  if (game.id === 'gems') icon = '💎';
  else if (game.id === 'flight') icon = '🚀';
  else if (game.id === 'wheel') icon = '🎡';
  else if (game.id === 'cards') icon = '🃏';
  else if (game.id === 'fishing') icon = '🐟';
  
  ctx.fillText(icon, w/2, h/2 - 10);
  
  // Shine effect
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(0, 0, w, h/2);
}