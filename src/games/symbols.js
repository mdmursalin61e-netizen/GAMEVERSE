import { LUCKY7_WEIGHTS } from './config.js';
import { pickWeighted } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

export function mountGame(stage, ctxApi) {
  let alive = true, timer = null, bulbPhase = 0;
  stage.style.background = 'radial-gradient(circle at 50% 20%, #7F1D1D, #450A0A 82%)';
  const canvas = createHiDPICanvas(372, 355); stage.appendChild(canvas); const ctx = canvas.getContext('2d');
  let reels = [LUCKY7_WEIGHTS[0], LUCKY7_WEIGHTS[0], LUCKY7_WEIGHTS[0]];

  function render(finalList = reels) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 372, 355);
    draw3DPlate(ctx, 16, 20, 310, 290, 20, ['#DC2626', '#991B1B', '#450A0A'], true);
    for (let i = 0; i < 14; i++) {
      const bx = 28 + i * 23.5, lit = ((i + bulbPhase) % 2) === 0;
      ctx.fillStyle = lit ? '#FFF7C2' : '#451A03';
      ctx.beginPath(); ctx.arc(bx, 34, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, 296, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const x = 34 + i * 94, y = 105;
      draw3DPlate(ctx, x, y, 84, 110, 12, ['#FFFDF7', '#F1F5F9', '#CBD5E1'], true);
      ctx.fillStyle = finalList[i].color; ctx.font = '900 28px "Hind Siliguri", Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(finalList[i].label, x + 42, y + 66);
    }
    draw3DPlate(ctx, 334, 100, 14, 120, 7, ['#E2E8F0', '#94A3B8', '#475569'], false);
    draw3DPlate(ctx, 326, 76, 30, 30, 15, ['#F87171', '#DC2626', '#7F1D1D'], true);
  }
  render();

  const triggerSpin = () => {
    if (!alive || ctxApi.isBusy()) return;
    if (!ctxApi.trySpendBet()) return;
    ctxApi.setBusy(true);
    runtime.playSfx('spin');
    const bet = ctxApi.getBet(), scale = ctxApi.isTurbo() ? 0.5 : 1;
    const stops = [720, 920, 1120].map(t => t * scale);
    const result = [pickWeighted(LUCKY7_WEIGHTS), pickWeighted(LUCKY7_WEIGHTS), pickWeighted(LUCKY7_WEIGHTS)];
    const t0 = performance.now();
    let stoppedCount = 0;

    const loop = (now) => {
      if (!alive) return;
      bulbPhase = Math.floor((now - t0) / 140);
      const el = now - t0;
      let doneNow = 0;
      const cur = result.map((resItem, idx) => {
        if (el >= stops[idx]) { doneNow++; return resItem; }
        return pickWeighted(LUCKY7_WEIGHTS);
      });
      if (doneNow > stoppedCount) { stoppedCount = doneNow; runtime.playSfx('stop'); }
      render(cur);
      if (el < stops[2]) requestAnimationFrame(loop);
      else {
        reels = result; render(reels);
        const match = reels[0].id === reels[1].id && reels[1].id === reels[2].id;
        const mult = match ? reels[0].mult : 0;
        ctxApi.awardWin(Math.round(bet * mult), mult);
        timer = setTimeout(() => alive && ctxApi.onRoundComplete(), 170 * scale);
      }
    };
    requestAnimationFrame(loop);
  };

  canvas.addEventListener('click', triggerSpin);
  return { startRound: triggerSpin, onExit() { alive = false; clearTimeout(timer); } };
}