export const W = 960;
export const H = 540;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const rand = (min, max) => min + Math.random() * (max - min);
export const randInt = (min, max) => Math.floor(rand(min, max + 1));
export const pick = (items) => items[Math.floor(Math.random() * items.length)];
export const shuffle = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
export function rounded(ctx, x, y, width, height, radius, fill, stroke = null, lineWidth = 2) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
export function text(ctx, value, x, y, size = 24, color = "#fff", align = "left", weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "DM Sans", "Noto Sans Bengali", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(String(value), x, y);
}
export function background(ctx, title, subtitle, accent = "#FFC940") {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#24134F");
  g.addColorStop(1, "#100824");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(124,88,232,.10)";
  ctx.beginPath(); ctx.arc(110, 80, 175, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(850, 470, 210, 0, Math.PI * 2); ctx.fill();
  text(ctx, title, 34, 35, 24, accent, "left", 800);
  text(ctx, subtitle, 34, 69, 14, "#C7B8F5", "left", 500);
}
export function panel(ctx, x, y, w, h) {
  rounded(ctx, x, y, w, h, 18, "rgba(42,26,94,.92)", "rgba(255,201,64,.30)", 2);
}
export function card(ctx, x, y, w, h, value, options = {}) {
  const { face = false, selected = false, color = "#FFC940", small = false } = options;
  rounded(ctx, x, y, w, h, 13, face ? "#F7F2FF" : "#39246F", selected ? "#FFC940" : "rgba(255,201,64,.32)", selected ? 4 : 2);
  if (face) {
    text(ctx, value, x + w / 2, y + h / 2, small ? 23 : 32, color, "center", 900);
  } else {
    text(ctx, "✦", x + w / 2, y + h / 2 - 3, 24, "#A992FF", "center", 900);
  }
}
export function drawProgress(ctx, x, y, width, progress, color = "#22C55E") {
  rounded(ctx, x, y, width, 10, 5, "rgba(255,255,255,.12)");
  rounded(ctx, x, y, width * clamp(progress, 0, 1), 10, 5, color);
}
