// Deterministic seeded randomness (mulberry32) so screenshots and tests reproduce.
export class RNG {
  constructor(seed = 1) {
    this.state = (seed >>> 0) || 1;
  }
  next() {
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + this.next() * (b - a); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  chance(p) { return this.next() < p; }
  // Weighted pick: items with numeric weights from weightFn.
  weighted(items, weightFn) {
    let total = 0;
    for (const it of items) total += Math.max(0, weightFn(it));
    if (total <= 0) return items[0];
    let roll = this.next() * total;
    for (const it of items) {
      roll -= Math.max(0, weightFn(it));
      if (roll <= 0) return it;
    }
    return items[items.length - 1];
  }
}

export function seedFromQuery(qs, fallback = 7) {
  const s = Number(qs.get('seed'));
  return Number.isFinite(s) && s > 0 ? Math.floor(s) : fallback;
}
