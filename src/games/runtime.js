import { START_POINTS } from './config.js';
import { CoinShower } from './draw.js';

const KEY = 'GAMEVERSE_DEMO_STORE_V4';
const shower = new CoinShower(document.getElementById('fx-canvas'));

class RuntimeStore {
  constructor() {
    this.state = this.load();
    this.subs = new Set();
    this.audioCtx = null;
    this.cycleCount = 0;
  }
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          points: typeof p.points === 'number' ? p.points : START_POINTS,
          favorites: Array.isArray(p.favorites) ? p.favorites : ['cards', 'flight'],
          best: p.best || {},
          plays: typeof p.plays === 'number' ? p.plays : 0,
          sound: p.sound !== false
        };
      }
    } catch (_) {}
    return { points: START_POINTS, favorites: ['cards', 'flight'], best: {}, plays: 0, sound: true };
  }
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (_) {}
    this.subs.forEach(fn => fn(this.state));
  }
  onChange(fn) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
  get points() { return this.state.points; }
  nextCycleIndex() {
    this.cycleCount = (this.cycleCount % 10) + 1;
    return this.cycleCount;
  }
  spend(amt) {
    if (amt <= 0) return true;
    if (this.state.points < amt) {
      this.state.points = START_POINTS;
    }
    this.state.points = Math.max(0, Math.round(this.state.points - amt));
    this.state.plays = (this.state.plays || 0) + 1;
    this.save();
    return true;
  }
  credit(amt, gameId = null, mult = 0) {
    if (amt > 0) {
      this.state.points = Math.round(this.state.points + amt);
      if (gameId) this.state.best[gameId] = Math.max(this.state.best[gameId] || 0, Math.round(amt));
      this.save();
    }
    if (mult >= 20) {
      this.playFanfare('mega');
      shower.launch(48, `বড় ডেমো জয় ${Math.round(amt)}!`);
    } else if (mult >= 5) {
      this.playFanfare('big');
      shower.launch(24);
    } else if (amt > 0) {
      this.playFanfare('win');
    }
  }
  resetPoints() {
    this.state.points = START_POINTS;
    this.save();
  }
  toggleFav(id) {
    const i = this.state.favorites.indexOf(id);
    if (i >= 0) this.state.favorites.splice(i, 1);
    else this.state.favorites.push(id);
    this.save();
  }
  playFanfare(type = 'win') {
    if (!this.state.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this.audioCtx) this.audioCtx = new Ctx();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      const notes = type === 'mega' ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'big' ? [440, 554.37, 659.25, 880]
        : [523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const t0 = this.audioCtx.currentTime + idx * 0.08;
        gain.gain.setValueAtTime(0.05, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.16);
      });
    } catch (_) {}
  }
}

export const runtime = new RuntimeStore();