import { background, panel, rounded, text, pick } from "./draw.js";
const QUESTIONS=[
 {seq:["◆","●","◆","●","?"],options:["◆","●","▲","■"],answer:"◆",why:"রম্বস ও বৃত্ত পালা করে এসেছে।"},
 {seq:["2","4","8","16","?"],options:["18","24","30","32"],answer:"32",why:"প্রতিবার সংখ্যাটি দ্বিগুণ হয়েছে।"},
 {seq:["A","C","E","G","?"],options:["H","I","J","K"],answer:"I",why:"প্রতিবার একটি অক্ষর বাদ গেছে।"},
 {seq:["▲","▲","●","▲","▲","?"],options:["▲","●","■","◆"],answer:"●",why:"দুটি ত্রিভুজের পর একটি বৃত্ত এসেছে।"},
 {seq:["1","1","2","3","5","?"],options:["6","7","8","9"],answer:"8",why:"আগের দুটি সংখ্যা যোগ করে পরের সংখ্যা পাওয়া যায়।"},
];
export function createGame(){
 let index=0,score=0,selected=null,feedback="",done=false;
 const order=QUESTIONS.map((q)=>({...q,options:[...q.options].sort(()=>Math.random()-.5)}));
 return {
  update(){},pointer(x,y){if(done||feedback)return;if(y<290||y>465)return;const col=Math.floor((x-140)/170);if(col<0||col>3)return;selected=order[index].options[col];feedback=selected===order[index].answer?"ঠিক!":"আবার চেষ্টা করো";if(selected===order[index].answer)score+=100;else score=Math.max(0,score-10);},
  action(action){if(action==="next"&&feedback){index+=1;selected=null;feedback="";if(index>=order.length)done=true;}},key(key){if(key==="Enter"&&feedback)this.action("next");},
  draw(ctx){
   background(ctx,"সেভেন সিম্বল লজিক","সাতটি চিহ্ন নয়—পাঁচটি লজিক ধাঁধা সমাধান করো","#FFC940");panel(ctx,100,100,760,390);
   text(ctx,`প্রশ্ন ${Math.min(index+1,5)} / 5`,140,135,18,"#FFC940");
   if(done){text(ctx,"চ্যালেঞ্জ শেষ!",480,255,38,"#22C55E","center");text(ctx,`তোমার স্কোর ${score}`,480,315,25,"#FFFFFF","center");text(ctx,"হোমে ফিরে যেতে নিচের বোতাম ব্যবহার করো",480,375,16,"#CFC4EA","center",500);return;}
   const q=order[index];text(ctx,q.seq.join("   "),480,220,42,"#FFFFFF","center",800);
   q.options.forEach((v,i)=>{const x=140+i*170;rounded(ctx,x,300,145,76,14,selected===v?"#6B4BC4":"#39246F",selected===v?"#FFC940":"rgba(255,201,64,.35)",selected===v?3:1);text(ctx,v,x+72,338,28,"#FFFFFF","center");});
   if(feedback){text(ctx,feedback+" · "+q.why,480,423,14,selected===q.answer?"#22C55E":"#FCA5A5","center",600);text(ctx,"পরের প্রশ্নের জন্য NEXT চাপো",480,457,12,"#D4C8F2","center",500);}
  },
  get score(){return score;},get complete(){return done;},get summary(){return `পাঁচটি লজিক প্রশ্নে ${score/100}টি সঠিক উত্তর দিয়েছ।`;},
 };
}
