import { drawPlayingCard, rounded, text, shuffle } from "./draw.js";
import { randomFloat } from "./random.js";
import { loadOptionalPNG, drawOptionalPNG } from "./assets.js";

export const CARD_STORM_LAYOUT = Object.freeze({
  width: 960, height: 1200, columns: 5, rows: 4,
  cardWidth: 168, cardHeight: 216, gapX: 16, gapY: 15,
  left: 28, top: 195,
});

const FACE_TYPES = Object.freeze([
  { rank: "A", suit: "♠", asset: "card-ace-spades" },
  { rank: "A", suit: "♥" },
  { rank: "A", suit: "♦" },
  { rank: "K", suit: "♣" },
  { rank: "K", suit: "♥", asset: "card-king-hearts" },
  { rank: "K", suit: "♦" },
  { rank: "Q", suit: "♠" },
  { rank: "Q", suit: "♥" },
  { rank: "Q", suit: "♦", asset: "card-queen-diamonds" },
  { rank: "J", suit: "♣", asset: "card-jack-clubs" },
]);
const OPTIONAL_ART = ["card-back", "card-ace-spades", "card-king-hearts", "card-queen-diamonds", "card-jack-clubs"];

export function createGame() {
  const cards = shuffle(FACE_TYPES.flatMap((face, pairId) => [
    { ...face, pairId, faceUp: false, matched: false, flip: 0, glow: 0 },
    { ...face, pairId, faceUp: false, matched: false, flip: 0, glow: 0 },
  ]));
  const images = new Map();
  OPTIONAL_ART.forEach((name) => loadOptionalPNG(name).then((image) => { if (image) images.set(name, image); }));

  let firstIndex = -1, mismatchTimer = 0, elapsed = 0, moves = 0, mistakes = 0;
  let matchedPairs = 0, streak = 0, score = 0, finishTimer = 0, finished = false;
  let feedback = "দুটি কার্ড খুলে একই র‍্যাঙ্ক ও suit মেলাও।";
  const particles = [];
  const flashes = [];

  function cardPosition(index) {
    const col = index % CARD_STORM_LAYOUT.columns;
    const row = Math.floor(index / CARD_STORM_LAYOUT.columns);
    return {
      x: CARD_STORM_LAYOUT.left + col * (CARD_STORM_LAYOUT.cardWidth + CARD_STORM_LAYOUT.gapX),
      y: CARD_STORM_LAYOUT.top + row * (CARD_STORM_LAYOUT.cardHeight + CARD_STORM_LAYOUT.gapY),
    };
  }

  function burstAt(x, y, color) {
    for (let i = 0; i < 13; i += 1) {
      const angle = randomFloat() * Math.PI * 2;
      const speed = 48 + randomFloat() * 185;
      const life = .55 + randomFloat() * .55;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 45,
        size: 2 + randomFloat() * 5, life, maxLife: life, color, spin: randomFloat() * Math.PI,
      });
    }
  }

  function revealPair(first, second) {
    first.faceUp = true;
    second.faceUp = true;
    first.glow = .9;
    second.glow = .9;
    first.matched = true;
    second.matched = true;
    matchedPairs += 1;
    streak += 1;
    const gained = 100 + Math.min(80, (streak - 1) * 20);
    score += gained;
    feedback = streak >= 3 ? "দারুণ! " + streak + "টি জোড়া ধারাবাহিকভাবে মিলেছে!" : "মিলেছে! +" + gained + " স্কোর";
    [cards.indexOf(first), cards.indexOf(second)].forEach((index) => {
      const pos = cardPosition(index);
      burstAt(pos.x + CARD_STORM_LAYOUT.cardWidth / 2, pos.y + CARD_STORM_LAYOUT.cardHeight / 2, "#FFE08A");
      flashes.push({ x: pos.x + CARD_STORM_LAYOUT.cardWidth / 2, y: pos.y + CARD_STORM_LAYOUT.cardHeight / 2, life: .55 });
    });
    if (matchedPairs === FACE_TYPES.length) {
      finishTimer = .72;
      feedback = "সব ১০টি জোড়া পেয়েছ! চমৎকার খেলেছ।";
    }
  }

  function selectCard(index) {
    if (finished || mismatchTimer > 0 || finishTimer > 0) return;
    const card = cards[index];
    if (!card || card.faceUp || card.matched) return;
    card.faceUp = true;
    card.glow = .35;
    if (firstIndex < 0) {
      firstIndex = index;
      feedback = "এবার একই কার্ডের জোড়াটি খুঁজে বের করো।";
      return;
    }
    const first = cards[firstIndex];
    firstIndex = -1;
    moves += 1;
    if (first.pairId === card.pairId) {
      revealPair(first, card);
      return;
    }
    mistakes += 1;
    streak = 0;
    mismatchTimer = .92;
    feedback = "মিল হয়নি—কার্ড দুটি বন্ধ হবে, আবার চেষ্টা করো।";
  }

  return {
    canvasSize: Object.freeze({ width: CARD_STORM_LAYOUT.width, height: CARD_STORM_LAYOUT.height }),
    update(dt) {
      elapsed += dt;
      cards.forEach((card) => {
        const target = card.faceUp || card.matched ? 1 : 0;
        card.flip += (target - card.flip) * Math.min(1, dt * 9);
        card.glow = Math.max(0, card.glow - dt * .9);
      });
      if (mismatchTimer > 0) {
        mismatchTimer -= dt;
        if (mismatchTimer <= 0) cards.forEach((card) => { if (!card.matched && card.faceUp) card.faceUp = false; });
      }
      if (finishTimer > 0) {
        finishTimer -= dt;
        if (finishTimer <= 0) finished = true;
      }
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 255 * dt;
        p.vx *= Math.max(0, 1 - dt * 1.8); p.spin += dt * 7;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        flashes[i].life -= dt;
        if (flashes[i].life <= 0) flashes.splice(i, 1);
      }
    },
    pointer(x, y) {
      if (x < CARD_STORM_LAYOUT.left || y < CARD_STORM_LAYOUT.top) return;
      const stepX = CARD_STORM_LAYOUT.cardWidth + CARD_STORM_LAYOUT.gapX;
      const stepY = CARD_STORM_LAYOUT.cardHeight + CARD_STORM_LAYOUT.gapY;
      const col = Math.floor((x - CARD_STORM_LAYOUT.left) / stepX);
      const row = Math.floor((y - CARD_STORM_LAYOUT.top) / stepY);
      if (col < 0 || col >= 5 || row < 0 || row >= 4) return;
      const localX = (x - CARD_STORM_LAYOUT.left) % stepX;
      const localY = (y - CARD_STORM_LAYOUT.top) % stepY;
      if (localX > CARD_STORM_LAYOUT.cardWidth || localY > CARD_STORM_LAYOUT.cardHeight) return;
      selectCard(row * 5 + col);
    },
    move() {},
    action() {},
    key(key) {
      const index = Number(key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < cards.length) selectCard(index);
    },
    draw(ctx) {
      drawVelvetTable(ctx, elapsed);
      drawHud(ctx, { moves, mistakes, matchedPairs, score, elapsed, feedback, streak });
      cards.forEach((card, index) => {
        const pos = cardPosition(index);
        drawCard(ctx, card, pos.x, pos.y, images);
      });
      drawParticles(ctx, particles);
      drawMatchFlashes(ctx, flashes);
      drawBottomRail(ctx, matchedPairs, mistakes, elapsed);
    },
    get score() { return score; },
    get complete() { return finished; },
    get status() { return matchedPairs + "/10 জোড়া · " + mistakes + " ভুল"; },
    get summary() {
      return "১০টির মধ্যে " + matchedPairs + "টি জোড়া মিলিয়েছ, " + moves + " চাল ও " + mistakes +
        " ভুলে। " + Math.floor(elapsed) + " সেকেন্ডে " + this.stars + "টি দক্ষতা-তারকা পেয়েছ।";
    },
    get stars() {
      if (matchedPairs < 10) return 0;
      if (mistakes <= 2 && elapsed <= 75) return 3;
      if (mistakes <= 5 && elapsed <= 120) return 2;
      return 1;
    },
    get moves() { return moves; },
    get mistakes() { return mistakes; },
    get matchedPairs() { return matchedPairs; },
    get board() {
      return cards.map((card) => ({ pairId: card.pairId, rank: card.rank, suit: card.suit, faceUp: card.faceUp, matched: card.matched }));
    },
  };
}

function drawVelvetTable(ctx, elapsed) {
  const W = CARD_STORM_LAYOUT.width, H = CARD_STORM_LAYOUT.height;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#23070E"); bg.addColorStop(.23, "#4A0E1C");
  bg.addColorStop(.65, "#350A16"); bg.addColorStop(1, "#16050C");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(480, 390, 20, 480, 390, 680);
  glow.addColorStop(0, "rgba(255,108,118,.24)");
  glow.addColorStop(.58, "rgba(159,33,47,.09)");
  glow.addColorStop(1, "rgba(20,3,9,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .09; ctx.strokeStyle = "#E8B878"; ctx.lineWidth = 1;
  for (let y = 110; y < H; y += 19) {
    ctx.beginPath(); ctx.moveTo(0, y + Math.sin(y * .03 + elapsed) * 2);
    ctx.lineTo(W, y + Math.cos(y * .02 + elapsed) * 2); ctx.stroke();
  }
  ctx.restore();
  rounded(ctx, 11, 102, 938, 1082, 32, "#10050B", "rgba(10,3,8,.9)", 5);
  const gold = ctx.createLinearGradient(0, 100, 0, 1190);
  gold.addColorStop(0, "#FFF3B0"); gold.addColorStop(.18, "#FFC940");
  gold.addColorStop(.5, "#B7791F"); gold.addColorStop(.78, "#F7D875"); gold.addColorStop(1, "#6F3D0C");
  rounded(ctx, 17, 106, 926, 1074, 27, gold, "#FFF3B0", 2);
  rounded(ctx, 29, 118, 902, 1050, 22, "#4A0E1C", "rgba(255,243,176,.62)", 2);
  const felt = ctx.createRadialGradient(480, 490, 70, 480, 600, 720);
  felt.addColorStop(0, "#671728"); felt.addColorStop(.5, "#4A0E1C"); felt.addColorStop(1, "#270711");
  rounded(ctx, 39, 129, 882, 1028, 18, felt, "rgba(255,226,163,.18)", 1);
  text(ctx, "তাসের ঝড়", 480, 59, 29, "#FFF3B0", "center", 900);
  text(ctx, "CARD MEMORY CHALLENGE · ২০টি কার্ড · ১০টি জোড়া", 480, 91, 12, "#EAC8A9", "center", 700);
}

function drawHud(ctx, stats) {
  const { moves, mistakes, matchedPairs, score, elapsed, feedback, streak } = stats;
  drawGlassPanel(ctx, 49, 140, 862, 40);
  text(ctx, "মিলেছে " + matchedPairs + "/10", 68, 160, 16, "#FFF0C7", "left", 900);
  text(ctx, "চাল " + moves, 485, 160, 16, "#FFF0C7", "center", 800);
  text(ctx, "ভুল " + mistakes, 891, 160, 16, "#FFC6C8", "right", 800);
  text(ctx, feedback, 480, 184, 13, "#F6D9C8", "center", 700);
  drawGlassPanel(ctx, 49, 1130, 862, 28);
  text(ctx, "স্কোর " + score.toLocaleString("bn-BD"), 68, 1144, 14, "#FFF3B0", "left", 900);
  text(ctx, "সময় " + Math.floor(elapsed) + " সেকেন্ড", 480, 1144, 13, "#EAD4BC", "center", 700);
  text(ctx, "স্ট্রিক " + streak, 892, 1144, 13, "#FFE4A0", "right", 800);
}

function drawGlassPanel(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "rgba(255,243,206,.18)");
  g.addColorStop(.45, "rgba(32,5,13,.54)");
  g.addColorStop(1, "rgba(7,2,5,.68)");
  rounded(ctx, x, y, w, h, 12, g, "rgba(255,220,147,.48)", 1);
  ctx.save(); ctx.beginPath(); rounded(ctx, x + 2, y + 2, w - 4, Math.max(3, h * .34), 10, null); ctx.clip();
  const highlight = ctx.createLinearGradient(x, y, x, y + h * .4);
  highlight.addColorStop(0, "rgba(255,255,255,.22)"); highlight.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = highlight; ctx.fillRect(x, y, w, h * .4); ctx.restore();
}

function drawCard(ctx, card, x, y, images) {
  const w = CARD_STORM_LAYOUT.cardWidth, h = CARD_STORM_LAYOUT.cardHeight;
  const sx = Math.max(.035, Math.abs(Math.cos(card.flip * Math.PI)));
  const showFace = card.matched || (card.faceUp && card.flip >= .5);
  const imageName = showFace ? card.asset : "card-back";
  const image = imageName ? images.get(imageName) : null;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(sx, 1);
  const dx = -w / 2, dy = -h / 2;
  const selected = card.glow > 0 || card.matched;
  const fallback = () => drawPlayingCard(ctx, dx, dy, w, h, card.rank, card.suit, showFace, selected);
  drawOptionalPNG(ctx, image, dx, dy, w, h, fallback);
  if (card.matched) {
    ctx.save(); ctx.shadowColor = "#FFE08A"; ctx.shadowBlur = 22 * card.glow + 5;
    rounded(ctx, dx + 2, dy + 2, w - 4, h - 4, 9, "rgba(35,133,82,.12)", "rgba(255,231,156,.96)", 4); ctx.restore();
    text(ctx, "✓", dx + w - 24, dy + 25, 25, "#14744A", "center", 900);
  } else if (selected) rounded(ctx, dx - 2, dy - 2, w + 4, h + 4, 11, null, "rgba(255,232,167,.95)", 4);
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y); ctx.rotate(p.spin);
    const g = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
    g.addColorStop(0, "#FFF8D4"); g.addColorStop(.5, p.color); g.addColorStop(1, "#B7791F");
    ctx.fillStyle = g; ctx.shadowColor = p.color; ctx.shadowBlur = 9;
    rounded(ctx, -p.size, -p.size * .45, p.size * 2, p.size * .9, 2, g);
    ctx.restore();
  }
}

function drawMatchFlashes(ctx, flashes) {
  for (const flash of flashes) {
    const alpha = Math.max(0, flash.life / .55);
    const radius = 28 + (1 - alpha) * 72;
    const glow = ctx.createRadialGradient(flash.x, flash.y, 2, flash.x, flash.y, radius);
    glow.addColorStop(0, "rgba(255,243,176," + (alpha * .48) + ")");
    glow.addColorStop(1, "rgba(255,201,64,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(flash.x, flash.y, radius, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBottomRail(ctx, matchedPairs, mistakes, elapsed) {
  const stars = matchedPairs >= 10
    ? (mistakes <= 2 && elapsed <= 75 ? 3 : mistakes <= 5 && elapsed <= 120 ? 2 : 1)
    : 0;
  text(ctx, "দক্ষতা-তারকা", 430, 121, 11, "#DDBE81", "right", 700);
  for (let i = 0; i < 3; i += 1) drawStar(ctx, 472 + i * 34, 121, 11, i < stars);
}

function drawStar(ctx, x, y, radius, active) {
  const gradient = ctx.createLinearGradient(x, y - radius, x, y + radius);
  gradient.addColorStop(0, active ? "#FFF3B0" : "#8E8174");
  gradient.addColorStop(.5, active ? "#FFC940" : "#5D5148");
  gradient.addColorStop(1, active ? "#B7791F" : "#332A28");
  ctx.save(); ctx.shadowColor = active ? "#FFC940" : "transparent"; ctx.shadowBlur = active ? 11 : 0;
  ctx.fillStyle = gradient; ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? radius : radius * .44;
    const px = x + Math.cos(angle) * r, py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.42)"; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
}
