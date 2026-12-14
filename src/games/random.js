const UINT32_RANGE = 0x1_0000_0000;

function cryptoSource() {
  const source = globalThis.crypto;
  if (!source || typeof source.getRandomValues !== "function") {
    throw new Error("নিরাপদ র‍্যান্ডম ফলাফলের জন্য HTTPS বা localhost-এ গেম চালাও।");
  }
  return source;
}

export function randomUint32() {
  const value = new Uint32Array(1);
  cryptoSource().getRandomValues(value);
  return value[0];
}

export function randomFloat() {
  return randomUint32() / UINT32_RANGE;
}

export function randomInt(min, max) {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || max < min) {
    throw new RangeError("randomInt-এর সীমা সঠিক নয়।");
  }
  const span = max - min + 1;
  if (span > UINT32_RANGE) throw new RangeError("randomInt-এর পরিসর অনেক বড়।");
  const limit = Math.floor(UINT32_RANGE / span) * span;
  let value;
  do { value = randomUint32(); } while (value >= limit);
  return min + (value % span);
}

export function randomChoice(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new RangeError("খালি তালিকা থেকে র‍্যান্ডম বাছাই করা যাবে না।");
  }
  return items[randomInt(0, items.length - 1)];
}

export function secureShuffle(items) {
  if (!Array.isArray(items)) throw new TypeError("Shuffle-এর জন্য array লাগবে।");
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
