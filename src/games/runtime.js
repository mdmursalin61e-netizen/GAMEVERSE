import { START_POINTS } from './config.js';
import { CoinShower } from './draw.js';

const KEY = 'GAMEVERSE_DEMO_STORE_V2';
const shower = new CoinShower(document.getElementById('fx-canvas'));

class RuntimeStore {
  constructor() {
    this.state = this.load();
    this.subs = new Set();
    this.audioCtx = null;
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
          sound: p.sound !== false
        };
      }
    } catch (_) {}
    return { points: START_POINTS, favorites: ['cards', 'flight'], best: {}, sound: true };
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

  spend(amt) {
    if (amt <= 0) return true;
    if (this.state.points < amt) return false;
    this.state.points = Math.max(0, Math.round(this.state.points - amt));
    this.save();
    return true;
  }

  credit(amt, gameId = null, mult = 0) {
    if (amt > 0) {
      this.state.points = Math.round(this.state.points + amt);
      if (gameId) {
        this.state.best[gameId] = Math.max(this.state.best[gameId] || 0, Math.round(amt));
      }
      this.save();
    }
    if (mult >= 50) {
      this.beep(880, 0.22);
      shower.launch(90, `মহাজয় ${Math.round(amt)} পয়েন্ট!`);
    } else if (mult >= 10) {
      this.beep(660, 0.16);
      shower.launch(45);
    } else if (amt > 0) {
      this.beep(523, 0.09);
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

  isFav(id) { return this.state.favorites.includes(id); }

  toggleSound() {
    this.state.sound = !this.state.sound;
    this.save();
    return this.state.sound;
  }

  beep(freq = 600, dur = 0.06, type = 'triangle') {
    if (!this.state.sound) return;
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.audioCtx = new AC();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') this.audioCtx.resume();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const o = this.audioCtx.createOscillator();
      const g = this.audioCtx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g); g.connect(this.audioCtx.destination);
      o.start(now); o.stop(now + dur);
    } catch (_) {}
  }
}

export const runtime = new RuntimeStore();