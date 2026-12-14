import { background, panel, rounded, text, drawWood, shuffle } from "./draw.js";
const QUESTIONS=[
 {seq:["◆","●","◆","●","?"],options:["◆","●","▲","■"],answer:"◆",why:"রম্বস ও বৃত্ত পালাক্রমে এসেছে।"},
 {seq:["2","4","8","16","?"],options:["18","24","30","32"],answer:"32",why:"প্রতিটি সংখ্যা আগের সংখ্যার দ্বিগুণ।"},
 {seq:["A","C","E","G","?"],options:["H","I","J","K"],answer:"I",why:"প্রতিবার একটি অক্ষর বাদ গেছে।"},
 {seq:["▲","▲","●","▲","▲","?"],options:["▲","●","■","◆"],answer:"●",why:"দুটি ত্রিভুজের পর একটি বৃত্ত এসেছে।"},
 {seq:["1","1","2","3","5","?"],options:["6","7","8","9"],answer:"8",why:"আগের দুটি সংখ্যা যোগ করে পরেরটি পাওয়া যায়।"},
];
export function createGame(){
 const questions=shuffle(QUESTIONS.map(q=>({...q,options:shuffle(q.options)})));
 let index=0,score=0,selected=null,feedback="",done=false,correct=0,elapsed=0;
 return {
  update(dt){elapsed+=dt;},
  pointer(x,y){
   if(done||feedback)return;
   if(y<300||y>440)return;
   const col=Math.floor((x-145)/170);if(col<0||col>3)return;
   selected=questions[index].options[col];
   if(selected===questions[index].answer){score+=120;correct++;feedback="সঠিক উত্তর · "+questions[index].why;}
   else feedback="এটি সঠিক নয় · "+questions[index].why;
  },
  action(a){if(a==="next"&&feedback){index++;selected=null;feedback="";if(index>=questions.length)done=true;}},
  key(k){if(k==="Enter")this.action("next");},
  draw(ctx){
   background(ctx,"সেভেন সিম্বল লজিক","ক্লাসিক সংখ্যা ও চিহ্নের ধাঁধা · প্যাটার্ন বুঝে উত্তর বেছে নাও","#d9c39c");
   drawWood(ctx,90,98,780,400);rounded(ctx,116,120,728,350,16,"#0e2028","#c19d68",4);
   text(ctx,"প্রশ্ন "+Math.min(index+1,5)+" / 5",150,150,14,"#e5d2aa");text(ctx,"সঠিক "+correct,810,150,14,"#9ad5bf","right");
   if(done){text(ctx,"চ্যালেঞ্জ সম্পন্ন",480,260,34,"#e8d4a3","center",900);text(ctx,"স্কোর "+score,480,320,24,"#9ad5bf","center");text(ctx,"হোমে ফিরে যেতে রাউন্ড শেষ চাপো",480,390,14,"#d5e0df","center",500);return;}
   const q=questions[index];rounded(ctx,170,182,620,84,12,"rgba(255,255,255,.05)","rgba(221,196,145,.28)",1);
   text(ctx,q.seq.join("      "),480,224,39,"#f3ebd8","center",800);
   q.options.forEach((v,i)=>{const x=145+i*170;rounded(ctx,x,302,145,86,12,selected===v?"#5d5036":"#172e39",selected===v?"#e4c37e":"#6f8790",selected===v?3:1);text(ctx,v,x+72,344,35,"#f5e6c2","center",900);});
   if(feedback){text(ctx,feedback,480,422,13,selected===q.answer?"#9de2be":"#f2b9ac","center",600);text(ctx,"NEXT চাপলে পরের প্রশ্ন আসবে",480,448,11,"#c1d4d4","center",500);}
  },
  get score(){return score;},get complete(){return done;},get status(){return index>=5?"শেষ":"প্রশ্ন "+(index+1)+"/5";},get summary(){return `পাঁচটি লজিক প্রশ্নের মধ্যে ${correct}টি সঠিক করেছ।`;},
 };
}
