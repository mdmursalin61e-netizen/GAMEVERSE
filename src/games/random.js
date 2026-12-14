export function randFloat() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 4294967296;
}

export function randInt(min, max) {
  return Math.floor(randFloat() * (max - min + 1)) + min;
}

export function pickWeighted(entries) {
  const total = entries.reduce((s, e) => s + (e.weight || 1), 0);
  let r = randFloat() * total;
  for (const item of entries) {
    r -= (item.weight || 1);
    if (r <= 0) return item;
  }
  return entries[entries.length - 1];
}

const BN = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
export function bnNum(n) {
  return Math.floor(n).toLocaleString('en-US').replace(/\d/g, d => BN[Number(d)]);
}
export function bnFixed(n, d = 2) {
  return Number(n).toFixed(d).replace(/\d/g, ch => BN[Number(ch)]);
}

export function runMillionSpinAudit(lucky7Entries) {
  const N = 1_000_000;
  const totalW = lucky7Entries.reduce((s, x) => s + x.weight, 0);
  const cum = [];
  let acc = 0;
  for (const x of lucky7Entries) {
    acc += x.weight;
    cum.push({ cum: acc, mult: x.mult });
  }
  const pick = () => {
    const r = Math.random() * totalW;
    for (let i = 0; i < cum.length; i++) if (r < cum[i].cum) return cum[i].mult;
    return 0;
  };
  let ret = 0;
  for (let i = 0; i < N; i++) {
    const m1 = pick(), m2 = pick(), m3 = pick();
    if (m1 > 0 && m1 === m2 && m2 === m3) ret += m1;
  }
  return ((ret / N) * 100).toFixed(2);
}