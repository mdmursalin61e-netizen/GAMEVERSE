import { W, H, rand, clamp, background, rounded, text, drawProgress } from "./draw.js";
export function createGame() {
  let y = 270, targetY = 270, elapsed = 0, spawn = 0, score = 0, lives = 3;
  const rings = [], clouds = Array.from({length:7},(_,i)=>({x:i*170+40,y:65+(i%3)*100,s:18+i%3*8}));
  return {
    update(dt) {
      elapsed += dt; spawn += dt; y += (targetY-y)*Math.min(1,dt*4);
      if (spawn > 1.05) { spawn = 0; rings.push({x:1010,y:rand(100,455),hit:false}); }
      rings.forEach((r)=>{r.x -= 330*dt;if(!r.hit && Math.abs(r.x-210)<24){if(Math.abs(r.y-y)<54){r.hit=true;score+=100;}else if(r.x<190){r.hit=true;lives-=1;}}});
      while (rings.length && rings[0].x < -50) rings.shift();
    },
    pointer(x,y){targetY=clamp(y,90,480);},
    move(x,y){targetY=clamp(y,90,480);},
    key(key){if(key==="ArrowUp")targetY=clamp(targetY-48,90,480);if(key==="ArrowDown")targetY=clamp(targetY+48,90,480);},
    action(action){if(action==="up")targetY=clamp(targetY-50,90,480);if(action==="down")targetY=clamp(targetY+50,90,480);},
    draw(ctx) {
      background(ctx,"আকাশ যাত্রা","বিমান চালাও · রিং সংগ্রহ করো · বাধা এড়াও","#8BE7FF");
      const sky=ctx.createLinearGradient(0,90,0,H);sky.addColorStop(0,"#245A9A");sky.addColorStop(1,"#101D4C");ctx.fillStyle=sky;ctx.fillRect(0,90,W,450);
      clouds.forEach((c)=>{c.x-=.35;if(c.x< -80)c.x=1030;ctx.fillStyle="rgba(238,250,255,.2)";ctx.beginPath();ctx.ellipse(c.x,c.y,c.s*1.7,c.s*.65,0,0,Math.PI*2);ctx.fill();});
      rings.forEach((r)=>{ctx.strokeStyle="#FFC940";ctx.lineWidth=8;ctx.shadowColor="#FFC940";ctx.shadowBlur=15;ctx.beginPath();ctx.ellipse(r.x,r.y,20,36,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;});
      ctx.save();ctx.translate(210,y);ctx.fillStyle="#DCEBFA";ctx.strokeStyle="#60A5FA";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(60,0);ctx.lineTo(-30,-8);ctx.lineTo(-6,-28);ctx.lineTo(-25,-30);ctx.lineTo(-60,-12);ctx.lineTo(-75,-17);ctx.lineTo(-80,-8);ctx.lineTo(-38,0);ctx.lineTo(-80,8);ctx.lineTo(-75,17);ctx.lineTo(-60,12);ctx.lineTo(-25,30);ctx.lineTo(-6,28);ctx.lineTo(-30,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      panelHUD(ctx,score,lives,elapsed);
    },
    get score(){return score;},
    get complete(){return elapsed>=45||lives<=0;},
    get summary(){return `৪৫ সেকেন্ডের ফ্লাইটে ${Math.floor(score/100)}টি রিং সংগ্রহ করেছ।`;},
  };
}
function panelHUD(ctx,score,lives,elapsed){rounded(ctx,30,105,210,34,10,"rgba(10,9,35,.55)");text(ctx,`স্কোর ${score}`,45,122,14,"#FFFFFF");text(ctx,`জীবন ${"♥".repeat(Math.max(0,lives))}`,225,122,13,"#FFC940","right");drawProgress(ctx,30,510,900,elapsed/45,"#38BDF8");}
