export const W=960,H=540;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const rand=(min,max)=>min+Math.random()*(max-min);
export const randInt=(min,max)=>Math.floor(rand(min,max+1));
export const pick=(items)=>items[Math.floor(Math.random()*items.length)];
export function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export function rounded(ctx,x,y,w,h,r,fill,stroke=null,lineWidth=2){
 const q=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+q,y);ctx.arcTo(x+w,y,x+w,y+h,q);ctx.arcTo(x+w,y+h,x,y+h,q);ctx.arcTo(x,y+h,x,y,q);ctx.arcTo(x,y,x+w,y,q);ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
}
export function text(ctx,value,x,y,size=20,color="#fff",align="left",weight=700){
 ctx.fillStyle=color;ctx.font=`${weight} ${size}px "Noto Sans Bengali","DM Sans",sans-serif`;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(String(value),x,y);
}
export function background(ctx,title,subtitle,accent="#FFC940"){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#172a42");g.addColorStop(.42,"#0b1b2d");g.addColorStop(1,"#07101e");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(740,100,10,740,100,440);glow.addColorStop(0,"rgba(73,130,163,.20)");glow.addColorStop(1,"rgba(8,18,31,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalAlpha=.08;ctx.strokeStyle="#c9d8e5";ctx.lineWidth=1;
 for(let y=98;y<H;y+=26){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 for(let x=20;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,92);ctx.lineTo(x,H);ctx.stroke();}
 ctx.restore();
 const shade=ctx.createLinearGradient(0,0,0,95);shade.addColorStop(0,"rgba(2,8,16,.82)");shade.addColorStop(1,"rgba(2,8,16,0)");ctx.fillStyle=shade;ctx.fillRect(0,0,W,98);
 text(ctx,title,28,31,23,accent,"left",900);text(ctx,subtitle,30,67,13,"#C7D4E0","left",500);
}
export function panel(ctx,x,y,w,h){
 const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,"rgba(37,56,73,.97)");g.addColorStop(1,"rgba(12,26,39,.98)");
 rounded(ctx,x,y,w,h,17,g,"rgba(190,211,225,.2)",2);
}
export function drawProgress(ctx,x,y,w,p,color="#22C55E"){
 rounded(ctx,x,y,w,9,5,"rgba(255,255,255,.15)");rounded(ctx,x,y,w*clamp(p,0,1),9,5,color);
}
export function drawPlayingCard(ctx,x,y,w,h,rank,suit,face=true,selected=false){
 ctx.save();ctx.shadowColor="rgba(0,0,0,.45)";ctx.shadowBlur=15;ctx.shadowOffsetY=8;
 const paper=ctx.createLinearGradient(x,y,x+w,y+h);paper.addColorStop(0,"#fffdf5");paper.addColorStop(.55,"#eee9da");paper.addColorStop(1,"#d4d1c8");
 rounded(ctx,x,y,w,h,10,face?paper:"#162d48",selected?"#f9d77c":"rgba(220,229,233,.36)",selected?4:1.5);
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 if(face){
  const red=suit==="♥"||suit==="♦";const color=red?"#a92c36":"#152538";
  text(ctx,rank,x+11,y+17,Math.max(14,w*.18),color,"left",900);text(ctx,suit,x+11,y+34,Math.max(12,w*.14),color,"left",800);
  text(ctx,suit,x+w/2,y+h/2,Math.max(24,w*.42),color,"center",800);
  ctx.save();ctx.translate(x+w,y+h);ctx.rotate(Math.PI);text(ctx,rank,11,17,Math.max(14,w*.18),color,"left",900);text(ctx,suit,11,34,Math.max(12,w*.14),color,"left",800);ctx.restore();
  ctx.strokeStyle="rgba(40,45,52,.16)";ctx.lineWidth=1;ctx.strokeRect(x+5,y+5,w-10,h-10);
 }else{
  const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,"#244a65");g.addColorStop(.5,"#10263b");g.addColorStop(1,"#091b2c");rounded(ctx,x+3,y+3,w-6,h-6,8,g,"rgba(239,202,126,.65)",1.3);
  ctx.save();ctx.beginPath();rounded(ctx,x+9,y+9,w-18,h-18,5,null,"rgba(231,204,146,.42)",1);ctx.clip();
  ctx.strokeStyle="rgba(221,207,168,.24)";ctx.lineWidth=1;
  for(let n=-h;n<w+h;n+=12){ctx.beginPath();ctx.moveTo(x+n,y+8);ctx.lineTo(x+n+h-16,y+h-8);ctx.stroke();}
  ctx.restore();text(ctx,"✦",x+w/2,y+h/2,Math.max(18,w*.22),"#d7bd82","center",700);
 }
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
export function drawProgress(ctx,x,y,w,p,color="#22C55E"){
 rounded(ctx,x,y,w,9,5,"rgba(255,255,255,.15)");rounded(ctx,x,y,w*clamp(p,0,1),9,5,color);
}
