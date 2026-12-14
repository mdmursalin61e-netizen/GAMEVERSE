import { createGame } from "./games/index.js";
import { GAME_CONFIG } from "./games/config.js";
import { createCanvasRuntime } from "./games/runtime.js";

const STORAGE_KEY = "demo_arcade_single_v1";
const INITIAL_POINTS = 10000;
const DIGITS = "০১২৩৪৫৬৭৮৯";
const $ = (selector) => document.querySelector(selector);
const mainView = $("#main-view"), gameView = $("#game-view"), bottomNav = $("#bottom-nav");
const stage = $("#game-stage"), startButton = $("#btn-start");
const data = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("gameverse-demo-v1") || "{}");
    return {
      points: Number.isFinite(Number(saved.points)) && Number(saved.points) >= 0 ? Math.floor(Number(saved.points)) : INITIAL_POINTS,
      favorites: Array.isArray(saved.favorites) ? saved.favorites.filter((id) => GAME_CONFIG.some((g) => g.id === id)) : ["cards", "flight"],
      highScores: saved.highScores && typeof saved.highScores === "object" ? saved.highScores : {},
      sound: saved.sound !== false,
      xp: Number(saved.xp ?? saved.profile?.xp) || 0,
      history: Array.isArray(saved.history) ? saved.history.slice(0, 40) : [],
    };
  } catch {
    return { points: INITIAL_POINTS, favorites: ["cards", "flight"], highScores: {}, sound: true, xp: 0, history: [] };
  }
})();
const state = { tab: "home", gameId: null, module: null, runtime: null, completed: false, paused: false, systemPaused: false, turbo: false, goalIndex: 0, toastTimer: 0, particlesFrame: 0 };
const goals = [150, 300, 500, 800];
const rules = {
 cards:["৫×৪ বোর্ডে ২০টি কার্ড ঢাকা থাকবে।","দুটি কার্ড খুলে একই র‍্যাঙ্ক ও চিহ্ন মেলাও।","১০টি জোড়া মিলিয়ে কম চাল ও কম সময়ে শেষ করো।"],
 flight:["টাচ/ড্র্যাগ বা উপরের-নিচের বোতামে রুপালি জেট চালাও।","সোনালি ওয়েপয়েন্ট রিং ও নীল তারা সংগ্রহ করো।","ঝড়ের মেঘ এড়িয়ে ৪৫ সেকেন্ডের ফ্লাইট শেষ করো; তিনটি শিল্ড আছে।"],
 gems:["৩×৩ পাথরের বোর্ডে পাশাপাশি দুটি রত্ন বদলাও।","সারি, কলাম বা তির্যক পথে একই রঙের তিনটি রত্ন মেলাও।","১২টি চালের মধ্যে যত বেশি কম্বিনেশন তৈরি করা যায় চেষ্টা করো।"],
 symbols:["রেট্রো মেশিনে তিনটি রিল আলাদা আলাদা ঘুরবে।","প্রতিটি রিলের লক্ষ্য চিহ্ন উপরে দেখানো হবে।","সঠিক সময়ে প্রতিটি রিল থামিয়ে নির্ভুলতার স্কোর বাড়াও।"],
 reflex:["প্রশিক্ষণ রিংয়ে যে প্যাডটি আলো জ্বালাবে সেটিতে দ্রুত ট্যাপ করো।","ভুল প্যাডে ট্যাপ করলে ভুলের সংখ্যা বাড়বে, অর্জিত স্কোর কাটা হবে না।","৩০ সেকেন্ডে যত বেশি সঠিক ট্যাপ করতে পারো করো।"],
 "cards-pro":["সবুজ টেবিলের ১৬টি নম্বর কার্ড দেখো।","১ থেকে ১৬ পর্যন্ত সঠিক ক্রমে কার্ডে ট্যাপ করো।","৬০ সেকেন্ডের মধ্যে কম ভুলে বোর্ড পরিষ্কার করো।"],
 maze:["৫×৫ গুহার মানচিত্রে পাথরের বাধা দেখা যাবে।","তীর বোতাম, কিবোর্ড বা পাশের ঘরে ট্যাপ করে চলাফেরা করো।","শুরু থেকে স্ফটিক-চিহ্নিত গন্তব্যে পৌঁছাও।"],
 ball:["পিনবোর্ডের ওপর বল ছাড়ার অবস্থান বেছে নাও।","বলটি মাধ্যাকর্ষণে পিনে ধাক্কা খেয়ে নিচে নামবে।","পাঁচটি বলের নিচের স্কোর-ঘর যোগ হয়ে মোট স্কোর হবে।"],
 wheel:["রঙিন চাকায় ঘোরাও চাপলে চাকা ঘুরবে।","লক্ষ্য রঙটি উপরে আসার কাছাকাছি হলে থামাও চাপো।","পাঁচ রাউন্ডে টাইমিং যত নিখুঁত হবে, স্কোর তত বেশি হবে।"],
 fishing:["মাউস/আঙুল দিয়ে পানির মধ্যে লক্ষ্য ঠিক করো।","মাছের চলার দিক ও গতি দেখে ছিপ ফেলো।","পাঁচটি কাস্টে যত বেশি মাছ ধরতে পারো চেষ্টা করো।"],
};
const bn = (n) => Math.floor(Number(n) || 0).toLocaleString("en-US").replace(/[0-9]/g, (d) => DIGITS[Number(d)]);
const safe = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const RANK_STEPS = [0, 100, 250, 450, 700, 1000, 1400, 1900];
const RANK_NAMES = ["নতুন খেলোয়াড়", "শিক্ষার্থী", "দক্ষ খেলোয়াড়", "অভিজ্ঞ খেলোয়াড়", "বিশেষজ্ঞ", "মাস্টার", "গ্র্যান্ড মাস্টার", "লেজেন্ড"];
function rankInfo() {
  const xp = Math.max(0, Number(data.xp) || 0);
  let index = 0;
  while (index + 1 < RANK_STEPS.length && xp >= RANK_STEPS[index + 1]) index += 1;
  const start = RANK_STEPS[index];
  const next = RANK_STEPS[index + 1] ?? xp;
  return { level: index + 1, name: RANK_NAMES[index], xp, start, next, progress: index === RANK_STEPS.length - 1 ? 100 : Math.min(100, ((xp - start) / (next - start)) * 100) };
}
function achievementList() {
  const played = new Set(data.history.map((item) => item.gameId).filter(Boolean));
  const best = Math.max(0, ...Object.values(data.highScores).map((value) => Number(value) || 0));
  return [
    { icon: "🌟", title: "প্রথম রাউন্ড", detail: "প্রথম গেম শেষ করো", unlocked: data.history.length >= 1 },
    { icon: "🎯", title: "নিয়মিত খেলোয়াড়", detail: "৩টি রাউন্ড সম্পন্ন করো", unlocked: data.history.length >= 3 },
    { icon: "🧩", title: "বহুমুখী", detail: "৩ ধরনের গেম খেলো", unlocked: played.size >= 3 },
    { icon: "🏅", title: "উচ্চ স্কোর", detail: "এক রাউন্ডে ৫০০ স্কোর করো", unlocked: best >= 500 },
    { icon: "👑", title: "আর্কেড মাস্টার", detail: "সব ১০টি গেম খেলো", unlocked: played.size >= GAME_CONFIG.length },
  ];
}
function progressCard() {
  const rank = rankInfo();
  const unlocked = achievementList().filter((item) => item.unlocked).length;
  return '<section class="player-progress-card"><div class="player-progress-top"><div><span class="progress-eyebrow">তোমার প্লেয়ার লেভেল</span><strong>লেভেল ' + bn(rank.level) + ' · ' + safe(rank.name) + '</strong></div><span class="progress-xp">' + bn(rank.xp) + ' XP</span></div><div class="level-meter"><span style="width:' + rank.progress.toFixed(1) + '%"></span></div><div class="player-progress-bottom"><span>পরের লেভেল: ' + bn(Math.max(0, rank.next - rank.xp)) + ' XP বাকি</span><span>ব্যাজ ' + bn(unlocked) + '/৫</span></div></section>';
}
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}catch{toast("এই ব্রাউজারে অগ্রগতি সংরক্ষণ করা যায়নি।");}}
function toast(message){
 let node=$(".da-toast");if(!node){node=document.createElement("div");node.className="da-toast";document.body.append(node);}
 node.textContent=message;node.classList.add("show");clearTimeout(state.toastTimer);
 state.toastTimer=setTimeout(()=>node.classList.remove("show"),2300);
}
const sound={
 context:null,
 tone(freq=560,duration=.06,type="sine",volume=.08){
  if(!data.sound)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{this.context ||= new AC();if(this.context.state==="suspended")this.context.resume();const t=this.context.currentTime;
   const osc=this.context.createOscillator(),gain=this.context.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,t);
   gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(gain);gain.connect(this.context.destination);osc.start(t);osc.stop(t+duration);
  }catch{}
 },
 tap(){this.tone(560,.045,"sine",.08);},tick(){this.tone(900,.03,"square",.05);},
 success(){this.tone(523.25,.11);setTimeout(()=>this.tone(659.25,.13),90);setTimeout(()=>this.tone(783.99,.15),180);}
};
function syncHeader(){$("#header-points").textContent=bn(data.points);$("#btn-sound").textContent=data.sound?"🔊":"🔇";}
function gameInfo(id){return GAME_CONFIG.find((g)=>g.id===id);}
function box(ctx,x,y,w,h,r,fill,stroke="#FFC940"){
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
 ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}
}
function box3d(ctx,x,y,w,h,r,colors,stroke="#FFC940"){
 const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[1]);g.addColorStop(1,colors[2]);
 ctx.save();ctx.shadowColor="rgba(0,0,0,.55)";ctx.shadowBlur=8;ctx.shadowOffsetY=4;box(ctx,x,y,w,h,r,g,stroke);ctx.shadowColor="transparent";ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 const shine=ctx.createLinearGradient(x,y,x,y+h*.45);shine.addColorStop(0,"rgba(255,255,255,.42)");shine.addColorStop(1,"rgba(255,255,255,0)");box(ctx,x+2,y+2,w-4,h*.42,Math.max(2,r-2),shine,null);ctx.restore();
}
function drawCardArt(canvas,game){
 const w=167,h=176,dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=w*dpr;canvas.height=h*dpr;
 const ctx=canvas.getContext("2d");if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);
 const themes={cards:["#4A0E1C","#FFC940"],flight:["#050816","#38BDF8"],gems:["#132A1E","#34D399"],symbols:["#450A0A","#FBBF24"],reflex:["#1E1B4B","#F43F5E"],"cards-pro":["#063B2C","#E2E8F0"],maze:["#0F172A","#38BDF8"],ball:["#2E1065","#F472B6"],wheel:["#3B0764","#FACC15"],fishing:["#022B3A","#22D3EE"]};
 const colors=themes[game.id]||["#1F1147","#FFC940"],bg=ctx.createRadialGradient(84,70,5,84,86,132);
 bg.addColorStop(0,colors[1]+"55");bg.addColorStop(.62,colors[0]);bg.addColorStop(1,"#080414");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 for(let i=0;i<16;i++){ctx.fillStyle="rgba(255,243,176,"+(.10+(i%3)*.05)+")";ctx.beginPath();ctx.arc((i*47)%w,(i*61)%h,i%4===0?2:1,0,Math.PI*2);ctx.fill();}
 const cx=w/2,cy=82;
 if(game.id==="cards"||game.id==="cards-pro"){
  box3d(ctx,cx-42,cy-34,49,72,7,["#FFF8E7","#F5E8C7","#D8C394"],game.id==="cards-pro"?"#E2E8F0":"#FFC940");ctx.fillStyle="#D62839";ctx.font="700 22px Georgia";ctx.fillText("K♥",cx-35,cy-4);
  box3d(ctx,cx-3,cy-28,50,76,7,["#FFF3B0","#FFC940","#B7791F"],game.id==="cards-pro"?"#E2E8F0":"#FFC940");ctx.fillStyle="#111827";ctx.font="700 23px Georgia";ctx.fillText("A♠",cx+7,cy+10);
 }else if(game.id==="flight"){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.32);ctx.fillStyle="#F97316";ctx.beginPath();ctx.moveTo(-50,4);ctx.lineTo(-20,-2);ctx.lineTo(-44,18);ctx.fill();
  box3d(ctx,-38,-11,80,23,11,["#FFF","#CBD5E1","#475569"],"#E2E8F0");ctx.fillStyle="#EF4444";ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(-28,-28);ctx.lineTo(16,0);ctx.fill();ctx.restore();
 }else if(game.id==="gems"){
  box3d(ctx,cx-36,cy-36,72,72,15,["#34D399","#059669","#064E3B"]);ctx.fillStyle="#B8FFE3";ctx.beginPath();ctx.moveTo(cx,cy-25);ctx.lineTo(cx+23,cy);ctx.lineTo(cx,cy+25);ctx.lineTo(cx-23,cy);ctx.closePath();ctx.fill();
 }else if(game.id==="symbols"){
  box3d(ctx,cx-48,cy-35,96,72,14,["#EF4444","#B91C1C","#450A0A"]);ctx.fillStyle="#FFF3B0";ctx.font="700 42px Georgia";ctx.textAlign="center";ctx.fillText("৭৭৭",cx,cy+13);ctx.textAlign="left";
 }else if(game.id==="reflex"){
  box3d(ctx,cx-48,cy-42,96,96,24,["#F87171","#DC2626","#7F1D1D"]);box3d(ctx,cx-36,cy+16,72,16,6,["#FFF3B0","#FFC940","#B7791F"]);
 }else if(game.id==="maze"){
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)box3d(ctx,cx-42+c*29,cy-43+r*29,25,25,5,(r===0&&c===1)?["#64748B","#334155","#0F172A"]:["#38BDF8","#0284C7","#0C4A6E"]);
  ctx.fillStyle="#FFF3B0";ctx.font="700 20px sans-serif";ctx.fillText("★",cx+18,cy+43);
 }else if(game.id==="ball"){
  for(let r=0;r<5;r++)for(let c=0;c<=r;c++){ctx.fillStyle="#F9A8D4";ctx.shadowColor="#F472B6";ctx.shadowBlur=7;ctx.beginPath();ctx.arc(cx+(c-r/2)*20,cy-37+r*17,3.5,0,Math.PI*2);ctx.fill();}
  ctx.shadowBlur=0;box3d(ctx,cx-11,cy-53,22,22,11,["#FFF","#E2E8F0","#64748B"]);
 }else if(game.id==="wheel"){
  const slices=["#EF4444","#F59E0B","#10B981","#3B82F6","#8B5CF6","#EC4899"];
  for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,48,i*Math.PI/3,(i+1)*Math.PI/3);ctx.closePath();ctx.fillStyle=slices[i];ctx.fill();ctx.strokeStyle="#FFC940";ctx.stroke();}
  ctx.fillStyle="#FFF3B0";ctx.beginPath();ctx.arc(cx,cy,10,0,Math.PI*2);ctx.fill();
 }else if(game.id==="fishing"){
  box3d(ctx,cx-38,cy-19,66,39,17,["#FFF3B0","#F59E0B","#B45309"]);ctx.fillStyle="#F59E0B";ctx.beginPath();ctx.moveTo(cx+25,cy);ctx.lineTo(cx+48,cy-16);ctx.lineTo(cx+48,cy+16);ctx.closePath();ctx.fill();
 }
}
function cardMarkup(game){
 const active=data.favorites.includes(game.id);
 return '<article class="game-card" data-open-game="'+safe(game.id)+'" role="button" tabindex="0" aria-label="'+safe(game.title)+' খুলুন">'+
  '<div class="card-art-slot"><canvas class="card-art-canvas" aria-hidden="true"></canvas></div>'+
  '<div class="card-ribbon"><span class="card-title">'+safe(game.title)+'</span>'+
  '<button class="fav-star-btn '+(active?"active":"")+'" data-favorite="'+safe(game.id)+'" type="button" aria-label="প্রিয়তে যোগ করুন">'+(active?"★":"☆")+'</button></div></article>';
}
function renderGrid(games){
 if(!games.length)return '<div class="empty-state"><b>এখনো কোনো প্রিয় গেম নেই</b>হোম পাতায় গেম কার্ডের তারায় চাপ দিয়ে প্রিয়তে যোগ করো।</div>';
 return '<div class="games-grid">'+games.map(cardMarkup).join("")+'</div>';
}
function decorateCards(){
 mainView.querySelectorAll(".game-card").forEach((card)=>{const game=gameInfo(card.dataset.openGame);const canvas=card.querySelector("canvas");if(game&&canvas)drawCardArt(canvas,game);});
}
function header(title,count){return '<div class="section-head"><h1>'+title+'</h1><span>'+count+'</span></div>';}
function renderHome(){
 mainView.innerHTML=header("🎮 ডেমো আর্কেড (১০ গেম)",bn(GAME_CONFIG.length)+"টি")+progressCard()+renderGrid(GAME_CONFIG)+'<footer class="legal-footer">ফ্রি খেলা · ডেমো পয়েন্টের নগদ মূল্য নেই</footer>';decorateCards();
}
function renderFavorites(){
 const items=GAME_CONFIG.filter((g)=>data.favorites.includes(g.id));
 mainView.innerHTML=header("⭐ প্রিয় গেম",bn(items.length)+"টি")+renderGrid(items);decorateCards();
}
function renderHighScores(){
 const items=[...GAME_CONFIG].sort((a,b)=>Number(data.highScores[b.id]||0)-Number(data.highScores[a.id]||0));
 const rows=items.map((g,i)=>'<div class="score-line"><span>'+bn(i+1)+'. '+safe(g.title)+'</span><strong>'+bn(data.highScores[g.id]||0)+' স্কোর</strong></div>').join("");
 const recent=data.history.slice(0,5).map((item)=>{const g=gameInfo(item.gameId);const when=new Date(item.date).toLocaleString("bn-BD",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});return '<div class="score-line recent-line"><span>'+safe(g?.title||"গেম")+'<small>'+safe(when)+'</small></span><strong>'+bn(item.score)+' স্কোর</strong></div>';}).join("");
 mainView.innerHTML=header("🏆 সেরা স্কোর","ব্যক্তিগত রেকর্ড")+progressCard()+'<div class="panel-box"><h3>গেমভিত্তিক সেরা স্কোর</h3>'+rows+'</div><div class="panel-box"><h3>সাম্প্রতিক রাউন্ড</h3>'+(recent||'<p>এখনো কোনো রাউন্ড সম্পন্ন হয়নি।</p>')+'</div>';
}
function renderRules(){
 const all=GAME_CONFIG.map((g)=>'<div class="panel-box"><h3>'+safe(g.title)+'</h3><ul>'+(rules[g.id]||[]).map((r)=>'<li>'+safe(r)+'</li>').join("")+'</ul></div>').join("");
 mainView.innerHTML=header("📖 নিয়ম","১০টি গেম")+
 '<div class="panel-box"><h3>সাধারণ নিয়ম</h3><ul><li>সব গেম সম্পূর্ণ বিনামূল্যে খেলা যায়।</li><li>কোনো বাজি, টাকা, ডিপোজিট বা উইথড্র নেই।</li><li>খেলার জন্য পয়েন্ট লাগে না এবং অর্জিত স্কোর হারানো যায় না।</li><li>স্কোর শুধু দক্ষতা ও ব্যক্তিগত রেকর্ড দেখায়।</li></ul></div>'+all;
}
function renderSettings(){
 const rank=rankInfo();
 const badges=achievementList().map((item)=>'<div class="achievement-item '+(item.unlocked?"unlocked":"locked")+'"><span>'+item.icon+'</span><div><strong>'+safe(item.title)+'</strong><small>'+safe(item.detail)+'</small></div><b>'+(item.unlocked?"✓":"🔒")+'</b></div>').join("");
 const played=new Set(data.history.map((item)=>item.gameId).filter(Boolean)).size;
 mainView.innerHTML=header("⚙️ সেটিংস","ডেমো আর্কেড")+progressCard()+
 '<div class="panel-box"><h3>ফ্রি ডেমো পয়েন্ট</h3><p>বর্তমান পয়েন্ট: <strong>'+bn(data.points)+'</strong></p><p>এগুলো শুধু সাইটের ভেতরের স্কোর; ডলার, টাকা বা নগদ মূল্য নয়। খেলতে কোনো পয়েন্ট লাগে না। খেলার জন্য পয়েন্ট কাটা হয় না।</p><button id="btn-free-reset" class="gold-btn" type="button">ডেমো পয়েন্ট ও রেকর্ড রিসেট</button></div>'+
 '<div class="panel-box"><h3>ব্যক্তিগত অগ্রগতি</h3><div class="score-line"><span>সম্পন্ন রাউন্ড</span><strong>'+bn(data.history.length)+'</strong></div><div class="score-line"><span>খেলা হয়েছে এমন গেম</span><strong>'+bn(played)+'/১০</strong></div><div class="score-line"><span>ডেমো XP</span><strong>'+bn(data.xp)+'</strong></div><div class="score-line"><span>বর্তমান লেভেল</span><strong>'+bn(rank.level)+' · '+safe(rank.name)+'</strong></div></div>'+
 '<div class="panel-box"><h3>দক্ষতার ব্যাজ</h3><div class="achievement-grid">'+badges+'</div></div>'+
 '<div class="panel-box"><h3>সাউন্ড</h3><p>গেমের ট্যাপ ও সফলতার শব্দ চালু বা বন্ধ করো।</p><button id="btn-sound-settings" class="gold-btn" type="button">'+(data.sound?"🔊 সাউন্ড চালু":"🔇 সাউন্ড বন্ধ")+'</button></div>';
}
function renderTab(tab){
 state.tab=tab;document.querySelectorAll(".nav-btn").forEach((b)=>b.classList.toggle("active",b.dataset.tab===tab));
 ({home:renderHome,favorites:renderFavorites,highscores:renderHighScores,rules:renderRules,settings:renderSettings}[tab]||renderHome)();
}
function syncGoal(){$("#bet-display").textContent=bn(goals[state.goalIndex]);}
function setScore(score){$("#win-amount").textContent=bn(score);$("#win-banner").classList.toggle("win-glow",score>0);}
function stopGame(){
 if(state.runtime){state.runtime.destroy();state.runtime=null;}
 state.module=null;state.paused=false;state.systemPaused=false;
}
function extraControls(game){
 const controls={
 flight:'<button class="stage-action-btn" data-command="up">▲ উপরে</button><button class="stage-action-btn" data-command="down">▼ নিচে</button>',
 symbols:'<button class="stage-action-btn" data-command="stop-1">১ম রিল থামাও</button><button class="stage-action-btn" data-command="stop-2">২য় রিল থামাও</button><button class="stage-action-btn" data-command="stop-3">৩য় রিল থামাও</button>',
 maze:'<button class="stage-action-btn" data-command="up">↑</button><button class="stage-action-btn" data-command="left">←</button><button class="stage-action-btn" data-command="down">↓</button><button class="stage-action-btn" data-command="right">→</button>',
 ball:'<button class="stage-action-btn" data-command="drop">বল ছাড়ো</button>',
 wheel:'<button class="stage-action-btn" data-command="spin">চাকা ঘোরাও</button><button class="stage-action-btn" data-command="stop">থামাও</button>',
 fishing:'<button class="stage-action-btn" data-command="cast">ছিপ ফেলো</button>'
 };
 return '<div class="stage-extra-controls"><button id="btn-pause-game" class="stage-action-btn pause-game-btn" data-command="pause" type="button">⏸ বিরতি</button>'+(controls[game.id]||"")+'</div>';
}
function openGame(id){
 const game=gameInfo(id);if(!game)return;stopGame();state.gameId=id;state.completed=false;state.turbo=false;
 $("#btn-turbo").classList.remove("active");startButton.disabled=false;startButton.querySelector(".txt").textContent="শুরু";
 $("#game-title").textContent=game.title;setScore(0);syncGoal();
 mainView.classList.add("hidden");bottomNav.classList.add("hidden");gameView.classList.remove("hidden");
 const list=(rules[id]||[]).map((r)=>"<li>"+safe(r)+"</li>").join("");
 stage.innerHTML='<div class="stage-placeholder"><span class="stage-icon">'+safe(game.icon)+'</span><h3>'+safe(game.title)+'</h3><p>'+safe(game.description)+'</p><div class="stage-rules"><ul>'+list+'</ul></div><small class="small-note">ফ্রি স্কিল চ্যালেঞ্জ · কোনো পয়েন্ট কাটা হবে না</small></div>';
 sound.tap();
}
function startGame(){
 if(!state.gameId)return;const game=gameInfo(state.gameId);stopGame();state.completed=false;state.module=createGame(state.gameId);
 const width=state.module.canvasSize?.width||960,height=state.module.canvasSize?.height||540;
 stage.innerHTML='<canvas id="game-canvas" width="'+width+'" height="'+height+'" tabindex="0" aria-label="'+safe(game.title)+' খেলার মাঠ"></canvas>'+extraControls(game);
 startButton.disabled=true;startButton.querySelector(".txt").textContent="চলছে";setScore(0);
 try{
  state.runtime=createCanvasRuntime($("#game-canvas"),state.module,{
   timeScale:()=>state.turbo?1.55:1,
   onFrame:({score,status})=>{if(!state.completed){setScore(score);const live=$("#game-live-status");if(live)live.textContent=status||"খেলা চলছে";}},
   onComplete:(result)=>completeGame(result),
   onError:(error)=>{console.error(error);stopGame();startButton.disabled=false;startButton.querySelector(".txt").textContent="আবার";toast("গেম চালাতে সমস্যা হয়েছে। আবার শুরু করো।");}
  });
 }catch(error){console.error(error);stopGame();startButton.disabled=false;startButton.querySelector(".txt").textContent="আবার";toast("গেম চালু করা যায়নি।");}
}
function completeGame(result){
 if(state.completed||!state.module||!state.gameId)return;state.completed=true;state.paused=false;state.systemPaused=false;
 const score=Math.max(0,Math.round(Number(result.score)||0)),id=state.gameId;
 const xpEarned=Math.max(4,Math.min(45,Math.floor(score/110)+4));
 data.highScores[id]=Math.max(Number(data.highScores[id]||0),score);data.points+=score;
 data.xp+=xpEarned;
 data.history.unshift({gameId:id,score,date:Date.now(),summary:result.summary||state.module.summary||"রাউন্ড সম্পন্ন।"});
 data.history=data.history.slice(0,40);persist();syncHeader();setScore(score);
 if(state.runtime){state.runtime.destroy();state.runtime=null;}
 startButton.disabled=false;startButton.querySelector(".txt").textContent="আবার";sound.success();
 const live=$("#game-live-status");if(live)live.textContent="রাউন্ড সম্পন্ন · "+(result.summary||"দারুণ খেলেছ");
 toast((score>=goals[state.goalIndex]?"চ্যালেঞ্জ লক্ষ্য পূরণ হয়েছে! ":"রাউন্ড শেষ! ")+"+"+bn(score)+" স্কোর · +"+bn(xpEarned)+" XP");celebrate();
}
function celebrate(){
 const canvas=$("#fx-overlay"),ctx=canvas.getContext("2d"),dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=window.innerWidth*dpr;canvas.height=window.innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 const particles=Array.from({length:38},(_,i)=>({x:window.innerWidth*((i*37)%100)/100,y:-10-(i*17)%130,vy:2+(i%5)*.6,size:4+(i%4)*2,rot:i*.7}));
 let frame=0;function draw(){ctx.clearRect(0,0,window.innerWidth,window.innerHeight);particles.forEach((p)=>{p.y+=p.vy;p.rot+=.08;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.size%3?"#FFC940":"#FFF3B0";ctx.shadowColor="#FFC940";ctx.shadowBlur=8;ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size);ctx.restore();});if(++frame<90)requestAnimationFrame(draw);else ctx.clearRect(0,0,window.innerWidth,window.innerHeight);}requestAnimationFrame(draw);
}
function closeGame(){stopGame();state.gameId=null;state.completed=false;gameView.classList.add("hidden");mainView.classList.remove("hidden");bottomNav.classList.remove("hidden");renderTab(state.tab);}
function showRules(){
 const game=gameInfo(state.gameId);if(!game)return;$("#modal-title").textContent=game.title+" — নিয়ম";
 $("#modal-content").innerHTML="<ul>"+(rules[game.id]||[]).map((r)=>"<li>"+safe(r)+"</li>").join("")+"</ul><p class=\"small-note\">ফ্রি স্কিল গেম। কোনো বাজি বা পয়েন্ট কাটা হয় না।</p>";
 $("#modal-backdrop").classList.remove("hidden");
}
function toggleSound(){data.sound=!data.sound;persist();syncHeader();const b=$("#btn-sound-settings");if(b)b.textContent=data.sound?"🔊 সাউন্ড চালু":"🔇 সাউন্ড বন্ধ";if(data.sound)sound.tap();}
function syncPauseUi(){
 const button=$("#btn-pause-game");
 if(button){button.dataset.command=state.paused?"resume":"pause";button.textContent=state.paused?"▶ চালিয়ে যাও":"⏸ বিরতি";button.setAttribute("aria-label",state.paused?"খেলা আবার চালু করুন":"খেলা বিরতি দিন");}
 let overlay=$("#game-pause-overlay");
 if(state.paused&&!overlay){
  overlay=document.createElement("div");overlay.id="game-pause-overlay";overlay.className="game-pause-overlay";
  const title=document.createElement("strong");title.textContent="খেলা বিরতিতে আছে";
  const note=document.createElement("p");note.textContent="প্রস্তুত হলে আবার চালু করো।";
  const resume=document.createElement("button");resume.className="stage-action-btn pause-resume-btn";resume.type="button";resume.dataset.command="resume";resume.textContent="▶ আবার চালাও";
  overlay.append(title,note,resume);stage.append(overlay);
 }else if(!state.paused&&overlay){overlay.remove();}
}
function setGamePaused(paused,fromSystem=false){
 if(!state.runtime||state.completed)return;
 state.paused=Boolean(paused);state.systemPaused=fromSystem&&state.paused;
 if(state.paused)state.runtime.pause();else state.runtime.resume();
 syncPauseUi();
}
function handleStageAction(button){
 const command=button.dataset.command;
 if(command==="pause"){setGamePaused(true);return;}
 if(command==="resume"){setGamePaused(false);return;}
 if(state.module&&!state.completed&&!state.paused){state.module.action?.(command);sound.tick();}
}
mainView.addEventListener("click",(event)=>{
 const fav=event.target.closest("[data-favorite]");if(fav){const id=fav.dataset.favorite,index=data.favorites.indexOf(id);if(index>=0)data.favorites.splice(index,1);else data.favorites.push(id);persist();renderTab(state.tab);sound.tap();return;}
 const card=event.target.closest("[data-open-game]");if(card)openGame(card.dataset.openGame);
 if(event.target.closest("#btn-free-reset")){data.points=INITIAL_POINTS;data.highScores={};data.history=[];data.xp=0;persist();syncHeader();renderTab("settings");toast("ডেমো স্কোর রিসেট হয়েছে।");}
 if(event.target.closest("#btn-sound-settings"))toggleSound();
});
mainView.addEventListener("keydown",(event)=>{const card=event.target.closest("[data-open-game]");if(card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();openGame(card.dataset.openGame);}});
gameView.addEventListener("click",(event)=>{const button=event.target.closest("[data-command]");if(button)handleStageAction(button);});
document.querySelectorAll(".nav-btn").forEach((b)=>b.addEventListener("click",()=>{if(state.gameId)closeGame();renderTab(b.dataset.tab);sound.tap();}));
$("#btn-brand-home").addEventListener("click",()=>{if(state.gameId)closeGame();else renderTab("home");sound.tap();});
$("#btn-sound").addEventListener("click",toggleSound);
$("#btn-back").addEventListener("click",()=>{closeGame();sound.tap();});
$("#btn-rules-modal").addEventListener("click",showRules);
$("#modal-close").addEventListener("click",()=>$("#modal-backdrop").classList.add("hidden"));
$("#modal-backdrop").addEventListener("click",(e)=>{if(e.target===$("#modal-backdrop"))$("#modal-backdrop").classList.add("hidden");});
startButton.addEventListener("click",()=>{if(state.runtime&&!state.completed)return;startGame();sound.tap();});
$("#btn-bet-dec").addEventListener("click",()=>{state.goalIndex=Math.max(0,state.goalIndex-1);syncGoal();sound.tap();});
$("#btn-bet-inc").addEventListener("click",()=>{state.goalIndex=Math.min(goals.length-1,state.goalIndex+1);syncGoal();sound.tap();});
$("#btn-turbo").addEventListener("click",()=>{state.turbo=!state.turbo;$("#btn-turbo").classList.toggle("active",state.turbo);sound.tap();});
$("#btn-auto").addEventListener("click",()=>{if(state.gameId)startGame();sound.tap();});
document.addEventListener("keydown",(event)=>{if(event.key==="Escape"){if(!$("#modal-backdrop").classList.contains("hidden"))$("#modal-backdrop").classList.add("hidden");else if(state.gameId)closeGame();}
 if(state.module&&!state.completed&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Enter","1","2","3"].includes(event.key))state.module.key?.(event.key);
});
document.addEventListener("visibilitychange",()=>{
 if(document.hidden&&state.runtime&&!state.paused)setGamePaused(true,true);
 else if(!document.hidden&&state.runtime&&state.paused&&state.systemPaused)setGamePaused(false,true);
});
window.addEventListener("beforeunload",()=>{stopGame();if(state.particlesFrame)cancelAnimationFrame(state.particlesFrame);});
function startParticles(){
 const canvas=$("#bg-particles"),ctx=canvas.getContext("2d");if(!ctx)return;
 const dots=Array.from({length:32},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.2,v:.0002+Math.random()*.00025,a:.2+Math.random()*.5}));
 let width=0,height=0;const resize=()=>{const dpr=Math.min(2,window.devicePixelRatio||1);width=innerWidth;height=innerHeight;canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};
 const draw=()=>{ctx.clearRect(0,0,width,height);dots.forEach((d)=>{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.y-=d.v*60;if(d.y<-.02){d.y=1.02;d.x=Math.random();}}ctx.globalAlpha=d.a;ctx.fillStyle="#FFE082";ctx.beginPath();ctx.arc(d.x*width,d.y*height,d.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;state.particlesFrame=requestAnimationFrame(draw);};
 resize();window.addEventListener("resize",resize,{passive:true});state.particlesFrame=requestAnimationFrame(draw);
}
syncHeader();syncGoal();renderTab("home");startParticles();
