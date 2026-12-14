import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const app = read('src/main.js');
const css = read('src/styles.css');
const html = read('index.html');
const pkg = JSON.parse(read('package.json'));
const blueprint = read('render.yaml');

const gameIds = ['flight', 'landing', 'racing', 'football', 'basketball', 'pool', 'bubble', 'brick', 'gem', 'space'];
const gameAssets = ['flight', 'landing', 'racing', 'football', 'basketball', 'pool', 'bubble', 'brick', 'gem', 'space'];

test('ten skill-based games are catalogued and route to the canvas gameplay screen', () => {
  const ids = [...app.matchAll(/\{ id: '([a-z-]+)', title:/g)].map((match) => match[1]);
  assert.deepEqual(ids, gameIds);
  assert.match(app, /function canvasGame\(game\)/);
  assert.match(app, /function createArcadeEngine\(id\)/);
  assert.match(app, /function updateArcade\(e,dt\)/);
  assert.match(app, /function drawArcade\(e\)/);
  assert.match(app, /function mountArcadeCanvas\(\)/);
  assert.match(app, /else if \(state\.phase === 'playing'\) content = canvasGame\(game\)/);
  assert.match(app, /function arcadeShoot\(engine\)/);
  for (const id of gameIds) assert.ok(app.includes("id: '" + id + "'"), 'missing catalog entry ' + id);
});

test('five slides rotate automatically every five seconds and have manual controls', () => {
  assert.match(app, /const HOME_SLIDES = \[/);
  assert.equal((app.match(/tag: '(?:PILOT|RACING|SPORTS|COURT|TABLE) SERIES'/g) || []).length, 5);
  assert.match(app, /setInterval\(\(\) => \{/);
  assert.match(app, /}, 5000\)/);
  assert.match(app, /slide-next/);
  assert.match(app, /slide-prev/);
  assert.match(app, /slide-to/);
  assert.match(css, /\.hero-carousel/);
  assert.match(css, /\.carousel-indicators/);
});

test('original banner and game artwork files are included', () => {
  for (const name of ['flight','racing','football','basketball','pool']) {
    assert.ok(fs.existsSync(path.join(root, 'public', 'assets', 'banner-' + name + '.svg')), 'missing banner ' + name);
  }
  for (const name of gameAssets) {
    assert.ok(fs.existsSync(path.join(root, 'public', 'games', name + '.svg')), 'missing game art ' + name);
  }
});

test('responsive green arcade navigation and three-column cards are styled', () => {
  assert.match(css, /\.quick-category-row/);
  assert.match(css, /\.spotlight-banner/);
  assert.match(css, /\.mobile-nav/);
  assert.match(css, /grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /#arcade-canvas/);
  assert.match(html, /theme-color" content="#087b49"/);
});

test('demo-only disclosures remain visible and no monetary mechanics are implemented', () => {
  assert.match(app, /DEMO ONLY/);
  assert.match(app, /NO REAL MONEY • NO PAYMENTS • FREE ENTERTAINMENT/);
  assert.match(app, /scores have no cash value/i);
  assert.doesNotMatch(app, /cashout|wager|deposit|withdrawal|payout|bettingOdds/i);
  assert.doesNotMatch(app, /stripe\.com|paypal\.com|razorpay\.com|bkash\.com|nagad\.com/i);
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test('older demo history is retained without reintroducing removed games in the catalog', () => {
  assert.match(app, /typeof item\.gameId === 'string' && \/\^\[a-z-\]/);
  assert.match(app, /আগের ডেমো গেম/);
  assert.doesNotMatch(app, /Spin the Wheel|Lucky Color Challenge|Word Scramble|Pattern Recall/);
});

test('profile, history, help, policy and local admin pages remain available', () => {
  for (const route of ['home', 'games', 'profile', 'history', 'leaderboard', 'about', 'help', 'privacy', 'terms', 'admin']) {
    assert.ok(app.includes(route + ':') || app.includes("['" + route + "'"), 'missing page ' + route);
  }
});

test('production build and Render publish directory are configured', () => {
  assert.equal(pkg.scripts.build, 'node build.mjs');
  assert.equal(pkg.scripts.test, 'node --test');
  assert.match(blueprint, /runtime:\s*static/);
  assert.match(blueprint, /staticPublishPath:\s*\.\/dist|staticPublishPath:\s*dist/);
});
