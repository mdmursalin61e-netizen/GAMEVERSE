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
  let roundTimer = 0;
  let mult = 1.00;
  let crashMult = 2.40;
  let progress = 0.08;
  let flying = false;
  let cashedOut = false;
  let crashed = false;
  let activeBet = 20;
  let status = 'ধরার জন্য প্রস্তুত • স্পিন / বাজি চাপুন';
  let rayRot = 0;
  let flameTick = 0;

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

  function finishRound(won, lockedMult) {
    if (!flying) return;
    flying = false;
    clearTimeout(roundTimer);
    ctxApi.setCashoutMode(false);

    if (won) {
      const winAmt = Math.round(activeBet * lockedMult);
      status = `ধরেছেন ${bnFixed(lockedMult, 2)}x • জয়: ${bnNum(winAmt)}`;
      ctxApi.awardWin(winAmt, lockedMult);
    } else {
      crashed = true;
      mult = crashMult;
      status = `ক্র্যাশ ${bnFixed(crashMult, 2)}x • পরের রাউন্ড চেষ্টা করুন`;
      ctxApi.awardWin(0, 0);
    }
    ctxApi.onRoundComplete();
  }

  function cashOut() {
    if (!flying || cashedOut || crashed) return;
    cashedOut = true;
    const locked = Number(mult.toFixed(2));
    finishRound(true, locked);
  }

  function drawScene() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 380;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    bg.addColorStop(0, '#14532d');
    bg.addColorStop(0.55, '#052e16');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.46);
    ctx.rotate(rayRot);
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

    const p = Math.max(0.06, Math.min(0.95, progress));
    const endX = originX + (rightX - originX - 24) * p;
    const endY = originY - (originY - topY - 22) * Math.pow(p, 1.15);

    ctx.fillStyle = crashed ? 'rgba(239, 68, 68, 0.24)' : 'rgba(225, 29, 72, 0.34)';
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.quadraticCurveTo((originX + endX) * 0.52, originY, endX, endY);
    ctx.lineTo(endX, originY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = crashed ? '#ef4444' : '#e11d48';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.quadraticCurveTo((originX + endX) * 0.52, originY, endX, endY);
    ctx.stroke();

    // রকেট / এয়ারক্রাফট + ফ্লেম
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.38);

    if (flying && !crashed) {
      const flicker = 12 + Math.sin(flameTick * 0.5) * 6;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-20, -4);
      ctx.lineTo(-20 - flicker, 0);
      ctx.lineTo(-20, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-20, -2);
      ctx.lineTo(-20 - flicker * 0.55, 0);
      ctx.lineTo(-20, 2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = crashed ? '#94a3b8' : '#e11d48';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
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

    ctx.fillStyle = crashed ? '#fca5a5' : '#ffffff';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bnFixed(mult, 2) + 'x', w * 0.5, h * 0.44);

    ctx.fillStyle = cashedOut ? '#4ade80' : (crashed ? '#f87171' : '#fef08a');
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
    rayRot += flying ? 0.025 : 0.004;
    flameTick += 1;

    if (flying) {
      const stepSpeed = ctxApi.isTurbo() ? 0.018 : 0.0085;
      progress = Math.min(0.94, progress + stepSpeed);
      mult = Number((1 + Math.pow(progress * 2.1, 1.45)).toFixed(2));
      const liveWin = Math.round(activeBet * mult);
      ctxApi.setCashoutMode(true, `ধরুন (${bnFixed(mult, 2)}x)`);
      status = `উড়ছে... বর্তমান জয়: ${bnNum(liveWin)} • এখনই ধরুন!`;

      if (mult >= crashMult) {
        finishRound(false, 0);
      }
    }

    drawScene();
    rafId = requestAnimationFrame(loop);
  };
  loop();

  function randFixed(min, max) {
    return Number((min + randFloat() * (max - min)).toFixed(2));
  }

  function startRound() {
    if (ctxApi.isBusy() || flying) return;
    if (!ctxApi.trySpendBet()) return;
    activeBet = ctxApi.getBet();
    ctxApi.setBusy(true);
    flying = true;
    cashedOut = false;
    crashed = false;
    progress = 0.08;
    mult = 1.00;

    const cycleStep = runtime.nextCycleIndex();
    if (cycleStep === 10) {
      crashMult = randFixed(8.5, 18.0);
    } else if (cycleStep === 5 || cycleStep === 8) {
      crashMult = randFixed(3.2, 6.8);
    } else {
      const r = randFloat();
      crashMult = r < 0.25 ? randFixed(1.15, 1.55) : randFixed(1.6, 3.1);
    }

    const maxMs = ctxApi.isTurbo() ? 2200 : 4600;
    roundTimer = setTimeout(() => {
      if (flying && !cashedOut) {
        finishRound(false, 0);
      }
    }, maxMs);
  }

  function onExit() {
    clearTimeout(roundTimer);
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  }

  return { startRound, cashOut, onExit };
}