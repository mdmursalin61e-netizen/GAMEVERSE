import { randFloat, pickWeighted, bnNum } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const SYMS = [
  { id: 'A', label: 'A', isFace: true, glow: null, weight: 2, pay: [0.2, 0.5, 1.0] },
  { id: 'K', label: 'K', isFace: true, glow: '#FFC940', weight: 3, pay: [0.15, 0.4, 0.8] },
  { id: 'Q', label: 'Q', isFace: true, glow: '#A855F7', weight: 3, pay: [0.1, 0.3, 0.6] },
  { id: 'J', label: 'J', isFace: true, glow: '#3B82F6', weight: 4, pay: [0.1, 0.25, 0.5] },
  { id: 'H', label: '♥', suit: true, red: true, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'D', label: '♦', suit: true, red: true, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'S', label: '♠', suit: true, red: false, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'C', label: '♣', suit: true, red: false, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'STAR', label: '★', scatter: true, weight: 1, pay: [0, 0, 0] }
];

export function mountGame(stage, ctxApi, opts = {}) {
  const isPlus = Boolean(opts.isPlus);
  let alive = true;
  let freeSpins = 0;
  const infoText = isPlus ? 'রিল ২–৪-এ ১২% তাস সোনালি (মুকুট ওয়াইল্ড)' : '৫×৪ গ্রিড • ৩ তারায় ১০ ফ্রি স্পিন';

  stage.style.background = isPlus
    ? 'radial-gradient(circle at 50% 30%, #0D6E52, #063B2C 75%)'
    : 'radial-gradient(circle at 50% 30%, #7A1830, #4A0E1C 75%)';

  const topInfo = document.createElement('div');
  topInfo.style.cssText = 'font-size:12px;font-weight:800;color:#FFF3B0;padding:6px 10px;text-align:center;';
  topInfo.textContent = infoText;
  stage.appendChild(topInfo);

  const canvas = createHiDPICanvas(376, 368);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let grid = Array.from({ length: 5 }, () =>
    Array.from({ length: 4 }, () => ({ sym: pickWeighted(SYMS), gold: false, crownWild: false }))
  );

  function rollGrid() {
    return Array.from({ length: 5 }, (_, c) =>
      Array.from({ length: 4 }, () => {
        const sym = pickWeighted(SYMS);
        const gold = isPlus && c >= 1 && c <= 3 && !sym.scatter && randFloat() < 0.12;
        return { sym, gold, crownWild: false };
      })
    );
  }

  function render(highlightSet = new Set()) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 376, 368);

    const cw = 68, ch = 84, gapX = 6, gapY = 6;
    const startX = (376 - (cw * 5 + gapX * 4)) / 2;
    const startY = 8;

    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 4; r++) {
        const cell = grid[c][r];
        const x = startX + c * (cw + gapX);
        const y = startY + r * (ch + gapY);
        const key = `${c},${r}`;
        const stops = cell.crownWild
          ? ['#FFF3B0', '#FFC940', '#B7791F']
          : cell.gold
          ? ['#FEF08A', '#F59E0B', '#B45309']
          : ['#FFF8E7', '#F5E8C7', '#D8C393'];

        draw3DPlate(ctx, x, y, cw, ch, 8, stops, !isPlus);
        if (isPlus) {
          const pGrad = ctx.createLinearGradient(x, y, x + cw, y + ch);
          pGrad.addColorStop(0, '#F8FAFC'); pGrad.addColorStop(0.5, '#94A3B8'); pGrad.addColorStop(1, '#475569');
          ctx.lineWidth = 2; ctx.strokeStyle = pGrad; ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
        }

        if (highlightSet.has(key)) {
          ctx.strokeStyle = '#4ADE80';
          ctx.lineWidth = 3;
          ctx.strokeRect(x - 1, y - 1, cw + 2, ch + 2);
        }

        ctx.save();
        if (cell.crownWild) {
          ctx.fillStyle = '#1E1000'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('👑', x + cw / 2, y + ch / 2 + 6);
          ctx.font = '800 10px "Hind Siliguri", sans-serif';
          ctx.fillText('WILD', x + cw / 2, y + ch - 8);
        } else if (cell.sym.scatter) {
          ctx.fillStyle = '#D97706'; ctx.font = '900 28px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('★', x + cw / 2, y + ch / 2 + 10);
        } else if (cell.sym.isFace) {
          const col = cell.sym.glow || '#111827';
          ctx.shadowColor = cell.sym.glow || 'transparent';
          ctx.shadowBlur = cell.sym.glow ? 8 : 0;
          ctx.fillStyle = col; ctx.font = 'bold 11px Georgia, serif';
          ctx.fillText(cell.sym.label, x + 7, y + 16);
          ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
          ctx.fillText(cell.sym.label, x + cw / 2, y + ch / 2 + 10);
        } else {
          const col = cell.sym.red ? '#D62839' : '#111827';
          ctx.fillStyle = col; ctx.font = 'bold 12px sans-serif';
          ctx.fillText(cell.sym.label, x + 7, y + 16);
          ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(cell.sym.label, x + cw / 2, y + ch / 2 + 10);
        }
        ctx.restore();
      }
    }
  }

  function evalWays(bet, cascadeStep) {
    const mults = freeSpins > 0 ? [2, 4, 6, 10] : [1, 2, 3, 5];
    const cMult = mults[Math.min(cascadeStep, mults.length - 1)];
    let totalWin = 0;
    const winCells = new Set();

    for (const sym of SYMS) {
      if (sym.scatter) continue;
      const counts = [];
      for (let c = 0; c < 5; c++) {
        let cnt = 0;
        for (let r = 0; r < 4; r++) {
          const cell = grid[c][r];
          if (cell.sym.id === sym.id || cell.crownWild) cnt++;
        }
        if (cnt > 0) counts.push(cnt);
        else break;
      }
      if (counts.length >= 3) {
        const ways = counts.reduce((a, b) => a * b, 1);
        const basePay = sym.pay[counts.length - 3];
        totalWin += bet * ways * basePay * cMult;
        for (let c = 0; c < counts.length; c++) {
          for (let r = 0; r < 4; r++) {
            if (grid[c][r].sym.id === sym.id || grid[c][r].crownWild) {
              winCells.add(`${c},${r}`);
            }
          }
        }
      }
    }
    return { totalWin, winCells };
  }

  function applyCascade(winCells) {
    for (let c = 0; c < 5; c++) {
      const survivors = [];
      for (let r = 0; r < 4; r++) {
        const cell = grid[c][r];
        const key = `${c},${r}`;
        if (!winCells.has(key)) {
          survivors.push(cell);
        } else if (isPlus && cell.gold && !cell.crownWild) {
          survivors.push({ sym: { id: 'WILD', label: 'WILD', isFace: true, pay: [0,0,0] }, gold: false, crownWild: true });
        }
      }
      while (survivors.length < 4) {
        survivors.unshift({ sym: pickWeighted(SYMS), gold: isPlus && c >= 1 && c <= 3 && randFloat() < 0.12, crownWild: false });
      }
      grid[c] = survivors;
    }
  }

  const sleep = (ms) => new Promise(res => setTimeout(res, ms));
  render();

  return {
    async startRound() {
      if (!alive || ctxApi.isBusy()) return;
      const bet = ctxApi.getBet();
      if (freeSpins > 0) freeSpins -= 1;
      else if (!ctxApi.trySpendBet()) return;

      ctxApi.setBusy(true);
      const scale = ctxApi.isTurbo() ? 0.5 : 1;
      const spinStart = performance.now();
      const stopTimes = [800, 1000, 1200, 1400, 1600].map(t => t * scale);
      const target = rollGrid();

      await new Promise(resolve => {
        function anim(now) {
          if (!alive) return resolve();
          const el = now - spinStart;
          const dpr = Math.min(window.devicePixelRatio || 1, 3);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, 376, 368);

          const cw = 68, ch = 84, gapX = 6, gapY = 6;
          const startX = (376 - (cw * 5 + gapX * 4)) / 2;
          const startY = 8;

          let allStopped = true;
          for (let c = 0; c < 5; c++) {
            const stopped = el >= stopTimes[c];
            if (!stopped) allStopped = false;
            const bounce = stopped ? Math.sin(Math.min(1, (el - stopTimes[c]) / 120) * Math.PI) * 5 : 0;
            for (let r = 0; r < 4; r++) {
              const s = stopped ? target[c][r].sym : pickWeighted(SYMS);
              const x = startX + c * (cw + gapX);
              const y = startY + r * (ch + gapY) + bounce;
              draw3DPlate(ctx, x, y, cw, ch, 8, ['#FFF8E7', '#F5E8C7', '#D8C393'], true);
              ctx.fillStyle = s.red ? '#D62839' : '#111827';
              ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(s.label, x + cw / 2, y + ch / 2 + 8);
            }
          }
          if (!allStopped) requestAnimationFrame(anim);
          else {
            grid = target;
            runtime.beep(220, 0.06, 'sine');
            resolve();
          }
        }
        requestAnimationFrame(anim);
      });

      if (!alive) return;

      let stars = 0;
      for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) if (grid[c][r].sym.scatter) stars++;
      if (stars >= 3) {
        freeSpins += 10;
        topInfo.textContent = `★ ৩+ তারায় ১০ ফ্রি স্পিন! বাকি: ${bnNum(freeSpins)}`;
      } else {
        topInfo.textContent = freeSpins > 0 ? `ফ্রি স্পিন বাকি: ${bnNum(freeSpins)} (গুণক ×২–×১০)` : infoText;
      }

      let step = 0, roundWin = 0;
      while (alive && step < 4) {
        const res = evalWays(bet, step);
        if (res.totalWin <= 0) break;
        roundWin += res.totalWin;
        render(res.winCells);
        await sleep(360 * scale);
        applyCascade(res.winCells);
        step++;
        render();
        await sleep(220 * scale);
      }

      render();
      ctxApi.awardWin(roundWin, roundWin > 0 ? roundWin / bet : 0);
      ctxApi.onRoundComplete();
    },
    onExit() { alive = false; }
  };
}