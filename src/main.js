import { GAME_LIST, CATEGORIES, BET_VALUES, MAX_AUTO_ROUNDS, START_POINTS } from './games/config.js';
import { bnNum, bnFixed, randFloat } from './games/random.js';
import { drawCardThumbnail } from './games/assets.js';
import { runtime } from './games/runtime.js';
import { GAME_MODULES } from './games/index.js';

const app = document.getElementById('app') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'app' }));

let tab = 'home', activeCat = 'hot', page = 1;
let currentGame = null, currentInst = null;
let betIdx = 1, turbo = false, autoLeft = 0, busy = false, canCashout = false;
let jackpotVal = 898005656.95;
let historyMults = [1.08, 3.92, 2.68, 1.93, 10.29, 2.82, 6.42];

function getPoints() {
  return typeof runtime.points === 'number' ? runtime.points : (runtime.state?.points ?? START_POINTS);
}

function updatePointsUI() {
  const el = document.getElementById('gv-points-box');
  if (el) el.textContent = `ডেমো: ${bnNum(getPoints())}`;
}

function showModal(title, html) {
  const bg = document.getElementById('gv-modal');
  if (!bg) return;
  document.getElementById('gv-modal-title').textContent = title;
  document.getElementById('gv-modal-body').innerHTML = html;
  bg.classList.remove('hidden');
}

setInterval(() => {
  jackpotVal += 12.35 + randFloat() * 35.4;
  const el = document.getElementById('gv-jackpot-num');
  if (el) el.textContent = bnFixed(jackpotVal, 2);
}, 1000);

function buildShell() {
  app.innerHTML = `
    <div class="gv-shell">
      <header class="gv-header">
        <div class="gv-left-group">
          <button class="gv-menu-btn" id="gv-drawer-btn" title="মেনু">☰</button>
          <div class="gv-brand" id="gv-home-logo"><span class="gv-brand-name">GAMEVERSE</span></div>
        </div>
        <div class="gv-header-right">
          <div class="gv-points" id="gv-points-box">ডেমো: ${bnNum(getPoints())}</div>
          <button class="gv-btn-outline" id="gv-refill-btn">+ফ্রি</button>
          <button class="gv-btn-yellow" id="gv-free-btn">বোনাস<span class="gv-badge-top">ফ্রি</span></button>
        </div>
      </header>
      <main class="gv-main" id="gv-main"></main>
      <nav class="gv-nav" id="gv-nav">
        <button class="gv-nav-btn active" data-tab="home"><span class="gv-nav-icon">⌂</span><span class="gv-nav-label">হোম</span></button>
        <button class="gv-nav-btn" data-tab="promo"><span class="gv-nav-icon">★</span><span class="gv-nav-label">অফার</span></button>
        <button class="gv-nav-btn" data-tab="wallet"><span class="gv-nav-icon">◈</span><span class="gv-nav-label">ডেমো</span><span class="gv-nav-pill">ফ্রি</span></button>
        <button class="gv-nav-btn" data-tab="download"><span class="gv-nav-icon">↓</span><span class="gv-nav-label">অ্যাপ</span></button>
        <button class="gv-nav-btn" data-tab="profile"><span class="gv-nav-icon">◉</span><span class="gv-nav-label">প্রোফাইল</span></button>
      </nav>
      <div class="gv-modal-bg hidden" id="gv-modal">
        <div class="gv-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong id="gv-modal-title" style="color:#FEF08A;font-size:16px;"></strong>
            <button id="gv-modal-close" class="gv-mini-btn">বন্ধ</button>
          </div>
          <div id="gv-modal-body"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('gv-modal-close').addEventListener('click', () => {
    document.getElementById('gv-modal').classList.add('hidden');
  });
  document.getElementById('gv-home-logo').addEventListener('click', () => {
    tab = 'home'; activeCat = 'hot'; page = 1; currentGame = null;
    if (currentInst?.onExit) currentInst.onExit();
    currentInst = null;
    renderAll();
  });
  document.getElementById('gv-refill-btn').addEventListener('click', () => {
    runtime.credit(5000, null, 0);
    updatePointsUI();
    showModal('ফ্রি ডেমো পয়েন্ট', '<p>৫,০০০ ফ্রি ডেমো পয়েন্ট যোগ হয়েছে! (ফ্রি খেলা, আসল টাকা নেই)</p>');
  });
  document.getElementById('gv-free-btn').addEventListener('click', () => {
    runtime.credit(2500, null, 0);
    updatePointsUI();
    showModal('ফ্রি ডেমো বোনাস', '<p>২,৫০০ ফ্রি ডেমো পয়েন্ট যোগ হয়েছে! (ফ্রি খেলা, আসল টাকা নেই)</p>');
  });
  document.getElementById('gv-drawer-btn').addEventListener('click', () => {
    showModal('GAMEVERSE মেনু', `
      <div class="gv-panel">
        <h3>ফ্রি ডেমো আর্কেড</h3>
        <p>সব গেম সম্পূর্ণ ফ্রি ডেমো পয়েন্টে চলে। কোনো আসল টাকা নেই।</p>
        <button class="gv-gold-btn" id="gv-reset-demo">ডেমো ব্যালেন্স রিসেট করুন</button>
      </div>
    `);
    document.getElementById('gv-reset-demo')?.addEventListener('click', () => {
      runtime.resetPoints();
      updatePointsUI();
    });
  });
  document.querySelectorAll('.gv-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      tab = btn.dataset.tab;
      currentGame = null;
      if (currentInst?.onExit) currentInst.onExit();
      currentInst = null;
      renderAll();
    });
  });
}

function filteredGames() {
  if (activeCat === 'hot') return GAME_LIST;
  return GAME_LIST.filter(g => g.cat === activeCat);
}

function renderHome(main) {
  const list = filteredGames();
  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  if (page > totalPages) page = 1;
  const slice = list.slice((page - 1) * perPage, page * perPage);
  const favs = Array.isArray(runtime.state?.favorites) ? runtime.state.favorites : [];

  main.innerHTML = `
    <section class="gv-hero-banner">
      <div>
        <div class="gv-hero-tag">GAMEVERSE.VIP</div>
        <div class="gv-hero-sub">ভিআইপি ডেমো আর্কেড ও স্লট</div>
        <div class="gv-hero-desc">আনলিমিটেড ফ্রি ডেমো পয়েন্টে খেলুন</div>
        <span class="gv-hero-pill">ফ্রি খেলা, আসল টাকা নেই</span>
      </div>
      <div class="gv-vip-medal"><span>VIP</span><span style="font-size:11px;">DEMO</span></div>
    </section>

    <div class="gv-ticker">
      <span>ফ্রি ডেমো সিমুলেশন • যেকোনো সময় পয়েন্ট রিফিল করুন</span>
      <span class="gv-mail-badge">✉<span>1</span></span>
    </div>

    <div class="gv-cats">
      ${CATEGORIES.map(c => `
        <button class="gv-cat-btn ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">
          <span class="gv-cat-icon">${c.icon}</span>
          <span>${c.label}</span>
        </button>
      `).join('')}
    </div>

    <section class="gv-jackpot-box">
      <div class="gv-jackpot-title">জ্যাকপট</div>
      <div class="gv-jackpot-bar" id="gv-jackpot-num">${bnFixed(jackpotVal, 2)}</div>
    </section>

    <div class="gv-sec-head">
      <span class="gv-sec-title">সেরা গেম</span>
      <div class="gv-pager">
        <button class="gv-pager-btn" id="gv-prev-page">‹</button>
        <span>${bnNum(page)}/${bnNum(totalPages)}</span>
        <button class="gv-pager-btn" id="gv-next-page">›</button>
      </div>
    </div>

    <div class="gv-grid" id="gv-game-grid">
      ${slice.map(g => {
        const isFav = favs.includes(g.id);
        return `
          <div class="gv-card" data-game="${g.id}">
            <div class="gv-card-art"><canvas width="171" height="182" data-thumb="${g.id}"></canvas></div>
            <div class="gv-card-ribbon">
              <span class="gv-card-title">${g.title}</span>
              <button class="gv-fav-btn ${isFav ? 'active' : ''}" data-fav="${g.id}">★</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই • GAMEVERSE আর্কেড</footer>
  `;

  main.querySelectorAll('.gv-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => { activeCat = btn.dataset.cat; page = 1; renderAll(); });
  });
  document.getElementById('gv-prev-page').addEventListener('click', () => {
    page = page > 1 ? page - 1 : totalPages;
    renderAll();
  });
  document.getElementById('gv-next-page').addEventListener('click', () => {
    page = page < totalPages ? page + 1 : 1;
    renderAll();
  });
  main.querySelectorAll('canvas[data-thumb]').forEach(cvs => {
    const g = GAME_LIST.find(item => item.id === cvs.dataset.thumb);
    if (g) drawCardThumbnail(cvs.getContext('2d'), g);
  });
  main.querySelectorAll('.gv-fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      runtime.toggleFav(btn.dataset.fav);
      renderAll();
    });
  });
  main.querySelectorAll('.gv-card').forEach(card => {
    card.addEventListener('click', () => openGame(card.dataset.game));
  });
}

function renderSubTab(main) {
  if (tab === 'promo') {
    main.innerHTML = `<div class="gv-panel"><h3>ফ্রি ডেমো অফার</h3><p>যেকোনো সময় ফ্রি ডেমো পয়েন্ট নিন। (ফ্রি খেলা, আসল টাকা নেই)</p><button class="gv-gold-btn" id="gv-claim-promo">+৫,০০০ ফ্রি পয়েন্ট নিন</button></div>`;
    document.getElementById('gv-claim-promo').addEventListener('click', () => { runtime.credit(5000, null, 0); updatePointsUI(); });
  } else if (tab === 'wallet') {
    main.innerHTML = `<div class="gv-panel"><h3>ডেমো ব্যালেন্স</h3><p>বর্তমান ডেমো পয়েন্ট: <strong>${bnNum(getPoints())}</strong></p><button class="gv-gold-btn" id="gv-reset-wallet">ডিফল্ট (${bnNum(START_POINTS)}) পয়েন্টে রিসেট করুন</button></div>`;
    document.getElementById('gv-reset-wallet').addEventListener('click', () => { runtime.resetPoints(); updatePointsUI(); });
  } else if (tab === 'download') {
    main.innerHTML = `<div class="gv-panel"><h3>অ্যাপ ডাউনলোড</h3><p>ব্রাউজার থেকেই সরাসরি মোবাইলে ও ডেস্কটপে খেলুন। (ফ্রি খেলা, আসল টাকা নেই)</p></div>`;
  } else {
    main.innerHTML = `<div class="gv-panel"><h3>প্রোফাইল</h3><p>মোট খেলা: ${bnNum(runtime.state?.plays || 0)} • বর্তমান ডেমো পয়েন্ট: ${bnNum(getPoints())}</p></div>`;
  }
}

function openGame(gameId) {
  const g = GAME_LIST.find(item => item.id === gameId);
  if (!g) return;
  currentGame = g;
  autoLeft = 0;
  busy = false;
  canCashout = false;
  renderGameView();
}

function renderGameView() {
  const main = document.getElementById('gv-main');
  const nav = document.getElementById('gv-nav');
  if (nav) nav.classList.add('hidden');
  if (currentInst?.onExit) currentInst.onExit();
  currentInst = null;

  const bet = BET_VALUES[betIdx] || 10;
  const muted = runtime.state?.sound === false;
  main.innerHTML = `
    <div class="gv-game-view">
      <div class="gv-game-top">
        <button class="gv-mini-btn" id="gv-back-lobby">‹ লবি</button>
        <div class="gv-game-name">${currentGame.title}</div>
        <button class="gv-mini-btn" id="gv-sound-toggle">${muted ? 'শব্দ বন্ধ' : 'শব্দ চালু'}</button>
      </div>
      <div class="gv-hist-row" id="gv-hist-row">
        ${historyMults.map(m => `<span class="gv-hist-chip ${m >= 5 ? 'hi' : ''}">${bnFixed(m, 2)}x</span>`).join('')}
      </div>
      <div class="gv-stage" id="gv-stage"></div>
      <div class="gv-win-bar" id="gv-win-bar"><span>জয়:</span><strong id="gv-win-val">0</strong></div>
      <div class="gv-controls">
        <div class="gv-bet-panel">
          <span class="gv-bet-lbl">বাজি</span>
          <div class="gv-bet-row">
            <button class="gv-step" id="gv-bet-minus">−</button>
            <span class="gv-bet-val" id="gv-bet-val">${bnNum(bet)}</span>
            <button class="gv-step" id="gv-bet-plus">+</button>
          </div>
          <div class="gv-quick-bets">
            ${BET_VALUES.map((v, idx) => `<button class="gv-qbet ${idx === betIdx ? 'active' : ''}" data-bidx="${idx}">${bnNum(v)}</button>`).join('')}
          </div>
        </div>
        <button class="gv-start-btn" id="gv-start-btn"><span>${autoLeft > 0 ? `অটো (${bnNum(autoLeft)})` : 'স্পিন / বাজি'}</span></button>
        <div class="gv-side-btns">
          <button class="gv-chip-btn ${turbo ? 'active' : ''}" id="gv-turbo-btn">টার্বো</button>
          <button class="gv-chip-btn ${autoLeft > 0 ? 'active' : ''}" id="gv-auto-btn">অটো ${bnNum(MAX_AUTO_ROUNDS)}</button>
        </div>
      </div>
    </div>
  `;

  const syncBetUI = () => {
    const valEl = document.getElementById('gv-bet-val');
    if (valEl) valEl.textContent = bnNum(BET_VALUES[betIdx]);
    main.querySelectorAll('.gv-qbet').forEach(b => b.classList.toggle('active', Number(b.dataset.bidx) === betIdx));
  };

  document.getElementById('gv-back-lobby').addEventListener('click', () => {
    if (currentInst?.onExit) currentInst.onExit();
    currentInst = null;
    currentGame = null;
    autoLeft = 0;
    busy = false;
    canCashout = false;
    if (nav) nav.classList.remove('hidden');
    renderAll();
  });

  document.getElementById('gv-sound-toggle').addEventListener('click', () => {
    if (runtime.state) {
      runtime.state.sound = runtime.state.sound === false;
      runtime.save();
    }
    document.getElementById('gv-sound-toggle').textContent = runtime.state?.sound === false ? 'শব্দ বন্ধ' : 'শব্দ চালু';
  });

  document.getElementById('gv-bet-minus').addEventListener('click', () => {
    if (busy) return;
    betIdx = Math.max(0, betIdx - 1);
    syncBetUI();
  });

  document.getElementById('gv-bet-plus').addEventListener('click', () => {
    if (busy) return;
    betIdx = Math.min(BET_VALUES.length - 1, betIdx + 1);
    syncBetUI();
  });

  main.querySelectorAll('.gv-qbet').forEach(btn => {
    btn.addEventListener('click', () => {
      if (busy) return;
      betIdx = Number(btn.dataset.bidx) || 0;
      syncBetUI();
    });
  });

  document.getElementById('gv-turbo-btn').addEventListener('click', () => {
    turbo = !turbo;
    document.getElementById('gv-turbo-btn').classList.toggle('active', turbo);
  });

  document.getElementById('gv-auto-btn').addEventListener('click', () => {
    autoLeft = autoLeft > 0 ? 0 : MAX_AUTO_ROUNDS;
    document.getElementById('gv-auto-btn').classList.toggle('active', autoLeft > 0);
    if (autoLeft > 0 && !busy && currentInst) currentInst.startRound();
  });

  const startBtn = document.getElementById('gv-start-btn');
  startBtn.addEventListener('click', () => {
    if (canCashout && currentInst && typeof currentInst.cashOut === 'function') {
      currentInst.cashOut();
      return;
    }
    if (!busy && currentInst) currentInst.startRound();
  });

  const stage = document.getElementById('gv-stage');
  const ctxApi = {
    getBet: () => BET_VALUES[betIdx] || 10,
    isTurbo: () => turbo,
    isBusy: () => busy,
    setBusy: (v) => {
      busy = v;
      const b = document.getElementById('gv-start-btn');
      if (!b) return;
      if (!v) {
        canCashout = false;
        b.disabled = autoLeft > 0;
        b.classList.remove('cashout');
        b.querySelector('span').textContent = autoLeft > 0 ? `অটো (${bnNum(autoLeft)})` : 'স্পিন / বাজি';
      } else {
        b.disabled = false;
      }
    },
    setCashoutMode: (enabled, label = 'ধরুন') => {
      canCashout = !!enabled;
      const b = document.getElementById('gv-start-btn');
      if (!b) return;
      b.disabled = !enabled;
      b.classList.toggle('cashout', !!enabled);
      b.querySelector('span').textContent = enabled ? label : (autoLeft > 0 ? `অটো (${bnNum(autoLeft)})` : 'স্পিন / বাজি');
    },
    trySpendBet: () => {
      const b = BET_VALUES[betIdx] || 10;
      if (getPoints() < b) runtime.credit(5000, null, 0);
      const ok = runtime.spend(b);
      updatePointsUI();
      return ok;
    },
    awardWin: (amount, mult = 0) => {
      const clean = Math.max(0, Math.round(amount));
      if (clean > 0) runtime.credit(clean, currentGame.id, mult);
      updatePointsUI();
      const winBar = document.getElementById('gv-win-bar');
      const winVal = document.getElementById('gv-win-val');
      if (winVal) winVal.textContent = bnNum(clean);
      if (winBar) winBar.classList.toggle('glow', clean > 0);
      const shownMult = mult > 0 ? Number(mult) : Number((0.95 + randFloat() * 1.3).toFixed(2));
      historyMults = [shownMult, ...historyMults.slice(0, 6)];
      const histEl = document.getElementById('gv-hist-row');
      if (histEl) {
        histEl.innerHTML = historyMults.map(m => `<span class="gv-hist-chip ${m >= 5 ? 'hi' : ''}">${bnFixed(m, 2)}x</span>`).join('');
      }
    },
    onRoundComplete: () => {
      busy = false;
      canCashout = false;
      const b = document.getElementById('gv-start-btn');
      if (b) {
        b.classList.remove('cashout');
      }
      if (autoLeft > 0) {
        autoLeft -= 1;
        if (b) b.querySelector('span').textContent = autoLeft > 0 ? `অটো (${bnNum(autoLeft)})` : 'স্পিন / বাজি';
        if (autoLeft > 0 && currentInst) {
          setTimeout(() => currentInst && currentInst.startRound(), turbo ? 220 : 480);
          return;
        }
        document.getElementById('gv-auto-btn').classList.remove('active');
      }
      if (b) {
        b.disabled = false;
        b.querySelector('span').textContent = 'স্পিন / বাজি';
      }
    }
  };

  const mod = GAME_MODULES[currentGame.id];
  if (mod && typeof mod.mountGame === 'function') {
    currentInst = mod.mountGame(stage, ctxApi);
  }
}

function renderAll() {
  updatePointsUI();
  const main = document.getElementById('gv-main');
  const nav = document.getElementById('gv-nav');
  if (!main) return;
  if (currentGame) {
    renderGameView();
    return;
  }
  if (nav) {
    nav.classList.remove('hidden');
    nav.querySelectorAll('.gv-nav-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  }
  if (tab === 'home') renderHome(main);
  else renderSubTab(main);
}

buildShell();
renderAll();