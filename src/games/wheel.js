import { background, panel, rounded, text } from "./draw.js";
const COLORS=["#EF4444","#F97316","#FFC940","#22C55E","#38BDF8","#6366F1","#A78BFA","#EC4899"];
export function createGame(){
 let angle=0,speed=0,spins=0,score=0,spinning=false,elapsed=0,ready=false;
 return {
  update(dt){elapsed+=dt;if(spinning){angle+=speed*dt;speed=Math.max(0,speed-dt*1.25);if(speed<=0){spinning=false;spins++;const sector=Math.floor((((-angle%(Math.PI*2))+(Math.PI*2))%(Math.PI*2))/(Math.PI*2/8));const landed=COLORS[sector];const target=COLORS[(spins*3+2)%8];ready=landed===target;if(ready)score+=100;}}},
  pointer(x,y){},
  action(a){if(a==="spin"&&!spinning&&spins<5){speed=12+Math.random()*4;spinning=true;ready=false;}if(a==="stop"&&spinning){spinning=false;speed=0;spins++;const sector=Math.floor((((-angle%(Math.PI*2))+(Math.PI*2))%(Math.PI*2))/(Math.PI*2/8));const landed=COLORS[sector],target=COLORS[(spins*3+2)%8];ready=landed===target;if(ready)score+=100;}if(a==="reset"){angle=0;speed=0;spins=0;score=0;spinning=false;}},
  key(){},
  draw(ctx){
   background(ctx,"কালার টাইমিং চাকা","কালার টাইমিং · লক্ষ্য রঙের কাছে চাকা থামাও, কোনো পুরস্কার নেই","#F9A8D4");panel(ctx,130,90,700,420);
   const target=COLORS[(spins*3+2)%8];text(ctx,"লক্ষ্য রঙ",480,125,15,"#CFC4EA","center",500);rounded(ctx,445,143,70,22,8,target);
   ctx.save();ctx.translate(480,315);ctx.rotate(angle);for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,145,i*Math.PI/4,(i+1)*Math.PI/4);ctx.closePath();ctx.fillStyle=COLORS[i];ctx.fill();ctx.strokeStyle="#2A1A5E";ctx.lineWidth=3;ctx.stroke();}ctx.restore();
   ctx.fillStyle="#FFFFFF";ctx.beginPath();ctx.moveTo(480,145);ctx.lineTo(465,175);ctx.lineTo(495,175);ctx.fill();
   ctx.fillStyle="#2A1A5E";ctx.beginPath();ctx.arc(480,315,33,0,Math.PI*2);ctx.fill();text(ctx,"✦",480,315,28,"#FFC940","center",900);
   text(ctx,`রাউন্ড ${spins}/5 · স্কোর ${score}`,480,485,16,"#FFFFFF","center");
   if(!spinning&&spins>0)text(ctx,ready?"চমৎকার টাইমিং!":"আরও একবার চেষ্টা করো",480,515,13,ready?"#22C55E":"#FCA5A5","center",700);
  },
  get score(){return score;},get complete(){return spins>=5&&!spinning;},get summary(){return `পাঁচ রাউন্ডে ${score/100}টি নির্ভুল কালার স্টপ করেছ।`;},
 };
}
