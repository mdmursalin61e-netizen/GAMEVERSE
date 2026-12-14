import { background, panel, rounded, text, randInt } from "./draw.js";
const COLORS=["#9a2f32","#d77d31","#d4aa46","#527d67","#2f7182","#4a5c8a","#71558b","#9a526a"];
export function createGame(){
 let angle=0,speed=0,round=0,score=0,spinning=false,elapsed=0,ready=false,targetIndex=3,roundTime=0;
 const N=20;
 const chooseTarget=()=>{targetIndex=randInt(0,N-1);};
 return {
  update(dt){
   elapsed+=dt;if(spinning){roundTime+=dt;angle+=speed*dt;speed=Math.max(0,speed-dt*2.0);if(roundTime>=4.2||speed<=0){this.action("stop");}}
  },
  pointer(){},
  action(a){
   if(a==="spin"&&!spinning&&round<5){chooseTarget();speed=13.5;spinning=true;ready=false;roundTime=0;}
   if(a==="stop"&&spinning){spinning=false;speed=0;round++;const sector=((Math.floor((((-angle%(Math.PI*2))+(Math.PI*2))%(Math.PI*2))/(Math.PI*2/N)))%N);const pointerIndex=sector;const distance=Math.min((pointerIndex-targetIndex+N)%N,(targetIndex-pointerIndex+N)%N);ready=distance===0;score+=Math.max(0,120-distance*24); }
  },
  key(k){if(k===" "&&spinning)this.action("stop");},
  draw(ctx){
   background(ctx,"ভাগ্য চাকা","রঙের টাইমিং · লক্ষ্য খণ্ডের কাছে চাকাকে থামাও","#e8d8b2");panel(ctx,130,95,700,415);
   const tx=480,ty=315,R=155;const targetColor=COLORS[targetIndex%COLORS.length];
   text(ctx,"লক্ষ্য খণ্ড",480,126,13,"#d4dce0","center",500);rounded(ctx,448,144,64,20,5,targetColor,"rgba(255,255,255,.6)",1);
   ctx.save();ctx.translate(tx,ty);
   const rim=ctx.createRadialGradient(0,0,R-4,0,0,R+24);rim.addColorStop(0,"#182935");rim.addColorStop(.78,"#9ba7a8");rim.addColorStop(.9,"#293942");rim.addColorStop(1,"#d4c39b");ctx.fillStyle=rim;ctx.beginPath();ctx.arc(0,0,R+19,0,Math.PI*2);ctx.fill();
   ctx.rotate(angle);
   for(let i=0;i<N;i++){const a=i*Math.PI*2/N-Math.PI/2,b=(i+1)*Math.PI*2/N-Math.PI/2;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,a,b);ctx.closePath();const g=ctx.createLinearGradient(Math.cos(a)*R,Math.sin(a)*R,Math.cos(b)*R,Math.sin(b)*R);g.addColorStop(0,COLORS[i%COLORS.length]);g.addColorStop(.55,"#1a2831");g.addColorStop(1,COLORS[(i+1)%COLORS.length]);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="rgba(237,226,196,.76)";ctx.lineWidth=2;ctx.stroke();}
   ctx.restore();
   ctx.fillStyle="#e6d4a8";ctx.beginPath();ctx.moveTo(480,137);ctx.lineTo(466,164);ctx.lineTo(494,164);ctx.closePath();ctx.fill();
   const hub=ctx.createRadialGradient(470,304,4,480,315,36);hub.addColorStop(0,"#f4e6c6");hub.addColorStop(.35,"#798991");hub.addColorStop(1,"#132530");ctx.fillStyle=hub;ctx.beginPath();ctx.arc(480,315,34,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#d1b77b";ctx.lineWidth=4;ctx.stroke();
   text(ctx,"রাউন্ড "+round+"/5+"+(spinning?" · ঘুরছে":" · প্রস্তুত"),480,488,15,"#e1d4b7","center");
   if(round>0&&!spinning)text(ctx,ready?"লক্ষ্য খণ্ডে সঠিক থামানো!":"ভালো চেষ্টা—আবার টাইমিং করো",480,515,12,ready?"#9fe0b7":"#d5c5a8","center",600);
  },
  get score(){return score;},get complete(){return round>=5&&!spinning;},get status(){return round+"/5 রাউন্ড";},get summary(){return `পাঁচ রাউন্ডের কালার টাইমিং চ্যালেঞ্জে ${score} স্কোর পেয়েছ।`;},
 };
}
