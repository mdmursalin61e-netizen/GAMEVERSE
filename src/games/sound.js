export const SoundManager = {
  ctx: null,
  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  play(type) {
    if (!this.ctx) this.init();
    const t = this.ctx.currentTime;
    const playTone = (freq, type, dur, vol = 0.1, delay = 0) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, t + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, t + delay + dur);
      osc.start(t + delay); osc.stop(t + delay + dur);
    };
    if (type === 'click') playTone(600, 'sine', 0.08, 0.1);
    else if (type === 'win') { playTone(523.25, 'triangle', 0.3, 0.15, 0); playTone(659.25, 'triangle', 0.3, 0.15, 0.1); playTone(783.99, 'triangle', 0.3, 0.15, 0.2); }
    else if (type === 'lose') { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.connect(g); g.connect(this.ctx.destination); o.type = 'sawtooth'; o.frequency.setValueAtTime(200, t); o.frequency.linearRampToValueAtTime(100, t + 0.3); g.gain.setValueAtTime(0.1, t); g.gain.linearRampToValueAtTime(0.01, t + 0.3); o.start(t); o.stop(t + 0.3); }
    else if (type === 'spin') playTone(150, 'square', 0.05, 0.05);
    else if (type === 'jackpot') { [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => playTone(f, 'sine', 0.5, 0.2, i * 0.08)); }
  }
};