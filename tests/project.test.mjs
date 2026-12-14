import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GAME_CONFIG, DEMO_NOTICE, FULL_DEMO_NOTICE, INITIAL_XP } from "../src/games/config.js";
import { createGame } from "../src/games/index.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");
const main = read("src/main.js");
const css = read("src/demo-arcade.css");
const html = read("index.html");
const pkg = JSON.parse(read("package.json"));
const gameFiles = ["cards","flight","gems","symbols","reflex","cards-pro","maze","ball","wheel","fishing"];
const imageFiles = ["cards","flight","gems","symbols","reflex","cards-pro","maze","ball","wheel","fishing"];

test("ten separate Bengali game modules are registered", () => {
  assert.deepEqual(GAME_CONFIG.map((game) => game.id), gameFiles);
  for (const id of gameFiles) {
    assert.ok(fs.existsSync(path.join(root, "src/games", id + ".js")), "missing module " + id);
    const game = createGame(id);
    assert.equal(typeof game.update, "function");
    assert.equal(typeof game.draw, "function");
    assert.equal(typeof game.pointer, "function");
    assert.equal(typeof game.score, "number");
    assert.equal(typeof game.complete, "boolean");
    assert.equal(typeof game.summary, "string");
  }
  assert.equal(INITIAL_XP, 0, "XP must not behave like a funded balance");
});

test("original game artwork exists for all ten games", () => {
  for (const id of imageFiles) {
    assert.ok(fs.existsSync(path.join(root, "public/games", id + ".svg")), "missing artwork " + id);
  }
  for (const banner of ["cards","flight","racing","sports","puzzle"]) {
    assert.ok(fs.existsSync(path.join(root, "public/assets", "banner-" + banner + ".svg")), "missing banner " + banner);
  }
});

test("app has 5 rotating banners, four navigation tabs and a 2-column game grid", () => {
  assert.match(main, /const SLIDES=\[/);
  assert.match(main, /},5000\)/);
  assert.match(main, /\["home","⌂","হোম"\]/);
  assert.match(main, /\["scores","★","সেরা স্কোর"\]/);
  assert.match(main, /\["rules","≡","নিয়ম"\]/);
  assert.match(main, /\["settings","⚙","সেটিংস"\]/);
  assert.match(css, /\.da-game-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.da-bottom-nav/);
  assert.match(css, /#da-game-canvas/);
});

test("every page displays the exact free-demo notice", () => {
  assert.equal(DEMO_NOTICE, "ফ্রি ডেমো, আসল টাকার খেলা নয়");
  assert.match(main, /function demoNotice\(\)/);
  assert.match(main, /function footerNotice\(\)/);
  assert.match(main, /FULL_DEMO_NOTICE/);
  assert.match(FULL_DEMO_NOTICE, /কোনো টাকা, বাজি, পেমেন্ট বা নগদ পুরস্কার নেই/);
});

test("no entry fee, betting, payment, payout or return-rate system exists", () => {
  assert.doesNotMatch(main + read("src/games/config.js"), /entryFee|stake|wager|deposit|withdraw|cashout|payout|RTP/i);
  assert.doesNotMatch(main + read("src/games/runtime.js"), /payment|wallet|cash/i);
  assert.doesNotMatch(main, /balance\s*[-+]=|xp\s*-=|points\s*-=|entryCost/i);
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test("XP is awarded only after a completed non-interrupted game", () => {
  assert.match(main, /result\.interrupted\?0:/);
  assert.match(main, /Math\.floor\(result\.score\/100\)/);
  assert.match(main, /localStorage/);
  assert.match(main, /bestScores/);
  assert.match(main, /history/);
});

test("pause, resume, home, sound and no-double-finish controls are wired", () => {
  assert.match(main, /activeSession\.pause\(\)/);
  assert.match(main, /activeSession\?\.resume\(\)/);
  assert.match(main, /activeSession\.finish\(\)/);
  assert.match(main, /activeSession\?\.setSound/);
  assert.match(read("src/games/runtime.js"), /if\(ended\)return/);
});

test("maze has a safe, solvable visible-obstacle route", () => {
  const game = createGame("maze");
  for (const direction of ["down","down","down","down","right","right","right","right"]) game.action(direction);
  assert.equal(game.complete, true);
  assert.ok(game.score > 0);
});

test("decorative wheel is a timing game with no prize or payout", () => {
  const game = createGame("wheel");
  for (let round = 0; round < 5; round += 1) {
    game.action("spin");
    for (let frame = 0; frame < 500; frame += 1) game.update(0.04);
    if (!game.complete && round < 4) game.action("stop");
  }
  assert.equal(game.complete, true);
  assert.ok(game.score >= 0);
  assert.doesNotMatch(read("src/games/wheel.js"), /multiplier|reward|prize|cash/i);
});

test("one-hundred-thousand-sample fairness simulation is present", () => {
  const simulation = read("scripts/simulate-fairness.mjs");
  assert.match(simulation, /SAMPLE_SIZE = 100_000/);
  assert.match(simulation, /assertUniform/);
  assert.match(pkg.scripts["simulate:fairness"], /simulate-fairness/);
  assert.doesNotMatch(simulation, /RTP|paytable|payout|wager/i);
});

test("site metadata uses Bengali Demo Arcade branding", () => {
  assert.match(html, /<html lang="bn">/);
  assert.match(html, /ডেমো আর্কেড/);
  assert.match(html, /#120A2A/);
  assert.match(html, /demo-arcade\.css/);
});

test("production build and static hosting are configured", () => {
  assert.equal(pkg.scripts.build, "node build.mjs");
  assert.equal(pkg.scripts.test, "node --test");
  assert.match(read("render.yaml"), /runtime:\s*static/);
  assert.match(read("render.yaml"), /staticPublishPath:\s*\.\/dist|staticPublishPath:\s*dist/);
});
