export interface Rng {
  next(): number;
}

export const mathRandom: Rng = {
  next() {
    return Math.random();
  },
};

function hashSeed(seed: number | string): number {
  if (typeof seed === 'number') {
    return seed >>> 0;
  }
  // FNV-1a 32-bit
  let hash = 2_166_136_261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
}

/**
 * Cria um gerador pseudoaleatório determinístico (Mulberry32) a partir de uma seed numérica ou string.
 */
export function createSeededRng(seed: number | string): Rng {
  let state = hashSeed(seed);
  return {
    next() {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
    },
  };
}

export function randomInt(min: number, max: number, rng: Rng = mathRandom): number {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return Math.floor(rng.next() * (hi - lo + 1)) + lo;
}
