import { background, panel, rounded, text, drawWood } from "./draw.js";
const WALLS=new Set([1,2,6,8,11,13,16,18]);
const START=0,GOAL=24;
export function createGame(){
 let position=START,moves=0,done=false,visited=new Set([START]),elapsed=0;
 const move=(direction)=>{
  if(done)return;
  const offsets={up:-5,down:5,left:-1,right:1},next=position+offsets[direction];
  if(next<0||next>=25)return;
  if((direction==="left"||direction==="right")&&Math.floor(next/5)!==Math.floor(position/5))return;
  if(WALLS.has(next))return;
  position=next;moves++;visited.add(next);if(position===GOAL)done=true;
 };
 return {
  update(dt){elapsed+=dt;if(elapsed>=120)done=true;},
  pointer(x,y){const col=Math.floor((x-255)/90),row=Math.floor((y-177)/62);if(col<0||col>4||row<0||row>4)return;const target=row*5+col;if(target===position-5)move("up");else if(target===position+5)move("down");else if(target===position-1&&Math.floor(target/5)===Math.floor(position/5))move("left");else if(target===position+1&&Math.floor(target/5)===Math.floor(position/5))move("right");},
  action(a){move(a);},key(k){const map={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};if(map[k])move(map[k]);},
  draw(ctx){
   background(ctx,"খনি অনুসন্ধান","পাথ পাজল · দৃশ্যমান পাথর এড়িয়ে নিরাপদ পথ খুঁজে নাও","#c9c5b8");
   const cave=ctx.createLinearGradient(0,96,0,540);cave.addColorStop(0,"#353b3d");cave.addColorStop(.5,"#1c2629");cave.addColorStop(1,"#0b1217");ctx.fillStyle=cave;ctx.fillRect(0,96,960,444);
   ctx.save();ctx.globalAlpha=.12;for(let i=0;i<26;i++){ctx.fillStyle=i%2?"#c2b69a":"#66777a";ctx.beginPath();ctx.arc((i*137)%960,(i*79)%520+90,5+(i%7)*4,0,Math.PI*2);ctx.fill();}ctx.restore();
   drawWood(ctx,195,113,570,405);rounded(ctx,215,129,530,372,12,"#1b2428","#a98a5d",5);
   text(ctx,"প্রবেশ",250,151,11,"#cbb58d");text(ctx,"চাল "+moves,710,151,13,"#e5d6b9","right");
   for(let i=0;i<25;i++){
    const r=Math.floor(i/5),col=i%5,x=255+col*90,y=177+r*62,wall=WALLS.has(i),visitedTile=visited.has(i);
    const tile=ctx.createLinearGradient(x,y,x+76,y+50);tile.addColorStop(0,wall?"#5c5147":visitedTile?"#4d6659":"#38464a");tile.addColorStop(1,wall?"#211f1e":visitedTile?"#1d493b":"#182327");
    rounded(ctx,x,y,76,50,7,tile,i===position?"#f2d18b":"rgba(204,188,153,.38)",i===position?4:1);
    ctx.fillStyle=wall?"#9c8a73":"rgba(225,219,202,.16)";if(wall){ctx.beginPath();ctx.moveTo(x+18,y+37);ctx.lineTo(x+25,y+12);ctx.lineTo(x+48,y+8);ctx.lineTo(x+63,y+30);ctx.lineTo(x+52,y+42);ctx.closePath();ctx.fill();}
    else if(i===GOAL){text(ctx,"★",x+38,y+25,26,"#e7c77f","center",900);}
    else if(i===START){text(ctx,"S",x+38,y+25,18,"#e4d2aa","center",900);}
    else if(visitedTile){ctx.fillStyle="#9ab4a3";ctx.beginPath();ctx.arc(x+38,y+25,4,0,Math.PI*2);ctx.fill();}
    if(i===position){ctx.fillStyle="#f3dfaa";ctx.shadowColor="#f3dfaa";ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x+38,y+25,8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
   }
   text(ctx,"গন্তব্যে পৌঁছাও · তীর বোতাম বা কিবোর্ড ব্যবহার করো",480,490,12,"#c8d0c6","center",500);
  },
  get score(){return done&&position===GOAL?Math.max(100,1000-moves*18):visited.size*20;},get complete(){return done;},get status(){return done?"শেষ":moves+" চাল";},get summary(){return position===GOAL?`দৃশ্যমান বাধা এড়িয়ে ${moves} চালে গন্তব্যে পৌঁছেছ।`:"সময় শেষ। পথের "+visited.size+"টি ঘর পার হয়েছ।";},
 };
}
