/* ==========================================================================
   MECEPY VAULT — Moduł 7/10: Ekwipunek, kolekcja, sprzedaż, salvage,
   kontrakty Trade-Up oraz silnik Upgradera
   Eksport: window.VaultModules.Inventory
   Zależności: VaultModules.Catalog, VaultModules.State,
               VaultModules.Economy, VaultModules.Rng (opcjonalnie I18n)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const MAX_INVENTORY_LIMIT = 4000;
  const UPGRADER_HOUSE_EDGE = 0.08; // stałe 92% RTP
  const UPGRADER_MIN_CHANCE = 1;
  const UPGRADER_MAX_CHANCE = 80;
  const UPGRADER_MAX_BOOSTED = 85;
  const UPGRADER_STAB_BONUS_PCT = 5;

  const listeners = new Set();

  function getCatalog() {
    return window.VaultModules && window.VaultModules.Catalog;
  }

  function getStateMod() {
    return window.VaultModules && window.VaultModules.State;
  }

  function getEconomy() {
    return window.VaultModules && window.VaultModules.Economy;
  }

  function getRng() {
    return window.VaultModules && window.VaultModules.Rng;
  }

  function getI18n() {
    return window.VaultModules && window.VaultModules.I18n;
  }

  function emit(type, payload) {
    listeners.forEach((cb) => {
      try { cb(type, payload); } catch (e) {}
    });
  }

  function getState() {
    const State = getStateMod();
    return State ? State.getState() : null;
  }

  function toMc(currency, amount) {
    const Eco = getEconomy();
    if (Eco && typeof Eco.toMcValue === 'function') {
      return Eco.toMcValue(currency, amount);
    }
    const Cat = getCatalog();
    const rate = Cat && typeof Cat.getCurrencyRateMc === 'function'
      ? Cat.getCurrencyRateMc(currency)
      : (currency === 'MC' ? 1 : 0);
    return Math.round((Number(amount) || 0) * rate);
  }

  function getItemMcValue(inst) {
    if (!inst) return 0;
    return toMc(inst.sellCurrency || 'MC', inst.value || 0);
  }

  function getSessionLockedUids(s) {
    const set = new Set();
    if (s && s.activeSession && Array.isArray(s.activeSession.lockedUids)) {
      s.activeSession.lockedUids.forEach((u) => set.add(String(u)));
    }
    return set;
  }

  function isItemProtected(inst, s) {
    if (!inst) return true;
    if (inst.locked) return true;
    const lockedBySession = getSessionLockedUids(s || getState());
    return lockedBySession.has(inst.uid);
  }

  // --- WZBOGACANIE INSTANCJI O METADANE Z KATALOGU ---
  function enrichInstance(inst) {
    if (!inst) return null;
    const Cat = getCatalog();
    const I18n = getI18n();
    const def = Cat && typeof Cat.getItem === 'function' ? Cat.getItem(inst.itemId) : null;
    const rarityDef = (Cat && Cat.RARITIES && Cat.RARITIES[inst.rarity]) || {
      id: inst.rarity || 'common',
      order: 0,
      color: '#94a3b8',
      bg: 'rgba(148,163,184,0.12)',
      glow: 'rgba(148,163,184,0.25)',
      xp: 8,
      next: null,
      contractInput: 0
    };
    const finishDef = (Cat && Array.isArray(Cat.FINISHES) && Cat.FINISHES.find((f) => f.id === inst.finish)) || {
      id: inst.finish || 'standard',
      mult: 1,
      shardMult: 1,
      badgeColor: '#94a3b8'
    };

    const localizedName = def
      ? (I18n ? I18n.pick(def.name) : (def.name.pl || def.name.en || def.id))
      : inst.itemId;

    return {
      ...inst,
      def,
      name: localizedName,
      icon: def ? def.icon : '◈',
      set: def ? def.set : 'unknown',
      stats: def && def.stats ? def.stats : null,
      rarityDef,
      finishDef,
      valueMc: getItemMcValue(inst)
    };
  }

  function getItemByUid(uid) {
    const s = getState();
    if (!s || !Array.isArray(s.inventory)) return null;
    return s.inventory.find((it) => it.uid === uid) || null;
  }

  function getEnrichedItem(uid) {
    const raw = getItemByUid(uid);
    return raw ? enrichInstance(raw) : null;
  }

  function getCapacityInfo() {
    const s = getState();
    const used = s && Array.isArray(s.inventory) ? s.inventory.length : 0;
    return {
      used,
      max: MAX_INVENTORY_LIMIT,
      free: Math.max(0, MAX_INVENTORY_LIMIT - used),
      isFull: used >= MAX_INVENTORY_LIMIT
    };
  }

  function hasSpace(count = 1) {
    return getCapacityInfo().free >= Math.max(0, Math.floor(Number(count) || 1));
  }

  // --- WEWNĘTRZNY HELPER DO ATOMOWYCH TRANSAKCJI (WYWOŁYWANY W State.mutate) ---
  // Pozwala modułom (Skrzynki / Paczki / Kontrakty / Upgrader) dodać dropy
  // w tej samej atomowej transakcji co pobranie waluty (commit-before-animate).
  function applyItemsToState(s, instances) {
    const list = Array.isArray(instances) ? instances.filter(Boolean) : [];
    const added = [];
    const overflowSold = {};
    const newlyDiscoveredIds = [];
    let bestDropUpdated = false;

    for (let i = 0; i < list.length; i++) {
      const inst = list[i];
      if (!inst || !inst.itemId) continue;

      // 1. Aktualizacja albumu kolekcji (zawsze, nawet przy auto-sprzedaży nadwyżki)
      if (!s.collection || typeof s.collection !== 'object') s.collection = {};
      const colEntry = s.collection[inst.itemId];
      if (!colEntry) {
        s.collection[inst.itemId] = {
          firstAt: inst.obtainedAt || Date.now(),
          count: 1,
          finishes: [inst.finish || 'standard'],
          bestFloat: typeof inst.float === 'number' ? inst.float : 0.5
        };
        newlyDiscoveredIds.push(inst.itemId);
      } else {
        colEntry.count = (colEntry.count || 0) + 1;
        const fin = inst.finish || 'standard';
        if (!Array.isArray(colEntry.finishes)) colEntry.finishes = [];
        if (!colEntry.finishes.includes(fin)) colEntry.finishes.push(fin);
        if (typeof inst.float === 'number' && inst.float < (colEntry.bestFloat || 1)) {
          colEntry.bestFloat = inst.float;
        }
      }

      // 2. Aktualizacja rekordu bestDrop (porównywane w MC)
      const instMc = getItemMcValue(inst);
      const prevBestMc = s.stats && s.stats.bestDrop
        ? toMc(s.stats.bestDrop.sellCurrency || 'MC', s.stats.bestDrop.value || 0)
        : 0;
      if (instMc > prevBestMc) {
        s.stats.bestDrop = {
          itemId: inst.itemId,
          value: inst.value,
          sellCurrency: inst.sellCurrency || 'MC',
          finish: inst.finish || 'standard',
          float: inst.float,
          obtainedAt: inst.obtainedAt || Date.now()
        };
        bestDropUpdated = true;
      }

      // 3. Dodanie do ekwipunku lub bezpieczna auto-sprzedaż nadwyżki
      if (s.inventory.length < MAX_INVENTORY_LIMIT) {
        s.inventory.unshift(inst);
        added.push(inst);
      } else {
        const cur = inst.sellCurrency || 'MC';
        const val = Math.max(1, Math.floor(Number(inst.value) || 1));
        s.balances[cur] = (s.balances[cur] || 0) + val;
        overflowSold[cur] = (overflowSold[cur] || 0) + val;
      }
    }

    return {
      added,
      overflowSold,
      newlyDiscoveredIds,
      bestDropUpdated
    };
  }

  // --- DODAWANIE PRZEDMIOTÓW (PUBLICZNE API) ---
  function addItems(instances, options = {}) {
    const State = getStateMod();
    const Eco = getEconomy();
    if (!State) return { ok: false, errorCode: 'STATE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const list = Array.isArray(instances) ? instances.filter(Boolean) : [instances].filter(Boolean);
    if (!list.length) return { ok: false, errorCode: 'EMPTY_ITEMS' };

    let applyResult = null;
    const xpGain = Math.max(0, Math.floor(Number(options.xp) || 0));

    let res;
    if (Eco && xpGain > 0) {
      res = Eco.transact({
        xp: xpGain,
        statsDelta: options.statsDelta,
        reason: options.reason || 'inventory_add',
        backup: Boolean(options.backup),
        onMutate: (s) => {
          applyResult = applyItemsToState(s, list);
        }
      });
    } else {
      res = State.mutate((s) => {
        applyResult = applyItemsToState(s, list);
        if (options.statsDelta && typeof options.statsDelta === 'object') {
          Object.keys(options.statsDelta).forEach((k) => {
            if (typeof s.stats[k] === 'number') {
              s.stats[k] = Math.max(0, s.stats[k] + Math.floor(Number(options.statsDelta[k]) || 0));
            }
          });
        }
      }, {
        immediate: options.immediate !== false,
        backup: Boolean(options.backup),
        reason: options.reason || 'inventory_add'
      });
    }

    if (!res.ok) return { ok: false, errorCode: res.errorCode || 'ADD_FAILED' };

    emit('added', applyResult);
    return { ok: true, ...applyResult };
  }

  function grantItemById(itemId, options = {}) {
    const Cat = getCatalog();
    const Rng = getRng();
    if (!Cat || !Rng) return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    const def = Cat.getItem(itemId);
    if (!def) return { ok: false, errorCode: 'UNKNOWN_ITEM' };

    const inst = Rng.createItemInstance(def, {
      source: options.source || 'grant',
      forcedFinish: options.forcedFinish,
      forcedFloat: options.forcedFloat,
      allowFinish: options.allowFinish
    });

    return addItems([inst], options);
  }

  // --- BLOKOWANIE PRZEDMIOTÓW (KŁÓDKA) ---
  function setLock(uid, locked) {
    const State = getStateMod();
    if (!State) return { ok: false, errorCode: 'STATE_UNAVAILABLE' };

    let updated = null;
    const res = State.mutate((s) => {
      const target = s.inventory.find((it) => it.uid === uid);
      if (!target) return false;
      target.locked = Boolean(locked);
      updated = target;
      return true;
    }, { immediate: true, reason: 'inventory_lock' });

    if (!res.ok || !updated) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    emit('locked', { uid, locked: updated.locked });
    return { ok: true, uid, locked: updated.locked };
  }

  function toggleLock(uid) {
    const item = getItemByUid(uid);
    if (!item) return { ok: false, errorCode: 'ITEM_NOT_FOUND' };
    return setLock(uid, !item.locked);
  }

  // --- SPRZEDAŻ (POJEDYNCZA, ZBIORCZA, DUPLIKATY, WSZYSTKIE ODBLOKOWANE) ---
  function sellMany(uids, options = {}) {
    const Eco = getEconomy();
    const State = getStateMod();
    if (!Eco || !State) return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const uniqueUids = Array.from(new Set((Array.isArray(uids) ? uids : []).map(String)));
    if (!uniqueUids.length) return { ok: false, errorCode: 'NO_ITEMS' };

    const s = getState();
    const sessionLocked = getSessionLockedUids(s);
    const uidSet = new Set(uniqueUids);
    const toSell = [];
    let skippedLocked = 0;

    for (let i = 0; i < s.inventory.length; i++) {
      const it = s.inventory[i];
      if (!uidSet.has(it.uid)) continue;
      if (it.locked || sessionLocked.has(it.uid)) {
        skippedLocked++;
        continue;
      }
      toSell.push(it);
    }

    if (!toSell.length) {
      return {
        ok: false,
        errorCode: skippedLocked > 0 ? 'ITEM_LOCKED' : 'ITEM_NOT_FOUND'
      };
    }

    const creditMap = {};
    const soldUidSet = new Set();
    toSell.forEach((it) => {
      const cur = it.sellCurrency || 'MC';
      const val = Math.max(1, Math.floor(Number(it.value) || 1));
      creditMap[cur] = (creditMap[cur] || 0) + val;
      soldUidSet.add(it.uid);
    });

    const tx = Eco.transact({
      credit: creditMap,
      reason: options.reason || 'inventory_sell',
      backup: toSell.length >= 5,
      history: {
        type: 'sell',
        count: toSell.length,
        received: creditMap
      },
      onMutate: (st) => {
        st.inventory = st.inventory.filter((it) => !soldUidSet.has(it.uid));
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      count: toSell.length,
      skippedLocked,
      received: creditMap,
      soldItems: toSell
    };
    emit('sold', payload);
    return payload;
  }

  function sellItem(uid) {
    return sellMany([uid], { reason: 'inventory_sell_single' });
  }

  // Wybiera duplikaty do przetworzenia: dla każdego itemId ZAWSZE zostawia 1 najlepszą sztukę
  // (priorytet: zablokowany kłódką -> najwyższa wartość MC -> najniższy Float).
  function getDuplicateCandidates() {
    const s = getState();
    if (!s || !Array.isArray(s.inventory) || s.inventory.length === 0) {
      return { items: [], count: 0, sellTotals: {}, salvageShards: 0 };
    }

    const sessionLocked = getSessionLockedUids(s);
    const groups = new Map();

    s.inventory.forEach((it) => {
      if (!groups.has(it.itemId)) groups.set(it.itemId, []);
      groups.get(it.itemId).push(it);
    });

    const dupes = [];
    const sellTotals = {};
    let salvageShards = 0;

    groups.forEach((list) => {
      if (list.length <= 1) return;
      const sorted = list.slice().sort((a, b) => {
        const aLock = (a.locked || sessionLocked.has(a.uid)) ? 1 : 0;
        const bLock = (b.locked || sessionLocked.has(b.uid)) ? 1 : 0;
        if (bLock !== aLock) return bLock - aLock;
        const valDiff = getItemMcValue(b) - getItemMcValue(a);
        if (valDiff !== 0) return valDiff;
        return (a.float || 1) - (b.float || 1);
      });

      // Index 0 zostaje w kolekcji gracza; indeksy 1..N (jeśli odblokowane) są duplikatami
      for (let i = 1; i < sorted.length; i++) {
        const cand = sorted[i];
        if (cand.locked || sessionLocked.has(cand.uid)) continue;
        dupes.push(cand);
        const cur = cand.sellCurrency || 'MC';
        sellTotals[cur] = (sellTotals[cur] || 0) + Math.max(1, Math.floor(Number(cand.value) || 1));
        salvageShards += Math.max(1, Math.floor(Number(cand.salvageValue) || 1));
      }
    });

    return {
      items: dupes,
      count: dupes.length,
      sellTotals,
      salvageShards
    };
  }

  function getUnlockedSummary() {
    const s = getState();
    if (!s || !Array.isArray(s.inventory)) {
      return { items: [], count: 0, sellTotals: {}, salvageShards: 0 };
    }
    const sessionLocked = getSessionLockedUids(s);
    const unlocked = [];
    const sellTotals = {};
    let salvageShards = 0;

    s.inventory.forEach((it) => {
      if (it.locked || sessionLocked.has(it.uid)) return;
      unlocked.push(it);
      const cur = it.sellCurrency || 'MC';
      sellTotals[cur] = (sellTotals[cur] || 0) + Math.max(1, Math.floor(Number(it.value) || 1));
      salvageShards += Math.max(1, Math.floor(Number(it.salvageValue) || 1));
    });

    return {
      items: unlocked,
      count: unlocked.length,
      sellTotals,
      salvageShards
    };
  }

  function sellDuplicates() {
    const dupes = getDuplicateCandidates();
    if (!dupes.count) return { ok: false, errorCode: 'NO_DUPLICATES' };
    return sellMany(dupes.items.map((it) => it.uid), { reason: 'inventory_sell_dupes' });
  }

  function sellAllUnlocked() {
    const summary = getUnlockedSummary();
    if (!summary.count) return { ok: false, errorCode: 'NO_UNLOCKED_ITEMS' };
    return sellMany(summary.items.map((it) => it.uid), { reason: 'inventory_sell_all' });
  }

  // --- ROZKŁAD NA ODŁAMKI (SALVAGE -> JEDNOKIERUNKOWE SH) ---
  function salvageMany(uids, options = {}) {
    const Eco = getEconomy();
    const State = getStateMod();
    if (!Eco || !State) return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const uniqueUids = Array.from(new Set((Array.isArray(uids) ? uids : []).map(String)));
    if (!uniqueUids.length) return { ok: false, errorCode: 'NO_ITEMS' };

    const s = getState();
    const sessionLocked = getSessionLockedUids(s);
    const uidSet = new Set(uniqueUids);
    const toSalvage = [];
    let skippedLocked = 0;

    for (let i = 0; i < s.inventory.length; i++) {
      const it = s.inventory[i];
      if (!uidSet.has(it.uid)) continue;
      if (it.locked || sessionLocked.has(it.uid)) {
        skippedLocked++;
        continue;
      }
      toSalvage.push(it);
    }

    if (!toSalvage.length) {
      return {
        ok: false,
        errorCode: skippedLocked > 0 ? 'ITEM_LOCKED' : 'ITEM_NOT_FOUND'
      };
    }

    let totalShards = 0;
    const salvageUidSet = new Set();
    toSalvage.forEach((it) => {
      totalShards += Math.max(1, Math.floor(Number(it.salvageValue) || 1));
      salvageUidSet.add(it.uid);
    });

    const tx = Eco.transact({
      credit: { SH: totalShards },
      xp: Math.min(80, Math.max(2, toSalvage.length * 2)),
      reason: options.reason || 'inventory_salvage',
      backup: toSalvage.length >= 5,
      trackStats: false,
      history: {
        type: 'salvage',
        count: toSalvage.length,
        shards: totalShards
      },
      onMutate: (st) => {
        st.inventory = st.inventory.filter((it) => !salvageUidSet.has(it.uid));
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      count: toSalvage.length,
      skippedLocked,
      shards: totalShards,
      salvagedItems: toSalvage
    };
    emit('salvaged', payload);
    return payload;
  }

  function salvageItem(uid) {
    return salvageMany([uid], { reason: 'inventory_salvage_single' });
  }

  function salvageDuplicates() {
    const dupes = getDuplicateCandidates();
    if (!dupes.count) return { ok: false, errorCode: 'NO_DUPLICATES' };
    return salvageMany(dupes.items.map((it) => it.uid), { reason: 'inventory_salvage_dupes' });
  }

  function salvageAllUnlocked() {
    const summary = getUnlockedSummary();
    if (!summary.count) return { ok: false, errorCode: 'NO_UNLOCKED_ITEMS' };
    return salvageMany(summary.items.map((it) => it.uid), { reason: 'inventory_salvage_all' });
  }

  // --- KONTRAKTY TRADE-UP (5 PRZEDMIOTÓW TEJ SAMEJ RZADKOŚCI -> 1 POZIOM WYŻEJ) ---
  function previewContract(uids) {
    const Cat = getCatalog();
    const s = getState();
    if (!Cat || !s) return { valid: false, errorCode: 'ENGINE_UNAVAILABLE' };

    const uniqueUids = Array.from(new Set((Array.isArray(uids) ? uids : []).map(String)));
    if (!uniqueUids.length) return { valid: false, errorCode: 'EMPTY_SELECTION' };

    const sessionLocked = getSessionLockedUids(s);
    const items = [];
    for (let i = 0; i < uniqueUids.length; i++) {
      const found = s.inventory.find((it) => it.uid === uniqueUids[i]);
      if (!found) return { valid: false, errorCode: 'ITEM_NOT_FOUND' };
      if (found.locked || sessionLocked.has(found.uid)) {
        return { valid: false, errorCode: 'ITEM_LOCKED' };
      }
      items.push(found);
    }

    const baseRarity = items[0].rarity;
    const rarityDef = Cat.RARITIES[baseRarity];
    if (!rarityDef || !rarityDef.next || rarityDef.contractInput <= 0) {
      return { valid: false, errorCode: 'MAX_RARITY' };
    }

    const requiredCount = rarityDef.contractInput;
    if (items.some((it) => it.rarity !== baseRarity)) {
      return { valid: false, errorCode: 'RARITY_MISMATCH', requiredCount };
    }
    if (items.length !== requiredCount) {
      return { valid: false, errorCode: 'INVALID_COUNT', requiredCount, currentCount: items.length };
    }

    const targetRarity = rarityDef.next;
    const totalInputMc = items.reduce((sum, it) => sum + getItemMcValue(it), 0);

    // Pula wyjściowa budowana proporcjonalnie z zestawów (setów) przedmiotów wejściowych
    // (zamyka lukę 5 tanich itemów -> drogi item z innego zestawu)
    const setCounts = new Map();
    items.forEach((it) => {
      const def = Cat.getItem(it.itemId);
      const setId = def ? def.set : null;
      if (setId) setCounts.set(setId, (setCounts.get(setId) || 0) + 1);
    });

    const outcomeWeights = new Map();
    setCounts.forEach((countInSet, setId) => {
      const candidates = Cat.getItemsByRarity(targetRarity, (def) => def.set === setId);
      if (candidates.length > 0) {
        const sharePerItem = countInSet / candidates.length;
        candidates.forEach((def) => {
          outcomeWeights.set(def.id, (outcomeWeights.get(def.id) || 0) + sharePerItem);
        });
      }
    });

    // Bezpieczny fallback gdyby nowy zestaw nie miał następnej rzadkości — ograniczony wartością
    if (outcomeWeights.size === 0) {
      const fallback = Cat.getItemsByRarity(targetRarity, (def) => (
        toMc(def.sellCurrency || 'MC', def.baseValue || 0) <= totalInputMc * 0.85
      ));
      fallback.forEach((def) => outcomeWeights.set(def.id, 1));
    }

    if (outcomeWeights.size === 0) {
      return { valid: false, errorCode: 'NO_TARGETS' };
    }

    let totalW = 0;
    outcomeWeights.forEach((w) => { totalW += w; });

    const outcomes = [];
    outcomeWeights.forEach((w, itemId) => {
      const def = Cat.getItem(itemId);
      if (!def) return;
      outcomes.push({
        itemId,
        def,
        weight: w,
        chancePct: Math.round((w / totalW) * 10000) / 100
      });
    });
    outcomes.sort((a, b) => b.chancePct - a.chancePct);

    // Średni Float wejściowy (delikatnie wpływa na Float wyjściowy)
    const avgFloat = items.reduce((sum, it) => sum + (Number(it.float) || 0.5), 0) / items.length;

    // Dziedziczenie wykończenia (np. 5x Foil zwiększa szansę na wyższe wykończenie, bez inflacji)
    const finishWeights = { standard: 0, foil: 0, holo: 0, gold: 0 };
    items.forEach((it) => {
      const f = finishWeights[it.finish] !== undefined ? it.finish : 'standard';
      finishWeights[f] += 1;
    });

    return {
      valid: true,
      inputRarity: baseRarity,
      targetRarity,
      requiredCount,
      totalInputMc,
      avgFloat: Math.round(avgFloat * 10000) / 10000,
      finishWeights,
      outcomes,
      inputItems: items
    };
  }

  function executeContract(uids) {
    const Cat = getCatalog();
    const Rng = getRng();
    const Eco = getEconomy();
    if (!Cat || !Rng || !Eco) return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };

    const preview = previewContract(uids);
    if (!preview.valid) return { ok: false, errorCode: preview.errorCode };

    const picked = Rng.pickWeighted(preview.outcomes, (o) => o.weight);
    if (!picked || !picked.entry || !picked.entry.def) {
      return { ok: false, errorCode: 'ROLL_FAILED' };
    }

    // Wybór wykończenia: 70% z tabeli wejściowej + 30% ze standardowej tabeli (uczciwe i bez inflacji)
    const finishTable = Cat.FINISHES.map((f) => {
      const inputShare = (preview.finishWeights[f.id] || 0) / preview.requiredCount;
      const baseShare = (f.weight || 0) / 100;
      return {
        ...f,
        weight: Math.max(0.001, inputShare * 70 + baseShare * 30)
      };
    });

    // Wyjściowy Float bazuje na średnim wejściowym z lekką wariancją +/- 0.12
    const jitter = (Rng.randomFloat() - 0.5) * 0.24;
    const outFloat = Math.min(0.9999, Math.max(0.0001, Math.round((preview.avgFloat + jitter) * 10000) / 10000));

    const rewardInst = Rng.createItemInstance(picked.entry.def, {
      finishTable,
      forcedFloat: outFloat,
      source: 'contract'
    });

    const inputUidSet = new Set(preview.inputItems.map((it) => it.uid));
    const targetRarityDef = Cat.RARITIES[preview.targetRarity];
    const xpGain = targetRarityDef ? Math.max(15, Math.round(targetRarityDef.xp * 0.8)) : 20;
    let applyRes = null;

    const tx = Eco.transact({
      xp: xpGain,
      statsDelta: { contractsDone: 1 },
      reason: 'contract_tradeup',
      backup: true,
      history: {
        type: 'contract',
        fromRarity: preview.inputRarity,
        toRarity: preview.targetRarity,
        itemId: rewardInst.itemId,
        finish: rewardInst.finish,
        value: rewardInst.value,
        sellCurrency: rewardInst.sellCurrency
      },
      onMutate: (s) => {
        // Weryfikacja, czy wszystkie przedmioty nadal istnieją i są odblokowane
        const existing = s.inventory.filter((it) => inputUidSet.has(it.uid) && !it.locked);
        if (existing.length !== preview.requiredCount) return false;
        s.inventory = s.inventory.filter((it) => !inputUidSet.has(it.uid));
        applyRes = applyItemsToState(s, [rewardInst]);
        return true;
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      reward: enrichInstance(rewardInst),
      rawReward: rewardInst,
      newlyDiscovered: applyRes ? applyRes.newlyDiscoveredIds.includes(rewardInst.itemId) : false,
      xp: tx.xp
    };
    emit('contract', payload);
    return payload;
  }

  // --- SILNIK UPGRADERA (ULEPSZANIE PRZEDMIOTU LUB WALUTY W CEL Z KATALOGU) ---
  function previewUpgrade(options = {}) {
    const Cat = getCatalog();
    const Eco = getEconomy();
    const s = getState();
    if (!Cat || !Eco || !s) return { valid: false, errorCode: 'ENGINE_UNAVAILABLE' };

    const targetDef = Cat.getItem(options.targetItemId);
    if (!targetDef) return { valid: false, errorCode: 'INVALID_TARGET' };

    const finishId = ['standard', 'foil', 'holo', 'gold'].includes(options.targetFinish)
      ? options.targetFinish
      : 'standard';
    const finishDef = Cat.FINISHES.find((f) => f.id === finishId) || Cat.FINISHES[0];

    const targetBaseValue = Math.max(1, Math.round((targetDef.baseValue || 1) * (finishDef.mult || 1)));
    const targetMc = toMc(targetDef.sellCurrency || 'MC', targetBaseValue);
    if (targetMc <= 0) return { valid: false, errorCode: 'INVALID_TARGET' };

    let inputMode = 'item';
    let inputItem = null;
    let inputCurrency = null;
    let inputAmount = 0;
    let inputMc = 0;

    if (options.inputUid) {
      inputMode = 'item';
      const found = s.inventory.find((it) => it.uid === options.inputUid);
      if (!found) return { valid: false, errorCode: 'ITEM_NOT_FOUND' };
      if (isItemProtected(found, s)) return { valid: false, errorCode: 'ITEM_LOCKED' };
      inputItem = found;
      inputMc = getItemMcValue(found);
    } else if (options.inputCurrency && Number(options.inputAmount) > 0) {
      inputMode = 'currency';
      inputCurrency = String(options.inputCurrency);
      if (inputCurrency === 'SH' || !Cat.CURRENCIES[inputCurrency]) {
        return { valid: false, errorCode: 'INVALID_CURRENCY' };
      }
      inputAmount = Math.floor(Number(options.inputAmount));
      inputMc = toMc(inputCurrency, inputAmount);
    } else {
      return { valid: false, errorCode: 'INVALID_INPUT' };
    }

    if (inputMc <= 0 || inputMc >= targetMc * 0.95) {
      return { valid: false, errorCode: 'TARGET_TOO_CHEAP', inputMc, targetMc };
    }

    const rawChance = (inputMc / targetMc) * (1 - UPGRADER_HOUSE_EDGE) * 100;
    if (rawChance < UPGRADER_MIN_CHANCE) {
      return { valid: false, errorCode: 'CHANCE_TOO_LOW', rawChance, inputMc, targetMc };
    }

    const baseChancePct = Math.min(
      UPGRADER_MAX_CHANCE,
      Math.max(UPGRADER_MIN_CHANCE, Math.round(rawChance * 100) / 100)
    );

    const stabilizerCostSh = Math.max(10, Math.round(Math.sqrt(targetMc) * 0.9));
    const useStabilizer = Boolean(options.useStabilizer);
    const chancePct = useStabilizer
      ? Math.min(UPGRADER_MAX_BOOSTED, Math.round((baseChancePct + UPGRADER_STAB_BONUS_PCT) * 100) / 100)
      : baseChancePct;

    const spendMap = {};
    if (inputMode === 'currency') spendMap[inputCurrency] = inputAmount;
    if (useStabilizer) spendMap.SH = stabilizerCostSh;

    const affordable = Eco.canAfford(spendMap);
    const failShards = Math.max(2, Math.round(Math.sqrt(inputMc) * 0.55));
    const multiplier = Math.round((targetMc / inputMc) * 100) / 100;

    return {
      valid: true,
      inputMode,
      inputItem,
      inputCurrency,
      inputAmount,
      inputMc,
      targetDef,
      targetFinish: finishId,
      targetBaseValue,
      targetMc,
      multiplier,
      baseChancePct,
      chancePct,
      useStabilizer,
      stabilizerCostSh,
      stabilizerBonusPct: UPGRADER_STAB_BONUS_PCT,
      failShards,
      spendMap,
      affordable
    };
  }

  function executeUpgrade(options = {}) {
    const Rng = getRng();
    const Eco = getEconomy();
    const Cat = getCatalog();
    if (!Rng || !Eco || !Cat) return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };

    const preview = previewUpgrade(options);
    if (!preview.valid) return { ok: false, errorCode: preview.errorCode };
    if (!preview.affordable) {
      const missing = Object.keys(preview.spendMap).find((c) => Eco.getBalance(c) < preview.spendMap[c]) || 'MC';
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: missing };
    }

    const rollResult = Rng.rollTargetPercent(preview.chancePct);
    const won = rollResult.won;

    let rewardInst = null;
    if (won) {
      rewardInst = Rng.createItemInstance(preview.targetDef, {
        forcedFinish: preview.targetFinish,
        source: 'upgrader'
      });
    }

    const rarityDef = Cat.RARITIES[preview.targetDef.rarity];
    const xpGain = won
      ? Math.max(15, rarityDef ? rarityDef.xp : 25)
      : Math.max(4, Math.round((rarityDef ? rarityDef.xp : 12) * 0.25));

    let applyRes = null;

    const tx = Eco.transact({
      spend: preview.spendMap,
      credit: won ? {} : { SH: preview.failShards },
      xp: xpGain,
      statsDelta: won
        ? { gamesPlayed: 1, upgradesWon: 1 }
        : { gamesPlayed: 1, upgradesLost: 1 },
      reason: won ? 'upgrader_win' : 'upgrader_fail',
      backup: true,
      history: {
        type: 'upgrader',
        won,
        chancePct: preview.chancePct,
        roll: rollResult.roll,
        targetItemId: preview.targetDef.id,
        targetFinish: preview.targetFinish,
        inputMc: preview.inputMc,
        targetMc: preview.targetMc
      },
      onMutate: (s) => {
        if (preview.inputMode === 'item') {
          const idx = s.inventory.findIndex((it) => it.uid === preview.inputItem.uid && !it.locked);
          if (idx === -1) return false;
          s.inventory.splice(idx, 1);
        }
        if (won && rewardInst) {
          applyRes = applyItemsToState(s, [rewardInst]);
        }
        return true;
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      won,
      chancePct: preview.chancePct,
      roll: rollResult.roll,
      multiplier: preview.multiplier,
      reward: rewardInst ? enrichInstance(rewardInst) : null,
      rawReward: rewardInst,
      shardsRecovered: won ? 0 : preview.failShards,
      newlyDiscovered: Boolean(won && applyRes && applyRes.newlyDiscoveredIds.includes(rewardInst.itemId)),
      xp: tx.xp
    };
    emit('upgrade', payload);
    return payload;
  }

  // --- FILTROWANIE, SORTOWANIE I ALBUM KOLEKCJI ---
  function getItems(options = {}) {
    const s = getState();
    const Cat = getCatalog();
    if (!s || !Array.isArray(s.inventory)) return [];

    const query = String(options.search || '').trim().toLowerCase();
    const rarity = options.rarity && options.rarity !== 'all' ? options.rarity : null;
    const finish = options.finish && options.finish !== 'all' ? options.finish : null;
    const kind = options.kind && options.kind !== 'all' ? options.kind : null;
    const setId = options.set && options.set !== 'all' ? options.set : null;
    const lockedOnly = Boolean(options.lockedOnly);
    const unlockedOnly = Boolean(options.unlockedOnly);
    const sortBy = options.sort || 'newest';

    let list = s.inventory.map(enrichInstance).filter(Boolean);

    if (rarity) list = list.filter((it) => it.rarity === rarity);
    if (finish) list = list.filter((it) => it.finish === finish);
    if (kind) list = list.filter((it) => it.kind === kind);
    if (setId) list = list.filter((it) => it.set === setId);
    if (lockedOnly) list = list.filter((it) => it.locked);
    if (unlockedOnly) list = list.filter((it) => !it.locked);

    if (query) {
      list = list.filter((it) => {
        if (it.name.toLowerCase().includes(query)) return true;
        if (it.serial.toLowerCase().includes(query)) return true;
        if (it.def && it.def.name) {
          const allNames = Object.values(it.def.name).join(' ').toLowerCase();
          if (allNames.includes(query)) return true;
        }
        return false;
      });
    }

    const rarityOrder = (id) => (Cat && Cat.RARITIES && Cat.RARITIES[id] ? Cat.RARITIES[id].order : 0);

    list.sort((a, b) => {
      if (sortBy === 'value_desc') return (b.valueMc - a.valueMc) || (b.obtainedAt - a.obtainedAt);
      if (sortBy === 'value_asc') return (a.valueMc - b.valueMc) || (b.obtainedAt - a.obtainedAt);
      if (sortBy === 'rarity') return (rarityOrder(b.rarity) - rarityOrder(a.rarity)) || (b.valueMc - a.valueMc);
      if (sortBy === 'float') return (a.float - b.float) || (b.valueMc - a.valueMc);
      return (b.obtainedAt - a.obtainedAt) || (b.valueMc - a.valueMc);
    });

    return list;
  }

  function getCollectionProgress(filterOptions = {}) {
    const Cat = getCatalog();
    const I18n = getI18n();
    const s = getState();
    if (!Cat || !s) return { discovered: 0, total: 0, percent: 0, entries: [] };

    const col = s.collection || {};
    const setFilter = filterOptions.set && filterOptions.set !== 'all' ? filterOptions.set : null;
    const rarityFilter = filterOptions.rarity && filterOptions.rarity !== 'all' ? filterOptions.rarity : null;

    let allDefs = Cat.ITEMS.slice();
    if (setFilter) allDefs = allDefs.filter((d) => d.set === setFilter);
    if (rarityFilter) allDefs = allDefs.filter((d) => d.rarity === rarityFilter);

    let discovered = 0;
    const entries = allDefs.map((def) => {
      const rec = col[def.id] || null;
      const isDiscovered = Boolean(rec && rec.count > 0);
      if (isDiscovered) discovered++;
      const rarityDef = Cat.RARITIES[def.rarity] || Cat.RARITIES.common;
      return {
        itemId: def.id,
        def,
        name: I18n ? I18n.pick(def.name) : (def.name.pl || def.name.en || def.id),
        icon: def.icon || '◈',
        rarity: def.rarity,
        rarityDef,
        set: def.set,
        kind: def.kind,
        baseValue: def.baseValue,
        sellCurrency: def.sellCurrency || 'MC',
        discovered: isDiscovered,
        count: rec ? rec.count : 0,
        finishes: rec && Array.isArray(rec.finishes) ? rec.finishes.slice() : [],
        bestFloat: rec ? rec.bestFloat : null,
        firstAt: rec ? rec.firstAt : null
      };
    });

    const total = entries.length;
    const percent = total > 0 ? Math.round((discovered / total) * 1000) / 10 : 0;

    return { discovered, total, percent, entries };
  }

  function subscribe(cb) {
    if (typeof cb === 'function') listeners.add(cb);
    return () => listeners.delete(cb);
  }

  window.VaultModules.Inventory = {
    MAX_INVENTORY_LIMIT,
    enrichInstance,
    getItemByUid,
    getEnrichedItem,
    getCapacityInfo,
    hasSpace,
    isItemProtected,
    applyItemsToState,
    addItems,
    grantItemById,
    setLock,
    toggleLock,
    sellItem,
    sellMany,
    sellDuplicates,
    sellAllUnlocked,
    salvageItem,
    salvageMany,
    salvageDuplicates,
    salvageAllUnlocked,
    getDuplicateCandidates,
    getUnlockedSummary,
    previewContract,
    executeContract,
    previewUpgrade,
    executeUpgrade,
    getItems,
    getCollectionProgress,
    subscribe
  };
})();
