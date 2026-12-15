import { randFloat, bnNum, bnFixed } from './random.js';

const GAME_MODE = 'cards';
const GAME_TITLE = 'তাসের ভিড়ে তাসের ভাঙন ও গুণক';
const GAME_ACCENT = '#FBBF24';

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
  let status = GAME_TITLE + ' • ফ্রি ডেমো';
  let spinAngle = 0;
  let planeProgress = 0.25;
  let fishWave = 0;
  let cards = ['A♠', 'K♦', 'Q♣', 'J♥', '10♠'];
  let grid = [
    ['◆', '◈', '❖'],
    ['◈', '◆', '◈'],
    ['❖', '◈', '◆']
  ];

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width || 360));
    const h = Math.max(220, Math.round(rect.height || 300));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function drawCardsScene(w, h, cx, cy) {
    const cw = Math.min(54, (w - 60) / 5);
    const ch = cw * 1.42;
    const gap = 8;
    const totalW = cards.length * cw + (cards.length - 1) * gap;
    const startX = cx - totalW / 2;
    const startY = cy - ch / 2;
    for (let i = 0; i < cards.length; i++) {
      const x = startX + i * (cw + gap);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = GAME_ACCENT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, startY, cw, ch, 7);
      ctx.fill();
      ctx.stroke();

      const isRed = cards[i].includes('♦') || cards[i].includes('♥');
      ctx.fillStyle = isRed ? '#b91c1c' : '#0f172a';
      ctx.font = '700 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cards[i], x + cw / 2, startY + ch / 2);
    }
  }

  function drawFlightScene(w, h, cx, cy) {
    const horizonY = h * 0.72;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, horizonY);
    ctx.lineTo(w - 20, horizonY);
    ctx.stroke();

    const endX = 36 + (w - 84) * Math.min(1, planeProgress);
    const endY = horizonY - (h * 0.42) * Math.min(1, planeProgress);

    ctx.strokeStyle = GAME_ACCENT;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(36, horizonY);
    ctx.quadraticCurveTo(cx, horizonY - 12, endX, endY);
    ctx.stroke();

    // মেট্রোপলিটন এয়ারক্রাফট সিলুয়েট
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GAME_ACCENT;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-14, -14);
    ctx.lineTo(4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFishingScene(w, h, cx, cy) {
    const waterGrad = ctx.createLinearGradient(0, h * 0.22, 0, h * 0.85);
    waterGrad.addColorStop(0, 'rgba(14, 116, 144, 0.35)');
    waterGrad.addColorStop(1, 'rgba(3, 105, 161, 0.65)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(18, h * 0.22, w - 36, h * 0.56);

    const fx = cx + Math.sin(fishWave) * Math.min(75, w * 0.22);
    const fy = cy + Math.cos(fishWave * 0.8) * 14;

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 28, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - 26, fy);
    ctx.lineTo(fx - 40, fy - 10);
    ctx.lineTo(fx - 40, fy + 10);
    ctx.closePath();
    ctx.fill();
  }

  function drawWheelScene(cx, cy, r) {
    const segs = 8;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spinAngle);
    for (let i = 0; i < segs; i++) {
      const a0 = (i * Math.PI * 2) / segs;
      const a1 = ((i + 1) * Math.PI * 2) / segs;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#065f46' : '#115e59';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = '#eab308';
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 10);
    ctx.lineTo(cx - 8, cy - r + 6);
    ctx.lineTo(cx + 8, cy - r + 6);
    ctx.closePath();
    ctx.fill();
  }

  function drawGridScene(cx, cy, size) {
    const cell = size / 3;
    const x0 = cx - size / 2;
    const y0 = cy - size / 2;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = x0 + c * cell;
        const y = y0 + r * cell;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, cell - 6, cell - 6, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = '700 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(grid[r][c], x + cell / 2, y + cell / 2);
      }
    }
  }

  function drawScene() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 300;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#053b25');
    bg.addColorStop(0.55, '#065234');
    bg.addColorStop(1, '#032215');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h * 0.46;
    const r = Math.min(w, h) * 0.24;

    if (GAME_MODE === 'wheel') drawWheelScene(cx, cy, r);
    else if (GAME_MODE === 'flight') drawFlightScene(w, h, cx, cy);
    else if (GAME_MODE === 'fishing') drawFishingScene(w, h, cx, cy);
    else if (GAME_MODE === 'cards') drawCardsScene(w, h, cx, cy);
    else drawGridScene(cx, cy, Math.min(w * 0.54, h * 0.48, 165));

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(bnFixed(mult, 2) + 'x', cx, h * 0.85);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(status, cx, 24);

    ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('ফ্রি খেলা, আসল টাকা নেই', cx, h - 10);
  }

  const loop = () => {
    spinAngle += ctxApi.isBusy() ? 0.24 : 0.015;
    fishWave += ctxApi.isBusy() ? 0.16 : 0.035;
    if (ctxApi.isBusy() && GAME_MODE === 'flight') {
      planeProgress = Math.min(0.95, planeProgress + 0.025);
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
    status = 'রাউন্ড চলছে...';
    if (GAME_MODE === 'flight') planeProgress = 0.22;

    const suits = ['A♠', 'K♦', 'Q♣', 'J♥', '10♠', '9♦'];
    const syms = ['◆', '◈', '❖', '★', '7'];
    cards = Array.from({ length: 5 }, () => suits[Math.floor(randFloat() * suits.length)]);
    grid = Array.from({ length: 3 }, () =>
      Array.from({ length: 3 }, () => syms[Math.floor(randFloat() * syms.length)])
    );

    const bet = ctxApi.getBet();
    const delay = ctxApi.isTurbo() ? 240 : 600;

    timerId = setTimeout(() => {
      const p = randFloat();
      const chosenMult = p < 0.22 ? 0
        : p < 0.65 ? randFixed(1.2, 2.4)
        : p < 0.90 ? randFixed(2.5, 7.5)
        : randFixed(10.0, 25.0);
      mult = chosenMult;
      if (GAME_MODE === 'flight') planeProgress = chosenMult > 0 ? 0.85 : 0.45;
      const winAmt = Math.round(bet * chosenMult);
      status = winAmt > 0 ? ('জয়: ' + bnNum(winAmt) + ' ডেমো পয়েন্ট') : 'পরের রাউন্ড চেষ্টা করুন';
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