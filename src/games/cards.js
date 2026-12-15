import { randFloat, pickWeighted, bnNum } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const SYMS = [
  { id: 'A', label: 'A', isFace: true, glow: '#1E293B', weight: 2, pay: [0.2, 0.5, 1.0] },
  { id: 'K', label: 'K', isFace: true, glow: '#B45309', weight: 3, pay: [0.15, 0.4, 0.8] },
  { id: 'Q', label: 'Q', isFace: true, glow: '#BE123C', weight: 3, pay: [0.1, 0.3, 0.6] },
  { id: 'J', label: 'J', isFace: true, glow: '#1D4ED8', weight: 4, pay: [0.1, 0.25, 0.5] },
  { id: 'H', label: '♥', suit: true, red: true, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'D', label: '♦', suit: true, red: true, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'S', label: '♠', suit: true, red: false, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'C', label: '♣', suit: true, red: false, weight: 4, pay: [0.05, 0.15, 0.3] },
  { id: 'STAR', label: '★', scatter: true, weight: 1, pay: [0, 0, 0] }
];

export function mountGame(stage, ctxApi, opts = {}) {
  const isPlus = Boolean(opts.isPlus);
  let alive = true, freeSpins = 0, activeMultIdx = 0;

  stage.style.background = isPlus
    ? 'linear-gradient(180deg, #1E3A2F 0%, #0D5C48 48%, #072E24 100%)'
    : 'linear-gradient(180deg, #3B1810 0%, #0D6E62 42%, #063832 100%)';

  const multBar = document.createElement('div');
  multBar.style.cssText = 'display:flex;gap:5px;align-items:center;justify-content:center;padding:6px 10px;margin-top:4px;border-radius:14px;background:linear-gradient(180deg,#5C2D0C,#2B1304);border:1.5px solid #FACC15;box-shadow:0 4px 12px rgba(0,0,0,0.55);';
  stage.appendChild(multBar);

  const canvas = createHiDPICanvas(376, 356);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let grid = Array.from({ length: 5 }, () =>
    Array.from({ length: 4 }, () => ({ sym: pickWeighted(SYMS), gold: false, crownWild: false }))
  );

  function renderMultBar() {
    const mults = freeSpins > 0 ? [2, 4, 6, 10] : [1, 2, 3, 5];
    const tag = freeSpins > 0 ? ` • ফ্রি ${bnNum(freeSpins)}` : (isPlus ? ' • গোল্ডেন' : '');
    multBar.innerHTML = mults.map((m, idx) => {
      const active = idx === activeMultIdx;
      return `<span style="padding:2px 9px;border-radius:999px;font-size:12px;font-weight:900;background:${active ? 'linear-gradient(180deg,#FEF08A,#F59E0B)' : 'rgba(0,0,0,0.32)'};color:${active ? '#1E1000' : '#FDE68A'};border:1px solid ${active ? '#FFF7C2' : 'rgba(250,204,21,0.3)'};">×${bnNum(m)}</span>`;
    }).join('') + `<span style="font-size:11px;font-weight:800;color:#FEF08A;margin-left:2px;">${tag}</span>`;
  }

  function rollGrid() {
    return Array.from({ length: 5 }, (_, c) =>
      Array.from({ length: 4 }, () => {
        const sym = pickWeighted(SYMS);
        const gold = isPlus && c >= 1 && c <= 3 && !sym.scatter && randFloat() < 0.14;
        return { sym, gold, crownWild: false };
      })
    );
  }

  function drawScatterCoin(x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2 - 3, r = Math.min(w, h) * 0.31;
    ctx.save();
    ctx.shadowColor = 'rgba(250, 204, 21, 0.55)';
    ctx.shadowBlur = 8;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    g.addColorStop(0, '#FFFBEB');
    g.addColorStop(0.5, '#FACC15');
    g.addColorStop(1, '#B45309');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#FEF08A';
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#92400E';
    ctx.font = '900 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 5);

    draw3DPlate(ctx, x + 3, y + h - 17, w - 6, 14, 5, ['#F59E0B', '#EA580C', '#9A3412'], false);
    ctx.fillStyle = '#FFFBEB';
    ctx.font = '900 8px sans-serif';
    ctx.fillText('SCATTER', cx, y + h - 7);
    ctx.restore();
  }

  function drawFaceCardArt(x, y, w, h, sym, isGold) {
    const col = sym.glow || '#1E293B';
    ctx.save();
    ctx.fillStyle = col;
    ctx.font = '900 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(sym.label, x + 6, y + 15);

    draw3DPlate(ctx, x + 12, y + 18, w - 24, h - 25, 6, isGold ? ['#FEF9C3', '#FDE68A', '#F59E0B'] : ['#E2E8F0', '#CBD5E1', '#94A3B8'], false);

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 10, y + 31);
    ctx.lineTo(x + w / 2, y + 23);
    ctx.lineTo(x + w / 2 + 10, y + 31);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = col;
    ctx.font = '900 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(sym.label, x + w / 2, y + h / 2 + 11);
    ctx.restore();
  }

  function render(highlightSet = new Set()) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 376, 356);

    const cw = 68, ch = 82, gapX = 6, gapY = 5;
    const startX = (376 - (cw * 5 + gapX * 4)) / 2, startY = 6;

    draw3DPlate(ctx, startX - 5, startY - 3, cw * 5 + gapX * 4 + 10, ch * 4 + gapY * 3 + 6, 12, ['#0F766E', '#064E3B', '#022C22'], true);

    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 4; r++) {
        const cell = grid[c][r];
        const x = startX + c * (cw + gapX);
        const y = startY + r * (ch + gapY);
        const key = `${c},${r}`;

        const isGoldCard = cell.gold || cell.crownWild;
        const stops = cell.crownWild
          ? ['#FFF7C2', '#FACC15', '#B45309']
          : cell.gold
          ? ['#FEF9C3', '#FBBF24', '#D97706']
          : ['#F1F5F9', '#E2E8F0', '#CBD5E1'];

        draw3DPlate(ctx, x, y, cw, ch, 7, stops, isGoldCard || isPlus);

        if (highlightSet.has(key)) {
          ctx.strokeStyle = '#22C55E';
          ctx.lineWidth = 3;
          ctx.strokeRect(x - 1, y - 1, cw + 2, ch + 2);
        }

        if (cell.crownWild) {
          ctx.save();
          ctx.fillStyle = '#1E1000';
          ctx.font = '900 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('👑', x + cw / 2, y + ch / 2 + 4);
          ctx.font = '900 9px sans-serif';
          ctx.fillText('WILD', x + cw / 2, y + ch - 7);
          ctx.restore();
        } else if (cell.sym.scatter) {
          drawScatterCoin(x, y, cw, ch);
        } else if (cell.sym.isFace) {
          drawFaceCardArt(x, y, cw, ch, cell.sym, isGoldCard);
        } else {
          const col = cell.sym.red ? '#DC2626' : '#1E293B';
          ctx.save();
          ctx.fillStyle = col;
          ctx.font = '900 11px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(cell.sym.label, x + 6, y + 15);
          ctx.font = '900 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(cell.sym.label, x + cw / 2, y + ch / 2 + 9);
          ctx.restore();
        }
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
        if (cnt > 0) counts.push(cnt); else break;
      }
      if (counts.length >= 3) {
        const ways = counts.reduce((a, b) => a * b, 1);
        totalWin += bet * ways * sym.pay[counts.length - 3] * cMult;
        for (let c = 0; c < counts.length; c++) {
          for (let r = 0; r < 4; r++) {
            if (grid[c][r].sym.id === sym.id || grid[c][r].crownWild) winCells.add(`${c},${r}`);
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
        const cell = grid[c][r], key = `${c},${r}`;
        if (!winCells.has(key)) survivors.push(cell);
        else if (isPlus && cell.gold && !cell.crownWild) {
          survivors.push({ sym: { id: 'WILD', label: 'WILD', isFace: true, pay: [0, 0, 0] }, gold: false, crownWild: true });
        }
      }
      while (survivors.length < 4) {
        survivors.unshift({ sym: pickWeighted(SYMS), gold: isPlus && c >= 1 && c <= 3 && randFloat() < 0.14, crownWild: false });
      }
      grid[c] = survivors;
    }
  }

  const sleep = (ms) => new Promise(res => setTimeout(res, ms));
  renderMultBar();
  render();

  return {
    async startRound() {
      if (!alive || ctxApi.isBusy()) return;
      const bet = ctxApi.getBet();
      if (freeSpins > 0) freeSpins -= 1;
      else if (!ctxApi.trySpendBet()) return;

      activeMultIdx = 0;
      renderMultBar();
      ctxApi.setBusy(true);
      runtime.playSfx('spin');

      const scale = ctxApi.isTurbo() ? 0.5 : 1;
      const spinStart = performance.now();
      const stopTimes = [700, 880, 1060, 1240, 1420].map(t => t * scale);
      const target = rollGrid();
      let stoppedCount = 0;

      await new Promise(resolve => {
        function anim(now) {
          if (!alive) return resolve();
          const el = now - spinStart, dpr = Math.min(window.devicePixelRatio || 1, 2);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, 376, 356);
          const cw = 68, ch = 82, gapX = 6, gapY = 5;
          const startX = (376 - (cw * 5 + gapX * 4)) / 2, startY = 6;
          let allStopped = true, doneNow = 0;

          for (let c = 0; c < 5; c++) {
            const stopped = el >= stopTimes[c];
            if (stopped) doneNow++;
            if (!stopped) allStopped = false;
            const bounce = stopped ? Math.sin(Math.min(1, (el - stopTimes[c]) / 110) * Math.PI) * 5 : 0;
            for (let r = 0; r < 4; r++) {
              const s = stopped ? target[c][r].sym : pickWeighted(SYMS);
              const x = startX + c * (cw + gapX), y = startY + r * (ch + gapY) + bounce;
              draw3DPlate(ctx, x, y, cw, ch, 7, ['#F1F5F9', '#E2E8F0', '#CBD5E1'], false);
              ctx.fillStyle = s.red ? '#DC2626' : '#1E293B';
              ctx.font = '900 22px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(s.label, x + cw / 2, y + ch / 2 + 8);
            }
          }
          if (doneNow > stoppedCount) { stoppedCount = doneNow; runtime.playSfx('stop'); }
          if (!allStopped) requestAnimationFrame(anim);
          else { grid = target; resolve(); }
        }
        requestAnimationFrame(anim);
      });

      if (!alive) return;
      let stars = 0;
      for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) if (grid[c][r].sym.scatter) stars++;
      if (stars >= 3) { freeSpins += 10; runtime.playFanfare('big'); }
      renderMultBar();

      let step = 0, roundWin = 0;
      while (alive && step < 4) {
        activeMultIdx = step;
        renderMultBar();
        const res = evalWays(bet, step);
        if (res.totalWin <= 0) break;
        roundWin += res.totalWin;
        render(res.winCells);
        runtime.playSfx('cascade');
        await sleep(340 * scale);
        applyCascade(res.winCells);
        step++;
        render();
        await sleep(200 * scale);
      }

      activeMultIdx = 0;
      renderMultBar();
      render();
      ctxApi.awardWin(roundWin, roundWin > 0 ? roundWin / bet : 0);
      ctxApi.onRoundComplete();
    },
    onExit() { alive = false; }
  };
}