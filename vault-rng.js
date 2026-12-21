/* ==========================================================================
   MECEPY VAULT v2 — Silnik Kryptograficznego RNG (Rejection Sampling)
   Eksport globalny: window.VaultRng
   ========================================================================== */
(function () {
  'use strict';

  const UINT32_MAX_PLUS_1 = 4294967296; // 2^32
  const U32_BUF = new Uint32Array(2);

  function nextUint32() {
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(U32_BUF);
      return U32_BUF[0];
    }
    return Math.floor(Math.random() * UINT32_MAX_PLUS_1) >>> 0;
  }

  // Jednorodna liczba zmiennoprzecinkowa [0, 1) o pełnej 53-bitowej precyzji IEEE-754
  function random() {
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(U32_BUF);
      const hi = U32_BUF[0] >>> 5; // 27 bitów
      const lo = U32_BUF[1] >>> 6; // 26 bitów
      return (hi * 67108864 + lo) / 9007199254740992; // 2^53
    }
    return Math.random();
  }

  // Liczba całkowita z przedziału [min, max] z odrzucaniem modulo-bias (rejection sampling)
  function randomInt(min, max) {
    let lo = Math.floor(Number(min));
    let hi = Math.floor(Number(max));
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return 0;
    if (lo > hi) {
      const tmp = lo;
      lo = hi;
      hi = tmp;
    }
    const range = hi - lo + 1;
    if (range <= 1) return lo;

    if (range <= UINT32_MAX_PLUS_1) {
      const limit = Math.floor(UINT32_MAX_PLUS_1 / range) * range;
      let v = nextUint32();
      while (v >= limit) {
        v = nextUint32();
      }
      return lo + (v % range);
    }

    return lo + Math.floor(random() * range);
  }

  function randomFloat(min = 0, max = 1) {
    const lo = Number(min);
    const hi = Number(max);
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return 0;
    return lo + random() * (hi - lo);
  }

  // Precyzyjny test prawdopodobieństwa procentowego (0..100, np. 50.00 -> dokładnie 5000/10000)
  function rollPercent() {
    return randomInt(0, 9999) / 100;
  }

  function chance(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    if (clamped <= 0) return false;
    if (clamped >= 100) return true;
    return rollPercent() < clamped;
  }

  // Jednolity helper dla Upgradera — ten sam wzór dla symulacji i realnego rzutu
  function rollUpgrade(chancePct) {
    const cleanChance = Math.max(0, Math.min(100, Math.round((Number(chancePct) || 0) * 100) / 100));
    const roll = rollPercent();
    const won = cleanChance > 0 && roll < cleanChance;
    return { roll, chancePct: cleanChance, won };
  }

  function pickOne(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr[randomInt(0, arr.length - 1)];
  }

  function pickWeighted(items, weightFn) {
    if (!Array.isArray(items) || items.length === 0) return null;
    const getW = typeof weightFn === 'function' ? weightFn : (it) => (it && typeof it.weight === 'number' ? it.weight : 1);

    let total = 0;
    const weights = new Float64Array(items.length);
    for (let i = 0; i < items.length; i++) {
      const w = Number(getW(items[i], i));
      const safe = Number.isFinite(w) && w > 0 ? w : 0;
      weights[i] = safe;
      total += safe;
    }

    if (total <= 0) return pickOne(items);

    const target = random() * total;
    let acc = 0;
    for (let i = 0; i < items.length; i++) {
      acc += weights[i];
      if (target < acc) return items[i];
    }
    return items[items.length - 1];
  }

  function shuffle(arr) {
    const copy = Array.isArray(arr) ? arr.slice() : [];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = randomInt(0, i);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Float (czystość / zużycie) w stylu CS: 0.0001 (najczystszy) – 0.9999 (najbardziej zanieczyszczony)
  function rollItemFloat(min = 0.0001, max = 0.9999) {
    const lo = Math.max(0.0001, Math.min(0.9999, Number(min) || 0.0001));
    const hi = Math.max(lo, Math.min(0.9999, Number(max) || 0.9999));
    const raw = lo + random() * (hi - lo);
    return Math.round(raw * 10000) / 10000;
  }

  function generateUid(prefix = 'id') {
    const ts = Date.now().toString(36);
    const r1 = nextUint32().toString(36).padStart(7, '0');
    const r2 = (nextUint32() & 0xffff).toString(36).padStart(3, '0');
    return `${prefix}_${ts}_${r1}${r2}`;
  }

  function generateUuid() {
    if (window.VaultCrypto && typeof window.VaultCrypto.generateUuid === 'function') {
      return window.VaultCrypto.generateUuid();
    }
    const bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 16; i++) bytes[i] = randomInt(0, 255);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const h = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  // --- HELPERY MATEMATYCZNE DLA MINIGIER ---

  // Mines (Saper 5x5)
  function generateMinesBoard(boardSize = 25, mineCount = 3) {
    const size = Math.max(4, Math.floor(Number(boardSize) || 25));
    const mines = Math.max(1, Math.min(size - 1, Math.floor(Number(mineCount) || 3)));
    const indices = [];
    for (let i = 0; i < size; i++) indices.push(i);
    const shuffled = shuffle(indices);
    const mineIndices = shuffled.slice(0, mines).sort((a, b) => a - b);
    const mineSet = new Set(mineIndices);
    const board = [];
    for (let i = 0; i < size; i++) board.push(mineSet.has(i) ? 1 : 0);
    return { mineIndices, board };
  }

  function calculateMinesMultiplier(boardSize = 25, mineCount = 3, safeRevealed = 1, houseEdge = 0.06) {
    const size = Math.max(4, Math.floor(Number(boardSize) || 25));
    const mines = Math.max(1, Math.min(size - 1, Math.floor(Number(mineCount) || 3)));
    const safe = Math.max(0, Math.min(size - mines, Math.floor(Number(safeRevealed) || 0)));
    if (safe === 0) return 1.00;

    let prob = 1;
    for (let i = 0; i < safe; i++) {
      prob *= (size - mines - i) / (size - i);
    }
    if (prob <= 0) return 1.00;
    const raw = (1 - houseEdge) / prob;
    return Math.max(1.00, Math.floor(raw * 100) / 100);
  }

  // Crash — dokładny rozkład o oczekiwanym zwrocie (1 - houseEdge) bez podwójnego liczenia krawędzi
  function rollCrashPoint(houseEdge = 0.06, maxMult = 500) {
    const edge = Math.max(0.01, Math.min(0.2, Number(houseEdge) || 0.06));
    const cap = Math.max(2, Number(maxMult) || 500);
    const u = random();
    if (u < edge) return 1.00;
    const raw = (1 - edge) / (1 - u);
    const floored = Math.floor(raw * 100) / 100;
    return Math.max(1.01, Math.min(cap, floored));
  }

  // Plinko — symetryczny chód losowy
  function rollPlinkoPath(rows = 12) {
    const count = Math.max(4, Math.min(20, Math.floor(Number(rows) || 12)));
    const path = [];
    let bucketIndex = 0;
    for (let i = 0; i < count; i++) {
      const step = randomInt(0, 1);
      path.push(step);
      bucketIndex += step;
    }
    return { path, bucketIndex };
  }

  // Wieża Ryzyka (mod-tower.js)
  function generateTowerBoard(floors = 8, cols = 4, trapsPerFloor = 1) {
    const f = Math.max(3, Math.min(12, Math.floor(Number(floors) || 8)));
    const c = Math.max(2, Math.min(5, Math.floor(Number(cols) || 4)));
    const t = Math.max(1, Math.min(c - 1, Math.floor(Number(trapsPerFloor) || 1)));
    const rows = [];
    for (let i = 0; i < f; i++) {
      const idx = [];
      for (let j = 0; j < c; j++) idx.push(j);
      rows.push(shuffle(idx).slice(0, t).sort((a, b) => a - b));
    }
    return { floors: f, cols: c, trapsPerFloor: t, trapRows: rows };
  }

  function calculateTowerMultiplier(cols = 4, trapsPerFloor = 1, floorReached = 1, houseEdge = 0.06) {
    const c = Math.max(2, Math.floor(Number(cols) || 4));
    const t = Math.max(1, Math.min(c - 1, Math.floor(Number(trapsPerFloor) || 1)));
    const step = Math.max(0, Math.floor(Number(floorReached) || 0));
    if (step === 0) return 1.00;
    const safeProb = (c - t) / c;
    const raw = (1 - houseEdge) / Math.pow(safeProb, step);
    return Math.max(1.00, Math.floor(raw * 100) / 100);
  }

  // Kości (mod-dice.js) — wynik 0.00 – 99.99
  function rollDice() {
    return randomInt(0, 9999) / 100;
  }

  // Sejf (mod-safe.js) — 9 skrytek: 3 puste/alarm, 6 z nagrodami (albo konfiguracja per próg)
  function generateSafeVault(totalBoxes = 9, alarmCount = 3) {
    const total = Math.max(4, Math.floor(Number(totalBoxes) || 9));
    const alarms = Math.max(1, Math.min(total - 1, Math.floor(Number(alarmCount) || 3)));
    const idx = [];
    for (let i = 0; i < total; i++) idx.push(i);
    const alarmIndices = shuffle(idx).slice(0, alarms).sort((a, b) => a - b);
    return { totalBoxes: total, alarmIndices };
  }

  // Wbudowany test diagnostyczny rozkładu RNG (np. w konsoli przeglądarki)
  function selfTest(samples = 10000) {
    const n = Math.max(100, Math.min(200000, Math.floor(Number(samples) || 10000)));
    let wins50 = 0;
    let wins10 = 0;
    let sumFloat = 0;
    for (let i = 0; i < n; i++) {
      if (rollUpgrade(50).won) wins50++;
      if (rollUpgrade(10).won) wins10++;
      sumFloat += random();
    }
    return {
      samples: n,
      winRate50Pct: Math.round((wins50 / n) * 10000) / 100,
      winRate10Pct: Math.round((wins10 / n) * 10000) / 100,
      meanUniform: Math.round((sumFloat / n) * 10000) / 10000
    };
  }

  window.VaultRng = Object.freeze({
    random,
    randomInt,
    randomFloat,
    rollPercent,
    chance,
    rollUpgrade,
    pickOne,
    pickWeighted,
    shuffle,
    rollItemFloat,
    generateUid,
    generateUuid,
    generateMinesBoard,
    calculateMinesMultiplier,
    rollCrashPoint,
    rollPlinkoPath,
    generateTowerBoard,
    calculateTowerMultiplier,
    rollDice,
    generateSafeVault,
    selfTest
  });
})();
