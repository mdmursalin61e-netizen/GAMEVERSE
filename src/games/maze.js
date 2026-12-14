import { background, panel, rounded, text, clamp } from "./draw.js";
const WALLS=new Set([1,3,6,8,11,13,16,18,21,23]);
const START=0,GOAL=24;
export function createGame(){
 let position=START,moves=0,done=false,visited=new Set([0]);
 const move=(direction)=>{
  if(done)return;
  const offsets={up:-5,down:5,left:-1,right:1},next=position+offsets[direction];
  if(next<0||next>=25)return;
  if((direction==="left"||direction==="right")&&Math.floor(next/5)!==Math.floor(position/5))return;
  if(WALLS.has(next))return;
  position=next;moves++;visited.add(next);if(position===GOAL)done=true;
 };
 return {
  update(){},pointer(x,y){const col=Math.floor((x-230)/100),row=Math.floor((y-130)/80);if(col<0||col>4||row<0||row>4)return;const target=row*5+col;if(target===position-5)move("up");else if(target===position+5)move("down");else if(target===position-1&&Math.floor(target/5)===Math.floor(position/5))move("left");else if(target===position+1&&Math.floor(target/5)===Math.floor(position/5))move("right");},
  action(a){move(a);},key(k){const map={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};if(map[k])move(map[k]);},
  draw(ctx){
   background(ctx,"খনি অনুসন্ধান","পাথ পাজল · দৃশ্যমান বাধা এড়িয়ে ⭐ লক্ষ্যে পৌঁছাও","#5EEAD4");panel(ctx,170,95,620,410);
   text(ctx,"START",250,119,13,"#22C55E");text(ctx,`চাল ${moves}`,730,119,15,"#FFC940","right");
   for(let i=0;i<25;i++){const r=Math.floor(i/5),c=i%5,x=230+c*100,y=145+r*65;const wall=WALLS.has(i);rounded(ctx,x,y,82,52,10,wall?"#151027":visited.has(i)?"#23523F":"#39246F",i===position?"#FFC940":"rgba(255,255,255,.16)",i===position?4:1);text(ctx,i===position?"●":i===GOAL?"★":wall?"■":visited.has(i)?"·":"",x+41,y+26,20,wall?"#756A91":i===position?"#FFC940":i===GOAL?"#22C55E":"#A99ACF","center");}
   text(ctx,"↑ ↓ ← → ব্যবহার করো অথবা পাশের ঘরে ট্যাপ করো",480,482,13,"#CFC4EA","center",500);
  },
  get score(){return done?Math.max(100,1000-moves*18):visited.size*20;},get complete(){return done;},get summary(){return `দৃশ্যমান বাধা এড়িয়ে ${moves} চালে লক্ষ্যে পৌঁছেছ।`;},
 };
}