import { pickWeighted, bnNum } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const SYMS = [
  { id: 'RUBY', label: 'চুনি', mult: 2, weight: 8, c1: '#FCA5A5', c2: '#EF4444', c3: '#7F1D1D' },
  { id: 'SAPPHIRE', label: 'নীলা', mult: 3, weight: 6, c1: '#93C5FD', c2: '#3B82F6', c3: '#1E3A8A' },
  { id: 'EMERALD', label: 'পান্না', mult: 5, weight: 4, c1: '#6EE7B7', c2: '#10B981', c3: '#064E3B' },
  { id: 'DIAMOND', label: 'হীরা', mult: 10, weight: 2, c1: '#FFFFFF', c2: '#E2E8F0', c3: '#64748B' },
  { id: 'WILD', label: 'WILD', mult: 25, weight: 1, c1: '#FFF7C2', c2: '#FACC15', c3: '#B45309' }
];
const RIGHT_MULTS = [5, 10, 15, 2, 3, 1];
const LINES = [
  [[0,0],[1,0],[2,0]], [[0,1],[1,1],[2,1]], [[0,2],[1,2],[2,2]],
  [[0,0],[1,1],[2,2]], [[0,2],[1,1],[2,0]]
];

export function mountGame(stage, ctxApi) {
  let alive = true, timer = null, wheelAngle = 0;
  stage.style.background = 'linear-gradient(180deg, #1E3A2F 0%, #0F241C 65%, #07140F 100%)';

  const topBanner = document.createElement('div');
  topBanner.style.cssText = 'display:flex;justify-content:space-between;align-items:center;width:100%;padding:5px 10px;background:linear-gradient(180deg,#78350F,#451A03);border-bottom:1.5px solid #FACC15;font-size:11px;font-weight:800;color:#FEF08A;';
  topBanner.innerHTML = '<span>মন্দির রত্ন ভাণ্ডার • বোনাস গুণক</span><span style="padding:2px 7px;border-radius:6px;background:#991B1B;color:#FFF7C2;border:1px solid #FACC15;">স্পেশাল রিল</span>';
  stage.appendChild(topBanner);

  const canvas = createHiDPICanvas(374, 346);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let board = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS)));
  let rMults = [5, 10, 15];

  function drawMiniWheel(cx, cy, r, rot) {
    const cols = ['#7E22CE', '#0284C7', '#15803D', '#B45309', '#991B1B', '#6D28D9'];
    const labels = ['200', '50', '5', '30', '1', '8'];
    const step = (Math.PI * 2) / cols.length;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let i = 0; i < cols.length; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, i * step, (i + 1) * step);
      ctx.closePath();
      ctx.fillStyle = cols[i];
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      ctx.save();
      ctx.rotate(i * step + step / 2);
      ctx.fillStyle = '#FFFBEB';
      ctx.font = '900 9px sans-serif';
      ctx.fillText(labels[i], r * 0.55, 3);
      ctx.restore();
    }
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    draw3DPlate(ctx, cx - 12, cy - 12, 24, 24, 12, ['#FFF7C2', '#FACC15', '#B45309'], true);
    ctx.fillStyle = '#451A03';
    ctx.font = '900 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑', cx, cy + 4);
  }

  function drawGemTile(x, y, size, sym) {
    draw3DPlate(ctx, x, y, size, size, 10, ['#FEF08A', '#D97706', '#78350F'], true);
    draw3DPlate(ctx, x + 5, y + 5, size - 10, size - 10, 8, [sym.c1, sym.c2, sym.c3], false);

    if (sym.id === 'WILD') {
      ctx.fillStyle = '#241200';
      ctx.font = '900 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👑', x + size / 2, y + size / 2 + 2);
      ctx.fillStyle = '#FFF7C2';
      ctx.font = '900 10px sans-serif';
      ctx.fillText('WILD', x + size / 2, y + size - 10);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath();
      ctx.moveTo(x + size / 2, y + 12);
      ctx.lineTo(x + size - 14, y + size / 2);
      ctx.lineTo(x + size / 2, y + size - 12);
      ctx.lineTo(x + 14, y + size / 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = sym.id === 'DIAMOND' ? '#1E293B' : '#FFFFFF';
      ctx.font = '900 13px "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sym.label, x + size / 2, y + size / 2 + 5);
    }
  }

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 374, 346);

    drawMiniWheel(44, 174, 34, wheelAngle);
    draw3DPlate(ctx, 22, 232, 44, 24, 8, ['#FACC15', '#EA580C', '#9A3412'], true);
    ctx.fillStyle = '#FFFBEB';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EX', 44, 248);

    const cell = 66, gap = 5, gx = 84, gy = 26;
    draw3DPlate(ctx, gx - 5, gy - 5, 3 * cell + 2 * gap + 10, 3 * cell + 2 * gap + 10, 14, ['#92400E', '#451A03', '#1C1917'], true);

    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 3; r++) {
        drawGemTile(gx + c * (cell + gap), gy + r * (cell + gap), cell, board[c][r]);
      }
    }

    const rx = gx + 3 * (cell + gap) + 12;
    draw3DPlate(ctx, rx - 4, gy - 5, 70, 3 * cell + 2 * gap + 10, 14, ['#991B1B', '#450A0A', '#1C1917'], true);
    for (let r = 0; r < 3; r++) {
      const mVal = rMults[r];
      const mid = r === 1;
      draw3DPlate(ctx, rx, gy + r * (cell + gap), 62, cell, 10, mid ? ['#FDE047', '#D97706', '#78350F'] : ['#6D28D9', '#312E81', '#1E1B4B'], mid);
      ctx.fillStyle = '#FFFBEB';
      ctx.font = '900 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${bnNum(mVal)}x`, rx + 31, gy + r * (cell + gap) + cell / 2 + 6);
    }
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
      const targetMidMult = RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)];
      const targetMults = [
        RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)],
        targetMidMult,
        RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)]
      ];
      const t0 = performance.now(), dur = 920 * scale;
      let lastTick = 0;

      const spin = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / dur);
        wheelAngle += 0.16;
        if (Math.floor(p * 10) > lastTick) { lastTick = Math.floor(p * 10); runtime.playSfx('tick'); }
        board = p < 1 ? Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => pickWeighted(SYMS))) : target;
        rMults = p < 1 ? [
          RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)],
          RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)],
          RIGHT_MULTS[Math.floor(Math.random() * RIGHT_MULTS.length)]
        ] : targetMults;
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
          ctxApi.awardWin(Math.round(bet * lineMultSum * targetMidMult), lineMultSum * targetMidMult);
          timer = setTimeout(() => alive && ctxApi.onRoundComplete(), 170 * scale);
        }
      };
      requestAnimationFrame(spin);
    },
    onExit() { alive = false; clearTimeout(timer); }
  };
}