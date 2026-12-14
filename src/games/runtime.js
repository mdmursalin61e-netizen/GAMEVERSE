import { ARCADE_CONFIG } from "./config.js";



export function createCanvasRuntime(canvas, game, options = {}) {
  if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("গেম ক্যানভাস পাওয়া যায়নি।");
  if (!game || typeof game.draw !== "function" || typeof game.update !== "function") throw new TypeError("গেম মডিউলে draw ও update থাকা দরকার।");

  const LOGICAL_WIDTH = Number(game.canvasSize?.width) || ARCADE_CONFIG.canvas.width;
  const LOGICAL_HEIGHT = Number(game.canvasSize?.height) || ARCADE_CONFIG.canvas.height;
  const maxDevicePixelRatio = ARCADE_CONFIG.canvas.maxDevicePixelRatio;
  const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
  if (!ctx) throw new Error("এই ব্রাউজারে Canvas 2D চালু করা যায়নি।");

  let active = true;
  let paused = false;
  let frameId = 0;
  let previousTime = 0;
  let elapsed = 0;
  let pointerHeld = false;
  let observer = null;
  let width = 0;
  let height = 0;

  const listeners = [];
  const listen = (target, event, handler, settings) => {
    target.addEventListener(event, handler, settings);
    listeners.push(() => target.removeEventListener(event, handler, settings));
  };

  function resize() {
    if (!active) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(maxDevicePixelRatio, Math.max(1, Number(globalThis.devicePixelRatio) || 1));
    width = Math.max(1, Math.round(rect.width * dpr));
    height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(width / LOGICAL_WIDTH, 0, 0, height / LOGICAL_HEIGHT, 0, 0);
    if (!paused) draw();
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, (event.clientX - rect.left) * LOGICAL_WIDTH / rect.width)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, (event.clientY - rect.top) * LOGICAL_HEIGHT / rect.height)),
    };
  }

  function draw() {
    if (!active || !width || !height) return;
    try { game.draw(ctx); return true; }
    catch (error) { options.onError?.(error); destroy(); return false; }
  }

  function frame(time) {
    if (!active || paused) return;
    const baseDt = previousTime ? Math.min(0.05, Math.max(0, (time - previousTime) / 1000)) : 1 / 60;
    previousTime = time;
    const requestedScale = Number(options.timeScale?.() ?? 1);
    const dt = baseDt * Math.max(0.5, Math.min(2, Number.isFinite(requestedScale) ? requestedScale : 1));
    elapsed += dt;

    try {
      game.update(dt, elapsed);
      if (!draw() || !active) return;
      const snapshot = {
        score: Math.max(0, Math.round(Number(game.score) || 0)),
        elapsed,
        status: String(game.status || ""),
        complete: Boolean(game.complete),
      };
      options.onFrame?.(snapshot);

      if (snapshot.complete) {
        active = false;
        options.onComplete?.({ ...snapshot, summary: String(game.summary || "রাউন্ড সম্পন্ন হয়েছে।") });
        cleanup();
        return;
      }
    } catch (error) {
      options.onError?.(error);
      destroy();
      return;
    }
    frameId = requestAnimationFrame(frame);
  }

  function onPointerDown(event) {
    if (!active || paused) return;
    event.preventDefault();
    pointerHeld = true;
    try { canvas.setPointerCapture?.(event.pointerId); } catch {}
    canvas.focus({ preventScroll: true });
    const point = pointFromEvent(event);
    game.pointer?.(point.x, point.y, event);
    draw();
  }

  function onPointerMove(event) {
    if (!active || paused || (!pointerHeld && event.pointerType !== "mouse")) return;
    const point = pointFromEvent(event);
    game.move?.(point.x, point.y, event);
  }

  function onPointerUp() { pointerHeld = false; }

  function onKeyDown(event) {
    if (!active || paused) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
    game.key?.(event.key, event);
  }

  function cleanup() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    observer?.disconnect();
    observer = null;
    while (listeners.length) listeners.pop()();
    pointerHeld = false;
  }

  function destroy() {
    if (!active && !observer && listeners.length === 0) return;
    active = false;
    cleanup();
  }

  function pause() {
    if (!active || paused) return;
    paused = true;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    previousTime = 0;
    options.onPause?.(true);
  }

  function resume() {
    if (!active || !paused) return;
    paused = false;
    previousTime = 0;
    options.onPause?.(false);
    frameId = requestAnimationFrame(frame);
  }

  listen(canvas, "pointerdown", onPointerDown);
  listen(canvas, "pointermove", onPointerMove);
  listen(canvas, "pointerup", onPointerUp);
  listen(canvas, "pointercancel", onPointerUp);
  listen(canvas, "keydown", onKeyDown);
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
  } else {
    listen(globalThis, "resize", resize, { passive: true });
  }

  resize();
  frameId = requestAnimationFrame(frame);

  return {
    pause,
    resume,
    destroy,
    get isActive() { return active; },
    get isPaused() { return paused; },
    get elapsed() { return elapsed; },
  };
}
