// Candidate point-of-interest names for one system, from its portal address.
// Which name belongs to which kind of signal is not known, so these are only
// ever offered as typing suggestions, never shown as facts.
import { generateName } from './generator.js?v=20261223';
import { PRNG } from './prng.js?v=20261223';

const M = (1n << 64n) - 1n, L = 0xffffffffn, A = 0x5a76f899n;
const fmix = x => { x ^= x >> 33n; x = x * 0x64dd81482cbd31d7n & M; x ^= x >> 33n; x = x * 0xe36aa5c613612997n & M; return x ^ (x >> 33n); };
const start = s => { let lo = s & L; const hi = (((lo >> 16n) | (lo << 16n)) ^ (s >> 32n) ^ lo) & L; if (!lo) lo = 1n; return (hi << 32n) | lo; };
const step = x => ((x & L) * A + (x >> 32n)) & M;
const cap = w => w.replace(/(^|-)([a-z])/g, (m, a, b) => a + b.toUpperCase());
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX'];

function words(letterMap, seed) {
  const r = new PRNG(start(fmix(seed)));
  const w = [[7, 4, 8], [5, 4, 5], [7, 6, 10]].map(([a, b, c]) => cap(generateName(letterMap, r, a, b, c)));
  return { w, n: ROMAN[r.random(18) + 2] };
}

function ship(letterMap, seed) {
  let s = start(fmix(seed));
  const next = () => { s = step(s); return s & L; };
  if (next() & 1n) next();
  next();
  const len = Number(next() >> 30n) + 5;
  const r = new PRNG(s);
  const w = cap(generateName(letterMap, r, 5, 5, len));
  s = r.seed;
  return { w, n: ROMAN[Number(next() * 18n >> 32n) + 2] };
}

// Returns [{word, num}] for the system at this galaxy index and 12-character portal address.
export function poiNameList(letterMap, galaxy, address) {
  const pc = BigInt('0x' + address);
  const ua = ((((((pc >> 32n) & 0xfffn) << 8n) | BigInt(galaxy)) << 32n) | (pc & L));
  let a = step(start(fmix(ua)));
  const out = [], seen = new Set();
  const add = (word, num) => { const k = word + ' ' + num; if (!seen.has(k)) { seen.add(k); out.push({ word, num }); } };
  for (let k = 1; k <= 99; k++) {
    const b = step(a);
    if (k % 2) {
      const seed = fmix(((b & L) << 32n) | (a & L));
      const s = ship(letterMap, seed), t = words(letterMap, seed);
      add(s.w, s.n);
      t.w.forEach(w => add(w, t.n));
    }
    a = b;
  }
  return out;
}
