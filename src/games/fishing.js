import { randFloat, bnNum, bnFixed } from './random.js';

const STYLE = 'fishing';
const HEADER_TXT = 'গভীর সাগর • মেটালিক মাছ ও হুক';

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
  let status = HEADER_TXT;
  let t = 0;
  let planeT = 0.35;
  let wheelAngle = 0;
  let cardDeck = ['K♠', 'A♦', 'Q♣', 'J♥', '10♠', 'A♠', 'K♦', 'Q♥', 'J♣', '10♦'];
  let gemCells = ['◆', '◈', '❖', '◆', '◈', '❖', '◆', '◈', '❖'];
  let rightMults = ['5x', '10x', '15x'];

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width || 360));
    const h = Math.max(240, Math.round(rect.height || 320));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function drawCardsBoard(w, h) {
    // কাঠের বর্ডার ও গোল্ডেন গুণক ব্যানার (SuperAce স্টাইল)
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(10, 34, w - 20, h - 54);

    // x1 x2 x3 x5 বার
    const multLabels = ['x1', 'x2', 'x3', 'x5'];
    const barW = Math.min(240, w - 60);
    const bx = (w - barW) / 2;
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(bx, 38, barW, 24, 12);
    ctx.fill();

    multLabels.forEach((lbl, idx) => {
      const x = bx + ((idx + 0.5) * barW) / multLabels.length;
      ctx.fillStyle = idx === 0 ? '#fde047' : '#fef3c7';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, x, 50);
    });

    const cols = 5;
    const rows = 2;
    const padX = 18;
    const topY = 70;
    const availW = w - padX * 2;
    const availH = h - topY - 30;
    const gap = 6;
    const cw = (availW - gap * (cols - 1)) / cols;
    const ch = (availH - gap * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = padX + c * (cw + gap);
        const y = topY + r * (ch + gap);
        const token = cardDeck[idx % cardDeck.length];
        const isGold = idx === 1 || idx === 6;

        ctx.fillStyle = isGold ? '#fef08a' : '#f8fafc';
        ctx.strokeStyle = isGold ? '#f59e0b' : '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, cw, ch, 6);
        ctx.fill();
        ctx.stroke();

        const isRed = token.includes('♦') || token.includes('♥');
        ctx.fillStyle = isRed ? '#dc2626' : '#0f172a';
        ctx.font = '700 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(token, x + cw / 2, y + ch / 2);
      }
    }
  }

  function drawFlightBoard(w, h) {
    // Aviator ডার্ক গ্রিন রেডিয়াল রে + রেড কার্ভ ও এয়ারক্রাফট
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    grad.addColorStop(0, '#14532d');
    grad.addColorStop(1, '#050b14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const baseX = 32;
    const baseY = h - 42;
    const endX = baseX + (w - 76) * Math.min(1, planeT);
    const endY = baseY - (h - 92) * Math.min(1, planeT);

    // রেড ফিলড কার্ভ
    ctx.fillStyle = 'rgba(225, 29, 72, 0.35)';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo((baseX + endX) * 0.5, baseY, endX, endY);
    ctx.lineTo(endX, baseY);
    ctx.closePath();
    ctx.fill();

    // লাল কার্ভ লাইন
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo((baseX + endX) * 0.5, baseY, endX, endY);
    ctx.stroke();

    // লাল এয়ারক্রাফট
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(-12, -15);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // বড় সাদা গুণক
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bnFixed(mult, 2) + 'x', w * 0.5, h * 0.44);
  }

  function drawGemsOrMoneyBoard(w, h) {
    // গোল্ডেন রিল ফ্রেম + ডানে গুণক কলাম (5x / 10x / 15x বা SCATTER)
    ctx.fillStyle = STYLE === 'money' ? '#7f1d1d' : '#1e3a2f';
    ctx.fillRect(0, 0, w, h);

    const colCount = 4;
    const padX = 14;
    const topY = 38;
    const boxH = h - 62;
    const gap = 6;
    const totalW = w - padX * 2;
    const colW = (totalW - gap * (colCount - 1)) / colCount;

    for (let c = 0; c < colCount; c++) {
      const x = padX + c * (colW + gap);
      const isSpecialCol = c === colCount - 1;
      ctx.fillStyle = isSpecialCol ? '#450a0a' : '#0f172a';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, topY, colW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      const rows = 3;
      const rGap = 5;
      const cellH = (boxH - rGap * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        const cy = topY + rGap + r * (cellH + rGap) + cellH / 2;
        const cx = x + colW / 2;
        if (isSpecialCol) {
          ctx.fillStyle = r === 1 ? '#facc15' : '#eab308';
          ctx.beginPath();
          ctx.arc(cx, cy, Math.min(colW, cellH) * 0.36, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#111827';
          ctx.font = '800 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(rightMults[r] || '5x', cx, cy);
        } else {
          const sym = gemCells[(r * 3 + c) % gemCells.length];
          ctx.fillStyle = r === 1 ? '#fef08a' : '#f8fafc';
          ctx.font = '700 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sym, cx, cy);
        }
      }
    }
  }

  function drawWheelOrFishingBoard(w, h) {
    ctx.fillStyle = '#042f1e';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * 0.5;
    const r = Math.min(w, h) * 0.28;

    if (STYLE === 'fishing') {
      const wg = ctx.createLinearGradient(0, 34, 0, h - 22);
      wg.addColorStop(0, '#0284c7');
      wg.addColorStop(1, '#082f49');
      ctx.fillStyle = wg;
      ctx.fillRect(14, 34, w - 28, h - 56);

      const fx = cx + Math.sin(t * 1.8) * (w * 0.22);
      const fy = cy + Math.cos(t * 1.4) * 14;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx - 28, fy);
      ctx.lineTo(fx - 42, fy - 11);
      ctx.lineTo(fx - 42, fy + 11);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(wheelAngle);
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
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.restore();
    }
  }

  function renderFrame() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 320;
    ctx.clearRect(0, 0, w, h);

    if (STYLE === 'cards') drawCardsBoard(w, h);
    else if (STYLE === 'flight') drawFlightBoard(w, h);
    else if (STYLE === 'gems' || STYLE === 'money') drawGemsOrMoneyBoard(w, h);
    else drawWheelOrFishingBoard(w, h);

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(status, w / 2, 10);

    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.font = '600 11px sans-serif';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ফ্রি খেলা, আসল টাকা নেই • ' + bnFixed(mult, 2) + 'x', w / 2, h - 6);
  }

  const loop = () => {
    t += 0.04;
    wheelAngle += ctxApi.isBusy() ? 0.25 : 0.012;
    if (ctxApi.isBusy() && STYLE === 'flight') {
      planeT = Math.min(0.95, planeT + 0.02);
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
    if (STYLE === 'flight') planeT = 0.2;

    const poolCards = ['A♠', 'K♦', 'Q♣', 'J♥', '10♠', 'A♥', 'K♣', 'Q♦', 'J♠', '10♥'];
    const poolSyms = ['◆', '◈', '❖', '★', '7'];
    cardDeck = Array.from({ length: 10 }, () => poolCards[Math.floor(randFloat() * poolCards.length)]);
    gemCells = Array.from({ length: 9 }, () => poolSyms[Math.floor(randFloat() * poolSyms.length)]);

    const bet = ctxApi.getBet();
    const wait = ctxApi.isTurbo() ? 220 : 550;

    timerId = setTimeout(() => {
      const r = randFloat();
      const chosenMult = r < 0.22 ? 0
        : r < 0.65 ? randFixed(1.15, 2.5)
        : r < 0.90 ? randFixed(2.8, 8.0)
        : randFixed(10.0, 25.0);
      mult = chosenMult;
      if (STYLE === 'flight') planeT = chosenMult > 0 ? 0.88 : 0.45;
      const winAmt = Math.round(bet * chosenMult);
      status = winAmt > 0 ? ('জয়: ' + bnNum(winAmt) + ' ডেমো পয়েন্ট') : 'পরের রাউন্ড চেষ্টা করুন';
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