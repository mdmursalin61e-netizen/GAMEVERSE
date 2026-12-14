export const randFloat = () => Math.random();
export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export function bnNum(n) {
  return Number(n).toLocaleString('bn-BD', { maximumFractionDigits: 0 });
}
export function bnFixed(n, d) {
  return Number(n).toLocaleString('bn-BD', { minimumFractionDigits: d, maximumFractionDigits: d });
}

export function weightedRandom(weights) {
  const total = weights.reduce((sum, item) => sum + item.weight, 0);
  let random = Math.random() * total;
  for (const item of weights) {
    if (random < item.weight) return item;
    random -= item.weight;
  }
  return weights[weights.length - 1];
}

export function runMillionSpinAudit(weights) {
  let totalBet = 0;
  let totalWin = 0;
  const spins = 100000;
  for (let i = 0; i < spins; i++) {
    totalBet += 10;
    const r1 = weightedRandom(weights);
    const r2 = weightedRandom(weights);
    const r3 = weightedRandom(weights);
    if (r1.id === r2.id && r2.id === r3.id) {
      totalWin += 10 * r1.mult;
    }
  }
  return (totalWin / totalBet) * 100;
}