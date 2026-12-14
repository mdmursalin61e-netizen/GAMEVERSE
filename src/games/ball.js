import { randFloat, bnFixed } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';

const SLOTS = [10, 3, 1.3, 0.7, 0.35, 0.7, 1.3, 3, 10];

export function mountGame(stage, ctxApi) {
  let alive = true, raf = null;
  stage.style.background = 'linear-gradient(180deg, #3B0764 0%, #2E1065 100%)';

  const canvas = createHiDPICanvas(374, 370);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  function drawStatic(ballX = null, ballY = null) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 374, 370);

    for (let r = 0; r < 8; r++) {
      const cols = r + 3, spacing = 34, startX = 187 - ((cols - 1) * spacing) / 2, py = 36 + r * 30;
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = '#F472B6';
        ctx.beginPath(); ctx.arc(startX + c * spacing, py, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    const sw = 38, gap = 2, sx = (374 - (SLOTS.length * (sw + gap))) / 2, sy = 296;
    SLOTS.forEach((m, i) => {
      const edge = i === 0 || i === SLOTS.length - 1;
      draw3DPlate(ctx, sx + i * (sw + gap), sy, sw, 46, 8, edge ? ['#F87171', '#DC2626', '#7F1D1D'] : ['#FEF08A', '#EAB308', '#A16207'], true);
      ctx.fillStyle = edge ? '#FFFFFF' : '#1E1000'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${bnFixed(m, m >= 3 ? 0 : 2).replace(/\.00$/, '')}×`, sx + i * (sw + gap) + sw / 2, sy + 27);
    });

    if (ballX !== null && ballY !== null) {
      draw3DPlate(ctx, ballX - 8, ballY - 8, 16, 16, 8, ['#FFFFFF', '#E2E8F0', '#64748B'], true);
    }
  }

  drawStatic();
  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      ctxApi.setBusy(true);
      const bet = ctxApi.getBet(), scale = ctxApi.isTurbo() ? 0.5 : 1;
      let dirSum = 0;
      const steps = [];
      for (let r = 0; r < 8; r++) {
        const right = randFloat() >= 0.5;
        dirSum += right ? 1 : -1;
        steps.push({ x: 187 + dirSum * 17, y: 36 + r * 30 });
      }
      const finalMult = SLOTS[Math.max(0, Math.min(8, 4 + dirSum))];
      const t0 = performance.now(), dur = 1100 * scale;

      const anim = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / dur);
        const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
        drawStatic(steps[idx].x, steps[idx].y);
        if (p < 1) raf = requestAnimationFrame(anim);
        else { ctxApi.awardWin(Math.round(bet * finalMult), finalMult); ctxApi.onRoundComplete(); }
      };
      raf = requestAnimationFrame(anim);
    },
    onExit() { alive = false; cancelAnimationFrame(raf); }
  };
}