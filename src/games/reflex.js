import { pickWeighted, bnNum } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';

const SYMS = [
  { id: 'BOXER', label: '🥊', sub: 'যোদ্ধা', weight: 2, pay: [2, 6, 20] },
  { id: 'BELT', label: '🏆', sub: 'বেল্ট', weight: 3, pay: [1.5, 4, 12] },
  { id: 'BELL', label: '🔔', sub: 'ঘণ্টা', weight: 2, pay: [0, 0, 0] },
  { id: 'BOOTS', label: '👟', sub: 'জুতা', weight: 4, pay: [1, 2.5, 7] },
  { id: 'TOWEL', label: '🧣', sub: 'তোয়ালে', weight: 5, pay: [0.5, 1.5, 4] },
  { id: 'BOTTLE', label: '🧴', sub: 'বোতল', weight: 5, pay: [0.5, 1.5, 4] },
  { id: 'GLOVE', label: '🧤', sub: 'ওয়াইল্ড', weight: 1, pay: [3, 10, 30] }
];

export function mountGame(stage, ctxApi) {
  let alive = true, timer = null, freeSpins = 0;
  stage.style.background = 'radial-gradient(circle at 50% 15%, #312E81, #090D16 80%)';

  const status = document.createElement('div');
  status.style.cssText = 'font-size:12px;font-weight:800;color:#FCA5A5;padding:6px;text-align:center;';
  status.textContent = '৫×৩ রিং • ১০ লাইন • ৩ ঘণ্টায় ৮ ফ্রি স্পিন (×২ জয়)';
  stage.appendChild(status);

  const canvas = createHiDPICanvas(374, 345);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let grid = Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS)));

  function render(shake = 0) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 374, 345);
    const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;

    ctx.save(); ctx.translate(sx, sy);
    ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3; ctx.strokeRect(10, 14, 354, 276);
    ctx.strokeStyle = '#3B82F6'; ctx.lineWidth = 2; ctx.strokeRect(14, 18, 346, 268);

    const cw = 64, ch = 78, gap = 5, ox = 19, oy = 28;
    for (let c = 0; c < 5; c++) for (let r = 0; r < 3; r++) {
      const s = grid[c][r];
      draw3DPlate(ctx, ox + c * (cw + gap), oy + r * (ch + gap), cw, ch, 10, ['#312E81', '#1E1B4B', '#0F172A'], true);
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(s.label, ox + c * (cw + gap) + cw / 2, oy + r * (ch + gap) + 42);
      ctx.fillStyle = '#E2E8F0'; ctx.font = '700 10px "Hind Siliguri", sans-serif';
      ctx.fillText(s.sub, ox + c * (cw + gap) + cw / 2, oy + r * (ch + gap) + 64);
    }
    ctx.restore();
  }

  render();

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      const bet = ctxApi.getBet();
      if (freeSpins > 0) freeSpins -= 1;
      else if (!ctxApi.trySpendBet()) return;

      ctxApi.setBusy(true);
      const scale = ctxApi.isTurbo() ? 0.5 : 1;
      const stops = [800, 1000, 1200, 1400, 1600].map(t => t * scale);
      const target = Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS)));
      const t0 = performance.now();

      const spin = (now) => {
        if (!alive) return;
        const el = now - t0;
        for (let c = 0; c < 5; c++) {
          if (el < stops[c]) for (let r = 0; r < 3; r++) grid[c][r] = pickWeighted(SYMS);
          else for (let r = 0; r < 3; r++) grid[c][r] = target[c][r];
        }
        render();
        if (el < stops[4]) requestAnimationFrame(spin);
        else {
          grid = target;
          let bells = 0;
          for (let c = 0; c < 5; c++) for (let r = 0; r < 3; r++) if (grid[c][r].id === 'BELL') bells++;
          if (bells >= 3) freeSpins += 8;

          const fsMult = freeSpins > 0 ? 2 : 1;
          let mult = 0;
          for (let r = 0; r < 3; r++) {
            const first = grid[0][r];
            if (first.id === 'BELL') continue;
            let streak = 1;
            for (let c = 1; c < 5; c++) {
              const cur = grid[c][r];
              if (cur.id === first.id || cur.id === 'GLOVE' || first.id === 'GLOVE') streak++;
              else break;
            }
            if (streak >= 3 && first.pay[streak - 3] > 0) mult += first.pay[streak - 3];
          }
          const win = Math.round(bet * mult * fsMult);
          status.textContent = freeSpins > 0 ? `ফ্রি স্পিন বাকি: ${bnNum(freeSpins)} (২× জয়)` : '৫×৩ রিং • ১০ লাইন • ৩ ঘণ্টায় ৮ ফ্রি স্পিন';
          render(win >= bet * 10 ? 10 : 0);
          ctxApi.awardWin(win, mult * fsMult);
          timer = setTimeout(() => alive && ctxApi.onRoundComplete(), 180 * scale);
        }
      };
      requestAnimationFrame(spin);
    },
    onExit() { alive = false; clearTimeout(timer); }
  };
}