/* ==========================================================================
   MECEPY VAULT — Moduł 3/10: Kryptograficzne RNG, generator dropów i RTP
   Eksport: window.VaultModules.Rng
   Zależności: brak (opcjonalnie przyjmuje konfigurację z VaultModules.Catalog)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  // Progi jakości Float (0.0001 – 0.9999).
  // Wartość oczekiwana (EV) mnożnika = 0.9995 (nie powoduje inflacji walut,
  // a trafienie ultra-niskiego Float daje realną premię kolekcjonerską).
  const FLOAT_TIERS = [
    { id: 'pristine', max: 0.005, mult: 1.50 }, // 0.5%  -> +50%
    { id: 'mint',     max: 0.025, mult: 1.25 }, // 2.0%  -> +25%
    { id: 'clean',    max: 0.125, mult: 1.10 }, // 10.0% -> +10%
    { id: 'standard', max: 0.775, mult: 1.00 }, // 65.0% -> baza
    { id: 'worn',     max: 1.000, mult: 0.92 }  // 22.5% -> -8%
  ];

  // Domyślne warianty wykończenia (spójne z kluczami w vault-i18n.js).
  // EV mnożnika wykończenia = 1.12175 (uwzględniane przez verifyContainerRtp).
  const DEFAULT_FINISHES = [
    { id: 'standard', weight: 84.0, mult: 1.00, shardMult: 1.0 },
    { id: 'foil',     weight: 10.5, mult: 1.45, shardMult: 1.5 },
    { id: 'holo',     weight: 4.5,  mult: 2.10, shardMult: 2.2 },
    { id: 'gold',     weight: 1.0,  mult: 3.50, shardMult: 3.8 }
  ];

  const UINT32_MAX = 0x100000000; // 2^32

  // --- PODSTAWOWE KRYPTOGRAFICZNE RNG ---
  function randomUint32() {
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0];
    }
    return Math.floor(Math.random() * UINT32_MAX) >>> 0;
  }

  // Liczba zmiennoprzecinkowa z przedziału [0, 1) o 53-bitowej precyzji
  function randomFloat() {
    const hi = randomUint32() >>> 5; // 27 bitów
    const lo = randomUint32() >>> 6; // 26 bitów
    return (hi * 67108864 + lo) / 9007199254740992; // 2^26, 2^53
  }

  // Całkowita z przedziału [min, max] (obie strony włącznie) bez biasu modulo
  function randomInt(min, max) {
    let lo = Math.ceil(Number(min));
    let hi = Math.floor(Number(max));
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return 0;
    if (lo > hi) {
      const tmp = lo;
      lo = hi;
      hi = tmp;
    }
    const range = hi - lo + 1;
    if (range <= 1) return lo;

    if (range <= UINT32_MAX) {
      const limit = Math.floor(UINT32_MAX / range) * range;
      let v;
      do {
        v = randomUint32();
      } while (v >= limit);
      return lo + (v % range);
    }

    return lo + Math.floor(randomFloat() * range);
  }

  function rollChance(prob01) {
    const p = Number(prob01);
    if (!Number.isFinite(p) || p <= 0) return false;
    if (p >= 1) return true;
    return randomFloat() < p;
  }

  function rollPercent(pct) {
    return rollChance(Number(pct) / 100);
  }

  function shuffle(array) {
    const copy = Array.isArray(array) ? array.slice() : [];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = randomInt(0, i);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickOne(array) {
    if (!Array.isArray(array) || array.length === 0) return null;
    return array[randomInt(0, array.length - 1)];
  }

  // --- LOSOWANIE WAŻONE I OBLICZANIE SZANS % ---
  function extractWeight(entry, weightFn) {
    const raw = typeof weightFn === 'function'
      ? weightFn(entry)
      : (entry && typeof entry === 'object' ? entry.weight : 1);
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function computeOdds(entries, weightFn) {
    if (!Array.isArray(entries) || entries.length === 0) return [];
    const weights = entries.map((e) => extractWeight(e, weightFn));
    const total = weights.reduce((s, w) => s + w, 0);

    return entries.map((entry, index) => {
      const w = weights[index];
      const probability = total > 0 ? w / total : 1 / entries.length;
      return {
        entry,
        index,
        weight: w,
        probability,
        percent: probability * 100
      };
    });
  }

  function pickWeighted(entries, weightFn) {
    if (!Array.isArray(entries) || entries.length === 0) return null;
    const weights = entries.map((e) => extractWeight(e, weightFn));
    const total = weights.reduce((s, w) => s + w, 0);

    if (total <= 0) {
      const idx = randomInt(0, entries.length - 1);
      return {
        entry: entries[idx],
        index: idx,
        weight: 1,
        totalWeight: entries.length,
        probability: 1 / entries.length
      };
    }

    let r = randomFloat() * total;
    for (let i = 0; i < entries.length; i++) {
      r -= weights[i];
      if (r < 0) {
        return {
          entry: entries[i],
          index: i,
          weight: weights[i],
          totalWeight: total,
          probability: weights[i] / total
        };
      }
    }

    // Zabezpieczenie przed błędem zaokrąglenia IEEE 754 na samym końcu przedziału
    for (let i = entries.length - 1; i >= 0; i--) {
      if (weights[i] > 0) {
        return {
          entry: entries[i],
          index: i,
          weight: weights[i],
          totalWeight: total,
          probability: weights[i] / total
        };
      }
    }
    return null;
  }

  // --- IDENTYFIKATORY, FLOAT I WYKOŃCZENIA PRZEDMIOTÓW ---
  function generateUid(prefix = 'it') {
    const ts = Date.now().toString(36);
    const r1 = randomUint32().toString(36).padStart(7, '0');
    const r2 = randomInt(0, 1295).toString(36).padStart(2, '0');
    return `${prefix}_${ts}_${r1}${r2}`;
  }

  function generateSerial(prefix = 'MV') {
    const hex = (n) => randomInt(0, n).toString(16).toUpperCase().padStart(4, '0');
    return `${String(prefix || 'MV').toUpperCase()}-${hex(0xffff)}-${hex(0xffff)}`;
  }

  function rollFloat() {
    const raw = randomFloat();
    // Zaokrąglenie do 4 miejsc po przecinku w przedziale [0.0001, 0.9999]
    const clamped = Math.min(0.9999, Math.max(0.0001, Math.round(raw * 10000) / 10000));
    return clamped;
  }

  function getFloatTier(floatVal) {
    const f = Number(floatVal);
    if (!Number.isFinite(f)) return FLOAT_TIERS[3];
    for (let i = 0; i < FLOAT_TIERS.length; i++) {
      if (f < FLOAT_TIERS[i].max) return FLOAT_TIERS[i];
    }
    return FLOAT_TIERS[FLOAT_TIERS.length - 1];
  }

  function getExpectedFloatMultiplier() {
    let prevMax = 0;
    let ev = 0;
    for (let i = 0; i < FLOAT_TIERS.length; i++) {
      const t = FLOAT_TIERS[i];
      const prob = Math.max(0, t.max - prevMax);
      ev += prob * t.mult;
      prevMax = t.max;
    }
    return ev;
  }

  function getFinishTable(customTable) {
    if (Array.isArray(customTable) && customTable.length > 0) return customTable;
    const cat = window.VaultModules && window.VaultModules.Catalog;
    if (cat && Array.isArray(cat.FINISHES) && cat.FINISHES.length > 0) {
      return cat.FINISHES;
    }
    return DEFAULT_FINISHES;
  }

  function rollFinish(customTable, forcedFinishId) {
    const table = getFinishTable(customTable);
    if (forcedFinishId) {
      const found = table.find((f) => f.id === forcedFinishId);
      if (found) return found;
    }
    const picked = pickWeighted(table, (f) => f.weight);
    return picked ? picked.entry : table[0];
  }

  function getExpectedFinishMultiplier(customTable) {
    const table = getFinishTable(customTable);
    const odds = computeOdds(table, (f) => f.weight);
    return odds.reduce((sum, o) => sum + o.probability * (Number(o.entry.mult) || 1), 0);
  }

  // Tworzy gotową instancję karty/przedmiotu do zapisu w ekwipunku
  function createItemInstance(itemDef, options = {}) {
    if (!itemDef || !itemDef.id) {
      throw new Error('INVALID_ITEM_DEF');
    }

    const allowFinish = options.allowFinish !== false && itemDef.noFinish !== true;
    const finish = allowFinish
      ? rollFinish(options.finishTable, options.forcedFinish)
      : { id: 'standard', mult: 1.0, shardMult: 1.0 };

    const floatVal = typeof options.forcedFloat === 'number'
      ? Math.min(0.9999, Math.max(0.0001, Math.round(options.forcedFloat * 10000) / 10000))
      : rollFloat();

    const floatTier = getFloatTier(floatVal);
    const baseVal = Math.max(1, Number(itemDef.baseValue) || 1);
    const sellCurrency = itemDef.sellCurrency || 'MC';

    const finalValue = Math.max(1, Math.round(baseVal * (Number(finish.mult) || 1) * floatTier.mult));

    // Odłamki (SH) przy rozkładzie: jednokierunkowa wartość techniczna zależna od rzadkości i bazy
    const baseShards = Number(itemDef.baseShards) > 0
      ? Number(itemDef.baseShards)
      : Math.max(1, Math.round(Math.sqrt(baseVal) * 0.85));
    const salvageValue = Math.max(1, Math.round(baseShards * (Number(finish.shardMult) || 1)));

    return {
      uid: generateUid('itm'),
      itemId: itemDef.id,
      rarity: itemDef.rarity || 'common',
      kind: itemDef.kind || 'item', // 'item' | 'card' | 'collectible'
      finish: finish.id,
      float: floatVal,
      floatTier: floatTier.id,
      serial: generateSerial(itemDef.serialPrefix || 'MV'),
      sellCurrency,
      value: finalValue,
      salvageValue,
      obtainedAt: Date.now(),
      locked: false,
      source: String(options.source || 'drop')
    };
  }

  // --- WERYFIKATOR RTP (OCHRONA PRZED DZIURAMI EKONOMICZNYMI) ---
  // Sprawdza średni zwrot skrzynki/paczki/zdrapki względem jej kosztu (w przeliczeniu na MC)
  function verifyContainerRtp(config) {
    const costMc = Number(config && config.costMc);
    const pool = Array.isArray(config && config.pool) ? config.pool : [];
    if (!Number.isFinite(costMc) || costMc <= 0 || pool.length === 0) {
      return { valid: false, evMc: 0, rtp: 0, rtpPercent: 0, minMc: 0, maxMc: 0, status: 'invalid' };
    }

    const currencyRates = (config && config.currencyRates) || { MC: 1, CR: 250, NV: 5000, SH: 0, ST: 100 };
    const allowFinish = config.allowFinish !== false;
    const expectedFinishMult = allowFinish ? getExpectedFinishMultiplier(config.finishTable) : 1;
    const expectedFloatMult = config.useFloat === false ? 1 : getExpectedFloatMultiplier();
    const rollsPerOpen = Math.max(1, Number(config.rollsPerOpen) || 1);

    const odds = computeOdds(pool, (p) => p.weight);
    let evPerRoll = 0;
    let minVal = Infinity;
    let maxVal = 0;

    for (const o of odds) {
      const entry = o.entry;
      let baseMc = 0;
      if (typeof entry.valueMc === 'number') {
        baseMc = entry.valueMc;
      } else if (entry.item && typeof entry.item.baseValue === 'number') {
        const rate = Number(currencyRates[entry.item.sellCurrency || 'MC']) || 1;
        baseMc = entry.item.baseValue * rate;
      } else if (typeof entry.amount === 'number') {
        const rate = Number(currencyRates[entry.currency || 'MC']) || 1;
        baseMc = entry.amount * rate;
      }

      const effMult = entry.isCurrency ? 1 : (expectedFinishMult * expectedFloatMult);
      const expectedDropMc = baseMc * effMult;
      evPerRoll += o.probability * expectedDropMc;

      if (baseMc < minVal) minVal = baseMc;
      const maxBoost = entry.isCurrency ? 1 : (3.5 * 1.5);
      if (baseMc * maxBoost > maxVal) maxVal = baseMc * maxBoost;
    }

    const evMc = evPerRoll * rollsPerOpen;
    const rtp = evMc / costMc;
    const rtpPercent = Math.round(rtp * 10000) / 100;

    let status = 'ok';
    if (rtp > 0.96) status = 'inflation_risk';
    else if (rtp < 0.72) status = 'low_rtp';

    return {
      valid: status === 'ok',
      evMc: Math.round(evMc * 100) / 100,
      rtp,
      rtpPercent,
      minMc: Number.isFinite(minVal) ? Math.round(minVal * rollsPerOpen) : 0,
      maxMc: Math.round(maxVal * rollsPerOpen),
      status
    };
  }

  // --- GENERATOR MECHANIK DLA MINIGIER (MINES, CRASH, PLINKO, UPGRADER) ---
  function generateMinesBoard(totalCells = 25, mineCount = 3) {
    const size = Math.max(4, Math.min(64, Math.floor(Number(totalCells) || 25)));
    const mines = Math.max(1, Math.min(size - 1, Math.floor(Number(mineCount) || 3)));
    const indices = Array.from({ length: size }, (_, i) => i);
    const shuffled = shuffle(indices);
    const mineSet = new Set(shuffled.slice(0, mines));
    return {
      size,
      mineCount: mines,
      mineIndices: Array.from(mineSet).sort((a, b) => a - b),
      board: Array.from({ length: size }, (_, i) => mineSet.has(i))
    };
  }

  // Dokładny kombinatoryczny mnożnik Mines: (1 - houseEdge) / P(przetrwania k pól)
  function calculateMinesMultiplier(totalCells = 25, mineCount = 3, revealedSafe = 0, houseEdge = 0.06) {
    const n = Math.floor(Number(totalCells) || 25);
    const m = Math.floor(Number(mineCount) || 3);
    const k = Math.floor(Number(revealedSafe) || 0);
    if (k <= 0) return 1.00;
    if (m <= 0 || m >= n || k > n - m) return 0;

    let probSurvival = 1;
    for (let i = 0; i < k; i++) {
      probSurvival *= (n - m - i) / (n - i);
    }
    if (probSurvival <= 0) return 0;
    const raw = (1 - houseEdge) / probSurvival;
    return Math.max(1.01, Math.floor(raw * 100) / 100);
  }

  // Punkt eksplozji Crash o stałym RTP = (1 - houseEdge) dla każdego celu wypłaty m > 1
  function rollCrashPoint(houseEdge = 0.06, maxMult = 500) {
    const edge = Math.min(0.25, Math.max(0.01, Number(houseEdge) || 0.06));
    const cap = Math.max(2, Number(maxMult) || 500);
    const u = randomFloat();
    if (u < edge) return 1.00;
    const raw = (1 - edge) / (1 - u);
    const floored = Math.floor(raw * 100) / 100;
    return Math.min(cap, Math.max(1.00, floored));
  }

  // Ścieżka kulki w Plinko (0 = lewo, 1 = prawo) -> rozkład dwumianowy
  function rollPlinkoPath(rows = 12) {
    const r = Math.max(6, Math.min(16, Math.floor(Number(rows) || 12)));
    const path = [];
    let bucketIndex = 0;
    for (let i = 0; i < r; i++) {
      const dir = randomInt(0, 1);
      path.push(dir);
      bucketIndex += dir;
    }
    return { rows: r, path, bucketIndex };
  }

  // Rzut procentowy 0.00 – 100.00 (dla Upgradera i Transmutacji w Kuźni)
  function rollTargetPercent(chancePct) {
    const clampedChance = Math.min(95, Math.max(0.5, Number(chancePct) || 0));
    const roll = Math.round(randomFloat() * 10000) / 100; // 0.00 – 99.99
    return {
      chancePct: clampedChance,
      roll,
      won: roll < clampedChance
    };
  }

  window.VaultModules.Rng = {
    FLOAT_TIERS,
    DEFAULT_FINISHES,
    randomUint32,
    randomFloat,
    randomInt,
    rollChance,
    rollPercent,
    shuffle,
    pickOne,
    computeOdds,
    pickWeighted,
    generateUid,
    generateSerial,
    rollFloat,
    getFloatTier,
    getExpectedFloatMultiplier,
    rollFinish,
    getExpectedFinishMultiplier,
    createItemInstance,
    verifyContainerRtp,
    generateMinesBoard,
    calculateMinesMultiplier,
    rollCrashPoint,
    rollPlinkoPath,
    rollTargetPercent
  };
})();
