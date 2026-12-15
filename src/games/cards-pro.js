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
  let tierIdx = 0; // 0: x1, 1: x2, 2: x3, 3: x5
  let status = 'SuperAce • ফ্রি ডেমো';
  let pulse = 0;

  // রেফারেন্স ছবির মতো ৪ কলাম x ৪ সারি (১৬টি স্লট)
  const PALETTE = [
    { type: 'scatter', label: '$' },
    { type: 'face', rank: 'K', suit: '♠', crown: '#f59e0b', robe: '#1d4ed8' },
    { type: 'suit', rank: '', suit: '♦', red: true },
    { type: 'suit', rank: '', suit: '♦', red: true },
    { type: 'suit', rank: '', suit: '♠', red: false },
    { type: 'ace', rank: 'A', suit: '♠', gold: true },
    { type: 'scatter', label: '$' },
    { type: 'suit', rank: '', suit: '♥', red: true },
    { type: 'suit', rank: '', suit: '♥', red: true },
    { type: 'face', rank: 'Q', suit: '♦', crown: '#eab308', robe: '#991b1b', goldCard: true },
    { type: 'ace', rank: 'A', suit: '♠', gold: false },
    { type: 'ace', rank: 'A', suit: '♠', gold: false },
    { type: 'suit', rank: '', suit: '♦', red: true },
    { type: 'face', rank: 'J', suit: '♣', crown: '#2563eb', robe: '#1e3a8a', goldCard: true },
    { type: 'suit', rank: '', suit: '♠', red: false },
    { type: 'face', rank: 'J', suit: '♥', crown: '#1d4ed8', robe: '#1e40af' }
  ];

  let grid = PALETTE.slice();

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 360));
    const h = Math.max(320, Math.round(rect.height || 420));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  function drawSuitGlyph(cx, cy, suit, size, isRed) {
    ctx.save();
    ctx.fillStyle = isRed ? '#dc2626' : '#111827';
    ctx.font = `900 ${Math.round(size)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(suit, cx, cy);
    ctx.restore();
  }

  function drawScatterCoin(cx, cy, r) {
    ctx.save();
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 2, cx, cy, r);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.55, '#f59e0b');
    g.addColorStop(1, '#92400e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fffbeb';
    ctx.stroke();

    ctx.fillStyle = '#7c2d12';
    ctx.font = `900 ${Math.round(r * 0.95)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', cx, cy - 1);

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3;
    ctx.font = `900 ${Math.max(8, Math.round(r * 0.34))}px sans-serif`;
    ctx.strokeText('SCATTER', cx, cy + r * 0.78);
    ctx.fillText('SCATTER', cx, cy + r * 0.78);
    ctx.restore();
  }

  function drawFaceCard(x, y, cw, ch, item) {
    const cx = x + cw / 2;
    const cy = y + ch / 2 + 6;
    const headR = Math.min(cw, ch) * 0.17;

    // রংক অক্ষর (K / Q / J)
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.max(11, Math.round(cw * 0.24))}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(item.rank, x + 6, y + 5);

    // পোর্ট্রেট শোল্ডার ও ফেস
    ctx.fillStyle = item.robe || '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(cx - headR * 1.25, cy + headR * 0.55, headR * 2.5, headR * 1.3, 6);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy - headR * 0.1, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // মুকুট / টুপি
    ctx.fillStyle = item.crown || '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(cx - headR * 1.05, cy - headR * 0.75);
    ctx.lineTo(cx - headR * 0.7, cy - headR * 1.45);
    ctx.lineTo(cx, cy - headR * 1.05);
    ctx.lineTo(cx + headR * 0.7, cy - headR * 1.45);
    ctx.lineTo(cx + headR * 1.05, cy - headR * 0.75);
    ctx.closePath();
    ctx.fill();
  }

  function drawAceCard(x, y, cw, ch, item) {
    const cx = x + cw / 2;
    const cy = y + ch / 2 + 4;
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.max(11, Math.round(cw * 0.24))}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('A', x + 6, y + 5);

    drawSuitGlyph(cx, cy, item.suit || '♠', Math.min(cw, ch) * 0.56, false);

    ctx.fillStyle = item.gold ? '#fef08a' : '#ffffff';
    ctx.font = `900 ${Math.max(8, Math.round(cw * 0.16))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ACE', cx, cy + 2);
  }

  function drawScene() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 420;
    ctx.clearRect(0, 0, w, h);

    // কাঠের কেবিনেট ব্যাকগ্রাউন্ড
    const wood = ctx.createLinearGradient(0, 0, 0, h);
    wood.addColorStop(0, '#3b1506');
    wood.addColorStop(0.5, '#6d280e');
    wood.addColorStop(1, '#290d03');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, w, h);

    // শীর্ষ ব্যানার: SuperAce ও x1 x2 x3 x5
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('SuperAce', w / 2, 8);

    const tiers = ['x1', 'x2', 'x3', 'x5'];
    const barW = Math.min(240, w - 36);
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
      if (idx === tierIdx) {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.roundRect(tx - 22, 33, 44, 18, 9);
        ctx.fill();
      }
      ctx.fillStyle = idx === tierIdx ? '#ffffff' : '#fde68a';
      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, tx, 42);
    });

    // ৪x৪ কার্ড বোর্ড এরিয়া
    const boardX = 12;
    const boardY = 62;
    const boardW = w - 24;
    const boardH = h - boardY - 26;

    const innerBg = ctx.createLinearGradient(0, boardY, 0, boardY + boardH);
    innerBg.addColorStop(0, '#0f5c6e');
    innerBg.addColorStop(1, '#083344');
    ctx.fillStyle = innerBg;
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boardX, boardY, boardW, boardH, 10);
    ctx.fill();
    ctx.stroke();

    const cols = 4;
    const rows = 4;
    const gap = 6;
    const pad = 8;
    const cw = (boardW - pad * 2 - gap * (cols - 1)) / cols;
    const ch = (boardH - pad * 2 - gap * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const item = grid[r * cols + c];
        const x = boardX + pad + c * (cw + gap);
        const y = boardY + pad + r * (ch + gap);

        ctx.fillStyle = item.goldCard ? '#fef9c3' : '#f1f5f9';
        ctx.strokeStyle = item.goldCard ? '#f59e0b' : '#cbd5e1';
        ctx.lineWidth = item.goldCard ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.roundRect(x, y, cw, ch, 6);
        ctx.fill();
        ctx.stroke();

        if (item.type === 'scatter') {
          const rad = Math.min(cw, ch) * 0.36 * (1 + Math.sin(pulse) * 0.03);
          drawScatterCoin(x + cw / 2, y + ch / 2 - 2, rad);
        } else if (item.type === 'face') {
          drawFaceCard(x, y, cw, ch, item);
        } else if (item.type === 'ace') {
          drawAceCard(x, y, cw, ch, item);
        } else {
          drawSuitGlyph(x + cw / 2, y + ch / 2, item.suit, Math.min(cw, ch) * 0.44, !!item.red);
        }
      }
    }

    // নিচের বার
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${status} • ${bnFixed(mult, 2)}x • ফ্রি খেলা, আসল টাকা নেই`, w / 2, h - 6);
  }

  const loop = () => {
    pulse += 0.08;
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

    grid = Array.from({ length: 16 }, () => PALETTE[Math.floor(randFloat() * PALETTE.length)]);
    const bet = ctxApi.getBet();
    const delay = ctxApi.isTurbo() ? 220 : 540;
    const cycleStep = runtime.nextCycleIndex();

    timerId = setTimeout(() => {
      let chosenMult = 0;
      if (cycleStep === 10) {
        chosenMult = randFixed(15.0, 40.0);
        tierIdx = 3;
      } else if (cycleStep === 5 || cycleStep === 8) {
        chosenMult = randFixed(3.5, 8.5);
        tierIdx = 2;
      } else {
        const p = randFloat();
        if (p < 0.34) {
          chosenMult = 0;
          tierIdx = 0;
        } else if (p < 0.78) {
          chosenMult = randFixed(1.15, 2.2);
          tierIdx = 1;
        } else {
          chosenMult = randFixed(2.3, 3.4);
          tierIdx = 2;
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