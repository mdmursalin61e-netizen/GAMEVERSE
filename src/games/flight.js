import { randFloat, bnFixed } from './random.js';
import { createHiDPICanvas } from './draw.js';
import { runtime } from './runtime.js';

export function mountGame(stage, ctxApi) {
  let alive = true, rafId = null, timerId = null, propPhase = 0;
  let phase = 'IDLE', mult = 1.0, crashAt = 1.0, elapsedSec = 0, betUsed = 0;
  const history = [1.08, 3.92, 2.68, 1.93, 10.29, 2.82, 6.42];
  stage.style.background = 'linear-gradient(180deg, #070B12 0%, #0E1624 100%)';

  const histBar = document.createElement('div');
  histBar.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;justify-content:center;padding:6px 8px;min-height:30px;width:100%;';
  stage.appendChild(histBar);

  const canvas = createHiDPICanvas(370, 292);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:center;padding:6px;width:100%;';
  const takeBtn = document.createElement('button');
  takeBtn.textContent = 'তুলে নিন';
  takeBtn.disabled = true;
  takeBtn.style.cssText = 'padding:8px 16px;border-radius:10px;border:1.5px solid #86EFAC;background:linear-gradient(180deg,#22C55E,#15803D);color:#FFFFFF;font-weight:900;cursor:pointer;';
  const autoInput = document.createElement('input');
  autoInput.type = 'number'; autoInput.step = '0.1'; autoInput.min = '1.1'; autoInput.placeholder = 'অটো × (যেমন ১.৮)';
  autoInput.style.cssText = 'width:136px;padding:7px 8px;border-radius:10px;border:1px solid #334155;background:#0F172A;color:#F8FAFC;font-weight:700;';
  actionRow.append(takeBtn, autoInput);
  stage.appendChild(actionRow);

  function renderHist() {
    histBar.innerHTML = history.slice(-8).map(v => {
      const hot = v >= 10, mid = v >= 2;
      const bg = hot ? 'rgba(225,29,72,0.18)' : mid ? 'rgba(168,85,247,0.18)' : 'rgba(56,189,248,0.14)';
      const col = hot ? '#FB7185' : mid ? '#C084FC' : '#38BDF8';
      return `<span style="padding:3px 8px;border-radius:999px;font-size:11px;font-weight:800;background:${bg};color:${col};border:1px solid rgba(255,255,255,0.08);">${bnFixed(v, 2)}x</span>`;
    }).join('');
  }

  function drawRealisticAircraft(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = '#9F1239';
    ctx.beginPath();
    ctx.moveTo(-22, -4);
    ctx.lineTo(-34, -18);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#BE123C';
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.lineTo(-24, 12);
    ctx.lineTo(6, 2);
    ctx.closePath();
    ctx.fill();

    const bodyGrad = ctx.createLinearGradient(0, -8, 0, 8);
    bodyGrad.addColorStop(0, '#FDA4AF');
    bodyGrad.addColorStop(0.45, '#E11D48');
    bodyGrad.addColorStop(1, '#881337');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-30, -5);
    ctx.quadraticCurveTo(8, -9, 32, -2);
    ctx.lineTo(32, 3);
    ctx.quadraticCurveTo(6, 8, -30, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(6, -3, 7, 3.2, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(12, -11);
    ctx.lineTo(18, 1);
    ctx.closePath();
    ctx.fill();

    const bladeH = 12 * Math.abs(Math.cos(propPhase));
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(32, -Math.max(2, bladeH), 2.5, Math.max(4, bladeH * 2));

    ctx.restore();
  }

  function drawFrame(planeX, planeY, escaped = false) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 370, 292);

    const w = 370, h = 292, padL = 22, padB = 26, padT = 14, padR = 14;
    const plotW = w - padL - padR, plotH = h - padT - padB;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padL, padT, plotW, plotH, 12);
    ctx.clip();

    const rad = ctx.createRadialGradient(w * 0.52, h * 0.48, 8, w * 0.52, h * 0.48, 220);
    rad.addColorStop(0, '#064E3B');
    rad.addColorStop(0.55, '#042F24');
    rad.addColorStop(1, '#05080F');
    ctx.fillStyle = rad;
    ctx.fillRect(padL, padT, plotW, plotH);
    ctx.restore();

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = '#38BDF8';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(padL - 9, padT + 14 + i * 34, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#E2E8F0';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(padL + 22 + i * 36, padT + plotH + 10, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const baseX = padL + 8, baseY = padT + plotH - 6;
    const tipX = Math.max(baseX + 10, Math.min(padL + plotW - 10, planeX));
    const tipY = Math.max(padT + 16, Math.min(baseY - 6, planeY));

    if (phase === 'FLYING' || phase === 'CRASHED' || phase === 'CASHED' || escaped) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(baseX + (tipX - baseX) * 0.62, baseY, tipX, tipY);
      ctx.lineTo(tipX, baseY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(225, 29, 72, 0.36)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(baseX + (tipX - baseX) * 0.62, baseY, tipX, tipY);
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    drawRealisticAircraft(tipX, tipY, escaped ? -0.45 : -0.22);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 10;
    if (phase === 'COUNTDOWN') {
      ctx.font = '900 22px "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText('উড্ডয়ন শুরু হচ্ছে...', w * 0.52, h * 0.46);
    } else if (phase === 'CRASHED') {
      ctx.font = '900 30px "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#FB7185';
      ctx.fillText(`ক্র্যাশ ${bnFixed(crashAt, 2)}x`, w * 0.52, h * 0.46);
    } else {
      ctx.font = '900 48px "Hind Siliguri", system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`${bnFixed(mult, 2)}x`, w * 0.52, h * 0.48);
    }
    ctx.restore();
  }

  function cashOut() {
    if (phase !== 'FLYING' || mult <= 1.005) return;
    phase = 'CASHED';
    takeBtn.disabled = true;
    runtime.playSfx('hit');
    const win = Math.round(betUsed * Math.min(mult, 8));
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
  renderHist();
  drawFrame(34, 250, false);

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      betUsed = ctxApi.getBet();
      ctxApi.setBusy(true);
      takeBtn.disabled = true;
      mult = 1.0;
      elapsedSec = 0;
      phase = 'COUNTDOWN';
      runtime.playSfx('spin');

      const r = Math.min(0.985, randFloat());
      crashAt = Math.max(1.05, Math.min(14, 0.92 / (1 - r * 0.88)));
      drawFrame(34, 250, false);

      timerId = setTimeout(() => {
        if (!alive) return;
        phase = 'FLYING';
        takeBtn.disabled = false;
        runtime.playSfx('launch');
        const t0 = performance.now(), autoTarget = parseFloat(autoInput.value);
        let lastBeepSec = 0;

        const step = (now) => {
          if (!alive || phase !== 'FLYING') return;
          elapsedSec = (now - t0) / 1000;
          propPhase += 0.55;
          mult = Math.exp(0.14 * elapsedSec);
          if (Math.floor(elapsedSec * 4) > lastBeepSec) {
            lastBeepSec = Math.floor(elapsedSec * 4);
            runtime.beep(520 + Math.min(550, elapsedSec * 80), 0.02, 'sine', 0.03);
          }
          if (!Number.isNaN(autoTarget) && autoTarget > 1.0 && mult >= autoTarget) { cashOut(); return; }
          if (mult >= crashAt) {
            mult = crashAt;
            phase = 'CRASHED';
            takeBtn.disabled = true;
            runtime.playSfx('crash');
            ctxApi.awardWin(0, 0);
            let ex = Math.min(295, 34 + elapsedSec * 56), ey = Math.max(62, 250 - elapsedSec * 38);
            const flyOut = () => {
              if (!alive) return;
              ex += 18; ey -= 12; propPhase += 0.6;
              drawFrame(ex, ey, true);
              if (ex < 440 && ey > -100) requestAnimationFrame(flyOut);
              else finishRound(crashAt);
            };
            requestAnimationFrame(flyOut);
            return;
          }
          drawFrame(Math.min(295, 34 + elapsedSec * 56), Math.max(62, 250 - elapsedSec * 38), false);
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      }, ctxApi.isTurbo() ? 900 : 2200);
    },
    onExit() { alive = false; if (rafId) cancelAnimationFrame(rafId); if (timerId) clearTimeout(timerId); }
  };
}