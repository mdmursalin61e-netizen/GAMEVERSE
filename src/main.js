import { createGame as createModularArcadeGame } from "./games/index.js";
const STORAGE_KEY = 'gameverse-demo-v1';
const GAME_CATALOG = [
  { id: 'cards', title: 'তাসের ঝড়', category: 'Table', icon: '♠', art: '/public/games/cards.svg', tone: 'green', description: 'বাস্তব কার্ড টেবিলে ১৬টি কার্ডের মধ্যে ৮টি জোড়া খুঁজে বোর্ড পরিষ্কার করো।', duration: '৮ জোড়া', difficulty: 'Medium', featured: true },
  { id: 'flight', title: 'আকাশ যাত্রা', category: 'Simulation', icon: '✈', art: '/public/games/flight.svg', tone: 'blue', description: 'রূপালি বিমানটি চালাও, আকাশের চেকপয়েন্ট পেরিয়ে ঝড়ের মেঘ এড়িয়ে এগিয়ে যাও।', duration: '৪৫ সেকেন্ড', difficulty: 'Medium', featured: true },
  { id: 'gems', title: 'রত্ন ভাণ্ডার', category: 'Puzzle', icon: '◆', art: '/public/games/gems.svg', tone: 'violet', description: 'আলো-ছায়ায় ঝলমলে রত্ন পাশাপাশি বদলে তিনটি বা তার বেশি মিলিয়ে ফেলো।', duration: '১৫ মুভ', difficulty: 'Medium', featured: true },
  { id: 'symbols', title: 'সেভেন সিম্বল লজিক', category: 'Puzzle', icon: '▦', art: '/public/games/symbols.svg', tone: 'orange', description: 'ক্লাসিক চিহ্ন ও সংখ্যার ধারাবাহিকতা পড়ে সঠিক পরের চিহ্নটি খুঁজে বের করো।', duration: '৫ প্রশ্ন', difficulty: 'Medium', featured: true },
  { id: 'reflex', title: 'রিং যোদ্ধা', category: 'Sports', icon: '◉', art: '/public/games/reflex.svg', tone: 'red', description: 'বাস্তব প্রশিক্ষণ রিংয়ের আলো জ্বলা প্যাডে দ্রুত ও নির্ভুল ট্যাপ করে রিফ্লেক্স অনুশীলন করো।', duration: '৩০ সেকেন্ড', difficulty: 'Medium', featured: true },
  { id: 'cards-pro', title: 'তাসের ঝড় প্লাস', category: 'Table', icon: '♣', art: '/public/games/cards-pro.svg', tone: 'green', description: 'কার্ড টেবিলে ১ থেকে ১৬ পর্যন্ত নম্বরের কার্ড দ্রুত ও সঠিক ক্রমে সাজাও।', duration: '৬০ সেকেন্ড', difficulty: 'Hard', featured: true },
  { id: 'maze', title: 'খনি অনুসন্ধান', category: 'Puzzle', icon: '⌖', art: '/public/games/maze.svg', tone: 'cyan', description: 'খনির মানচিত্রে আগে থেকে দেখা পাথুরে বাধা এড়িয়ে নিরাপদ পথ ধরে গন্তব্যে পৌঁছাও।', duration: '২৫ ঘর', difficulty: 'Hard', featured: true },
  { id: 'ball', title: 'বল ঝরনা', category: 'Arcade', icon: '●', art: '/public/games/ball.svg', tone: 'blue', description: 'ধাতব পিনের ভেতর বলের গতি ও বাউন্স দেখে লক্ষ্য বাক্সে পৌঁছানোর চেষ্টা করো।', duration: '৫ বল', difficulty: 'Medium', featured: true },
  { id: 'wheel', title: 'ভাগ্য চাকা', category: 'Arcade', icon: '◉', art: '/public/games/wheel.svg', tone: 'violet', description: 'ধাতব রঙিন চাকাকে ঘুরিয়ে লক্ষ্য রঙের কাছে সঠিক সময়ে থামাও—কোনো পুরস্কার নেই।', duration: '৫ রাউন্ড', difficulty: 'Medium', featured: true },
  { id: 'fishing', title: 'মাছ শিকার', category: 'Adventure', icon: '≈', art: '/public/games/fishing.svg', tone: 'cyan', description: 'জলের নিচে চলমান মাছের গতিপথ বুঝে সঠিক জায়গায় ছিপ ফেলো।', duration: '৫ কাস্ট', difficulty: 'Medium', featured: true },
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
  { title: 'কার্ড টেবিলে মনোযোগের খেলা', subtitle: 'তাসের ঝড়', copy: 'কার্ডের জোড়া খুঁজে বোর্ড পরিষ্কার করো।', art: '/public/assets/banner-cards.svg', game: 'cards', tag: 'CARD TABLE', accent: 'pool' },
  { title: 'আকাশে তোমার নিয়ন্ত্রণ', subtitle: 'আকাশ যাত্রা', copy: 'বিমান চালিয়ে চেকপয়েন্ট পেরিয়ে এগিয়ে যাও।', art: '/public/assets/banner-flight.svg', game: 'flight', tag: 'FLIGHT SIMULATION', accent: 'sky' },
  { title: 'রত্নের আলোয় পাজল', subtitle: 'রত্ন ভাণ্ডার', copy: 'রত্ন মিলিয়ে নিজের সর্বোচ্চ স্কোর তৈরি করো।', art: '/public/assets/banner-puzzle.svg', game: 'gems', tag: 'GEM PUZZLE', accent: 'gem' },
  { title: 'প্রশিক্ষণ রিংয়ে রিফ্লেক্স', subtitle: 'রিং যোদ্ধা', copy: 'আলো জ্বলা প্যাডে দ্রুত ও নির্ভুল ট্যাপ করো।', art: '/public/assets/banner-sports.svg', game: 'reflex', tag: 'REFLEX TRAINING', accent: 'field' },
  { title: 'জলের নিচে অভিযান', subtitle: 'মাছ শিকার', copy: 'মাছের গতিপথ বুঝে সঠিক সময়ে কাস্ট করো।', art: '/public/assets/banner-racing.svg', game: 'fishing', tag: 'FISHING CHALLENGE', accent: 'water' },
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
  return `<div class="notice-bar"><span class="notice-sound">◖))</span><div class="notice-marquee"><span>GAMEVERSE PLAY ZONE · NO REAL MONEY • NO PAYMENTS • FREE ENTERTAINMENT · সব স্কোর ও XP কাল্পনিক</span></div><button data-action="navigate" data-route="help" aria-label="Help and support">✉</button></div>`;
}
function spotlightBanner() {
  return `<section class="spotlight-banner"><img src="/public/assets/banner-flight.svg" alt="" loading="lazy"/><div class="spotlight-tint"></div><div class="spotlight-copy"><span>✦ DAILY SKILL CHALLENGE</span><b>আজ নিজের রেকর্ড ভাঙো!</b><small>ফ্রি গেম · নিজের স্কোর · কোনো পুরস্কার বা অর্থ নয়</small></div><button data-action="play-game" data-game="flight" aria-label="Play flight challenge">খেলো ↗</button></section>`;
}

function homePage() {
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
  return `${pageHeading('GAMEVERSE LIBRARY', 'সব গেম <span>এক জায়গায়।</span>', 'দশটি ফ্রি গেম—কার্ড, ফ্লাইট, রত্ন, লজিক, রিফ্লেক্স, বল ও ফিশিং চ্যালেঞ্জ।', '<span class="heading-counter">10 <small>GAMES</small></span>')}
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
  return `${pageHeading('DEMO CONFIGURATION', 'Game <span>manager.</span>', 'Optional local-only tools to edit demo game titles, descriptions, categories, and visual labels. No accounts or financial controls.')}<div class="admin-warning"><span>ⓘ</span><p><b>Local demo admin panel</b>Changes are saved only in this browser. This is not a secure production administration system and does not connect to a server.</p><span class="demo-pill">NO FINANCIAL CONTROLS</span></div><div class="admin-list">${GAME_CATALOG.map((base) => { const game = getGame(base.id); return `<form class="admin-game-form" data-game-form="${game.id}"><div class="admin-game-head"><span class="history-game-icon tone-${safe(game.tone)}">${safe(game.icon)}</span><div><b>${safe(base.title)}</b><small>Game ID: ${base.id}</small></div><span class="admin-edit-label">EDITABLE</span></div><div class="admin-fields"><label>Game title<input name="title" maxlength="40" value="${safe(game.title)}" required/></label><label>Category<select name="category">${['Arcade', 'Racing', 'Sports', 'Simulation', 'Table', 'Puzzle', 'Adventure'].map((cat) => `<option ${game.category === cat ? 'selected' : ''}>${cat}</option>`).join('')}</select></label><label class="wide-field">Description<textarea name="description" maxlength="180" rows="2" required>${safe(game.description)}</textarea></label></div><div class="admin-form-foot"><span>Demo settings only</span><button class="small-action" type="submit">Save changes</button></div></form>`; }).join('')}</div><div class="admin-reset-row"><div><b>Restore original game details</b><small>Reset only the game text and category overrides in this browser.</small></div><button class="outline-button" data-action="reset-games">Reset game content</button></div>`;
}
function gameInstructions(game) {
  const tips = {
    cards: ['১৬টি কার্ডের প্রতিটিতে ট্যাপ করে সামনের দিক দেখো।', 'একই চিহ্ন ও র‍্যাঙ্কের দুটি কার্ড মিললে জোড়াটি বোর্ড থেকে সরবে।', '৮টি জোড়া মিলিয়ে যত কম চালে সম্ভব বোর্ড শেষ করো।'],
    flight: ['স্ক্রিনে টাচ/ড্র্যাগ বা উপরের-নিচের বোতামে বিমান চালাও।', 'রিং ও চেকপয়েন্টের দিকে এগোও, ঝড়ের মেঘ এড়িয়ে চলো।', '৪৫ সেকেন্ডের মধ্যে নিজের সেরা ফ্লাইট স্কোর গড়ো।'],
    gems: ['পাশাপাশি দুটি রত্ন নির্বাচন করে অদলবদল করো।', 'এক লাইনে একই রঙের ৩টি বা বেশি রত্ন মিললে সেগুলো ভেঙে যাবে।', '১৫টি মুভে যত বেশি রত্ন মিলাতে পারো চেষ্টা করো।'],
    symbols: ['প্রতিটি প্রশ্নে ধারাবাহিক চিহ্ন বা সংখ্যা লক্ষ্য করো।', 'চারটি বিকল্পের মধ্যে সঠিক পরের চিহ্নটি নির্বাচন করো।', 'পাঁচটি প্রশ্ন শেষ হলে তোমার স্কোর দেখা যাবে।'],
    reflex: ['প্রশিক্ষণ রিংয়ে যে প্যাডটি আলো জ্বালাবে সেটিতে দ্রুত ট্যাপ করো।', 'ভুল প্যাডে ট্যাপ করলে ভুলের সংখ্যা বাড়বে।', '৩০ সেকেন্ডে যত বেশি সঠিক ট্যাপ করতে পারো করো।'],
    'cards-pro': ['কার্ড টেবিলের ১৬টি নম্বর কার্ড দেখো।', '১ থেকে শুরু করে পরের সঠিক নম্বরের কার্ডে ট্যাপ করো।', '৬০ সেকেন্ডে যত কম ভুলে সব কার্ড শেষ করো।'],
    maze: ['মানচিত্রে বাধাগুলো আগে থেকেই দেখা যাবে।', 'তীর বোতাম বা কিবোর্ডে উপর-নিচ-বাম-ডান চালাও।', 'নিরাপদ পথ ধরে শুরু থেকে শেষ ঘরে পৌঁছাও।'],
    ball: ['বল ছাড়ার আগে বোর্ডে বাম-ডান লক্ষ্য ঠিক করো।', 'বলটি মাধ্যাকর্ষণে পিনে ধাক্কা খেয়ে নিচে নামবে।', 'পাঁচটি বলের লক্ষ্য বাক্সের স্কোর যোগ হবে।'],
    wheel: ['চাকা ঘোরাও বোতামে ট্যাপ করে চাকা চালু করো।', 'নির্দিষ্ট লক্ষ্য রঙের কাছে এলে থামাও চাপো।', 'এটি শুধু সময় ও নির্ভুলতার খেলা—কোনো পুরস্কার নেই।'],
    fishing: ['আঙুল/মাউস দিয়ে পানির মধ্যে লক্ষ্য ঠিক করো।', 'মাছের চলার দিক ও গতি দেখে ছিপ ফেলো।', 'পাঁচটি কাস্টে কতটি মাছ ধরতে পারো দেখো।'],
  }[game.id] || [];
  return `<div class="instruction-list">${tips.map((tip, i) => `<div><span>0${i + 1}</span><p>${tip}</p></div>`).join('')}</div>`;
}

function gameIntro(game) {
  return `<div class="game-screen"><div class="game-breadcrumb"><button data-action="navigate" data-route="games">← সব গেম</button><span>/</span><span>${safe(game.category)}</span></div><div class="game-intro-layout"><section class="game-intro-main"><div class="game-intro-art"><img src="${safe(game.art)}" alt="${safe(game.title)} artwork"/><span class="intro-art-tag">DEMO ONLY</span></div><div class="eyebrow">${safe(game.category.toUpperCase())} · ${safe(game.difficulty.toUpperCase())}</div><h1>${safe(game.title)}</h1><p class="game-description">${safe(game.description)}</p><div class="game-meta-pills"><span>◷ ${safe(game.duration)}</span><span>✦ Free to play</span><span>◎ Demo score only</span></div><button class="primary-button start-game-button" data-action="start-game" data-game="${game.id}">খেলা শুরু করো <span>↗</span></button><div class="game-safety-note">ⓘ কোনো টাকা, পেমেন্ট, বাজি বা নগদ পুরস্কার নেই। সব স্কোর কাল্পনিক ডেমো রেকর্ড।</div></section><aside class="game-instructions"><div class="eyebrow">HOW TO PLAY</div><h3>খেলার নিয়ম</h3>${gameInstructions(game)}<div class="how-xp"><span>✦</span><div><b>Demo XP</b><small>শুধু এই ব্রাউজারে ব্যক্তিগত অগ্রগতি দেখানোর জন্য।</small></div></div></aside></div></div>`;
}
function gameHeader(game, label = 'GAME IN PROGRESS') {
  return `<div class="game-play-head"><div><span class="eyebrow">${label}</span><h2>${safe(game.title)}</h2></div><span class="demo-pill">DEMO ONLY</span></div>`;
}
function gameResult(game) {
  const result = state.game.result || { score: 0, xp: 0, summary: 'Round completed.' };
  return `${gameHeader(game, 'ROUND COMPLETE')}<div class="result-panel"><div class="result-confetti">✦</div><span class="eyebrow">NICE PLAYING, ${safe(data.profile.username.toUpperCase())}</span><h2>Round <span>complete.</span></h2><p>${safe(result.summary)}</p><div class="result-score-grid"><div><span>${Number(result.score).toLocaleString()}</span><small>DEMO SCORE</small></div><div><span>+${result.xp}</span><small>DEMO XP EARNED</small></div><div><span>LV ${xpLevel()}</span><small>YOUR LEVEL</small></div></div>${result.newAchievements?.length ? `<div class="new-badges"><b>✦ New achievement unlocked</b><span>${result.newAchievements.map(safe).join(' · ')}</span></div>` : ''}<div class="result-disclaimer">ⓘ All points and scores are fictional and have no monetary value.</div><div class="result-actions"><button class="primary-button" data-action="restart-game" data-game="${game.id}">Play again ↻</button><button class="outline-button" data-action="navigate" data-route="games">Explore other games</button></div></div>`;
}

const ARCADE_IDS = new Set(['cards','flight','gems','symbols','reflex','cards-pro','maze','ball','wheel','fishing']);

function createArcadeEngine(id) {
  return {
    id, running: false, rafId: 0, lastFrame: 0, elapsed: 0,
    module: createModularArcadeGame(id), score: 0, summary: '',
  };
}
function canvasGame(game) {
  const controls = {
    flight: '<button class="arcade-control" data-action="arcade-up">▲ <small>উপরে</small></button><button class="arcade-control" data-action="arcade-down">▼ <small>নিচে</small></button>',
    maze: '<button class="arcade-control" data-action="arcade-up">↑</button><button class="arcade-control" data-action="arcade-left">←</button><button class="arcade-control" data-action="arcade-down">↓</button><button class="arcade-control" data-action="arcade-right">→</button>',
    ball: '<button class="arcade-control shoot-control" data-action="arcade-drop">বল ছাড়ো</button>',
    wheel: '<button class="arcade-control" data-action="arcade-spin">চাকা ঘোরাও</button><button class="arcade-control shoot-control" data-action="arcade-stop">থামাও</button>',
    fishing: '<button class="arcade-control shoot-control" data-action="arcade-cast">ছিপ ফেলো</button>',
    symbols: '<button class="arcade-control" data-action="arcade-next">পরের প্রশ্ন</button>',
  }[game.id] || '<span class="arcade-control-note">খেলার মাঠে ট্যাপ করে খেলো</span>';
  const hints = {
    cards:'কার্ড টেবিলে ট্যাপ করে একই জোড়া খুঁজে বের করো।',
    flight:'আঙুল টেনে বিমান চালাও; কিবোর্ডের ↑ ↓-ও ব্যবহার করতে পারো।',
    gems:'পাশাপাশি দুটি রত্নে ট্যাপ করে অদলবদল করো।',
    symbols:'ক্যানভাসে সঠিক উত্তরটি নির্বাচন করো, তারপর NEXT চাপো।',
    reflex:'আলো জ্বলা প্রশিক্ষণ প্যাডে ট্যাপ করো।',
    'cards-pro':'কার্ডের সঠিক নম্বরটি ক্রমানুসারে ট্যাপ করো।',
    maze:'দৃশ্যমান মানচিত্রে চলার দিক বেছে নাও।',
    ball:'লক্ষ্য সরিয়ে বল ছাড়ো; বলের পদার্থবিদ্যা দেখো।',
    wheel:'লক্ষ্য রঙের দিকে চাকা এলে থামাও চাপো।',
    fishing:'জলের মধ্যে লক্ষ্য সরিয়ে ছিপ ফেলো।',
  };
  return `${gameHeader(game)}<div class="arcade-shell">
    <div class="arcade-hud">
      <div><small>DEMO SCORE</small><b id="arcade-score">0</b></div>
      <div><small>TIME / MOVES</small><b id="arcade-time">00:00</b></div>
      <div><small>STATUS</small><b id="arcade-status">READY</b></div>
    </div>
    <div class="arcade-canvas-frame"><canvas id="arcade-canvas" width="960" height="540" tabindex="0" aria-label="${safe(game.title)} খেলার মাঠ"></canvas><span class="canvas-demo-tag">DEMO ONLY</span></div>
    <p class="arcade-hint"><span>ⓘ</span>${hints[game.id] || 'স্ক্রিনে ট্যাপ করে খেলো।'}</p>
    <div class="arcade-controls">${controls}<button class="arcade-control exit-control" data-action="arcade-exit">রাউন্ড শেষ</button></div>
    <div class="arcade-disclaimer">ফ্রি ডেমো, আসল টাকার খেলা নয় · কোনো পেমেন্ট বা নগদ পুরস্কার নেই · XP কাল্পনিক</div>
  </div>`;
}
function arcadePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return { x: Math.max(0, Math.min(960, (event.clientX - rect.left) * 960 / rect.width)), y: Math.max(0, Math.min(540, (event.clientY - rect.top) * 540 / rect.height)) };
}
function arcadePointer(engine, canvas, event, move = false) {
  const point = arcadePoint(canvas, event);
  if (move) engine.module.move?.(point.x, point.y, event);
  else engine.module.pointer?.(point.x, point.y, event);
}
function mountArcadeCanvas() {
  const canvas = document.querySelector('#arcade-canvas');
  const engine = state.game?.engine;
  if (!canvas || !engine || engine.running) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) { toast('এই ব্রাউজারে ক্যানভাস গেম চালানো যাচ্ছে না।'); return; }
  engine.canvas = canvas;
  engine.ctx = ctx;
  engine.running = true;
  canvas.addEventListener('pointermove', (event) => {
    if (state.game?.engine === engine && engine.running) arcadePointer(engine, canvas, event, true);
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (state.game?.engine !== engine || !engine.running) return;
    event.preventDefault(); canvas.focus(); arcadePointer(engine, canvas, event, false);
  });
  engine.rafId = requestAnimationFrame((time) => arcadeFrame(time, engine));
}
function initArcadeGame(id) {
  state.game.engine = createArcadeEngine(id);
}
function finishArcade(engine, interrupted = false) {
  if (!engine.running) return;
  engine.running = false;
  const score = Math.max(0, Math.round(engine.module.score || 0));
  const xp = interrupted ? 0 : Math.max(4, Math.min(45, Math.floor(score / 110) + 4));
  completeGame(engine.id, score, xp, interrupted ? 'রাউন্ডটি মাঝপথে শেষ হয়েছে।' : (engine.module.summary || 'রাউন্ড সম্পন্ন হয়েছে।'));
}
function arcadeButton(action) {
  const engine = state.game?.engine;
  if (!engine?.running) return;
  const controls = {
    'arcade-up':'up','arcade-down':'down','arcade-left':'left','arcade-right':'right',
    'arcade-drop':'drop','arcade-spin':'spin','arcade-stop':'stop','arcade-cast':'cast','arcade-next':'next',
  };
  const command = controls[action];
  if (command) engine.module.action?.(command);
}
function arcadeFrame(time, engine) {
  if (!engine.running || state.game?.engine !== engine) return;
  const dt = engine.lastFrame ? Math.min(0.04, (time - engine.lastFrame) / 1000) : 0.016;
  engine.lastFrame = time; engine.elapsed += dt;
  engine.module.update?.(dt);
  engine.score = Math.max(0, Math.round(engine.module.score || 0));
  engine.module.draw?.(engine.ctx);
  const score = document.querySelector('#arcade-score');
  const timer = document.querySelector('#arcade-time');
  const status = document.querySelector('#arcade-status');
  if (score) score.textContent = engine.score.toLocaleString();
  if (timer) timer.textContent = Math.floor(engine.elapsed / 60).toString().padStart(2,'0') + ':' + Math.floor(engine.elapsed % 60).toString().padStart(2,'0');
  if (status) status.textContent = engine.module.status || 'চলছে';
  if (engine.module.complete) { finishArcade(engine, false); return; }
  engine.rafId = requestAnimationFrame((next) => arcadeFrame(next, engine));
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
  if (ARCADE_IDS.has(id)) initArcadeGame(id);
  render();
}
function handleClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action === 'navigate') navigate(button.dataset.route);
  if (action === 'play-game') gameRoute(button.dataset.game);
  if (action === 'start-game') startGame(button.dataset.game);
  if (action === 'open-help') navigate('help');
  if (action === 'set-category') {
    state.category = button.dataset.category;
    state.route = 'games';
    if (location.hash !== '#games') location.hash = 'games';
    render();
  }
  if (action === 'choose-avatar') { data.profile.avatar = button.dataset.avatar; persist(); render(); toast('Avatar updated.'); }
  if (action === 'daily-challenge') { navigate('games'); toast('আজকের ফ্রি চ্যালেঞ্জ থেকে একটি গেম বেছে নাও।'); }
  if (action === 'restart-game') startGame(button.dataset.game);
  if (action === 'slide-next') {
    state.carouselIndex = (state.carouselIndex + 1) % HOME_SLIDES.length;
    const slot = document.querySelector('#home-carousel-slot');
    if (slot) slot.innerHTML = heroCarousel();
  }
  if (action === 'slide-prev') {
    state.carouselIndex = (state.carouselIndex - 1 + HOME_SLIDES.length) % HOME_SLIDES.length;
    const slot = document.querySelector('#home-carousel-slot');
    if (slot) slot.innerHTML = heroCarousel();
  }
  if (action === 'slide-to') {
    const index = Number(button.dataset.index);
    if (Number.isInteger(index) && index >= 0 && index < HOME_SLIDES.length) {
      state.carouselIndex = index;
      const slot = document.querySelector('#home-carousel-slot');
      if (slot) slot.innerHTML = heroCarousel();
    }
  }
  if (action.startsWith('arcade-') && action !== 'arcade-exit') arcadeButton(action);
  if (action === 'arcade-exit') {
    const engine = state.game?.engine;
    if (engine?.running) finishArcade(engine, true);
    else navigate('games');
  }
  if (action === 'reset-games') { data.gameOverrides = {}; persist(); render(); toast('Game details restored.'); }
}
function handleSubmit(event) {
  const form = event.target;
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
  if (state.route.startsWith('game/') && state.phase === 'playing') {
    if (event.key === 'ArrowLeft') { event.preventDefault(); arcadeButton('arcade-left'); }
    if (event.key === 'ArrowRight') { event.preventDefault(); arcadeButton('arcade-right'); }
    if (event.key === 'ArrowUp') { event.preventDefault(); arcadeButton('arcade-up'); }
    if (event.key === 'ArrowDown') { event.preventDefault(); arcadeButton('arcade-down'); }
    if (event.key === ' ' || event.key === 'Enter') {
      const engine = state.game?.engine;
      if (engine && ['football','basketball','pool','bubble'].includes(engine.id)) { event.preventDefault(); arcadeShoot(engine); }
    }
  }
});
if (!location.hash) location.hash = 'home';
state.route = location.hash.slice(1) || 'home';
if (state.route.startsWith('game/')) state.route = 'home';
render();
