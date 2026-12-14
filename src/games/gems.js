import { background, panel, text, rounded, drawGem, randInt } from "./draw.js";

const COLORS = ["#EF476F", "#06D6A0", "#38BDF8", "#FFC940", "#A78BFA"];
const LABELS = ["চুনি", "পান্না", "নীলা", "সোনা", "অ্যামেথিস্ট"];
const SIZE = 3;
const MAX_MOVES = 12;

export function createGame() {
  let grid = Array.from({ length: SIZE * SIZE }, () => randInt(0, COLORS.length - 1));
  let selected = -1, moves = 0, score = 0, elapsed = 0, matched = 0;
  let feedback = "পাশাপাশি দুটি রত্ন বদলে তিনটি বা বেশি মিলাও।";
  let done = false, pulse = 0, combo = 0, bestCombo = 0, lastMatches = [];

  function findMatches() {
    const found = new Set();
    for (let row = 0; row < SIZE; row += 1) {
      const a = row * SIZE;
      if (grid[a] === grid[a + 1] && grid[a + 1] === grid[a + 2]) [a, a + 1, a + 2].forEach((index) => found.add(index));
    }
    for (let col = 0; col < SIZE; col += 1) {
      if (grid[col] === grid[col + SIZE] && grid[col + SIZE] === grid[col + SIZE * 2]) [col, col + SIZE, col + SIZE * 2].forEach((index) => found.add(index));
    }
    if (grid[0] === grid[4] && grid[4] === grid[8]) [0, 4, 8].forEach((index) => found.add(index));
    if (grid[2] === grid[4] && grid[4] === grid[6]) [2, 4, 6].forEach((index) => found.add(index));
    return [...found];
  }

  function resolveMatches() {
    let chain = 0, totalMatched = 0, gained = 0;
    let hits = findMatches();
    lastMatches = [];
    while (hits.length && chain < 4) {
      chain += 1;
      totalMatched += hits.length;
      lastMatches = hits;
      const base = hits.length * 55 + (hits.length >= 4 ? 70 : 0);
      const bonus = base * chain;
      gained += bonus;
      score += bonus;
      hits.forEach((index) => { grid[index] = randInt(0, COLORS.length - 1); });
      hits = findMatches();
    }
    if (!totalMatched) { combo = 0; return false; }
    matched += totalMatched;
    combo = chain;
    bestCombo = Math.max(bestCombo, chain);
    feedback = chain > 1 ? "চেইন কম্বো ×" + chain + "! +" + gained + " স্কোর" : "দারুণ মিল! +" + gained + " স্কোর";
    pulse = .55 + Math.min(.35, chain * .08);
    return true;
  }

  function select(index) {
    if (done || index < 0 || index >= 9) return;
    if (selected < 0) { selected = index; return; }
    const first = selected;
    selected = -1;
    if (first === index) return;
    const rowA = Math.floor(first / SIZE), colA = first % SIZE;
    const rowB = Math.floor(index / SIZE), colB = index % SIZE;
    if (Math.abs(rowA - rowB) + Math.abs(colA - colB) !== 1) {
      selected = index;
      feedback = "পাশাপাশি থাকা রত্ন নির্বাচন করো.";
      return;
    }
    [grid[first], grid[index]] = [grid[index], grid[first]];
    moves += 1;
    if (!resolveMatches()) {
      [grid[first], grid[index]] = [grid[index], grid[first]];
      feedback = "মিল হয়নি। অন্য রত্নের জোড়া চেষ্টা করো।";
    }
    if (moves >= MAX_MOVES) done = true;
  }

  return {
    update(dt) { elapsed += dt; pulse = Math.max(0, pulse - dt); },
    pointer(x, y) {
      const col = Math.floor((x - 300) / 122), row = Math.floor((y - 145) / 112);
      if (col < 0 || col >= 3 || row < 0 || row >= 3) return;
      const localX = (x - 300) % 122, localY = (y - 145) % 112;
      if (localX > 104 || localY > 96) return;
      select(row * SIZE + col);
    },
    action(command) { const index = Number(command); if (Number.isInteger(index)) select(index); },
    key(key) { const index = Number(key) - 1; if (index >= 0 && index < 9) select(index); },
    draw(ctx) {
      background(ctx, "রত্ন ভাণ্ডার", "৩×৩ জেম পাজল · চেইন কম্বো তৈরি করে স্কোর বাড়াও", "#d8c7f5");
      panel(ctx, 220, 102, 520, 400);
      const temple = ctx.createLinearGradient(0, 110, 0, 490);
      temple.addColorStop(0, "#294536"); temple.addColorStop(.55, "#132b22"); temple.addColorStop(1, "#081811");
      rounded(ctx, 248, 126, 464, 346, 16, temple, "rgba(255,201,64,.5)", 3);
      text(ctx, "স্কোর " + score, 270, 112, 15, "#d7ffe9");
      text(ctx, "চাল " + moves + "/" + MAX_MOVES, 690, 112, 15, "#ffe1a0", "right");
      text(ctx, "চেইন ×" + combo + " · সেরা ×" + bestCombo, 480, 145, 12, "#fff3b0", "center", 700);
      grid.forEach((value, index) => {
        const row = Math.floor(index / SIZE), col = index % SIZE;
        const x = 300 + col * 122, y = 166 + row * 104, active = selected === index;
        rounded(ctx, x, y, 104, 94, 13, "rgba(4,13,12,.74)", active ? "#fff3b0" : "rgba(255,201,64,.34)", active ? 4 : 1.5);
        const shine = ctx.createRadialGradient(x + 35, y + 24, 3, x + 52, y + 46, 54);
        shine.addColorStop(0, "rgba(255,255,255,.12)"); shine.addColorStop(1, "rgba(0,0,0,0)");
        rounded(ctx, x + 4, y + 4, 96, 86, 10, shine);
        drawGem(ctx, x + 52, y + 45, 27, COLORS[value], elapsed * .12 + index * .2);
        text(ctx, LABELS[value], x + 52, y + 79, 10, "#f1e8d6", "center", 700);
      });
      rounded(ctx, 660, 186, 38, 232, 9, "#081a13", "rgba(255,201,64,.5)", 2);
      text(ctx, "ম্যাচ", 679, 170, 10, "#fff3b0", "center", 800);
      // ডান পাশের উল্লম্ব দক্ষতা-মিটার; এটি কেবল ম্যাচের অগ্রগতি দেখায়.
      const progress = Math.min(1, matched / 30);
      if (progress > 0) {
        const fillHeight = progress * 190;
        rounded(ctx, 670, 202 + (190 - fillHeight), 18, fillHeight, 7, "#22c55e", "#a7f3d0", 1);
      }
      for (let index = 0; index < 5; index += 1) {
        const lit = matched >= (index + 1) * 6;
        ctx.fillStyle = lit ? "#fff3b0" : "#3a4a3f";
        ctx.shadowColor = lit ? "#ffc940" : "transparent";
        ctx.shadowBlur = lit ? 10 : 0;
        ctx.beginPath(); ctx.arc(679, 214 + index * 42, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
      text(ctx, matched + "/30", 679, 432, 9, "#d7ffe9", "center", 700);
      if (pulse > 0) {
        ctx.fillStyle = "rgba(255,243,176," + (pulse * .12) + ")";
        ctx.fillRect(248, 126, 464, 346);
      }
      text(ctx, feedback, 480, 489, 13, "#e6f5e9", "center", 600);
    },
    get score() { return score; },
    get complete() { return done; },
    get status() { return moves + "/" + MAX_MOVES + " চাল · কম্বো ×" + combo; },
    get summary() { return MAX_MOVES + " চালের মধ্যে " + matched + "টি রত্ন মিলিয়ে " + score + " স্কোর পেয়েছ; সেরা চেইন ×" + bestCombo + "।"; },
    get board() { return [...grid]; },
    get moves() { return moves; },
    get combo() { return combo; },
    get bestCombo() { return bestCombo; },
  };
}
