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
   background(ctx,"বল ঝরনা","নিয়ন পিনবোর্ড · বলের গতিপথ ঠিক করে পাঁচটি স্কোর চ্যালেঞ্জ সম্পন্ন করো","#f0b4ff");
   const outer=ctx.createLinearGradient(120,90,840,520);outer.addColorStop(0,"#d946ef");outer.addColorStop(.45,"#7e22ce");outer.addColorStop(1,"#3b0764");
   drawWood(ctx,120,96,720,420);rounded(ctx,140,111,680,388,12,outer,"#ffc940",7);
   const board=ctx.createLinearGradient(0,120,0,500);board.addColorStop(0,"#581c87");board.addColorStop(.45,"#2e1065");board.addColorStop(1,"#12052e");rounded(ctx,154,125,652,360,7,board,"rgba(255,213,255,.5)",2);
   text(ctx,"স্কোর "+score,170,142,14,"#d8e4e4");text(ctx,"বল "+throws+"/5",790,142,14,"#e7cf9a","right");
   pegs.forEach((p)=>{
    ctx.save();ctx.shadowColor="#f472b6";ctx.shadowBlur=10;
    const peg=ctx.createRadialGradient(p.x-2,p.y-3,1,p.x,p.y,8);
    peg.addColorStop(0,"#fff3fb");peg.addColorStop(.45,"#f9a8d4");peg.addColorStop(1,"#be185d");
    ctx.fillStyle=peg;ctx.beginPath();ctx.arc(p.x,p.y,6.5,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#ffe4f4";ctx.lineWidth=1;ctx.stroke();ctx.restore();
   });
   ctx.strokeStyle="rgba(224,231,226,.36)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(480,78);ctx.lineTo(480,105);ctx.stroke();
   const aim=ctx.createLinearGradient(aimX-10,90,aimX+10,115);aim.addColorStop(0,"#fff3b0");aim.addColorStop(.55,"#ffc940");aim.addColorStop(1,"#b7791f");
   ctx.fillStyle=aim;ctx.beginPath();ctx.moveTo(aimX,92);ctx.lineTo(aimX-12,114);ctx.lineTo(aimX+12,114);ctx.closePath();ctx.fill();
   ctx.strokeStyle="rgba(255,243,176,.55)";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(aimX,114);ctx.lineTo(aimX,445);ctx.stroke();
   ctx.fillStyle="#bdcbd4";ctx.fillRect(155,463,650,7);
   bins.forEach((v,i)=>{
    const x=160+i*72;const edge=i===0||i===8,center=i===4;
    const shade=ctx.createLinearGradient(x,472,x+68,515);
    shade.addColorStop(0,center?"#fff3b0":edge?"#fb7185":"#d8b4fe");
    shade.addColorStop(.52,center?"#eab308":edge?"#be123c":"#7e22ce");
    shade.addColorStop(1,center?"#854d0e":edge?"#4c0519":"#2e1065");
    rounded(ctx,x+2,474,68,34,5,shade,"#ffe4fb",1.2);
    text(ctx,String(v)+" পয়েন্ট",x+35,491,10,center?"#281000":"#fff7ff","center",900);
   });
   balls.forEach(b=>{if(!b.done)drawMetalBall(ctx,b.x,b.y,11);});
   text(ctx,"পাঁচটি বল ছাড়ো · বাম/ডান লক্ষ্য বদলে পদার্থবিদ্যার বাউন্স পরীক্ষা করো",480,530,11,"#f3d5ff","center",600);
  },
  get score(){return score;},get complete(){return throws===5&&settled===5;},get status(){return settled+"/5 শেষ";},get summary(){return `পাঁচটি বলের বাউন্সে মোট ${score} ডেমো স্কোর পেয়েছ।`;},
 };
}
