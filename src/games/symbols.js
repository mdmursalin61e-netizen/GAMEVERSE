import { LUCKY7_WEIGHTS } from './config.js';
import { pickWeighted, bnNum } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

const BONUS_RIGHT = [
  { label: 'SCATTER', mult: 12, c1: '#F87171', c2: '#DC2626', c3: '#7F1D1D' },
  { label: '5x', mult: 5, c1: '#C084FC', c2: '#7E22CE', c3: '#3B0764' },
  { label: '10x', mult: 10, c1: '#FDE047', c2: '#D97706', c3: '#78350F' },
  { label: '25x', mult: 25, c1: '#34D399', c2: '#059669', c3: '#064E3B' }
];

export function mountGame(stage, ctxApi) {
  let alive = true, timer = null, bulbPhase = 0;
  stage.style.background = 'radial-gradient(circle at 50% 25%, #991B1B 0%, #450A0A 68%, #1C0505 100%)';

  const topStrip = document.createElement('div');
  topStrip.style.cssText = 'display:flex;justify-content:space-between;align-items:center;width:100%;padding:5px 10px;background:linear-gradient(180deg,#92400E,#451A03);border-bottom:1.5px solid #FACC15;font-size:11px;font-weight:800;color:#FEF08A;';
  topStrip.innerHTML = '<span>গোল্ডেন রিল • বোনাস গুণক</span><span style="padding:2px 7px;border-radius:6px;background:#15803D;color:#ECFDF5;border:1px solid #86EFAC;">SCATTER • 10x</span>';
  stage.appendChild(topStrip);

  const canvas = createHiDPICanvas(374, 346);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let reels = [LUCKY7_WEIGHTS[0], LUCKY7_WEIGHTS[2], LUCKY7_WEIGHTS[4]];
  let bonusSlot = BONUS_RIGHT[0];

  function render(finalList = reels, rightItem = bonusSlot) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 374, 346);

    ctx.save();
    ctx.beginPath();
    ctx.arc(82, 74, 62, 0, Math.PI * 2);
    ctx.fillStyle = '#7F1D1D';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();

    const wheelPrizes = ['50,000', '3,000', '1,000', '10,000', '5,000', '2,000'];
    const wheelCols = ['#15803D', '#EAB308', '#16A34A', '#CA8A04', '#15803D', '#EAB308'];
    const step = (Math.PI * 2) / wheelPrizes.length;
    for (let i = 0; i < wheelPrizes.length; i++) {
      ctx.beginPath();
      ctx.moveTo(82, 74);
      ctx.arc(82, 74, 54, i * step, (i + 1) * step);
      ctx.closePath();
      ctx.fillStyle = wheelCols[i];
      ctx.fill();
      ctx.strokeStyle = '#FFF7C2';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.save();
      ctx.translate(82, 74);
      ctx.rotate(i * step + step / 2);
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#1E1000';
      ctx.font = '900 9px sans-serif';
      ctx.fillText(wheelPrizes[i], 18, 3);
      ctx.restore();
    }
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(74, 14);
    ctx.lineTo(90, 14);
    ctx.lineTo(82, 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    draw3DPlate(ctx, 10, 118, 354, 186, 16, ['#D97706', '#92400E', '#451A03'], true);

    for (let i = 0; i < 14; i++) {
      const bx = 22 + i * 25, lit = ((i + bulbPhase) % 2) === 0;
      ctx.fillStyle = lit ? '#FFF7C2' : '#451A03';
      ctx.beginPath();
      ctx.arc(bx, 126, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const x = 22 + i * 82, y = 138;
      draw3DPlate(ctx, x, y, 76, 154, 10, ['#22C55E', '#15803D', '#052E16'], true);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x + 8, y + 8, 12, 138);

      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(finalList[i].label, x + 38, y + 92);
    }

    const rx = 272, ry = 138;
    draw3DPlate(ctx, rx, ry, 80, 154, 10, ['#FEF08A', '#F59E0B', '#B45309'], true);
    draw3DPlate(ctx, rx + 6, ry + 12, 68, 56, 10, [rightItem.c1, rightItem.c2, rightItem.c3], false);
    ctx.fillStyle = '#FFFBEB';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(rightItem.label, rx + 40, ry + 44);

    draw3DPlate(ctx, rx + 6, ry + 78, 68, 62, 12, ['#C084FC', '#7E22CE', '#3B0764'], false);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 20px sans-serif';
    ctx.fillText(`${bnNum(rightItem.mult)}x`, rx + 40, ry + 115);

    draw3DPlate(ctx, 18, 312, 338, 24, 10, ['#92400E', '#451A03', '#1C1917'], false);
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 11px "Hind Siliguri", sans-serif';
    ctx.fillText('ফ্রি ডেমো সিমুলেশন • ৩টি সিম্বল মিললে বোনাস গুণক সক্রিয়', 187, 328);
  }
  render();

  const triggerSpin = () => {
    if (!alive || ctxApi.isBusy()) return;
    if (!ctxApi.trySpendBet()) return;
    ctxApi.setBusy(true);
    runtime.playSfx('spin');

    const bet = ctxApi.getBet(), scale = ctxApi.isTurbo() ? 0.5 : 1;
    const stops = [700, 900, 1100].map(t => t * scale);
    const result = [pickWeighted(LUCKY7_WEIGHTS), pickWeighted(LUCKY7_WEIGHTS), pickWeighted(LUCKY7_WEIGHTS)];
    const rightResult = BONUS_RIGHT[Math.floor(Math.random() * BONUS_RIGHT.length)];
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
      const curRight = el >= stops[2] ? rightResult : BONUS_RIGHT[Math.floor(Math.random() * BONUS_RIGHT.length)];
      if (doneNow > stoppedCount) { stoppedCount = doneNow; runtime.playSfx('stop'); }
      render(cur, curRight);

      if (el < stops[2]) requestAnimationFrame(loop);
      else {
        reels = result;
        bonusSlot = rightResult;
        render(reels, bonusSlot);
        const match = reels[0].id === reels[1].id && reels[1].id === reels[2].id;
        const mult = match ? Math.max(reels[0].mult, bonusSlot.mult) : (bonusSlot.label === 'SCATTER' ? 2 : 0);
        ctxApi.awardWin(Math.round(bet * mult), mult);
        timer = setTimeout(() => alive && ctxApi.onRoundComplete(), 170 * scale);
      }
    };
    requestAnimationFrame(loop);
  };

  canvas.addEventListener('click', triggerSpin);
  return { startRound: triggerSpin, onExit() { alive = false; clearTimeout(timer); } };
}