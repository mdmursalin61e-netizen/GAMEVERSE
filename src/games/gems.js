import { randFloat, bnNum, bnFixed } from './random.js';
import { runtime } from './runtime.js';

const KIND = 'gems';
const TITLE = 'রত্ন ভাণ্ডার • 5x 10x 15x';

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
  let activeTier = 0; // 0: x1, 1: x2, 2: x3, 3: x5
  let status = TITLE + ' • ফ্রি ডেমো';
  let planeProgress = 0.28;
  let wheelAngle = 0;
  let tick = 0;

  let board = [
    ['SCATTER', 'K♠', '♦', '♥', 'K♦'],
    ['♠', 'A♠', 'SCATTER', '♥', 'SCATTER'],
    ['♥', 'Q♦', 'A♠', 'A♣', '♠'],
    ['♦', 'J♥', '♠', 'J♣', '♥']
  ];

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 360));
    const h = Math.max(260, Math.round(rect.height || 340));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function drawCardsCabinet(w, h) {
    // ডার্ক ব্রাউন কাঠের বর্ডার ও সোনালী ফ্রেম
    const wood = ctx.createLinearGradient(0, 0, 0, h);
    wood.addColorStop(0, '#3b1608');
    wood.addColorStop(0.5, '#6b270e');
    wood.addColorStop(1, '#2b0f05');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, w, h);

    // ওপরের x1 x2 x3 x5 গুণক বার
    const tiers = ['x1', 'x2', 'x3', 'x5'];
    const barW = Math.min(250, w - 40);
    const bx = (w - barW) / 2;
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, 28, barW, 24, 12);
    ctx.fill();
    ctx.stroke();

    tiers.forEach((lbl, idx) => {
      const x = bx + ((idx + 0.5) * barW) / tiers.length;
      if (idx === activeTier) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(x - 22, 31, 44, 18, 9);
        ctx.fill();
      }
      ctx.fillStyle = idx === activeTier ? '#fffbeb' : '#fde68a';
      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, x, 40);
    });

    // ৪x৫ কার্ড গ্রিড (SuperAce স্টাইল)
    const rows = 4;
    const cols = 5;
    const padX = 12;
    const topY = 60;
    const bottomPad = 24;
    const gapX = 5;
    const gapY = 5;
    const cw = (w - padX * 2 - gapX * (cols - 1)) / cols;
    const ch = (h - topY - bottomPad - gapY * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = board[r][c];
        const x = padX + c * (cw + gapX);
        const y = topY + r * (ch + gapY);

        if (cell === 'SCATTER') {
          const rad = Math.min(cw, ch) * 0.44;
          const cx = x + cw / 2;
          const cy = y + ch / 2;
          const cg = ctx.createRadialGradient(cx, cy - 3, 2, cx, cy, rad);
          cg.addColorStop(0, '#fef08a');
          cg.addColorStop(0.6, '#f59e0b');
          cg.addColorStop(1, '#b45309');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#7c2d12';
          ctx.font = '900 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('$', cx, cy - 1);

          ctx.fillStyle = '#fef08a';
          ctx.font = '800 8px sans-serif';
          ctx.fillText('SCATTER', cx, cy + rad - 2);
        } else {
          const isGoldCard = cell.startsWith('Q') || cell.startsWith('J');
          ctx.fillStyle = isGoldCard ? '#fef9c3' : '#f1f5f9';
          ctx.strokeStyle = isGoldCard ? '#eab308' : '#cbd5e1';
          ctx.lineWidth = isGoldCard ? 2 : 1.2;
          ctx.beginPath();
          ctx.roundRect(x, y, cw, ch, 5);
          ctx.fill();
          ctx.stroke();

          const isRed = cell.includes('♥') || cell.includes('♦');
          ctx.fillStyle = isRed ? '#dc2626' : '#0f172a';
          ctx.font = '800 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cell, x + cw / 2, y + ch / 2);
        }
      }
    }
  }

  function drawFlightScene(w, h) {
    // Aviator ডার্ক গ্রিন রেডিয়াল ব্যাকগ্রাউন্ড ও অক্ষের ডট গ্রিড
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 8, w * 0.5, h * 0.45, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#166534');
    bg.addColorStop(0.55, '#052e16');
    bg.addColorStop(1, '#030712');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const leftAxis = 24;
    const bottomAxis = h - 30;

    ctx.fillStyle = '#38bdf8';
    for (let y = 45; y < bottomAxis - 10; y += 28) {
      ctx.beginPath();
      ctx.arc(leftAxis - 8, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    for (let x = leftAxis + 20; x < w - 16; x += 32) {
      ctx.beginPath();
      ctx.arc(x, bottomAxis + 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const endX = leftAxis + 12 + (w - leftAxis - 56) * Math.min(1, planeProgress);
    const endY = bottomAxis - (bottomAxis - 62) * Math.min(1, planeProgress);

    // রেড এরিয়া ও কার্ভ
    ctx.fillStyle = 'rgba(225, 29, 72, 0.36)';
    ctx.beginPath();
    ctx.moveTo(leftAxis + 12, bottomAxis);
    ctx.quadraticCurveTo((leftAxis + 12 + endX) * 0.5, bottomAxis, endX, endY);
    ctx.lineTo(endX, bottomAxis);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(leftAxis + 12, bottomAxis);
    ctx.quadraticCurveTo((leftAxis + 12 + endX) * 0.5, bottomAxis, endX, endY);
    ctx.stroke();

    // লাল এয়ারক্রাফট
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.36);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(-13, -15);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // বড় সাদা গুণক টেক্সট
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bnFixed(mult, 2) + 'x', w * 0.52, h * 0.44);
  }

  function drawSpecialScene(w, h) {
    ctx.fillStyle = KIND === 'money' ? '#7f1d1d' : '#064e3b';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h * 0.48;
    const r = Math.min(w, h) * 0.27;

    if (KIND === 'wheel') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(wheelAngle);
      for (let i = 0; i < 8; i++) {
        const a0 = (i * Math.PI * 2) / 8;
        const a1 = ((i + 1) * Math.PI * 2) / 8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, a0, a1);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? '#047857' : '#0f766e';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.restore();
    } else if (KIND === 'fishing') {
      const wg = ctx.createLinearGradient(0, 30, 0, h - 24);
      wg.addColorStop(0, '#0284c7');
      wg.addColorStop(1, '#082f49');
      ctx.fillStyle = wg;
      ctx.fillRect(14, 30, w - 28, h - 54);
      const fx = cx + Math.sin(tick * 0.05) * (w * 0.22);
      const fy = cy + Math.cos(tick * 0.04) * 14;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 3x4 গোল্ডেন রিল + গুণক প্যানেল
      const cols = 4;
      const rows = 3;
      const gap = 6;
      const padX = 16;
      const topY = 36;
      const cw = (w - padX * 2 - gap * (cols - 1)) / cols;
      const ch = (h - topY - 30 - gap * (rows - 1)) / rows;
      const mLabels = ['5x', '10x', '15x'];
      for (let rIdx = 0; rIdx < rows; rIdx++) {
        for (let cIdx = 0; cIdx < cols; cIdx++) {
          const x = padX + cIdx * (cw + gap);
          const y = topY + rIdx * (ch + gap);
          ctx.fillStyle = cIdx === 3 ? '#450a0a' : '#0f172a';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(x, y, cw, ch, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fef08a';
          ctx.font = '800 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const txt = cIdx === 3 ? mLabels[rIdx] : (rIdx === 1 && cIdx === 0 ? 'WILD' : '◆');
          ctx.fillText(txt, x + cw / 2, y + ch / 2);
        }
      }
    }

    ctx.fillStyle = '#fef08a';
    ctx.font = '800 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(bnFixed(mult, 2) + 'x', cx, h * 0.86);
  }

  function renderFrame() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 340;
    ctx.clearRect(0, 0, w, h);

    if (KIND === 'cards') drawCardsCabinet(w, h);
    else if (KIND === 'flight') drawFlightScene(w, h);
    else drawSpecialScene(w, h);

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(status, w / 2, 8);

    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.font = '600 11px sans-serif';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ফ্রি খেলা, আসল টাকা নেই • ' + bnFixed(mult, 2) + 'x', w / 2, h - 5);
  }

  const loop = () => {
    tick += 1;
    wheelAngle += ctxApi.isBusy() ? 0.24 : 0.012;
    if (ctxApi.isBusy() && KIND === 'flight') {
      planeProgress = Math.min(0.95, planeProgress + 0.02);
    }
    renderFrame();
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
    status = 'রাউন্ড চলছে...';
    if (KIND === 'flight') planeProgress = 0.2;

    const pool = ['SCATTER', 'K♠', 'A♦', 'Q♣', 'J♥', '10♠', '♥', '♦', '♠', '♣'];
    board = Array.from({ length: 4 }, () =>
      Array.from({ length: 5 }, () => pool[Math.floor(randFloat() * pool.length)])
    );

    const bet = ctxApi.getBet();
    const wait = ctxApi.isTurbo() ? 200 : 520;
    const cycleStep = runtime.nextCycleIndex();

    timerId = setTimeout(() => {
      let chosenMult = 0;
      // ১০-রাউন্ড ছন্দ: প্রতি ১০ রাউন্ডে ১টি বড় পেআউট (cycleStep === 10 বা ৮), বাকিগুলো মিশ্র ছোট/মাঝারি/মিস
      if (cycleStep === 10) {
        chosenMult = randFixed(15.0, 42.0);
        activeTier = 3;
      } else if (cycleStep === 5 || cycleStep === 8) {
        chosenMult = randFixed(4.0, 9.5);
        activeTier = 2;
      } else {
        const p = randFloat();
        if (p < 0.34) {
          chosenMult = 0;
          activeTier = 0;
        } else if (p < 0.78) {
          chosenMult = randFixed(1.15, 2.2);
          activeTier = 1;
        } else {
          chosenMult = randFixed(2.4, 3.8);
          activeTier = 2;
        }
      }

      mult = chosenMult;
      if (KIND === 'flight') planeProgress = chosenMult > 0 ? 0.88 : 0.42;
      const winAmt = Math.round(bet * chosenMult);
      status = winAmt > 0 ? ('জয়: ' + bnNum(winAmt) + ' ডেমো পয়েন্ট') : 'পরের রাউন্ড চেষ্টা করুন';
      ctxApi.awardWin(winAmt, chosenMult);
      ctxApi.onRoundComplete();
    }, wait);
  }

  function onExit() {
    clearTimeout(timerId);
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  }

  return { startRound, onExit };
}