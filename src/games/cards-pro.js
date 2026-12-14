import { background, drawWood, rounded, text, drawPlayingCard, shuffle } from "./draw.js";
export function createGame(){
 const numbers=shuffle(Array.from({length:16},(_,i)=>i+1));
 let next=1,errors=0,elapsed=0,score=0,done=false;
 return {
  update(dt){elapsed+=dt;if(elapsed>=60)done=true;},
  pointer(x,y){
   if(done||elapsed>=60)return;
   const col=Math.floor((x-145)/170),row=Math.floor((y-177)/78);
   if(col<0||col>3||row<0||row>3)return;
   const index=row*4+col,value=numbers[index];
   if(value===0)return;
   if(value!==next){errors++;return;}
   numbers[index]=0;next++;score+=75;
   if(next===17)done=true;
  },
  action(){},key(){},
  draw(ctx){
   background(ctx,"তাসের ঝড় প্লাস","কার্ড সিকোয়েন্স · ১ থেকে ১৬ ক্রমানুসারে খুঁজে নাও","#e7d1a5");
   drawWood(ctx,34,100,892,410);rounded(ctx,55,120,850,370,18,"#084139","#bea06b",7);
   const felt=ctx.createRadialGradient(480,260,60,480,260,480);felt.addColorStop(0,"#1b6452");felt.addColorStop(1,"#032b29");rounded(ctx,72,136,816,338,14,felt,"rgba(226,200,153,.48)",2);
   text(ctx,"পরের কার্ড: "+Math.min(next,16),105,155,16,"#f5dca6");text(ctx,"ভুল "+errors+" · সময় "+Math.max(0,60-Math.floor(elapsed))+"s",855,155,14,"#d5e2d9","right");
   numbers.forEach((value,i)=>{const col=i%4,row=Math.floor(i/4),x=145+col*170,y=177+row*78;if(value===0){rounded(ctx,x,y,128,66,8,"rgba(34,120,86,.26)","rgba(214,194,152,.2)",1);text(ctx,"✓",x+64,y+33,22,"#9bd2ad","center");}else drawPlayingCard(ctx,x,y,128,66,String(value),"♠",true,value===next);});
   text(ctx,"সঠিক ক্রমে কার্ড নির্বাচন করে টেবিল পরিষ্কার করো",480,510,12,"#e3d2b2","center",500);
  },
  get score(){return score;},get complete(){return done;},get status(){return Math.min(next-1,16)+"/16";},get summary(){return next===17?`১৬টি কার্ড ${errors}টি ভুলে সঠিক ক্রমে সাজিয়েছ।`:`সময় শেষ; ${next-1}টি কার্ড সঠিকভাবে সাজিয়েছ।`;},
 };
}
