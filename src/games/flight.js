import { randFloat, bnFixed } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';

export function mountGame(stage, ctxApi) {
  let alive = true, rafId = null, timerId = null;
  let phase = 'IDLE', mult = 1.0, crashAt = 1.0, elapsedSec = 0, betUsed = 0;
  const history = [];
  const trail = [];

  stage.style.background = 'linear-gradient(180deg, #050816 0%, #1E1B4B 100%)';

  const histBar = document.createElement('div');
  histBar.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;justify-content:center;padding:6px;min-height:28px;';
  stage.appendChild(histBar);

  const canvas = createHiDPICanvas(376, 300);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;gap:8px;align-items:center;padding:6px;';
  const takeBtn = document.createElement('button');
  takeBtn.textContent = 'তুলে নিন';
  takeBtn.disabled = true;
  takeBtn.style.cssText = 'padding:8px 16px;border-radius:12px;border:2px solid #FFF3B0;background:linear-gradient(180deg,#FB923C,#EA580C);color:#fff;font-weight:900;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,0.45);';

  const autoInput = document.createElement('input');
  autoInput.type = 'number'; autoInput.step = '0.1'; autoInput.min = '1.1'; autoInput.placeholder = 'অটো × (যেমন ২.০)';
  autoInput.style.cssText = 'width:130px;padding:7px 8px;border-radius:10px;border:1px solid #FFC940;background:#160B36;color:#FFF3B0;font-weight:700;';

  actionRow.append(takeBtn, autoInput);
  stage.appendChild(actionRow);

  function renderHist() {
    histBar.innerHTML = history.slice(-10).map(v =>
      `<span style="padding:2px 7px;border-radius:99px;font-size:11px;font-weight:800;background:#261459;color:${v >= 2 ? '#FFC940' : '#CBD5E1'};border:1px solid rgba(255,201,64,0.35);">${bnFixed(v, 2)}×</span>`
    ).join('');
  }

  function drawFrame(planeX, planeY, escaped = false) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 376, 300);

    // তারা ও গভীর মহাকাশ আলো
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 73) % 360) + 8;
      const sy = ((i * 41) % 155) + 8;
      ctx.fillStyle = i % 3 === 0 ? '#FFF3B0' : 'rgba(226,232,240,0.75)';
      ctx.beginPath(); ctx.arc(sx, sy, (i % 2) + 1.1, 0, Math.PI * 2); ctx.fill();
    }

    // ৩ স্তরের মেঘ
    ctx.fillStyle = 'rgba(148,163,184,0.15)';
    ctx.beginPath(); ctx.ellipse(85, 240, 76, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(203,213,225,0.22)';
    ctx.beginPath(); ctx.ellipse(235, 205, 92, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(241,245,249,0.14)';
    ctx.beginPath(); ctx.ellipse(310, 130, 56, 15, 0, 0, Math.PI * 2); ctx.fill();

    // উড্ডয়ন ট্রেইল
    if (trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 201, 64, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
      ctx.restore();
    }

    // রুপালি জেট (১২০px), লাল ডানা, পেছনে কমলা আগুন ও ধোঁয়া
    ctx.save();
    ctx.translate(planeX, planeY);
    ctx.rotate(escaped ? -0.55 : -0.18);
    if (phase === 'FLYING' || escaped) {
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(-96, 13); ctx.lineTo(-58, 11); ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.moveTo(-62, 2); ctx.lineTo(-80, 7); ctx.lineTo(-60, 8); ctx.fill();
      ctx.fillStyle = 'rgba(226,232,240,0.35)';
      ctx.beginPath(); ctx.arc(-104, 14, 7, 0, Math.PI * 2); ctx.fill();
    }
    draw3DPlate(ctx, -60, -11, 120, 22, 11, ['#FFFFFF', '#CBD5E1', '#475569'], false);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-28, -24); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath(); ctx.ellipse(26, -2, 12, 5, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // মাঝখানে বড় গুণক ৫২px
    const col = mult < 2 ? '#FFFFFF' : mult <= 10 ? '#FFC940' : '#F472B6';
    ctx.save();
    ctx.font = '900 52px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 10;
    if (phase === 'COUNTDOWN') {
      ctx.font = '800 28px "Hind Siliguri", sans-serif';
      ctx.fillText('উড্ডয়ন শুরু হচ্ছে...', 188, 120);
    } else if (phase === 'CRASHED') {
      ctx.font = '900 34px "Hind Siliguri", sans-serif'; ctx.fillStyle = '#F87171';
      ctx.fillText(`ক্র্যাশ ${bnFixed(crashAt, 2)}×`, 188, 120);
    } else {
      ctx.fillText(`${bnFixed(mult, 2)}×`, 188, 122);
    }
    ctx.restore();
  }

  function cashOut() {
    if (phase !== 'FLYING' || mult <= 1.005) return;
    phase = 'CASHED'; takeBtn.disabled = true;
    const win = Math.round(betUsed * mult);
    ctxApi.awardWin(win, mult);
    finishRound(mult);
  }

  function finishRound(finalMult) {
    if (rafId) cancelAnimationFrame(rafId);
    if (timerId) clearTimeout(timerId);
    history.push(finalMult);
    renderHist();
    ctxApi.onRoundComplete();
  }

  takeBtn.addEventListener('click', cashOut);
  drawFrame(80, 220, false);

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      betUsed = ctxApi.getBet();
      ctxApi.setBusy(true);
      takeBtn.disabled = true;
      trail.length = 0;
      mult = 1.0; elapsedSec = 0; phase = 'COUNTDOWN';

      const r = Math.min(0.992, randFloat());
      crashAt = Math.max(1.01, 0.95 / (1 - r));
      drawFrame(80, 220, false);

      const waitMs = ctxApi.isTurbo() ? 1500 : 5000;
      timerId = setTimeout(() => {
        if (!alive) return;
        phase = 'FLYING'; takeBtn.disabled = false;
        const t0 = performance.now();
        const autoTarget = parseFloat(autoInput.value);

        const step = (now) => {
          if (!alive || phase !== 'FLYING') return;
          elapsedSec = (now - t0) / 1000;
          mult = Math.exp(0.12 * elapsedSec);

          if (!Number.isNaN(autoTarget) && autoTarget > 1.0 && mult >= autoTarget) {
            cashOut(); return;
          }

          if (mult >= crashAt) {
            mult = crashAt; phase = 'CRASHED'; takeBtn.disabled = true;
            ctxApi.awardWin(0, 0);
            let ex = 220, ey = 140;
            const flyOut = () => {
              if (!alive) return;
              ex += 18; ey -= 12; drawFrame(ex, ey, true);
              if (ex < 460 && ey > -120) requestAnimationFrame(flyOut);
              else finishRound(crashAt);
            };
            requestAnimationFrame(flyOut);
            return;
          }

          const px = Math.min(280, 80 + elapsedSec * 52);
          const py = Math.max(75, 220 - elapsedSec * 36);
          trail.push({ x: px, y: py });
          if (trail.length > 28) trail.shift();
          drawFrame(px, py, false);
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      }, waitMs);
    },
    onExit() {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
    }
  };
}