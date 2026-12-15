import { randFloat, bnNum, bnFixed } from './random.js';

export function mountGame(stage, ctxApi) {
  stage.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let rafId = 0;
  let timerId = 0;
  let mult = 1.0;
  let statusText = 'গভীর সাগরে মাছ ধরা • ফ্রি ডেমো';
  let angle = 0;
  let planeY = 0.55;
  let fishOffset = 0;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 360));
    const h = Math.max(220, Math.round(rect.height || 300));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const drawScene = () => {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 300;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#042f1e');
    bg.addColorStop(0.55, '#064e3b');
    bg.addColorStop(1, '#021b12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 24; y < h; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const cx = w / 2;
    const cy = h * 0.48;
    const r = Math.min(w, h) * 0.25;

    if ('fishing' === 'wheel') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const segs = 8;
      for (let i = 0; i < segs; i++) {
        const a0 = (i * Math.PI * 2) / segs;
        const a1 = ((i + 1) * Math.PI * 2) / segs;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, a0, a1);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? '#065f46' : '#0f766e';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#d97706';
      ctx.fill();
      ctx.restore();
    } else if ('fishing' === 'flight') {
      const py = h * planeY;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24, h * 0.78);
      ctx.quadraticCurveTo(cx, py + 24, w - 36, py);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(w - 22, py);
      ctx.lineTo(w - 56, py - 10);
      ctx.lineTo(w - 50, py);
      ctx.lineTo(w - 56, py + 10);
      ctx.closePath();
      ctx.fill();
    } else if ('fishing' === 'fishing') {
      const fx = cx + Math.sin(fishOffset) * (w * 0.22);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(fx, cy, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx - 32, cy);
      ctx.lineTo(fx - 48, cy - 12);
      ctx.lineTo(fx - 48, cy + 12);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - r, cy - r * 0.72, r * 2, r * 1.44);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(cx - r + 4, cy - r * 0.72 + 4, r * 2 - 8, r * 1.44 - 8);
    }

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(bnFixed(mult, 2) + 'x', cx, h * 0.85);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(statusText, cx, 26);

    ctx.fillStyle = 'rgba(254,240,138,0.85)';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('ফ্রি খেলা, আসল টাকা নেই', cx, h - 10);
  };

  const loop = () => {
    angle += ctxApi.isBusy() ? 0.22 : 0.012;
    fishOffset += ctxApi.isBusy() ? 0.14 : 0.03;
    drawScene();
    rafId = requestAnimationFrame(loop);
  };
  loop();

  function randFixed(min, max) {
    return Number((min + randFloat() * (max - min)).toFixed(2));
  }

  function startRound() {
    if (ctxApi.isBusy()) return;
    if (!ctxApi.trySpendBet()) return;
    ctxApi.setBusy(true);
    statusText = 'রাউন্ড চলছে...';
    const bet = ctxApi.getBet();
    const delay = ctxApi.isTurbo() ? 260 : 650;

    timerId = setTimeout(() => {
      const roll = randFloat();
      const chosenMult = roll < 0.22 ? 0
        : roll < 0.62 ? randFixed(1.2, 2.2)
        : roll < 0.88 ? randFixed(2.5, 6.0)
        : randFixed(10.0, 25.0);
      mult = chosenMult;
      planeY = 0.26 + randFloat() * 0.35;
      const winAmt = Math.round(bet * chosenMult);
      statusText = winAmt > 0 ? ('জয়: ' + bnNum(winAmt) + ' ডেমো পয়েন্ট') : 'পরের রাউন্ড চেষ্টা করুন';
      ctxApi.awardWin(winAmt, chosenMult);
      ctxApi.onRoundComplete();
    }, delay);
  }

  function onExit() {
    clearTimeout(timerId);
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  }

  return { startRound, onExit };
}