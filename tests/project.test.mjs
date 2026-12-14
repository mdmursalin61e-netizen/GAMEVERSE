import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createGame } from "../src/games/index.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=(p)=>fs.readFileSync(path.join(root,p),"utf8");
const app=read("src/main.js");
const css=read("src/styles.css");
const html=read("index.html");
const pkg=JSON.parse(read("package.json"));
const ids=["cards","flight","gems","symbols","reflex","cards-pro","maze","ball","wheel","fishing"];

test("GAMEVERSE retains its original full application and non-game routes",()=>{
 for(const route of ["homePage","gamesPage","profilePage","historyPage","leaderboardPage","aboutPage","helpPage","adminPage","policyPage","topbar","sidebar","mobileNav","shell","completeGame","loadState","persist"]) {
  assert.ok(app.includes("function "+route+"(")||app.includes("const "+route+" =")||app.includes(route+"()"),"missing preserved site system: "+route);
 }
 assert.match(app,/gameverse-demo-v1/);
 assert.match(app,/function completeGame\(/);
 assert.match(app,/function profilePage\(/);
 assert.match(app,/function historyPage\(/);
 assert.match(app,/function leaderboardPage\(/);
 assert.match(app,/function adminPage\(/);
 assert.match(app,/function aboutPage\(/);
 assert.match(app,/function helpPage\(/);
});

test("Only the ten-game catalog and game modules are replaced",async()=>{
 const { GAME_CONFIG } = await import("../src/games/config.js");
 assert.deepEqual(GAME_CONFIG.map((game)=>game.id),ids);
 assert.match(app,/const ARCADE_IDS = new Set\(\['cards','flight','gems','symbols','reflex','cards-pro','maze','ball','wheel','fishing'\]\)/);
 assert.match(app,/function gameCard\(/);
 assert.match(app,/function gamesPage\(/);
 assert.match(app,/function gameIntro\(/);
 assert.match(app,/function gameResult\(/);
});

test("All ten new game modules expose working Canvas lifecycle methods",()=>{
 for(const id of ids){
  assert.ok(fs.existsSync(path.join(root,"src/games",id+".js")),"missing module "+id);
  const game=createGame(id);
  for(const method of ["update","draw","pointer","action","key"])assert.equal(typeof game[method],"function",id+"."+method);
  assert.equal(typeof game.score,"number");
  assert.equal(typeof game.complete,"boolean");
  assert.equal(typeof game.summary,"string");
 }
});

test("Old GAMEVERSE visual shell and styles remain in place",()=>{
 assert.match(html,/<title>GAMEVERSE — Play\. Explore\. Enjoy\.<\/title>/);
 assert.match(html,/src\/styles\.css/);
 assert.doesNotMatch(html,/demo-arcade\.css/);
 for(const selector of [".app-shell",".sidebar",".topbar",".mobile-nav",".games-grid",".game-card",".hero-carousel",".profile-main-card",".history-panel",".leaderboard-wrap"])assert.ok(css.includes(selector),"missing original style "+selector);
});

test("Five original homepage carousel positions now feature the new games",()=>{
 for(const id of ["cards","flight","gems","symbols","reflex"])assert.ok(app.includes("game: '"+id+"'"),"missing banner game "+id);
 assert.match(app,/\}, 5000\)/);
 assert.match(app,/function spotlightBanner\(/);
});

test("No game entry cost or real-money mechanics exist",()=>{
 const catalog=app.slice(app.indexOf("const GAME_CATALOG"),app.indexOf("const AVATARS"));
 assert.doesNotMatch(catalog,/entryFee|stake|wager|deposit|withdraw|cashout|payout|RTP|walletBalance/i);
 const source=ids.map(id=>read("src/games/"+id+".js")).join("\n");
 assert.doesNotMatch(source,/\b(entryFee|stake|wager|deposit|withdraw|cashout|payout|RTP|walletBalance)\b/i);
 assert.match(app,/NO REAL MONEY • NO PAYMENTS • FREE ENTERTAINMENT/);
 assert.match(app,/scores are fictional/i);
});

test("Original profile XP, history, badges and local save logic remain wired",()=>{
 assert.match(app,/data\.profile\.xp/);
 assert.match(app,/data\.history\.unshift/);
 assert.match(app,/awardAchievement\('first-steps'\)/);
 assert.match(app,/localStorage\.setItem\(STORAGE_KEY/);
 assert.match(app,/function historyRow\(/);
 assert.match(app,/function xpCard\(/);
});

test("Card, gem, mine-path and wheel games run through their skill-based flows",()=>{
 const cards=createGame("cards");
 assert.ok(cards.score>=0);
 const gems=createGame("gems");
 for(let i=0;i<15;i++)gems.pointer(170+(i%7)*82,160+Math.floor(i/7)*43);
 assert.equal(typeof gems.score,"number");
 const maze=createGame("maze");
 for(const direction of ["down","down","down","down","right","right","right","right"])maze.action(direction);
 assert.equal(maze.complete,true);
 const wheel=createGame("wheel");
 for(let round=0;round<5;round++){wheel.action("spin");for(let i=0;i<110;i++)wheel.update(.04);}
 assert.equal(wheel.complete,true);
});

test("Production build and Render static hosting stay configured",()=>{
 assert.equal(pkg.scripts.build,"node build.mjs");
 assert.equal(pkg.scripts.test,"node --test");
 assert.match(read("render.yaml"),/runtime:\s*static/);
 assert.match(read("render.yaml"),/staticPublishPath:\s*\.\/dist|staticPublishPath:\s*dist/);
});


test("Step 1 config has the requested ten-game home catalog", async()=>{
 const { GAME_CONFIG, ARCADE_CONFIG, OPTIONAL_PNG_ASSETS } = await import("../src/games/config.js");
 assert.equal(GAME_CONFIG.length,10);
 assert.deepEqual(GAME_CONFIG.map((item)=>item.id),ids);
 assert.equal(ARCADE_CONFIG.canvas.width,960);
 assert.equal(ARCADE_CONFIG.canvas.height,540);
 assert.equal(ARCADE_CONFIG.freePlay.entryCost,0);
 assert.equal(ARCADE_CONFIG.freePlay.pointsCanBeLost,false);
 assert.ok(OPTIONAL_PNG_ASSETS.includes("jet-silver.png"));
});

test("Secure random helpers use Web Crypto and return bounded values", async()=>{
 const { randomUint32, randomFloat, randomInt, randomChoice, secureShuffle } = await import("../src/games/random.js");
 assert.ok(Number.isInteger(randomUint32()));
 assert.ok(randomFloat()>=0 && randomFloat()<1);
 for(let i=0;i<100;i++){const n=randomInt(3,7);assert.ok(n>=3&&n<=7);}
 assert.ok(["a","b","c"].includes(randomChoice(["a","b","c"])));
 assert.deepEqual([...secureShuffle([1,2,3,4])].sort(),[1,2,3,4]);
});

test("Shared canvas runtime provides resize, DPR scaling, pointer mapping and lifecycle", async()=>{
 const runtime = await import("../src/games/runtime.js");
 assert.equal(typeof runtime.createCanvasRuntime,"function");
 const source=read("src/games/runtime.js");
 assert.match(source,/devicePixelRatio/);
 assert.match(source,/ResizeObserver/);
 assert.match(source,/setTransform/);
 assert.match(source,/pointerdown/);
 assert.match(source,/function pause/);
 assert.match(source,/function resume/);
 assert.match(source,/function destroy/);
});

test("All game outcome randomness avoids Math.random",()=>{
 for(const id of ids){
  const source=read("src/games/"+id+".js");
  assert.equal(source.includes("Math.random"),false,id+" must use the Web Crypto random helper");
 }
 const drawing=read("src/games/draw.js");
 assert.match(drawing,/secureShuffle/);
 assert.match(drawing,/randomFloat/);
});

test("Optional PNG artwork gracefully falls back to Canvas drawing",async()=>{
 const {loadOptionalPNG,drawOptionalPNG}=await import("../src/games/assets.js");
 assert.equal(await loadOptionalPNG("this-file-is-not-present"),null);
 let fallbackUsed=false;
 const drawn=drawOptionalPNG({},null,0,0,100,100,()=>{fallbackUsed=true;});
 assert.equal(drawn,false);
 assert.equal(fallbackUsed,true);
});

test("Card Storm uses the specified 5x4 layout and ten matching pairs",async()=>{
 const { createGame, CARD_STORM_LAYOUT } = await import("../src/games/cards.js");
 assert.equal(CARD_STORM_LAYOUT.columns,5);
 assert.equal(CARD_STORM_LAYOUT.rows,4);
 assert.equal(CARD_STORM_LAYOUT.cardWidth,168);
 assert.equal(CARD_STORM_LAYOUT.cardHeight,216);
 const game=createGame();
 assert.deepEqual(game.canvasSize,{width:960,height:1200});
 assert.equal(game.board.length,20);
 const pairs=new Map();
 game.board.forEach((card,index)=>pairs.set(card.pairId,[...(pairs.get(card.pairId)||[]),index]));
 assert.equal(pairs.size,10);
 for(const indices of pairs.values()){
  for(const index of indices){
   const col=index%5,row=Math.floor(index/5);
   game.pointer(28+col*184+80,195+row*231+100);
  }
  game.update(.8);
 }
 for(let i=0;i<10;i++)game.update(.1);
 assert.equal(game.complete,true);
 assert.equal(game.matchedPairs,10);
 assert.ok(game.score>=1000);
 assert.ok(game.stars>=1 && game.stars<=3);
});

test("Card Storm mistakes do not subtract score or saved points",async()=>{
 const { createGame } = await import("../src/games/cards.js");
 const game=createGame();
 const board=game.board;
 let pairA=-1,pairB=-1;
 for(let i=0;i<board.length&&pairA<0;i++){
  for(let j=i+1;j<board.length;j++){
   if(board[i].pairId!==board[j].pairId){pairA=i;pairB=j;break;}
  }
 }
 const point=(index)=>({x:28+(index%5)*184+80,y:195+Math.floor(index/5)*231+100});
 const a=point(pairA),b=point(pairB),before=game.score;
 game.pointer(a.x,a.y);game.pointer(b.x,b.y);
 assert.equal(game.mistakes,1);
 assert.equal(game.score,before);
 assert.equal(game.complete,false);
});

test("Portrait card canvas uses per-game logical height and exit settles active game",()=>{
 assert.match(read("src/games/runtime.js"),/game\.canvasSize\?\.height/);
 assert.match(app,/data-canvas-shape=/);
 assert.match(app,/finishArcade\(activeEngine, true\)/);
 assert.match(app,/xp > 0 && !isDailyClaimed\(\)/);
});

test("Card Storm rules explain skill scores and timed skill stars, not payouts",()=>{
 const i=app.indexOf("const scoreGuide = game.id === 'cards'");
 assert.ok(i>=0);
 const section=app.slice(i,app.indexOf("function gameIntro",i));
 assert.match(section,/প্রতিটি সঠিক জোড়া: ১০০ স্কোর/);
 assert.match(section,/৩ তারকা/);
 assert.match(section,/২ তারকা/);
 assert.match(section,/নগদ মূল্যে বদলায় না/);
 assert.match(read("src/styles.css"),/\.game-score-guide/);
});


test("Sky Journey is a 45-second flight skill challenge with shields and waypoint scoring",()=>{
 const game=createGame("flight");
 assert.deepEqual(game.canvasSize,{width:960,height:540});
 assert.equal(game.shields,3);
 for(let i=0;i<1100&&!game.complete;i++)game.update(0.05);
 assert.equal(game.complete,true);
 assert.ok(game.score>0);
 assert.ok(game.distanceNm>=0);
 assert.ok(game.waypoints>=0);
 assert.match(game.summary,/ওয়েপয়েন্ট/);
});

test("Sky Journey touch and keyboard controls keep altitude inside the flight area",()=>{
 const game=createGame("flight");
 game.pointer(420,-500);
 assert.equal(game.targetAltitude,148);
 game.action("down");
 assert.equal(game.targetAltitude,202);
 game.key("ArrowUp");
 assert.equal(game.targetAltitude,148);
 game.move(200,900);
 assert.equal(game.targetAltitude,446);
});
