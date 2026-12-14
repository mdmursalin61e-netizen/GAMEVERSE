# GAMEVERSE — Play. Explore. Enjoy.

A complete, responsive, **demo-only** gaming and entertainment website. GAMEVERSE is designed for free casual play and learning. It has no betting, gambling, payments, deposits, withdrawals, wallet, cash conversion, or financial integrations.

## Included

- Responsive green-and-gold arcade home page with five auto-rotating banners (5-second interval), an announcement strip, category shortcuts, cinematic feature banner, three-column game cards, fixed bottom navigation, search and filters.
- Demo profile, avatar selection, fictional experience points, levels, and achievements.
- Local game history and a fictional leaderboard.
- About, Help & FAQ, Privacy Policy, and Terms pages.
- Ten original skill-based arcade games with touch, mouse and keyboard controls: Flight Time Trial, Runway Landing, Turbo Street Racing, Penalty Strike, Hoop Shot Challenge, Precision Billiards, Neon Bubble Shooter, Neon Breaker, Gem Match 3 and Space Drift.
- Optional browser-local demo administration page at `#admin` for game title, description, and category edits.
- Accessible button labels, keyboard focus styles, reduced-motion support, empty states, and local save handling.

## Run on your computer

1. Install **Node.js LTS (version 20 or newer)** if it is not already installed: https://nodejs.org/
2. Extract the ZIP file.
3. Open the extracted `GAMEVERSE` folder in VS Code.
4. In VS Code, open **Terminal → New Terminal**.
5. Run:

```powershell
npm start
```

6. Open `http://localhost:5173` in your browser.

No `npm install` step is needed. The local server uses built-in Node.js modules only.

To create a production build locally:

```powershell
npm run build
```

To run the automated project checks:

```powershell
npm test
node --check src/main.js
```

GitHub Actions runs the build, syntax check, and tests for every push to `main` and every pull request.

The ready-to-publish website files will be created inside the `dist` folder. This build also uses built-in Node.js modules only.

## Publish on Render (static site)

This project includes `render.yaml` for a Render Static Site. When connecting the extracted project/repository to Render, use:

- **Service type:** Static Site
- **Build command:** `node build.mjs`
- **Publish directory:** `dist`

The included `render.yaml` already defines these settings.

The site is static and does not need a database or server. Do not add payment services, financial APIs, wallets, or betting features.

## Demo data and privacy

Profile name, avatar, demo XP, badges, game scores, and session history are kept in the browser's `localStorage`. This version does not send those values to a backend. Clearing this browser's site data may reset the local demo profile. The leaderboard includes clearly fictional sample players.

## Important product boundary

All points, scores, levels, badges, and leaderboard positions are fictional, non-transferable, and have no cash value. Every game is a free skill-based flight, racing, sports, table, arcade or puzzle challenge. No game accepts stakes or offers prizes.

## Project structure

```text
GAMEVERSE/
├── index.html
├── package.json
├── render.yaml
├── server.mjs
├── build.mjs
├── README.md
├── public/
│   └── favicon.svg
└── src/
    ├── main.js
    └── styles.css
```
