import { background, panel, rounded, text, drawWood, randInt } from "./draw.js";

const SYMBOLS = ["৭", "BAR", "🔔", "🍒", "🍋"];
const TARGETS = ["৭", "BAR", "🔔", "🍒", "🍋"];
const REEL_X = [286, 414, 542];
const REEL_W = 112;

export function createGame() {
  const target = Array.from({ length: 3 }, () => randInt(0, SYMBOLS.length - 1));
  const stopped = [false, false, false];
  const reelIndex = Array.from({ length: 3 }, () => randInt(0, SYMBOLS.length - 1));
  const stopElapsed = [0, 0, 0];
  let elapsed = 0;
  let score = 0;
  let correct = 0;
  let stoppedCount = 0;
  let leverPull = 0;
  let feedback = "উপরে দেখানো লক্ষ্য চিহ্নের সঙ্গে রিল মেলাও।";

  function stopReel(index) {
    if (index < 0 || index > 2 || stopped[index]) return;
    stopped[index] = true;
    leverPull = 1;
    stoppedCount += 1;
    stopElapsed[index] = elapsed;
    if (reelIndex[index] === target[index]) {
      score += 150;
      correct += 1;
      feedback = "সঠিক মিল! +" + 150 + " স্কোর";
    } else {
      const distance = Math.min(
        (reelIndex[index] - target[index] + SYMBOLS.length) % SYMBOLS.length,
        (target[index] - reelIndex[index] + SYMBOLS.length) % SYMBOLS.length
      );
      const nearScore = Math.max(0, 60 - distance * 20);
      score += nearScore;
      feedback = nearScore ? "খুব কাছাকাছি! +" + nearScore + " স্কোর" : "আরও ভালো টাইমিং চেষ্টা করো।";
    }
  }

  return {
    update(dt) {
      elapsed += dt;
      leverPull = Math.max(0, leverPull - dt * 2.8);
      if (stoppedCount === 3) return;
      for (let index = 0; index < 3; index += 1) {
        if (!stopped[index]) reelIndex[index] = Math.floor((elapsed * (8.6 + index * 1.1) + index * 1.7) % SYMBOLS.length);
      }
    },
    pointer(x, y) {
      if (y < 170 || y > 418) return;
      const index = REEL_X.findIndex((start) => x >= start && x <= start + REEL_W);
      if (index >= 0) stopReel(index);
    },
    action(command) {
      if (command === "stop") {
        const next = stopped.findIndex((value) => !value);
        if (next >= 0) stopReel(next);
      } else if (["stop-1", "stop-2", "stop-3"].includes(command)) {
        stopReel(Number(command.at(-1)) - 1);
      }
    },
    key(key) {
      if (key === " " || key === "Enter") this.action("stop");
      if (["1", "2", "3"].includes(key)) stopReel(Number(key) - 1);
    },
    draw(ctx) {
      background(ctx, "ভাগ্য সাত", "রেট্রো রিল টাইমিং · লক্ষ্য চিহ্ন ঠিক সময়ে থামাও", "#f5d18a");
      drawWood(ctx, 170, 96, 620, 412);
      rounded(ctx, 192, 116, 576, 370, 20, "#6b171c", "#ffc940", 6);
      const chrome = ctx.createLinearGradient(198, 130, 760, 470);
      chrome.addColorStop(0, "#fa6f5c"); chrome.addColorStop(.2, "#a91d2b"); chrome.addColorStop(.52, "#4b0d18"); chrome.addColorStop(.82, "#cb3d38"); chrome.addColorStop(1, "#4a0c16");
      rounded(ctx, 207, 130, 546, 340, 16, chrome, "#ffe7a0", 3);
      for (let light = 0; light < 17; light += 1) {
        const x = 226 + light * 31;
        const glow = .55 + Math.sin(elapsed * 5 + light) * .25;
        ctx.globalAlpha = glow;
        ctx.fillStyle = light % 2 ? "#fff3b0" : "#ffc940";
        ctx.beginPath(); ctx.arc(x, 146, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, 454, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      rounded(ctx, 244, 182, 472, 218, 15, "#0a0b16", "#f8e4b3", 5);
      rounded(ctx, 257, 195, 446, 190, 10, "#f0ead8", "#7e5e34", 3);
      text(ctx, "লক্ষ্য", 480, 163, 12, "#fff1b4", "center", 800);
      target.forEach((symbol, index) => {
        const x = 324 + index * 156;
        rounded(ctx, x - 45, 122, 90, 28, 8, "rgba(15,8,23,.7)", "rgba(255,220,135,.5)", 1);
        text(ctx, SYMBOLS[symbol], x, 136, 16, "#fff3b0", "center", 900);
      });
      for (let index = 0; index < 3; index += 1) {
        const x = REEL_X[index];
        const y = 208;
        const frozen = stopped[index];
        const symbol = SYMBOLS[reelIndex[index]];
        const face = ctx.createLinearGradient(x, y, x + REEL_W, y + 154);
        face.addColorStop(0, "#fffdf2"); face.addColorStop(.5, "#e4d8bf"); face.addColorStop(1, "#b7a789");
        rounded(ctx, x, y, REEL_W, 154, 11, face, frozen ? "#22c55e" : "#b7791f", frozen ? 5 : 2);
        if (!frozen) {
          const shade = ctx.createLinearGradient(x, y, x, y + 154);
          shade.addColorStop(0, "rgba(20,20,30,.10)"); shade.addColorStop(.5, "rgba(255,255,255,0)"); shade.addColorStop(1, "rgba(20,20,30,.12)");
          rounded(ctx, x + 3, y + 3, REEL_W - 6, 148, 8, shade);
        }
        text(ctx, symbol, x + REEL_W / 2, y + 76, symbol === "BAR" ? 20 : 34, "#5c1421", "center", 900);
        text(ctx, frozen ? (reelIndex[index] === target[index] ? "মিলেছে ✓" : "থামানো") : "ঘুরছে", x + REEL_W / 2, y + 128, 10, frozen && reelIndex[index] === target[index] ? "#15803d" : "#7c2d12", "center", 800);
      }
      rounded(ctx, 774, 205, 92, 210, 18, "#210b18", "#ffc940", 4);
      const leverBase = ctx.createLinearGradient(784, 210, 856, 405);
      leverBase.addColorStop(0, "#fff3b0"); leverBase.addColorStop(.45, "#b7791f"); leverBase.addColorStop(1, "#3b1d18");
      rounded(ctx, 792, 220, 56, 174, 13, leverBase, "#ffe7a0", 2);
      ctx.save();
      ctx.lineCap = "round"; ctx.strokeStyle = "#d7dde5"; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(820, 285); ctx.lineTo(820 + leverPull * 23, 220 + leverPull * 55); ctx.stroke();
      const knob = ctx.createRadialGradient(808 + leverPull * 23, 208 + leverPull * 55, 2, 820 + leverPull * 23, 220 + leverPull * 55, 22);
      knob.addColorStop(0, "#fff3b0"); knob.addColorStop(.48, "#ffc940"); knob.addColorStop(1, "#8b4b10");
      ctx.fillStyle = knob; ctx.beginPath(); ctx.arc(820 + leverPull * 23, 220 + leverPull * 55, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      for (let index = 0; index < 3; index += 1) {
        ctx.fillStyle = stopped[index] ? "#4ade80" : "#fbbf24";
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = stopped[index] ? 10 : 4;
        ctx.beginPath(); ctx.arc(820, 432 + index * 18, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
      text(ctx, "প্রতিটি রিলের নিচের বোতাম বা রিলের ওপর ট্যাপ করে থামাও", 480, 458, 12, "#fff0c2", "center", 600);
      text(ctx, feedback, 480, 515, 13, "#ffe3a0", "center", 800);
      text(ctx, "সঠিক " + correct + "/3", 480, 486, 13, "#c8f7d8", "center", 700);
    },
    get score() { return score; },
    get complete() { return stoppedCount === 3; },
    get status() { return stoppedCount + "/3 রিল"; },
    get summary() { return "তিনটি রিলের মধ্যে " + correct + "টি লক্ষ্য চিহ্ন মিলিয়েছ। মোট স্কোর " + score + "।"; },
    get targets() { return [...target]; },
    get reels() { return [...reelIndex]; },
  };
}
