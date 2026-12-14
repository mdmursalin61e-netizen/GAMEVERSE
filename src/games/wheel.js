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
   background(ctx,"ভাগ্য চাকা","সার্কাস মঞ্চ · লক্ষ্য রঙের খণ্ডে চাকাকে নিখুঁত সময়ে থামাও","#fff0b0");
   const stage=ctx.createRadialGradient(480,300,80,480,300,490);stage.addColorStop(0,"#3b0764");stage.addColorStop(.55,"#24104e");stage.addColorStop(1,"#100522");rounded(ctx,118,92,724,426,22,stage,"#ffc940",5);
   const tx=480,ty=315,R=155;const targetColor=COLORS[targetIndex%COLORS.length];
   text(ctx,"লক্ষ্য খণ্ড",480,126,13,"#d4dce0","center",500);rounded(ctx,448,144,64,20,5,targetColor,"rgba(255,255,255,.6)",1);
   ctx.save();ctx.translate(tx,ty);
   const rim=ctx.createLinearGradient(-R,-R,R,R);rim.addColorStop(0,"#fff3b0");rim.addColorStop(.28,"#ffc940");rim.addColorStop(.55,"#8b5e16");rim.addColorStop(.78,"#ffe78d");rim.addColorStop(1,"#9a5b13");
   ctx.fillStyle=rim;ctx.beginPath();ctx.arc(0,0,R+22,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle="#fff3b0";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R+13,0,Math.PI*2);ctx.stroke();
   ctx.rotate(angle);
   for(let i=0;i<N;i++){const a=i*Math.PI*2/N-Math.PI/2,b=(i+1)*Math.PI*2/N-Math.PI/2;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,a,b);ctx.closePath();const g=ctx.createLinearGradient(Math.cos(a)*R,Math.sin(a)*R,Math.cos(b)*R,Math.sin(b)*R);g.addColorStop(0,COLORS[i%COLORS.length]);g.addColorStop(.55,"#1a2831");g.addColorStop(1,COLORS[(i+1)%COLORS.length]);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="rgba(237,226,196,.76)";ctx.lineWidth=2;ctx.stroke();}
   ctx.restore();
   for(let i=0;i<20;i++){
    const a=(i/20)*Math.PI*2;const bx=tx+Math.cos(a)*(R+29),by=ty+Math.sin(a)*(R+29);
    ctx.fillStyle=i%2?"#fff3b0":"#ffc940";ctx.shadowColor="#ffc940";ctx.shadowBlur=7;
    ctx.beginPath();ctx.arc(bx,by,3.7,0,Math.PI*2);ctx.fill();
   }
   ctx.shadowBlur=0;
   const pointer=ctx.createLinearGradient(466,137,494,164);pointer.addColorStop(0,"#fff3b0");pointer.addColorStop(.5,"#ffc940");pointer.addColorStop(1,"#8b5a16");
   ctx.fillStyle=pointer;ctx.beginPath();ctx.moveTo(480,137);ctx.lineTo(466,164);ctx.lineTo(494,164);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff3b0";ctx.lineWidth=2;ctx.stroke();
   const hub=ctx.createRadialGradient(470,304,4,480,315,36);hub.addColorStop(0,"#fff8de");hub.addColorStop(.35,"#ffc940");hub.addColorStop(.7,"#b7791f");hub.addColorStop(1,"#3b1d0b");ctx.fillStyle=hub;ctx.beginPath();ctx.arc(480,315,34,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#d1b77b";ctx.lineWidth=4;ctx.stroke();
   text(ctx,"রাউন্ড "+round+"/5+"+(spinning?" · ঘুরছে":" · প্রস্তুত"),480,488,15,"#e1d4b7","center");
   if(round>0&&!spinning)text(ctx,ready?"লক্ষ্য খণ্ডে সঠিক থামানো!":"ভালো চেষ্টা—আবার টাইমিং করো",480,515,12,ready?"#9fe0b7":"#d5c5a8","center",600);
  },
  get score(){return score;},get complete(){return round>=5&&!spinning;},get status(){return round+"/5 রাউন্ড";},get summary(){return `পাঁচ রাউন্ডের কালার টাইমিং চ্যালেঞ্জে ${score} স্কোর পেয়েছ।`;},
 };
}
