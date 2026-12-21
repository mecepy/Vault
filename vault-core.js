/* ==========================================================================
   MECEPY VAULT — Moduł 10/10: Główny rdzeń łączący cały silnik (Orchestrator)
   Eksport: window.MecepyVault (oraz alias window.VaultModules.Core)
   Zależności: I18n, Crypto, Rng, Catalog, State, Economy, Inventory, Audio, Fx
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const REQUIRED_MODULES = [
    'I18n', 'Crypto', 'Rng', 'Catalog', 'State',
    'Economy', 'Inventory', 'Audio', 'Fx'
  ];

  // --- DODATKOWE KOMUNIKATY BŁĘDÓW (PL / EN / ES) REJESTROWANE W I18N ---
  const CORE_EXTRA_DICT = {
    pl: {
      'err.minLevel': 'Wymagany poziom: {level}.',
      'err.cooldown': 'Poczekaj jeszcze {time}.',
      'err.dailyLimit': 'Osiągnięto dzisiejszy limit tej akcji.',
      'err.activeSession': 'Najpierw dokończ rozpoczętą rundę gry.',
      'err.passRequired': 'Ten plik zapisu jest chroniony hasłem. Wpisz hasło i spróbuj ponownie.',
      'err.chanceTooLow': 'Szansa powodzenia jest zbyt niska (minimum 1%).',
      'err.targetTooCheap': 'Cel musi mieć wartość wyższą niż stawka wejściowa.',
      'err.maxRarity': 'Ten przedmiot ma już najwyższą rzadkość.',
      'err.noTargets': 'Brak dostępnych celów dla wybranego zestawu.',
      'err.invalidCount': 'Wybierz dokładnie {count} przedmiotów tej samej rzadkości.',
      'err.rarityMismatch': 'Wszystkie przedmioty w kontrakcie muszą mieć tę samą rzadkość.',
      'err.seasonalInactive': 'Ta oferta wymaga aktywnego motywu sezonowego lub posiadanych Tokenów (ST).',
      'err.generic': 'Nie udało się wykonać operacji.',
      'loot.newDiscovery': 'Nowy wpis w kolekcji!',
      'loot.levelUp': 'Awans! Osiągnięto poziom {level}.'
    },
    en: {
      'err.minLevel': 'Level {level} required.',
      'err.cooldown': 'Please wait {time}.',
      'err.dailyLimit': 'Daily limit reached for this action.',
      'err.activeSession': 'Finish your active game round first.',
      'err.passRequired': 'This save file is password-protected. Enter the passphrase and try again.',
      'err.chanceTooLow': 'Success chance is too low (minimum 1%).',
      'err.targetTooCheap': 'Target value must be higher than the input value.',
      'err.maxRarity': 'This item is already at maximum rarity.',
      'err.noTargets': 'No valid target items available for this set.',
      'err.invalidCount': 'Select exactly {count} items of the same rarity.',
      'err.rarityMismatch': 'All contract items must share the same rarity.',
      'err.seasonalInactive': 'Requires an active seasonal theme or existing Seasonal Tokens (ST).',
      'err.generic': 'Operation could not be completed.',
      'loot.newDiscovery': 'New collection discovery!',
      'loot.levelUp': 'Level up! Reached level {level}.'
    },
    es: {
      'err.minLevel': 'Se requiere nivel {level}.',
      'err.cooldown': 'Espera {time} más.',
      'err.dailyLimit': 'Has alcanzado el límite diario.',
      'err.activeSession': 'Termina primero tu partida en curso.',
      'err.passRequired': 'Este archivo está protegido con contraseña. Introdúcela e inténtalo de nuevo.',
      'err.chanceTooLow': 'La probabilidad de éxito es demasiado baja (mínimo 1%).',
      'err.targetTooCheap': 'El objetivo debe tener un valor superior a la apuesta.',
      'err.maxRarity': 'Este objeto ya tiene la rareza máxima.',
      'err.noTargets': 'No hay objetivos disponibles para este conjunto.',
      'err.invalidCount': 'Selecciona exactamente {count} objetos de la misma rareza.',
      'err.rarityMismatch': 'Todos los objetos del contrato deben tener la misma rareza.',
      'err.seasonalInactive': 'Requiere un evento de temporada activo o Fichas de Temporada (ST).',
      'err.generic': 'No se pudo completar la operación.',
      'loot.newDiscovery': '¡Nuevo descubrimiento en la colección!',
      'loot.levelUp': '¡Subiste al nivel {level}!'
    }
  };

  // --- SZYNA ZDARZEŃ (EVENT BUS) ---
  const busListeners = new Map();

  function on(eventName, handler) {
    if (!eventName || typeof handler !== 'function') return () => {};
    if (!busListeners.has(eventName)) busListeners.set(eventName, new Set());
    busListeners.get(eventName).add(handler);
    return () => off(eventName, handler);
  }

  function once(eventName, handler) {
    if (typeof handler !== 'function') return () => {};
    const wrap = (payload) => {
      off(eventName, wrap);
      handler(payload);
    };
    return on(eventName, wrap);
  }

  function off(eventName, handler) {
    const set = busListeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) busListeners.delete(eventName);
  }

  function emit(eventName, payload) {
    const set = busListeners.get(eventName);
    if (set) {
      set.forEach((fn) => {
        try { fn(payload); } catch (e) {}
      });
    }
    const wildcard = busListeners.get('*');
    if (wildcard) {
      wildcard.forEach((fn) => {
        try { fn({ event: eventName, payload }); } catch (e) {}
      });
    }
  }

  // --- STAN RDZENIA ---
  let initPromise = null;
  let isReady = false;
  let timerInterval = null;
  let themeObserver = null;
  let lastThemeSignature = '';

  // Blokada akcji w trakcie animacji (zapobiega podwójnym kliknięciom i konfliktom trybów)
  let busyTag = null;
  let busySafetyTimer = null;

  // Rejestr podłączanych modułów gier (Etap 3–5)
  const gameRegistry = new Map();
  let mountedGame = null;

  function getMods() {
    const M = window.VaultModules || {};
    return {
      I18n: M.I18n,
      Crypto: M.Crypto,
      Rng: M.Rng,
      Catalog: M.Catalog,
      State: M.State,
      Economy: M.Economy,
      Inventory: M.Inventory,
      Audio: M.Audio,
      Fx: M.Fx
    };
  }

  function checkRequiredModules() {
    const M = window.VaultModules || {};
    return REQUIRED_MODULES.filter((name) => !M[name]);
  }

  // --- POMOCNIKI TEKSTOWE I SCHOWEK ---
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  async function copyText(text) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(clean);
        return true;
      }
    } catch (e) {}

    try {
      const ta = document.createElement('textarea');
      ta.value = clean;
      ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-9999px;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  // Mapuje wszystkie kody błędów silnika na czytelny, przetłumaczony komunikat (PL / EN / ES)
  function errorMessage(errorCode, meta = {}) {
    const { I18n, Catalog } = getMods();
    if (!I18n) return String(errorCode || 'Error');

    switch (errorCode) {
      case 'INSUFFICIENT_FUNDS': {
        const code = meta.currency || 'MC';
        const curName = I18n.t(`currency.${code}.short`);
        return I18n.t('err.insufficientFunds', { currency: curName });
      }
      case 'INVALID_AMOUNT':
        return I18n.t('err.invalidAmount');
      case 'ITEM_LOCKED':
        return I18n.t('err.itemLocked');
      case 'BUSY':
        return I18n.t('err.busy');
      case 'TAB_LOCKED':
        return I18n.t('save.multiTabTitle');
      case 'CLOCK_TAMPERED':
        return I18n.t('bank.clockTamper');
      case 'PASS_REQUIRED':
        return I18n.t('err.passRequired');
      case 'WRONG_PASS':
        return I18n.t('save.wrongPass');
      case 'TAMPERED':
      case 'INVALID_FORMAT':
      case 'EMPTY':
        return I18n.t('save.invalid');
      case 'MIN_LEVEL':
        return I18n.t('err.minLevel', { level: meta.minLevel || 1 });
      case 'COOLDOWN':
        return I18n.t('err.cooldown', { time: I18n.formatDuration(meta.remainingMs || 0) });
      case 'DAILY_LIMIT':
        return I18n.t('err.dailyLimit');
      case 'NET_WORTH_TOO_HIGH': {
        const limit = meta.maxNetWorthMc || (Catalog && Catalog.ECONOMY_CONFIG.bailout.maxNetWorthMc) || 100;
        return I18n.t('bank.bailoutBlocked', { limit: I18n.formatNumber(limit) });
      }
      case 'ACTIVE_SESSION':
        return I18n.t('err.activeSession');
      case 'NO_DUPLICATES':
      case 'NO_UNLOCKED_ITEMS':
        return I18n.t('profile.noUnlockedDupes');
      case 'CHANCE_TOO_LOW':
        return I18n.t('err.chanceTooLow');
      case 'TARGET_TOO_CHEAP':
        return I18n.t('err.targetTooCheap');
      case 'MAX_RARITY':
        return I18n.t('err.maxRarity');
      case 'NO_TARGETS':
        return I18n.t('err.noTargets');
      case 'INVALID_COUNT':
        return I18n.t('err.invalidCount', { count: meta.requiredCount || 5 });
      case 'RARITY_MISMATCH':
        return I18n.t('err.rarityMismatch');
      case 'SEASONAL_INACTIVE':
        return I18n.t('err.seasonalInactive');
      default:
        return I18n.t('err.generic');
    }
  }

  // --- BLOKADA AKCJI (BUSY LOCK) ---
  function acquireLock(tag = 'action', safetyTimeoutMs = 15000) {
    if (busyTag !== null) return false;
    busyTag = String(tag || 'action');
    if (busySafetyTimer) clearTimeout(busySafetyTimer);
    if (safetyTimeoutMs > 0) {
      busySafetyTimer = setTimeout(() => {
        if (busyTag === tag) releaseLock(tag);
      }, safetyTimeoutMs);
    }
    emit('busy:change', { busy: true, tag: busyTag });
    return true;
  }

  function releaseLock(tag) {
    if (busyTag === null) return;
    if (tag && busyTag !== tag) return;
    busyTag = null;
    if (busySafetyTimer) {
      clearTimeout(busySafetyTimer);
      busySafetyTimer = null;
    }
    emit('busy:change', { busy: false, tag: null });
  }

  function isBusy() {
    return busyTag !== null;
  }

  // --- INTEGRACJA Z /motywy.js ---
  function getThemeInfo() {
    const { Catalog, State } = getMods();
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    const seasonKey = root ? (root.getAttribute('data-season') || '') : '';
    const state = State ? State.getState() : null;
    const themeSync = state && state.settings ? state.settings.themeSync !== false : true;
    const profile = (seasonKey && Catalog) ? Catalog.resolveSeasonProfile(seasonKey) : null;

    let accent = '#38bdf8';
    if (root && typeof getComputedStyle === 'function') {
      const cssAccent = (getComputedStyle(root).getPropertyValue('--season-accent') || '').trim();
      if (cssAccent) accent = cssAccent;
      else if (profile && profile.accent) accent = profile.accent;
    }

    return {
      seasonKey,
      active: Boolean(seasonKey),
      synced: Boolean(seasonKey && themeSync),
      themeSync,
      profile,
      accent
    };
  }

  function syncThemeAttributes(forceEmit = false) {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return;

    const info = getThemeInfo();
    root.setAttribute('data-vault-theme-sync', info.themeSync ? 'on' : 'off');

    if (info.synced && info.profile) {
      root.setAttribute('data-vault-season-profile', info.profile.id);
      root.style.setProperty('--vault-season-accent', info.accent);
      root.style.setProperty('--vault-season-secondary', info.profile.secondary);
    } else {
      root.removeAttribute('data-vault-season-profile');
      root.style.removeProperty('--vault-season-accent');
      root.style.removeProperty('--vault-season-secondary');
    }

    const sig = `${info.seasonKey}|${info.themeSync}|${info.accent}`;
    if (forceEmit || sig !== lastThemeSignature) {
      lastThemeSignature = sig;
      emit('theme:change', info);
    }
  }

  function startThemeObserver() {
    if (themeObserver || typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    themeObserver = new MutationObserver(() => syncThemeAttributes(false));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-season', 'data-season-fx', 'style']
    });
    syncThemeAttributes(true);
  }

  // --- PODGLĄD SZANS % DLA SKRZYNEK, PACZEK I ZDRAPEK ---
  function getContainerOdds(type, id) {
    const { Catalog, Rng, I18n } = getMods();
    if (!Catalog || !Rng) return [];

    if (type === 'case' || type === 'pack') {
      const def = type === 'case' ? Catalog.getCase(id) : Catalog.getPack(id);
      if (!def) return [];
      const resolved = Catalog.resolvePoolWithItems(def.pool);
      return Rng.computeOdds(resolved, (p) => p.weight)
        .map((o) => {
          const item = o.entry.item;
          const rarityDef = Catalog.RARITIES[item.rarity] || Catalog.RARITIES.common;
          return {
            itemId: item.id,
            item,
            name: I18n ? I18n.pick(item.name) : item.id,
            icon: item.icon || '◈',
            rarity: item.rarity,
            rarityDef,
            baseValue: item.baseValue,
            sellCurrency: item.sellCurrency || 'MC',
            percent: Math.round(o.percent * 100) / 100,
            probability: o.probability
          };
        })
        .sort((a, b) => (b.rarityDef.order - a.rarityDef.order) || (a.percent - b.percent));
    }

    if (type === 'scratch') {
      const def = Catalog.getScratch(id);
      if (!def) return [];
      return Rng.computeOdds(def.outcomes, (o) => o.weight).map((o) => ({
        tier: o.entry.tier,
        currency: o.entry.currency,
        amount: o.entry.amount,
        label: I18n ? I18n.pick(o.entry.label) : String(o.entry.amount),
        percent: Math.round(o.percent * 100) / 100,
        probability: o.probability
      }));
    }

    return [];
  }

  function getHighestRarity(instances) {
    const { Catalog } = getMods();
    let best = 'common';
    let bestOrder = -1;
    (Array.isArray(instances) ? instances : []).forEach((it) => {
      const r = it && it.rarity ? it.rarity : 'common';
      const ord = Catalog && Catalog.RARITIES[r] ? Catalog.RARITIES[r].order : 0;
      if (ord > bestOrder) {
        bestOrder = ord;
        best = r;
      }
    });
    return best;
  }

  // --- ATOMOWE OTWIERANIE SKRZYNEK (COMMIT-BEFORE-ANIMATE) ---
  function openCase(caseId, options = {}) {
    const { Catalog, Rng, Economy, Inventory, State } = getMods();
    if (!Catalog || !Rng || !Economy || !Inventory || !State) {
      return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    }
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const caseDef = Catalog.getCase(caseId);
    if (!caseDef) return { ok: false, errorCode: 'INVALID_CASE' };

    const s = State.getState();
    const minLevel = Math.max(1, Number(caseDef.minLevel) || 1);
    if ((s.level || 1) < minLevel) {
      return { ok: false, errorCode: 'MIN_LEVEL', minLevel };
    }

    // Skrzynka sezonowa dostępna podczas aktywnego motywu LUB jeśli gracz ma już odłożone Tokeny ST
    if (caseDef.seasonal && !Economy.isSeasonalEventActive() && Economy.getBalance(caseDef.currency) < caseDef.price) {
      return { ok: false, errorCode: 'SEASONAL_INACTIVE' };
    }

    const count = Math.min(3, Math.max(1, Math.floor(Number(options.count) || 1)));
    const totalCost = caseDef.price * count;
    if (!Economy.canAfford(caseDef.currency, totalCost)) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: caseDef.currency };
    }

    const resolvedPool = Catalog.resolvePoolWithItems(caseDef.pool);
    if (!resolvedPool.length) return { ok: false, errorCode: 'EMPTY_POOL' };

    // 1. Losowanie wszystkich dropów przed transakcją
    const rawDrops = [];
    let xpGain = 0;

    for (let i = 0; i < count; i++) {
      const picked = Rng.pickWeighted(resolvedPool, (p) => p.weight);
      if (!picked || !picked.entry || !picked.entry.item) {
        return { ok: false, errorCode: 'ROLL_FAILED' };
      }
      const inst = Rng.createItemInstance(picked.entry.item, {
        finishTable: Catalog.FINISHES,
        source: `case:${caseDef.id}`
      });
      rawDrops.push(inst);
      const rDef = Catalog.RARITIES[inst.rarity];
      xpGain += rDef ? rDef.xp : 10;
    }

    // 2. Atomowy commit (koszt + przedmioty + kolekcja + XP + backup) PRZED animacją
    let applyRes = null;
    const tx = Economy.transact({
      spend: { [caseDef.currency]: totalCost },
      xp: xpGain,
      statsDelta: { openedTotal: count },
      reason: 'open_case',
      backup: true,
      history: {
        type: 'case',
        caseId: caseDef.id,
        count,
        spentCurrency: caseDef.currency,
        spentAmount: totalCost,
        drops: rawDrops.map((d) => ({
          itemId: d.itemId,
          rarity: d.rarity,
          finish: d.finish,
          value: d.value,
          sellCurrency: d.sellCurrency
        }))
      },
      onMutate: (st) => {
        applyRes = Inventory.applyItemsToState(st, rawDrops);
        return true;
      }
    });

    if (!tx.ok) return tx;

    const drops = rawDrops.map((d) => Inventory.enrichInstance(d));
    const totalValueMc = drops.reduce((sum, d) => sum + (d ? d.valueMc : 0), 0);
    const highestRarity = getHighestRarity(rawDrops);

    const payload = {
      ok: true,
      caseDef,
      count,
      spent: { currency: caseDef.currency, amount: totalCost },
      drops,
      rawDrops,
      highestRarity,
      totalValueMc,
      newlyDiscoveredIds: applyRes ? applyRes.newlyDiscoveredIds : [],
      overflowSold: applyRes ? applyRes.overflowSold : {},
      xp: tx.xp
    };

    emit('loot:caseOpened', payload);
    return payload;
  }

  // --- ATOMOWE OTWIERANIE PACZEK KART 3D (COMMIT-BEFORE-ANIMATE) ---
  function openPack(packId) {
    const { Catalog, Rng, Economy, Inventory, State } = getMods();
    if (!Catalog || !Rng || !Economy || !Inventory || !State) {
      return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    }
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const packDef = Catalog.getPack(packId);
    if (!packDef) return { ok: false, errorCode: 'INVALID_PACK' };

    const s = State.getState();
    const minLevel = Math.max(1, Number(packDef.minLevel) || 1);
    if ((s.level || 1) < minLevel) {
      return { ok: false, errorCode: 'MIN_LEVEL', minLevel };
    }

    if (!Economy.canAfford(packDef.currency, packDef.price)) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: packDef.currency };
    }

    const resolvedPool = Catalog.resolvePoolWithItems(packDef.pool);
    if (!resolvedPool.length) return { ok: false, errorCode: 'EMPTY_POOL' };

    const cardCount = Math.max(1, Math.min(10, Math.floor(Number(packDef.cardsPerPack) || 3)));
    const rawCards = [];
    let xpGain = 0;

    for (let i = 0; i < cardCount; i++) {
      const picked = Rng.pickWeighted(resolvedPool, (p) => p.weight);
      if (!picked || !picked.entry || !picked.entry.item) {
        return { ok: false, errorCode: 'ROLL_FAILED' };
      }
      const inst = Rng.createItemInstance(picked.entry.item, {
        finishTable: Catalog.FINISHES,
        source: `pack:${packDef.id}`
      });
      rawCards.push(inst);
      const rDef = Catalog.RARITIES[inst.rarity];
      xpGain += Math.max(6, Math.round((rDef ? rDef.xp : 8) * 0.6));
    }

    let applyRes = null;
    const tx = Economy.transact({
      spend: { [packDef.currency]: packDef.price },
      xp: xpGain,
      statsDelta: { openedTotal: 1 },
      reason: 'open_pack',
      backup: true,
      history: {
        type: 'pack',
        packId: packDef.id,
        count: cardCount,
        spentCurrency: packDef.currency,
        spentAmount: packDef.price,
        highestRarity: getHighestRarity(rawCards)
      },
      onMutate: (st) => {
        applyRes = Inventory.applyItemsToState(st, rawCards);
        return true;
      }
    });

    if (!tx.ok) return tx;

    const cards = rawCards.map((c) => Inventory.enrichInstance(c));
    const totalValueMc = cards.reduce((sum, c) => sum + (c ? c.valueMc : 0), 0);
    const highestRarity = getHighestRarity(rawCards);

    const payload = {
      ok: true,
      packDef,
      cards,
      rawCards,
      highestRarity,
      totalValueMc,
      newlyDiscoveredIds: applyRes ? applyRes.newlyDiscoveredIds : [],
      overflowSold: applyRes ? applyRes.overflowSold : {},
      xp: tx.xp
    };

    emit('loot:packOpened', payload);
    return payload;
  }

  // --- ZDRAPKI Z OCHRONĄ PRZED F5 (SESJA KUP -> ZDRAP -> WYPŁAĆ) ---
  function buyScratch(scratchId, options = {}) {
    const { Catalog, Rng, Economy, State } = getMods();
    if (!Catalog || !Rng || !Economy || !State) {
      return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    }
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const s = State.getState();
    // Jeśli istnieje już nieodkryta zdrapka, zwracamy ją bez pobierania drugiej opłaty
    if (s.activeSession && s.activeSession.game === 'scratch' && !s.activeSession.claimed) {
      return {
        ok: true,
        resumed: true,
        instant: false,
        session: s.activeSession,
        scratchDef: Catalog.getScratch(s.activeSession.scratchId)
      };
    }

    if (s.activeSession && s.activeSession.game !== 'scratch') {
      return { ok: false, errorCode: 'ACTIVE_SESSION' };
    }

    const scratchDef = Catalog.getScratch(scratchId);
    if (!scratchDef) return { ok: false, errorCode: 'INVALID_SCRATCH' };

    const minLevel = Math.max(1, Number(scratchDef.minLevel) || 1);
    if ((s.level || 1) < minLevel) {
      return { ok: false, errorCode: 'MIN_LEVEL', minLevel };
    }

    if (scratchDef.seasonal && !Economy.isSeasonalEventActive() && Economy.getBalance(scratchDef.currency) < scratchDef.price) {
      return { ok: false, errorCode: 'SEASONAL_INACTIVE' };
    }

    if (!Economy.canAfford(scratchDef.currency, scratchDef.price)) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: scratchDef.currency };
    }

    const picked = Rng.pickWeighted(scratchDef.outcomes, (o) => o.weight);
    if (!picked || !picked.entry) return { ok: false, errorCode: 'ROLL_FAILED' };

    const outcome = picked.entry;
    const won = Number(outcome.amount) > 0;
    const rarityDef = Catalog.RARITIES[outcome.tier];
    const xpGain = won ? (rarityDef ? Math.max(8, Math.round(rarityDef.xp * 0.5)) : 10) : 5;

    // Generujemy 6 pól zdrapki (dla efektownego układu 3x2) spójnych z wylosowanym wynikiem
    const visualGrid = buildScratchVisualCells(scratchDef, outcome, Rng);
    const instant = Boolean(options.instant);

    if (instant) {
      const creditMap = won ? { [outcome.currency]: outcome.amount } : {};
      const tx = Economy.transact({
        spend: { [scratchDef.currency]: scratchDef.price },
        credit: creditMap,
        xp: xpGain,
        statsDelta: { openedTotal: 1 },
        reason: 'scratch_instant',
        backup: true,
        history: {
          type: 'scratch',
          scratchId: scratchDef.id,
          won,
          tier: outcome.tier,
          currency: outcome.currency,
          amount: outcome.amount
        }
      });
      if (!tx.ok) return tx;

      const payload = {
        ok: true,
        resumed: false,
        instant: true,
        scratchDef,
        won,
        outcome,
        visualGrid,
        xp: tx.xp
      };
      emit('loot:scratchRevealed', payload);
      return payload;
    }

    // Tryb interaktywny: pobranie ceny i zapis zablokowanej sesji PRZED zdrapywaniem
    const session = {
      game: 'scratch',
      sessionId: Rng.generateUid('scr'),
      scratchId: scratchDef.id,
      paidAt: Date.now(),
      won,
      tier: outcome.tier,
      currency: outcome.currency,
      amount: outcome.amount,
      label: outcome.label,
      xpGain,
      visualGrid,
      claimed: false
    };

    const tx = Economy.transact({
      spend: { [scratchDef.currency]: scratchDef.price },
      reason: 'scratch_buy',
      backup: false,
      onMutate: (st) => {
        st.activeSession = session;
        return true;
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      resumed: false,
      instant: false,
      scratchDef,
      session
    };
    emit('loot:scratchBought', payload);
    return payload;
  }

  function buildScratchVisualCells(scratchDef, outcome, Rng) {
    // 6 pól: wygrana = 3 pasujące symbole nagrody + 3 inne; przegrana = brak 3 takich samych
    const pool = scratchDef.outcomes.filter((o) => Number(o.amount) > 0);
    const cells = [];

    if (Number(outcome.amount) > 0) {
      for (let i = 0; i < 3; i++) {
        cells.push({ amount: outcome.amount, currency: outcome.currency, tier: outcome.tier, label: outcome.label, match: true });
      }
      const others = pool.filter((o) => !(o.amount === outcome.amount && o.currency === outcome.currency));
      const fillerPool = others.length ? others : pool;
      for (let i = 0; i < 3; i++) {
        const pick = fillerPool[i % fillerPool.length];
        cells.push({ amount: pick.amount, currency: pick.currency, tier: pick.tier, label: pick.label, match: false });
      }
    } else {
      const counts = new Map();
      let safety = 0;
      while (cells.length < 6 && safety < 50) {
        safety++;
        const pick = Rng.pickOne(pool) || outcome;
        const key = `${pick.currency}:${pick.amount}`;
        const cur = counts.get(key) || 0;
        if (cur >= 2) continue;
        counts.set(key, cur + 1);
        cells.push({ amount: pick.amount, currency: pick.currency, tier: pick.tier, label: pick.label, match: false });
      }
    }

    return Rng.shuffle(cells);
  }

  function revealScratch(sessionId) {
    const { Catalog, Economy, State } = getMods();
    if (!Catalog || !Economy || !State) return { ok: false, errorCode: 'ENGINE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const s = State.getState();
    const sess = s && s.activeSession;
    if (!sess || sess.game !== 'scratch' || sess.claimed) {
      return { ok: false, errorCode: 'NO_ACTIVE_SCRATCH' };
    }
    if (sessionId && sess.sessionId !== sessionId) {
      return { ok: false, errorCode: 'SESSION_MISMATCH' };
    }

    const creditMap = sess.won && sess.amount > 0 ? { [sess.currency]: sess.amount } : {};
    const tx = Economy.transact({
      credit: creditMap,
      xp: sess.xpGain || 6,
      statsDelta: { openedTotal: 1 },
      reason: 'scratch_reveal',
      backup: true,
      history: {
        type: 'scratch',
        scratchId: sess.scratchId,
        won: sess.won,
        tier: sess.tier,
        currency: sess.currency,
        amount: sess.amount
      },
      onMutate: (st) => {
        st.activeSession = null;
        return true;
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      scratchDef: Catalog.getScratch(sess.scratchId),
      won: sess.won,
      outcome: {
        tier: sess.tier,
        currency: sess.currency,
        amount: sess.amount,
        label: sess.label
      },
      visualGrid: sess.visualGrid,
      xp: tx.xp
    };

    emit('loot:scratchRevealed', payload);
    return payload;
  }

  function getActiveSession(expectedGame) {
    const { State } = getMods();
    if (!State) return null;
    const s = State.getState();
    if (!s || !s.activeSession) return null;
    if (expectedGame && s.activeSession.game !== expectedGame) return null;
    return s.activeSession;
  }

  // --- REJESTR MODUŁÓW GIER (ETAP 3–5) ---
  function registerGame(gameDef) {
    if (!gameDef || !gameDef.id || typeof gameDef.mount !== 'function') {
      return false;
    }
    const normalized = {
      id: String(gameDef.id),
      category: gameDef.category === 'shop' ? 'shop' : 'games',
      order: Number.isFinite(Number(gameDef.order)) ? Number(gameDef.order) : 50,
      icon: gameDef.icon || '◈',
      titleKey: gameDef.titleKey || `games.${gameDef.id}`,
      descKey: gameDef.descKey || '',
      mount: gameDef.mount,
      unmount: typeof gameDef.unmount === 'function' ? gameDef.unmount : () => {},
      onLangChange: typeof gameDef.onLangChange === 'function' ? gameDef.onLangChange : null,
      onThemeChange: typeof gameDef.onThemeChange === 'function' ? gameDef.onThemeChange : null
    };
    gameRegistry.set(normalized.id, normalized);
    emit('game:registered', { game: normalized });
    return true;
  }

  function getGame(id) {
    return gameRegistry.get(id) || null;
  }

  function getGames(category) {
    const all = Array.from(gameRegistry.values());
    const filtered = category ? all.filter((g) => g.category === category) : all;
    return filtered.sort((a, b) => a.order - b.order);
  }

  function unmountActiveGame() {
    if (!mountedGame) return;
    const { Audio, Fx } = getMods();
    try { mountedGame.def.unmount(); } catch (e) {}
    if (Audio) Audio.stopAllLoops();
    if (Fx) Fx.cancelActiveHold(false);
    mountedGame = null;
  }

  function mountGame(gameId, containerEl) {
    const def = getGame(gameId);
    if (!def || !containerEl) return false;
    unmountActiveGame();
    containerEl.innerHTML = '';
    mountedGame = { id: gameId, def, container: containerEl };
    try {
      def.mount(containerEl, window.MecepyVault);
      return true;
    } catch (e) {
      mountedGame = null;
      return false;
    }
  }

  // --- ZEGAR TIMERÓW (1 SEKUNDA — PAUZOWANY W TLE) ---
  function startTimerLoop() {
    if (timerInterval !== null) return;
    timerInterval = setInterval(() => {
      if (document.hidden) return;
      const { Economy, State } = getMods();
      if (!Economy || !State || !State.isInitialized()) return;
      const now = Date.now();
      emit('timer:tick', { now, rewards: Economy.getRewardsSummary(now) });
    }, 1000);
  }

  // --- PODPIĘCIE MOSTÓW ZDARZEŃ MIĘDZY MODUŁAMI ---
  function bindInternalBridges() {
    const { State, Economy, Inventory, I18n, Audio, Fx } = getMods();

    State.subscribe((state, reason) => {
      emit('state:change', { state, reason });
      if (reason === 'settings' || reason === 'init' || reason === 'import' || reason === 'reset') {
        syncThemeAttributes(false);
      }
    });

    State.onTabLockChange((locked) => {
      if (locked) {
        if (Audio) Audio.stopAllLoops();
        if (Fx) Fx.cancelActiveHold(false);
        releaseLock();
      }
      emit('tab:lock', { locked });
    });

    Economy.subscribe((type, payload) => {
      emit(`economy:${type}`, payload);
      if (type === 'levelUp') {
        if (Audio) Audio.playLevelUp();
        if (Fx) {
          Fx.celebrateSeason();
          Fx.showToast(I18n.t('loot.levelUp', { level: payload.newLevel }), 'ok', 3400);
        }
      }
    });

    Inventory.subscribe((type, payload) => {
      emit(`inventory:${type}`, payload);
    });

    I18n.onChange((lang) => {
      emit('lang:change', { lang });
      if (mountedGame && mountedGame.def.onLangChange) {
        try { mountedGame.def.onLangChange(lang); } catch (e) {}
      }
    });

    on('theme:change', (info) => {
      if (mountedGame && mountedGame.def.onThemeChange) {
        try { mountedGame.def.onThemeChange(info); } catch (e) {}
      }
    });
  }

  // --- GŁÓWNA INICJALIZACJA SILNIKA ---
  function init() {
    if (initPromise) return initPromise;

    initPromise = (async () => {
      const missing = checkRequiredModules();
      if (missing.length > 0) {
        throw new Error(`MISSING_VAULT_MODULES:${missing.join(',')}`);
      }

      const { I18n, State, Audio, Fx, Economy } = getMods();

      // Rejestracja dodatkowych komunikatów błędów dla 3 języków
      Object.keys(CORE_EXTRA_DICT).forEach((lang) => {
        I18n.registerDict(lang, CORE_EXTRA_DICT[lang]);
      });

      const bootInfo = await State.init();

      Fx.init();
      Audio.syncSettings(true);
      I18n.setLang(I18n.getLang());

      bindInternalBridges();
      startThemeObserver();
      startTimerLoop();

      isReady = true;

      if (bootInfo.recoveredFromBackup) {
        setTimeout(() => Fx.showToast(I18n.t('save.recoveredBackup'), 'warn', 4200), 400);
      } else if (bootInfo.clockTampered) {
        setTimeout(() => Fx.showToast(I18n.t('bank.clockTamper'), 'warn', 4500), 400);
      }

      const summary = {
        ready: true,
        state: bootInfo.state,
        recoveredFromBackup: bootInfo.recoveredFromBackup,
        clockTampered: bootInfo.clockTampered,
        theme: getThemeInfo(),
        rewards: Economy.getRewardsSummary()
      };

      emit('core:ready', summary);
      return summary;
    })();

    return initPromise;
  }

  // --- PUBLICZNE API: window.MecepyVault ---
  const mods = getMods();

  const VaultApi = {
    VERSION: '1.0.0',
    init,
    ready: () => (initPromise || init()),
    isReady: () => isReady,

    // Moduły rdzenia (1–9)
    I18n: mods.I18n,
    Crypto: mods.Crypto,
    Rng: mods.Rng,
    Catalog: mods.Catalog,
    State: mods.State,
    Economy: mods.Economy,
    Inventory: mods.Inventory,
    Audio: mods.Audio,
    Fx: mods.Fx,

    // Szyna zdarzeń
    on,
    once,
    off,
    emit,

    // Blokady i sesje
    acquireLock,
    releaseLock,
    isBusy,
    getActiveSession,

    // Skróty i narzędzia
    t: (key, params) => (mods.I18n ? mods.I18n.t(key, params) : key),
    pick: (obj) => (mods.I18n ? mods.I18n.pick(obj) : ''),
    formatNumber: (n, d) => (mods.I18n ? mods.I18n.formatNumber(n, d) : String(n)),
    formatCompact: (n) => (mods.I18n ? mods.I18n.formatCompact(n) : String(n)),
    formatDuration: (ms) => (mods.I18n ? mods.I18n.formatDuration(ms) : '00:00'),
    escapeHtml,
    copyText,
    errorMessage,
    toast: (msg, type, dur) => (mods.Fx ? mods.Fx.showToast(msg, type, dur) : undefined),

    // Motywy sezonowe (/motywy.js)
    getThemeInfo,
    syncThemeAttributes,

    // Silnik dropów (Commit-Before-Animate)
    getContainerOdds,
    openCase,
    openPack,
    buyScratch,
    revealScratch,

    // Rejestr gier (Etap 3–5)
    registerGame,
    getGame,
    getGames,
    mountGame,
    unmountActiveGame,

    // Audyt ekonomii (diagnostyka RTP wszystkich skrzynek, paczek i zdrapek)
    auditEconomy: () => (mods.Catalog ? mods.Catalog.auditAllRtp() : [])
  };

  window.VaultModules.Core = VaultApi;
  window.MecepyVault = VaultApi;

  if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent('mecepy:vault:loaded', { detail: VaultApi }));
  }
})();
