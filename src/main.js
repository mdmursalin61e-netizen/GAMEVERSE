import { createGame } from "./games/index.js";
import { GAME_CONFIG } from "./games/config.js";
import { createCanvasRuntime } from "./games/runtime.js";

const STORAGE_KEY = "gameverse-demo-v1";
const INITIAL_POINTS = 10000;
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const app = document.querySelector("#app");

const GAME_RULES = {
  cards: ["৫×৪ বোর্ডে ২০টি কার্ড ঢাকা থাকবে।", "দুটি কার্ড খুলে একই র‍্যাঙ্ক ও suit মেলাও।", "১০টি জোড়া মিলিয়ে কম চাল ও কম সময়ে শেষ করো।"],
  flight: ["টাচ/ড্র্যাগ বা উপরের-নিচের বোতামে জেট চালাও।", "সোনালি ওয়েপয়েন্ট রিং ও নীল স্টার সংগ্রহ করো।", "ঝড়ের মেঘ এড়িয়ে ৪৫ সেকেন্ডের ফ্লাইট শেষ করো; ৩টি শিল্ড আছে।"],
  gems: ["৩×৩ পাথরের বোর্ডে পাশাপাশি দুটি রত্ন বদলাও।", "এক সারি, কলাম বা তির্যক পথে ৩টি একই রঙ মিলাও।", "১২টি চালের মধ্যে যত বেশি কম্বিনেশন তৈরি করা যায় চেষ্টা করো।"],
  symbols: ["রেট্রো মেশিনে তিনটি রিল আলাদা আলাদা ঘুরবে।", "প্রতিটি রিলের লক্ষ্য চিহ্ন উপরে দেখানো হবে।", "সঠিক সময়ে প্রতিটি রিল ট্যাপ করে থামাও; নির্ভুলতায় বেশি স্কোর।"],
  reflex: ["প্রশিক্ষণ রিংয়ে যে প্যাডটি আলো জ্বালাবে সেটিতে দ্রুত ট্যাপ করো।", "ভুল প্যাডে ট্যাপ করলে ভুলের সংখ্যা বাড়বে, স্কোর কমবে না।", "৩০ সেকেন্ডে যত বেশি সঠিক ট্যাপ করতে পারো করো।"],
  "cards-pro": ["সবুজ টেবিলের ১৬টি নম্বর কার্ড দেখো।", "১ থেকে ১৬ পর্যন্ত সঠিক ক্রমে কার্ডে ট্যাপ করো।", "৬০ সেকেন্ডের মধ্যে কম ভুলে বোর্ড পরিষ্কার করো।"],
  maze: ["৫×৫ গুহার মানচিত্রে পাথরের বাধা দেখা যাবে।", "তীর বোতাম, কিবোর্ড বা পাশের ঘরে ট্যাপ করে চলাফেরা করো।", "শুরু থেকে স্ফটিক-চিহ্নিত গন্তব্যে পৌঁছাও।"],
  ball: ["পিনবোর্ডের ওপর বল ছাড়ার অবস্থান বেছে নাও।", "বলটি মাধ্যাকর্ষণে পিনে ধাক্কা খেয়ে নিচে নামবে।", "পাঁচটি বলের প্রতিটির নিচের স্কোর-ঘর যোগ হয়ে মোট স্কোর হবে।"],
  wheel: ["রঙিন চাকায় স্পিন চাপলে চাকা ঘুরবে।", "লক্ষ্য রঙটি উপরে আসার কাছাকাছি হলে থামাও চাপো।", "পাঁচ রাউন্ডে টাইমিং যত নিখুঁত হবে, স্কোর তত বেশি হবে।"],
  fishing: ["মাউস/আঙুল দিয়ে পানির মধ্যে লক্ষ্য ঠিক করো।", "মাছের চলার দিক ও গতি দেখে ছিপ ফেলো।", "পাঁচটি কাস্টে যত বেশি মাছ ধরতে পারো চেষ্টা করো।"],
};

const rawState = (() => {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
})();

const data = {
  profile: rawState.profile && typeof rawState.profile === "object" ? rawState.profile : { username: "NovaPlayer", avatar: "🧑‍🚀", xp: 0, createdAt: Date.now() },
  history: Array.isArray(rawState.history) ? rawState.history.slice(0, 40) : [],
  achievements: Array.isArray(rawState.achievements) ? rawState.achievements : [],
  dailyClaimed: typeof rawState.dailyClaimed === "string" ? rawState.dailyClaimed : "",
  gameOverrides: rawState.gameOverrides && typeof rawState.gameOverrides === "object" ? rawState.gameOverrides : {},
  points: Number.isFinite(Number(rawState.points)) && Number(rawState.points) >= 0 ? Math.floor(Number(rawState.points)) : INITIAL_POINTS,
  favorites: Array.isArray(rawState.favorites) ? rawState.favorites.filter((id) => GAME_CONFIG.some((game) => game.id === id)) : ["cards", "flight"],
  highScores: rawState.highScores && typeof rawState.highScores === "object" ? rawState.highScores : {},
  sound: rawState.sound !== false,
};

data.profile = {
  username: typeof data.profile.username === "string" ? data.profile.username : "NovaPlayer",
  avatar: typeof data.profile.avatar === "string" ? data.profile.avatar : "🧑‍🚀",
  xp: Number.isFinite(Number(data.profile.xp)) ? Math.max(0, Number(data.profile.xp)) : 0,
  createdAt: Number.isFinite(Number(data.profile.createdAt)) ? Number(data.profile.createdAt) : Date.now(),
};

const state = {
  tab: "home", gameId: null, phase: "intro", module: null, runtime: null,
  paused: false, modal: null, particlesFrame: 0, toastTimer: 0, canvasMounted: false,
};

const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

function bn(value, decimals = 0) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "০";
  return number.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    .replace(/[0-9]/g, (digit) => BN_DIGITS[Number(digit)]);
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch { showToast("এই ব্রাউজারে অগ্রগতি সংরক্ষণ করা যায়নি।"); }
}

function showToast(message) {
  let node = document.querySelector(".da-toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "da-toast";
    document.body.append(node);
  }
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => node.classList.remove("show"), 2500);
}

const soundEngine = {
  context: null,
  tone(frequency = 520, duration = 0.07, type = "sine", volume = 0.08) {
    if (!data.sound) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      this.context ||= new AudioContextClass();
      if (this.context.state === "suspended") this.context.resume();
      const start = this.context.currentTime;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    } catch {
      // Audio is optional; gameplay continues when it is unavailable.
    }
  },
  tap() { this.tone(540, 0.045, "sine", 0.07); },
  tick() { this.tone(830, 0.028, "triangle", 0.045); },
  success() {
    this.tone(523.25, 0.1, "triangle", 0.09);
    setTimeout(() => this.tone(659.25, 0.12, "triangle", 0.08), 85);
    setTimeout(() => this.tone(783.99, 0.15, "triangle", 0.08), 170);
  },
};

function gameDetails(id) {
  const base = GAME_CONFIG.find((item) => item.id === id);
  if (!base) return null;
  const override = data.gameOverrides[id] || {};
  return { ...base, title: override.title || base.title, description: override.description || base.description };
}

function levelFor(xp = data.profile.xp) {
  return Math.floor(Math.max(0, Number(xp) || 0) / 100) + 1;
}

function startBackgroundParticles() {
  const canvas = document.createElement("canvas");
  canvas.id = "da-bg-particles";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const particles = Array.from({ length: 38 }, () => ({
    x: Math.random(), y: Math.random(), radius: 0.8 + Math.random() * 1.8,
    alpha: 0.16 + Math.random() * 0.5, speed: 0.025 + Math.random() * 0.08,
    phase: Math.random() * Math.PI * 2,
  }));
  const resize = () => {
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = (time) => {
    ctx.clearRect(0, 0, width, height);
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    particles.forEach((particle) => {
      if (!reduceMotion) {
        particle.y -= particle.speed / 110;
        particle.phase += 0.004;
        if (particle.y < -0.02) { particle.y = 1.02; particle.x = Math.random(); }
      }
      ctx.globalAlpha = particle.alpha * (0.7 + Math.sin(time * 0.001 + particle.phase) * 0.25);
      ctx.fillStyle = "#ffe7a0";
      ctx.beginPath(); ctx.arc(particle.x * width, particle.y * height, particle.radius, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    state.particlesFrame = requestAnimationFrame(draw);
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });
  state.particlesFrame = requestAnimationFrame(draw);
}

function appHeader() {
  return `<header class="da-header">
    <button class="da-brand" data-action="go-home" aria-label="GAMEVERSE হোম">
      <span class="da-brand-emblem">✦</span>
      <span class="da-brand-copy"><b>GAMEVERSE</b><small>ফ্রি আর্কেড · DEMO ONLY</small></span>
    </button>
    <div class="da-header-right">
      <div class="da-points-pill" title="অর্জিত ফ্রি ডেমো পয়েন্ট"><span>◆</span><b id="header-points">${bn(data.points)}</b></div>
      <button class="da-icon-button" data-action="toggle-sound" aria-label="সাউন্ড ${data.sound ? "চালু" : "বন্ধ"}">${data.sound ? "🔊" : "🔇"}</button>
    </div>
  </header>`;
}

function bottomNav() {
  const items = [
    ["home", "⌂", "হোম"], ["favorites", "★", "প্রিয়"], ["highscores", "🏆", "সেরা স্কোর"],
    ["rules", "▤", "নিয়ম"], ["settings", "⚙", "সেটিংস"],
  ];
  return `<nav class="da-bottom-nav" aria-label="প্রধান মেনু">${items.map(([id, icon, label]) => `
    <button class="da-nav-button ${state.tab === id ? "active" : ""}" data-action="tab" data-tab="${id}">
      <span class="da-nav-icon">${icon}</span><small>${label}</small>
    </button>`).join("")}</nav>`;
}

function gameCard(game) {
  const favorite = data.favorites.includes(game.id);
  return `<article class="da-game-card">
    <button class="da-card-play" data-action="open-game" data-game="${safe(game.id)}" aria-label="${safe(game.title)} খেলো">
      <span class="da-card-art tone-${safe(game.tone)}">
        <img src="${safe(game.art)}" alt="" loading="lazy" decoding="async"/>
        <span class="da-art-glow"></span><span class="da-art-tag">FREE PLAY</span>
      </span>
      <span class="da-card-ribbon"><b>${safe(game.title)}</b><span>${safe(game.duration)}</span></span>
    </button>
    <button class="da-favorite ${favorite ? "active" : ""}" data-action="favorite" data-game="${safe(game.id)}" aria-label="${favorite ? "প্রিয় থেকে সরাও" : "প্রিয়তে যোগ করো"}">${favorite ? "★" : "☆"}</button>
  </article>`;
}

function gameGrid(items) {
  if (!items.length) return `<div class="da-empty"><span>☆</span><b>এখনো কোনো প্রিয় গেম নেই</b><p>হোম থেকে গেম কার্ডের তারায় চাপ দিয়ে প্রিয়তে যোগ করো।</p></div>`;
  return `<div class="da-games-grid">${items.map(gameCard).join("")}</div>`;
}

function homeTab() {
  return `<section class="da-main-view">
    <div class="da-section-head"><div><span>GAMEVERSE PLAY ZONE</span><h1>🎮 ফ্রি আর্কেড</h1></div><small>১০টি গেম</small></div>
    <div class="da-hero-banner">
      <div class="da-hero-copy"><span>✦ PLAY · EXPLORE · ENJOY</span><h2>আজ কোন চ্যালেঞ্জ<br/><em>খেলবে?</em></h2><p>১০টি আলাদা স্কিল গেম, এক জায়গায়। সব খেলা ফ্রি।</p><button data-action="open-game" data-game="flight">আকাশ যাত্রা খেলো ↗</button></div>
      <img src="/public/games/flight.svg" alt="রাতের আকাশে রুপালি জেট" loading="eager"/>
      <span class="da-hero-orbit orbit-one"></span><span class="da-hero-orbit orbit-two"></span>
    </div>
    <div class="da-notice"><span>ⓘ</span><p>ফ্রি ডেমো বিনোদন · কোনো টাকা, বাজি, পেমেন্ট বা নগদ পুরস্কার নেই।</p><b>DEMO</b></div>
    <div class="da-section-head da-games-title"><div><span>CHOOSE YOUR GAME</span><h2>সব গেম</h2></div><small>${bn(GAME_CONFIG.length)}টি</small></div>
    ${gameGrid(GAME_CONFIG.map((game) => gameDetails(game.id)))}
    <div class="da-footer">GAMEVERSE ✦ PLAY. EXPLORE. ENJOY.<small>সব স্কোর ও পয়েন্ট কাল্পনিক · শুধু বিনোদনের জন্য</small></div>
  </section>`;
}

function favoritesTab() {
  const items = GAME_CONFIG.filter((game) => data.favorites.includes(game.id)).map((game) => gameDetails(game.id));
  return `<section class="da-main-view"><div class="da-section-head"><div><span>YOUR COLLECTION</span><h1>⭐ প্রিয় গেম</h1></div><small>${bn(items.length)}টি</small></div>${gameGrid(items)}</section>`;
}

function highscoresTab() {
  const rows = [...GAME_CONFIG].sort((a, b) => Number(data.highScores[b.id] || 0) - Number(data.highScores[a.id] || 0));
  return `<section class="da-main-view"><div class="da-section-head"><div><span>PERSONAL BEST</span><h1>🏆 সেরা স্কোর</h1></div><small>ডেমো রেকর্ড</small></div>
    <div class="da-score-list">${rows.map((game, index) => `<button class="da-score-row" data-action="open-game" data-game="${game.id}">
      <span class="da-score-rank">${bn(index + 1)}</span><span class="da-score-icon">${safe(game.icon)}</span>
      <span class="da-score-name"><b>${safe(game.title)}</b><small>${safe(game.category)}</small></span>
      <strong>${bn(data.highScores[game.id] || 0)} <small>স্কোর</small></strong>
    </button>`).join("")}</div>
    <div class="da-footnote">স্কোর শুধু এই ব্রাউজারের ব্যক্তিগত রেকর্ড; কোনো পুরস্কার বা নগদ মূল্য নেই।</div>
  </section>`;
}

function rulesTab() {
  return `<section class="da-main-view"><div class="da-section-head"><div><span>HOW TO PLAY</span><h1>📖 নিয়ম</h1></div><small>১০টি গেম</small></div>
    <article class="da-info-panel"><h3>সাধারণ নিয়ম</h3><ul>
      <li>প্রতিটি গেম বিনামূল্যে শুরু হয়। খেলার জন্য কোনো পয়েন্ট খরচ হয় না।</li>
      <li>ভালো পারফরম্যান্সে ডেমো স্কোর ও XP বাড়ে; কোনো পয়েন্ট কাটা হয় না।</li>
      <li>সব পয়েন্ট, XP ও রেকর্ড কাল্পনিক এবং নগদে বদলানো যায় না।</li>
      <li>মোবাইলে টাচ, আর কম্পিউটারে মাউস ও কিবোর্ড ব্যবহার করতে পারো।</li>
    </ul></article>
    ${GAME_CONFIG.map((game) => `<article class="da-info-panel"><h3>${safe(game.title)}</h3><ul>${(GAME_RULES[game.id] || []).map((rule) => `<li>${safe(rule)}</li>`).join("")}</ul><button class="da-link-button" data-action="open-game" data-game="${game.id}">গেমটি খুলো →</button></article>`).join("")}
  </section>`;
}

function settingsTab() {
  const totalSessions = data.history.filter((item) => !String(item.id).startsWith("sample-")).length;
  return `<section class="da-main-view"><div class="da-section-head"><div><span>YOUR ARCADE</span><h1>⚙️ সেটিংস</h1></div><small>লোকাল সেটিংস</small></div>
    <article class="da-info-panel"><h3>ডেমো পয়েন্ট</h3><div class="da-settings-stat"><b>${bn(data.points)}</b><span>অর্জিত ফ্রি পয়েন্ট</span></div><p>এই পয়েন্ট শুধু স্কোর দেখানোর জন্য। কোনো গেম শুরু করতে পয়েন্ট লাগে না, এগুলো হারানোও যায় না।</p></article>
    <article class="da-info-panel"><h3>সাউন্ড</h3><p>গেমের ট্যাপ, ম্যাচ ও সফলতার শব্দ চালু/বন্ধ করো।</p><button class="da-wide-button" data-action="toggle-sound">${data.sound ? "🔊 সাউন্ড চালু" : "🔇 সাউন্ড বন্ধ"}</button></article>
    <article class="da-info-panel"><h3>তোমার অগ্রগতি</h3><div class="da-stat-grid"><div><b>${bn(data.profile.xp)}</b><small>DEMO XP</small></div><div><b>${bn(totalSessions)}</b><small>সেশন</small></div><div><b>${bn(levelFor())}</b><small>লেভেল</small></div></div></article>
    <article class="da-info-panel"><h3>ডেমো ডেটা রিসেট</h3><p>শুধু ডেমো পয়েন্ট ও ব্যক্তিগত সেরা স্কোর রিসেট হবে। গেম খেলার জন্য পয়েন্ট কাটা হয় না।</p><button class="da-danger-button" data-action="reset-demo">ফ্রি পয়েন্ট ও সেরা স্কোর রিসেট</button></article>
  </section>`;
}

function renderMainTab() {
  const views = { home: homeTab, favorites: favoritesTab, highscores: highscoresTab, rules: rulesTab, settings: settingsTab };
  return `<div class="da-app-shell">${appHeader()}${(views[state.tab] || homeTab)()}${bottomNav()}</div>`;
}

function gameHeader(game) {
  return `<div class="da-game-topbar">
    <button class="da-back-button" data-action="back">← ফিরে যান</button>
    <h2>${safe(game.title)}</h2>
    <button class="da-rules-button" data-action="show-rules">নিয়ম</button>
  </div>`;
}

function introScreen(game) {
  return `<div class="da-game-intro">
    <div class="da-game-preview tone-${safe(game.tone)}"><img src="${safe(game.art)}" alt="${safe(game.title)} artwork"/><span>FREE PLAY</span></div>
    <h1>${safe(game.title)}</h1><p class="da-game-description">${safe(game.description)}</p>
    <div class="da-instructions"><h3>খেলার নিয়ম</h3><ol>${(GAME_RULES[game.id] || []).map((rule) => `<li>${safe(rule)}</li>`).join("")}</ol></div>
    <div class="da-controls-row">
      <div class="da-mode-note"><small>ENTRY COST</small><b>ফ্রি</b><small>পয়েন্ট কাটা হবে না</small></div>
      <button class="da-start-circle" data-action="start-game" aria-label="খেলা শুরু"><span>▶</span><b>শুরু</b></button>
      <div class="da-mode-note"><small>DEMO SCORE</small><b>XP + স্কোর</b><small>শুধু ব্যক্তিগত রেকর্ড</small></div>
    </div>
  </div>`;
}

function gameControls(game) {
  const controls = {
    flight: '<button class="da-game-control" data-action="game-control" data-command="up">▲<small>উপরে</small></button><button class="da-game-control" data-action="game-control" data-command="down">▼<small>নিচে</small></button>',
    symbols: '<button class="da-game-control da-control-wide" data-action="game-control" data-command="stop">রিল থামাও</button>',
    maze: '<div class="da-direction-pad"><button data-action="game-control" data-command="up">↑</button><div><button data-action="game-control" data-command="left">←</button><button data-action="game-control" data-command="down">↓</button><button data-action="game-control" data-command="right">→</button></div></div>',
    ball: '<button class="da-game-control da-control-wide" data-action="game-control" data-command="drop">বল ছাড়ো</button>',
    wheel: '<button class="da-game-control" data-action="game-control" data-command="spin">চাকা ঘোরাও</button><button class="da-game-control da-control-wide" data-action="game-control" data-command="stop">থামাও</button>',
    fishing: '<button class="da-game-control da-control-wide" data-action="game-control" data-command="cast">ছিপ ফেলো</button>',
  };
  return controls[game.id] || '<span class="da-control-hint">খেলার মাঠে ট্যাপ করে খেলো</span>';
}

function gameplayScreen(game) {
  const size = state.module?.canvasSize || { width: 960, height: 540 };
  const shape = size.height > size.width ? "portrait" : "landscape";
  return `<div class="da-gameplay">
    <div class="da-game-hud">
      <div><small>স্কোর</small><b id="da-score">০</b></div>
      <div><small>সময়</small><b id="da-time">০০:০০</b></div>
      <div><small>অবস্থা</small><b id="da-status">চলছে</b></div>
    </div>
    <div class="da-game-stage"><canvas id="da-game-canvas" width="${size.width}" height="${size.height}" data-shape="${shape}" tabindex="0" aria-label="${safe(game.title)} খেলার মাঠ"></canvas></div>
    <div class="da-game-controls">${gameControls(game)}<button class="da-pause-button" data-action="pause-game">${state.paused ? "▶ চালু" : "Ⅱ পজ"}</button></div>
    <div class="da-game-hint">ⓘ ${safe((GAME_RULES[game.id] || ["খেলার মাঠে ট্যাপ করে খেলো।"])[0])}</div>
  </div>`;
}

function resultScreen(game) {
  const result = state.result || { score: 0, xp: 0, summary: "রাউন্ড সম্পন্ন হয়েছে।" };
  return `<div class="da-result-panel">
    <div class="da-result-emblem">✦</div><span>ROUND COMPLETE</span>
    <h1>দারুণ খেলেছ!</h1><p>${safe(result.summary)}</p>
    <div class="da-result-stats"><div><b>${bn(result.score)}</b><small>DEMO SCORE</small></div><div><b>+${bn(result.xp)}</b><small>DEMO XP</small></div></div>
    <div class="da-result-actions"><button class="da-wide-button" data-action="restart-game">আবার খেলো ↻</button><button class="da-outline-button" data-action="back">হোমে ফিরে যাও</button></div>
    <small class="da-fine-print">সব স্কোর ও XP কাল্পনিক। কোনো নগদ পুরস্কার নেই।</small>
  </div>`;
}

function renderGame() {
  const game = gameDetails(state.gameId);
  if (!game) { state.phase = "intro"; state.gameId = null; state.tab = "home"; return renderMainTab(); }
  const body = state.phase === "intro" ? introScreen(game) : state.phase === "playing" ? gameplayScreen(game) : resultScreen(game);
  return `<div class="da-app-shell da-game-app">${appHeader()}<main class="da-game-view">${gameHeader(game)}${body}<footer class="da-legal-footer">ফ্রি খেলা · আসল টাকা নেই · কোনো বাজি বা পেমেন্ট নেই</footer></main></div>`;
}

function render() {
  app.innerHTML = state.gameId ? renderGame() : renderMainTab();
  if (state.phase === "playing" && state.gameId && !state.runtime && !state.paused) mountGameCanvas();
}

function clearGame() {
  if (state.runtime) { state.runtime.destroy(); state.runtime = null; }
  state.module = null; state.paused = false; state.canvasMounted = false;
}

function openGame(id) {
  if (!GAME_CONFIG.some((game) => game.id === id)) return;
  clearGame(); state.gameId = id; state.phase = "intro"; state.result = null;
  soundEngine.tap(); render();
}

function startGame() {
  if (!state.gameId || state.phase === "playing") return;
  clearGame(); state.module = createGame(state.gameId);
  state.phase = "playing"; state.result = null; state.paused = false; render();
}

function mountGameCanvas() {
  const canvas = document.querySelector("#da-game-canvas");
  if (!canvas || !state.module || state.canvasMounted) return;
  state.canvasMounted = true;
  try {
    state.runtime = createCanvasRuntime(canvas, state.module, {
      onFrame: ({ score, elapsed, status }) => {
        const scoreNode = document.querySelector("#da-score");
        const timeNode = document.querySelector("#da-time");
        const statusNode = document.querySelector("#da-status");
        if (scoreNode) scoreNode.textContent = bn(score);
        if (timeNode) timeNode.textContent = bn(Math.floor(elapsed / 60)).padStart(2, "০") + ":" + bn(Math.floor(elapsed % 60)).padStart(2, "০");
        if (statusNode) statusNode.textContent = status || "চলছে";
      },
      onComplete: () => completeGame(),
      onError: (error) => {
        console.error("GAMEVERSE game error:", error);
        clearGame(); state.phase = "intro"; render(); showToast("গেম চালাতে সমস্যা হয়েছে। আবার শুরু করো।");
      },
    });
  } catch (error) {
    console.error(error);
    clearGame(); state.phase = "intro"; render(); showToast("গেম চালু করা যায়নি।");
  }
}

function completeGame() {
  if (state.phase !== "playing" || !state.module || !state.gameId) return;
  const gameId = state.gameId;
  const gameScore = Math.max(0, Math.round(Number(state.module.score) || 0));
  const xp = Math.min(45, Math.max(4, Math.floor(gameScore / 110) + 4));
  data.highScores[gameId] = Math.max(Number(data.highScores[gameId] || 0), gameScore);
  data.points += gameScore;
  data.profile.xp += xp;
  data.history.unshift({
    id: Date.now() + "-" + gameId, gameId, score: gameScore, xp,
    summary: state.module.summary || "রাউন্ড সম্পন্ন হয়েছে।", date: Date.now(),
  });
  data.history = data.history.slice(0, 40);
  if (!data.achievements.includes("first-steps")) data.achievements.push("first-steps");
  persist();

  state.result = { score: gameScore, xp, summary: state.module.summary || "রাউন্ড সম্পন্ন হয়েছে।" };
  if (state.runtime) { state.runtime.destroy(); state.runtime = null; }
  state.module = null; state.canvasMounted = false; state.phase = "result";
  soundEngine.success(); render(); celebrate();
}

function celebrate() {
  const overlay = document.createElement("div");
  overlay.className = "da-celebration";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = Array.from({ length: 24 }, (_, index) => `<span style="--i:${index};--x:${(index * 37) % 100}%;--r:${(index * 53) % 360}deg">✦</span>`).join("");
  document.body.append(overlay);
  setTimeout(() => overlay.remove(), 1350);
}

function closeGame() {
  clearGame(); state.gameId = null; state.phase = "intro"; state.result = null; state.tab = "home";
  state.modal = null; render();
}

function toggleFavorite(id) {
  const index = data.favorites.indexOf(id);
  if (index >= 0) data.favorites.splice(index, 1); else data.favorites.push(id);
  persist(); render();
}

function showModal(title, content) {
  state.modal = { title, content };
  document.querySelector(".da-modal-backdrop")?.remove();
  const overlay = document.createElement("div");
  overlay.className = "da-modal-backdrop";
  overlay.innerHTML = `<section class="da-modal" role="dialog" aria-modal="true"><header><h3>${safe(title)}</h3><button data-action="close-modal" aria-label="বন্ধ করুন">✕</button></header><div>${content}</div></section>`;
  document.body.append(overlay);
}

function hideModal() {
  document.querySelector(".da-modal-backdrop")?.remove();
  state.modal = null;
}

function handleAction(button) {
  const action = button.dataset.action;
  if (action === "tab") {
    clearGame(); state.gameId = null; state.phase = "intro"; state.tab = button.dataset.tab;
    soundEngine.tap(); hideModal(); render(); return;
  }
  if (action === "go-home") { closeGame(); return; }
  if (action === "open-game") { openGame(button.dataset.game); return; }
  if (action === "favorite") { toggleFavorite(button.dataset.game); return; }
  if (action === "start-game") { soundEngine.tap(); startGame(); return; }
  if (action === "back") { soundEngine.tap(); closeGame(); return; }
  if (action === "restart-game") { startGame(); return; }
  if (action === "toggle-sound") {
    data.sound = !data.sound; persist(); soundEngine.tap(); render(); return;
  }
  if (action === "show-rules") {
    const game = gameDetails(state.gameId);
    showModal(game.title + " — নিয়ম", `<ul>${(GAME_RULES[game.id] || []).map((rule) => `<li>${safe(rule)}</li>`).join("")}</ul>`);
    return;
  }
  if (action === "close-modal") { hideModal(); return; }
  if (action === "game-control") {
    if (state.module && state.phase === "playing" && !state.paused) {
      state.module.action?.(button.dataset.command); soundEngine.tick();
    }
    return;
  }
  if (action === "pause-game") {
    if (!state.runtime) return;
    if (state.paused) {
      state.runtime.resume(); state.paused = false; showToast("গেম আবার চালু হয়েছে।");
    } else {
      state.runtime.pause(); state.paused = true; showToast("গেম পজ করা হয়েছে।");
    }
    const pauseButton = document.querySelector('[data-action="pause-game"]');
    if (pauseButton) pauseButton.textContent = state.paused ? "▶ চালু" : "Ⅱ পজ";
    return;
  }
  if (action === "reset-demo") {
    data.points = INITIAL_POINTS; data.highScores = {}; persist(); render();
    showToast("ডেমো পয়েন্ট ও সেরা স্কোর রিসেট হয়েছে।");
  }
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  handleAction(button);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideModal();
    if (state.gameId) closeGame();
    return;
  }
  if (state.phase === "playing" && state.module && !state.paused) state.module.key?.(event.key);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.runtime && !state.paused) {
    state.runtime.pause(); state.paused = true;
  }
});

window.addEventListener("beforeunload", () => {
  clearGame();
  if (state.particlesFrame) cancelAnimationFrame(state.particlesFrame);
});

if (location.hash.startsWith("#game/")) {
  state.gameId = location.hash.slice(6);
  if (!GAME_CONFIG.some((game) => game.id === state.gameId)) state.gameId = null;
}
startBackgroundParticles();
render();
