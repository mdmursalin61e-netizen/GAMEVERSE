import { randInt, bnFixed } from './random.js';
import { createHiDPICanvas } from './draw.js';
import { runtime } from './runtime.js';

const SEGMENTS = [
  { m: 0, col: '#64748B' }, { m: 0.5, col: '#3B82F6' }, { m: 0, col: '#64748B' }, { m: 1, col: '#22C55E' },
  { m: 0, col: '#64748B' }, { m: 2, col: '#A855F7' }, { m: 0, col: '#64748B' }, { m: 0.5, col: '#3B82F6' },
  { m: 3, col: '#F97316' }, { m: 0, col: '#64748B' }, { m: 2, col: '#A855F7' }, { m: 0, col: '#64748B' },
  { m: 1, col: '#22C55E' }, { m: 0.5, col: '#3B82F6' }, { m: 0, col: '#64748B' }, { m: 2, col: '#A855F7' },
  { m: 0, col: '#64748B' }, { m: 0.5, col: '#3B82F6' }, { m: 0, col: '#64748B' }, { m: 6, col: '#FFC940' }
];

export function mountGame(stage, ctxApi) {
  let alive = true, raf = null, angle = 0;
  stage.style.background = 'radial-gradient(circle at 50% 30%, #6B21A8, #2E1065 75%, #12052C 100%)';
  const canvas = createHiDPICanvas(340, 360); stage.appendChild(canvas); const ctx = canvas.getContext('2d');

  function render(rot) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 340, 360);
    const cx = 170, cy = 190, r = 148, step = (Math.PI * 2) / 20;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 14;
    ctx.translate(cx, cy); ctx.rotate(rot);
    for (let i = 0; i < 20; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * step, (i + 1) * step); ctx.closePath();
      ctx.fillStyle = SEGMENTS[i].col; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#FFF3B0'; ctx.stroke();
      ctx.save(); ctx.rotate(i * step + step / 2);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 12px sans-serif';
      ctx.fillText(`${bnFixed(SEGMENTS[i].m, SEGMENTS[i].m % 1 === 0 ? 0 : 1)}×`, r - 36, 4); ctx.restore();
    }
    ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = '#FFC940'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFF7C2'; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B45309'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.moveTo(cx - 13, 22); ctx.lineTo(cx + 13, 22); ctx.lineTo(cx, 48); ctx.closePath(); ctx.fill();
  }
  render(angle);

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      ctxApi.setBusy(true);
      runtime.playSfx('spin');
      const bet = ctxApi.getBet(), dur = ctxApi.isTurbo() ? 2000 : 3800;
      const targetIdx = randInt(0, 19), step = (Math.PI * 2) / 20, startAngle = angle;
      const delta = Math.PI * 10 + ((Math.PI * 1.5 - (targetIdx * step + step / 2) - startAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const t0 = performance.now(); let lastTick = -1;

      const spin = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / dur);
        angle = startAngle + delta * (1 - Math.pow(1 - p, 3));
        const tickIdx = Math.floor(angle / step);
        if (tickIdx !== lastTick) { lastTick = tickIdx; runtime.playSfx('tick'); }
        render(angle);
        if (p < 1) raf = requestAnimationFrame(spin);
        else { runtime.playSfx('stop'); const mult = SEGMENTS[targetIdx].m; ctxApi.awardWin(Math.round(bet * mult), mult); ctxApi.onRoundComplete(); }
      };
      raf = requestAnimationFrame(spin);
    },
    onExit() { alive = false; cancelAnimationFrame(raf); }
  };
}