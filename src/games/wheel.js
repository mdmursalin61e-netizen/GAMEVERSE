import { WHEEL_SEGMENTS } from './config.js';
import { bnNum } from './random.js';
import { createHiDPICanvas } from './draw.js';
import { runtime } from './runtime.js';

export function mountGame(stage, ctxApi) {
  let alive = true, angle = 0, spinning = false, timer = null;
  stage.style.background = 'radial-gradient(circle at 50% 28%, #451A03 0%, #1C0A00 70%, #0A0400 100%)';

  const canvas = createHiDPICanvas(340, 340);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const n = WHEEL_SEGMENTS.length, arc = (Math.PI * 2) / n;

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 340, 340);
    const cx = 170, cy = 174, r = 142;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    for (let i = 0; i < n; i++) {
      const a0 = i * arc, a1 = a0 + arc, seg = WHEEL_SEGMENTS[i];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255, 247, 194, 0.45)';
      ctx.stroke();

      ctx.save();
      ctx.rotate(a0 + arc / 2);
      ctx.fillStyle = seg.textColor || '#FFFBEB';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${bnNum(seg.mult)}x`, r - 12, 4);
      ctx.restore();
    }
    ctx.restore();

    ctx.lineWidth = 7;
    ctx.strokeStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#FFF7C2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - r - 11);
    ctx.lineTo(cx + 12, cy - r - 11);
    ctx.lineTo(cx, cy - r + 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const hub = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 26);
    hub.addColorStop(0, '#FFF7C2');
    hub.addColorStop(0.6, '#FACC15');
    hub.addColorStop(1, '#92400E');
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FEF08A';
    ctx.stroke();

    ctx.fillStyle = '#1E1000';
    ctx.font = '900 12px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('স্পিন', cx, cy + 4);
  }
  draw();

  const spinWheel = () => {
    if (!alive || spinning || ctxApi.isBusy()) return;
    if (!ctxApi.trySpendBet()) return;
    spinning = true;
    ctxApi.setBusy(true);
    runtime.playSfx('spin');

    const bet = ctxApi.getBet(), scale = ctxApi.isTurbo() ? 0.5 : 1;
    const idx = Math.floor(Math.random() * n);
    const startAngle = angle, sliceCenter = idx * arc + arc / 2;
    const targetMod = ((Math.PI * 1.5 - sliceCenter) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const curMod = ((startAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const delta = ((targetMod - curMod + Math.PI * 2) % (Math.PI * 2)) + Math.PI * 2 * 6;
    const t0 = performance.now(), dur = 2100 * scale;
    let lastTick = -1;

    const anim = (now) => {
      if (!alive) return;
      const p = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - p, 3);
      angle = startAngle + delta * ease;
      const tick = Math.floor(angle / arc);
      if (tick !== lastTick) { lastTick = tick; runtime.playSfx('tick'); }
      draw();
      if (p < 1) requestAnimationFrame(anim);
      else {
        spinning = false;
        const mult = WHEEL_SEGMENTS[idx].mult;
        ctxApi.awardWin(Math.round(bet * mult), mult);
        timer = setTimeout(() => alive && ctxApi.onRoundComplete(), 160 * scale);
      }
    };
    requestAnimationFrame(anim);
  };

  canvas.addEventListener('click', spinWheel);
  return { startRound: spinWheel, onExit() { alive = false; clearTimeout(timer); } };
}