import { randFloat, bnNum } from './random.js';
import { createHiDPICanvas } from './draw.js';
import { runtime } from './runtime.js';

const FISH_TYPES = [
  { name: 'রুই', mult: 1.4, size: 1.0, body1: '#94A3B8', body2: '#475569', speed: 1.1 },
  { name: 'কাতলা', mult: 2.2, size: 1.25, body1: '#60A5FA', body2: '#1D4ED8', speed: 0.9 },
  { name: 'চিংড়ি/বড় মাছ', mult: 3.5, size: 1.45, body1: '#FBBF24', body2: '#B45309', speed: 0.75 },
  { name: 'গোল্ডেন মার্লিন', mult: 6.0, size: 1.75, body1: '#FDE047', body2: '#D97706', speed: 0.6 }
];

export function mountGame(stage, ctxApi) {
  let alive = true, rafId = null, busy = false;
  stage.style.background = 'linear-gradient(180deg, #082F49 0%, #062136 55%, #03111E 100%)';

  const infoBar = document.createElement('div');
  infoBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;width:100%;padding:6px 10px;background:rgba(2,13,23,0.75);border-bottom:1px solid rgba(56,189,248,0.3);font-size:11px;font-weight:800;color:#BAE6FD;';
  infoBar.innerHTML = '<span>বর্শি নিক্ষেপ করে বড় মাছ ধরুন</span><span style="color:#FDE047;">গুণক: 1.4x - 6.0x</span>';
  stage.appendChild(infoBar);

  const canvas = createHiDPICanvas(374, 346);
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const fishes = Array.from({ length: 6 }, (_, i) => {
    const t = FISH_TYPES[i % FISH_TYPES.length];
    return {
      ...t,
      x: 40 + i * 52,
      y: 125 + (i % 3) * 62,
      dir: i % 2 === 0 ? 1 : -1,
      caught: false
    };
  });

  let hookState = 'IDLE'; // IDLE | CASTING | REELING
  let hookX = 187, hookY = 72, targetFish = null;

  function drawRealisticFish(f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.dir < 0) ctx.scale(-1, 1);
    const s = f.size;
    const wag = Math.sin(t * 0.008 + f.x * 0.03) * 5;

    ctx.fillStyle = f.body2;
    ctx.beginPath();
    ctx.moveTo(-18 * s, 0);
    ctx.lineTo(-32 * s, -12 * s + wag);
    ctx.lineTo(-28 * s, 0);
    ctx.lineTo(-32 * s, 12 * s + wag);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-4 * s, -9 * s);
    ctx.lineTo(6 * s, -17 * s);
    ctx.lineTo(12 * s, -8 * s);
    ctx.closePath();
    ctx.fill();

    const g = ctx.createLinearGradient(0, -11 * s, 0, 11 * s);
    g.addColorStop(0, f.body1);
    g.addColorStop(1, f.body2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21 * s, 10.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(4 * s, 0, 7 * s, -0.8, 0.8);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(13 * s, -2.5 * s, 2.3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(13.7 * s, -3.2 * s, 0.9 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = '#E0F2FE';
    ctx.font = '800 10px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${f.name} ${bnNum(f.mult)}x`, f.x, f.y + 18 * s);
  }

  function render(now = 0) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 374, 346);

    const water = ctx.createLinearGradient(0, 56, 0, 346);
    water.addColorStop(0, '#0284C7');
    water.addColorStop(0.45, '#075985');
    water.addColorStop(1, '#042F4A');
    ctx.fillStyle = water;
    ctx.fillRect(0, 56, 374, 290);

    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(0, 54, 374, 4);

    for (const f of fishes) {
      if (!f.caught) drawRealisticFish(f, now);
    }

    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(187, 0);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(hookX - 3, hookY + 3, 4.5, 0, Math.PI * 1.15);
    ctx.stroke();

    if (targetFish) {
      targetFish.x = hookX;
      targetFish.y = hookY + 12;
      drawRealisticFish(targetFish, now);
    }
  }

  function loop(now) {
    if (!alive) return;
    for (const f of fishes) {
      if (f.caught) continue;
      f.x += f.dir * f.speed;
      if (f.x < 34) { f.x = 34; f.dir = 1; }
      if (f.x > 340) { f.x = 340; f.dir = -1; }
    }

    if (hookState === 'CASTING') {
      hookY += 6.5;
      for (const f of fishes) {
        if (!f.caught && Math.hypot(f.x - hookX, f.y - hookY) < 26 * f.size) {
          targetFish = f;
          f.caught = true;
          hookState = 'REELING';
          runtime.playSfx('hit');
          break;
        }
      }
      if (hookY >= 312) hookState = 'REELING';
    } else if (hookState === 'REELING') {
      hookY -= 6;
      if (hookY <= 66) {
        hookY = 66;
        hookState = 'IDLE';
        const bet = ctxApi.getBet();
        if (targetFish) {
          const win = Math.round(bet * targetFish.mult);
          ctxApi.awardWin(win, targetFish.mult);
          setTimeout(() => {
            if (!alive) return;
            targetFish.caught = false;
            targetFish.y = 140 + Math.random() * 140;
            targetFish = null;
          }, 600);
        } else {
          ctxApi.awardWin(0, 0);
        }
        busy = false;
        ctxApi.onRoundComplete();
      }
    }

    render(now);
    rafId = requestAnimationFrame(loop);
  }

  const launchHook = () => {
    if (!alive || busy || ctxApi.isBusy()) return;
    if (!ctxApi.trySpendBet()) return;
    busy = true;
    ctxApi.setBusy(true);
    hookX = 65 + randFloat() * 244;
    hookY = 68;
    targetFish = null;
    hookState = 'CASTING';
    runtime.playSfx('spin');
  };

  canvas.addEventListener('click', launchHook);
  rafId = requestAnimationFrame(loop);

  return {
    startRound: launchHook,
    onExit() { alive = false; if (rafId) cancelAnimationFrame(rafId); }
  };
}