/* ==========================================================================
   MECEPY VAULT v2 — Ekwipunek, Czystość Float, Upgrader, Kontrakty i Fuzja MEGA
   Eksport globalny: window.VaultInventory
   Zależności: window.VaultCatalog, window.VaultState, window.VaultEconomy, window.VaultRng, window.VaultI18n
   ========================================================================== */
(function () {
  'use strict';

  const UPGRADER_RTP = 0.92;
  const UPGRADER_MIN_CHANCE = 1.0;
  const UPGRADER_MAX_CHANCE = 80.0;
  const STABILIZER_BONUS_PCT = 5.0;

  const listeners = new Map();

  function on(eventName, fn) {
    if (!eventName || typeof fn !== 'function') return () => {};
    if (!listeners.has(eventName)) listeners.set(eventName, new Set());
    const set = listeners.get(eventName);
    set.add(fn);
    return () => set.delete(fn);
  }

  function emit(eventName, payload) {
    const set = listeners.get(eventName);
    if (!set) return;
    set.forEach((fn) => {
      try { fn(payload); } catch (e) {}
    });
  }

  function getState() {
    return window.VaultState ? window.VaultState.getState() : null;
  }

  function getCatalog() {
    return window.VaultCatalog;
  }

  function getEconomy() {
    return window.VaultEconomy;
  }

  function getI18n() {
    return window.VaultI18n;
  }

  function getFinishDef(finishId) {
    const Cat = getCatalog();
    if (!Cat) return { id: 'standard', mult: 1, badgeColor: '#94a3b8' };
    return Cat.FINISHES.find((f) => f.id === finishId) || Cat.FINISHES[0];
  }

  // --- WYCENA I WZBOGACANIE OBIEKTU (RUDA LUB KARTA) ---
  function computePricing(def, finishId, floatVal) {
    const Cat = getCatalog();
    const Eco = getEconomy();
    const fin = getFinishDef(finishId);
    const qual = Cat.getFloatQuality(floatVal);

    const sellCurrency = def.sellCurrency || 'MC';
    const rawBaseMc = def.baseMc || Eco.toMcValue(sellCurrency, def.baseValue || 1);
    const valueMc = Math.max(1, Math.round(rawBaseMc * fin.mult * qual.valueMult));

    const curRate = (Cat.CURRENCIES[sellCurrency] && Cat.CURRENCIES[sellCurrency].mcRate) || 1;
    const value = Math.max(1, Math.round(valueMc / curRate));

    const rDef = Cat.RARITIES[def.rarity] || Cat.RARITIES.common;
    const shRate = (Cat.CURRENCIES.SH && Cat.CURRENCIES.SH.mcRate) || 3;
    const salvageValue = Math.max(1, Math.round((valueMc * (rDef.salvageRatio || 0.25)) / shRate));

    return { value, sellCurrency, valueMc, salvageValue, fin, qual, rDef };
  }

  function enrichItem(rawItem) {
    const Cat = getCatalog();
    const I18n = getI18n();
    if (!rawItem || !Cat) return null;

    const def = Cat.getItem(rawItem.itemId);
    if (!def) return null;

    const finish = rawItem.finish || 'standard';
    const floatVal = Number.isFinite(Number(rawItem.float)) ? Number(rawItem.float) : 0.5;
    const p = computePricing(def, finish, floatVal);

    return {
      uid: rawItem.uid,
      itemId: def.id,
      kind: def.kind || 'item',
      line: def.line || '',
      lineName: I18n ? I18n.pick(def.lineName) : '',
      stage: def.stage || null,
      sector: def.sector || null,
      artType: def.artType || def.stage || 'raw',
      palette: def.palette || [p.rDef.color, '#1e293b'],
      setId: def.setId || '',
      rarity: def.rarity,
      rarityDef: p.rDef,
      finish,
      finishDef: p.fin,
      float: p.qual.float,
      quality: p.qual,
      icon: def.icon || (def.kind === 'card' ? '♠' : '◆'),
      name: I18n ? I18n.pick(def.name) : def.id,
      desc: I18n ? I18n.pick(def.desc) : '',
      value: p.value,
      sellCurrency: p.sellCurrency,
      valueMc: p.valueMc,
      salvageValue: p.salvageValue,
      cardStats: def.cardStats || null,
      isMega: Boolean(def.isMega || rawItem.isMega),
      locked: Boolean(rawItem.locked),
      obtainedAt: rawItem.obtainedAt || 0,
      source: rawItem.source || 'drop'
    };
  }

  function isItemProtected(rawItem, targetState) {
    if (!rawItem) return true;
    if (rawItem.locked) return true;
    const s = targetState || getState();
    if (s && s.activeSession && Array.isArray(s.activeSession.lockedUids)) {
      if (s.activeSession.lockedUids.includes(rawItem.uid)) return true;
    }
    return false;
  }

  function getItemByUid(uid, targetState) {
    const s = targetState || getState();
    if (!s || !Array.isArray(s.inventory) || !uid) return null;
    return s.inventory.find((it) => it.uid === uid) || null;
  }

  function getEnrichedItem(uid, targetState) {
    const raw = getItemByUid(uid, targetState);
    return raw ? enrichItem(raw) : null;
  }

  function getInventoryTotalMc(targetState) {
    const s = targetState || getState();
    const Cat = getCatalog();
    if (!s || !Array.isArray(s.inventory) || !Cat) return 0;
    let total = 0;
    for (let i = 0; i < s.inventory.length; i++) {
      const raw = s.inventory[i];
      const def = Cat.getItem(raw.itemId);
      if (!def) continue;
      total += computePricing(def, raw.finish || 'standard', raw.float).valueMc;
    }
    return total;
  }

  // --- ZAAWANSOWANE FILTROWANIE I SORTOWANIE PLECAKA ---
  function getItems(filters = {}) {
    const s = getState();
    const I18n = getI18n();
    if (!s || !Array.isArray(s.inventory)) return [];

    const fKind = filters.kind || 'all';       // 'all' | 'item' | 'card'
    const fLine = filters.line || 'all';       // 'all' | lineId
    const fSector = filters.sector || 'all';   // 'all' | sectorId
    const fRarity = filters.rarity || 'all';   // 'all' | rarityId
    const fFinish = filters.finish || 'all';   // 'all' | finishId
    const fMegaOnly = Boolean(filters.megaOnly);
    const fExcludeMega = Boolean(filters.excludeMega);
    const fUnlockedOnly = Boolean(filters.unlockedOnly);
    const fSearch = String(filters.search || '').trim().toLowerCase();
    const sort = filters.sort || 'newest';

    const out = [];
    for (let i = 0; i < s.inventory.length; i++) {
      const raw = s.inventory[i];
      if (fUnlockedOnly && isItemProtected(raw, s)) continue;

      const enr = enrichItem(raw);
      if (!enr) continue;

      if (fKind !== 'all' && enr.kind !== fKind) continue;
      if (fLine !== 'all' && enr.line !== fLine) continue;
      if (fSector !== 'all' && enr.sector !== fSector) continue;
      if (fRarity !== 'all' && enr.rarity !== fRarity) continue;
      if (fFinish !== 'all' && enr.finish !== fFinish) continue;
      if (fMegaOnly && !enr.isMega) continue;
      if (fExcludeMega && enr.isMega) continue;

      if (fSearch) {
        const def = getCatalog().getItem(enr.itemId);
        const allNames = def && def.name ? Object.values(def.name).join(' ').toLowerCase() : enr.name.toLowerCase();
        const lineStr = enr.lineName.toLowerCase();
        const sectorStr = enr.sector && I18n ? I18n.t(`cardSector.${enr.sector}`).toLowerCase() : '';
        const stageStr = enr.stage && I18n ? I18n.t(`stage.${enr.stage}`).toLowerCase() : '';
        if (
          !allNames.includes(fSearch) &&
          !lineStr.includes(fSearch) &&
          !sectorStr.includes(fSearch) &&
          !stageStr.includes(fSearch)
        ) {
          continue;
        }
      }

      out.push(enr);
    }

    out.sort((a, b) => {
      switch (sort) {
        case 'value_desc':
          return (b.valueMc - a.valueMc) || (a.float - b.float);
        case 'value_asc':
          return (a.valueMc - b.valueMc) || (b.float - a.float);
        case 'float':
        case 'float_asc':
          return (a.float - b.float) || (b.valueMc - a.valueMc);
        case 'float_desc':
          return (b.float - a.float) || (a.valueMc - b.valueMc);
        case 'rarity':
          return (b.rarityDef.order - a.rarityDef.order) || (b.valueMc - a.valueMc);
        case 'newest':
        default:
          return (b.obtainedAt - a.obtainedAt) || (b.valueMc - a.valueMc);
      }
    });

    return out;
  }

  // --- GENEROWANIE INSTANCJI OBIEKTU ---
  function rollItemInstance(itemId, opts = {}) {
    const Cat = getCatalog();
    const Rng = window.VaultRng;
    if (!Cat || !Rng) return null;

    const def = Cat.getItem(itemId);
    if (!def) return null;

    let finish = opts.finish;
    if (!finish) {
      const picked = Rng.pickWeighted(Cat.FINISHES, (f) => f.weight);
      finish = picked ? picked.id : 'standard';
    }

    const floatVal = Number.isFinite(Number(opts.float))
      ? Math.max(0.0001, Math.min(0.9999, Math.round(Number(opts.float) * 10000) / 10000))
      : Rng.rollItemFloat(opts.minFloat || 0.0001, opts.maxFloat || 0.9999);

    return {
      uid: Rng.generateUid(def.kind === 'card' ? 'crd' : 'ore'),
      itemId: def.id,
      kind: def.kind || 'item',
      rarity: def.rarity,
      finish,
      float: floatVal,
      locked: Boolean(opts.locked),
      isMega: Boolean(def.isMega),
      obtainedAt: Date.now(),
      source: opts.source || 'drop'
    };
  }

  // Pomocnik dodawania instancji wewnątrz transakcji (obsługuje kolekcję, bestDrop i ewentualny overflow)
  function pushInstanceInState(s, rawInst) {
    const Cat = getCatalog();
    const maxCap = window.VaultState ? window.VaultState.MAX_INVENTORY : 4000;
    const enr = enrichItem(rawInst);
    let newlyDiscovered = false;

    if (!s.collection.includes(rawInst.itemId)) {
      s.collection.push(rawInst.itemId);
      newlyDiscovered = true;
    }

    if (enr && enr.valueMc > (s.stats.bestDropMc || 0)) {
      s.stats.bestDropMc = enr.valueMc;
      s.stats.bestDropId = rawInst.itemId;
    }

    if (s.inventory.length >= maxCap && !rawInst.isMega) {
      const cur = enr ? enr.sellCurrency : 'MC';
      const val = enr ? enr.value : 1;
      s.wallets[cur] = Math.min(1e12, (s.wallets[cur] || 0) + val);
      return { added: false, overflow: { [cur]: val }, enriched: enr, newlyDiscovered };
    }

    s.inventory.unshift(rawInst);
    return { added: true, overflow: null, enriched: enr, newlyDiscovered };
  }

  // --- BLOKADA KŁÓDKĄ, SPRZEDAŻ I ROZKŁAD NA ODŁAMKI ---
  function toggleLock(uid) {
    if (!window.VaultState || !uid) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    let newLocked = false;
    const mut = window.VaultState.mutate((s) => {
      const it = getItemByUid(uid, s);
      if (!it) return false;
      it.locked = !it.locked;
      newLocked = it.locked;
      return true;
    }, { immediate: true, reason: 'item_lock' });

    if (!mut.ok) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    emit('inventory:locked', { uid, locked: newLocked });
    return { ok: true, uid, locked: newLocked };
  }

  function sellMany(uids, opts = {}) {
    const Eco = getEconomy();
    const s = getState();
    if (!Eco || !s || !Array.isArray(uids) || !uids.length) {
      return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    }

    const uidSet = new Set(uids);
    const toSell = [];
    const received = {};

    for (let i = 0; i < s.inventory.length; i++) {
      const raw = s.inventory[i];
      if (!uidSet.has(raw.uid)) continue;
      if (isItemProtected(raw, s)) {
        if (uids.length === 1) return { ok: false, errorCode: 'ITEM_LOCKED' };
        continue;
      }
      if (raw.isMega && opts.skipMega) continue;

      const enr = enrichItem(raw);
      if (!enr) continue;
      toSell.push(enr);
      received[enr.sellCurrency] = (received[enr.sellCurrency] || 0) + enr.value;
    }

    if (!toSell.length) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    const removeSet = new Set(toSell.map((it) => it.uid));

    const tx = Eco.transact({
      credit: received,
      reason: opts.reason || 'inventory_sell',
      immediate: true,
      backup: toSell.length >= 5,
      onMutate: (st) => {
        st.inventory = st.inventory.filter((it) => !removeSet.has(it.uid));
        return true;
      }
    });

    if (!tx.ok) return tx;
    emit('inventory:sold', { soldItems: toSell, received });
    return { ok: true, soldItems: toSell, received };
  }

  function sellItem(uid) {
    return sellMany([uid], { reason: 'sell_single', skipMega: false });
  }

  function salvageMany(uids, opts = {}) {
    const Eco = getEconomy();
    const s = getState();
    if (!Eco || !s || !Array.isArray(uids) || !uids.length) {
      return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    }

    const uidSet = new Set(uids);
    const toSalvage = [];
    let totalShards = 0;

    for (let i = 0; i < s.inventory.length; i++) {
      const raw = s.inventory[i];
      if (!uidSet.has(raw.uid)) continue;
      if (isItemProtected(raw, s)) {
        if (uids.length === 1) return { ok: false, errorCode: 'ITEM_LOCKED' };
        continue;
      }
      if (raw.isMega && opts.skipMega) continue;

      const enr = enrichItem(raw);
      if (!enr) continue;
      toSalvage.push(enr);
      totalShards += enr.salvageValue;
    }

    if (!toSalvage.length) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    const removeSet = new Set(toSalvage.map((it) => it.uid));

    const tx = Eco.transact({
      credit: { SH: totalShards },
      reason: opts.reason || 'inventory_salvage',
      immediate: true,
      backup: toSalvage.length >= 5,
      onMutate: (st) => {
        st.inventory = st.inventory.filter((it) => !removeSet.has(it.uid));
        return true;
      }
    });

    if (!tx.ok) return tx;
    emit('inventory:salvaged', { salvagedItems: toSalvage, shards: totalShards });
    return { ok: true, salvagedItems: toSalvage, shards: totalShards };
  }

  function salvageItem(uid) {
    return salvageMany([uid], { reason: 'salvage_single', skipMega: false });
  }

  // Znajduje odblokowane duplikaty (zawsze zachowuje 1 najcenniejszy okaz każdego itemId + chroni MEGA)
  function collectDuplicateUids() {
    const s = getState();
    if (!s || !Array.isArray(s.inventory)) return [];

    const groups = new Map();
    for (let i = 0; i < s.inventory.length; i++) {
      const raw = s.inventory[i];
      if (raw.isMega) continue;
      const enr = enrichItem(raw);
      if (!enr) continue;
      if (!groups.has(enr.itemId)) groups.set(enr.itemId, []);
      groups.get(enr.itemId).push(enr);
    }

    const dupeUids = [];
    groups.forEach((arr) => {
      if (arr.length <= 1) return;
      // Najlepszy (zablokowany lub najwyższa wartość/czystość) zostaje
      arr.sort((a, b) => {
        if (a.locked !== b.locked) return a.locked ? -1 : 1;
        return (b.valueMc - a.valueMc) || (a.float - b.float);
      });
      for (let i = 1; i < arr.length; i++) {
        if (!arr[i].locked) dupeUids.push(arr[i].uid);
      }
    });
    return dupeUids;
  }

  function sellDuplicates() {
    const uids = collectDuplicateUids();
    if (!uids.length) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    return sellMany(uids, { reason: 'sell_dupes', skipMega: true });
  }

  function salvageDuplicates() {
    const uids = collectDuplicateUids();
    if (!uids.length) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    return salvageMany(uids, { reason: 'salvage_dupes', skipMega: true });
  }

  function sellAllUnlocked() {
    const s = getState();
    if (!s || !Array.isArray(s.inventory)) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    const uids = s.inventory
      .filter((it) => !isItemProtected(it, s) && !it.isMega)
      .map((it) => it.uid);
    if (!uids.length) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    return sellMany(uids, { reason: 'sell_all_unlocked', skipMega: true });
  }

  // --- UPGRADER (PRZEDMIOT / KARTA / MEGA / WALUTA — SPÓJNE RNG 92% RTP) ---
  function previewUpgrade(opts = {}) {
    const Cat = getCatalog();
    const Eco = getEconomy();
    const s = getState();
    if (!Cat || !Eco || !s) return { valid: false, errorCode: 'UNKNOWN' };

    const targetDef = Cat.getItem(opts.targetItemId);
    if (!targetDef) return { valid: false, errorCode: 'INVALID_TARGET' };

    const targetFinish = opts.targetFinish && Cat.FINISHES.some((f) => f.id === opts.targetFinish)
      ? opts.targetFinish
      : 'standard';
    const finDef = getFinishDef(targetFinish);

    const targetPricing = computePricing(targetDef, targetFinish, 0.35);
    const targetMc = targetPricing.valueMc;
    const targetBaseValue = targetPricing.value;

    let inputMode = 'item';
    let inputItem = null;
    let inputCurrency = 'MC';
    let inputAmount = 0;
    let inputMc = 0;
    let affordable = true;

    if (opts.inputUid) {
      inputMode = 'item';
      const raw = getItemByUid(opts.inputUid, s);
      if (!raw) return { valid: false, errorCode: 'ITEM_NOT_FOUND' };
      if (isItemProtected(raw, s)) return { valid: false, errorCode: 'ITEM_LOCKED' };
      inputItem = enrichItem(raw);
      inputMc = inputItem ? inputItem.valueMc : 0;
    } else {
      inputMode = 'currency';
      inputCurrency = opts.inputCurrency && Cat.CURRENCIES[opts.inputCurrency] ? opts.inputCurrency : 'MC';
      inputAmount = Math.max(0, Math.floor(Number(opts.inputAmount) || 0));
      if (inputAmount <= 0) return { valid: false, errorCode: 'INSUFFICIENT_FUNDS', currency: inputCurrency };
      inputMc = Eco.toMcValue(inputCurrency, inputAmount);
      affordable = Eco.canAfford(inputCurrency, inputAmount);
    }

    if (inputMc <= 0 || targetMc <= inputMc) {
      return { valid: false, errorCode: 'INVALID_TARGET' };
    }

    const baseChance = (inputMc / targetMc) * (UPGRADER_RTP * 100);
    if (baseChance < UPGRADER_MIN_CHANCE || baseChance > UPGRADER_MAX_CHANCE) {
      return { valid: false, errorCode: 'INVALID_TARGET' };
    }

    const stabilizerCostSh = Math.max(10, Math.round(inputMc * 0.035));
    const useStabilizer = Boolean(opts.useStabilizer);
    if (useStabilizer && !Eco.canAfford('SH', stabilizerCostSh)) {
      affordable = false;
    }

    const finalChance = Math.min(
      UPGRADER_MAX_CHANCE + (useStabilizer ? STABILIZER_BONUS_PCT : 0),
      Math.round((baseChance + (useStabilizer ? STABILIZER_BONUS_PCT : 0)) * 100) / 100
    );

    const multiplier = Math.round((targetMc / inputMc) * 100) / 100;
    const failShards = Math.max(2, Math.round((inputMc * 0.14) / ((Cat.CURRENCIES.SH && Cat.CURRENCIES.SH.mcRate) || 3)));

    return {
      valid: true,
      affordable,
      inputMode,
      inputItem,
      inputCurrency,
      inputAmount,
      inputMc,
      targetDef,
      targetFinish,
      targetBaseValue,
      targetMc,
      multiplier,
      baseChancePct: Math.round(baseChance * 100) / 100,
      chancePct: finalChance,
      useStabilizer,
      stabilizerBonusPct: STABILIZER_BONUS_PCT,
      stabilizerCostSh,
      failShards
    };
  }

  function executeUpgrade(opts = {}) {
    const Eco = getEconomy();
    const Rng = window.VaultRng;
    if (!Eco || !Rng) return { ok: false, errorCode: 'UNKNOWN' };

    const preview = previewUpgrade(opts);
    if (!preview.valid) return { ok: false, errorCode: preview.errorCode, currency: preview.inputCurrency };
    if (!preview.affordable) {
      const missingCur = preview.useStabilizer && !Eco.canAfford('SH', preview.stabilizerCostSh)
        ? 'SH'
        : preview.inputCurrency;
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: missingCur };
    }

    // Kryptograficzny rzut z identycznym progiem jak w podglądzie
    const outcome = Rng.rollUpgrade(preview.chancePct);
    const spend = {};
    if (preview.inputMode === 'currency') {
      spend[preview.inputCurrency] = preview.inputAmount;
    }
    if (preview.useStabilizer) {
      spend.SH = (spend.SH || 0) + preview.stabilizerCostSh;
    }

    const credit = outcome.won ? {} : { SH: preview.failShards };
    let rewardEnriched = null;
    let newlyDiscovered = false;

    const tx = Eco.transact({
      spend,
      credit,
      xp: outcome.won ? Math.min(120, Math.max(12, Math.round(preview.multiplier * 8))) : 5,
      statsDelta: outcome.won ? { upgradesWon: 1 } : { upgradesLost: 1 },
      reason: outcome.won ? 'upgrader_win' : 'upgrader_lose',
      immediate: true,
      backup: true,
      history: {
        type: 'upgrader',
        won: outcome.won,
        chancePct: outcome.chancePct,
        roll: outcome.roll,
        targetId: preview.targetDef.id,
        inputMc: preview.inputMc
      },
      onMutate: (st) => {
        if (preview.inputMode === 'item' && preview.inputItem) {
          const idx = st.inventory.findIndex((it) => it.uid === preview.inputItem.uid);
          if (idx === -1) return false;
          st.inventory.splice(idx, 1);
        }
        if (outcome.won) {
          const newInst = rollItemInstance(preview.targetDef.id, {
            finish: preview.targetFinish,
            source: 'upgrader'
          });
          const res = pushInstanceInState(st, newInst);
          rewardEnriched = res.enriched;
          newlyDiscovered = res.newlyDiscovered;
        }
        return true;
      }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      won: outcome.won,
      roll: outcome.roll,
      chancePct: outcome.chancePct,
      reward: rewardEnriched,
      newlyDiscovered,
      shardsRecovered: outcome.won ? 0 : preview.failShards
    };
  }

  // --- KONTRAKTY TRADE-UP (5 -> 1 POZIOM WYŻEJ, BEZ MEGA) ---
  function previewContract(uids) {
    const Cat = getCatalog();
    const s = getState();
    if (!Cat || !s || !Array.isArray(uids) || uids.length === 0) {
      return { valid: false, errorCode: 'CONTRACT_INVALID' };
    }

    const unique = Array.from(new Set(uids));
    const items = [];
    for (let i = 0; i < unique.length; i++) {
      const raw = getItemByUid(unique[i], s);
      if (!raw || isItemProtected(raw, s) || raw.isMega) {
        return { valid: false, errorCode: 'CONTRACT_INVALID' };
      }
      const enr = enrichItem(raw);
      if (!enr) return { valid: false, errorCode: 'CONTRACT_INVALID' };
      items.push(enr);
    }

    const baseRarity = items[0].rarity;
    const rDef = Cat.RARITIES[baseRarity];
    if (!rDef || !rDef.next || rDef.contractInput <= 0) {
      return { valid: false, errorCode: 'CONTRACT_INVALID' };
    }
    if (items.length !== rDef.contractInput || !items.every((it) => it.rarity === baseRarity)) {
      return { valid: false, errorCode: 'CONTRACT_INVALID' };
    }

    const targetRarity = rDef.next;
    const candidatesAll = Cat.getItemsByRarity(targetRarity, false);
    if (!candidatesAll.length) return { valid: false, errorCode: 'CONTRACT_INVALID' };

    // Wagi wyników proporcjonalne do typu (ruda vs karta) oraz linii wejściowych
    const weightMap = new Map();
    items.forEach((inp) => {
      const sameLine = candidatesAll.filter((c) => c.line === inp.line);
      const sameKind = candidatesAll.filter((c) => c.kind === inp.kind);
      const pool = sameLine.length ? sameLine : (sameKind.length ? sameKind : candidatesAll);
      const share = 1 / pool.length;
      pool.forEach((def) => {
        weightMap.set(def.id, (weightMap.get(def.id) || 0) + share);
      });
    });

    let totalWeight = 0;
    weightMap.forEach((w) => { totalWeight += w; });

    const outcomes = [];
    weightMap.forEach((w, itemId) => {
      const def = Cat.getItem(itemId);
      if (!def) return;
      outcomes.push({
        def,
        weight: w,
        chancePct: Math.round((w / totalWeight) * 1000) / 10
      });
    });
    outcomes.sort((a, b) => b.chancePct - a.chancePct || b.def.baseMc - a.def.baseMc);

    return {
      valid: true,
      fromRarity: baseRarity,
      targetRarity,
      inputItems: items,
      avgFloat: items.reduce((sum, it) => sum + it.float, 0) / items.length,
      outcomes
    };
  }

  function executeContract(uids) {
    const Cat = getCatalog();
    const Eco = getEconomy();
    const Rng = window.VaultRng;
    if (!Cat || !Eco || !Rng) return { ok: false, errorCode: 'UNKNOWN' };

    const preview = previewContract(uids);
    if (!preview.valid) return { ok: false, errorCode: preview.errorCode };

    const pickedOutcome = Rng.pickWeighted(preview.outcomes, (o) => o.weight);
    if (!pickedOutcome) return { ok: false, errorCode: 'CONTRACT_INVALID' };

    // Dziedziczenie wykończenia (70% z wkładu + 30% z rozkładu bazowego)
    const finCounts = { standard: 0, foil: 0, holo: 0, gold: 0 };
    preview.inputItems.forEach((it) => {
      const f = finCounts[it.finish] !== undefined ? it.finish : 'standard';
      finCounts[f] += 1;
    });
    const finWeighted = Cat.FINISHES.map((f) => ({
      id: f.id,
      weight: Math.max(0.01, (finCounts[f.id] / preview.inputItems.length) * 70 + (f.weight / 100) * 30)
    }));
    const rolledFinish = Rng.pickWeighted(finWeighted, (f) => f.weight).id;

    // Średni Float wejścia z lekką losową wariancją ±0.08
    const jitter = Rng.randomFloat(-0.08, 0.08);
    const outFloat = Math.max(0.0001, Math.min(0.9999, preview.avgFloat + jitter));

    const removeSet = new Set(preview.inputItems.map((it) => it.uid));
    let rewardEnriched = null;
    let newlyDiscovered = false;

    const tx = Eco.transact({
      xp: 24 + (Cat.RARITIES[preview.targetRarity].order * 12),
      statsDelta: { contractsDone: 1 },
      reason: 'tradeup_contract',
      immediate: true,
      backup: true,
      history: {
        type: 'contract',
        from: preview.fromRarity,
        to: preview.targetRarity,
        rewardId: pickedOutcome.def.id
      },
      onMutate: (st) => {
        // Weryfikacja atomowa, że wszystkie 5 wciąż istnieje w plecaku
        let found = 0;
        for (let i = 0; i < st.inventory.length; i++) {
          if (removeSet.has(st.inventory[i].uid)) found++;
        }
        if (found !== removeSet.size) return false;
        st.inventory = st.inventory.filter((it) => !removeSet.has(it.uid));

        const newInst = rollItemInstance(pickedOutcome.def.id, {
          finish: rolledFinish,
          float: outFloat,
          source: 'contract'
        });
        const res = pushInstanceInState(st, newInst);
        rewardEnriched = res.enriched;
        newlyDiscovered = res.newlyDiscovered;
        return true;
      }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      reward: rewardEnriched,
      newlyDiscovered
    };
  }

  // --- FUZJA KOMPLETNEJ KATEGORII -> MEGAPRZEDMIOT / MEGAKARTA ---
  function getFusionStatus(fusionId) {
    const Cat = getCatalog();
    const s = getState();
    if (!Cat || !s) return null;

    const recipe = Cat.getMegaFusion(fusionId);
    if (!recipe) return null;

    const finishRank = { standard: 0, foil: 1, holo: 2, gold: 3 };
    const reqDetails = recipe.requiredItemIds.map((itemId) => {
      const def = Cat.getItem(itemId);
      const ownedAll = s.inventory.filter((it) => it.itemId === itemId);
      const unlocked = ownedAll
        .filter((it) => !isItemProtected(it, s))
        .map((it) => enrichItem(it))
        .filter(Boolean)
        .sort((a, b) => {
          const finDiff = (finishRank[a.finish] || 0) - (finishRank[b.finish] || 0);
          if (finDiff !== 0) return finDiff;
          return a.valueMc - b.valueMc;
        });

      return {
        itemId,
        def,
        ownedCount: ownedAll.length,
        unlockedCount: unlocked.length,
        picked: unlocked[0] || null,
        lockedOnly: ownedAll.length > 0 && unlocked.length === 0
      };
    });

    const ownedDistinct = reqDetails.filter((r) => r.ownedCount > 0).length;
    const readyDistinct = reqDetails.filter((r) => r.unlockedCount > 0).length;
    const totalReq = reqDetails.length;
    const outputDef = Cat.getItem(recipe.outputItemId);

    return {
      recipe,
      outputDef,
      requirements: reqDetails,
      ownedDistinct,
      readyDistinct,
      totalReq,
      canFuse: readyDistinct === totalReq,
      alreadyCrafted: Array.isArray(s.craftedMegas) && s.craftedMegas.includes(recipe.outputItemId)
    };
  }

  function getAllFusionsStatus(kindFilter = 'all') {
    const Cat = getCatalog();
    if (!Cat) return [];
    return Cat.MEGA_FUSIONS
      .filter((f) => kindFilter === 'all' || f.kind === kindFilter)
      .map((f) => getFusionStatus(f.id))
      .filter(Boolean)
      .sort((a, b) => {
        if (a.canFuse !== b.canFuse) return a.canFuse ? -1 : 1;
        const pctDiff = (b.ownedDistinct / b.totalReq) - (a.ownedDistinct / a.totalReq);
        if (pctDiff !== 0) return pctDiff;
        return a.recipe.outputMc - b.recipe.outputMc;
      });
  }

  function executeMegaFusion(fusionId) {
    const Cat = getCatalog();
    const Eco = getEconomy();
    const Rng = window.VaultRng;
    if (!Cat || !Eco || !Rng) return { ok: false, errorCode: 'UNKNOWN' };

    const stInfo = getFusionStatus(fusionId);
    if (!stInfo || !stInfo.canFuse || !stInfo.outputDef) {
      return { ok: false, errorCode: 'FUSION_INCOMPLETE' };
    }

    const consumeItems = stInfo.requirements.map((r) => r.picked).filter(Boolean);
    if (consumeItems.length !== stInfo.totalReq) {
      return { ok: false, errorCode: 'FUSION_INCOMPLETE' };
    }

    // Wyliczenie czystości i wykończenia dla MEGA (nagradza użycie czystych lub rzadkich składników)
    const avgFloat = consumeItems.reduce((sum, it) => sum + it.float, 0) / consumeItems.length;
    const megaFloat = Math.max(0.0001, Math.min(0.45, Math.round((avgFloat * 0.65) * 10000) / 10000));

    const nonStdCount = consumeItems.filter((it) => it.finish !== 'standard').length;
    let megaFinish = 'standard';
    if (consumeItems.every((it) => it.finish === 'gold')) megaFinish = 'gold';
    else if (nonStdCount >= 3) megaFinish = Rng.chance(40) ? 'gold' : 'holo';
    else if (nonStdCount >= 1) megaFinish = Rng.chance(50) ? 'holo' : 'foil';
    else megaFinish = Rng.chance(25) ? 'foil' : 'standard';

    const removeSet = new Set(consumeItems.map((it) => it.uid));
    let rewardEnriched = null;
    let newlyDiscovered = false;

    const tx = Eco.transact({
      xp: 120 + Math.min(300, Math.round(stInfo.recipe.outputMc / 200)),
      statsDelta: { megasCrafted: 1 },
      reason: 'mega_fusion',
      immediate: true,
      backup: true,
      history: {
        type: 'mega_fusion',
        fusionId,
        outputId: stInfo.outputDef.id,
        finish: megaFinish
      },
      onMutate: (st) => {
        let found = 0;
        for (let i = 0; i < st.inventory.length; i++) {
          if (removeSet.has(st.inventory[i].uid)) found++;
        }
        if (found !== removeSet.size) return false;

        st.inventory = st.inventory.filter((it) => !removeSet.has(it.uid));
        const newInst = rollItemInstance(stInfo.outputDef.id, {
          finish: megaFinish,
          float: megaFloat,
          source: 'mega_fusion'
        });
        const res = pushInstanceInState(st, newInst);
        rewardEnriched = res.enriched;
        newlyDiscovered = res.newlyDiscovered;
        if (!st.craftedMegas.includes(stInfo.outputDef.id)) {
          st.craftedMegas.push(stInfo.outputDef.id);
        }
        return true;
      }
    });

    if (!tx.ok) return tx;
    emit('inventory:mega', { reward: rewardEnriched, fusionId });
    return {
      ok: true,
      reward: rewardEnriched,
      newlyDiscovered,
      fusion: stInfo.recipe
    };
  }

  // --- STATYSTYKI KOLEKCJI ---
  function getCollectionStats() {
    const Cat = getCatalog();
    const s = getState();
    if (!Cat || !s) return { total: 0, discovered: 0, pct: 0, items: 0, cards: 0, megas: 0 };

    const discSet = new Set(s.collection || []);
    const all = Cat.ITEMS;
    let discTotal = 0;
    let discItems = 0;
    let discCards = 0;
    let discMegas = 0;

    all.forEach((def) => {
      if (discSet.has(def.id)) {
        discTotal++;
        if (def.isMega) discMegas++;
        else if (def.kind === 'card') discCards++;
        else discItems++;
      }
    });

    return {
      total: all.length,
      discovered: discTotal,
      pct: all.length ? Math.round((discTotal / all.length) * 1000) / 10 : 0,
      items: discItems,
      cards: discCards,
      megas: discMegas
    };
  }

  window.VaultInventory = Object.freeze({
    on,
    enrichItem,
    isItemProtected,
    getItemByUid,
    getEnrichedItem,
    getInventoryTotalMc,
    getItems,
    rollItemInstance,
    pushInstanceInState,
    toggleLock,
    sellItem,
    sellMany,
    sellDuplicates,
    sellAllUnlocked,
    salvageItem,
    salvageMany,
    salvageDuplicates,
    previewUpgrade,
    executeUpgrade,
    previewContract,
    executeContract,
    getFusionStatus,
    getAllFusionsStatus,
    executeMegaFusion,
    getCollectionStats
  });
})();
