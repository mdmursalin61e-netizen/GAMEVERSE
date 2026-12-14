import { SoundManager } from './sound.js';
import { weightedRandom, LUCKY7_WEIGHTS } from './config.js';

export const GAME_MODULES = {
  gems: {
    mountGame(stage, ctxApi) {
      const canvas = document.createElement('canvas');
      canvas.width = 360; canvas.height = 360;
      stage.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      let spinning = false;
      const symbols = ['👑', '⚪', '🟢', '🔵', '🔴'];
      let reels = [[1,2,3], [2,3,4], [3,4,1]];
      
      const draw = () => {
        ctx.fillStyle = '#032212'; ctx.fillRect(0, 0, 360, 360);
        ctx.strokeStyle = 'rgba(250,204,21,0.3)'; ctx.lineWidth = 2;
        for(let i=0; i<=3; i++) {
          ctx.beginPath(); ctx.moveTo(i*120, 0); ctx.lineTo(i*120, 360); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i*120); ctx.lineTo(360, i*120); ctx.stroke();
        }
        ctx.font = '56px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for(let r=0; r<3; r++) {
          for(let c=0; c<3; c++) {
            ctx.fillText(symbols[reels[r][c]], c*120 + 60, r*120 + 60);
          }
        }
      };
      draw();

      return {
        startRound: () => {
          if (spinning || !ctxApi.trySpendBet()) return;
          spinning = true; ctxApi.setBusy(true);
          let frames = 0;
          const interval = setInterval(() => {
            reels = reels.map(col => col.map(() => Math.floor(Math.random() * symbols.length)));
            draw(); SoundManager.play('spin');
            frames++;
            if (frames >= 25) {
              clearInterval(interval);
              // Simplified win logic: check middle row
              const mid = [reels[0][1], reels[1][1], reels[2][1]];
              let win = 0, mult = 0;
              if (mid[0] === mid[1] && mid[1] === mid[2]) {
                const sym = symbols[mid[0]];
                if (sym === '👑') mult = 25;
                else if (sym === '⚪') mult = 10;
                else if (sym === '🟢') mult = 5;
                else mult = 2;
                win = ctxApi.getBet() * mult;
              }
              if (win > 0) { ctxApi.awardWin(win, mult); SoundManager.play(mult >= 10 ? 'jackpot' : 'win'); }
              else { SoundManager.play('lose'); }
              spinning = false; ctxApi.setBusy(false); ctxApi.onRoundComplete();
              draw();
            }
          }, 60);
        },
        onExit: () => { stage.removeChild(canvas); }
      };
    }
  },
  
  flight: {
    mountGame(stage, ctxApi) {
      const canvas = document.createElement('canvas');
      canvas.width = 360; canvas.height = 300;
      stage.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      let multiplier = 1.00, crashed = false, flying = false, cashedOut = false, crashPoint = 0;

      const draw = () => {
        ctx.fillStyle = '#032212'; ctx.fillRect(0, 0, 360, 300);
        ctx.fillStyle = crashed ? '#EF4444' : '#4ADE80';
        ctx.font = 'bold 52px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(multiplier.toFixed(2) + 'x', 180, 130);
        if (flying && !cashedOut) {
          ctx.fillStyle = '#FACC15'; ctx.font = '18px Arial';
          ctx.fillText('জয় তুলে নিতে ক্লিক করুন!', 180, 200);
        }
        if (crashed) {
          ctx.fillStyle = '#EF4444'; ctx.font = 'bold 24px Arial';
          ctx.fillText('ক্র্যাশ হয়েছে!', 180, 180);
        }
      };
      draw();

      const clickHandler = () => {
        if (flying && !cashedOut && !crashed) {
          cashedOut = true;
          const win = Math.floor(ctxApi.getBet() * multiplier);
          ctxApi.awardWin(win, multiplier);
          SoundManager.play('win');
          draw();
        }
      };
      canvas.addEventListener('click', clickHandler);

      return {
        startRound: () => {
          if (flying || !ctxApi.trySpendBet()) return;
          flying = true; crashed = false; cashedOut = false; multiplier = 1.00;
          crashPoint = 1.0 + (Math.random() * Math.random() * 10); // Realistic crash distribution
          ctxApi.setBusy(true);
          
          const interval = setInterval(() => {
            if (!flying) { clearInterval(interval); return; }
            multiplier += 0.02 + (multiplier * 0.005);
            draw();
            if (multiplier >= crashPoint) {
              crashed = true; flying = false;
              ctxApi.setBusy(false); ctxApi.onRoundComplete();
              if (!cashedOut) SoundManager.play('lose');
              draw(); clearInterval(interval);
            }
          }, 50);
        },
        onExit: () => { canvas.removeEventListener('click', clickHandler); stage.removeChild(canvas); }
      };
    }
  },

  wheel: {
    mountGame(stage, ctxApi) {
      const canvas = document.createElement('canvas');
      canvas.width = 320; canvas.height = 320;
      stage.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      let spinning = false, angle = 0, velocity = 0;
      const segments = [
        { label: '০×', color: '#64748b', mult: 0 },
        { label: '২×', color: '#a855f7', mult: 2 },
        { label: '০.৫×', color: '#3b82f6', mult: 0.5 },
        { label: '৩×', color: '#f97316', mult: 3 },
        { label: '১×', color: '#22c55e', mult: 1 },
        { label: '৬×', color: '#facc15', mult: 6 }
      ];

      const draw = () => {
        ctx.clearRect(0, 0, 320, 320);
        const cx = 160, cy = 160, r = 150;
        const arc = (Math.PI * 2) / segments.length;
        
        segments.forEach((seg, i) => {
          ctx.beginPath(); ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, i * arc + angle, (i + 1) * arc + angle);
          ctx.fillStyle = seg.color; ctx.fill();
          ctx.strokeStyle = '#022c15'; ctx.lineWidth = 2; ctx.stroke();
          
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * arc + angle + arc / 2);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'right';
          ctx.fillText(seg.label, r - 15, 5); ctx.restore();
        });
        
        // Pointer
        ctx.beginPath(); ctx.moveTo(cx + r + 10, cy);
        ctx.lineTo(cx + r - 5, cy - 10); ctx.lineTo(cx + r - 5, cy + 10);
        ctx.fillStyle = '#EF4444'; ctx.fill();
      };
      draw();

      return {
        startRound: () => {
          if (spinning || !ctxApi.trySpendBet()) return;
          spinning = true; ctxApi.setBusy(true);
          velocity = 0.3 + Math.random() * 0.2;
          let ticks = 0;
          
          const animate = () => {
            if (!spinning) return;
            angle += velocity;
            velocity *= 0.985; // Friction
            
            // Tick sound
            const segIdx = Math.floor(((angle % (Math.PI*2)) / ((Math.PI*2)/segments.length)));
            if (Math.floor(angle * 10) % 5 === 0) { SoundManager.play('spin'); }
            
            draw();
            if (velocity < 0.002) {
              spinning = false;
              const finalAngle = angle % (Math.PI * 2);
              const segIdx = Math.floor(((Math.PI * 2) - finalAngle + (Math.PI/segments.length)) % (Math.PI * 2) / ((Math.PI * 2) / segments.length));
              const result = segments[segIdx % segments.length];
              
              const win = Math.floor(ctxApi.getBet() * result.mult);
              if (win > 0) { ctxApi.awardWin(win, result.mult); SoundManager.play(result.mult >= 3 ? 'jackpot' : 'win'); }
              else { SoundManager.play('lose'); }
              
              ctxApi.setBusy(false); ctxApi.onRoundComplete();
            } else {
              requestAnimationFrame(animate);
            }
          };
          requestAnimationFrame(animate);
        },
        onExit: () => { spinning = false; stage.removeChild(canvas); }
      };
    }
  }
};

// Fallback for other games
const fallbackGame = {
  mountGame(stage, ctxApi) {
    stage.innerHTML = '<div style="color:#facc15;text-align:center;padding:20px;"><h2>🚧</h2><p>এই গেমটি শীঘ্রই আসছে!</p></div>';
    return {
      startRound: () => {
        if (!ctxApi.trySpendBet()) return;
        ctxApi.setBusy(true);
        setTimeout(() => {
          ctxApi.setBusy(false); ctxApi.onRoundComplete();
          SoundManager.play('lose');
        }, 1000);
      },
      onExit: () => { stage.innerHTML = ''; }
    };
  }
};

export function getGameModule(gameId) {
  return GAME_MODULES[gameId] || fallbackGame;
}