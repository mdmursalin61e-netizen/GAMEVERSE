import { background, panel, rounded, text, randInt } from "./draw.js";
export function createGame(){
 let elapsed=0,score=0,active=randInt(0,8),flash=0,hits=0,miss=0;
 return {
  update(dt){elapsed+=dt;flash=Math.max(0,flash-dt);if(flash===0&&Math.random()<dt*.5)active=randInt(0,8);},
  pointer(x,y){if(elapsed>=30)return;const col=Math.floor((x-180)/200),row=Math.floor((y-155)/100);if(col<0||col>2||row<0||row>2)return;const i=row*3+col;if(i===active){score+=50;hits++;active=randInt(0,8);flash=.18;}else{miss++;}},
  action(){},key(key){const map={1:0,2:1,3:2,4:3,5:4,6:5,7:6,8:7,9:8};if(map[key]!==undefined&&map[key]===active){score+=50;hits++;active=randInt(0,8);}},
  draw(ctx){
   background(ctx,"রিফ্লেক্স প্যাড","রিফ্লেক্স প্যাড ট্রেনার · আলো জ্বলা প্যাডে দ্রুত ট্যাপ করো","#FCA5A5");
   panel(ctx,130,100,700,390);
   text(ctx,`স্কোর ${score}`,165,130,18,"#22C55E");text(ctx,`সময় ${Math.max(0,Math.ceil(30-elapsed))}s`,800,130,18,"#FFC940","right");
   for(let i=0;i<9;i++){const x=180+(i%3)*200,y=160+Math.floor(i/3)*100,on=i===active;rounded(ctx,x,y,165,76,16,on?"#F97316":"#34235F",on?"#FFE7A3":"rgba(255,201,64,.28)",on?4:1);text(ctx,on?"●":"○",x+82,y+39,32,on?"#FFF6D0":"#A99ACF","center",900);}
   text(ctx,`সঠিক ${hits} · ভুল ${miss}`,480,480,15,"#CFC4EA","center",500);
  },
  get score(){return score;},get complete(){return elapsed>=30;},get summary(){return `৩০ সেকেন্ডে ${hits}টি সঠিক রিফ্লেক্স ট্যাপ করেছ।`;},
 };
}
