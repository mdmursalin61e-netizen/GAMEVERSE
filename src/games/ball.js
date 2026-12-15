import { randFloat, bnFixed } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const SLOTS = [10, 3, 1.3, 0.7, 0.35, 0.7, 1.3, 3, 10];

export function mountGame(stage, ctxApi) {
  let alive = true, raf = null;
  stage.style.background = 'radial-gradient(circle at 50% 15%, #4C1D95 0%, #2E1065 65%, #160733 100%)';
  const canvas = createHiDPICanvas(374, 370); stage.appendChild(canvas); const ctx = canvas.getContext('2d');

  function drawStatic(ballX = null, ballY = null) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 374, 370);
    for (let r = 0; r < 8; r++) {
      const cols = r + 3, spacing = 34, startX = 187 - ((cols - 1) * spacing) / 2, py = 36 + r * 30;
      for (let c = 0; c < cols; c++) {
        const px = startX + c * spacing;
        ctx.fillStyle = 'rgba(244, 114, 182, 0.25)';
        ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F9A8D4'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    const sw = 38, gap = 2, sx = (374 - (SLOTS.length * (sw + gap))) / 2, sy = 296;
    SLOTS.forEach((m, i) => {
      const edge = i === 0 || i === SLOTS.length - 1;
      draw3DPlate(ctx, sx + i * (sw + gap), sy, sw, 46, 8, edge ? ['#FCA5A5', '#DC2626', '#7F1D1D'] : ['#FEF08A', '#EAB308', '#A16207'], true);
      ctx.fillStyle = edge ? '#FFFFFF' : '#1E1000'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${bnFixed(m, m >= 3 ? 0 : 2).replace(/\.00$/, '')}×`, sx + i * (sw + gap) + sw / 2, sy + 27);
    });
    if (ballX !== null && ballY !== null) {
      ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
      ctx.beginPath(); ctx.arc(ballX, ballY, 13, 0, Math.PI * 2); ctx.fill();
      draw3DPlate(ctx, ballX - 8, ballY - 8, 16, 16, 8, ['#FFFFFF', '#E2E8F0', '#64748B'], true);
    }
  }
  drawStatic();

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      ctxApi.setBusy(true);
      runtime.playSfx('spin');
      const bet = ctxApi.getBet(), scale = ctxApi.isTurbo() ? 0.5 : 1;
      let dirSum = 0; const steps = [];
      for (let r = 0; r < 8; r++) {
        const right = randFloat() >= 0.5; dirSum += right ? 1 : -1;
        steps.push({ x: 187 + dirSum * 17, y: 36 + r * 30 });
      }
      const finalMult = SLOTS[Math.max(0, Math.min(8, 4 + dirSum))], t0 = performance.now(), dur = 1050 * scale;
      let lastStep = -1;
      const anim = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / dur), idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
        if (idx !== lastStep) { lastStep = idx; runtime.playSfx('tick'); }
        drawStatic(steps[idx].x, steps[idx].y);
        if (p < 1) raf = requestAnimationFrame(anim);
        else { runtime.playSfx('stop'); ctxApi.awardWin(Math.round(bet * finalMult), finalMult); ctxApi.onRoundComplete(); }
      };
      raf = requestAnimationFrame(anim);
    },
    onExit() { alive = false; cancelAnimationFrame(raf); }
  };
}