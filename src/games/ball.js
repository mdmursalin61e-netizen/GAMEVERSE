import { background, panel, rounded, text, rand, clamp } from "./draw.js";
export function createGame(){
 let balls=[],aimX=480,score=0,throws=0,settled=0,elapsed=0;
 const pegs=[];
 for(let row=0;row<8;row++)for(let col=0;col<=row;col++)pegs.push({x:480+(col-row/2)*76,y:95+row*47});
 const bins=[10,20,30,50,80,50,30,20,10];
 return {
  update(dt){elapsed+=dt;balls.forEach(b=>{if(b.done)return;b.vy+=540*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;for(const p of pegs){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);if(d<15){const nx=dx/(d||1),ny=dy/(d||1);b.x=p.x+nx*15;b.y=p.y+ny*15;const dot=b.vx*nx+b.vy*ny;b.vx=(b.vx-2*dot*nx)+(Math.random()<.5?-45:45);b.vy=Math.abs(b.vy)*.76;}}if(b.x<145||b.x>815)b.vx*=-.7;if(b.y>470){b.done=true;const idx=clamp(Math.floor((b.x-160)/72),0,8);score+=bins[idx];settled++;}});},
  pointer(x,y){if(y<390){aimX=clamp(x,160,800);}},
  move(x,y){if(y<390){aimX=clamp(x,160,800);}},
  action(a){if(a==="drop"&&throws<5){throws++;balls.push({x:aimX,y:70,vx:rand(-22,22),vy:20,done:false});}},
  key(k){if(k==="ArrowLeft")aimX=clamp(aimX-20,160,800);if(k==="ArrowRight")aimX=clamp(aimX+20,160,800);if(k===" " )this.action("drop");},
  draw(ctx){
   background(ctx,"বল ঝরনা","ফিজিক্স বল চ্যালেঞ্জ · লক্ষ্য বাক্সে বল পৌঁছাও","#7DD3FC");panel(ctx,105,85,750,425);
   text(ctx,`স্কোর ${score}`,135,112,17,"#22C55E");text(ctx,`বল ${throws}/5`,825,112,17,"#FFC940","right");
   ctx.strokeStyle="rgba(255,255,255,.25)";ctx.lineWidth=3;pegs.forEach(p=>{ctx.fillStyle="#F5D98B";ctx.beginPath();ctx.arc(p.x,p.y,7,0,Math.PI*2);ctx.fill();});
   ctx.strokeStyle="#A78BFA";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(160,470);ctx.lineTo(160,515);ctx.lineTo(810,515);ctx.lineTo(810,470);ctx.stroke();
   bins.forEach((v,i)=>{const x=160+i*72;rounded(ctx,x+2,474,68,39,8,"#39246F","rgba(255,201,64,.25)",1);text(ctx,String(v),x+36,493,14,"#FFC940","center",900);});
   ctx.fillStyle="#FFC940";ctx.beginPath();ctx.moveTo(aimX,42);ctx.lineTo(aimX-12,62);ctx.lineTo(aimX+12,62);ctx.fill();
   balls.forEach(b=>{ctx.fillStyle="#38BDF8";ctx.shadowColor="#38BDF8";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(b.x,b.y,11,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
   text(ctx,"ড্রপের আগে লক্ষ্য অবস্থান বেছে নাও",480,535,12,"#CFC4EA","center",500);
  },
  get score(){return score;},get complete(){return throws>=5&&settled>=5;},get summary(){return `পাঁচটি বলের মোট স্কোর ${score}।`;},
 };
}