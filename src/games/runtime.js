import { START_POINTS } from './config.js';
import { CoinShower } from './draw.js';

const KEY = 'GAMEVERSE_DEMO_STORE_MASTER';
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
  spend(amt) {
    if (amt <= 0) return true;
    if (this.state.points < amt) return false;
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
    if (mult >= 50) { this.playFanfare('mega'); shower.launch(55, `মহাজয় ${Math.round(amt)} পয়েন্ট!`); }
    else if (mult >= 10) { this.playFanfare('big'); shower.launch(32); }
    else if (amt > 0) { this.playFanfare('win'); }
  }
  resetPoints() { this.state.points = START_POINTS; this.save(); }
  toggleFav(id) {
    const i = this.state.favorites.indexOf(id);
    if (i >= 0) this.state.favorites.splice(i, 1);
    else this.state.favorites.push(id);
    this.save();
  }
  isFav(id) { return this.state.favorites.includes(id); }
  toggleSound() { this.state.sound = !this.state.sound; this.save(); return this.state.sound; }

  ensureCtx() {
    if (!this.state.sound) return null;
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.audioCtx = new AC();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') this.audioCtx.resume();
      return this.audioCtx;
    } catch (_) {
      return null;
    }
  }

  beep(freq = 600, dur = 0.06, type = 'triangle', vol = 0.11, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + dur);
    } catch (_) {}
  }

  playFanfare(kind = 'win') {
    if (!this.state.sound) return;
    const notes = kind === 'mega'
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : kind === 'big'
      ? [523.25, 659.25, 783.99, 1046.5]
      : [523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      setTimeout(() => this.beep(f, 0.11, 'triangle', 0.12), idx * 65);
    });
  }

  playSfx(fx) {
    switch (fx) {
      case 'spin': this.beep(340, 0.05, 'triangle', 0.08, 480); break;
      case 'stop': this.beep(240, 0.06, 'sine', 0.12, 140); break;
      case 'cascade': this.beep(720, 0.07, 'sine', 0.1, 980); break;
      case 'shoot': this.beep(880, 0.05, 'sawtooth', 0.07, 260); break;
      case 'hit': this.beep(640, 0.08, 'triangle', 0.12, 920); break;
      case 'gem': this.beep(980, 0.07, 'sine', 0.1, 1320); break;
      case 'bomb': this.beep(150, 0.24, 'sawtooth', 0.16, 48); break;
      case 'tick': this.beep(1040, 0.022, 'triangle', 0.07); break;
      case 'launch': this.beep(320, 0.18, 'sawtooth', 0.08, 760); break;
      case 'crash': this.beep(165, 0.28, 'sawtooth', 0.16, 52); break;
      case 'punch': this.beep(210, 0.12, 'square', 0.1, 75); break;
      default: this.beep(600, 0.06, 'triangle', 0.1);
    }
  }
}
export const runtime = new RuntimeStore();