import { START_POINTS } from './config.js';

const STORAGE_KEY = 'gv_demo_state_v2';

export const runtime = {
  state: { points: START_POINTS, best: {}, favs: [] },
  
  init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { this.state = { ...this.state, ...JSON.parse(saved) }; } catch(e) {}
    }
  },
  
  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.onChange(this.state);
  },
  
  get points() { return this.state.points; },
  
  spend(amount) {
    if (this.state.points >= amount) {
      this.state.points -= amount;
      this.save();
      return true;
    }
    return false;
  },
  
  credit(amount, gameId, mult) {
    this.state.points += amount;
    if (!this.state.best[gameId] || amount > this.state.best[gameId]) {
      this.state.best[gameId] = amount;
    }
    this.save();
  },
  
  resetPoints() {
    this.state.points = START_POINTS;
    this.save();
  },
  
  isFav(gameId) { return this.state.favs.includes(gameId); },
  
  toggleFav(gameId) {
    if (this.isFav(gameId)) {
      this.state.favs = this.state.favs.filter(id => id !== gameId);
    } else {
      this.state.favs.push(gameId);
    }
    this.save();
  },
  
  onChange: (state) => {}
};

runtime.init();