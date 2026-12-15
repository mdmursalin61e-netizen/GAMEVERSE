import { randFloat, bnFixed } from './random.js';
import { createHiDPICanvas, draw3DPlate } from './draw.js';
import { runtime } from './runtime.js';

export function mountGame(stage, ctxApi) {
  let alive = true, rafId = null, timerId = null;
  let phase = 'IDLE', mult = 1.0, crashAt = 1.0, elapsedSec = 0, betUsed = 0;
  const history = [];
  stage.style.background = 'linear-gradient(180deg, #050816 0%, #1E1B4B 100%)';

  const histBar = document.createElement('div');
  histBar.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;justify-content:center;padding:6px;min-height:28px;';
  stage.appendChild(histBar);

  const canvas = createHiDPICanvas(376, 300);
  stage.appendChild(canvas); const ctx = canvas.getContext('2d');

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;gap:8px;align-items:center;padding:6px;';
  const takeBtn = document.createElement('button');
  takeBtn.textContent = 'তুলে নিন'; takeBtn.disabled = true;
  takeBtn.style.cssText = 'padding:8px 16px;border-radius:12px;border:2px solid #FFF3B0;background:linear-gradient(180deg,#FB923C,#EA580C);color:#fff;font-weight:900;cursor:pointer;';
  const autoInput = document.createElement('input');
  autoInput.type = 'number'; autoInput.step = '0.1'; autoInput.min = '1.1'; autoInput.placeholder = 'অটো × (যেমন ২.০)';
  autoInput.style.cssText = 'width:130px;padding:7px 8px;border-radius:10px;border:1px solid #FFC940;background:#160B36;color:#FFF3B0;font-weight:700;';
  actionRow.append(takeBtn, autoInput); stage.appendChild(actionRow);

  function renderHist() {
    histBar.innerHTML = history.slice(-10).map(v =>
      `<span style="padding:2px 7px;border-radius:99px;font-size:11px;font-weight:800;background:#261459;color:${v >= 2 ? '#FFC940' : '#CBD5E1'};border:1px solid rgba(255,201,64,0.35);">${bnFixed(v, 2)}×</span>`
    ).join('');
  }

  function drawFrame(planeX, planeY, escaped = false) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 376, 300);

    ctx.fillStyle = '#FFF3B0';
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(((i * 73) % 360) + 8, ((i * 41) % 140) + 10, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(148,163,184,0.16)'; ctx.beginPath(); ctx.ellipse(90, 230, 70, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(203,213,225,0.22)'; ctx.beginPath(); ctx.ellipse(250, 190, 85, 24, 0, 0, Math.PI * 2); ctx.fill();

    ctx.save(); ctx.translate(planeX, planeY); ctx.rotate(escaped ? -0.55 : -0.18);
    if (phase === 'FLYING' || escaped) {
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(-92, 12); ctx.lineTo(-58, 10); ctx.fill();
    }
    draw3DPlate(ctx, -60, -11, 120, 22, 11, ['#FFFFFF', '#CBD5E1', '#475569'], false);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-28, -24); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
    ctx.restore();

    const col = mult < 2 ? '#FFFFFF' : mult <= 10 ? '#FFC940' : '#F472B6';
    ctx.save(); ctx.font = '900 52px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
    if (phase === 'COUNTDOWN') { ctx.font = '800 28px "Hind Siliguri", sans-serif'; ctx.fillText('উড্ডয়ন শুরু হচ্ছে...', 188, 120); }
    else if (phase === 'CRASHED') { ctx.font = '900 34px "Hind Siliguri", sans-serif'; ctx.fillStyle = '#F87171'; ctx.fillText(`ক্র্যাশ ${bnFixed(crashAt, 2)}×`, 188, 120); }
    else { ctx.fillText(`${bnFixed(mult, 2)}×`, 188, 122); }
    ctx.restore();
  }

  function cashOut() {
    if (phase !== 'FLYING' || mult <= 1.005) return;
    phase = 'CASHED'; takeBtn.disabled = true;
    runtime.playSfx('hit');
    const win = Math.round(betUsed * mult);
    ctxApi.awardWin(win, mult); finishRound(mult);
  }

  function finishRound(finalMult) {
    if (rafId) cancelAnimationFrame(rafId); if (timerId) clearTimeout(timerId);
    history.push(finalMult); renderHist(); ctxApi.onRoundComplete();
  }

  takeBtn.addEventListener('click', cashOut); drawFrame(80, 220, false);

  return {
    startRound() {
      if (!alive || ctxApi.isBusy()) return;
      if (!ctxApi.trySpendBet()) return;
      betUsed = ctxApi.getBet(); ctxApi.setBusy(true); takeBtn.disabled = true;
      mult = 1.0; elapsedSec = 0; phase = 'COUNTDOWN';
      runtime.playSfx('spin');
      const r = Math.min(0.992, randFloat()); crashAt = Math.max(1.01, 0.95 / (1 - r));
      drawFrame(80, 220, false);

      timerId = setTimeout(() => {
        if (!alive) return;
        phase = 'FLYING'; takeBtn.disabled = false;
        runtime.playSfx('launch');
        const t0 = performance.now(), autoTarget = parseFloat(autoInput.value);
        let lastBeepSec = 0;
        const step = (now) => {
          if (!alive || phase !== 'FLYING') return;
          elapsedSec = (now - t0) / 1000; mult = Math.exp(0.12 * elapsedSec);
          if (Math.floor(elapsedSec * 4) > lastBeepSec) {
            lastBeepSec = Math.floor(elapsedSec * 4);
            runtime.beep(520 + Math.min(600, elapsedSec * 90), 0.02, 'sine', 0.035);
          }
          if (!Number.isNaN(autoTarget) && autoTarget > 1.0 && mult >= autoTarget) { cashOut(); return; }
          if (mult >= crashAt) {
            mult = crashAt; phase = 'CRASHED'; takeBtn.disabled = true;
            runtime.playSfx('crash');
            ctxApi.awardWin(0, 0);
            let ex = 220, ey = 140;
            const flyOut = () => {
              if (!alive) return;
              ex += 18; ey -= 12; drawFrame(ex, ey, true);
              if (ex < 460 && ey > -120) requestAnimationFrame(flyOut); else finishRound(crashAt);
            };
            requestAnimationFrame(flyOut); return;
          }
          drawFrame(Math.min(280, 80 + elapsedSec * 52), Math.max(75, 220 - elapsedSec * 36), false);
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      }, ctxApi.isTurbo() ? 1200 : 3500);
    },
    onExit() { alive = false; if (rafId) cancelAnimationFrame(rafId); if (timerId) clearTimeout(timerId); }
  };
}