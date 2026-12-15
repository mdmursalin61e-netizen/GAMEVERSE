import { GAME_LIST, CATEGORIES, BET_VALUES, MAX_AUTO_ROUNDS, LUCKY7_WEIGHTS } from './games/config.js';
import { bnNum, bnFixed, randFloat, runMillionSpinAudit } from './games/random.js';
import { drawCardThumbnail } from './games/assets.js';
import { runtime } from './games/runtime.js';
import { GAME_MODULES } from './games/index.js';

const app = document.getElementById('app') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'app' }));

let tab = 'home', activeCat = 'hot', page = 1;
let currentGame = null, currentInst = null;
let betIdx = 1, turbo = false, autoLeft = 0, busy = false;
let jackpotVal = 898005656.95;

function initParticles() {
  const c = document.createElement('canvas'); c.id = 'bg-particles'; document.body.prepend(c);
  const ctx = c.getContext('2d');
  const pts = Array.from({ length: 16 }, () => ({
    x: randFloat() * window.innerWidth, y: randFloat() * window.innerHeight,
    r: 1.2 + randFloat() * 1.8, vy: -0.22 - randFloat() * 0.22, a: 0.22 + randFloat() * 0.4
  }));
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(window.innerWidth * dpr);
    c.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); window.addEventListener('resize', resize);
  const tick = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of pts) {
      p.y += p.vy;
      if (p.y < -8) { p.y = window.innerHeight + 8; p.x = randFloat() * window.innerWidth; }
      ctx.fillStyle = `rgba(250,204,21,${p.a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

setInterval(() => {
  jackpotVal += 12.35 + randFloat() * 35.4;
  const el = document.getElementById('gv-jackpot-num');
  if (el) el.textContent = bnFixed(jackpotVal, 2);
}, 1000);

function showModal(title, html) {
  const bg = document.getElementById('gv-modal');
  document.getElementById('gv-modal-title').textContent = title;
  document.getElementById('gv-modal-body').innerHTML = html;
  bg.classList.remove('hidden');
}

function buildShell() {
  app.innerHTML = `
    <div class="gv-shell">
      <header class="gv-header">
        <div class="gv-left-group">
          <button class="gv-menu-btn" id="gv-drawer-btn" title="মেনু">☰</button>
          <div class="gv-brand" id="gv-home-logo"><span class="gv-brand-name">GAMEVERSE</span></div>
        </div>
        <div class="gv-header-right">
          <div class="gv-points" id="gv-points">১০,০০০</div>
          <button class="gv-btn-outline" id="gv-sound-btn" title="সাউন্ড">${runtime.state.sound ? '🔊' : '🔇'}</button>
          <button class="gv-btn-yellow" id="gv-reg-btn"><span class="gv-badge-top">ফ্রি</span>রিসেট</button>
        </div>
      </header>

      <main class="gv-main" id="gv-main"></main>

      <section class="gv-game-view hidden" id="gv-game-view">
        <div class="gv-game-top">
          <button class="gv-mini-btn" id="gv-back-btn">← বাড়ি</button>
          <div class="gv-game-name" id="gv-game-title"></div>
          <button class="gv-mini-btn" id="gv-rules-btn">নিয়ম</button>
        </div>
        <div class="gv-stage" id="gv-stage"></div>
        <div class="gv-win-bar" id="gv-win-bar"><span>জয়:</span><strong id="gv-win-val">০</strong></div>
        <div class="gv-controls">
          <div class="gv-bet-panel">
            <span class="gv-bet-lbl">বাজি-পয়েন্ট</span>
            <div class="gv-bet-row">
              <button class="gv-step" id="gv-bet-minus">−</button>
              <span class="gv-bet-val" id="gv-bet-val">২০</span>
              <button class="gv-step" id="gv-bet-plus">+</button>
            </div>
          </div>
          <button class="gv-start-btn" id="gv-start-btn">▶ শুরু</button>
          <div class="gv-side-btns">
            <button class="gv-chip-btn" id="gv-turbo-btn">⚡ টার্বো</button>
            <button class="gv-chip-btn" id="gv-auto-btn">↻ অটো (০)</button>
          </div>
        </div>
        <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই</footer>
      </section>

      <nav class="gv-nav" id="gv-nav">
        <button class="gv-nav-btn active" data-tab="home"><span class="gv-nav-icon">🏠</span><span class="gv-nav-label">বাড়ি</span></button>
        <button class="gv-nav-btn" data-tab="offer"><span class="gv-nav-icon">🎁</span><span class="gv-nav-label">অফার</span></button>
        <button class="gv-nav-btn" data-tab="deposit"><span class="gv-nav-pill">+ফ্রি</span><span class="gv-nav-icon">💳</span><span class="gv-nav-label">জমা</span></button>
        <button class="gv-nav-btn" data-tab="app"><span class="gv-nav-icon">📱</span><span class="gv-nav-label">APP ডাউনলোড</span></button>
        <button class="gv-nav-btn" data-tab="profile"><span class="gv-nav-icon">👤</span><span class="gv-nav-label">প্রোফাইল</span></button>
      </nav>
    </div>

    <div class="gv-modal-bg hidden" id="gv-modal">
      <div class="gv-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 id="gv-modal-title" style="color:#FACC15;"></h3>
          <button id="gv-modal-close" style="background:none;border:none;color:#FACC15;font-size:18px;cursor:pointer;">✕</button>
        </div>
        <div id="gv-modal-body" style="font-size:13px;line-height:1.55;"></div>
      </div>
    </div>
  `;

  document.getElementById('gv-modal-close').onclick = () => document.getElementById('gv-modal').classList.add('hidden');
  document.getElementById('gv-drawer-btn').onclick = () => {
    runtime.playSfx('tick');
    showModal('GAMEVERSE মাস্টার ডেমো মেনু', `
      <ul>
        <li>সম্পূর্ণ ফ্রি ডেমো সিমুলেশন — কোনো আসল টাকা নেই।</li>
        <li>মোট খেলা রাউন্ড: <strong>${bnNum(runtime.state.plays || 0)}</strong></li>
        <li>১০টি আর্কেড গেম, 3D থাম্বনেইল, সাউন্ড ইফেক্ট ও মোবাইল-স্মুথ অ্যানিমেশন।</li>
      </ul>
    `);
  };
  document.getElementById('gv-sound-btn').onclick = (e) => {
    const on = runtime.toggleSound();
    e.currentTarget.textContent = on ? '🔊' : '🔇';
    if (on) runtime.playSfx('hit');
  };
  document.getElementById('gv-reg-btn').onclick = () => {
    runtime.resetPoints();
    runtime.playSfx('hit');
    showModal('ডেমো পয়েন্ট রিসেট', '<p>আপনার ডেমো অ্যাকাউন্টে <strong>১০,০০০</strong> ফ্রি পয়েন্ট পুনরায় যুক্ত হয়েছে।</p>');
  };
  document.getElementById('gv-home-logo').onclick = () => { if (currentGame) closeGame(); else renderTab('home'); };
  document.getElementById('gv-back-btn').onclick = closeGame;
  document.getElementById('gv-rules-btn').onclick = () => {
    if (!currentGame) return;
    runtime.playSfx('tick');
    showModal(`${currentGame.title} — নিয়ম ও পে-টেবিল`, `<ul>${currentGame.rules.map(r => `<li>${r}</li>`).join('')}</ul>`);
  };

  document.querySelectorAll('.gv-nav-btn').forEach(b => {
    b.onclick = () => {
      runtime.playSfx('tick');
      document.querySelectorAll('.gv-nav-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); renderTab(b.dataset.tab);
    };
  });

  document.getElementById('gv-bet-minus').onclick = () => { if (!busy) { runtime.playSfx('tick'); betIdx = Math.max(0, betIdx - 1); document.getElementById('gv-bet-val').textContent = bnNum(BET_VALUES[betIdx]); } };
  document.getElementById('gv-bet-plus').onclick = () => { if (!busy) { runtime.playSfx('tick'); betIdx = Math.min(BET_VALUES.length - 1, betIdx + 1); document.getElementById('gv-bet-val').textContent = bnNum(BET_VALUES[betIdx]); } };
  document.getElementById('gv-turbo-btn').onclick = (e) => { runtime.playSfx('tick'); turbo = !turbo; e.currentTarget.classList.toggle('active', turbo); };
  document.getElementById('gv-auto-btn').onclick = () => {
    runtime.playSfx('tick');
    if (autoLeft > 0) autoLeft = 0;
    else { autoLeft = MAX_AUTO_ROUNDS; if (currentInst && !busy) { autoLeft--; currentInst.startRound(); } }
    syncAuto();
  };
  document.getElementById('gv-start-btn').onclick = () => { if (!busy && currentInst) currentInst.startRound(); };

  runtime.onChange(st => {
    document.getElementById('gv-points').textContent = bnNum(st.points);
    const sb = document.getElementById('gv-sound-btn');
    if (sb) sb.textContent = st.sound ? '🔊' : '🔇';
  });
  document.getElementById('gv-points').textContent = bnNum(runtime.points);
  document.getElementById('gv-bet-val').textContent = bnNum(BET_VALUES[betIdx]);
}

function syncAuto() {
  const b = document.getElementById('gv-auto-btn');
  b.textContent = `↻ অটো (${bnNum(autoLeft)})`; b.classList.toggle('active', autoLeft > 0);
}

function getFilteredGames() {
  if (page === 2) return GAME_LIST;
  if (activeCat === 'hot') return GAME_LIST.slice(0, 6);
  const matches = GAME_LIST.filter(g => g.cat === activeCat);
  return matches.length > 0 ? matches : GAME_LIST;
}

function renderTab(targetTab) {
  tab = targetTab;
  const main = document.getElementById('gv-main');

  if (tab === 'home') {
    const items = getFilteredGames();
    const catObj = CATEGORIES.find(c => c.id === activeCat) || CATEGORIES[0];
    main.innerHTML = `
      <div class="gv-hero-banner">
        <div>
          <div class="gv-hero-tag">GAMEVERSE.DEMO</div>
          <div class="gv-hero-sub">ভিআইপি সদস্যদের বিশেষ ডেমো সুবিধা</div>
          <div class="gv-hero-desc">সম্পূর্ণ ফ্রি সিমুলেশন • ১০,০০০ স্টার্টার পয়েন্ট</div>
          <span class="gv-hero-pill">ফ্রি ডেমো বোনাস • আসল টাকা নেই</span>
        </div>
        <div class="gv-vip-medal"><span style="font-size:18px;">👑</span><span style="font-size:14px;">VIP</span><span style="font-size:10px;">ডেমো</span></div>
      </div>
      <div class="gv-ticker">
        <span>🔊 মাস্টার 3D গ্রাফিক্স, সাউন্ড ও স্মুথ মোবাইল অ্যানিমেশনসহ ১০টি গেম সচল।</span>
        <span class="gv-mail-badge">✉<span>২</span></span>
      </div>
      <div class="gv-cats">
        ${CATEGORIES.map(c => `<button class="gv-cat-btn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}"><span class="gv-cat-icon">${c.icon}</span><span>${c.label}</span></button>`).join('')}
      </div>
      <div class="gv-jackpot-box">
        <div class="gv-jackpot-title">জ্যাকপট</div>
        <div class="gv-jackpot-bar" id="gv-jackpot-num">${bnFixed(jackpotVal, 2)}</div>
      </div>
      <div class="gv-sec-head">
        <div class="gv-sec-title">${catObj.icon} ${catObj.label}</div>
        <div class="gv-pager">
          <button class="gv-pager-btn" id="gv-prev-page">←</button>
          <span id="gv-page-ind">${bnNum(page)}/২</span>
          <button class="gv-pager-btn" id="gv-next-page">→</button>
        </div>
      </div>
      <div class="gv-grid" id="gv-grid"></div>
      <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই</footer>
    `;
    main.querySelectorAll('.gv-cat-btn').forEach(btn => { btn.onclick = () => { runtime.playSfx('tick'); activeCat = btn.dataset.cat; page = 1; renderTab('home'); }; });
    document.getElementById('gv-prev-page').onclick = () => { runtime.playSfx('tick'); page = page === 1 ? 2 : 1; renderTab('home'); };
    document.getElementById('gv-next-page').onclick = () => { runtime.playSfx('tick'); page = page === 2 ? 1 : 2; renderTab('home'); };
    const grid = document.getElementById('gv-grid');
    items.forEach(g => {
      const card = document.createElement('div'); card.className = 'gv-card';
      card.innerHTML = `<div class="gv-card-art"><canvas width="171" height="180"></canvas></div><div class="gv-card-ribbon"><span class="gv-card-title">${g.title}</span><button class="gv-fav-btn ${runtime.isFav(g.id) ? 'active' : ''}">★</button></div>`;
      drawCardThumbnail(card.querySelector('canvas').getContext('2d'), g);
      card.querySelector('.gv-fav-btn').onclick = (e) => { e.stopPropagation(); runtime.playSfx('tick'); runtime.toggleFav(g.id); renderTab('home'); };
      card.onclick = () => openGame(g); grid.appendChild(card);
    });
  } else if (tab === 'offer') {
    const favs = GAME_LIST.filter(g => runtime.isFav(g.id));
    main.innerHTML = `
      <div class="gv-sec-head"><div class="gv-sec-title">🎁 ফ্রি ডেমো অফার ও প্রিয় গেম</div></div>
      <div class="gv-panel"><h3>ফ্রি ডেমো রিফিল</h3><p>যেকোনো সময় আপনার ডেমো পয়েন্ট ১০,০০০-এ রিসেট করতে পারেন। এটি সম্পূর্ণ ফ্রি বিনোদন।</p><button class="gv-gold-btn" id="gv-offer-refill">+১০,০০০ ফ্রি ডেমো পয়েন্ট নিন</button></div>
      <div class="gv-panel"><h3>প্রিয় গেম (${bnNum(favs.length)}টি)</h3><p>${favs.length ? favs.map(f => f.title).join(' • ') : 'হোম থেকে ★ চেপে প্রিয় গেম যোগ করুন।'}</p></div>
      <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই</footer>
    `;
    document.getElementById('gv-offer-refill').onclick = () => { runtime.playSfx('hit'); runtime.resetPoints(); renderTab('offer'); };
  } else if (tab === 'deposit') {
    main.innerHTML = `
      <div class="gv-sec-head"><div class="gv-sec-title">💳 ডেমো পয়েন্ট ব্যালেন্স</div></div>
      <div class="gv-panel"><h3>বর্তমান ফ্রি পয়েন্ট: ${bnNum(runtime.points)}</h3><p>এই অ্যাপে কোনো আসল টাকা জমা বা উত্তোলন নেই। সব পয়েন্ট কেবল ডেমো খেলার জন্য।</p><button class="gv-gold-btn" id="gv-dep-reset">১০,০০০ ডেমো পয়েন্ট রিসেট করুন</button></div>
      <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই</footer>
    `;
    document.getElementById('gv-dep-reset').onclick = () => { runtime.playSfx('hit'); runtime.resetPoints(); renderTab('deposit'); };
  } else if (tab === 'app') {
    main.innerHTML = `
      <div class="gv-sec-head"><div class="gv-sec-title">📱 গেম নিয়ম ও APP তথ্য</div></div>
      ${GAME_LIST.map(g => `<div class="gv-panel"><h3>${g.title}</h3><p style="margin-bottom:6px;color:#A7F3D0;">${g.desc}</p><ul>${g.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>`).join('')}
      <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই</footer>
    `;
  } else if (tab === 'profile') {
    main.innerHTML = `
      <div class="gv-sec-head"><div class="gv-sec-title">👤 প্রোফাইল ও RTP যাচাই</div></div>
      <div class="gv-panel">
        <h3>সারসংক্ষেপ</h3>
        <p>মোট খেলা রাউন্ড: <strong>${bnNum(runtime.state.plays || 0)}</strong> • প্রিয় গেম: <strong>${bnNum(runtime.state.favorites.length)}</strong></p>
      </div>
      <div class="gv-panel"><h3>সেরা স্কোর</h3>${GAME_LIST.map(g => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.08);"><span>${g.title}</span><strong>${bnNum(runtime.state.best[g.id] || 0)}</strong></div>`).join('')}</div>
      <div class="gv-panel"><h3>১০ লাখ সিমুলেশন যাচাই (RTP)</h3><button class="gv-gold-btn" id="gv-audit-btn">১০,০০,০০০ সিমুলেশন চালান</button><p id="gv-audit-out" style="margin-top:8px;color:#4ADE80;font-weight:800;"></p></div>
      <footer class="gv-footer">ফ্রি খেলা, আসল টাকা নেই</footer>
    `;
    document.getElementById('gv-audit-btn').onclick = () => {
      runtime.playSfx('hit');
      const rtp = runMillionSpinAudit(LUCKY7_WEIGHTS);
      document.getElementById('gv-audit-out').textContent = `১০,০০,০০০ স্পিন গড় ফেরত: ${bnFixed(rtp, 2)}% (লক্ষ্য ~৯৫%)`;
    };
  }
}

function openGame(game) {
  if (busy) return;
  runtime.playSfx('tick');
  currentGame = game; autoLeft = 0; syncAuto();
  document.getElementById('gv-main').classList.add('hidden');
  document.getElementById('gv-nav').classList.add('hidden');
  document.getElementById('gv-game-view').classList.remove('hidden');
  document.getElementById('gv-game-title').textContent = game.title;
  document.getElementById('gv-win-val').textContent = '০';
  document.getElementById('gv-win-bar').classList.remove('glow');
  const stage = document.getElementById('gv-stage'); stage.innerHTML = '';

  const ctxApi = {
    getBet: () => BET_VALUES[betIdx], isTurbo: () => turbo, isBusy: () => busy,
    setBusy: (v) => { busy = v; document.getElementById('gv-start-btn').disabled = v; },
    trySpendBet: () => {
      const b = BET_VALUES[betIdx];
      if (!runtime.spend(b)) {
        autoLeft = 0; syncAuto();
        showModal('পয়েন্ট শেষ', `<p>খেলার জন্য পর্যাপ্ত ফ্রি পয়েন্ট নেই।</p><button class="gv-gold-btn" id="gv-mod-reset">১০,০০০ পয়েন্ট রিসেট</button>`);
        document.getElementById('gv-mod-reset').onclick = () => { runtime.resetPoints(); document.getElementById('gv-modal').classList.add('hidden'); };
        return false;
      }
      return true;
    },
    awardWin: (amt, mult) => {
      runtime.credit(amt, game.id, mult);
      document.getElementById('gv-win-val').textContent = bnNum(amt);
      document.getElementById('gv-win-bar').classList.toggle('glow', amt > 0);
    },
    onRoundComplete: () => {
      busy = false; document.getElementById('gv-start-btn').disabled = false;
      if (autoLeft > 0 && currentInst && !busy) {
        autoLeft--; syncAuto();
        setTimeout(() => { if (currentInst && !busy) currentInst.startRound(); }, turbo ? 160 : 320);
      }
    }
  };
  const mod = GAME_MODULES[game.id];
  currentInst = mod ? mod.mountGame(stage, ctxApi) : null;
}

function closeGame() {
  runtime.playSfx('tick');
  if (currentInst && typeof currentInst.onExit === 'function') currentInst.onExit();
  currentInst = null; currentGame = null; busy = false; autoLeft = 0;
  document.getElementById('gv-game-view').classList.add('hidden');
  document.getElementById('gv-main').classList.remove('hidden');
  document.getElementById('gv-nav').classList.remove('hidden');
  renderTab(tab);
}

initParticles();
buildShell();
renderTab('home');