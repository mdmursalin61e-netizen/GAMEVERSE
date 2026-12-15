import { randInt, bnFixed } from './random.js';
import { runtime } from './runtime.js';

export function mountGame(stage, ctxApi) {
  let alive = true, active = false, bombsCount = 3, betAmt = 0;
  let bombs = new Set(), opened = new Set();
  stage.style.background = 'radial-gradient(circle at 50% 20%, #1E293B, #090D16 88%)';

  const topBar = document.createElement('div');
  topBar.style.cssText = 'display:flex;gap:6px;align-items:center;padding:6px;flex-wrap:wrap;justify-content:center;';
  [3, 5, 10].forEach(n => {
    const b = document.createElement('button');
    b.textContent = `বোমা ${n}`;
    b.style.cssText = 'padding:5px 10px;border-radius:8px;border:1px solid #FFC940;background:linear-gradient(180deg,#334155,#0F172A);color:#FFF3B0;font-weight:800;cursor:pointer;';
    b.onclick = () => { if (!active) { bombsCount = n; runtime.playSfx('tick'); drawBoard(); } };
    topBar.appendChild(b);
  });
  const cashBtn = document.createElement('button');
  cashBtn.textContent = 'তুলে নিন'; cashBtn.disabled = true;
  cashBtn.style.cssText = 'padding:5px 12px;border-radius:8px;border:1.5px solid #FFF3B0;background:linear-gradient(180deg,#4ADE80,#15803D);color:#052E16;font-weight:900;cursor:pointer;';
  topBar.appendChild(cashBtn); stage.appendChild(topBar);

  const gridEl = document.createElement('div');
  gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(5,64px);gap:4px;padding:6px;transition:transform 0.08s ease;';
  stage.appendChild(gridEl);

  function currentMult() {
    const k = opened.size; if (k === 0) return 1;
    let prod = 0.95;
    for (let i = 0; i < k; i++) prod *= (25 - i) / (25 - bombsCount - i);
    return prod;
  }

  function endRound(won) {
    active = false; cashBtn.disabled = true;
    if (!won) runtime.playSfx('bomb');
    else runtime.playSfx('hit');
    const m = won ? currentMult() : 0;
    ctxApi.awardWin(Math.round(betAmt * m), m);
    drawBoard(true);
    if (!won) {
      gridEl.style.transform = 'translateX(4px)';
      setTimeout(() => { gridEl.style.transform = 'translateX(-4px)'; }, 60);
      setTimeout(() => { gridEl.style.transform = 'none'; }, 120);
    }
    ctxApi.onRoundComplete();
  }

  cashBtn.onclick = () => { if (active && opened.size > 0) endRound(true); };

  function drawBoard(revealAll = false) {
    gridEl.innerHTML = '';
    for (let idx = 0; idx < 25; idx++) {
      const tile = document.createElement('button');
      tile.style.cssText = 'width:64px;height:64px;border-radius:10px;border:1.5px solid #FFC940;font-size:20px;font-weight:900;cursor:pointer;background:linear-gradient(180deg,#64748B,#1E293B);color:#FFF3B0;box-shadow:inset 0 2px 3px rgba(255,255,255,0.22),0 4px 9px rgba(0,0,0,0.5);';
      const isOpen = opened.has(idx) || (revealAll && bombs.has(idx));
      if (isOpen) {
        if (bombs.has(idx)) { tile.textContent = '💣'; tile.style.background = 'radial-gradient(circle at 35% 30%,#F87171,#DC2626 65%,#7F1D1D)'; }
        else { tile.textContent = '💎'; tile.style.background = 'radial-gradient(circle at 35% 30%,#7DD3FC,#0284C7 65%,#0369A1)'; }
      } else tile.textContent = '⛏️';
      tile.onclick = () => {
        if (!active || opened.has(idx)) return;
        if (bombs.has(idx)) { opened.add(idx); endRound(false); }
        else {
          opened.add(idx);
          runtime.playSfx('gem');
          cashBtn.textContent = `তুলে নিন (${bnFixed(currentMult(), 2)}×)`;
          if (opened.size >= 25 - bombsCount) endRound(true); else drawBoard(false);
        }
      };
      gridEl.appendChild(tile);
    }
  }
  drawBoard();

  return {
    startRound() {
      if (!alive || ctxApi.isBusy() || active) return;
      if (!ctxApi.trySpendBet()) return;
      betAmt = ctxApi.getBet(); ctxApi.setBusy(true); active = true;
      runtime.playSfx('spin');
      opened.clear(); bombs.clear();
      while (bombs.size < bombsCount) bombs.add(randInt(0, 24));
      cashBtn.disabled = false; cashBtn.textContent = 'তুলে নিন (১.০০×)'; drawBoard(false);
    },
    onExit() { alive = false; active = false; }
  };
}