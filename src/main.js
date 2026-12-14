import { GAME_CONFIG, DEMO_NOTICE, FULL_DEMO_NOTICE, INITIAL_XP, XP_PER_100_SCORE, MAX_XP_PER_ROUND } from "./games/config.js";
import { startGameSession } from "./games/runtime.js";

const STORAGE_KEY = "demo-arcade-progress-v1";
const app = document.querySelector("#app");
const state = { page:"home", gameId:null, phase:"intro", sound:true, xp:INITIAL_XP, bestScores:{}, history:[], bannerIndex:0 };
let activeSession = null;
let carouselTimer = null;
let lastResult = null;

function cleanState(value){
  if(!value || typeof value!=="object" || Array.isArray(value)) return {xp:INITIAL_XP,bestScores:{},history:[],sound:true};
  const scores = value.bestScores && typeof value.bestScores==="object" ? value.bestScores : {};
  const bestScores = {};
  for(const game of GAME_CONFIG) bestScores[game.id] = Math.max(0,Math.floor(Number(scores[game.id])||0));
  const history = Array.isArray(value.history) ? value.history.filter((row)=>row&&typeof row==="object"&&GAME_CONFIG.some((game)=>game.id===row.gameId)).slice(0,60).map((row)=>({
    gameId:row.gameId, score:Math.max(0,Math.floor(Number(row.score)||0)),
    xp:Math.max(0,Math.floor(Number(row.xp)||0)),
    summary:typeof row.summary==="string"?row.summary.slice(0,180):"রাউন্ড সম্পন্ন হয়েছে",
    date:Number.isFinite(Number(row.date))?Number(row.date):Date.now(),
    interrupted:Boolean(row.interrupted)
  })) : [];
  return {
    xp:Math.max(0,Math.floor(Number(value.xp)||0)),
    bestScores,
    history,
    sound:value.sound!==false
  };
}
function loadProgress(){
  try{return cleanState(JSON.parse(localStorage.getItem(STORAGE_KEY)||"null"));}
  catch{return cleanState(null);}
}
const progress=loadProgress();
state.xp=progress.xp;
state.bestScores=progress.bestScores;
state.history=progress.history;
state.sound=progress.sound;
function saveProgress(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify({xp:state.xp,bestScores:state.bestScores,history:state.history,sound:state.sound}));}
  catch{toast("এই ব্রাউজারে প্রগ্রেস সেভ করা যায়নি।");}
}
function esc(value){
  return String(value??"").replace(/[&<>"']/g,(char)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function formatDate(value){
  try{return new Intl.DateTimeFormat("bn-BD",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));}
  catch{return "তারিখ জানা নেই";}
}
function getGame(id){return GAME_CONFIG.find((game)=>game.id===id);}
function toast(message){
  let node=document.querySelector(".da-toast");
  if(!node){node=document.createElement("div");node.className="da-toast";document.body.append(node);}
  node.textContent=message;node.classList.add("show");
  clearTimeout(node._timer);node._timer=setTimeout(()=>node.classList.remove("show"),2300);
}
const SLIDES=[
  {eyebrow:"কার্ড ম্যাচ চ্যালেঞ্জ",title:"তাসের ঝড়",copy:"কার্ডের জোড়া খুঁজে বোর্ড পরিষ্কার করো।",image:"/public/assets/banner-cards.svg",game:"cards",tag:"কার্ড সিরিজ"},
  {eyebrow:"ফ্লাইট টাইম ট্রায়াল",title:"আকাশ যাত্রা",copy:"বিমান চালাও, রিং সংগ্রহ করো, বাধা এড়িয়ে চলো।",image:"/public/assets/banner-flight.svg",game:"flight",tag:"ফ্লাইট সিরিজ"},
  {eyebrow:"কার্ড সিকোয়েন্স প্রো",title:"তাসের ঝড় প্লাস",copy:"১ থেকে ১৬ পর্যন্ত কার্ড সঠিক ক্রমে সাজাও।",image:"/public/games/cards-pro.svg",game:"cards-pro",tag:"প্রো চ্যালেঞ্জ"},
  {eyebrow:"জেম ম্যাচ ৩",title:"রত্ন ভাণ্ডার",copy:"একই রঙের রত্ন মিলিয়ে নিজের স্কোর বাড়াও।",image:"/public/assets/banner-puzzle.svg",game:"gems",tag:"পাজল সিরিজ"},
  {eyebrow:"ফিশিং কাস্ট চ্যালেঞ্জ",title:"মাছ শিকার",copy:"মাছের অবস্থান বুঝে সঠিক সময়ে ছিপ ফেলো।",image:"/public/games/fishing.svg",game:"fishing",tag:"দক্ষতা সিরিজ"}
];
function demoNotice(){
 return `<div class="da-demo-notice"><span class="da-notice-icon">ⓘ</span><b>${DEMO_NOTICE}</b><small>কোনো টাকা, বাজি, পেমেন্ট বা নগদ পুরস্কার নেই।</small></div>`;
}
function header(){
 return `<header class="da-header">
  <a class="da-brand" href="#home" data-page="home" aria-label="ডেমো আর্কেড হোম"><span class="da-logo">D<span>✦</span></span><span><b>ডেমো আর্কেড</b><small>খেলো · শেখো · উপভোগ করো</small></span></a>
  <div class="da-header-tools"><div class="da-xp-pill"><span>✦</span><div><b>${state.xp.toLocaleString("bn-BD")}</b><small>ডেমো XP</small></div></div><button class="da-sound-btn" id="sound-toggle" data-action="sound" aria-label="সাউন্ড ${state.sound?"বন্ধ":"চালু"}">${state.sound?"🔊":"🔇"}</button></div>
 </header>`;
}
function bottomNav(){
 const items=[["home","⌂","হোম"],["scores","★","সেরা স্কোর"],["rules","≡","নিয়ম"],["settings","⚙","সেটিংস"]];
 return `<nav class="da-bottom-nav" aria-label="প্রধান নেভিগেশন">${items.map(([id,icon,label])=>`<button data-page="${id}" class="${state.page===id?"active":""}"><span>${icon}</span><small>${label}</small></button>`).join("")}</nav>`;
}
function footerNotice(){
 return `<footer class="da-footer"><b>ডেমো আর্কেড</b><span>${FULL_DEMO_NOTICE}</span><small>সব স্কোর ও XP কাল্পনিক এবং এই ব্রাউজারের মধ্যেই সংরক্ষিত থাকে।</small></footer>`;
}
function slideMarkup(){
 const slide=SLIDES[state.bannerIndex%SLIDES.length];
 return `<section class="da-hero" aria-label="ফিচার্ড গেম ব্যানার">
  <img src="${slide.image}" alt="${esc(slide.title)} গেমের নিজস্ব ব্যানার" fetchpriority="high"/>
  <div class="da-hero-shade"></div><div class="da-hero-content">
   <span class="da-hero-tag">${slide.tag}</span><small>${slide.eyebrow}</small><h1>${slide.title}</h1><p>${slide.copy}</p>
   <button data-game-open="${slide.game}">এখন খেলো <b>↗</b></button>
  </div>
  <span class="da-slide-demo">ফ্রি ডেমো</span>
  <button class="da-slide-arrow prev" data-action="slide-prev" aria-label="আগের ব্যানার">‹</button>
  <button class="da-slide-arrow next" data-action="slide-next" aria-label="পরের ব্যানার">›</button>
  <div class="da-slide-dots">${SLIDES.map((s,i)=>`<button class="${i===state.bannerIndex?"active":""}" data-slide="${i}" aria-label="ব্যানার ${i+1}"></button>`).join("")}</div>
 </section>`;
}
function syncCarousel(){
 if(state.page==="home" && !carouselTimer){
  carouselTimer=setInterval(()=>{
   if(document.hidden||state.page!=="home")return;
   state.bannerIndex=(state.bannerIndex+1)%SLIDES.length;
   const slot=document.querySelector("#da-hero-slot");
   if(slot)slot.innerHTML=slideMarkup();
  },5000);
 }else if(state.page!=="home"&&carouselTimer){
  clearInterval(carouselTimer);carouselTimer=null;
 }
}
function gameCard(game,index){
 return `<article class="da-game-card" style="--game-accent:${game.color};--card-index:${index}">
  <button class="da-game-art" data-game-open="${game.id}" aria-label="${esc(game.title)} খেলো">
   <img src="${game.art}" alt="" loading="lazy" decoding="async"/>
   <span class="da-art-glow"></span><span class="da-art-chip">ফ্রি ডেমো</span><span class="da-art-play">▶</span>
  </button>
  <div class="da-game-info"><div><small>${esc(game.category)}</small><h3>${esc(game.title)}</h3><p>${esc(game.subtitle)}</p></div><button data-game-open="${game.id}" class="da-card-play" aria-label="${esc(game.title)} শুরু করো">খেলো ↗</button></div>
 </article>`;
}
function homePage(){
 return `<main class="da-page">
  <div id="da-hero-slot">${slideMarkup()}</div>
  ${demoNotice()}
  <section class="da-home-heading"><div><span class="da-kicker">তোমার তোমার ফ্রি গেমিং জোন</span><h2>পছন্দের গেম <em>বেছে নাও</em></h2><p>দশটি আলাদা খেলা · কোনো এন্ট্রি ফি নেই</p></div><div class="da-count"><b>১০</b><small>ফ্রি গেম</small></div></section>
  <div class="da-game-grid">${GAME_CONFIG.map(gameCard).join("")}</div>
  <section class="da-progress-strip"><span>✦</span><div><b>তোমার অগ্রগতি</b><small>${state.history.length.toLocaleString("bn-BD")}টি খেলা সম্পন্ন · সেরা স্কোর ${Math.max(0,...Object.values(state.bestScores)).toLocaleString("bn-BD")}</small></div><button data-page="scores">দেখো →</button></section>
  ${footerNotice()}
 </main>`;
}
function scoresPage(){
 const best=GAME_CONFIG.map(g=>({game:g,score:state.bestScores[g.id]||0})).sort((a,b)=>b.score-a.score);
 return `<main class="da-page">
  <section class="da-page-heading"><span class="da-kicker">ব্যক্তিগত অগ্রগতি</span><h1>সেরা <em>স্কোর</em></h1><p>তোমার নিজের গেমের রেকর্ড। এখানে কোনো পুরস্কার নেই।</p></section>
  ${demoNotice()}
  <section class="da-score-summary"><div><small>মোট ডেমো XP</small><b>${state.xp.toLocaleString("bn-BD")}</b></div><div><small>খেলা সম্পন্ন</small><b>${state.history.length.toLocaleString("bn-BD")}</b></div></section>
  <section class="da-score-list">${best.map((item,i)=>`<div class="da-score-row"><span class="da-rank">${i+1}</span><img src="${item.game.art}" alt="" loading="lazy"/><div><b>${esc(item.game.title)}</b><small>${esc(item.game.category)}</small></div><strong>${item.score.toLocaleString("bn-BD")}</strong></div>`).join("")}</section>
  <h2 class="da-subheading">সাম্প্রতিক খেলা</h2>
  <section class="da-history-list">${state.history.length?state.history.slice(0,12).map(row=>{const g=getGame(row.gameId);return `<div class="da-history-row"><div><b>${esc(g?.title||"গেম")}</b><small>${esc(row.summary)}</small><time>${formatDate(row.date)}</time></div><strong>${row.score.toLocaleString("bn-BD")} <small>স্কোর</small></strong></div>`;}).join(""):'<p class="da-empty">এখনো কোনো গেম খেলা হয়নি। একটি গেম বেছে শুরু করো।</p>'}</section>
  ${footerNotice()}
 </main>`;
}
function rulesPage(){
 return `<main class="da-page">
  <section class="da-page-heading"><span class="da-kicker">সহজ নিয়ম</span><h1>খেলার <em>নিয়মাবলি</em></h1><p>প্রতিটি গেম বিনামূল্যে খেলা যায়। কোনো পয়েন্ট কেটে নেওয়া হয় না।</p></section>
  ${demoNotice()}
  <section class="da-rule-card"><h2>সাধারণ নিয়ম</h2><ol><li>গেম কার্ডে ট্যাপ করে নির্দেশনা পড়ো।</li><li>শুরু চাপলে খেলা শুরু হবে; কোনো এন্ট্রি ফি নেই।</li><li>খেলার দক্ষতা অনুযায়ী ডেমো স্কোর যোগ হবে।</li><li>রাউন্ডের স্কোর ও XP শুধু নিজের অগ্রগতি দেখায়।</li><li>যেকোনো সময় Pause, Resume অথবা হোমে ফেরা যায়।</li><li>ডেটা এই ব্রাউজারের Local Storage-এ রাখা হয়।</li></ol></section>
  <section class="da-rule-card"><h2>দশটি গেমের নির্দেশনা</h2>${GAME_CONFIG.map((g,i)=>`<details><summary><span>${String(i+1).padStart(2,"0")}</span><b>${esc(g.title)}</b><small>${esc(g.duration)}</small></summary><p>${esc(g.description)} <b>নিয়ন্ত্রণ:</b> ${esc(g.controls)}.</p></details>`).join("")}</section>
  <section class="da-rule-card"><h2>ডেমো XP কী?</h2><p>ডেমো XP হলো কেবল গেমের অগ্রগতি মাপার কাল্পনিক সংখ্যা। এটি কেনা, বিক্রি, স্থানান্তর, জমা বা নগদে রূপান্তর করা যায় না। কোনো গুণক, নগদ পুরস্কার, বাজি, পেমেন্ট বা আর্থিক সুবিধা নেই।</p></section>
  ${footerNotice()}
 </main>`;
}
function settingsPage(){
 return `<main class="da-page">
  <section class="da-page-heading"><span class="da-kicker">নিজের মতো সাজাও</span><h1>গেম <em>সেটিংস</em></h1><p>সাউন্ড ও ব্রাউজারের অগ্রগতি নিয়ন্ত্রণ করো।</p></section>
  ${demoNotice()}
  <section class="da-settings-card"><div><b>গেমের সাউন্ড</b><small>স্কোর হলে হালকা সাউন্ড ইফেক্ট</small></div><button class="da-switch ${state.sound?"on":""}" data-action="sound" aria-pressed="${state.sound}"><span></span><b>${state.sound?"চালু":"বন্ধ"}</b></button></section>
  <section class="da-settings-card"><div><b>ডেমো XP</b><small>এই ব্রাউজারে অর্জিত কাল্পনিক XP</small></div><strong>${state.xp.toLocaleString("bn-BD")}</strong></section>
  <section class="da-settings-card"><div><b>প্রগ্রেস মুছে ফেলো</b><small>সেরা স্কোর, XP ও সাম্প্রতিক খেলার ইতিহাস রিসেট হবে</small></div><button class="da-danger" data-action="reset-progress">রিসেট</button></section>
  <section class="da-settings-card"><div><b>ডেটা কোথায় থাকে?</b><small>শুধু এই ব্রাউজারের Local Storage-এ। কোনো অ্যাকাউন্ট বা পেমেন্ট সংযুক্ত নয়।</small></div><span class="da-local-badge">LOCAL</span></section>
  ${footerNotice()}
 </main>`;
}
function gameIntro(game){
 return `<main class="da-page da-game-page">
  <button class="da-back" data-page="home">← সব গেমে ফিরে যাও</button>
  ${demoNotice()}
  <section class="da-game-intro-card"><img src="${game.art}" alt="${esc(game.title)}" /><div class="da-game-intro-text"><span class="da-kicker">${esc(game.category)} · ${esc(game.duration)}</span><h1>${esc(game.title)}</h1><p>${esc(game.description)}</p><span class="da-free-tag">বিনামূল্যে খেলো · কোনো এন্ট্রি ফি নেই</span><button class="da-primary" data-action="start-game" data-game="${game.id}">খেলা শুরু করো <b>↗</b></button></div></section>
  <section class="da-rule-card"><h2>কীভাবে খেলবে</h2><p>${esc(game.controls)}। রাউন্ডের শেষে তোমার স্কোর দেখা যাবে। চাইলে যেকোনো সময় Pause বা হোমে ফিরতে পারবে।</p></section>
  <section class="da-game-info-grid"><div><small>সময় / রাউন্ড</small><b>${esc(game.duration)}</b></div><div><small>সেরা স্কোর</small><b>${(state.bestScores[game.id]||0).toLocaleString("bn-BD")}</b></div><div><small>এন্ট্রি ফি</small><b>নেই · ফ্রি</b></div></section>
  ${footerNotice()}
 </main>`;
}
function controlsFor(id){
 const btn=(action,label,extra="")=>`<button class="da-control-btn ${extra}" data-game-action="${action}">${label}</button>`;
 if(id==="flight")return btn("up","▲ উপরে")+btn("down","▼ নিচে");
 if(id==="maze")return btn("up","↑")+btn("left","←")+btn("down","↓")+btn("right","→");
 if(id==="ball")return btn("drop","বল ছাড়ো","gold");
 if(id==="wheel")return btn("spin","চাকা ঘোরাও","gold")+btn("stop","থামাও");
 if(id==="fishing")return btn("cast","ছিপ ফেলো","gold");
 if(id==="symbols")return btn("next","পরের প্রশ্ন","gold");
 return '<span class="da-touch-hint">ক্যানভাসের ভেতরে ট্যাপ করে খেলো</span>';
}
function gamePlay(game){
 return `<main class="da-page da-game-page">
  <div class="da-play-head"><div><span class="da-kicker">ফ্রি ডেমো গেম</span><h1>${esc(game.title)}</h1></div><button class="da-home-mini" data-action="finish-home">⌂ হোম</button></div>
  ${demoNotice()}
  <section class="da-play-frame"><div class="da-canvas-wrap"><canvas id="da-game-canvas" width="960" height="540" aria-label="${esc(game.title)} খেলার ক্ষেত্র"></canvas><span class="da-canvas-demo">ডেমো গেম</span><div class="da-pause-overlay hidden" id="da-pause-overlay"><div><b>খেলা থেমে আছে</b><small>আবার শুরু করতে Resume চাপো।</small><button class="da-primary" data-action="resume">Resume</button></div></div></div>
   <div class="da-play-actions">${controlsFor(game.id)}<button class="da-control-btn pause" data-action="pause" id="da-pause-button">Ⅱ বিরতি</button><button class="da-control-btn home" data-action="finish-home">⌂ হোম</button></div>
   <div class="da-play-foot"><span>কোনো পয়েন্ট কাটা হয় না</span><span>স্কোর ও XP কাল্পনিক</span></div>
  </section>
  <p class="da-play-help">${esc(game.controls)}। প্রয়োজনে কিবোর্ডের তীর বোতাম ব্যবহার করো।</p>
  ${footerNotice()}
 </main>`;
}
function gameResult(game){
 const row=lastResult||{score:0,xp:0,summary:"রাউন্ড শেষ হয়েছে।",interrupted:false};
 return `<main class="da-page da-game-page">
  ${demoNotice()}
  <section class="da-result-card"><div class="da-result-icon">${row.interrupted?"Ⅱ":"✦"}</div><span class="da-kicker">${row.interrupted?"রাউন্ড থামানো হয়েছে":"রাউন্ড সম্পন্ন"}</span><h1>${row.interrupted?"খেলা শেষ":"দারুণ খেলেছ!"}</h1><p>${esc(row.summary)}</p><div class="da-result-stats"><div><b>${row.score.toLocaleString("bn-BD")}</b><small>ডেমো স্কোর</small></div><div><b>+${row.xp.toLocaleString("bn-BD")}</b><small>ডেমো XP</small></div><div><b>${(state.bestScores[game.id]||0).toLocaleString("bn-BD")}</b><small>সেরা স্কোর</small></div></div><div class="da-result-actions"><button class="da-primary" data-action="start-game" data-game="${game.id}">আবার খেলো ↻</button><button class="da-secondary" data-page="home">হোমে ফিরে যাও</button></div><small class="da-result-disclaimer">ফ্রি ডেমো, আসল টাকার খেলা নয়। XP-এর কোনো আর্থিক মূল্য নেই।</small></section>
  ${footerNotice()}
 </main>`;
}
function render(){
 const headerHtml=header(),navHtml=bottomNav();
 if(state.page==="home")app.innerHTML=headerHtml+homePage()+navHtml;
 else if(state.page==="scores")app.innerHTML=headerHtml+scoresPage()+navHtml;
 else if(state.page==="rules")app.innerHTML=headerHtml+rulesPage()+navHtml;
 else if(state.page==="settings")app.innerHTML=headerHtml+settingsPage()+navHtml;
 else if(state.page.startsWith("game/")){
  const id=state.page.slice(5),game=getGame(id);
  if(!game){state.page="home";render();return;}
  const content=state.phase==="intro"?gameIntro(game):state.phase==="playing"?gamePlay(game):gameResult(game);
  app.innerHTML=headerHtml+content+navHtml;
  if(state.phase==="playing")requestAnimationFrame(mountCanvas);
 }else{state.page="home";render();return;}
 syncCarousel();
}
function openGame(id){
 if(!getGame(id))return;
 if(activeSession){activeSession.destroy();activeSession=null;}
 state.gameId=id;state.page="game/"+id;state.phase="intro";lastResult=null;render();
}
function startGame(id){
 const game=getGame(id);if(!game)return;
 if(activeSession){activeSession.destroy();activeSession=null;}
 state.gameId=id;state.page="game/"+id;state.phase="playing";lastResult=null;render();
}
function mountCanvas(){
 if(state.phase!=="playing"||!state.page.startsWith("game/")||activeSession)return;
 const canvas=document.querySelector("#da-game-canvas");if(!canvas)return;
 try{
  activeSession=startGameSession(canvas,state.gameId,{
   sound:state.sound,
   onFinish:(result)=>{
    activeSession=null;
    const earned=result.interrupted?0:Math.min(MAX_XP_PER_ROUND,Math.floor(result.score/100)*XP_PER_100_SCORE);
    state.xp+=earned;
    const old=state.bestScores[state.gameId]||0;
    if(result.score>old)state.bestScores[state.gameId]=result.score;
    lastResult={...result,xp:earned};
    state.history.unshift({gameId:state.gameId,score:result.score,xp:earned,summary:result.summary,date:Date.now(),interrupted:result.interrupted});
    state.history=state.history.slice(0,60);
    saveProgress();
    if(state.page==="game/"+state.gameId){state.phase="result";render();}
   }
  });
 }catch(error){toast("গেম চালু করা যায়নি: "+error.message);state.phase="intro";render();}
}
function returnHome(finishRound=true){
 if(activeSession){
  if(finishRound)activeSession.finish();else activeSession.destroy();
  activeSession=null;
 }
 state.page="home";state.phase="intro";state.gameId=null;render();
}
function changePage(page){
 if(!page)return;
 if(activeSession&&!page.startsWith("game/")){activeSession.finish();activeSession=null;}
 state.page=page;state.phase="intro";state.gameId=null;render();
}
function toggleSound(){
 state.sound=!state.sound;saveProgress();activeSession?.setSound(state.sound);
 const button=document.querySelector("#sound-toggle");
 if(button){button.textContent=state.sound?"🔊":"🔇";button.setAttribute("aria-label",state.sound?"সাউন্ড বন্ধ":"সাউন্ড চালু");}
 document.querySelectorAll(".da-switch").forEach((el)=>{el.classList.toggle("on",state.sound);el.setAttribute("aria-pressed",String(state.sound));const label=el.querySelector("b");if(label)label.textContent=state.sound?"চালু":"বন্ধ";});
}
function handleClick(event){
 const pageButton=event.target.closest("[data-page]");
 if(pageButton){changePage(pageButton.dataset.page);return;}
 const gameButton=event.target.closest("[data-game-open]");
 if(gameButton){openGame(gameButton.dataset.game);return;}
 const gameAction=event.target.closest("[data-game-action]");
 if(gameAction){activeSession?.action(gameAction.dataset.gameAction);return;}
 const button=event.target.closest("[data-action]");
 if(!button)return;
 const action=button.dataset.action;
 if(action==="sound")toggleSound();
 if(action==="slide-next"){state.bannerIndex=(state.bannerIndex+1)%SLIDES.length;const slot=document.querySelector("#da-hero-slot");if(slot)slot.innerHTML=slideMarkup();}
 if(action==="slide-prev"){state.bannerIndex=(state.bannerIndex-1+SLIDES.length)%SLIDES.length;const slot=document.querySelector("#da-hero-slot");if(slot)slot.innerHTML=slideMarkup();}
 if(action==="pause"){
  if(!activeSession)return;activeSession.pause();
  document.querySelector("#da-pause-overlay")?.classList.remove("hidden");
  const pause=document.querySelector("#da-pause-button");if(pause){pause.dataset.action="resume";pause.textContent="▶ আবার চালাও";}
 }
 if(action==="resume"){
  activeSession?.resume();document.querySelector("#da-pause-overlay")?.classList.add("hidden");
  const pause=document.querySelector("#da-pause-button");if(pause){pause.dataset.action="pause";pause.textContent="Ⅱ বিরতি";}
 }
 if(action==="finish-home")returnHome(true);
 if(action==="reset-progress"){
  if(!window.confirm("তোমার ডেমো XP, সেরা স্কোর ও ইতিহাস মুছে ফেলবে। এগোবে?"))return;
  state.xp=INITIAL_XP;state.bestScores={};state.history=[];saveProgress();render();toast("ডেমো প্রগ্রেস রিসেট হয়েছে।");
 }
}
function handleSlide(event){
 const button=event.target.closest("[data-slide]");if(!button)return;
 const index=Number(button.dataset.slide);
 if(Number.isInteger(index)&&index>=0&&index<SLIDES.length){state.bannerIndex=index;const slot=document.querySelector("#da-hero-slot");if(slot)slot.innerHTML=slideMarkup();}
}
app.addEventListener("click",handleClick);
app.addEventListener("click",handleSlide);
window.addEventListener("hashchange",()=>{
 const id=location.hash.replace(/^#/,"");
 if(id==="home"||id==="scores"||id==="rules"||id==="settings")changePage(id);
 else if(id.startsWith("game/"))openGame(id.slice(5));
});
window.addEventListener("pagehide",()=>{
 if(carouselTimer)clearInterval(carouselTimer);
 activeSession?.destroy();
});
render();
