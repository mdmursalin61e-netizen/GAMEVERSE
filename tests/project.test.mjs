import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const app = read('src/main.js');
const pkg = JSON.parse(read('package.json'));
const blueprint = read('render.yaml');

test('ten original free mini games are present and wired to gameplay', () => {
  const ids = [...app.matchAll(/\{ id: '([a-z-]+)', title:/g)].map((match) => match[1]);
  assert.deepEqual(ids, ['color', 'number', 'reflex', 'memory', 'quiz', 'word', 'pattern', 'maze', 'bubble', 'shape']);
  const gameRoute = app.split('\n').find((line) => line.includes("else if (state.phase === 'playing')")) || '';
  for (const id of ids.slice(0, -1)) {
    assert.ok(gameRoute.includes("id === '" + id + "'"), 'missing game renderer for ' + id);
  }
  assert.ok(gameRoute.endsWith('shapeGame();'), 'Shape Logic renderer must be the final game fallback');
  for (const title of ['Gem Match Quest', 'Number Puzzle', 'Sky Pilot Dash', 'Memory Match', 'Quick Quiz', 'Word Scramble', 'Pattern Recall', 'Maze Escape', 'Number Bubbles', 'Shape Logic']) {
    assert.ok(app.includes(title), 'missing game title: ' + title);
  }
  assert.doesNotMatch(app, /Lucky Color Challenge|Spin the Wheel|spin-wheel|finish-wheel|cashout|wager/i);
});
test('all required navigation pages are registered', () => {
  for (const route of ['home', 'games', 'profile', 'history', 'leaderboard', 'about', 'help', 'privacy', 'terms', 'admin']) {
    assert.ok(app.includes(`${route}:`) || app.includes(`['${route}'`), `missing route: ${route}`);
  }
});

test('demo-only disclosures are present in the shared and game interfaces', () => {
  assert.match(app, /DEMO ONLY/);
  assert.match(app, /জনপ্রিয় গেম/);
  assert.match(app, /data-game-art=/);
  assert.match(app, /NO REAL MONEY • NO PAYMENTS • FREE ENTERTAINMENT/);
  assert.match(app, /function gameHeader/);
  assert.match(app, /Fictional points used only for your in-browser progress/);
  assert.match(app, /have no monetary value/);
});

test('browser state is normalized and user-controlled text is escaped', () => {
  assert.match(app, /function loadState\(\)/);
  assert.match(app, /validAchievements/);
  assert.match(app, /validCategories/);
  assert.match(app, /const safe = \(value\)/);
  assert.match(app, /safe\(entry\.avatar\)/);
  assert.match(app, /safe\(data\.profile\.username\)/);
});

test('game timers are scoped to the current round', () => {
  assert.match(app, /roundToken/);
  assert.match(app, /state\.reflexTimer = setInterval/);
  assert.match(app, /state\.memoryTimer = setTimeout/);
  assert.match(app, /state\.roundToken !== roundToken/);
});

test('the app does not call external network or payment APIs', () => {
  assert.doesNotMatch(app, /\bfetch\s*\(|new\s+XMLHttpRequest|new\s+WebSocket/);
  assert.doesNotMatch(app, /stripe\.com|paypal\.com|razorpay\.com|bkash\.com|nagad\.com/i);
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test('production build and Render publish directory are configured', () => {
  assert.equal(pkg.scripts.build, 'node build.mjs');
  assert.equal(pkg.scripts.test, 'node --test');
  assert.match(blueprint, /runtime:\s*static/);
  assert.match(blueprint, /staticPublishPath:\s*\.\/dist|staticPublishPath:\s*dist/);
});
