import { randomFloat, randomInt, randomChoice, secureShuffle } from "./random.js";
export const W=960,H=540;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const rand=(min,max)=>min+randomFloat()*(max-min);
export const randInt=(min,max)=>randomInt(min,max);
export const pick=(items)=>randomChoice(items);
export function shuffle(items){return secureShuffle(items);}
export function rounded(ctx,x,y,w,h,r,fill,stroke=null,lineWidth=2){
 const q=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+q,y);ctx.arcTo(x+w,y,x+w,y+h,q);ctx.arcTo(x+w,y+h,x,y+h,q);ctx.arcTo(x,y+h,x,y,q);ctx.arcTo(x,y,x+w,y,q);ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
}
export function text(ctx,value,x,y,size=20,color="#fff",align="left",weight=700){
 ctx.fillStyle=color;ctx.font=`${weight} ${size}px "Noto Sans Bengali","DM Sans",sans-serif`;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(String(value),x,y);
}
export function background(ctx,title,subtitle,accent="#FFF3B0"){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#2d1766");g.addColorStop(.36,"#1b1046");g.addColorStop(1,"#100821");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(740,100,10,740,100,440);glow.addColorStop(0,"rgba(161,120,255,.24)");glow.addColorStop(1,"rgba(19,8,43,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalAlpha=.075;ctx.strokeStyle="#f7dc9b";ctx.lineWidth=1;
 for(let y=98;y<H;y+=26){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 for(let x=20;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,92);ctx.lineTo(x,H);ctx.stroke();}
 ctx.restore();
 const shade=ctx.createLinearGradient(0,0,0,95);shade.addColorStop(0,"rgba(12,5,31,.88)");shade.addColorStop(1,"rgba(12,5,31,0)");ctx.fillStyle=shade;ctx.fillRect(0,0,W,98);
 const titleBar=ctx.createLinearGradient(0,0,0,88);titleBar.addColorStop(0,"rgba(255,243,176,.10)");titleBar.addColorStop(1,"rgba(255,201,64,0)");ctx.fillStyle=titleBar;ctx.fillRect(0,0,W,88);
 text(ctx,title,28,31,23,accent,"left",900);text(ctx,subtitle,30,67,13,"#e3d8fa","left",500);
 ctx.save();ctx.strokeStyle="rgba(255,201,64,.42)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(24,91);ctx.lineTo(W-24,91);ctx.stroke();ctx.restore();
}
export function panel(ctx,x,y,w,h){
 const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,"rgba(56,32,116,.97)");g.addColorStop(.55,"rgba(33,17,75,.98)");g.addColorStop(1,"rgba(16,8,40,.99)");
 rounded(ctx,x,y,w,h,17,g,"rgba(255,201,64,.38)",2);
 ctx.save();const shine=ctx.createLinearGradient(x,y,x,y+h*.45);shine.addColorStop(0,"rgba(255,243,176,.15)");shine.addColorStop(1,"rgba(255,243,176,0)");rounded(ctx,x+2,y+2,w-4,h*.42,14,shine);ctx.restore();
}
export function drawProgress(ctx,x,y,w,p,color="#22C55E"){
 rounded(ctx,x,y,w,9,5,"rgba(255,255,255,.15)");rounded(ctx,x,y,w*clamp(p,0,1),9,5,color);
}
export function drawPlayingCard(ctx,x,y,w,h,rank,suit,face=true,selected=false){
 const radius=Math.min(10,w*.07);
 ctx.save();

 // Drop shadow and three-dimensional card edge.
 ctx.shadowColor="rgba(0,0,0,.62)";
 ctx.shadowBlur=20;
 ctx.shadowOffsetX=0;
 ctx.shadowOffsetY=11;
 rounded(ctx,x+1,y+2,w,h,radius+2,"#171016");
 ctx.shadowBlur=0;
 ctx.shadowOffsetY=0;

 const frame=ctx.createLinearGradient(x,y,x+w,y+h);
 frame.addColorStop(0,"#FFF3B0");
 frame.addColorStop(.22,"#FFC940");
 frame.addColorStop(.55,"#B7791F");
 frame.addColorStop(.82,"#F4D477");
 frame.addColorStop(1,"#62400F");
 rounded(ctx,x,y,w,h,radius+2,frame,"rgba(255,245,204,.88)",1.5);

 if(face){
  const paper=ctx.createLinearGradient(x+5,y+4,x+w-5,y+h-4);
  paper.addColorStop(0,"#FFFDF3");
  paper.addColorStop(.22,"#FFF8E7");
  paper.addColorStop(.68,"#F1E8D4");
  paper.addColorStop(1,"#D5CCBA");
  rounded(ctx,x+4,y+4,w-8,h-8,radius,paper,"rgba(78,53,32,.72)",1);
  ctx.save();
  ctx.beginPath();
  rounded(ctx,x+5,y+5,w-10,h-10,radius-1,null);
  ctx.clip();

  const sheen=ctx.createLinearGradient(x,y,x,y+h*.48);
  sheen.addColorStop(0,"rgba(255,255,255,.78)");
  sheen.addColorStop(.42,"rgba(255,255,255,.19)");
  sheen.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=sheen;
  ctx.fillRect(x+4,y+4,w-8,h*.5);

  const lower=ctx.createLinearGradient(x,y+h*.68,x,y+h);
  lower.addColorStop(0,"rgba(77,48,20,0)");
  lower.addColorStop(1,"rgba(75,51,27,.18)");
  ctx.fillStyle=lower;
  ctx.fillRect(x+4,y+h*.68,w-8,h*.29);
  ctx.restore();

  rounded(ctx,x+9,y+9,w-18,h-18,Math.max(3,radius-3),null,"rgba(115,84,47,.22)",1);

  const red=suit==="♥"||suit==="♦";
  const ink=red?"#D62839":"#111827";
  const accent=rank==="J"?"#2479C8":rank==="Q"?"#7541B6":rank==="K"?"#A86E12":ink;
  const glow=rank==="J"?"rgba(56,145,245,.65)":rank==="Q"?"rgba(164,111,255,.62)":rank==="K"?"rgba(255,190,61,.7)":"transparent";

  cardSerif(ctx,rank,x+15,y+31,Math.max(26,w*.22),accent,"left");
  cardSerif(ctx,suit,x+17,y+58,Math.max(19,w*.16),ink,"left");
  ctx.save();
  ctx.shadowColor=glow;
  ctx.shadowBlur=rank==="A"?0:14;
  cardSerif(ctx,suit,x+w/2,y+h*.56,Math.max(62,w*.48),ink,"center");
  ctx.restore();

  ctx.save();
  ctx.translate(x+w,y+h);
  ctx.rotate(Math.PI);
  cardSerif(ctx,rank,15,31,Math.max(26,w*.22),accent,"left");
  cardSerif(ctx,suit,17,58,Math.max(19,w*.16),ink,"left");
  ctx.restore();

  if(rank==="K"||rank==="Q"||rank==="J"){
   ctx.save();
   ctx.globalAlpha=.16;
   ctx.strokeStyle=accent;
   ctx.lineWidth=2;
   ctx.beginPath();
   ctx.arc(x+w/2,y+h/2,w*.31,-Math.PI*.8,Math.PI*.8);
   ctx.stroke();
   ctx.restore();
  }
 }else{
  const back=ctx.createLinearGradient(x,y,x+w,y+h);
  back.addColorStop(0,"#294966");
  back.addColorStop(.28,"#122C45");
  back.addColorStop(.68,"#0A1C31");
  back.addColorStop(1,"#050F1E");
  rounded(ctx,x+4,y+4,w-8,h-8,radius,back,"rgba(255,231,170,.85)",1.4);

  ctx.save();
  ctx.beginPath();
  rounded(ctx,x+11,y+11,w-22,h-22,Math.max(3,radius-2),null);
  ctx.clip();
  const sheen=ctx.createLinearGradient(x,y,x+w*.65,y+h*.28);
  sheen.addColorStop(0,"rgba(255,255,255,.32)");
  sheen.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=sheen;
  ctx.fillRect(x+4,y+4,w-8,h*.5);

  ctx.strokeStyle="rgba(231,202,135,.28)";
  ctx.lineWidth=1.2;
  for(let yy=y+12;yy<y+h-12;yy+=17){
   for(let xx=x+12;xx<x+w-12;xx+=17){
    ctx.beginPath();
    ctx.moveTo(xx,yy-5);
    ctx.lineTo(xx+5,yy);
    ctx.lineTo(xx,yy+5);
    ctx.lineTo(xx-5,yy);
    ctx.closePath();
    ctx.stroke();
   }
  }
  ctx.restore();

  const medallion=ctx.createRadialGradient(x+w/2-6,y+h/2-8,3,x+w/2,y+h/2,Math.min(w,h)*.3);
  medallion.addColorStop(0,"#FFF3B0");
  medallion.addColorStop(.35,"#FFC940");
  medallion.addColorStop(.7,"#B7791F");
  medallion.addColorStop(1,"#422B16");
  ctx.shadowColor="rgba(255,201,64,.42)";
  ctx.shadowBlur=14;
  ctx.fillStyle=medallion;
  ctx.beginPath();
  ctx.arc(x+w/2,y+h/2,Math.min(w,h)*.22,0,Math.PI*2);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle="rgba(255,247,207,.88)";
  ctx.lineWidth=2;
  ctx.stroke();
  cardSerif(ctx,"✦",x+w/2,y+h/2+2,Math.min(w,h)*.3,"#4A0E1C","center");
 }

 if(selected){
  ctx.save();
  ctx.shadowColor="#FFF3B0";
  ctx.shadowBlur=18;
  rounded(ctx,x+2,y+2,w-4,h-4,radius,null,"#FFF3B0",3);
  ctx.restore();
 }
 ctx.restore();
}

function cardSerif(ctx,value,x,y,size,color,align="center"){
 ctx.save();
 ctx.fillStyle=color;
 ctx.font="bold "+size+"px Georgia, 'Times New Roman', serif";
 ctx.textAlign=align;
 ctx.textBaseline="middle";
 ctx.shadowColor="rgba(0,0,0,.18)";
 ctx.shadowBlur=1.5;
 ctx.fillText(String(value),x,y);
 ctx.restore();
}
export function card(ctx,x,y,w,h,value,{face=false,selected=false,color="#182b40"}={}){
 const [rank,suit="♠"] = String(value).length>1?[String(value).slice(0,-1),String(value).slice(-1)]:[String(value),"♠"];
 drawPlayingCard(ctx,x,y,w,h,rank,suit,face,selected);
}
export function drawGem(ctx,x,y,r,color,rotation=0){
 const palettes={
  "#EF476F":["#fff0f4","#f77b9a","#b51e4a","#5b112d"],
  "#06D6A0":["#e8fff7","#75f0c8","#0d9b77","#075340"],
  "#38BDF8":["#f0fbff","#8bdfff","#1578b4","#124267"],
  "#FFC940":["#fff7d7","#ffe080","#c58a16","#70440b"],
  "#A78BFA":["#f5f0ff","#c4b2ff","#7652c6","#3c286f"],
 };
 const p=palettes[color]||palettes["#38BDF8"];
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.shadowColor=color;ctx.shadowBlur=14;
 const facets=[[0,-r],[r*.82,-r*.48],[r*.82,r*.5],[0,r],[-r*.82,r*.5],[-r*.82,-r*.48]];
 const g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,p[0]);g.addColorStop(.35,p[1]);g.addColorStop(1,p[2]);
 ctx.fillStyle=g;ctx.beginPath();facets.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle="rgba(255,255,255,.72)";ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=p[0];ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.82,-r*.48);ctx.lineTo(0,r*.12);ctx.closePath();ctx.fill();
 ctx.fillStyle=p[2];ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(-r*.82,-r*.48);ctx.lineTo(0,r*.12);ctx.closePath();ctx.fill();
 ctx.fillStyle=p[3];ctx.beginPath();ctx.moveTo(0,r*.12);ctx.lineTo(r*.82,-r*.48);ctx.lineTo(r*.82,r*.5);ctx.closePath();ctx.fill();
 ctx.fillStyle="rgba(255,255,255,.62)";ctx.beginPath();ctx.ellipse(-r*.28,-r*.42,r*.15,r*.07,-.5,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
export function drawFish(ctx,x,y,size,color,direction=1,phase=0){
 ctx.save();ctx.translate(x,y);ctx.scale(direction,1);
 const g=ctx.createLinearGradient(0,-size,0,size);g.addColorStop(0,"#e1f0e9");g.addColorStop(.22,color);g.addColorStop(.7,"#24566c");g.addColorStop(1,"#092c43");
 ctx.shadowColor="rgba(0,0,0,.4)";ctx.shadowBlur=12;
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-size*1.35,0);ctx.quadraticCurveTo(-size*.75,-size*.95,size*.45,-size*.58);ctx.quadraticCurveTo(size*1.2,-size*.2,size*1.2,0);ctx.quadraticCurveTo(size*.7,size*.7,-size*.45,size*.55);ctx.quadraticCurveTo(-size*.9,size*.3,-size*1.35,0);ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle="rgba(9,27,42,.62)";ctx.beginPath();ctx.moveTo(-size*1.15,0);ctx.lineTo(-size*1.9,-size*.75*Math.sin(phase+1));ctx.lineTo(-size*1.85,size*.72*Math.sin(phase+1));ctx.closePath();ctx.fill();
 ctx.fillStyle="rgba(190,226,224,.55)";ctx.beginPath();ctx.moveTo(-size*.15,-size*.42);ctx.lineTo(size*.18,-size*1.08);ctx.lineTo(size*.55,-size*.44);ctx.closePath();ctx.fill();
 ctx.strokeStyle="rgba(231,246,239,.2)";ctx.lineWidth=1;
 for(let i=-2;i<=3;i++){ctx.beginPath();ctx.moveTo(i*size*.2,-size*.38);ctx.lineTo(i*size*.2+size*.1,size*.35);ctx.stroke();}
 ctx.fillStyle="#f6f1d5";ctx.beginPath();ctx.arc(size*.72,-size*.12,size*.075,0,Math.PI*2);ctx.fill();ctx.fillStyle="#0d1c2c";ctx.beginPath();ctx.arc(size*.75,-size*.12,size*.04,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
export function drawMetalBall(ctx,x,y,r){
 const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);g.addColorStop(0,"#fff");g.addColorStop(.2,"#d8e1e8");g.addColorStop(.5,"#6f8596");g.addColorStop(.82,"#273b4b");g.addColorStop(1,"#101a25");
 ctx.shadowColor="rgba(0,0,0,.55)";ctx.shadowBlur=9;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=1.2;ctx.stroke();
}
export function drawWood(ctx,x,y,w,h){
 const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,"#7e5737");g.addColorStop(.35,"#3e281c");g.addColorStop(.7,"#6c472c");g.addColorStop(1,"#24170f");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 ctx.save();ctx.globalAlpha=.17;for(let i=0;i<36;i++){ctx.strokeStyle=i%2?"#f2ce96":"#0c0907";ctx.lineWidth=1+((i*7)%3);ctx.beginPath();const yy=y+i*h/36;ctx.moveTo(x,yy);ctx.bezierCurveTo(x+w*.3,yy+Math.sin(i)*8,x+w*.65,yy-Math.cos(i)*9,x+w,yy+Math.sin(i*2)*5);ctx.stroke();}ctx.restore();
}
