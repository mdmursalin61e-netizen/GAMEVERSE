import { randomFloat } from "./random.js";
import { background, rounded, text, drawWood, randInt, clamp } from "./draw.js";

export function createGame() {
  let elapsed = 0, score = 0, active = randInt(0, 5), switchAt = 1.12, windowTime = 1.12;
  let hits = 0, miss = 0, streak = 0, bestStreak = 0, flash = 0, hitPulse = 0;
  const padCenters = Array.from({ length: 6 }, (_, i) => ({ x: 300 + (i % 3) * 180, y: 245 + Math.floor(i / 3) * 110 }));

  function nextTarget() {
    active = randInt(0, 5);
    windowTime = Math.max(.40, 1.12 - hits * .009) + randomFloat() * .18;
    switchAt = windowTime;
  }
  function tapPad(index) {
    if (elapsed >= 30 || index < 0 || index >= 6) return;
    if (index !== active) {
      miss += 1; streak = 0; flash = .24; return;
    }
    const speedBonus = Math.round(28 * clamp(switchAt / Math.max(.01, windowTime), 0, 1));
    const comboBonus = Math.min(48, streak * 6);
    score += 45 + speedBonus + comboBonus;
    hits += 1; streak += 1; bestStreak = Math.max(bestStreak, streak); hitPulse = .24;
    nextTarget();
  }

  return {
    update(dt) {
      elapsed += dt; switchAt -= dt;
      flash = Math.max(0, flash - dt); hitPulse = Math.max(0, hitPulse - dt);
      if (switchAt <= 0) { nextTarget(); streak = 0; }
    },
    pointer(x, y) {
      const pad = padCenters.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 53);
      if (pad >= 0) tapPad(pad);
    },
    action() {},
    key(key) {
      const idx = Number(key) - 1;
      if (Number.isInteger(idx) && idx >= 0 && idx < 6) tapPad(idx);
    },
    draw(ctx) {
      background(ctx, "রিং যোদ্ধা", "রিফ্লেক্স ট্রেনিং · আলো জ্বলা প্যাডে দ্রুত ট্যাপ করো", "#d6b78b");
      const floor = ctx.createLinearGradient(0, 100, 0, 540);
      floor.addColorStop(0, "#363b40"); floor.addColorStop(.5, "#252b31"); floor.addColorStop(1, "#111820");
      ctx.fillStyle = floor; ctx.fillRect(0, 96, 960, 444);
      drawWood(ctx, 70, 104, 820, 24);
      ctx.strokeStyle = "#b9b7ac"; ctx.lineWidth = 7;
      [140, 175, 210].forEach((y) => {
        ctx.globalAlpha = .72; ctx.beginPath(); ctx.moveTo(95, y); ctx.lineTo(865, y); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#202d36"; ctx.beginPath(); ctx.moveTo(205, 210); ctx.lineTo(755, 210);
      ctx.lineTo(865, 520); ctx.lineTo(95, 520); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d6c6a7"; ctx.lineWidth = 4; ctx.strokeRect(170, 215, 620, 292);
      ctx.strokeStyle = "rgba(210,196,158,.7)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(480, 215); ctx.lineTo(480, 507); ctx.stroke();
      rounded(ctx, 230, 190, 500, 290, 16, "#151a20", "#88939b", 3);
      const metal = ctx.createLinearGradient(230, 190, 730, 480);
      metal.addColorStop(0, "#5a6870"); metal.addColorStop(.2, "#202e37");
      metal.addColorStop(.55, "#111d27"); metal.addColorStop(1, "#64747a");
      rounded(ctx, 244, 202, 472, 264, 12, metal, "rgba(220,229,226,.4)", 2);
      padCenters.forEach((p, i) => {
        const on = i === active;
        const glow = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 52);
        glow.addColorStop(0, on ? "rgba(255,224,145,.75)" : "rgba(135,154,164,.08)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, 54, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(p.x - 10, p.y - 12, 2, p.x, p.y, 42);
        g.addColorStop(0, on ? "#fff1cf" : "#8d999d"); g.addColorStop(.35, on ? "#d49d48" : "#53616a"); g.addColorStop(1, "#111820");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 37, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = on ? "#ffe0a0" : "#71838a"; ctx.lineWidth = on ? 5 : 3; ctx.stroke();
        ctx.strokeStyle = "rgba(245,247,239,.46)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 25, -2.3, -.7); ctx.stroke();
        if (on) { ctx.fillStyle = "#fff0c2"; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill(); }
      });
      rounded(ctx, 25, 25, 178, 40, 10, "rgba(6,13,20,.75)", "rgba(220,221,209,.25)", 1);
      text(ctx, "স্কোর " + score, 42, 45, 15, "#f4d8a5");
      text(ctx, "সময় " + Math.max(0, Math.ceil(30 - elapsed)) + "s", 915, 45, 15, "#f4d8a5", "right");
      rounded(ctx, 352, 28, 256, 36, 10, "rgba(6,13,20,.72)", "rgba(220,221,209,.24)", 1);
      text(ctx, "কম্বো ×" + streak + "  ·  সেরা ×" + bestStreak, 480, 46, 13, "#ffe4a8", "center", 700);
      const timeRatio = clamp(switchAt / Math.max(.01, windowTime), 0, 1);
      rounded(ctx, 340, 474, 280, 12, 6, "rgba(6,13,20,.8)", "rgba(255,255,255,.18)", 1);
      rounded(ctx, 342, 476, 276 * timeRatio, 8, 4, hitPulse > 0 ? "#4ade80" : "#fbbf24", null);
      text(ctx, "সঠিক " + hits + "   ভুল " + miss, 480, 515, 13, "#d1d8d8", "center", 600);
      if (flash > 0) {
        ctx.fillStyle = "rgba(239,68,68," + (flash * .18) + ")";
        ctx.fillRect(230, 190, 500, 290);
      }
    },
    get score() { return score; },
    get complete() { return elapsed >= 30; },
    get status() { return "সঠিক " + hits + " · ভুল " + miss + " · কম্বো ×" + streak; },
    get summary() {
      const total = hits + miss;
      const accuracy = total ? Math.round((hits / total) * 100) : 0;
      return "৩০ সেকেন্ডে " + hits + "টি সঠিক ও " + miss + "টি ভুল ট্যাপ; নির্ভুলতা " + accuracy + "% এবং সেরা কম্বো ×" + bestStreak + "।";
    },
    get bestStreak() { return bestStreak; },
    get activePad() { return active; },
    get padPositions() { return padCenters.map((pad) => ({ ...pad })); },
  };
}
