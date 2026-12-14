const STORAGE_KEY = 'gameverse-demo-v1';
const GAME_CATALOG = [
  { id: 'color', title: 'Lucky Color Challenge', category: 'Puzzle', icon: '◉', tone: 'violet', description: 'Pick a color, reveal the random result, and build your streak. Just a lighthearted color puzzle.', duration: '1–2 min', difficulty: 'Easy', featured: true },
  { id: 'number', title: 'Number Puzzle', category: 'Logic', icon: '⌗', tone: 'blue', description: 'Use clues to find the hidden number before your attempts run out.', duration: '2–3 min', difficulty: 'Medium', featured: true },
  { id: 'wheel', title: 'Spin the Wheel', category: 'Casual', icon: '✳', tone: 'pink', description: 'A playful spinning animation that unlocks a fictional badge or demo XP.', duration: 'Under 1 min', difficulty: 'Easy', featured: true },
  { id: 'memory', title: 'Memory Match', category: 'Brain', icon: '▦', tone: 'cyan', description: 'Flip cards, find matching pairs, and train your visual memory.', duration: '2–4 min', difficulty: 'Medium', featured: true },
  { id: 'quiz', title: 'Quick Quiz', category: 'Trivia', icon: '✦', tone: 'orange', description: 'Answer five quick general-knowledge questions and collect a score.', duration: '2 min', difficulty: 'Easy', featured: true },
];
const QUIZ_QUESTIONS = [
  { q: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answer: 1, note: 'Mars looks reddish because of iron-rich dust on its surface.' },
  { q: 'How many sides does a hexagon have?', options: ['Five', 'Six', 'Seven', 'Eight'], answer: 1, note: 'A hexagon is a six-sided polygon.' },
  { q: 'Which ocean is the largest?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], answer: 2, note: 'The Pacific Ocean is the largest and deepest ocean.' },
  { q: 'What do plants absorb from the air for photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answer: 2, note: 'Plants use carbon dioxide, water, and light to make sugars.' },
  { q: 'Which instrument measures temperature?', options: ['Barometer', 'Thermometer', 'Compass', 'Ruler'], answer: 1, note: 'A thermometer measures how hot or cold something is.' },
];
const AVATARS = ['🧑‍🚀', '🦊', '🐼', '🦉', '🐯', '🐸', '🐙', '🦄'];
const DEFAULT_STATE = {
  profile: { username: 'NovaPlayer', avatar: '🧑‍🚀', xp: 245, createdAt: Date.now() },
  history: [
    { id: 'sample-1', gameId: 'memory', score: 820, xp: 24, summary: 'Matched 6 pairs in 18 moves', date: Date.now() - 1000 * 60 * 60 * 5 },
    { id: 'sample-2', gameId: 'quiz', score: 4, xp: 18, summary: 'Answered 4 of 5 questions correctly', date: Date.now() - 1000 * 60 * 60 * 28 },
    { id: 'sample-3', gameId: 'number', score: 620, xp: 20, summary: 'Found the secret number in 3 tries', date: Date.now() - 1000 * 60 * 60 * 52 },
  ],
  achievements: ['curious-mind'],
  dailyClaimed: '',
  gameOverrides: {},
};
function loadState() {
  const fallback = () => structuredClone(DEFAULT_STATE);
  const safeCount = (value, defaultValue, max = 10000000) => {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? Math.min(Math.floor(number), max) : defaultValue;
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback();
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return fallback();

    const rawProfile = saved.profile && typeof saved.profile === 'object' && !Array.isArray(saved.profile) ? saved.profile : {};
    const rawName = typeof rawProfile.username === 'string' ? rawProfile.username.trim().replace(/\s+/g, ' ') : '';
    const createdAt = Number(rawProfile.createdAt);
    const validAchievements = new Set(['first-steps', 'curious-mind', 'daily-explorer', 'five-games', 'level-three']);
    const validCategories = new Set(['Puzzle', 'Logic', 'Casual', 'Brain', 'Trivia']);
    const rawOverrides = saved.gameOverrides && typeof saved.gameOverrides === 'object' && !Array.isArray(saved.gameOverrides)
      ? saved.gameOverrides
      : {};

    const history = Array.isArray(saved.history)
      ? saved.history.slice(0, 40)
          .filter((item) => item && typeof item === 'object' && GAME_CATALOG.some((game) => game.id === item.gameId))
          .map((item, index) => {
            const date = Number(item.date);
            return {
              id: typeof item.id === 'string' && item.id.length <= 100 ? item.id : `saved-${index}`,
              gameId: item.gameId,
              score: safeCount(item.score, 0, 1000000),
              xp: safeCount(item.xp, 0, 10000),
              summary: typeof item.summary === 'string' ? item.summary.slice(0, 180) : 'Demo session completed',
              date: Number.isFinite(date) && date > 0 && date <= 8640000000000000 ? date : Date.now(),
            };
          })
      : fallback().history;

    const gameOverrides = Object.fromEntries(GAME_CATALOG.map((game) => {
      const item = rawOverrides[game.id] && typeof rawOverrides[game.id] === 'object' && !Array.isArray(rawOverrides[game.id])
        ? rawOverrides[game.id]
        : {};
      return [game.id, {
        title: typeof item.title === 'string' && item.title.trim() ? item.title.trim().slice(0, 40) : game.title,
        category: validCategories.has(item.category) ? item.category : game.category,
        description: typeof item.description === 'string' && item.description.trim() ? item.description.trim().slice(0, 180) : game.description,
      }];
    }));

    const claimedDate = typeof saved.dailyClaimed === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.dailyClaimed)
      ? saved.dailyClaimed
      : '';

    return {
      profile: {
        username: rawName.length >= 3 ? rawName.slice(0, 18) : DEFAULT_STATE.profile.username,
        avatar: AVATARS.includes(rawProfile.avatar) ? rawProfile.avatar : DEFAULT_STATE.profile.avatar,
        xp: safeCount(rawProfile.xp, DEFAULT_STATE.profile.xp),
        createdAt: Number.isFinite(createdAt) && createdAt > 0 && createdAt <= 8640000000000000
          ? createdAt
          : DEFAULT_STATE.profile.createdAt,
      },
      history,
      achievements: Array.isArray(saved.achievements)
        ? [...new Set(saved.achievements.filter((id) => validAchievements.has(id)))]
        : [...DEFAULT_STATE.achievements],
      dailyClaimed: claimedDate,
      gameOverrides,
    };
  } catch {
    return fallback();
  }
}
const data = loadState();
const state = { route: 'home', gameId: null, phase: 'intro', game: {}, search: '', category: 'All', quizTimer: null, wheelTimer: null, memoryTimer: null, roundToken: 0, toastTimer: null };
const app = document.querySelector('#app');
const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const getGame = (id) => {
  const base = GAME_CATALOG.find((game) => game.id === id);
  if (!base) return null;
  return { ...base, ...(data.gameOverrides[id] || {}) };
};
const xpLevel = (xp = data.profile.xp) => Math.floor(Math.max(0, xp) / 100) + 1;
const levelProgress = (xp = data.profile.xp) => Math.max(0, xp % 100);
const totalGames = () => data.history.filter((item) => !String(item.id).startsWith('sample-')).length;
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isDailyClaimed = () => data.dailyClaimed === todayKey();
const formatDate = (timestamp) => { const value = Number(timestamp); return Number.isFinite(value) && value > 0 && value <= 8640000000000000 ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value)) : 'Unknown date'; };
const persist = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { toast('This browser could not save your demo progress.'); } };
function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.append(el); }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function clearGameTimers() {
  if (state.quizTimer !== null) clearInterval(state.quizTimer);
  if (state.wheelTimer !== null) clearTimeout(state.wheelTimer);
  if (state.memoryTimer !== null) clearTimeout(state.memoryTimer);
  state.quizTimer = null;
  state.wheelTimer = null;
  state.memoryTimer = null;
}
function navigate(route) {
  clearGameTimers();
  state.roundToken += 1;
  state.route = route;
  if (!route.startsWith('game/')) { state.gameId = null; state.phase = 'intro'; state.game = {}; }
  if (location.hash.slice(1) !== route) location.hash = route;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function gameRoute(id) { navigate(`game/${id}`); }
function awardAchievement(id) {
  if (!data.achievements.includes(id)) {
    data.achievements.push(id);
    return true;
  }
  return false;
}
function completeGame(gameId, score, xp, summary) {
  clearGameTimers();
  state.roundToken += 1;
  let earnedXP = xp;
  const newAchievements = [];
  if (!isDailyClaimed()) {
    earnedXP += 10;
    data.dailyClaimed = todayKey();
    if (awardAchievement('daily-explorer')) newAchievements.push('Daily Explorer');
  }
  const record = { id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`, gameId, score, xp: earnedXP, summary: isDailyClaimed() && earnedXP > xp ? `${summary} · includes daily demo bonus` : summary, date: Date.now() };
  data.history.unshift(record);
  data.history = data.history.slice(0, 40);
  data.profile.xp += earnedXP;
  if (totalGames() >= 1 && awardAchievement('first-steps')) newAchievements.push('First Steps');
  if (totalGames() >= 5 && awardAchievement('five-games')) newAchievements.push('Game Explorer');
  if (xpLevel(data.profile.xp) >= 3 && awardAchievement('level-three')) newAchievements.push('Level 3');
  persist();
  state.game.result = { score, xp: earnedXP, summary: record.summary, newAchievements };
  state.phase = 'result';
  render();
}
function topbar() {
  return `<header class="topbar"><div class="topbar-left"><button class="mobile-menu" data-action="toggle-menu" aria-label="Open menu">☰</button><div class="breadcrumb">${state.route.startsWith('game/') ? 'Games / ' + safe(getGame(state.gameId)?.title || 'Game') : safe(state.route.charAt(0).toUpperCase() + state.route.slice(1))}</div></div><div class="topbar-right"><span class="demo-pill"><i></i> DEMO ONLY</span><button class="icon-button" data-action="open-help" aria-label="Help">?</button><button class="profile-chip" data-action="navigate" data-route="profile"><span class="avatar-mini">${safe(data.profile.avatar)}</span><span>${safe(data.profile.username)}</span><span class="profile-level">LV ${xpLevel()}</span></button></div></header>`;
}
function sidebar() {
  const mainNav = [['home', '⌂', 'Home'], ['games', '▣', 'Games'], ['profile', '◉', 'My profile'], ['history', '◷', 'Game history'], ['leaderboard', '♜', 'Leaderboard']];
  const infoNav = [['about', '✧', 'About GAMEVERSE'], ['help', '?', 'Help & FAQ'], ['admin', '⚙', 'Demo admin']];
  const active = (route) => state.route === route || (route === 'games' && state.route.startsWith('game/'));
  return `<aside class="sidebar"><a class="brand" href="#home"><span class="brand-mark">G<span>✦</span></span><span class="brand-copy">GAME<span>VERSE</span><small>PLAY. EXPLORE. ENJOY.</small></span></a><div class="sidebar-label">MENU</div><nav class="side-nav">${mainNav.map(([route, icon, label]) => `<button class="nav-link ${active(route) ? 'active' : ''}" data-action="navigate" data-route="${route}"><span class="nav-icon">${icon}</span><span>${label}</span>${route === 'games' ? '<span class="nav-count">05</span>' : ''}</button>`).join('')}</nav><div class="sidebar-label secondary-label">DISCOVER</div><nav class="side-nav">${infoNav.map(([route, icon, label]) => `<button class="nav-link ${active(route) ? 'active' : ''}" data-action="navigate" data-route="${route}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`).join('')}</nav><div class="sidebar-spacer"></div><div class="sidebar-demo"><div class="demo-orb">✦</div><strong>Free to play.<br/>Made for fun.</strong><p>Every score is fictional. No money, no payments, ever.</p><span class="demo-tag">100% DEMO EXPERIENCE</span></div><div class="sidebar-footer"><span>© 2026 GAMEVERSE</span><span class="status-dot"></span><span>All systems playful</span></div></aside>`;
}
function mobileNav() {
  const items = [['home', '⌂', 'Home'], ['games', '▣', 'Games'], ['leaderboard', '♜', 'Ranks'], ['profile', '◉', 'Profile']];
  return `<nav class="mobile-nav">${items.map(([route, icon, label]) => `<button class="mobile-nav-item ${state.route === route || (route === 'games' && state.route.startsWith('game/')) ? 'active' : ''}" data-action="navigate" data-route="${route}"><span>${icon}</span><small>${label}</small></button>`).join('')}</nav>`;
}
function shell(content) {
  app.innerHTML = `<div class="app-shell">${sidebar()}<main class="main-area">${topbar()}<div class="page-content">${content}</div></main>${mobileNav()}</div>`;
}
function gameCard(game, featured = false) {
  const accent = `tone-${safe(game.tone || 'violet')}`;
  return `<article class="game-card ${featured ? 'featured-card' : ''}"><div class="game-art ${accent}"><span class="game-art-orbit orbit-one"></span><span class="game-art-orbit orbit-two"></span><span class="game-art-icon">${safe(game.icon)}</span><span class="game-art-label">${featured ? 'FEATURED' : safe(game.category.toUpperCase())}</span></div><div class="game-card-body"><div class="game-card-meta"><span>${safe(game.category)}</span><span>◷ ${safe(game.duration)}</span></div><h3>${safe(game.title)}</h3><p>${safe(game.description)}</p><div class="game-card-bottom"><span class="difficulty"><i></i>${safe(game.difficulty)}</span><button class="play-button" data-action="play-game" data-game="${game.id}">Play now <span>↗</span></button></div></div></article>`;
}
function pageHeading(eyebrow, title, description, action = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}
function xpCard() {
  const pct = levelProgress();
  return `<div class="xp-card"><div class="xp-card-top"><div><span class="eyebrow light">YOUR PROGRESS</span><h3>Level ${xpLevel()} <span>Explorer</span></h3></div><div class="level-badge">${xpLevel()}<small>LVL</small></div></div><div class="xp-count"><strong>${data.profile.xp.toLocaleString()}</strong><span>DEMO XP</span></div><div class="progress-track"><span style="width:${pct}%"></span></div><div class="xp-foot"><span>${pct} / 100 XP</span><span>${100 - pct} XP to next level</span></div><p class="fiction-note">✦ XP is fictional and has no cash value.</p></div>`;
}
function homePage() {
  const recent = data.history.slice(0, 3);
  const featured = GAME_CATALOG.filter((game) => getGame(game.id).featured).slice(0, 3).map((game) => getGame(game.id));
  return `<section class="hero"><div class="hero-noise"></div><div class="hero-copy"><div class="hero-kicker"><span class="sparkle">✦</span> YOUR NEXT PLAYGROUND <span class="kicker-line"></span></div><h1>Play beyond<br/><span>the ordinary.</span></h1><p>Jump into quick challenges, sharpen your mind, and make every little win count. Your fun zone starts here.</p><div class="hero-actions"><button class="primary-button" data-action="navigate" data-route="games">Explore games <span>↗</span></button><button class="text-button" data-action="navigate" data-route="about">Discover GAMEVERSE <span>→</span></button></div><div class="hero-trust"><span><i>✓</i> Always free</span><span><i>✓</i> No payments</span><span><i>✓</i> Just for fun</span></div></div><div class="hero-visual"><div class="hero-ring ring-a"></div><div class="hero-ring ring-b"></div><div class="hero-core"><span class="core-star">✦</span><span class="core-word">GAME<br/>VERSE</span></div><div class="floating-chip chip-top"><span>⚡</span><div><b>LEVEL UP</b><small>One game at a time</small></div></div><div class="floating-chip chip-bottom"><span>🎮</span><div><b>5 MINI GAMES</b><small>Pick your next challenge</small></div></div><div class="hero-spark spark-a">✧</div><div class="hero-spark spark-b">✦</div></div><div class="hero-bottomline"><span>01 / 05</span><span class="hero-scroll">SCROLL TO EXPLORE <i>↓</i></span><span>DEMO WORLD</span></div></section><div class="demo-banner"><span class="banner-shield">ⓘ</span><div><strong>NO REAL MONEY • NO PAYMENTS • FREE ENTERTAINMENT</strong><small>GAMEVERSE is a demo-only experience. Scores and points are fictional and cannot be exchanged for anything.</small></div><span class="banner-demo">DEMO ONLY</span></div><section class="dashboard-grid"><div class="section-main"><div class="section-title-row"><div><div class="eyebrow">PICK YOUR EXPERIENCE</div><h2>Featured games <span class="title-dot">.</span></h2></div><button class="view-link" data-action="navigate" data-route="games">View all games <span>→</span></button></div><div class="featured-grid">${featured.map((game) => gameCard(game, true)).join('')}</div><div class="section-title-row popular-heading"><div><div class="eyebrow">YOUR ACTIVITY</div><h2>Recently played</h2></div><button class="view-link" data-action="navigate" data-route="history">See history <span>→</span></button></div>${recent.length ? `<div class="recent-list">${recent.map(historyRow).join('')}</div>` : emptyState('◷', 'No games played yet', 'Your game sessions will appear here.')}</div><aside class="dashboard-aside">${xpCard()}<div class="daily-card"><div class="daily-top"><span class="daily-icon">✦</span><span class="daily-tag">DAILY CHALLENGE</span></div><h3>A little fun<br/>goes a long way.</h3><p>Play any mini game today and collect a bonus demo badge.</p><div class="daily-reward"><span>🏅</span><div><b>Daily Explorer</b><small>+10 demo XP · Fictional</small></div></div><button class="daily-button" data-action="daily-challenge" ${isDailyClaimed() ? 'disabled' : ''}>${isDailyClaimed() ? 'Completed today ✓' : 'Start a game'} <span>↗</span></button></div><div class="mini-leader-card"><div class="mini-title"><b>Top explorers</b><button data-action="navigate" data-route="leaderboard">All ranks →</button></div>${leaderboardEntries().slice(0, 3).map((entry, i) => `<div class="mini-rank"><span class="rank-number">0${i + 1}</span><span class="mini-avatar">${safe(entry.avatar)}</span><span class="mini-player">${safe(entry.name)}</span><b>${entry.score.toLocaleString()} <small>PTS</small></b></div>`).join('')}</div></aside></section><section class="category-strip"><div><div class="eyebrow">FIND YOUR FLOW</div><h2>Every mood, a new game.</h2></div><div class="category-pills"><button data-action="set-category" data-category="Puzzle">◉ Puzzle</button><button data-action="set-category" data-category="Logic">⌗ Logic</button><button data-action="set-category" data-category="Brain">▦ Brain</button><button data-action="set-category" data-category="Trivia">✦ Trivia</button><button data-action="set-category" data-category="Casual">✳ Casual</button></div></section><footer class="site-footer"><span>GAMEVERSE <b>✦</b> PLAY. EXPLORE. ENJOY.</span><span>Free demo entertainment · No monetary features</span><button data-action="navigate" data-route="terms">Terms & privacy</button></footer>`;
}
function leaderboardEntries() {
  const entries = [
    { name: 'PixelPilot', avatar: '🦊', score: 18420, xp: 1280 },
    { name: 'LunaQuest', avatar: '🐼', score: 16250, xp: 1120 },
    { name: 'ArcadeAce', avatar: '🦉', score: 14880, xp: 960 },
    { name: 'SkyRunner', avatar: '🐯', score: 12760, xp: 810 },
    { name: 'NovaStar', avatar: '🐸', score: 10940, xp: 740 },
  ];
  const playerScore = data.history.filter((item) => !String(item.id).startsWith('sample-')).reduce((sum, item) => sum + Number(item.score || 0), 0);
  entries.push({ name: data.profile.username, avatar: data.profile.avatar, score: playerScore, xp: data.profile.xp, user: true });
  const seen = new Set();
  return entries.sort((a, b) => b.score - a.score).filter((entry) => { const key = entry.name.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; });
}
function historyRow(item) {
  const game = getGame(item.gameId) || GAME_CATALOG[0];
  return `<div class="history-row"><span class="history-game-icon tone-${safe(game.tone)}">${safe(game.icon)}</span><div class="history-info"><strong>${safe(game.title)}</strong><small>${safe(item.summary)}</small></div><div class="history-score"><b>${Number(item.score).toLocaleString()}</b><small>SCORE</small></div><div class="history-xp">+${Number(item.xp)} XP</div><time>${formatDate(item.date)}</time></div>`;
}
function emptyState(icon, title, text) { return `<div class="empty-state"><span>${icon}</span><strong>${title}</strong><p>${text}</p></div>`; }
function gamesPage() {
  const categories = ['All', 'Puzzle', 'Logic', 'Casual', 'Brain', 'Trivia'];
  const filtered = GAME_CATALOG.map((game) => getGame(game.id)).filter((game) => (state.category === 'All' || game.category === state.category) && `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(state.search.toLowerCase()));
  return `${pageHeading('THE GAME LIBRARY', 'Find your next <span>challenge.</span>', 'Five original mini games. One place to explore, learn, and enjoy.', '<span class="heading-counter">05 <small>GAMES</small></span>')}<div class="library-toolbar"><div class="search-box"><span>⌕</span><input id="game-search" type="search" placeholder="Search games..." value="${safe(state.search)}" aria-label="Search games"/><kbd>⌘ K</kbd></div><div class="filter-pills">${categories.map((category) => `<button class="filter-pill ${state.category === category ? 'active' : ''}" data-action="set-category" data-category="${category}">${category}</button>`).join('')}</div></div><div class="library-intro"><span>SHOWING <b>${filtered.length.toString().padStart(2, '0')}</b> GAMES</span><span>ALL GAMES ARE FREE · DEMO ONLY</span></div>${filtered.length ? `<div class="games-grid">${filtered.map((game) => gameCard(game)).join('')}</div>` : emptyState('⌕', 'No games found', 'Try another search or choose a different category.')}<div class="library-footnote">✦ Your progress is saved locally in this browser. Demo XP has no cash value.</div>`;
}
function profilePage() {
  const achievements = [
    ['first-steps', '🚀', 'First Steps', 'Complete your first game'],
    ['curious-mind', '🧠', 'Curious Mind', 'Your profile is ready to explore'],
    ['daily-explorer', '☀️', 'Daily Explorer', 'Complete a game today'],
    ['five-games', '🧭', 'Game Explorer', 'Complete five game sessions'],
    ['level-three', '🌟', 'Level 3', 'Reach player level three'],
  ];
  return `${pageHeading('PLAYER PROFILE', 'Your player <span>card.</span>', 'A little snapshot of your GAMEVERSE journey. Everything here is demo-only.')}<div class="profile-layout"><section class="profile-main-card"><div class="profile-cover"><span class="cover-orb orb-left"></span><span class="cover-orb orb-right"></span><span class="profile-cover-tag">DEMO PLAYER</span></div><div class="profile-details"><div class="big-avatar">${safe(data.profile.avatar)}</div><div class="profile-name-line"><div><h2>${safe(data.profile.username)}</h2><p>GAMEVERSE Explorer · Joined ${new Date(data.profile.createdAt).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</p></div><span class="level-chip">LEVEL ${xpLevel()}</span></div><form id="profile-form" class="profile-edit-form"><label for="username">Display name</label><div class="edit-name-row"><input id="username" name="username" maxlength="18" minlength="3" value="${safe(data.profile.username)}" required/><button class="small-action" type="submit">Save name</button></div><label>Choose your avatar</label><div class="avatar-picker">${AVATARS.map((avatar) => `<button type="button" class="avatar-option ${data.profile.avatar === avatar ? 'selected' : ''}" data-action="choose-avatar" data-avatar="${avatar}" aria-label="Choose avatar ${avatar}">${avatar}</button>`).join('')}</div></form></div><div class="profile-stats"><div><b>${data.profile.xp.toLocaleString()}</b><span>DEMO XP</span></div><div><b>${totalGames()}</b><span>GAMES PLAYED</span></div><div><b>${data.achievements.length}</b><span>BADGES EARNED</span></div></div></section><aside class="profile-side">${xpCard()}<div class="achievement-card"><div class="section-title-row compact"><div><div class="eyebrow">YOUR COLLECTION</div><h3>Achievements</h3></div><span class="achievement-count">${data.achievements.length}/5</span></div><div class="achievement-list">${achievements.map(([id, icon, name, desc]) => `<div class="achievement-item ${data.achievements.includes(id) ? 'unlocked' : 'locked'}"><span class="achievement-icon">${icon}</span><div><b>${name}</b><small>${desc}</small></div><span class="achievement-status">${data.achievements.includes(id) ? '✓' : '· · ·'}</span></div>`).join('')}</div></div><div class="privacy-mini"><span>🔒</span><p>Your demo profile and game history stay in this browser. No phone number or financial details are requested.</p></div></aside></div>`;
}
function historyPage() {
  return `${pageHeading('YOUR JOURNEY', 'Game <span>history.</span>', 'Every session, every score. Your demo adventures in one place.')}<div class="history-summary"><div><span class="summary-icon">▣</span><div><b>${totalGames()}</b><small>SESSIONS PLAYED</small></div></div><div><span class="summary-icon purple">✦</span><div><b>${data.profile.xp.toLocaleString()}</b><small>TOTAL DEMO XP</small></div></div><div><span class="summary-icon cyan">◈</span><div><b>${data.achievements.length}</b><small>BADGES UNLOCKED</small></div></div></div><section class="history-panel"><div class="history-panel-head"><div><h2>Recent sessions</h2><p>Your latest game activity</p></div><span class="demo-pill">DEMO HISTORY</span></div>${data.history.length ? `<div class="history-list">${data.history.map(historyRow).join('')}</div>` : emptyState('◷', 'No sessions yet', 'Play a mini game and your session will appear here.')}<div class="history-panel-foot"><span>ⓘ Scores and XP are fictional demo records.</span><button class="text-button" data-action="navigate" data-route="games">Play a game →</button></div></section>`;
}
function leaderboardPage() {
  const entries = leaderboardEntries();
  const userPosition = entries.findIndex((entry) => entry.user) + 1;
  return `${pageHeading('COMMUNITY BOARD', 'The explorer <span>list.</span>', 'A friendly leaderboard based only on fictional game scores. No prizes or monetary rewards.')}<div class="leaderboard-wrap"><div class="leaderboard-hero"><div><span class="leaderboard-kicker">✦ THE DEMO LEAGUE</span><h2>Play for the<br/><span>joy of it.</span></h2><p>Climb the list by earning higher scores in free demo games.</p></div><div class="podium-art"><div class="podium-glow"></div><div class="podium-person second">🐼<small>02</small></div><div class="podium-person first">🦊<small>01</small></div><div class="podium-person third">🦉<small>03</small></div><span class="podium-star">✦</span></div></div><div class="leaderboard-table"><div class="leaderboard-table-head"><span>RANK / PLAYER</span><span>LEVEL</span><span>DEMO SCORE</span></div>${entries.map((entry, index) => `<div class="leaderboard-entry ${entry.user ? 'current-user' : ''}"><div class="rank-player"><span class="rank-medal ${index < 3 ? `medal-${index + 1}` : ''}">${index + 1 < 10 ? `0${index + 1}` : index + 1}</span><span class="leader-avatar">${safe(entry.avatar)}</span><div><b>${safe(entry.name)} ${entry.user ? '<em>YOU</em>' : ''}</b><small>${entry.user ? 'Your demo profile' : 'GAMEVERSE Explorer'}</small></div></div><span class="table-level">LV ${xpLevel(entry.xp)}</span><strong class="table-xp">${entry.score.toLocaleString()} <small>PTS</small></strong></div>`).join('')}</div><div class="leaderboard-note">ⓘ This is a sample demo leaderboard. All names, ranks, and scores are fictional. There are no prizes.</div><div class="your-rank-card"><span class="your-rank-icon">♜</span><div><b>Your current position</b><small>Keep exploring to move up the demo list.</small></div><strong>#${userPosition}</strong></div></div>`;
}
function aboutPage() {
  return `${pageHeading('A LITTLE ABOUT US', 'Welcome to <span>GAMEVERSE.</span>', 'A digital playground for curious minds, quick breaks, and feel-good challenges.')}<section class="about-hero"><div class="about-art"><div class="about-logo">G<span>✦</span></div><div class="about-orbit one"></div><div class="about-orbit two"></div><span class="about-float float-one">🎮</span><span class="about-float float-two">✧</span><span class="about-float float-three">⚡</span></div><div class="about-copy"><div class="eyebrow">PLAY. EXPLORE. ENJOY.</div><h2>Small games.<br/><span>Big smiles.</span></h2><p>GAMEVERSE is a free, demo-only gaming and entertainment website. We bring together quick puzzles, memory games, trivia, and playful experiences in one welcoming space.</p><p>Our goal is simple: make learning and light entertainment easy to access. Play at your own pace, enjoy the challenge, and celebrate your progress.</p><div class="about-points"><span>✓ Always free</span><span>✓ Fictional demo XP</span><span>✓ No financial features</span></div></div></section><div class="values-grid"><article><span>01</span><b>Fun first</b><p>Every game is designed for enjoyment, curiosity, and a little mental exercise.</p></article><article><span>02</span><b>Safe by design</b><p>No betting, deposits, withdrawals, cash prizes, or payment tools exist on this platform.</p></article><article><span>03</span><b>Your pace</b><p>Short, accessible experiences that work on mobile, tablet, and desktop.</p></article></div><div class="about-disclaimer"><span>ⓘ</span><div><b>Important demo notice</b><p>Points, levels, badges, and leaderboard scores are fictional, non-transferable, and have no cash or monetary value. GAMEVERSE does not provide gambling or financial services.</p></div><span class="demo-pill">DEMO ONLY</span></div>`;
}
const FAQS = [
  ['Is GAMEVERSE free?', 'Yes. GAMEVERSE is a free entertainment demo. There are no subscriptions, deposits, payments, or purchase requirements.'],
  ['Can demo XP be exchanged for money or prizes?', 'No. Demo XP, scores, and badges are fictional, non-transferable, and have no monetary value. They cannot be redeemed for cash or prizes.'],
  ['Does GAMEVERSE include betting or gambling?', 'No. The platform contains only free mini games and learning-style challenges. There are no wagers, betting odds, stakes, cash-outs, or gambling mechanics.'],
  ['Where is my profile and history saved?', 'Your demo profile and game history are stored locally in this browser using local storage. Clearing browser data may remove that progress.'],
  ['Does the website ask for payment or phone details?', 'No. GAMEVERSE does not request phone numbers, bank details, payment credentials, or other financial information.'],
  ['Can I play on a phone?', 'Yes. The interface is responsive and supports mobile, tablet, and desktop screens.'],
];
function helpPage() {
  return `${pageHeading('WE ARE HERE TO HELP', 'Questions? <span>We got you.</span>', 'A few quick answers about your GAMEVERSE experience.')}<div class="help-layout"><section class="faq-panel"><div class="faq-heading"><div><div class="eyebrow">HELP CENTER</div><h2>Frequently asked questions</h2></div><span class="faq-count">06 TOPICS</span></div><div class="faq-list">${FAQS.map(([q, a], i) => `<details class="faq-item" ${i === 0 ? 'open' : ''}><summary><span class="faq-number">0${i + 1}</span><b>${q}</b><span class="faq-chevron">＋</span></summary><p>${a}</p></details>`).join('')}</div></section><aside class="help-side"><div class="help-contact-card"><span class="help-bubble">✦</span><div class="eyebrow">NEED A QUICK GUIDE?</div><h3>Let's keep<br/>it simple.</h3><p>Explore the About page for our platform promise, or read the policies for more details.</p><button class="primary-button full" data-action="navigate" data-route="about">About GAMEVERSE →</button></div><div class="help-policy-links"><b>Platform information</b><button data-action="navigate" data-route="privacy">Privacy policy <span>↗</span></button><button data-action="navigate" data-route="terms">Terms of use <span>↗</span></button></div></aside></div>`;
}
function policyPage(type) {
  const privacy = type === 'privacy';
  const title = privacy ? 'Your privacy, <span>kept simple.</span>' : 'Clear rules. <span>Good games.</span>';
  const sections = privacy ? [
    ['1. Information we use', 'GAMEVERSE is a client-side demo. It does not ask for your phone number, address, payment details, bank information, or other financial credentials. Your display name and avatar are used only to personalize the local demo experience.'],
    ['2. Local storage', 'Demo profile settings, fictional XP, badges, and game history are saved in your browser local storage. This data is not sent to a GAMEVERSE server by this project. You can clear it by resetting the demo data in your browser.'],
    ['3. No financial processing', 'GAMEVERSE has no payment gateway, wallet, deposit, withdrawal, cash-conversion, or financial transaction features.'],
    ['4. Children and families', 'The platform is designed as a general entertainment demo. Younger players should use online services with the guidance of a parent or trusted adult.'],
    ['5. Changes', 'This sample policy describes the included demo project. Any future published version should update this notice to match its actual hosting, storage, and data practices.'],
  ] : [
    ['1. Demo-only purpose', 'GAMEVERSE is provided only for free entertainment and educational game simulation. Use the games for fun, practice, and learning.'],
    ['2. Fictional points and scores', 'All XP, levels, badges, ranks, and scores are fictional, non-transferable demo values. They have no cash value and cannot be redeemed, sold, exchanged, or used as payment.'],
    ['3. No gambling or payments', 'The platform does not offer betting, wagering, casino play, stakes, odds, cash-outs, deposits, withdrawals, payment gateways, or financial services.'],
    ['4. Fair play and respectful use', 'Use the website responsibly. Do not attempt to disrupt the demo, misuse its content, or misrepresent fictional results as real-world rewards.'],
    ['5. Demo availability', 'This is a sample project. Features may change as the demo is developed. No account or game progress is guaranteed across devices or browser resets.'],
  ];
  return `${pageHeading(privacy ? 'PRIVACY' : 'TERMS OF USE', title, privacy ? 'A transparent look at how this browser-based demo handles information.' : 'A simple guide to the free, non-monetary GAMEVERSE experience.')}<article class="policy-document"><div class="policy-updated">LAST UPDATED: DECEMBER 14, 2026 <span class="demo-pill">DEMO PROJECT</span></div><div class="policy-lead">${privacy ? 'Your privacy matters. This version of GAMEVERSE keeps its demo progress in your browser and does not include financial data collection.' : 'By using GAMEVERSE, you understand that it is a free demo experience and that all scores and points are fictional.'}</div>${sections.map(([heading, body]) => `<section><h3>${heading}</h3><p>${body}</p></section>`).join('')}<div class="policy-end">Questions? Visit the <button class="inline-link" data-action="navigate" data-route="help">Help Center</button>.</div></article>`;
}
function adminPage() {
  return `${pageHeading('DEMO CONFIGURATION', 'Game <span>manager.</span>', 'Optional local-only tools to edit demo game titles, descriptions, categories, and visual labels. No accounts or financial controls.')}<div class="admin-warning"><span>ⓘ</span><p><b>Local demo admin panel</b>Changes are saved only in this browser. This is not a secure production administration system and does not connect to a server.</p><span class="demo-pill">NO FINANCIAL CONTROLS</span></div><div class="admin-list">${GAME_CATALOG.map((base) => { const game = getGame(base.id); return `<form class="admin-game-form" data-game-form="${game.id}"><div class="admin-game-head"><span class="history-game-icon tone-${safe(game.tone)}">${safe(game.icon)}</span><div><b>${safe(base.title)}</b><small>Game ID: ${base.id}</small></div><span class="admin-edit-label">EDITABLE</span></div><div class="admin-fields"><label>Game title<input name="title" maxlength="40" value="${safe(game.title)}" required/></label><label>Category<select name="category">${['Puzzle', 'Logic', 'Casual', 'Brain', 'Trivia'].map((cat) => `<option ${game.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}</select></label><label class="wide-field">Description<textarea name="description" maxlength="180" rows="2" required>${safe(game.description)}</textarea></label></div><div class="admin-form-foot"><span>Demo settings only</span><button class="small-action" type="submit">Save changes</button></div></form>`; }).join('')}</div><div class="admin-reset-row"><div><b>Restore original game details</b><small>Reset only the game text and category overrides in this browser.</small></div><button class="outline-button" data-action="reset-games">Reset game content</button></div>`;
}
function gameInstructions(game) {
  const tips = {
    color: ['Choose one of the four colors below.', 'A random color will be revealed.', 'Match the result to earn a small demo XP bonus.'],
    number: ['A secret number between 1 and 20 is waiting.', 'Enter a guess and use the higher/lower hints.', 'Find it within five attempts to earn more demo XP.'],
    wheel: ['Press the spin button to start the visual animation.', 'The wheel lands on a fictional badge or demo XP.', 'There are no prizes, purchases, or monetary rewards.'],
    memory: ['Flip two cards at a time to find matching symbols.', 'Matched pairs stay open; mismatches flip back.', 'Match all six pairs with as few moves as you can.'],
    quiz: ['Answer five general-knowledge questions.', 'Each question has a short countdown.', 'Earn points for correct answers and review the explanations.'],
  }[game.id];
  return `<div class="instruction-list">${tips.map((tip, i) => `<div><span>0${i + 1}</span><p>${tip}</p></div>`).join('')}</div>`;
}
function gameIntro(game) {
  return `<div class="game-screen"><div class="game-breadcrumb"><button data-action="navigate" data-route="games">← All games</button><span>/</span><span>${safe(game.category)}</span></div><div class="game-intro-layout"><section class="game-intro-main"><div class="game-intro-art tone-${safe(game.tone)}"><span class="intro-art-orbit"></span><span class="intro-art-icon">${safe(game.icon)}</span><span class="intro-art-tag">DEMO ONLY</span></div><div class="eyebrow">${safe(game.category.toUpperCase())} · ${safe(game.difficulty.toUpperCase())}</div><h1>${safe(game.title)}</h1><p class="game-description">${safe(game.description)}</p><div class="game-meta-pills"><span>◷ ${safe(game.duration)}</span><span>✦ Free to play</span><span>◎ Demo XP only</span></div><button class="primary-button start-game-button" data-action="start-game" data-game="${game.id}">Start playing <span>↗</span></button><div class="game-safety-note">ⓘ No money, payments, betting, or real-world rewards. All outcomes and scores are part of a free demo.</div></section><aside class="game-instructions"><div class="eyebrow">HOW TO PLAY</div><h3>Quick instructions</h3>${gameInstructions(game)}<div class="how-xp"><span>✦</span><div><b>Demo XP</b><small>Fictional points used only for your in-browser progress.</small></div></div></aside></div></div>`;
}
function gameHeader(game, label = 'GAME IN PROGRESS') {
  return `<div class="game-play-head"><div><span class="eyebrow">${label}</span><h2>${safe(game.title)}</h2></div><span class="demo-pill">DEMO ONLY</span></div>`;
}
function colorGame() {
  const colors = [{ name: 'Violet', value: '#9b7cff' }, { name: 'Aqua', value: '#39c9e8' }, { name: 'Coral', value: '#ff8a78' }, { name: 'Lime', value: '#b5df69' }];
  return `${gameHeader(getGame('color'))}<div class="play-panel color-panel"><div class="play-instruction"><span class="step-count">01 / 01</span><h3>Which color will appear?</h3><p>Pick one color. The game will reveal a random result—no stakes, just a playful challenge.</p></div><div class="color-options">${colors.map((c) => `<button class="color-choice" data-action="choose-color" data-color="${c.name}" style="--swatch:${c.value}" ${state.game.choice ? 'disabled' : ''}><span></span><b>${c.name}</b></button>`).join('')}</div>${state.game.choice ? `<div class="color-result"><div class="result-swatch" style="--swatch:${colors.find((c) => c.name === state.game.resultColor)?.value}"></div><div><span class="eyebrow">RANDOM RESULT</span><h3>${safe(state.game.resultColor)}</h3><p>${state.game.match ? 'Nice match! You picked the color correctly.' : `You picked ${safe(state.game.choice)}. Try another round for fun!`}</p></div></div><button class="primary-button" data-action="finish-color">See my result →</button>` : '<div class="game-tip">✦ You get one pick per round. Every result is randomly generated.</div>'}</div>`;
}
function numberGame() {
  const attempts = state.game.attempts || [];
  const done = state.game.done;
  return `${gameHeader(getGame('number'))}<div class="play-panel number-panel"><div class="number-topline"><span class="step-count">FIND THE NUMBER · 1–20</span><span class="attempt-counter">${Math.max(0, 5 - attempts.length)} guesses left</span></div><div class="number-secret">${done ? state.game.secret : '?'}<small>${done ? 'SECRET NUMBER' : 'HIDDEN NUMBER'}</small></div><p class="number-prompt">${done ? (state.game.won ? 'You found it!' : 'Round complete!') : 'Enter your guess and follow the hints.'}</p>${!done ? `<form id="number-form" class="number-input-row"><input name="guess" type="number" min="1" max="20" placeholder="1 – 20" required aria-label="Your number guess"/><button class="primary-button" type="submit">Guess <span>→</span></button></form>` : `<div class="number-final-note">${state.game.won ? '✦ Brilliant logic! You solved the puzzle.' : `The hidden number was ${state.game.secret}. Give it another try!`}</div><div class="number-done-actions"><button class="primary-button" data-action="finish-number">See my result →</button><button class="outline-button" data-action="restart-game" data-game="number">Play again ↻</button></div>`}<div class="guess-history">${attempts.map((entry) => `<span class="guess-chip ${entry.hint}">${entry.value} <small>${entry.hint === 'higher' ? '↑' : entry.hint === 'lower' ? '↓' : '✓'}</small></span>`).join('') || '<span class="guess-placeholder">Your guesses will appear here</span>'}</div><div class="game-tip">↑ Higher · ↓ Lower · ✓ Correct. Five attempts available.</div></div>`;
}
function wheelGame() {
  const segments = ['+8 XP', '+6 XP', '+10 XP', '+12 XP', '+5 XP', '+9 XP'];
  return `${gameHeader(getGame('wheel'))}<div class="play-panel wheel-panel"><div class="play-instruction"><span class="step-count">A LITTLE RANDOM FUN</span><h3>${state.game.spinning ? 'The wheel is spinning…' : state.game.reward ? 'A little something for your profile!' : 'Give it a spin.'}</h3><p>${state.game.reward ? `You unlocked ${safe(state.game.reward.label)}. ${state.game.reward.xp} fictional demo XP added to your profile.` : 'Spin the decorative wheel to reveal a fictional badge or demo XP. No prizes or monetary rewards.'}</p></div><div class="wheel-stage"><div class="wheel-pointer">▼</div><div class="wheel-wheel ${state.game.spinning ? 'spinning' : ''} ${state.game.reward ? 'landed' : ''}" style="--wheel-rotation:${state.game.rotation || 0}deg"><div class="wheel-center">✦</div>${segments.map((item, i) => `<span class="wheel-label label-${i}">${safe(item)}</span>`).join('')}</div></div>${state.game.reward ? `<div class="wheel-reward"><span>${state.game.reward.icon}</span><div><b>${safe(state.game.reward.label)}</b><small>Fictional demo reward · No cash value</small></div></div><button class="primary-button" data-action="finish-wheel">Collect demo result →</button>` : `<button class="primary-button wheel-spin-button" data-action="spin-wheel" ${state.game.spinning ? 'disabled' : ''}>${state.game.spinning ? 'Spinning…' : 'Spin the wheel ↻'}</button>`}<div class="game-tip">The wheel is decorative. It only awards fictional badges or demo XP.</div></div>`;
}
const MEMORY_SYMBOLS = ['☀', '☾', '✿', '♢', '⚡', '☁'];
function memoryGame() {
  const cards = state.game.cards || [];
  const complete = state.game.matches === 6;
  return `${gameHeader(getGame('memory'))}<div class="play-panel memory-panel"><div class="memory-stats"><div><b>${state.game.moves || 0}</b><small>MOVES</small></div><div><b>${state.game.matches || 0}<small>/6</small></b><small>PAIRS FOUND</small></div><div><b>${Math.max(0, 6 - (state.game.matches || 0))}</b><small>LEFT</small></div></div>${complete ? `<div class="memory-complete"><span>🏆</span><h3>All pairs matched!</h3><p>You completed the board in ${state.game.moves} moves. Great memory work.</p><button class="primary-button" data-action="finish-memory">See results →</button></div>` : `<div class="memory-grid">${cards.map((card, i) => `<button class="memory-card ${card.open ? 'flipped' : ''} ${card.matched ? 'matched' : ''}" data-action="flip-card" data-index="${i}" aria-label="Memory card ${i + 1}" ${card.open || card.matched || state.game.locked ? 'disabled' : ''}><span class="card-back">✦</span><span class="card-face">${card.symbol}</span></button>`).join('')}</div>`}<div class="game-tip">Find all six matching pairs. Fewer moves earn a higher demo score.</div></div>`;
}
function quizGame() {
  const index = state.game.index || 0;
  const question = QUIZ_QUESTIONS[index];
  if (state.game.finished) {
    return `${gameHeader(getGame('quiz'), 'QUIZ COMPLETE')}<div class="play-panel quiz-panel"><div class="quiz-final"><span class="quiz-final-icon">✦</span><div class="eyebrow">YOUR QUIZ RESULT</div><h2>${state.game.correct} <small>/ 5</small></h2><p>Correct answers</p><div class="quiz-review">${QUIZ_QUESTIONS.map((q, i) => `<div class="review-item"><span class="review-status ${state.game.answers[i] === q.answer ? 'right' : 'wrong'}">${state.game.answers[i] === q.answer ? '✓' : '×'}</span><div><b>${safe(q.q)}</b><small>${safe(q.note)}</small></div></div>`).join('')}</div><button class="primary-button" data-action="finish-quiz">See score summary →</button></div></div>`;
  }
  return `${gameHeader(getGame('quiz'))}<div class="play-panel quiz-panel"><div class="quiz-progress"><div><span>QUESTION ${index + 1} OF 5</span><b>${state.game.correct || 0} correct</b></div><div class="quiz-progress-track"><span style="width:${(index / 5) * 100}%"></span></div></div><div class="quiz-timer"><span>⏱</span> ${state.game.seconds ?? 12}s</div><div class="quiz-question"><div class="eyebrow">QUICK KNOWLEDGE CHECK</div><h3>${safe(question.q)}</h3><div class="quiz-options">${question.options.map((option, i) => `<button class="quiz-option" data-action="answer-quiz" data-answer="${i}"><span>${String.fromCharCode(65 + i)}</span>${safe(option)}<i>↗</i></button>`).join('')}</div></div><div class="game-tip">One point for each correct answer. A fresh timer starts for each question.</div></div>`;
}
function gameResult(game) {
  const result = state.game.result || { score: 0, xp: 0, summary: 'Round completed.' };
  return `${gameHeader(game, 'ROUND COMPLETE')}<div class="result-panel"><div class="result-confetti">✦</div><span class="eyebrow">NICE PLAYING, ${safe(data.profile.username.toUpperCase())}</span><h2>Round <span>complete.</span></h2><p>${safe(result.summary)}</p><div class="result-score-grid"><div><span>${Number(result.score).toLocaleString()}</span><small>DEMO SCORE</small></div><div><span>+${result.xp}</span><small>DEMO XP EARNED</small></div><div><span>LV ${xpLevel()}</span><small>YOUR LEVEL</small></div></div>${result.newAchievements?.length ? `<div class="new-badges"><b>✦ New achievement unlocked</b><span>${result.newAchievements.map(safe).join(' · ')}</span></div>` : ''}<div class="result-disclaimer">ⓘ All points and scores are fictional and have no monetary value.</div><div class="result-actions"><button class="primary-button" data-action="restart-game" data-game="${game.id}">Play again ↻</button><button class="outline-button" data-action="navigate" data-route="games">Explore other games</button></div></div>`;
}
function gamePage(id) {
  const game = getGame(id);
  if (!game) return `${pageHeading('NOT FOUND', 'Game not <span>found.</span>', 'This mini game is not available.')}<button class="primary-button" data-action="navigate" data-route="games">Back to games</button>`;
  state.gameId = id;
  let content;
  if (state.phase === 'intro') content = gameIntro(game);
  else if (state.phase === 'playing') content = id === 'color' ? colorGame() : id === 'number' ? numberGame() : id === 'wheel' ? wheelGame() : id === 'memory' ? memoryGame() : quizGame();
  else content = gameResult(game);
  return content;
}
function render() {
  if (state.route.startsWith('game/')) {
    shell(gamePage(state.route.split('/')[1]));
    return;
  }
  const pages = { home: homePage, games: gamesPage, profile: profilePage, history: historyPage, leaderboard: leaderboardPage, about: aboutPage, help: helpPage, privacy: () => policyPage('privacy'), terms: () => policyPage('terms'), admin: adminPage };
  shell((pages[state.route] || homePage)());
}
function startGame(id) {
  clearGameTimers();
  state.roundToken += 1;
  state.gameId = id;
  state.phase = 'playing';
  state.game = {};
  if (id === 'number') state.game.secret = Math.floor(Math.random() * 20) + 1;
  if (id === 'memory') {
    state.game.cards = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((symbol, i) => ({ symbol, key: `${i}-${Math.random()}` })).sort(() => Math.random() - 0.5).map((card) => ({ ...card, open: false, matched: false }));
    state.game.moves = 0; state.game.matches = 0; state.game.locked = false;
  }
  if (id === 'quiz') { state.game.index = 0; state.game.correct = 0; state.game.seconds = 12; state.game.answers = []; startQuizTimer(); }
  render();
}
function startQuizTimer() {
  clearGameTimers();
  state.quizTimer = setInterval(() => {
    if (state.route !== 'game/quiz' || state.phase !== 'playing' || state.game.finished) { clearGameTimers(); return; }
    state.game.seconds -= 1;
    if (state.game.seconds <= 0) submitQuizAnswer(-1);
    else {
      const timer = document.querySelector('.quiz-timer');
      if (timer) timer.innerHTML = `<span>⏱</span> ${state.game.seconds}s`;
      if (state.game.seconds <= 4 && timer) timer.classList.add('urgent');
    }
  }, 1000);
}
function submitQuizAnswer(answer) {
  const index = state.game.index;
  if (state.game.finished || state.game.answers.length > index) return;
  const correctAnswer = QUIZ_QUESTIONS[index].answer;
  state.game.answers[index] = answer;
  if (answer === correctAnswer) state.game.correct += 1;
  if (index >= QUIZ_QUESTIONS.length - 1) {
    state.game.finished = true;
    clearGameTimers();
  } else {
    state.game.index += 1;
    state.game.seconds = 12;
  }
  render();
  if (!state.game.finished) startQuizTimer();
}
function handleClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action === 'navigate') navigate(button.dataset.route);
  if (action === 'toggle-menu') document.querySelector('.sidebar')?.classList.toggle('mobile-open');
  if (action === 'play-game') gameRoute(button.dataset.game);
  if (action === 'open-help') navigate('help');
  if (action === 'start-game') startGame(button.dataset.game);
  if (action === 'set-category') { state.category = button.dataset.category; state.route = 'games'; if (location.hash !== '#games') location.hash = 'games'; render(); }
  if (action === 'choose-avatar') { data.profile.avatar = button.dataset.avatar; persist(); render(); toast('Avatar updated.'); }
  if (action === 'daily-challenge') { navigate('games'); toast('Choose any mini game to begin today’s challenge.'); }
  if (action === 'restart-game') startGame(button.dataset.game);
  if (action === 'choose-color') {
    const resultColor = ['Violet', 'Aqua', 'Coral', 'Lime'][Math.floor(Math.random() * 4)];
    state.game.choice = button.dataset.color; state.game.resultColor = resultColor; state.game.match = state.game.choice === resultColor; render();
  }
  if (action === 'finish-number') { const tries = state.game.attempts.length; const score = state.game.won ? Math.max(400, 1000 - (tries - 1) * 120) : 100; const xp = state.game.won ? Math.max(8, 22 - tries * 2) : 4; completeGame('number', score, xp, state.game.won ? `Found the secret number in ${tries} ${tries === 1 ? 'try' : 'tries'}` : `Used all five attempts; the number was ${state.game.secret}`); }
  if (action === 'finish-color') completeGame('color', state.game.match ? 100 : 35, state.game.match ? 12 : 5, state.game.match ? `Matched the random ${state.game.resultColor} result` : `Picked ${state.game.choice}; random result was ${state.game.resultColor}`);
  if (action === 'spin-wheel') {
    state.game.spinning = true; state.game.rotation = 1440 + Math.floor(Math.random() * 720); render();
    const roundToken = state.roundToken;
    state.wheelTimer = setTimeout(() => {
      if (state.roundToken !== roundToken || state.route !== 'game/wheel' || state.phase !== 'playing') return;
      state.wheelTimer = null;
      const rewards = [{ label: 'Nova XP Bonus', icon: '🌟', xp: 8 }, { label: 'Star XP Boost', icon: '⭐', xp: 10 }, { label: 'Comet XP', icon: '☄️', xp: 12 }, { label: 'Demo XP Bonus', icon: '✦', xp: 6 }];
      state.game.spinning = false; state.game.reward = rewards[Math.floor(Math.random() * rewards.length)]; render();
    }, 1800);
  }
  if (action === 'finish-wheel') completeGame('wheel', state.game.reward.xp * 10, state.game.reward.xp, `Unlocked ${state.game.reward.label} in the decorative wheel`);
  if (action === 'flip-card') flipCard(Number(button.dataset.index));
  if (action === 'finish-memory') {
    const moves = state.game.moves;
    const score = Math.max(100, 1000 - Math.max(0, moves - 6) * 35);
    completeGame('memory', score, Math.max(10, Math.round(score / 35)), `Matched 6 pairs in ${moves} moves`);
  }
  if (action === 'answer-quiz') submitQuizAnswer(Number(button.dataset.answer));
  if (action === 'finish-quiz') completeGame('quiz', state.game.correct * 200, 8 + state.game.correct * 4, `Answered ${state.game.correct} of 5 questions correctly`);
  if (action === 'reset-games') { data.gameOverrides = {}; persist(); render(); toast('Game details restored.'); }
}
function flipCard(index) {
  const cards = state.game.cards;
  if (!cards || state.game.locked || cards[index].matched || cards[index].open) return;
  cards[index].open = true;
  const openCards = cards.filter((card) => card.open && !card.matched);
  if (openCards.length === 2) {
    state.game.moves += 1;
    if (openCards[0].symbol === openCards[1].symbol) {
      openCards.forEach((card) => { card.matched = true; });
      state.game.matches += 1;
      render();
      return;
    }
    state.game.locked = true;
    render();
    const roundToken = state.roundToken;
    state.memoryTimer = setTimeout(() => {
      if (state.roundToken !== roundToken || state.route !== 'game/memory' || state.phase !== 'playing') return;
      state.memoryTimer = null;
      cards.forEach((card) => { if (!card.matched) card.open = false; });
      state.game.locked = false;
      render();
    }, 850);
    return;
  }
  render();
}
function handleSubmit(event) {
  const form = event.target;
  if (form.id === 'number-form') {
    event.preventDefault();
    const guess = Number(new FormData(form).get('guess'));
    if (!Number.isInteger(guess) || guess < 1 || guess > 20) return toast('Choose a whole number from 1 to 20.');
    const attempts = state.game.attempts || (state.game.attempts = []);
    if (attempts.length >= 5 || state.game.done) return;
    const hint = guess === state.game.secret ? 'correct' : guess < state.game.secret ? 'higher' : 'lower';
    attempts.push({ value: guess, hint });
    if (hint === 'correct') { state.game.done = true; state.game.won = true; }
    else if (attempts.length >= 5) state.game.done = true;
    render();
  }
  if (form.id === 'profile-form') {
    event.preventDefault();
    const username = String(new FormData(form).get('username') || '').trim().replace(/\s+/g, ' ');
    if (username.length < 3 || username.length > 18) return toast('Name must be 3–18 characters.');
    data.profile.username = username; persist(); render(); toast('Your display name has been saved.');
  }
  if (form.matches('[data-game-form]')) {
    event.preventDefault();
    const id = form.dataset.gameForm;
    const formData = new FormData(form);
    data.gameOverrides[id] = { ...(data.gameOverrides[id] || {}), title: String(formData.get('title')).trim(), category: String(formData.get('category')), description: String(formData.get('description')).trim() };
    persist(); render(); toast('Game details saved in this browser.');
  }
}
function handleInput(event) {
  if (event.target.id === 'game-search') {
    const cursor = event.target.selectionStart;
    state.search = event.target.value;
    const scrollY = window.scrollY;
    render();
    const input = document.querySelector('#game-search');
    input?.focus(); input?.setSelectionRange(cursor, cursor);
    window.scrollTo(0, scrollY);
  }
}
app.addEventListener('click', handleClick);
app.addEventListener('submit', handleSubmit);
app.addEventListener('input', handleInput);
window.addEventListener('hashchange', () => {
  const route = location.hash.slice(1) || 'home';
  if (route !== state.route) { clearGameTimers(); state.roundToken += 1; state.route = route; state.search = ''; state.category = 'All'; if (!route.startsWith('game/')) { state.phase = 'intro'; state.game = {}; } else { state.phase = 'intro'; state.game = {}; } render(); }
});
window.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); navigate('games'); setTimeout(() => document.querySelector('#game-search')?.focus(), 0);
  }
  if (event.key === 'Escape') document.querySelector('.sidebar')?.classList.remove('mobile-open');
});
if (!location.hash) location.hash = 'home';
state.route = location.hash.slice(1) || 'home';
if (state.route.startsWith('game/')) state.route = 'home';
render();
