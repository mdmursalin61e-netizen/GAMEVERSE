import { background, rounded, text, rand, clamp, drawFish, drawMetalBall } from "./draw.js";
export function createGame(){
 let elapsed=0,casts=0,score=0,aimX=480,bobber=null,lastCatch=false;
 const fish=Array.from({length:6},(_,i)=>({x:95+i*145,y:225+(i%3)*75,speed:(i%2?1:-1)*(42+i*13),size:19+(i%3)*5,color:["#9db9b2","#b58d56","#7b9da8","#a2a6b0","#9fba79","#c6a16c"][i],caught:false,phase:rand(0,6)}));
 const bubbles=Array.from({length:28},()=>({x:rand(40,920),y:rand(130,520),r:rand(2,6),speed:rand(8,25)}));
 return {
  update(dt){
   elapsed+=dt;fish.forEach(f=>{if(!f.caught){f.x+=f.speed*dt;f.phase+=dt*1.2;if(f.x<65||f.x>895)f.speed*=-1;}});
   bubbles.forEach(b=>{b.y-=b.speed*dt;if(b.y<105){b.y=540;b.x=rand(40,920);}});
   if(bobber){bobber.y+=235*dt;if(bobber.y>492){bobber=null;casts++;}}
  },
  pointer(x,y){aimX=clamp(x,80,880);},move(x,y){aimX=clamp(x,80,880);},
  action(a){
   if(a==="cast"&&casts<5&&!bobber){
    const candidates=fish.filter(f=>!f.caught).sort((a,b)=>Math.abs(a.x-aimX)-Math.abs(b.x-aimX));
    const target=candidates[0];lastCatch=Boolean(target&&Math.abs(target.x-aimX)<64);
    if(lastCatch){target.caught=true;score+=Math.max(40,160-Math.round(Math.abs(target.x-aimX)*1.2));}
    bobber={x:aimX,y:118};
   }
  },
  key(k){if(k==="ArrowLeft")aimX=clamp(aimX-25,80,880);if(k==="ArrowRight")aimX=clamp(aimX+25,80,880);if(k===" "&&casts<5)this.action("cast");},
  draw(ctx){
   background(ctx,"মাছ শিকার","গভীর সমুদ্র · মাছের গতিপথ বুঝে সঠিক স্থানে ছিপ ফেলো","#b7f4f4");
   const water=ctx.createLinearGradient(0,95,0,540);water.addColorStop(0,"#0b7184");water.addColorStop(.24,"#04516b");water.addColorStop(.62,"#033b52");water.addColorStop(1,"#022b3a");ctx.fillStyle=water;ctx.fillRect(0,95,960,445);
   const light=ctx.createLinearGradient(0,95,200,490);light.addColorStop(0,"rgba(235,249,240,.25)");light.addColorStop(1,"rgba(235,249,240,0)");ctx.fillStyle=light;ctx.fillRect(0,95,430,445);
   ctx.strokeStyle="rgba(197,227,228,.13)";ctx.lineWidth=2;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(0,145+i*45);ctx.bezierCurveTo(240,125+i*45,600,170+i*45,960,136+i*45);ctx.stroke();}
   for(let i=0;i<13;i++){const x=40+i*75;ctx.strokeStyle=i%2?"rgba(44,130,112,.45)":"rgba(102,161,139,.35)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,540);ctx.quadraticCurveTo(x-18,450,x+Math.sin(elapsed+i)*22,410-i%4*19);ctx.stroke();}
   fish.forEach(f=>{if(!f.caught)drawFish(ctx,f.x,f.y+Math.sin(f.phase)*5,f.size,f.color,f.speed>=0?1:-1,f.phase);});
   bubbles.forEach(b=>{ctx.strokeStyle="rgba(204,237,237,.46)";ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.stroke();ctx.fillStyle="rgba(229,247,242,.12)";ctx.fill();});
   // সোনালি ফিশিং রড ও রিল; লক্ষ্য বদলালে রডটিও সঙ্গে সরে যায়।
   ctx.save();
   const rod=ctx.createLinearGradient(aimX-18,84,aimX+18,132);rod.addColorStop(0,"#fff3b0");rod.addColorStop(.5,"#ffc940");rod.addColorStop(1,"#8b5a16");
   ctx.strokeStyle=rod;ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(aimX-22,96);ctx.quadraticCurveTo(aimX+8,90,aimX,128);ctx.stroke();
   ctx.strokeStyle="#d8c7a1";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(aimX,126);ctx.lineTo(aimX,146);ctx.stroke();
   const reel=ctx.createRadialGradient(aimX-7,120,2,aimX,128,15);reel.addColorStop(0,"#fff3b0");reel.addColorStop(.55,"#ffc940");reel.addColorStop(1,"#7c4a12");
   ctx.fillStyle=reel;ctx.beginPath();ctx.arc(aimX,128,11,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fff3b0";ctx.lineWidth=2;ctx.stroke();
   ctx.restore();
   if(bobber){ctx.strokeStyle="#d9c6a1";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bobber.x,119);ctx.lineTo(bobber.x,bobber.y);ctx.stroke();const bg=ctx.createRadialGradient(bobber.x-3,bobber.y-4,2,bobber.x,bobber.y,10);bg.addColorStop(0,"#fff");bg.addColorStop(1,"#c65d4a");ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(bobber.x,bobber.y,7,10,0,0,Math.PI*2);ctx.fill();}
   rounded(ctx,25,20,185,39,9,"rgba(5,20,34,.74)","rgba(205,228,226,.2)",1);text(ctx,"স্কোর "+score,42,40,14,"#e6d5aa");text(ctx,"কাস্ট "+casts+"/5",920,40,14,"#e6d5aa","right");
   text(ctx,lastCatch?"মাছ ধরা পড়েছে":"মাছের চলার পথ দেখে লক্ষ্য করো",480,516,12,lastCatch?"#a8e0bd":"#d3e6e7","center",600);
  },
  get score(){return score;},get complete(){return casts>=5&&!bobber;},get status(){return casts+"/5 কাস্ট";},get summary(){return `পাঁচটি কাস্টে ${score} ডেমো স্কোর পেয়েছ।`;},
 };
}
