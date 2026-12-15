import { randFloat } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const FISH_TYPES = [
  { name: 'কমলা মাছ', mult: 2, r: 14, col: '#F97316', speed: 1.1 },
  { name: 'নীল মাছ', mult: 5, r: 17, col: '#3B82F6', speed: 0.9 },
  { name: 'কচ্ছপ', mult: 10, r: 22, col: '#10B981', speed: 0.65 },
  { name: 'সোনালি হাঙর', mult: 30, r: 28, col: '#FFC940', speed: 0.5 }
];

export function mountGame(stage, ctxApi) {
  let alive = true, raf = null, aim = -Math.PI / 2, bullet = null, netTimer = 0, netPos = null;
  stage.style.background = 'linear-gradient(180deg, #0E7490 0%, #022B3A 55%, #011627 100%)';
  const canvas = createHiDPICanvas(374, 370); stage.appendChild(canvas); const ctx = canvas.getContext('2d');
  const fishes = Array.from({ length: 7 }, (_, i) => {
    const t = FISH_TYPES[i % FISH_TYPES.length];
    return { ...t, x: randFloat() * 320 + 25, y: 55 + i * 36, dir: randFloat() < 0.5 ? 1 : -1 };
  });
  const bubbles = Array.from({ length: 10 }, (_, i) => ({
    x: 24 + i * 34, y: 40 + (i * 31) % 280, r: 2 + (i % 3), sp: 0.5 + (i % 4) * 0.2
  }));

  function shootAt(tx, ty) {
    if (!alive || bullet) return;
    if (!ctxApi.trySpendBet()) return;
    runtime.playSfx('shoot');
    const cx = 187, cy = 342; aim = Math.atan2(ty - cy, tx - cx);
    bullet = { x: cx + Math.cos(aim) * 24, y: cy + Math.sin(aim) * 24, vx: Math.cos(aim) * 9, vy: Math.sin(aim) * 9 };
  }

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect(); aim = Math.atan2((e.clientY - rect.top) - 342, (e.clientX - rect.left) - 187);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect(); shootAt(e.clientX - rect.left, e.clientY - rect.top);
  });

  function loop() {
    if (!alive) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 374, 370);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)'; ctx.lineWidth = 1.2;
    for (const b of bubbles) {
      b.y -= b.sp; if (b.y < 10) b.y = 330;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
    }
    for (const f of fishes) {
      f.x += f.speed * f.dir;
      if (f.x < 24) { f.x = 24; f.dir = 1; } if (f.x > 350) { f.x = 350; f.dir = -1; }
      draw3DPlate(ctx, f.x - f.r, f.y - f.r * 0.7, f.r * 2, f.r * 1.4, f.r * 0.7, ['#FFF7C2', f.col, '#0F172A'], true);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '800 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${f.mult}×`, f.x, f.y + 4);
    }
    if (bullet) {
      bullet.x += bullet.vx; bullet.y += bullet.vy;
      ctx.fillStyle = '#FFF3B0'; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2); ctx.fill();
      for (const f of fishes) {
        if (Math.hypot(bullet.x - f.x, bullet.y - f.y) <= f.r + 6) {
          netPos = { x: f.x, y: f.y }; netTimer = 22;
          runtime.playSfx('hit');
          if (randFloat() < (0.95 / f.mult)) ctxApi.awardWin(Math.round(ctxApi.getBet() * f.mult), f.mult);
          bullet = null; break;
        }
      }
      if (bullet && (bullet.x < 0 || bullet.x > 374 || bullet.y < 0 || bullet.y > 370)) bullet = null;
    }
    if (netTimer > 0 && netPos) {
      netTimer--; ctx.strokeStyle = '#FFF3B0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(netPos.x, netPos.y, 26, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.save(); ctx.translate(187, 342); ctx.rotate(aim + Math.PI / 2);
    draw3DPlate(ctx, -10, -28, 20, 32, 6, ['#FFF7C2', '#FFC940', '#B7791F'], false); ctx.restore();
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  return {
    startRound() { shootAt(187 + Math.cos(aim) * 180, 342 + Math.sin(aim) * 180); },
    onExit() { alive = false; cancelAnimationFrame(raf); }
  };
}