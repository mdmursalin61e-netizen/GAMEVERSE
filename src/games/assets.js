const cache = new Map();

function safeAssetName(name) {
  const value = String(name || "").trim();
  if (!/^[a-z0-9-]+$/i.test(value)) throw new TypeError("PNG asset-এর নাম শুধু অক্ষর, সংখ্যা ও hyphen হতে পারবে।");
  return value;
}

export function loadOptionalPNG(name) {
  const safeName = safeAssetName(name);
  if (cache.has(safeName)) return cache.get(safeName);
  const promise = new Promise((resolve) => {
    if (typeof Image === "undefined") { resolve(null); return; }
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = `/public/assets/${safeName}.png`;
  });
  cache.set(safeName, promise);
  return promise;
}

export function drawOptionalPNG(ctx, image, x, y, width, height, fallback) {
  if (image && image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, x, y, width, height);
    return true;
  }
  if (typeof fallback === "function") fallback(ctx, x, y, width, height);
  return false;
}

export function clearOptionalPNGCache() {
  cache.clear();
}
