import { createGame } from "./index.js";
const LOGICAL_WIDTH=960,LOGICAL_HEIGHT=540;
function playTone(enabled,frequency=520,duration=.08,type="sine"){
 if(!enabled)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  const ctx=new Audio();const oscillator=ctx.createOscillator(),gain=ctx.createGain();
  oscillator.type=type;oscillator.frequency.value=frequency;gain.gain.setValueAtTime(.045,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);
  oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start();oscillator.stop(ctx.currentTime+duration);
  oscillator.onended=()=>ctx.close().catch(()=>{});
 }catch{}
}
export function startGameSession(canvas,id,{onFinish,sound=true}={}){
 const ctx=canvas.getContext("2d");
 if(!ctx)throw new Error("Canvas is not supported in this browser.");
 const game=createGame(id);
 let running=true,paused=false,ended=false,last=0,raf=0,soundOn=sound,scoreBefore=game.score||0;
 let width=LOGICAL_WIDTH,height=LOGICAL_HEIGHT;
 const resize=()=>{
  const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.width*(LOGICAL_HEIGHT/LOGICAL_WIDTH)*ratio);
  ctx.setTransform(canvas.width/LOGICAL_WIDTH,0,0,canvas.height/LOGICAL_HEIGHT,0,0);
 };
 resize();
 const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;
 observer?.observe(canvas);
 const finish=(interrupted=false)=>{
  if(ended)return;
  ended=true;running=false;paused=false;cancelAnimationFrame(raf);observer?.disconnect();canvas.removeEventListener("pointerdown",onPointer);canvas.removeEventListener("pointermove",onMove);window.removeEventListener("keydown",onKey);
  playTone(soundOn,interrupted?280:760,.12);
  onFinish?.({score:Math.max(0,Math.round(game.score||0)),summary:game.summary||"রাউন্ড সম্পন্ন হয়েছে।",interrupted});
 };
 const frame=(time)=>{
  if(!running||paused||ended)return;
  const dt=last?Math.min(.04,(time-last)/1000):.016;last=time;
  game.update?.(dt);
  game.draw?.(ctx,width,height);
  const current=game.score||0;
  if(current>=scoreBefore+25){playTone(soundOn,640,.045);scoreBefore=current;}
  if(game.complete){finish(false);return;}
  raf=requestAnimationFrame(frame);
 };
 const onPointer=(event)=>{
  if(!running||paused||ended)return;
  event.preventDefault();
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*LOGICAL_WIDTH/rect.width;
  const y=(event.clientY-rect.top)*LOGICAL_HEIGHT/rect.height;
  game.pointer?.(x,y,event);
 };
 const onMove=(event)=>{if(!running||paused||ended)return;const rect=canvas.getBoundingClientRect();game.move?.((event.clientX-rect.left)*LOGICAL_WIDTH/rect.width,(event.clientY-rect.top)*LOGICAL_HEIGHT/rect.height,event);};
 const onKey=(event)=>{
  if(!running||paused||ended)return;
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(event.key))event.preventDefault();
  game.key?.(event.key);
 };
 canvas.addEventListener("pointerdown",onPointer,{passive:false});
 canvas.addEventListener("pointermove",onMove,{passive:true});
 window.addEventListener("keydown",onKey);
 raf=requestAnimationFrame(frame);
 return {
  pause(){if(!running||ended||paused)return;paused=true;cancelAnimationFrame(raf);game.draw?.(ctx,width,height);},
  resume(){if(!running||ended||!paused)return;paused=false;last=0;raf=requestAnimationFrame(frame);},
  action(name){if(!running||paused||ended)return;game.action?.(name);},
  setSound(value){soundOn=!!value;},
  finish(){finish(true);},
  destroy(){if(ended)return;ended=true;running=false;cancelAnimationFrame(raf);observer?.disconnect();canvas.removeEventListener("pointerdown",onPointer);canvas.removeEventListener("pointermove",onMove);window.removeEventListener("keydown",onKey);},
  get paused(){return paused;},
  get ended(){return ended;},
 };
}
