import { pickWeighted, bnNum } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const SYMS = [
  { id: 'RUBY', label: 'চুনি', mult: 2, weight: 8, c1: '#FCA5A5', c2: '#EF4444', c3: '#7F1D1D' },
  { id: 'SAPPHIRE', label: 'নীলা', mult: 3, weight: 6, c1: '#93C5FD', c2: '#3B82F6', c3: '#1E3A8A' },
  { id: 'EMERALD', label: 'পান্না', mult: 5, weight: 4, c1: '#6EE7B7', c2: '#10B981', c3: '#064E3B' },
  { id: 'DIAMOND', label: 'হীরা', mult: 10, weight: 2, c1: '#FFFFFF', c2: '#E2E8F0', c3: '#64748B' },
  { id: 'WILD', label: 'মুখোশ', mult: 25, weight: 1, c1: '#FFF7C2', c2: '#FFC940', c3: '#B7791F' }
];
const RIGHT_MULTS = [1, 1, 2, 2, 3, 5, 10];
const LINES = [
  [[0,0],[1,0],[2,0]], [[0,1],[1,1],[2,1]], [[0,2],[1,2],[2,2]],
  [[0,0],[1,1],[2,2]], [[0,2],[1,1],[2,0]]
];

export function mountGame(stage, ctxApi) {
  let alive = true, timer = null;
  stage.style.background = 'radial-gradient(circle at 50% 25%, #22543D, #132A1E 82%)';
  const canvas = createHiDPICanvas(366, 360); stage.appendChild(canvas); const ctx = canvas.getContext('2d');
  let board = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS)));
  let rMult = 1;

  function drawGemSymbol(x, y, size, sym) {
    draw3DPlate(ctx, x, y, size, size, 14, [sym.c1, sym.c2, sym.c3], true);
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.beginPath(); ctx.moveTo(x + size / 2, y + 14); ctx.lineTo(x + size - 16, y + size / 2);
    ctx.lineTo(x + size / 2, y + size - 14); ctx.lineTo(x + 16, y + size / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = sym.id === 'DIAMOND' || sym.id === 'WILD' ? '#1E1000' : '#FFFFFF';
    ctx.font = '900 16px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(sym.label, x + size / 2, y + size / 2 + 6);
  }

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 366, 360);
    const cell = 86, gap = 6, gx = 10, gy = 48;
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) drawGemSymbol(gx + c * (cell + gap), gy + r * (cell + gap), cell, board[c][r]);
    const rx = gx + 3 * (cell + gap) + 12;
    draw3DPlate(ctx, rx, gy, 70, 3 * cell + 2 * gap, 14, ['#2A1661', '#180B3B', '#0D0624'], true);
    ctx.fillStyle = '#FFF3B0'; ctx.font = '900 24px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`×${bnNum(rMult)}`, rx + 35, gy + (3 * cell + 2 * gap) / 2 + 8);
  }
  render();

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      ctxApi.setBusy(true);
      runtime.playSfx('spin');
      const bet = ctxApi.getBet(), scale = ctxApi.isTurbo() ? 0.5 : 1;
      const target = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS)));
      const targetMult = RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)];
      const t0 = performance.now(), dur = 900 * scale;
      let lastTick = 0;

      const spin = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / dur);
        if (Math.floor(p * 10) > lastTick) { lastTick = Math.floor(p * 10); runtime.playSfx('tick'); }
        board = p < 1 ? Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS))) : target;
        rMult = p < 1 ? RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)] : targetMult;
        render();
        if (p < 1) requestAnimationFrame(spin);
        else {
          runtime.playSfx('stop');
          let lineMultSum = 0;
          for (const line of LINES) {
            const syms = line.map(([c, r]) => board[c][r]);
            const baseSym = syms.find(s => s.id !== 'WILD') || syms[0];
            if (syms.every(s => s.id === baseSym.id || s.id === 'WILD')) lineMultSum += baseSym.mult;
          }
          if (lineMultSum > 0) runtime.playSfx('gem');
          ctxApi.awardWin(Math.round(bet * lineMultSum * rMult), lineMultSum * rMult);
          timer = setTimeout(() => alive && ctxApi.onRoundComplete(), 170 * scale);
        }
      };
      requestAnimationFrame(spin);
    },
    onExit() { alive = false; clearTimeout(timer); }
  };
}