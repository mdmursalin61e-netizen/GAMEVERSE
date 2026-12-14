import { W, H, shuffle, background, panel, rounded, text, card, randInt } from "./draw.js";
export function createGame() {
  const deck = shuffle(["A","K","Q","J","♠","♥","♦","♣"].flatMap((v) => [v,v]));
  const cards = deck.map((value, index) => ({ value, index, open:false, matched:false }));
  let moves = 0, pairs = 0, waiting = 0, elapsed = 0;
  const score = () => Math.max(0, pairs * 120 - Math.max(0, moves - pairs) * 7);
  return {
    update(dt) {
      elapsed += dt;
      if (waiting > 0) { waiting -= dt; if (waiting <= 0) cards.forEach((c) => { if (!c.matched) c.open = false; }); }
    },
    pointer(x, y) {
      if (waiting > 0 || pairs === 8) return;
      const col = Math.floor((x - 150) / 165), row = Math.floor((y - 110) / 160);
      if (col < 0 || col > 3 || row < 0 || row > 3) return;
      const item = cards[row * 4 + col];
      if (!item || item.open || item.matched) return;
      item.open = true;
      const open = cards.filter((c) => c.open && !c.matched);
      if (open.length === 2) {
        moves += 1;
        if (open[0].value === open[1].value) { open.forEach((c) => { c.matched = true; }); pairs += 1; }
        else waiting = .7;
      }
    },
    action() {},
    key() {},
    draw(ctx) {
      background(ctx, "তাসের ঝড়", "১৬টি কার্ড · ৮টি জোড়া খুঁজে বের করো");
      panel(ctx, 120, 94, 720, 420);
      text(ctx, `জোড়া ${pairs}/8`, 160, 119, 18, "#22C55E");
      text(ctx, `চাল ${moves}`, 805, 119, 18, "#FFC940", "right");
      cards.forEach((c, i) => {
        const x = 150 + (i % 4) * 165, y = 145 + Math.floor(i / 4) * 88;
        card(ctx, x, y, 145, 74, c.value, { face:c.open || c.matched, selected:c.matched, color:c.value === "♥" || c.value === "♦" ? "#EF4444" : "#25134C" });
        if (c.matched) rounded(ctx,x+3,y+3,139,68,10,"rgba(34,197,94,.12)");
      });
      text(ctx, "স্কোর", 480, 508, 13, "#BDADEB", "center", 500);
    },
    get score() { return score(); },
    get complete() { return pairs === 8; },
    get summary() { return `${pairs} জোড়া ${moves} চালে মিলিয়েছ।`; },
  };
}
