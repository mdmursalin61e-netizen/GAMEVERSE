import { randomFloat } from "./random.js";
import { background, rounded, text, drawProgress, clamp, rand, drawMetalBall } from "./draw.js";
export function createGame(){
 let y=270,targetY=270,elapsed=0,spawn=0,score=0,lives=3,distance=0;
 const rings=[],clouds=Array.from({length:8},(_,i)=>({x:i*150+50,y:100+(i%4)*93,s:28+(i%3)*12}));
 const storms=[];
 return {
  update(dt){
   elapsed+=dt;distance+=dt*165;y+=(targetY-y)*Math.min(1,dt*3.2);spawn+=dt;
   if(spawn>1.1){spawn=0;rings.push({x:1030,y:90+randomFloat()*360,hit:false});if(randomFloat()<.28)storms.push({x:1060,y:95+randomFloat()*360,r:30+randomFloat()*23,hit:false});}
   rings.forEach(r=>{r.x-=270*dt;if(!r.hit&&Math.abs(r.x-240)<25){r.hit=true;if(Math.abs(r.y-y)<54)score+=100;}});
   storms.forEach(s=>{s.x-=270*dt;if(!s.hit&&Math.abs(s.x-240)<30){s.hit=true;if(Math.abs(s.y-y)<48)lives--;}});
   while(rings.length&&rings[0].x< -60)rings.shift();while(storms.length&&storms[0].x< -70)storms.shift();
  },
  pointer(x,y){targetY=clamp(y,135,460);},move(x,y){targetY=clamp(y,135,460);},
  action(a){if(a==="up")targetY=clamp(targetY-42,135,460);if(a==="down")targetY=clamp(targetY+42,135,460);},
  key(k){if(k==="ArrowUp")this.action("up");if(k==="ArrowDown")this.action("down");},
  draw(ctx){
   background(ctx,"আকাশ যাত্রা","ফ্লাইট সিমুলেশন · উচ্চতা সামলে চেকপয়েন্ট পার হও","#c5e7f5");
   const sky=ctx.createLinearGradient(0,92,0,540);sky.addColorStop(0,"#6e9cae");sky.addColorStop(.34,"#355e79");sky.addColorStop(1,"#10283c");ctx.fillStyle=sky;ctx.fillRect(0,94,960,446);
   const horizon=ctx.createLinearGradient(0,300,0,540);horizon.addColorStop(0,"rgba(211,224,221,.1)");horizon.addColorStop(1,"rgba(14,29,38,.7)");ctx.fillStyle=horizon;ctx.fillRect(0,300,960,240);
   clouds.forEach(c=>{c.x-=.45;if(c.x< -100)c.x=1050;const grad=ctx.createRadialGradient(c.x,c.y,2,c.x,c.y,c.s);grad.addColorStop(0,"rgba(248,251,249,.76)");grad.addColorStop(1,"rgba(205,224,229,.02)");ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(c.x,c.y,c.s*1.6,c.s*.55,-.06,0,Math.PI*2);ctx.fill();});
   storms.forEach(s=>{const g=ctx.createRadialGradient(s.x,s.y,4,s.x,s.y,s.r);g.addColorStop(0,"rgba(16,29,48,.92)");g.addColorStop(1,"rgba(50,67,86,.16)");ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(s.x,s.y,s.r*1.35,s.r*.75,0,0,Math.PI*2);ctx.fill();});
   rings.forEach(r=>{ctx.save();ctx.translate(r.x,r.y);ctx.rotate(-.15);ctx.shadowColor="#e6d6a4";ctx.shadowBlur=14;ctx.strokeStyle="#e9d7a7";ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(0,0,18,39,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-3,0,12,34,0,0,Math.PI*2);ctx.stroke();ctx.restore();});
   drawAircraft(ctx,240,y);
   rounded(ctx,675,112,245,80,12,"rgba(6,19,31,.56)","rgba(207,224,227,.4)",1);text(ctx,"ALTITUDE",692,132,10,"#b9d4e0");text(ctx,Math.round(5200+(470-y)*12)+" FT",692,159,19,"#fff");
   text(ctx,"SPD 245 KT",904,132,12,"#f0e8d3","right");text(ctx,"DIST "+(distance/1000).toFixed(1)+" NM",904,165,11,"#d1e1e6","right");
   rounded(ctx,30,492,900,16,8,"rgba(0,0,0,.35)");drawProgress(ctx,30,492,900,elapsed/45,"#76c4dd");
   text(ctx,"CHECKPOINT "+Math.floor(score/100),40,464,12,"#e7f1f2");text(ctx,"অবশিষ্ট সুযোগ "+lives,920,464,12,"#f4d9a2","right");
  },
  get score(){return score;},get complete(){return elapsed>=45||lives<=0;},get status(){return lives+" সুযোগ";},get summary(){return `ফ্লাইটে ${Math.floor(score/100)}টি চেকপয়েন্ট পেরিয়েছ এবং ${(distance/1000).toFixed(1)} নটিক্যাল মাইল অতিক্রম করেছ।`;},
 };
}
function drawAircraft(ctx,x,y){
 ctx.save();ctx.translate(x,y);ctx.shadowColor="rgba(0,0,0,.46)";ctx.shadowBlur=16;ctx.shadowOffsetY=10;
 const fus=ctx.createLinearGradient(0,-25,0,25);fus.addColorStop(0,"#f8fbfc");fus.addColorStop(.24,"#a7bac3");fus.addColorStop(.5,"#f4f7f4");fus.addColorStop(.8,"#688391");fus.addColorStop(1,"#344d5a");
 ctx.fillStyle=fus;ctx.beginPath();ctx.moveTo(98,0);ctx.quadraticCurveTo(40,-17,-50,-13);ctx.lineTo(-87,-8);ctx.lineTo(-98,0);ctx.lineTo(-87,8);ctx.lineTo(-50,13);ctx.quadraticCurveTo(40,17,98,0);ctx.fill();
 const wing=ctx.createLinearGradient(0,-100,0,100);wing.addColorStop(0,"#dce6e9");wing.addColorStop(.45,"#8fa5ae");wing.addColorStop(1,"#425f6c");ctx.fillStyle=wing;
 ctx.beginPath();ctx.moveTo(-2,-7);ctx.lineTo(-58,-94);ctx.lineTo(-30,-100);ctx.lineTo(45,-8);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(-2,7);ctx.lineTo(-58,94);ctx.lineTo(-30,100);ctx.lineTo(45,8);ctx.closePath();ctx.fill();
 ctx.fillStyle="#c1d0d4";ctx.beginPath();ctx.moveTo(-62,-8);ctx.lineTo(-94,-47);ctx.lineTo(-75,-49);ctx.lineTo(-35,-9);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-62,8);ctx.lineTo(-94,47);ctx.lineTo(-75,49);ctx.lineTo(-35,9);ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.fillStyle="#173a51";for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(18+i*10,-3,3,2,0,0,Math.PI*2);ctx.fill();}
 ctx.strokeStyle="rgba(255,255,255,.72)";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-65,-5);ctx.lineTo(65,-2);ctx.stroke();
 const engine=ctx.createRadialGradient(-18,0,2,-18,0,12);engine.addColorStop(0,"#152632");engine.addColorStop(.6,"#526c79");engine.addColorStop(1,"#d7e0e2");ctx.fillStyle=engine;ctx.beginPath();ctx.ellipse(-20,0,13,6,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
