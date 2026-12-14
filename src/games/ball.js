import { randomFloat } from "./random.js";
import { background, panel, rounded, text, rand, clamp, drawMetalBall, drawWood } from "./draw.js";
export function createGame(){
 let balls=[],aimX=480,score=0,throws=0,settled=0,elapsed=0;
 const pegs=[];for(let row=0;row<8;row++)for(let col=0;col<=row;col++)pegs.push({x:480+(col-row/2)*76,y:123+row*43});
 const bins=[10,20,30,50,80,50,30,20,10];
 return {
  update(dt){
   elapsed+=dt;
   balls.forEach(b=>{
    if(b.done)return;
    b.vy+=590*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const p of pegs){
     const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);
     if(d<15){const nx=dx/(d||1),ny=dy/(d||1);b.x=p.x+nx*15;b.y=p.y+ny*15;const dot=b.vx*nx+b.vy*ny;b.vx=(b.vx-2*dot*nx)+(randomFloat()<.5?-48:48);b.vy=Math.abs(b.vy)*.76;}
    }
    if(b.x<145||b.x>815)b.vx*=-.72;
    if(b.y>469){b.done=true;const idx=clamp(Math.floor((b.x-160)/72),0,8);score+=bins[idx];settled++;}
   });
  },
  pointer(x,y){if(y<430)aimX=clamp(x,160,800);},move(x,y){if(y<430)aimX=clamp(x,160,800);},
  action(a){if(a==="drop"&&throws<5&&settled===throws){throws++;balls.push({x:aimX,y:76,vx:rand(-14,14),vy:25,done:false});}},
  key(k){if(k==="ArrowLeft")aimX=clamp(aimX-22,160,800);if(k==="ArrowRight")aimX=clamp(aimX+22,160,800);if(k===" "&&throws<5)this.action("drop");},
  draw(ctx){
   background(ctx,"বল ঝরনা","ফিজিক্স বোর্ড · পিনের বাউন্স ও বলের গতি লক্ষ্য করো","#d8dfe4");
   drawWood(ctx,120,96,720,420);rounded(ctx,140,111,680,388,10,"#132636","#b28a55",6);
   const board=ctx.createLinearGradient(0,120,0,500);board.addColorStop(0,"#243d50");board.addColorStop(1,"#0a1928");rounded(ctx,154,125,652,360,7,board,"rgba(224,231,226,.3)",2);
   text(ctx,"স্কোর "+score,170,142,14,"#d8e4e4");text(ctx,"বল "+throws+"/5",790,142,14,"#e7cf9a","right");
   pegs.forEach(p=>{drawMetalBall(ctx,p.x,p.y,7);});
   ctx.strokeStyle="rgba(224,231,226,.36)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(480,78);ctx.lineTo(480,105);ctx.stroke();
   ctx.fillStyle="#e1d3ad";ctx.beginPath();ctx.moveTo(aimX,94);ctx.lineTo(aimX-11,112);ctx.lineTo(aimX+11,112);ctx.closePath();ctx.fill();
   ctx.fillStyle="#bdcbd4";ctx.fillRect(155,463,650,7);
   bins.forEach((v,i)=>{const x=160+i*72;const shade=ctx.createLinearGradient(x,472,x+68,515);shade.addColorStop(0,"#768c98");shade.addColorStop(.5,"#304654");shade.addColorStop(1,"#122432");rounded(ctx,x+2,474,68,34,4,shade,"#9baeb7",1);text(ctx,String(v),x+35,491,13,"#f1dfb7","center",900);});
   balls.forEach(b=>{if(!b.done)drawMetalBall(ctx,b.x,b.y,11);});
   text(ctx,"প্রতিটি বলের বাউন্স সমান সম্ভাবনায় বামে বা ডানে হতে পারে",480,530,11,"#c2d0d7","center",500);
  },
  get score(){return score;},get complete(){return throws===5&&settled===5;},get status(){return settled+"/5 শেষ";},get summary(){return `পাঁচটি বলের বাউন্সে মোট ${score} ডেমো স্কোর পেয়েছ।`;},
 };
}
