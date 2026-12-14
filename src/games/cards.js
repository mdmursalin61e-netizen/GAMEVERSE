import { background, drawWood, rounded, text, drawPlayingCard, shuffle } from "./draw.js";
export function createGame(){
 const symbols=[["A","♠"],["K","♥"],["Q","♦"],["J","♣"],["10","♠"],["9","♥"],["8","♦"],["7","♣"]];
 const deck=shuffle(symbols.flatMap(([rank,suit])=>[{rank,suit},{rank,suit}])).map((item)=>({...item,open:false,matched:false}));
 let moves=0,pairs=0,waiting=0,elapsed=0;
 const score=()=>Math.max(0,pairs*150-Math.max(0,moves-pairs)*8-Math.floor(elapsed/3));
 return {
  update(dt){elapsed+=dt;if(waiting>0){waiting-=dt;if(waiting<=0)deck.forEach(c=>{if(!c.matched)c.open=false;});}},
  pointer(x,y){
   if(waiting>0||pairs===8)return;
   const col=Math.floor((x-145)/170),row=Math.floor((y-130)/90);
   if(col<0||col>3||row<0||row>3)return;
   const item=deck[row*4+col];if(!item||item.open||item.matched)return;
   item.open=true;const open=deck.filter(c=>c.open&&!c.matched);
   if(open.length===2){moves++;if(open[0].rank===open[1].rank&&open[0].suit===open[1].suit){open.forEach(c=>c.matched=true);pairs++;}else waiting=.8;}
  },
  action(){},key(){},
  draw(ctx){
   background(ctx,"তাসের ঝড়","কার্ড টেবিল · একই র‍্যাঙ্ক ও চিহ্নের ৮টি জোড়া খুঁজে নাও","#e9d09a");
   drawWood(ctx,25,98,910,410);rounded(ctx,46,118,868,370,22,"#073d35","#b89559",8);
   const felt=ctx.createRadialGradient(480,240,35,480,270,500);felt.addColorStop(0,"#17634f");felt.addColorStop(1,"#032d2a");rounded(ctx,63,133,834,340,18,felt,"rgba(226,194,132,.55)",2);
   text(ctx,"জোড়া",94,160,14,"#d9e8d6");text(ctx,pairs+"/8",160,160,18,"#f6d88c","left",900);text(ctx,"চাল "+moves,870,160,16,"#efe2c5","right",600);
   deck.forEach((item,i)=>{const x=145+(i%4)*170,y=184+Math.floor(i/4)*70;drawPlayingCard(ctx,x,y,128,62,item.rank,item.suit,item.open||item.matched,item.matched);if(item.matched)rounded(ctx,x,y,128,62,8,"rgba(47,190,128,.16)","rgba(143,230,186,.75)",2);});
   text(ctx,"টেবিলের ওপর কার্ড খুলে মিল খুঁজে বের করো",480,494,13,"#dfd0b1","center",500);
  },
  get score(){return score();},get complete(){return pairs===8;},get status(){return pairs+"/8 জোড়া";},get summary(){return `৮টি জোড়া ${moves} চালে মিলিয়েছ। সময় ${Math.floor(elapsed)} সেকেন্ড।`;},
 };
}
