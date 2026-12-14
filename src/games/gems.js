import { background, panel, text, rounded, drawGem, randInt } from "./draw.js";
const COLORS=["#EF476F","#06D6A0","#38BDF8","#FFC940","#A78BFA"];
export function createGame(){
 let grid=Array.from({length:64},()=>randInt(0,4)),selected=-1,moves=0,score=0,elapsed=0,flash=[];
 function findMatches(){
  const found=new Set();
  for(let r=0;r<8;r++)for(let col=0;col<8;col++){
   const i=r*8+col,v=grid[i];let row=[i],down=[i];
   for(let x=col+1;x<8&&grid[r*8+x]===v;x++)row.push(r*8+x);
   for(let y=r+1;y<8&&grid[y*8+col]===v;y++)down.push(y*8+col);
   if(row.length>=3)row.forEach(k=>found.add(k));if(down.length>=3)down.forEach(k=>found.add(k));
  }return [...found];
 }
 function clearMatches(){
  const hits=findMatches();if(!hits.length)return 0;
  score+=hits.length*35;flash=hits;
  const columns=new Set();hits.forEach(k=>{grid[k]=-1;columns.add(k%8);});
  for(const col of columns){const values=[];for(let r=7;r>=0;r--){const v=grid[r*8+col];if(v>=0)values.push(v);}while(values.length<8)values.push(randInt(0,4));for(let r=7;r>=0;r--)grid[r*8+col]=values[7-r];}
  return hits.length;
 }
 return {
  update(dt){elapsed+=dt;},
  pointer(x,y){
   const col=Math.floor((x-158)/82),row=Math.floor((y-145)/43);
   if(row<0||row>7||col<0||col>7)return;
   const index=row*8+col;if(selected<0){selected=index;return;}
   const old=selected;selected=-1;if(old===index)return;
   const r=Math.floor(old/8),c=old%8;if(Math.abs(r-row)+Math.abs(c-col)!==1){selected=index;return;}
   [grid[old],grid[index]]=[grid[index],grid[old]];
   if(!findMatches().length)[grid[old],grid[index]]=[grid[index],grid[old]];
   else clearMatches();
   moves++; 
  },
  action(){},key(){},
  draw(ctx){
   background(ctx,"রত্ন ভাণ্ডার","জেম ম্যাচ · পাশাপাশি রত্ন বদলে ৩টি বা বেশি মিলাও","#b8d8e8");
   panel(ctx,120,95,720,422);
   const board=ctx.createLinearGradient(0,145,0,500);board.addColorStop(0,"#101a2b");board.addColorStop(1,"#07101b");rounded(ctx,145,130,670,370,14,board,"rgba(185,213,229,.32)",2);
   text(ctx,"স্কোর "+score,170,115,15,"#d6e9f0");text(ctx,"মুভ "+moves+"/15",790,115,15,"#f2d79e","right");
   grid.forEach((v,i)=>{const row=Math.floor(i/8),col=i%8,x=158+col*82,y=145+row*43;if(v<0)return;rounded(ctx,x,y,73,38,8,"rgba(255,255,255,.045)",i===selected?"#ffe3a3":"rgba(255,255,255,.1)",i===selected?3:1);drawGem(ctx,x+36,y+19,15,COLORS[v],(row+col)*.08);});
   text(ctx,"রত্নের আলো ও রঙ মিলিয়ে বোর্ড পরিষ্কার করো",480,508,12,"#c8d4df","center",500);
  },
  get score(){return score;},get complete(){return moves>=15;},get status(){return moves+"/15 মুভ";},get summary(){return `১৫ মুভে ${score} ডেমো স্কোর পেয়েছ।`;},
 };
}
