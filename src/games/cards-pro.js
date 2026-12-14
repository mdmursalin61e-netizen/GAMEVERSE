import { background, panel, rounded, text, shuffle } from "./draw.js";
export function createGame(){
 let deck=shuffle(Array.from({length:16},(_,i)=>i+1)),next=1,errors=0,elapsed=0,done=false,score=0;
 return {
  update(dt){elapsed+=dt;if(elapsed>=60)done=true;},
  pointer(x,y){if(done||elapsed>=60)return;const col=Math.floor((x-145)/170),row=Math.floor((y-153)/82);if(col<0||col>3||row<0||row>3)return;const i=row*4+col,v=deck[i];if(v!==next){errors++;return;}deck[i]=0;next++;score+=80;if(next===17)done=true;},
  action(){},key(){},
  draw(ctx){
   background(ctx,"তাসের ঝড় প্লাস","কার্ড সিকোয়েন্স প্রো · ১ থেকে ১৬ ক্রমানুসারে খুঁজে নাও","#86EFAC");panel(ctx,110,100,740,405);
   text(ctx,`পরের কার্ড: ${Math.min(next,16)}`,145,128,18,"#FFC940");text(ctx,`সময় ${Math.max(0,Math.ceil(60-elapsed))}s · ভুল ${errors}`,815,128,16,"#FCA5A5","right");
   deck.forEach((v,i)=>{const x=145+(i%4)*170,y=153+Math.floor(i/4)*82;rounded(ctx,x,y,148,67,12,v===0?"rgba(34,197,94,.16)":"#3A276F",v===next?"#FFC940":"rgba(255,201,64,.27)",v===next?4:1);text(ctx,v===0?"✓":v,x+74,y+34,26,v===0?"#22C55E":"#FFF","center",900);});
   text(ctx,"সঠিক ক্রমে কার্ড খুঁজে নিলে স্কোর বাড়বে",480,493,13,"#CFC4EA","center",500);
  },
  get score(){return score;},get complete(){return done;},get summary(){return next===17?`সব ১৬টি কার্ড ${errors}টি ভুলে সাজিয়েছ।`:`সময় শেষ। ${next-1}টি কার্ড সঠিকভাবে সাজিয়েছ।`;},
 };
}