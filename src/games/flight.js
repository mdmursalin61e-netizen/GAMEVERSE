import { randFloat, bnNum, bnFixed } from './random.js';
import { runtime } from './runtime.js';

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
  let mult = 1.31;
  let progress = 0.28;
  let status = 'AVIATOR • ফ্রি ডেমো';
  let raysAngle = 0;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 360));
    const h = Math.max(300, Math.round(rect.height || 380));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function drawScene() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 380;
    ctx.clearRect(0, 0, w, h);

    // ডার্ক গ্রিন রেডিয়াল ব্যাকগ্রাউন্ড ও হালকা রে
    const radBg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    radBg.addColorStop(0, '#14532d');
    radBg.addColorStop(0.55, '#052e16');
    radBg.addColorStop(1, '#020617');
    ctx.fillStyle = radBg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.46);
    ctx.rotate(raysAngle);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 197, 94, 0.05)' : 'rgba(0, 0, 0, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.max(w, h), a, a + Math.PI / 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const originX = 32;
    const originY = h - 38;
    const topY = 44;
    const rightX = w - 24;

    // বাম ও নিচের ডট অক্ষ
    ctx.fillStyle = '#38bdf8';
    for (let y = originY - 24; y > topY; y -= 26) {
      ctx.beginPath();
      ctx.arc(originX - 10, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    for (let x = originX + 24; x < rightX; x += 32) {
      ctx.beginPath();
      ctx.arc(x, originY + 10, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const p = Math.max(0.08, Math.min(0.95, progress));
    const endX = originX + (rightX - originX - 24) * p;
    const endY = originY - (originY - topY - 22) * Math.pow(p, 1.15);

    // লাল কার্ভের নিচের শেড
    ctx.fillStyle = 'rgba(225, 29, 72, 0.34)';
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.quadraticCurveTo((originX + endX) * 0.52, originY, endX, endY);
    ctx.lineTo(endX, originY);
    ctx.closePath();
    ctx.fill();

    // লাল ট্র্যাজেক্টরি কার্ভ
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.quadraticCurveTo((originX + endX) * 0.52, originY, endX, endY);
    ctx.stroke();

    // লাল এয়ারক্রাফট
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.38);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // টেইল ও উইং
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-24, -14);
    ctx.lineTo(-9, -3);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(-10, -16);
    ctx.lineTo(6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // মাঝখানে বড় সাদা গুণক
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bnFixed(mult, 2) + 'x', w * 0.5, h * 0.44);

    // ওপর ও নিচের স্ট্যাটাস
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(status, w / 2, 10);

    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.font = '600 11px sans-serif';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ফ্রি খেলা, আসল টাকা নেই', w / 2, h - 6);
  }

  const loop = () => {
    raysAngle += ctxApi.isBusy() ? 0.025 : 0.004;
    if (ctxApi.isBusy()) {
      progress = Math.min(0.92, progress + 0.018);
      mult = Number((1 + progress * 4.2).toFixed(2));
    }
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
    status = 'ফ্লাইট উড়ছে...';
    progress = 0.08;
    mult = 1.0;

    const bet = ctxApi.getBet();
    const delay = ctxApi.isTurbo() ? 240 : 620;
    const cycleStep = runtime.nextCycleIndex();

    timerId = setTimeout(() => {
      let chosenMult = 0;
      if (cycleStep === 10) {
        chosenMult = randFixed(15.0, 45.0);
        progress = 0.9;
      } else if (cycleStep === 5 || cycleStep === 8) {
        chosenMult = randFixed(3.8, 9.0);
        progress = 0.72;
      } else {
        const p = randFloat();
        if (p < 0.34) {
          chosenMult = 0;
          progress = 0.32;
        } else if (p < 0.78) {
          chosenMult = randFixed(1.15, 2.25);
          progress = 0.52;
        } else {
          chosenMult = randFixed(2.4, 3.6);
          progress = 0.65;
        }
      }

      mult = chosenMult;
      const winAmt = Math.round(bet * chosenMult);
      status = winAmt > 0 ? `জয়: ${bnNum(winAmt)} ডেমো পয়েন্ট` : 'পরের রাউন্ড চেষ্টা করুন';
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