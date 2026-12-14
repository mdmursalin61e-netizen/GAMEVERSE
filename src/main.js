const STORAGE_KEY = 'gameverse-demo-v1';
const GAME_CATALOG = [
  { id: 'flight', title: 'Flight Time Trial', category: 'Arcade', icon: '✈', art: '/public/games/flight.svg', tone: 'blue', description: 'Pilot a jet through floating checkpoints. Steer smoothly and build your flight score.', duration: '45 sec', difficulty: 'Medium', featured: true },
  { id: 'landing', title: 'Runway Landing', category: 'Simulation', icon: '▰', art: '/public/games/landing.svg', tone: 'cyan', description: 'Guide an aircraft down the approach path and line it up with the runway.', duration: '30 sec', difficulty: 'Hard', featured: true },
  { id: 'racing', title: 'Turbo Street Racing', category: 'Racing', icon: '◈', art: '/public/games/racing.svg', tone: 'orange', description: 'Change lanes, avoid traffic and keep your racing line clean for as long as possible.', duration: '40 sec', difficulty: 'Medium', featured: true },
  { id: 'football', title: 'Penalty Strike', category: 'Sports', icon: '⚽', art: '/public/games/football.svg', tone: 'green', description: 'Pick your target and take five penalty shots against a moving goalkeeper.', duration: '5 shots', difficulty: 'Medium', featured: true },
  { id: 'basketball', title: 'Hoop Shot Challenge', category: 'Sports', icon: '◉', art: '/public/games/basketball.svg', tone: 'orange', description: 'Set your aim and send the ball toward the hoop in a five-shot accuracy challenge.', duration: '5 shots', difficulty: 'Medium', featured: true },
  { id: 'pool', title: 'Precision Billiards', category: 'Table', icon: '●', art: '/public/games/pool.svg', tone: 'green', description: 'Line up the cue, judge the angle and sink the object ball into a corner pocket.', duration: '5 shots', difficulty: 'Hard', featured: true },
  { id: 'bubble', title: 'Neon Bubble Shooter', category: 'Arcade', icon: '◉', art: '/public/games/bubble.svg', tone: 'violet', description: 'Aim at matching clusters and clear the neon board with a limited number of shots.', duration: '10 shots', difficulty: 'Medium', featured: true },
  { id: 'brick', title: 'Neon Breaker', category: 'Arcade', icon: '▤', art: '/public/games/brick.svg', tone: 'blue', description: 'Control the paddle, keep the ball in play and clear the glowing brick wall.', duration: '60 sec', difficulty: 'Medium', featured: true },
  { id: 'gem', title: 'Gem Match 3', category: 'Puzzle', icon: '◆', art: '/public/games/gem.svg', tone: 'violet', description: 'Swap adjacent gems, create lines of three or more and clear the board for points.', duration: '15 moves', difficulty: 'Easy', featured: true },
  { id: 'space', title: 'Space Drift', category: 'Adventure', icon: '✦', art: '/public/games/space.svg', tone: 'cyan', description: 'Steer a spacecraft through an asteroid field and collect energy rings along the route.', duration: '45 sec', difficulty: 'Hard', featured: true },
];
const QUIZ_QUESTIONS = [
  { q: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answer: 1, note: 'Mars looks reddish because of iron-rich dust on its surface.' },
  { q: 'How many sides does a hexagon have?', options: ['Five', 'Six', 'Seven', 'Eight'], answer: 1, note: 'A hexagon is a six-sided polygon.' },
  { q: 'Which ocean is the largest?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], answer: 2, note: 'The Pacific Ocean is the largest and deepest ocean.' },
  { q: 'What do plants absorb from the air for photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answer: 2, note: 'Plants use carbon dioxide, water, and light to make sugars.' },
  { q: 'Which instrument measures temperature?', options: ['Barometer', 'Thermometer', 'Compass', 'Ruler'], answer: 1, note: 'A thermometer measures how hot or cold something is.' },
];
const AVATARS = ['🧑‍🚀', '🦊', '🐼', '🦉', '🐯', '🐸', '🐙', '🦄'];
const PATTERN_SYMBOLS = ['●', '▲', '■', '◆'];
const WORD_BANK = [
  { word: 'PLANET', hint: 'A world that travels around a star.' },
  { word: 'GARDEN', hint: 'A place where flowers and vegetables grow.' },
  { word: 'PUZZLE', hint: 'A problem that needs thought to solve.' },
  { word: 'BRIDGE', hint: 'A structure built to cross a river or road.' },
  { word: 'POCKET', hint: 'A small fabric space in clothing.' },
];
const SHAPE_PUZZLES = [
  { prompt: '▲   ●   ▲   ●   ?', options: ['▲', '●', '■', '◆'], answer: 0, note: 'The triangle and circle alternate.' },
  { prompt: '2   →   4   →   8   →   ?', options: ['10', '12', '14', '16'], answer: 3, note: 'Each number is doubled.' },
  { prompt: 'A   C   E   G   ?', options: ['H', 'I', 'J', 'K'], answer: 1, note: 'The sequence skips one letter each time.' },
];
const MAZE_WALLS = new Set([1, 6, 8, 13, 17, 18, 21]);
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
    const validCategories = new Set(['Puzzle', 'Arcade', 'Racing', 'Sports', 'Simulation', 'Table', 'Adventure']);
    const rawOverrides = saved.gameOverrides && typeof saved.gameOverrides === 'object' && !Array.isArray(saved.gameOverrides)
      ? saved.gameOverrides
      : {};

    const history = Array.isArray(saved.history)
      ? saved.history.slice(0, 40)
          .filter((item) => item && typeof item === 'object' && typeof item.gameId === 'string' && /^[a-z-]{2,24}$/.test(item.gameId))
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
const state = { route: 'home', gameId: null, phase: 'intro', game: {}, search: '', category: 'All', quizTimer: null, reflexTimer: null, wheelTimer: null, memoryTimer: null, roundToken: 0, toastTimer: null, carouselIndex: 0, carouselTimer: null };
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
  if (state.reflexTimer !== null) clearInterval(state.reflexTimer);
  if (state.wheelTimer !== null) clearTimeout(state.wheelTimer);
  if (state.memoryTimer !== null) clearTimeout(state.memoryTimer);
  if (state.game?.engine?.rafId) cancelAnimationFrame(state.game.engine.rafId);
  state.quizTimer = null;
  state.reflexTimer = null;
  state.wheelTimer = null;
  state.memoryTimer = null;
  if (state.game?.engine) state.game.engine.running = false;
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
  const title = state.route.startsWith('game/') ? (getGame(state.gameId)?.title || 'GAME') : 'PLAY · EXPLORE · ENJOY';
  return `<header class="topbar">
    <a class="top-brand" href="#home" aria-label="GAMEVERSE Home"><span class="top-brand-mark">G<span>✦</span></span><span class="top-brand-copy">GAMEVERSE<small>${title}</small></span></a>
    <div class="topbar-right"><span class="demo-pill"><i></i> DEMO ONLY</span><button class="header-xp" data-action="navigate" data-route="profile"><span>✦</span> ${data.profile.xp.toLocaleString()} XP</button><button class="profile-chip" data-action="navigate" data-route="profile" aria-label="Player profile"><span class="avatar-mini">${safe(data.profile.avatar)}</span></button></div>
  </header>`;
}
function sidebar() {
  const items = [['home', '⌂', 'Home'], ['games', '▦', 'Games'], ['history', '◷', 'History'], ['leaderboard', '♜', 'Leaderboard'], ['profile', '◉', 'Profile'], ['help', '?', 'Help']];
  return `<aside class="sidebar" aria-label="Main navigation"><nav class="side-nav">${items.map(([route, icon, label]) => `<button class="nav-link ${state.route === route ? 'active' : ''}" data-action="navigate" data-route="${route}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`).join('')}</nav></aside>`;
}
function mobileNav() {
  const items = [['home', '⌂', 'হোম'], ['games', '▦', 'গেমস'], ['history', '◷', 'হিস্ট্রি'], ['leaderboard', '♜', 'র‍্যাঙ্ক'], ['profile', '◉', 'প্রোফাইল']];
  return `<nav class="mobile-nav" aria-label="নেভিগেশন">${items.map(([route, icon, label]) => `<button class="mobile-nav-item ${state.route === route || (route === 'games' && state.route.startsWith('game/')) ? 'active' : ''}" data-action="navigate" data-route="${route}"><span>${icon}</span><small>${label}</small></button>`).join('')}</nav>`;
}
function shell(content) {
  app.innerHTML = `<div class="app-shell">${sidebar()}<main class="main-area">${topbar()}<div class="page-content">${content}</div></main>${mobileNav()}</div>`;
}
function gameCard(game, featured = false) {
  const art = safe(game.art || '/public/games/flight.svg');
  return `<article class="game-card ${featured ? 'featured-card' : ''}">
    <div class="game-art" data-game-art="${safe(game.id)}">
      <img src="${art}" alt="${safe(game.title)} game artwork" loading="lazy" decoding="async"/>
      <span class="game-art-label">FREE PLAY</span><span class="game-art-demo">DEMO</span>
    </div>
    <div class="game-card-body">
      <div class="game-card-meta"><span>${safe(game.category)}</span><span>◷ ${safe(game.duration)}</span></div>
      <h3>${safe(game.title)}</h3><p>${safe(game.description)}</p>
      <div class="game-card-bottom"><span class="difficulty"><i></i>${safe(game.difficulty)}</span><button class="play-button" data-action="play-game" data-game="${safe(game.id)}">খেলো <span>↗</span></button></div>
    </div>
  </article>`;
}
function pageHeading(eyebrow, title, description, action = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}
function xpCard() {
  const pct = levelProgress();
  return `<div class="xp-card"><div class="xp-card-top"><div><span class="eyebrow light">YOUR PROGRESS</span><h3>Level ${xpLevel()} <span>Explorer</span></h3></div><div class="level-badge">${xpLevel()}<small>LVL</small></div></div><div class="xp-count"><strong>${data.profile.xp.toLocaleString()}</strong><span>DEMO XP</span></div><div class="progress-track"><span style="width:${pct}%"></span></div><div class="xp-foot"><span>${pct} / 100 XP</span><span>${100 - pct} XP to next level</span></div><p class="fiction-note">✦ XP is fictional and has no cash value.</p></div>`;
}
const HOME_SLIDES = [
  { title: 'Take the sky route', subtitle: 'FLIGHT TIME TRIAL', copy: 'Steer through checkpoints. Beat your own best score.', art: '/public/assets/banner-flight.svg', game: 'flight', tag: 'PILOT SERIES', accent: 'sky' },
  { title: 'Own the racing line', subtitle: 'TURBO STREET RACING', copy: 'Switch lanes, read the road and stay in control.', art: '/public/assets/banner-racing.svg', game: 'racing', tag: 'RACING SERIES', accent: 'race' },
  { title: 'Five shots. One goal.', subtitle: 'PENALTY STRIKE', copy: 'Pick your corner and test your aim against the keeper.', art: '/public/assets/banner-football.svg', game: 'football', tag: 'SPORTS SERIES', accent: 'field' },
  { title: 'Find your perfect arc', subtitle: 'HOOP SHOT CHALLENGE', copy: 'Set the angle and shoot for a clean basket.', art: '/public/assets/banner-basketball.svg', game: 'basketball', tag: 'COURT SERIES', accent: 'court' },
  { title: 'Precision on the table', subtitle: 'BILLIARDS CHALLENGE', copy: 'Read the angle, set your line and make the shot.', art: '/public/assets/banner-pool.svg', game: 'pool', tag: 'TABLE SERIES', accent: 'pool' },
];
function heroCarousel() {
  const slide = HOME_SLIDES[state.carouselIndex % HOME_SLIDES.length];
  return `<section id="hero-carousel" class="hero-carousel" aria-roledescription="carousel" aria-label="Featured games">
    <div class="hero-slide-image"><img src="${slide.art}" alt="${safe(slide.subtitle)}" fetchpriority="high"/></div>
    <div class="hero-slide-overlay"><span class="hero-slide-tag">${safe(slide.tag)}</span><span class="hero-slide-demo">DEMO ONLY</span><div class="hero-slide-copy"><small>${safe(slide.subtitle)}</small><h2>${safe(slide.title)}</h2><p>${safe(slide.copy)}</p><button data-action="play-game" data-game="${slide.game}">এখন খেলো <b>↗</b></button></div></div>
    <button class="carousel-arrow carousel-prev" data-action="slide-prev" aria-label="Previous banner">‹</button><button class="carousel-arrow carousel-next" data-action="slide-next" aria-label="Next banner">›</button>
    <div class="carousel-indicators">${HOME_SLIDES.map((item, index) => `<button class="${index === state.carouselIndex ? 'active' : ''}" data-action="slide-to" data-index="${index}" aria-label="Slide ${index + 1}" aria-current="${index === state.carouselIndex ? 'true' : 'false'}"></button>`).join('')}</div>
  </section>`;
}
function syncHomeCarousel() {
  if (state.route === 'home' && state.carouselTimer === null) {
    state.carouselTimer = setInterval(() => {
      if (document.hidden || state.route !== 'home') return;
      state.carouselIndex = (state.carouselIndex + 1) % HOME_SLIDES.length;
      const slot = document.querySelector('#home-carousel-slot');
      if (slot) slot.innerHTML = heroCarousel();
    }, 5000);
  } else if (state.route !== 'home' && state.carouselTimer !== null) {
    clearInterval(state.carouselTimer);
    state.carouselTimer = null;
  }
}
function categoryRow() {
  const items = [
    ['Arcade', '◈', 'আর্কেড'], ['Racing', '▰', 'রেসিং'], ['Sports', '⚽', 'স্পোর্টস'],
    ['Table', '●', 'টেবিল'], ['Simulation', '✈', 'সিমুলেশন'], ['Puzzle', '◆', 'পাজল']
  ];
  return `<nav class="quick-category-row" aria-label="গেম ক্যাটাগরি">${items.map(([category, icon, label]) => `<button data-action="set-category" data-category="${category}"><span>${icon}</span><small>${label}</small></button>`).join('')}<button class="category-more" data-action="navigate" data-route="games"><span>›</span><small>সব</small></button></nav>`;
}
function noticeBar() {
  return `<div class="notice-bar"><span class="notice-sound">◖))</span><div class="notice-marquee"><span>GAMEVERSE PLAY ZONE · সব গেম ফ্রি · কোনো পেমেন্ট নেই · স্কোর ও XP সম্পূর্ণ কাল্পনিক</span></div><button data-action="navigate" data-route="help" aria-label="Help and support">✉</button></div>`;
}
function spotlightBanner() {
  return `<section class="spotlight-banner"><img src="/public/assets/banner-flight.svg" alt="" loading="lazy"/><div class="spotlight-tint"></div><div class="spotlight-copy"><span>✦ DAILY SKILL CHALLENGE</span><b>আজ নিজের রেকর্ড ভাঙো!</b><small>ফ্রি গেম · নিজের স্কোর · কোনো পুরস্কার বা অর্থ নয়</small></div><button data-action="play-game" data-game="flight" aria-label="Play flight challenge">খেলো ↗</button></section>`;
}
\nfunction homePage() {
  const games = GAME_CATALOG.map((game) => getGame(game.id));
  const categories = ['All', 'Arcade', 'Racing', 'Sports', 'Table', 'Simulation', 'Puzzle', 'Adventure'];
  return `
    <div id="home-carousel-slot">${heroCarousel()}</div>
    ${noticeBar()}
    ${categoryRow()}
    ${spotlightBanner()}
    <section class="games-section">
      <div class="games-section-heading"><div><span class="eyebrow">GAMEVERSE PLAY ZONE</span><h2>জনপ্রিয় গেম</h2></div><button class="section-count" data-action="navigate" data-route="games">সবগুলো <b>10</b> <span>›</span></button></div>
      <div class="category-pills home-category-pills">${categories.map((category) => `<button class="${state.category === category ? 'active' : ''}" data-action="set-category" data-category="${category}">${category === 'All' ? 'সব' : safe(category)}</button>`).join('')}</div>
      <div class="games-grid home-games-grid">${games.filter((game) => state.category === 'All' || game.category === state.category).map((game) => gameCard(game, game.featured)).join('')}</div>
      <div class="games-browse-foot"><span>✦ পছন্দের গেমে ট্যাপ করে শুরু করো</span><button data-action="navigate" data-route="games">সব গেম দেখো →</button></div>
    </section>
    <section class="home-mini-panels">
      <button class="home-mini-panel" data-action="navigate" data-route="history"><span>◷</span><div><b>তোমার গেম হিস্ট্রি</b><small>আগের খেলার স্কোর দেখো</small></div><strong>›</strong></button>
      <button class="home-mini-panel" data-action="navigate" data-route="profile"><span>✦</span><div><b>ডেমো XP: ${data.profile.xp.toLocaleString()}</b><small>Level ${xpLevel()} · কেবল ব্যক্তিগত অগ্রগতি</small></div><strong>›</strong></button>
    </section>
    <footer class="site-footer"><span>GAMEVERSE <b>✦</b> PLAY. EXPLORE. ENJOY.</span><div><button data-action="navigate" data-route="about">About</button><button data-action="navigate" data-route="help">Help</button><button data-action="navigate" data-route="privacy">Privacy</button><button data-action="navigate" data-route="terms">Terms</button></div><small>FREE ENTERTAINMENT · NO REAL MONEY · NO PAYMENTS · ALL SCORES ARE FICTIONAL</small></footer>
  `;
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
  const game = getGame(item.gameId) || { title: 'আগের ডেমো গেম', tone: 'green', icon: '◷' };
  return `<div class="history-row"><span class="history-game-icon tone-${safe(game.tone)}">${safe(game.icon)}</span><div class="history-info"><strong>${safe(game.title)}</strong><small>${safe(item.summary)}</small></div><div class="history-score"><b>${Number(item.score).toLocaleString()}</b><small>SCORE</small></div><div class="history-xp">+${Number(item.xp)} XP</div><time>${formatDate(item.date)}</time></div>`;
}
function emptyState(icon, title, text) { return `<div class="empty-state"><span>${icon}</span><strong>${title}</strong><p>${text}</p></div>`; }
function gamesPage() {
  const categories = ['All', 'Arcade', 'Racing', 'Sports', 'Table', 'Simulation', 'Puzzle', 'Adventure'];
  const filtered = GAME_CATALOG.map((game) => getGame(game.id)).filter((game) => (state.category === 'All' || game.category === state.category) && `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(state.search.toLowerCase()));
  return `${pageHeading('GAMEVERSE LIBRARY', 'সব গেম <span>এক জায়গায়।</span>', 'দশটি ফ্রি স্কিল-ভিত্তিক গেম—ফ্লাইট, রেসিং, স্পোর্টস, টেবিল ও আর্কেড।', '<span class="heading-counter">10 <small>GAMES</small></span>')}
    <div class="library-toolbar"><div class="search-box"><span>⌕</span><input id="game-search" type="search" placeholder="গেম খুঁজুন..." value="${safe(state.search)}" aria-label="গেম খুঁজুন"/><kbd>⌕</kbd></div><div class="filter-pills">${categories.map((category) => `<button class="filter-pill ${state.category === category ? 'active' : ''}" data-action="set-category" data-category="${category}">${category === 'All' ? 'সব' : safe(category)}</button>`).join('')}</div></div>
    <div class="library-intro"><span>দেখানো হচ্ছে <b>${filtered.length.toString().padStart(2, '0')}</b>টি গেম</span><span>সবগুলো ফ্রি · DEMO ONLY</span></div>
    ${filtered.length ? `<div class="games-grid">${filtered.map((game) => gameCard(game)).join('')}</div>` : emptyState('⌕', 'কোনো গেম পাওয়া যায়নি', 'অন্য নামে খুঁজে দেখুন অথবা ক্যাটাগরি পরিবর্তন করুন।')}
    <div class="library-footnote">✦ সব গেমে ডেমো স্কোর ও ব্যক্তিগত প্রগ্রেস। কোনো অর্থ, বাজি বা পুরস্কার নেই।</div>
  `;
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
    flight: ['স্ক্রিনে ওপর বা নিচে ট্যাপ/ড্র্যাগ করে বিমান চালাও।', 'উড়ন্ত রিং ও চেকপয়েন্টের মাঝ দিয়ে যাও।', '৪৫ সেকেন্ডে যত বেশি রিং পাবে, স্কোর তত বাড়বে।'],
    landing: ['রানওয়ের মাঝখানে বিমান নামাতে বাম/ডান নিয়ন্ত্রণ করো।', 'বিমান নিচে নামার সময় সেন্টার লাইনে রাখো।', 'রানওয়ের নির্দিষ্ট অংশে নামাতে পারলে রাউন্ড সফল।'],
    racing: ['বাম/ডান বোতাম বা রাস্তার পাশে ট্যাপ করে লেন বদলাও।', 'অন্য গাড়ি এড়িয়ে যতক্ষণ সম্ভব চালাও।', 'তিনটি সুযোগ শেষ হলে রাউন্ড শেষ হবে।'],
    football: ['গোলপোস্টের ভেতরে যেখানে শট নিতে চাও সেখানে ট্যাপ করো।', 'Shoot বোতাম চাপলে শট যাবে।', 'পাঁচটি পেনাল্টিতে যত বেশি গোল করবে, স্কোর তত বেশি।'],
    basketball: ['কোর্টে ট্যাপ করে শটের দিক ঠিক করো।', 'হুপের দিকে লক্ষ্য রেখে Shoot চাপো।', 'পাঁচটি শটে নিজের নির্ভুলতা পরীক্ষা করো।'],
    pool: ['টেবিলে ট্যাপ করে কিউয়ের দিক ঠিক করো।', 'Shoot চাপলে সাদা বল সামনে যাবে।', 'পাঁচটি শটে অবজেক্ট বল পকেটে ফেলো।'],
    bubble: ['বোর্ডে যে রঙের বুদবুদ চাই সেই দিকে ট্যাপ করে লক্ষ্য করো।', 'Shoot চাপলে একই রঙের ক্লাস্টার ভাঙবে।', 'দশটি শটের মধ্যে বেশি বুদবুদ পরিষ্কার করো।'],
    brick: ['মাউস/আঙুল সরিয়ে নিচের প্যাডেল চালাও।', 'বলকে প্যাডেলে লাগিয়ে ইটের সঙ্গে ধাক্কা খাওয়াও।', 'বল পড়ে গেলে লাইফ কমবে; সব ইট ভাঙার চেষ্টা করো।'],
    gem: ['পাশাপাশি দুটি রত্ন ট্যাপ করে অদলবদল করো।', 'একই রঙের তিনটি বা বেশি রত্ন এক লাইনে আনো।', '১৫টি মুভের মধ্যে যত বেশি মিল বানাও।'],
    space: ['আঙুল বা মাউস দিয়ে জাহাজকে ডানে-বামে চালাও।', 'গ্রহাণু এড়িয়ে শক্তির রিং সংগ্রহ করো।', 'তিনটি লাইফ শেষ হওয়ার আগে বেশি রিং নাও।'],
  }[game.id] || [];
  return `<div class="instruction-list">${tips.map((tip, i) => `<div><span>0${i + 1}</span><p>${tip}</p></div>`).join('')}</div>`;
}
function gameIntro(game) {
  return `<div class="game-screen"><div class="game-breadcrumb"><button data-action="navigate" data-route="games">← সব গেম</button><span>/</span><span>${safe(game.category)}</span></div><div class="game-intro-layout"><section class="game-intro-main"><div class="game-intro-art"><img src="${safe(game.art)}" alt="${safe(game.title)} artwork"/><span class="intro-art-tag">DEMO ONLY</span></div><div class="eyebrow">${safe(game.category.toUpperCase())} · ${safe(game.difficulty.toUpperCase())}</div><h1>${safe(game.title)}</h1><p class="game-description">${safe(game.description)}</p><div class="game-meta-pills"><span>◷ ${safe(game.duration)}</span><span>✦ Free to play</span><span>◎ Demo score only</span></div><button class="primary-button start-game-button" data-action="start-game" data-game="${game.id}">খেলা শুরু করো <span>↗</span></button><div class="game-safety-note">ⓘ কোনো টাকা, পেমেন্ট, বাজি বা নগদ পুরস্কার নেই। সব স্কোর কাল্পনিক ডেমো রেকর্ড।</div></section><aside class="game-instructions"><div class="eyebrow">HOW TO PLAY</div><h3>খেলার নিয়ম</h3>${gameInstructions(game)}<div class="how-xp"><span>✦</span><div><b>Demo XP</b><small>শুধু এই ব্রাউজারে ব্যক্তিগত অগ্রগতি দেখানোর জন্য।</small></div></div></aside></div></div>`;
}
function gameHeader(game, label = 'GAME IN PROGRESS') {
  return `<div class="game-play-head"><div><span class="eyebrow">${label}</span><h2>${safe(game.title)}</h2></div><span class="demo-pill">DEMO ONLY</span></div>`;
}
function gemGame() {
  const gems = state.game.gems || [];
  const target = state.game.targetGem;
  const found = state.game.found || [];
  const missed = state.game.missed || [];
  const done = state.game.done;
  return `${gameHeader(getGame('color'))}<div class="play-panel gem-panel">
    <div class="play-instruction"><span class="step-count">GEM MATCH QUEST · 4 × 4</span><h3>এই রত্নটি খুঁজে বের করো</h3><p>লক্ষ্য রত্নের মতো দেখতে সবগুলো রত্নে ট্যাপ করো। এটি একটি ফ্রি ম্যাচিং পাজল—কোনো পুরস্কার বা অর্থ নেই।</p></div>
    <div class="gem-target-row"><span class="gem-target-icon" style="--gem-color:${target?.color || '#69d8a5'}">${target?.symbol || '◆'}</span><div><small>লক্ষ্য রত্ন</small><b>${safe(target?.name || 'Emerald')}</b></div><span class="gem-counter">${found.length}/${state.game.targetCount || 0} মিলেছে</span></div>
    <div class="gem-stats"><span>সঠিক <b>${found.length}</b></span><span>ভুল <b>${missed.length}/4</b></span><span>স্কোর <b>${found.length * 100}</b></span></div>
    <div class="gem-board">${gems.map((gem, index) => {
      const isFound = found.includes(index);
      const isMissed = missed.includes(index);
      return `<button class="gem-tile ${isFound ? 'is-found' : ''} ${isMissed ? 'is-missed' : ''}" style="--gem-color:${gem.color}" data-action="gem-pick" data-index="${index}" aria-label="রত্ন ${index + 1}" ${done || isFound || isMissed ? 'disabled' : ''}><span>${isFound ? '✓' : isMissed ? '×' : gem.symbol}</span></button>`;
    }).join('')}</div>
    ${done ? `<div class="gem-finish-note">${found.length === state.game.targetCount ? 'দারুণ! সব লক্ষ্য রত্ন খুঁজে পেয়েছ।' : 'রাউন্ড শেষ! আবার চেষ্টা করে আরও রত্ন খুঁজে দেখো।'}</div><button class="primary-button" data-action="finish-gem">ফলাফল দেখো →</button><button class="outline-button" data-action="restart-game" data-game="color">আবার খেলো ↻</button>` : '<div class="game-tip">লক্ষ্য রত্ন সবগুলো খুঁজে পেলে বা ৪টি ভুল হলে রাউন্ড শেষ হবে।</div>'}
  </div>`;
}
function numberGame() {
  const attempts = state.game.attempts || [];
  const done = state.game.done;
  return `${gameHeader(getGame('number'))}<div class="play-panel number-panel"><div class="number-topline"><span class="step-count">FIND THE NUMBER · 1–20</span><span class="attempt-counter">${Math.max(0, 5 - attempts.length)} guesses left</span></div><div class="number-secret">${done ? state.game.secret : '?'}<small>${done ? 'SECRET NUMBER' : 'HIDDEN NUMBER'}</small></div><p class="number-prompt">${done ? (state.game.won ? 'You found it!' : 'Round complete!') : 'Enter your guess and follow the hints.'}</p>${!done ? `<form id="number-form" class="number-input-row"><input name="guess" type="number" min="1" max="20" placeholder="1 – 20" required aria-label="Your number guess"/><button class="primary-button" type="submit">Guess <span>→</span></button></form>` : `<div class="number-final-note">${state.game.won ? '✦ Brilliant logic! You solved the puzzle.' : `The hidden number was ${state.game.secret}. Give it another try!`}</div><div class="number-done-actions"><button class="primary-button" data-action="finish-number">See my result →</button><button class="outline-button" data-action="restart-game" data-game="number">Play again ↻</button></div>`}<div class="guess-history">${attempts.map((entry) => `<span class="guess-chip ${entry.hint}">${entry.value} <small>${entry.hint === 'higher' ? '↑' : entry.hint === 'lower' ? '↓' : '✓'}</small></span>`).join('') || '<span class="guess-placeholder">Your guesses will appear here</span>'}</div><div class="game-tip">↑ Higher · ↓ Lower · ✓ Correct. Five attempts available.</div></div>`;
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
function reflexGame() {
  const x = Number.isFinite(state.game.targetX) ? state.game.targetX : 48;
  const y = Number.isFinite(state.game.targetY) ? state.game.targetY : 45;
  return `${gameHeader(getGame('reflex'))}<div class="play-panel reflex-panel sky-panel">
    <div class="play-instruction"><span class="step-count">SKY PILOT DASH · 15 SECOND RUN</span><h3>আকাশের তারাগুলো ধরো!</h3><p>উড়ন্ত বিমানে ট্যাপ করে তারা সংগ্রহ করো। প্রতিটি সফল ট্যাপে লক্ষ্য নতুন জায়গায় যাবে।</p></div>
    <div class="reflex-score-row"><div><b>${state.game.taps || 0}</b><small>সংগ্রহ করা তারা</small></div><div><b class="reflex-time">${state.game.seconds ?? 15}s</b><small>সময় বাকি</small></div></div>
    <div class="reflex-play-area sky-play-area"><span class="sky-cloud cloud-one">☁</span><span class="sky-cloud cloud-two">☁</span><span class="sky-star star-one">✦</span><span class="sky-star star-two">✧</span><button class="reflex-target sky-plane" style="left:${x}%;top:${y}%" data-action="tap-reflex" aria-label="বিমান ট্যাপ করো">✈</button></div>
    <div class="game-tip">১৫ সেকেন্ডে যত বেশি তারা সংগ্রহ করবে, তোমার ডেমো স্কোর তত বাড়বে।</div>
  </div>`;
}
function scrambleLetters(word) {
  const letters = word.split('');
  let mixed = letters.slice().sort(() => Math.random() - 0.5).join('');
  if (mixed === word) mixed = letters.slice(1).join('') + letters[0];
  return mixed;
}
function wordGame() {
  const done = state.game.done;
  return `${gameHeader(getGame('word'))}<div class="play-panel word-panel"><div class="play-instruction"><span class="step-count">WORD CHALLENGE</span><h3>Put the letters in order</h3><p>Use the clue to solve the scrambled word.</p></div><div class="word-scramble">${(state.game.scrambled || '').split('').map((letter) => `<span>${safe(letter)}</span>`).join('')}</div><div class="word-hint"><span>CLUE</span><b>${safe(state.game.hint || '')}</b></div>${done ? `<div class="word-feedback ${state.game.won ? 'correct' : 'try-again'}">${state.game.won ? 'Correct! Nicely solved.' : `Good try. The word was ${safe(state.game.word)}.`}</div><button class="primary-button" data-action="finish-word">See my result →</button>` : '<form id="word-form" class="word-answer-row"><label for="word-answer">Your answer</label><div><input id="word-answer" name="answer" maxlength="12" autocomplete="off" placeholder="Type the word" required/><button class="primary-button" type="submit">Check →</button></div></form>'}<div class="game-tip">Words are randomly selected from a small educational practice list.</div></div>`;
}
function patternGame() {
  const sequence = state.game.sequence || [];
  const done = state.game.done;
  return `${gameHeader(getGame('pattern'))}<div class="play-panel pattern-panel"><div class="play-instruction"><span class="step-count">SEQUENCE MEMORY</span><h3>${state.game.showing ? 'Remember this pattern' : done ? (state.game.won ? 'Pattern completed!' : 'Round complete') : 'Repeat the pattern'}</h3><p>${state.game.showing ? 'Study the symbols from left to right, then hide them and repeat the order.' : 'Select the symbols in the exact same order.'}</p></div><div class="pattern-preview ${state.game.showing ? '' : 'hidden-pattern'}">${sequence.map((symbol) => `<span>${state.game.showing ? symbol : '?'}</span>`).join('')}</div>${state.game.showing ? '<button class="primary-button" data-action="hide-pattern">I am ready →</button>' : done ? `<div class="word-feedback ${state.game.won ? 'correct' : 'try-again'}">${state.game.won ? 'Excellent memory!' : 'The sequence did not match this time.'}</div><button class="primary-button" data-action="finish-pattern">See my result →</button>` : `<div class="pattern-progress">Your sequence: ${(state.game.input || []).length} / ${sequence.length}</div><div class="pattern-keys">${PATTERN_SYMBOLS.map((symbol) => `<button data-action="pattern-key" data-symbol="${symbol}" aria-label="Choose ${symbol}">${symbol}</button>`).join('')}</div>`}<div class="game-tip">A short memory exercise using simple shapes and symbols.</div></div>`;
}
function mazeGame() {
  const position = state.game.position ?? 0;
  const done = state.game.done;
  const cells = Array.from({ length: 25 }, (_, index) => {
    const classes = ['maze-cell'];
    if (MAZE_WALLS.has(index)) classes.push('wall');
    if (index === position) classes.push('player');
    if (index === 24) classes.push('goal');
    return `<span class="${classes.join(' ')}" ${index === position ? 'aria-label="Your position"' : ''}>${index === position ? '●' : index === 24 ? '★' : MAZE_WALLS.has(index) ? '' : ''}</span>`;
  }).join('');
  return `${gameHeader(getGame('maze'))}<div class="play-panel maze-panel"><div class="play-instruction"><span class="step-count">5 × 5 MAZE</span><h3>${done ? 'Exit reached!' : 'Find the star'}</h3><p>Move from the green start marker to the star. Dark blocks are walls.</p></div><div class="maze-grid" role="img" aria-label="Maze board">${cells}</div><div class="maze-controls"><button data-action="maze-move" data-dir="up" aria-label="Move up">↑</button><div><button data-action="maze-move" data-dir="left" aria-label="Move left">←</button><button data-action="maze-move" data-dir="down" aria-label="Move down">↓</button><button data-action="maze-move" data-dir="right" aria-label="Move right">→</button></div></div><div class="maze-status">Moves: <b>${state.game.moves || 0}</b></div>${done ? '<button class="primary-button" data-action="finish-maze">See my result →</button>' : ''}<div class="game-tip">Use the arrow controls. You cannot move through walls or outside the board.</div></div>`;
}
function bubbleGame() {
  const selected = state.game.selected || [];
  const done = selected.length === 9;
  return `${gameHeader(getGame('bubble'))}<div class="play-panel bubble-panel"><div class="play-instruction"><span class="step-count">NUMBER ORDER</span><h3>Pop the numbers in order</h3><p>Tap 1, then 2, then 3, all the way to 9. Try to avoid mistakes.</p></div><div class="bubble-grid">${(state.game.bubbles || []).map((number) => `<button class="number-bubble ${selected.includes(number) ? 'popped' : ''}" data-action="bubble-pop" data-number="${number}" ${selected.includes(number) || done ? 'disabled' : ''}>${selected.includes(number) ? '✓' : number}</button>`).join('')}</div><div class="bubble-progress">Next number: <b>${done ? 'Complete' : state.game.nextNumber}</b> · Mistakes: <b>${state.game.mistakes || 0}</b></div>${done ? '<button class="primary-button" data-action="finish-bubble">See my result →</button>' : ''}<div class="game-tip">This is a number-order and attention exercise. No random rewards are given.</div></div>`;
}
function shapeGame() {
  const index = state.game.index || 0;
  const done = state.game.done;
  const puzzle = SHAPE_PUZZLES[Math.min(index, SHAPE_PUZZLES.length - 1)];
  return `${gameHeader(getGame('shape'))}<div class="play-panel shape-panel"><div class="shape-progress"><span>PUZZLE ${Math.min(index + 1, 3)} OF 3</span><b>${state.game.correct || 0} correct</b></div><div class="play-instruction"><span class="step-count">LOGIC PRACTICE</span><h3>${done ? 'All puzzles complete!' : 'What comes next?'}</h3><p>${done ? 'Review your result and play again to practise.' : 'Choose the answer that completes the pattern.'}</p></div>${done ? `<div class="word-feedback correct">You solved ${state.game.correct} of 3 puzzles.</div><button class="primary-button" data-action="finish-shape">See my result →</button>` : `<div class="shape-pattern">${safe(puzzle.prompt)}</div><div class="shape-options">${puzzle.options.map((option, i) => `<button data-action="shape-answer" data-answer="${i}">${safe(option)}</button>`).join('')}</div><div class="game-tip">Hint: ${safe(puzzle.note)}</div>`}</div>`;
}
function gameResult(game) {
  const result = state.game.result || { score: 0, xp: 0, summary: 'Round completed.' };
  return `${gameHeader(game, 'ROUND COMPLETE')}<div class="result-panel"><div class="result-confetti">✦</div><span class="eyebrow">NICE PLAYING, ${safe(data.profile.username.toUpperCase())}</span><h2>Round <span>complete.</span></h2><p>${safe(result.summary)}</p><div class="result-score-grid"><div><span>${Number(result.score).toLocaleString()}</span><small>DEMO SCORE</small></div><div><span>+${result.xp}</span><small>DEMO XP EARNED</small></div><div><span>LV ${xpLevel()}</span><small>YOUR LEVEL</small></div></div>${result.newAchievements?.length ? `<div class="new-badges"><b>✦ New achievement unlocked</b><span>${result.newAchievements.map(safe).join(' · ')}</span></div>` : ''}<div class="result-disclaimer">ⓘ All points and scores are fictional and have no monetary value.</div><div class="result-actions"><button class="primary-button" data-action="restart-game" data-game="${game.id}">Play again ↻</button><button class="outline-button" data-action="navigate" data-route="games">Explore other games</button></div></div>`;
}
function gamePage(id) {
  const game = getGame(id);
  if (!game) return `${pageHeading('NOT FOUND', 'গেম <span>পাওয়া যায়নি।</span>', 'এই গেমটি আর উপলব্ধ নেই।')}<button class="primary-button" data-action="navigate" data-route="games">সব গেমে ফিরে যাও</button>`;
  state.gameId = id;
  let content;
  if (state.phase === 'intro') content = gameIntro(game);
  else if (state.phase === 'playing') content = canvasGame(game);
  else content = gameResult(game);
  return content;
}
function render() {
  if (state.route.startsWith('game/')) {
    shell(gamePage(state.route.split('/')[1]));
    syncHomeCarousel();
    if (state.phase === 'playing') mountArcadeCanvas();
    return;
  }
  const pages = { home: homePage, games: gamesPage, profile: profilePage, history: historyPage, leaderboard: leaderboardPage, about: aboutPage, help: helpPage, privacy: () => policyPage('privacy'), terms: () => policyPage('terms'), admin: adminPage };
  shell((pages[state.route] || homePage)());
  syncHomeCarousel();
}
function startGame(id) {
  clearGameTimers();
  state.roundToken += 1;
  state.gameId = id;
  state.phase = 'playing';
  state.game = {};
  if (id === 'color') {
    const gemTypes = [
      { name: 'Ruby', symbol: '◆', color: '#ff5778' },
      { name: 'Sapphire', symbol: '♦', color: '#4caaff' },
      { name: 'Emerald', symbol: '⬟', color: '#50d99b' },
      { name: 'Amethyst', symbol: '✦', color: '#b18aff' },
    ];
    state.game.targetGem = gemTypes[Math.floor(Math.random() * gemTypes.length)];
    const others = gemTypes.filter((gem) => gem.name !== state.game.targetGem.name);
    const board = [
      ...Array.from({ length: 6 }, () => ({ ...state.game.targetGem })),
      ...Array.from({ length: 10 }, () => ({ ...others[Math.floor(Math.random() * others.length)] })),
    ];
    for (let i = board.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [board[i], board[j]] = [board[j], board[i]];
    }
    state.game.gems = board;
    state.game.targetCount = 6;
    state.game.found = [];
    state.game.missed = [];
    state.game.done = false;
  }
  if (id === 'number') state.game.secret = Math.floor(Math.random() * 20) + 1;
  if (id === 'reflex') {
    state.game.taps = 0;
    state.game.seconds = 15;
    state.game.targetX = 42;
    state.game.targetY = 45;
    startReflexTimer();
  }
  if (id === 'word') {
    const entry = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    state.game.word = entry.word;
    state.game.hint = entry.hint;
    state.game.scrambled = scrambleLetters(entry.word);
  }
  if (id === 'pattern') {
    state.game.sequence = Array.from({ length: 4 }, () => PATTERN_SYMBOLS[Math.floor(Math.random() * PATTERN_SYMBOLS.length)]);
    state.game.input = [];
    state.game.showing = true;
  }
  if (id === 'maze') { state.game.position = 0; state.game.moves = 0; }
  if (id === 'bubble') {
    state.game.bubbles = Array.from({ length: 9 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    state.game.selected = [];
    state.game.nextNumber = 1;
    state.game.mistakes = 0;
  }
  if (id === 'shape') { state.game.index = 0; state.game.correct = 0; }
  if (id === 'memory') {
    state.game.cards = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((symbol, i) => ({ symbol, key: `${i}-${Math.random()}` })).sort(() => Math.random() - 0.5).map((card) => ({ ...card, open: false, matched: false }));
    state.game.moves = 0; state.game.matches = 0; state.game.locked = false;
  }
  if (id === 'quiz') { state.game.index = 0; state.game.correct = 0; state.game.seconds = 12; state.game.answers = []; startQuizTimer(); }
  render();
}
function startReflexTimer() {
  if (state.reflexTimer !== null) clearInterval(state.reflexTimer);
  state.reflexTimer = setInterval(() => {
    if (state.route !== 'game/reflex' || state.phase !== 'playing') {
      clearGameTimers();
      return;
    }
    state.game.seconds = Math.max(0, (state.game.seconds || 0) - 1);
    const timer = document.querySelector('.reflex-time');
    if (timer) timer.textContent = `${state.game.seconds}s`;
    if (state.game.seconds <= 0) {
      const taps = state.game.taps || 0;
      completeGame('reflex', taps * 100, Math.max(2, Math.floor(taps / 2)), `Tapped the target ${taps} times in 15 seconds`);
    }
  }, 1000);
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
  if (action === 'set-category') {
    state.category = button.dataset.category;
    state.route = 'games';
    if (location.hash !== '#games') location.hash = 'games';
    render();
  }
  if (action === 'choose-avatar') { data.profile.avatar = button.dataset.avatar; persist(); render(); toast('Avatar updated.'); }
  if (action === 'daily-challenge') { navigate('games'); toast('Choose any mini game to begin today’s challenge.'); }
  if (action === 'restart-game') startGame(button.dataset.game);
  if (action === 'gem-pick') {
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= (state.game.gems || []).length || state.game.done) return;
    const gem = state.game.gems[index];
    if (gem?.name === state.game.targetGem?.name) state.game.found.push(index);
    else state.game.missed.push(index);
    if (state.game.found.length >= state.game.targetCount || state.game.missed.length >= 4) state.game.done = true;
    render();
  }
  if (action === 'finish-gem') {
    const found = state.game.found || [];
    completeGame('color', found.length * 100, 5 + found.length * 2, `Found ${found.length} of ${state.game.targetCount} ${state.game.targetGem.name} gems`);
  }
  if (action === 'finish-number') {
    const tries = state.game.attempts.length;
    const score = state.game.won ? Math.max(400, 1000 - (tries - 1) * 120) : 100;
    const xp = state.game.won ? Math.max(8, 22 - tries * 2) : 4;
    completeGame('number', score, xp, state.game.won ? `Found the secret number in ${tries} ${tries === 1 ? 'try' : 'tries'}` : `Used all five attempts; the number was ${state.game.secret}`);
  }
  if (action === 'tap-reflex') {
    if (state.game.seconds > 0) {
      state.game.taps = (state.game.taps || 0) + 1;
      state.game.targetX = 9 + Math.floor(Math.random() * 82);
      state.game.targetY = 12 + Math.floor(Math.random() * 70);
      if (state.game.taps >= 20) completeGame('reflex', 2000, 15, 'Collected 20 stars in the sky dash');
      else {
        const counter = document.querySelector('.reflex-score-row > div:first-child b');
        const target = document.querySelector('.sky-plane');
        if (counter) counter.textContent = String(state.game.taps);
        if (target) {
          target.style.left = `${state.game.targetX}%`;
          target.style.top = `${state.game.targetY}%`;
          target.classList.remove('sky-plane-hit');
          void target.offsetWidth;
          target.classList.add('sky-plane-hit');
        }
      }
    }
  }
  if (action === 'hide-pattern') { state.game.showing = false; render(); }
  if (action === 'pattern-key') {
    if (!state.game.done && !state.game.showing) {
      const expected = state.game.sequence[state.game.input.length];
      state.game.input.push(button.dataset.symbol);
      if (button.dataset.symbol !== expected) { state.game.done = true; state.game.won = false; }
      else if (state.game.input.length === state.game.sequence.length) { state.game.done = true; state.game.won = true; }
      render();
    }
  }
  if (action === 'maze-move') {
    if (!state.game.done) {
      const current = state.game.position ?? 0;
      const direction = button.dataset.dir;
      const offsets = { up: -5, down: 5, left: -1, right: 1 };
      const next = current + (offsets[direction] || 0);
      const sameRow = direction !== 'left' && direction !== 'right' || Math.floor(next / 5) === Math.floor(current / 5);
      if (sameRow && next >= 0 && next < 25 && !MAZE_WALLS.has(next)) {
        state.game.position = next;
        state.game.moves += 1;
        if (next === 24) state.game.done = true;
        render();
      }
    }
  }
  if (action === 'bubble-pop') {
    if (!state.game.done) {
      const number = Number(button.dataset.number);
      if (number === state.game.nextNumber) {
        state.game.selected.push(number);
        state.game.nextNumber += 1;
        render();
      } else {
        state.game.mistakes += 1;
        toast(`Find ${state.game.nextNumber} next.`);
        const mistakes = document.querySelector('.bubble-progress');
        if (mistakes) mistakes.innerHTML = `Next number: <b>${state.game.nextNumber}</b> · Mistakes: <b>${state.game.mistakes}</b>`;
      }
    }
  }
  if (action === 'shape-answer') {
    const puzzle = SHAPE_PUZZLES[state.game.index];
    if (puzzle) {
      if (Number(button.dataset.answer) === puzzle.answer) state.game.correct += 1;
      state.game.index += 1;
      if (state.game.index >= SHAPE_PUZZLES.length) state.game.done = true;
      render();
    }
  }
  if (action === 'finish-word') completeGame('word', state.game.won ? 800 : 100, state.game.won ? 18 : 4, state.game.won ? `Solved the word ${state.game.word}` : `Practised the word ${state.game.word}`);
  if (action === 'finish-pattern') completeGame('pattern', state.game.won ? 900 : 150, state.game.won ? 18 : 5, state.game.won ? 'Repeated the full four-symbol pattern' : 'Practised a four-symbol memory pattern');
  if (action === 'finish-maze') completeGame('maze', Math.max(100, 1200 - (state.game.moves || 0) * 25), Math.max(5, 24 - Math.floor((state.game.moves || 0) / 2)), `Reached the maze exit in ${state.game.moves} moves`);
  if (action === 'finish-bubble') completeGame('bubble', Math.max(100, 1000 - (state.game.mistakes || 0) * 100), Math.max(5, 18 - (state.game.mistakes || 0) * 2), `Popped all nine numbers with ${state.game.mistakes || 0} mistakes`);
  if (action === 'finish-shape') completeGame('shape', (state.game.correct || 0) * 300, 5 + (state.game.correct || 0) * 4, `Solved ${state.game.correct || 0} of three logic patterns`);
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
  if (form.id === 'word-form') {
    event.preventDefault();
    if (state.game.done) return;
    const answer = String(new FormData(form).get('answer') || '').trim().toUpperCase();
    if (!/^[A-Z]{3,12}$/.test(answer)) return toast('Enter a word using letters only.');
    state.game.done = true;
    state.game.won = answer === state.game.word;
    render();
    return;
  }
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
