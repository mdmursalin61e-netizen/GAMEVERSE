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
  let mult = 1.0;
  let multStep = 0; // 0: x1, 1: x2, 2: x3, 3: x5
  let status = 'SuperAce • ফ্রি ডেমো';
  let animPhase = 0;

  // ৪x৫ (২০ স্লট) অথবা ৪x৪ স্ট্রাকচার — এখানে ৪x৫ নিখুঁত কেবিনেট অনুপাতে রেন্ডার হবে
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
    { kind: 'face', rank: 'J', suit: '♥', crown: '#1d4ed8', coat: '#1e3a8a', gold: false },
    { kind: 'pip', suit: '♥', red: true, gold: false }
  ];

  let grid = TILES.slice();

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 360));
    const h = Math.max(340, Math.round(rect.height || 440));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function drawScatter(cx, cy, r) {
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.15);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
    ctx.fill();

    const coinGrad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 2, cx, cy, r);
    coinGrad.addColorStop(0, '#fef08a');
    coinGrad.addColorStop(0.55, '#f59e0b');
    coinGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = coinGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fffbeb';
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.font = `900 ${Math.round(r * 0.92)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', cx, cy - 1);

    ctx.font = `900 ${Math.max(8, Math.round(r * 0.34))}px sans-serif`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#451a03';
    ctx.strokeText('SCATTER', cx, cy + r * 0.78);
    ctx.fillStyle = '#fde047';
    ctx.fillText('SCATTER', cx, cy + r * 0.78);
    ctx.restore();
  }

  function drawFace(x, y, cw, ch, tile) {
    const cx = x + cw / 2;
    const cy = y + ch / 2 + 5;
    const hr = Math.min(cw, ch) * 0.17;

    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.max(10, Math.round(cw * 0.22))}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(tile.rank, x + 5, y + 4);

    // শোল্ডার/পোশাক
    ctx.fillStyle = tile.coat || '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(cx - hr * 1.2, cy + hr * 0.52, hr * 2.4, hr * 1.25, 5);
    ctx.fill();

    // মুখমণ্ডল
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy - hr * 0.12, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // মুকুট
    ctx.fillStyle = tile.crown || '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(cx - hr, cy - hr * 0.75);
    ctx.lineTo(cx - hr * 0.65, cy - hr * 1.42);
    ctx.lineTo(cx, cy - hr * 1.02);
    ctx.lineTo(cx + hr * 0.65, cy - hr * 1.42);
    ctx.lineTo(cx + hr, cy - hr * 0.75);
    ctx.closePath();
    ctx.fill();
  }

  function drawAce(x, y, cw, ch, tile) {
    const cx = x + cw / 2;
    const cy = y + ch / 2 + 4;

    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.max(10, Math.round(cw * 0.22))}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('A', x + 5, y + 4);

    ctx.fillStyle = '#111827';
    ctx.font = `900 ${Math.min(cw, ch) * 0.56}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.suit || '♠', cx, cy);

    ctx.fillStyle = tile.gold ? '#fef08a' : '#f8fafc';
    ctx.font = `900 ${Math.max(7, Math.round(cw * 0.15))}px sans-serif`;
    ctx.fillText('ACE', cx, cy + 2);
  }

  function drawScene() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 440;
    ctx.clearRect(0, 0, w, h);

    // কাঠের কেবিনেট ব্যাকগ্রাউন্ড
    const wood = ctx.createLinearGradient(0, 0, 0, h);
    wood.addColorStop(0, '#3b1506');
    wood.addColorStop(0.5, '#6d280e');
    wood.addColorStop(1, '#290d03');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, w, h);

    // SuperAce হেডিং
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('SuperAce', w / 2, 8);

    // x1 x2 x3 x5 বার
    const tiers = ['x1', 'x2', 'x3', 'x5'];
    const barW = Math.min(248, w - 32);
    const bx = (w - barW) / 2;
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, 30, barW, 24, 12);
    ctx.fill();
    ctx.stroke();

    tiers.forEach((lbl, idx) => {
      const tx = bx + ((idx + 0.5) * barW) / tiers.length;
      if (idx === multStep) {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.roundRect(tx - 22, 33, 44, 18, 9);
        ctx.fill();
      }
      ctx.fillStyle = idx === multStep ? '#ffffff' : '#fde68a';
      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, tx, 42);
    });

    // কার্ড বোর্ড (৪ সারি x ৫ কলাম)
    const boardX = 10;
    const boardY = 62;
    const boardW = w - 20;
    const boardH = h - boardY - 26;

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

    const rows = 4;
    const cols = 5;
    const gap = 5;
    const pad = 7;
    const cw = (boardW - pad * 2 - gap * (cols - 1)) / cols;
    const ch = (boardH - pad * 2 - gap * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tile = grid[r * cols + c];
        const x = boardX + pad + c * (cw + gap);
        const y = boardY + pad + r * (ch + gap);

        ctx.fillStyle = tile.gold ? '#fef9c3' : '#f1f5f9';
        ctx.strokeStyle = tile.gold ? '#f59e0b' : '#cbd5e1';
        ctx.lineWidth = tile.gold ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.roundRect(x, y, cw, ch, 5);
        ctx.fill();
        ctx.stroke();

        if (tile.kind === 'scatter') {
          const rad = Math.min(cw, ch) * 0.36 * (1 + Math.sin(animPhase) * 0.03);
          drawScatter(x + cw / 2, y + ch / 2 - 2, rad);
        } else if (tile.kind === 'face') {
          drawFace(x, y, cw, ch, tile);
        } else if (tile.kind === 'ace') {
          drawAce(x, y, cw, ch, tile);
        } else {
          ctx.fillStyle = tile.red ? '#dc2626' : '#111827';
          ctx.font = `900 ${Math.min(cw, ch) * 0.44}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tile.suit, x + cw / 2, y + ch / 2);
        }
      }
    }

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${status} • ${bnFixed(mult, 2)}x • ফ্রি খেলা, আসল টাকা নেই`, w / 2, h - 6);
  }

  const loop = () => {
    animPhase += 0.08;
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
    status = 'কার্ড ঘুরছে...';

    grid = Array.from({ length: 20 }, () => TILES[Math.floor(randFloat() * TILES.length)]);
    const bet = ctxApi.getBet();
    const delay = ctxApi.isTurbo() ? 220 : 540;
    const cycleStep = runtime.nextCycleIndex();

    timerId = setTimeout(() => {
      let chosenMult = 0;
      if (cycleStep === 10) {
        chosenMult = randFixed(15.0, 42.0);
        multStep = 3;
      } else if (cycleStep === 5 || cycleStep === 8) {
        chosenMult = randFixed(3.5, 8.5);
        multStep = 2;
      } else {
        const p = randFloat();
        if (p < 0.34) {
          chosenMult = 0;
          multStep = 0;
        } else if (p < 0.78) {
          chosenMult = randFixed(1.15, 2.2);
          multStep = 1;
        } else {
          chosenMult = randFixed(2.3, 3.4);
          multStep = 2;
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