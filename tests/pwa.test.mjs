import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("GAMEVERSE exposes an installable PWA manifest and app icon", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.name, "GAMEVERSE — ফ্রি আর্কেড গেম");
  assert.equal(manifest.short_name, "GAMEVERSE");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "./");
  assert.ok(manifest.icons.some((icon) => icon.sizes === "any" && icon.type === "image/svg+xml"));
  assert.match(read("index.html"), /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(read("public/gameverse-icon.svg"), /<svg[\s\S]*viewBox="0 0 512 512"/);
});

test("GAMEVERSE can prompt, dismiss, reopen, and suppress an installed-app prompt", () => {
  const app = read("src/main.js");
  assert.match(app, /beforeinstallprompt/);
  assert.match(app, /appinstalled/);
  assert.match(app, /GAMEVERSE_INSTALL_DISMISSED/);
  assert.match(app, /GAMEVERSE_INSTALL_COMPLETED/);
  assert.match(app, /gv-install-open/);
  assert.match(app, /showInstallDialog\(true\)/);
  assert.match(app, /navigator\.serviceWorker\.register\('\.\/sw\.js'/);
});

test("The service worker caches the app shell and the production build publishes root PWA files", () => {
  const worker = read("public/sw.js");
  const build = read("build.mjs");
  assert.match(worker, /addAll\(APP_SHELL\)/);
  assert.match(worker, /clients\.claim/);
  assert.match(build, /'manifest\.webmanifest', 'sw\.js'/);
});
