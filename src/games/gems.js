import { W, H, randInt, background, panel, text, rounded } from "./draw.js";
const COLORS=["#EF476F","#06D6A0","#38BDF8","#FFC940","#A78BFA"];
export function createGame(){
 let grid=Array.from({length:64},()=>randInt(0,4)),selected=-1,moves=0,score=0;
 function matches(){
  const found=new Set();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
   const k=r*8+c,v=grid[k];let row=[k],col=[k];
   for(let x=c+1;x<8&&grid[r*8+x]===v;x++)row.push(r*8+x);
   for(let y=r+1;y<8&&grid[y*8+c]===v;y++)col.push(y*8+c);
   if(row.length>=3)row.forEach(i=>found.add(i));
   if(col.length>=3)col.forEach(i=>found.add(i));
  }
  return [...found];
 }
 function clearMatches(){
  let list=matches();if(!list.length)return;
  score+=list.length*30;
  const columns=new Set();
  list.forEach(i=>{grid[i]=-1;columns.add(i%8);});
  columns.forEach(c=>{let vals=[];for(let r=7;r>=0;r--){let v=grid[r*8+c];if(v>=0)vals.push(v);}while(vals.length<8)vals.push(randInt(0,4));for(let r=7;r>=0;r--)grid[r*8+c]=vals[7-r];});
 }
 return {
  update(){},
  pointer(x,y){
   const col=Math.floor((x-160)/80),row=Math.floor((y-105)/48);
   if(row<0||row>7||col<0||col>7)return;
   const index=row*8+col;
   if(selected<0){selected=index;return;}
   const old=selected;selected=-1;
   if(old===index)return;
   const r1=Math.floor(old/8),c1=old%8;
   if(Math.abs(r1-row)+Math.abs(c1-col)!==1){selected=index;return;}
   [grid[old],grid[index]]=[grid[index],grid[old]];
   const found=matches();
   if(found.length){clearMatches();}else [grid[old],grid[index]]=[grid[index],grid[old]];
   moves+=1;
  },
  action(){},key(){},
  draw(ctx){
   background(ctx,"রত্ন ভাণ্ডার","পাশাপাশি রত্ন বদলে ৩টি বা তার বেশি মিলাও","#D8B4FE");
   panel(ctx,125,95,710,420);
   text(ctx,`স্কোর ${score}`,150,120,17,"#22C55E");
   text(ctx,`মুভ ${moves}/15`,810,120,17,"#FFC940","right");
   grid.forEach((v,i)=>{const r=Math.floor(i/8),c=i%8,x=160+c*80,y=145+r*45;rounded(ctx,x,y,66,38,9,COLORS[v],selected===i?"#FFF1A6":"rgba(255,255,255,.26)",selected===i?4:1);ctx.fillStyle="rgba(255,255,255,.3)";ctx.beginPath();ctx.arc(x+18,y+12,5,0,Math.PI*2);ctx.fill();});
   text(ctx,"একবারে দুটি পাশাপাশি রত্ন নির্বাচন করো",480,495,14,"#CFC4EA","center",500);
  },
  get score(){return score;},get complete(){return moves>=15;},get summary(){return `১৫ মুভে ${score} স্কোর পেয়েছ।`;},
 };
}
