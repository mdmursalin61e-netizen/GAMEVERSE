import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createGame } from "../src/games/index.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=(file)=>fs.readFileSync(path.join(root,file),"utf8");
const app=read("src/main.js");
const css=read("src/styles.css");
const html=read("index.html");
const pkg=JSON.parse(read("package.json"));
const ids=["cards","flight","gems","symbols","reflex","cards-pro","maze","ball","wheel","fishing"];

test("GAMEVERSE uses the supplied Demo Arcade purple and gold mobile shell",()=>{
 for(const token of ["top-header","points-pill","bottom-nav","games-grid","fav-star-btn","win-banner","start-circle-btn","modal-backdrop","stage-placeholder"])assert.ok(html.includes(token)||app.includes(token),"missing UI element "+token);
 for(const token of [".top-header",".points-pill",".bottom-nav",".games-grid",".game-card",".game-stage",".modal-card",".start-circle-btn"])assert.ok(css.includes(token),"missing reference style "+token);
 assert.match(html,/<title>ডেমো আর্কেড — ফ্রি আর্কেড গেম<\/title>/);
 assert.match(html,/Hind\+Siliguri/);
 assert.match(css,/max-width:430px/);
});

test("The single home catalogue keeps all ten game modules",async()=>{
 const {GAME_CONFIG,ARCADE_CONFIG}=await import("../src/games/config.js");
 assert.deepEqual(GAME_CONFIG.map((item)=>item.id),ids);
 assert.equal(GAME_CONFIG.length,10);
 assert.equal(ARCADE_CONFIG.freePlay.entryCost,0);
 assert.equal(ARCADE_CONFIG.freePlay.pointsCanBeLost,false);
 assert.equal(ARCADE_CONFIG.freePlay.monetaryValue,false);
});

test("Every game exposes the shared Canvas engine interface",()=>{
 for(const id of ids){
  const game=createGame(id);
  for(const method of ["update","draw","pointer","action","key"])assert.equal(typeof game[method],"function",id+"."+method);
  assert.equal(typeof game.score,"number",id+" score");
  assert.equal(typeof game.complete,"boolean",id+" complete");
  assert.equal(typeof game.status,"string",id+" status");
  assert.equal(typeof game.summary,"string",id+" summary");
 }
});

test("Card Storm is the 5 by 4 matching-card challenge",async()=>{
 const {createGame:CARD_GAME,CARD_STORM_LAYOUT}=await import("../src/games/cards.js");
 assert.equal(CARD_STORM_LAYOUT.columns,5);
 assert.equal(CARD_STORM_LAYOUT.rows,4);
 const game=CARD_GAME();
 assert.deepEqual(game.canvasSize,{width:960,height:1200});
 assert.equal(game.board.length,20);
 const pairMap=new Map();
 game.board.forEach((card,index)=>pairMap.set(card.pairId,[...(pairMap.get(card.pairId)||[]),index]));
 assert.equal(pairMap.size,10);
 for(const pair of pairMap.values()){
  for(const index of pair){
   const col=index%5,row=Math.floor(index/5);
   game.pointer(28+col*184+80,195+row*231+100);
  }
  game.update(.9);
 }
 for(let i=0;i<12;i++)game.update(.1);
 assert.equal(game.complete,true);
 assert.equal(game.matchedPairs,10);
 assert.ok(game.score>=1000);
});

test("Sky Journey is a free 45-second skill flight with shield state",()=>{
 const game=createGame("flight");
 assert.deepEqual(game.canvasSize,{width:960,height:540});
 assert.equal(game.shields,3);
 game.pointer(500,-100);
 assert.equal(game.targetAltitude,148);
 game.action("down");
 assert.equal(game.targetAltitude,202);
 game.key("ArrowUp");
 assert.equal(game.targetAltitude,148);
 for(let i=0;i<1000&&!game.complete;i++)game.update(.05);
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
 assert.match(game.summary,/ওয়েপয়েন্ট/);
});

test("Gem Vault uses a 3 by 3 board and ends after twelve skill moves",()=>{
 const game=createGame("gems");
 assert.equal(game.board.length,9);
 for(let move=0;move<12;move++){
  const row=move%3;
  game.pointer(352,192+row*104);
  game.pointer(474,192+row*104);
 }
 assert.equal(game.moves,12);
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
});

test("Lucky Seven is a three-reel timing game without payout logic",()=>{
 const game=createGame("symbols");
 assert.equal(game.targets.length,3);
 for(let i=0;i<3;i++)game.action("stop");
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
 assert.match(game.summary,/তিনটি রিল/);
});

test("Reflex training finishes on its time limit",()=>{
 const game=createGame("reflex");
 for(let i=0;i<610;i++)game.update(.05);
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
});

test("Cards Plus ends after its time limit if the sequence is unfinished",()=>{
 const game=createGame("cards-pro");
 game.update(60);
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
});

test("Mine Quest preserves its visible 5 by 5 skill-maze route",()=>{
 const game=createGame("maze");
 for(const direction of ["down","down","down","down","right","right","right","right"])game.action(direction);
 assert.equal(game.complete,true);
 assert.ok(game.score>=100);
});

test("Ball Cascade finishes after five physics balls",()=>{
 const game=createGame("ball");
 for(let ball=0;ball<5;ball++){
  game.action("drop");
  for(let step=0;step<180;step++)game.update(.05);
 }
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
});

test("Fortune Wheel runs five player-timed rounds",()=>{
 const game=createGame("wheel");
 for(let round=0;round<5;round++){
  game.action("spin");
  for(let step=0;step<110;step++)game.update(.04);
 }
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
});

test("Fishing challenge finishes after five free casts",()=>{
 const game=createGame("fishing");
 for(let cast=0;cast<5;cast++){
  game.pointer(480,230);
  game.action("cast");
  for(let step=0;step<55;step++)game.update(.04);
 }
 assert.equal(game.complete,true);
 assert.ok(game.score>=0);
});

test("All game randomness uses Web Crypto helpers rather than Math.random",()=>{
 for(const id of ids){
  assert.equal(read("src/games/"+id+".js").includes("Math.random"),false,id+" must not use Math.random");
 }
 assert.match(read("src/games/random.js"),/getRandomValues/);
});

test("No stake, betting, cash-out, RTP, or monetary payout mechanics exist",()=>{
 const source=ids.map((id)=>read("src/games/"+id+".js")).join("\n");
 assert.doesNotMatch(source,/\b(stake|wager|bet|cashout|payout|RTP|deposit|withdraw)\b/i);
 assert.match(read("src/games/config.js"),/entryCost:\s*0/);
 assert.match(read("src/games/config.js"),/pointsCanBeLost:\s*false/);
 assert.match(app,/খেলার জন্য পয়েন্ট কাটা হয় না/);
});

test("Demo score, XP, history, favorites, sound, and best scores persist locally",()=>{
 assert.match(app,/demo_arcade_single_v1/);
 assert.match(app,/localStorage\.setItem\(STORAGE_KEY/);
 assert.match(app,/data\.xp/);
 assert.match(app,/data\.history\.unshift/);
 assert.match(app,/data\.favorites/);
 assert.match(app,/data\.highScores/);
 assert.match(app,/points: Number\.isFinite/);
});

test("Shared Canvas runtime supports responsive canvas and lifecycle",async()=>{
 const runtime=await import("../src/games/runtime.js");
 assert.equal(typeof runtime.createCanvasRuntime,"function");
 const source=read("src/games/runtime.js");
 for(const token of ["ResizeObserver","devicePixelRatio","pointerdown","function pause","function resume","function destroy"])assert.ok(source.includes(token));
});

test("Production build and Render static publishing remain configured",()=>{
 assert.equal(pkg.scripts.build,"node build.mjs");
 assert.equal(pkg.scripts.test,"node --test");
 assert.match(read("render.yaml"),/runtime:\s*static/);
 assert.match(read("render.yaml"),/staticPublishPath:\s*\.\/dist|staticPublishPath:\s*dist/);
});

test("Home screen matches the supplied compact Demo Arcade shell",async()=>{
 const {GAME_CONFIG}=await import("../src/games/config.js");
 assert.equal(GAME_CONFIG.length,10);
 assert.match(read("index.html"),/ডেমো আর্কেড/);
 assert.match(read("index.html"),/ফ্রি পয়েন্ট সিমুলেশন/);
 assert.match(read("index.html"),/id="bg-particles"/);
 assert.match(read("index.html"),/id="fx-overlay"/);
 assert.match(read("src/main.js"),/ডেমো আর্কেড \(১০ গেম\)/);
 assert.match(read("src/main.js"),/class="card-title"/);
 assert.doesNotMatch(read("src/main.js"),/da-hero-banner/);
 assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,171px\)\)/);
 assert.match(css,/height:228px/);
 assert.match(css,/height:64px/);
 assert.match(css,/height:72px/);
});


test("The three-reel skill machine has independent stop controls and a gold lever",()=>{
 const game=createGame("symbols");
 game.action("stop-2");
 assert.equal(game.status,"1/3 রিল");
 game.action("stop-1");
 game.action("stop-3");
 assert.equal(game.complete,true);
 assert.match(read("src/games/symbols.js"),/leverPull/);
 assert.match(read("src/games/symbols.js"),/#ffc940/);
 assert.match(app,/data-command="stop-1"/);
 assert.match(app,/data-command="stop-2"/);
 assert.match(app,/data-command="stop-3"/);
});

test("Game scenes include their reference-inspired skill visuals",()=>{
 const gems=read("src/games/gems.js");
 const ball=read("src/games/ball.js");
 const wheel=read("src/games/wheel.js");
 const fishing=read("src/games/fishing.js");
 assert.match(gems,/দক্ষতা-মিটার/);
 assert.match(gems,/matched \/ 30/);
 assert.match(ball,/#f472b6/);
 assert.match(ball,/#2e1065/);
 assert.match(wheel,/#fff3b0/);
 assert.match(wheel,/সার্কাস মঞ্চ/);
 assert.match(fishing,/#022b3a/);
 assert.match(fishing,/সোনালি ফিশিং রড/);
});

test("Reflex training rewards fast reactions and consecutive-hit combos", () => {
 const game=createGame("reflex");
 for(let hit=0;hit<3;hit++){
  const pad=game.padPositions[game.activePad];
  game.pointer(pad.x,pad.y);
 }
 assert.equal(game.bestStreak,3);
 assert.ok(game.score>=135);
 assert.match(game.status,/কম্বো/);
});

test("Fishing tracks moving fish and requires an active hook cycle", () => {
 const game=createGame("fishing");
 assert.equal(game.fishState.length,6);
 assert.ok(game.fishState.every((fish)=>Number.isFinite(fish.x)&&Number.isFinite(fish.y)));
 game.pointer(480,260);
 game.action("cast");
 for(let step=0;step<60;step++)game.update(.04);
 assert.ok(game.status.includes("/5 কাস্ট"));
 assert.ok(game.score>=0);
});

test("Gem Vault exposes chain-combo progression", () => {
 const game=createGame("gems");
 assert.equal(typeof game.combo,"number");
 assert.equal(typeof game.bestCombo,"number");
 assert.equal(game.bestCombo>=0,true);
});

test("Player progression, achievements and pause/resume controls are present", () => {
 assert.match(app,/function rankInfo\(/);
 assert.match(app,/function achievementList\(/);
 assert.match(app,/লেভেল/);
 assert.match(app,/function setGamePaused\(/);
 assert.match(app,/game-pause-overlay/);
 assert.match(app,/ডলার, টাকা বা নগদ মূল্য নয়/);
 assert.match(css,/\.player-progress-card/);
 assert.match(css,/\.game-pause-overlay/);
 assert.match(html,/id="game-live-status"/);
});
