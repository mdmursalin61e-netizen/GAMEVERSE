import { background, panel, rounded, text, rand, clamp } from "./draw.js";
export function createGame(){
 let elapsed=0,casts=0,score=0,aimX=480,lastCatch=false,bobber=null;
 const fish=Array.from({length:5},(_,i)=>({x:140+i*165,y:230+(i%2)*105,speed:(i%2?1:-1)*(65+i*12),size:26+i%3*5,color:["#F97316","#38BDF8","#A78BFA","#22C55E","#FFC940"][i],caught:false}));
 return {
  update(dt){elapsed+=dt;fish.forEach(f=>{if(!f.caught){f.x+=f.speed*dt;if(f.x<85||f.x>875)f.speed*=-1;}});if(bobber){bobber.y+=260*dt;if(bobber.y>500){bobber=null;casts++;}}},
  pointer(x,y){aimX=clamp(x,80,880);},
  move(x,y){aimX=clamp(x,80,880);},
  action(a){if(a==="cast"&&casts<5&&!bobber){const target=fish.filter(f=>!f.caught).sort((a,b)=>Math.abs(a.x-aimX)-Math.abs(b.x-aimX))[0];if(target&&Math.abs(target.x-aimX)<100){target.caught=true;score+=Math.round(180-Math.abs(target.x-aimX));lastCatch=true;}else lastCatch=false;bobber={x:aimX,y:120};}},
  key(k){if(k==="ArrowLeft")aimX=clamp(aimX-25,80,880);if(k==="ArrowRight")aimX=clamp(aimX+25,80,880);if(k===" " )this.action("cast");},
  draw(ctx){
   background(ctx,"মাছ শিকার","ফিশিং কাস্ট চ্যালেঞ্জ · মাছের কাছে সঠিক সময়ে ছিপ ফেলো","#7DD3FC");
   const water=ctx.createLinearGradient(0,90,0,540);water.addColorStop(0,"#146A9A");water.addColorStop(1,"#082A56");ctx.fillStyle=water;ctx.fillRect(0,90,960,450);
   for(let i=0;i<5;i++){ctx.strokeStyle="rgba(125,211,252,.16)";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse((i*230+elapsed*20)%1100,155+i*78,80,12,0,0,Math.PI*2);ctx.stroke();}
   fish.forEach(f=>{if(f.caught)return;ctx.save();ctx.translate(f.x,f.y);ctx.fillStyle=f.color;ctx.beginPath();ctx.ellipse(0,0,f.size*1.5,f.size,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-f.size*1.4,0);ctx.lineTo(-f.size*2.2,-f.size);ctx.lineTo(-f.size*2.2,f.size);ctx.closePath();ctx.fill();ctx.fillStyle="#1D2448";ctx.beginPath();ctx.arc(f.size*.7,-5,4,0,Math.PI*2);ctx.fill();ctx.restore();});
   ctx.strokeStyle="#E8D3A3";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(aimX,90);ctx.lineTo(aimX,112);ctx.stroke();ctx.fillStyle="#FFC940";ctx.beginPath();ctx.arc(aimX,116,7,0,Math.PI*2);ctx.fill();
   if(bobber){ctx.strokeStyle="#E8D3A3";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bobber.x,110);ctx.lineTo(bobber.x,bobber.y);ctx.stroke();ctx.fillStyle="#FF657A";ctx.beginPath();ctx.arc(bobber.x,bobber.y,9,0,Math.PI*2);ctx.fill();}
   rounded(ctx,24,20,180,38,10,"rgba(16,8,40,.65)");text(ctx,`স্কোর ${score}`,40,39,16,"#FFC940");text(ctx,`কাস্ট ${casts}/5`,900,39,16,"#FFFFFF","right");
   text(ctx,lastCatch?"দারুণ কাস্ট!":"মাছের অবস্থান দেখে লক্ষ্য ঠিক করো",480,505,14,lastCatch?"#86EFAC":"#D6F0FF","center",600);
  },
  get score(){return score;},get complete(){return casts>=5&&!bobber;},get summary(){return `পাঁচটি কাস্টে ${score} ডেমো স্কোর পেয়েছ।`;},
 };
}
