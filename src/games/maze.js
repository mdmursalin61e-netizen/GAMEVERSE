import { randFloat, bnNum, bnFixed } from './random.js';
import { runtime } from './runtime.js';

const MODE = 'flight';
const LABEL = 'স্পিড রকেট • ম্যানুয়াল ধরুন';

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
  let mult = 1.00;
  let crashMult = 2.40;
  let progress = 0.08;
  let flying = false;
  let cashedOut = false;
  let crashed = false;
  let activeBet = 20;
  let tierIdx = 0;
  let wheelAngle = 0;
  let pulse = 0;
  let status = LABEL + ' • ফ্রি ডেমো';

  const TILES = [
    { kind: 'scatter' },
    { kind: 'face', rank: 'K', suit: '♠', crown: '#f59e0b', coat: '#1e40af', gold: false },
    { kind: 'pip', suit: '♦', red: true, gold: false },
    { kind: 'pip', suit: '♦', red: true, gold: false },
    { kind: 'face', rank: 'K', suit: '♦', crown: '#f59e0b', coat: '#1e3a8a', gold: false },
    { kind: 'pip', suit: '♠', red: false, gold: false },
    { kind: 'ace', suit: '♠', gold: true },
    { kind: 'scatter' },
    { kind: 'pip', suit: '♥', red: true, gold: false },
    { kind: 'scatter' },
    { kind: 'pip', suit: '♥', red: true, gold: false },
    { kind: 'face', rank: 'Q', suit: '♦', crown: '#eab308', coat: '#991b1b', gold: true },
    { kind: 'ace', suit: '♠', gold: false },
    { kind: 'ace', suit: '♠', gold: false },
    { kind: 'pip', suit: '♠', red: false, gold: false },
    { kind: 'pip', suit: '♦', red: true, gold: false },
    { kind: 'face', rank: 'J', suit: '♣', crown: '#2563eb', coat: '#1d4ed8', gold: true },
    { kind: 'pip', suit: '♠', red: false, gold: false },
    { kind: 'face', rank: 'J', suit: '♥', crown: '#1d4ed8', coat: '#1e40af', gold: false },
    { kind: 'pip', suit: '♥', red: true, gold: false }
  ];
  let grid = TILES.slice();
  let reelCells = ['◆', '◈', '❖', '★', '7', '◆', '◈', '❖', '★'];

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 360));
    const h = Math.max(310, Math.round(rect.height || 420));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function randFixed(min, max) {
    return Number((min + randFloat() * (max - min)).toFixed(2));
  }

  function finishFlight(won, lockedMult) {
    if (!flying) return;
    flying = false;
    clearTimeout(timerId);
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
    if (MODE !== 'flight' || !flying || cashedOut || crashed) return;
    cashedOut = true;
    finishFlight(true, Number(mult.toFixed(2)));
  }

  function drawCardsCabinet(w, h) {
    const wood = ctx.createLinearGradient(0, 0, 0, h);
    wood.addColorStop(0, '#3b1506');
    wood.addColorStop(0.5, '#6d280e');
    wood.addColorStop(1, '#290d03');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('SuperAce', w / 2, 7);

    const tiers = ['x1', 'x2', 'x3', 'x5'];
    const barW = Math.min(248, w - 32);
    const bx = (w - barW) / 2;
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, 28, barW, 22, 11);
    ctx.fill();
    ctx.stroke();

    tiers.forEach((lbl, idx) => {
      const tx = bx + ((idx + 0.5) * barW) / tiers.length;
      if (idx === tierIdx) {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.roundRect(tx - 21, 31, 42, 16, 8);
        ctx.fill();
      }
      ctx.fillStyle = idx === tierIdx ? '#ffffff' : '#fde68a';
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, tx, 39);
    });

    const boardX = 10;
    const boardY = 58;
    const boardW = w - 20;
    const boardH = h - boardY - 24;

    const bg = ctx.createLinearGradient(0, boardY, 0, boardY + boardH);
    bg.addColorStop(0, '#0f5c6e');
    bg.addColorStop(1, '#083344');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boardX, boardY, boardW, boardH, 10);
    ctx.fill();
    ctx.stroke();

    const rows = 4, cols = 5, gap = 5, pad = 7;
    const cw = (boardW - pad * 2 - gap * (cols - 1)) / cols;
    const ch = (boardH - pad * 2 - gap * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tile = grid[r * cols + c];
        const x = boardX + pad + c * (cw + gap);
        const y = boardY + pad + r * (ch + gap);
        ctx.fillStyle = tile.gold ? '#fef9c3' : '#f1f5f9';
        ctx.strokeStyle = tile.gold ? '#f59e0b' : '#cbd5e1';
        ctx.lineWidth = tile.gold ? 2 : 1.2;
        ctx.beginPath();
        ctx.roundRect(x, y, cw, ch, 5);
        ctx.fill();
        ctx.stroke();

        const cx = x + cw / 2, cy = y + ch / 2;
        if (tile.kind === 'scatter') {
          const rad = Math.min(cw, ch) * 0.34;
          const cg = ctx.createRadialGradient(cx - 2, cy - 2, 2, cx, cy, rad);
          cg.addColorStop(0, '#fef08a');
          cg.addColorStop(0.6, '#f59e0b');
          cg.addColorStop(1, '#92400e');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy - 1, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.font = `900 ${Math.round(rad * 0.9)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('$', cx, cy - 1);
        } else if (tile.kind === 'face') {
          ctx.fillStyle = '#0f172a';
          ctx.font = `900 ${Math.max(10, Math.round(cw * 0.22))}px sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.fillText(tile.rank, x + 5, y + 4);
          ctx.fillStyle = tile.crown || '#f59e0b';
          ctx.beginPath();
          ctx.arc(cx, cy + 2, Math.min(cw, ch) * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else if (tile.kind === 'ace') {
          ctx.fillStyle = '#111827';
          ctx.font = `900 ${Math.min(cw, ch) * 0.52}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('♠', cx, cy);
          ctx.fillStyle = '#fef08a';
          ctx.font = '800 8px sans-serif';
          ctx.fillText('ACE', cx, cy + 1);
        } else {
          ctx.fillStyle = tile.red ? '#dc2626' : '#111827';
          ctx.font = `900 ${Math.min(cw, ch) * 0.42}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tile.suit, cx, cy);
        }
      }
    }
  }

  function drawFlightScene(w, h) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    bg.addColorStop(0, '#14532d');
    bg.addColorStop(0.55, '#052e16');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const originX = 32, originY = h - 38, topY = 44, rightX = w - 24;
    ctx.fillStyle = '#38bdf8';
    for (let y = originY - 24; y > topY; y -= 26) {
      ctx.beginPath(); ctx.arc(originX - 10, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    for (let x = originX + 24; x < rightX; x += 32) {
      ctx.beginPath(); ctx.arc(x, originY + 10, 2.2, 0, Math.PI * 2); ctx.fill();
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

    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.38);
    if (flying && !crashed) {
      const flicker = 12 + Math.sin(pulse * 8) * 6;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-20, -4); ctx.lineTo(-20 - flicker, 0); ctx.lineTo(-20, 4); ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = crashed ? '#94a3b8' : '#e11d48';
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-10, -16); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.fillStyle = crashed ? '#fca5a5' : '#ffffff';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bnFixed(mult, 2) + 'x', w * 0.5, h * 0.44);
  }

  function drawReelsWheelFishing(w, h) {
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.48, r = Math.min(w, h) * 0.27;

    if (MODE === 'wheel') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(wheelAngle);
      for (let i = 0; i < 8; i++) {
        const a0 = (i * Math.PI * 2) / 8, a1 = ((i + 1) * Math.PI * 2) / 8;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? '#047857' : '#0f766e';
        ctx.fill(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2); ctx.fillStyle = '#facc15'; ctx.fill();
      ctx.restore();
    } else if (MODE === 'fishing') {
      const wg = ctx.createLinearGradient(0, 30, 0, h - 24);
      wg.addColorStop(0, '#0284c7'); wg.addColorStop(1, '#082f49');
      ctx.fillStyle = wg;
      ctx.fillRect(14, 30, w - 28, h - 54);
      const fx = cx + Math.sin(pulse * 1.4) * (w * 0.22);
      const fy = cy + Math.cos(pulse * 1.1) * 14;
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(fx, fy, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const cols = 4, rows = 3, gap = 6, padX = 14, topY = 34;
      const cw = (w - padX * 2 - gap * (cols - 1)) / cols;
      const ch = (h - topY - 30 - gap * (rows - 1)) / rows;
      const mLabels = ['5x', '10x', '15x'];
      for (let rIdx = 0; rIdx < rows; rIdx++) {
        for (let cIdx = 0; cIdx < cols; cIdx++) {
          const x = padX + cIdx * (cw + gap), y = topY + rIdx * (ch + gap);
          ctx.fillStyle = cIdx === 3 ? '#450a0a' : '#0f172a';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.font = '800 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cIdx === 3 ? mLabels[rIdx] : reelCells[(rIdx * 3 + cIdx) % reelCells.length], x + cw / 2, y + ch / 2);
        }
      }
    }
  }

  function renderFrame() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 420;
    ctx.clearRect(0, 0, w, h);

    if (MODE === 'cards') drawCardsCabinet(w, h);
    else if (MODE === 'flight') drawFlightScene(w, h);
    else drawReelsWheelFishing(w, h);

    ctx.fillStyle = cashedOut ? '#4ade80' : (crashed ? '#f87171' : '#fef08a');
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(status, w / 2, 7);

    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.font = '600 10px sans-serif';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`ফ্রি খেলা, আসল টাকা নেই • ${bnFixed(mult, 2)}x`, w / 2, h - 5);
  }

  const loop = () => {
    pulse += 0.06;
    wheelAngle += ctxApi.isBusy() ? 0.24 : 0.012;
    if (MODE === 'flight' && flying) {
      progress = Math.min(0.94, progress + (ctxApi.isTurbo() ? 0.018 : 0.0085));
      mult = Number((1 + Math.pow(progress * 2.1, 1.45)).toFixed(2));
      ctxApi.setCashoutMode(true, `ধরুন (${bnFixed(mult, 2)}x)`);
      status = `উড়ছে... বর্তমান জয়: ${bnNum(Math.round(activeBet * mult))} • ধরুন!`;
      if (mult >= crashMult) finishFlight(false, 0);
    }
    renderFrame();
    rafId = requestAnimationFrame(loop);
  };
  loop();

  function startRound() {
    if (ctxApi.isBusy() || flying) return;
    if (!ctxApi.trySpendBet()) return;
    activeBet = ctxApi.getBet();
    ctxApi.setBusy(true);

    const cycleStep = runtime.nextCycleIndex();
    let targetMult = 0;
    if (cycleStep === 10) {
      targetMult = randFixed(12.0, 32.0);
      tierIdx = 3;
    } else if (cycleStep === 5 || cycleStep === 8) {
      targetMult = randFixed(3.5, 8.0);
      tierIdx = 2;
    } else {
      const p = randFloat();
      if (p < 0.34) { targetMult = 0; tierIdx = 0; }
      else if (p < 0.78) { targetMult = randFixed(1.15, 2.2); tierIdx = 1; }
      else { targetMult = randFixed(2.3, 3.4); tierIdx = 2; }
    }

    if (MODE === 'flight') {
      flying = true;
      cashedOut = false;
      crashed = false;
      progress = 0.08;
      mult = 1.00;
      crashMult = targetMult > 0 ? Math.max(1.35, Math.min(18.0, targetMult)) : randFixed(1.15, 1.55);
      timerId = setTimeout(() => { if (flying && !cashedOut) finishFlight(false, 0); }, ctxApi.isTurbo() ? 2200 : 4600);
      return;
    }

    status = 'রাউন্ড চলছে...';
    grid = Array.from({ length: 20 }, () => TILES[Math.floor(randFloat() * TILES.length)]);
    const pool = ['◆', '◈', '❖', '★', '7'];
    reelCells = Array.from({ length: 9 }, () => pool[Math.floor(randFloat() * pool.length)]);

    timerId = setTimeout(() => {
      mult = targetMult;
      const winAmt = Math.round(activeBet * targetMult);
      status = winAmt > 0 ? `জয়: ${bnNum(winAmt)} ডেমো পয়েন্ট` : 'পরের রাউন্ড চেষ্টা করুন';
      ctxApi.awardWin(winAmt, targetMult);
      ctxApi.onRoundComplete();
    }, ctxApi.isTurbo() ? 200 : 500);
  }

  function onExit() {
    clearTimeout(timerId);
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  }

  return MODE === 'flight' ? { startRound, cashOut, onExit } : { startRound, onExit };
}