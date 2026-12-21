/* ==========================================================================
   MECEPY VAULT v2 — Rdzeń Silnika i Fasada API (window.MecepyVault)
   Zależności: vault-i18n, vault-crypto, vault-rng, vault-art, vault-catalog,
               vault-state, vault-economy, vault-inventory, vault-audio, vault-fx
   ========================================================================== */
(function () {
  'use strict';

  const registeredGames = new Map();
  const coreListeners = new Map();
  const activeLocks = new Map(); // name -> expireTs

  let booted = false;

  // --- CENTRALNA SZYNA ZDARZEŃ ---
  function on(eventName, fn) {
    if (!eventName || typeof fn !== 'function') return () => {};
    if (!coreListeners.has(eventName)) coreListeners.set(eventName, new Set());
    const set = coreListeners.get(eventName);
    set.add(fn);

    const unsubs = [() => set.delete(fn)];
    if (eventName.startsWith('state:') || eventName.startsWith('tab:')) {
      if (window.VaultState) unsubs.push(window.VaultState.on(eventName, fn));
    } else if (eventName.startsWith('economy:')) {
      if (window.VaultEconomy) unsubs.push(window.VaultEconomy.on(eventName, fn));
    } else if (eventName.startsWith('inventory:')) {
      if (window.VaultInventory) unsubs.push(window.VaultInventory.on(eventName, fn));
    }

    return () => {
      unsubs.forEach((u) => { try { u(); } catch (e) {} });
    };
  }

  function emitCore(eventName, payload) {
    const set = coreListeners.get(eventName);
    if (!set) return;
    set.forEach((fn) => {
      try { fn(payload); } catch (e) {}
    });
  }

  // --- SINGLE-FLIGHT LOCKS (OCHRONA PRZED WYŚCIGAMI KLIKNIĘĆ) ---
  function pruneExpiredLocks() {
    const now = Date.now();
    activeLocks.forEach((exp, key) => {
      if (exp <= now) activeLocks.delete(key);
    });
  }

  function acquireLock(name, ttlMs = 6000) {
    pruneExpiredLocks();
    if (activeLocks.size > 0 && !activeLocks.has(name)) {
      return false;
    }
    if (activeLocks.has(name)) return false;
    activeLocks.set(name, Date.now() + Math.max(1000, Number(ttlMs) || 6000));
    return true;
  }

  function releaseLock(name) {
    if (name) activeLocks.delete(name);
    else activeLocks.clear();
  }

  function isBusy() {
    pruneExpiredLocks();
    return activeLocks.size > 0;
  }

  // --- REJESTR MODUŁÓW GIER ---
  function registerGame(mod) {
    if (!mod || !mod.id) return false;
    registeredGames.set(mod.id, mod);
    emitCore('game:registered', mod);
    return true;
  }

  function getGame(id) {
    return registeredGames.get(id) || null;
  }

  function getGames(category) {
    const list = Array.from(registeredGames.values());
    const filtered = category ? list.filter((g) => g.category === category) : list;
    return filtered.sort((a, b) => (a.order || 100) - (b.order || 100));
  }

  function getActiveSession(gameId) {
    const s = window.VaultState ? window.VaultState.getState() : null;
    if (!s || !s.activeSession) return null;
    if (!gameId) return s.activeSession;
    return s.activeSession.game === gameId ? s.activeSession : null;
  }

  // --- PODGLĄD SZANS % DLA KONTENERÓW (SKRZYNKI / PACZKI / ZDRAPKI) ---
  function getContainerOdds(type, id) {
    const Cat = window.VaultCatalog;
    const I18n = window.VaultI18n;
    if (!Cat) return [];

    if (type === 'case' || type === 'pack') {
      const def = type === 'case' ? Cat.getCase(id) : Cat.getPack(id);
      if (!def || !Array.isArray(def.pool)) return [];
      const totalW = def.pool.reduce((s, p) => s + (Number(p.weight) || 0), 0) || 1;
      return def.pool.map((entry) => {
        const item = Cat.getItem(entry.itemId);
        const rDef = item ? Cat.RARITIES[item.rarity] : Cat.RARITIES.common;
        return {
          itemId: entry.itemId,
          item,
          name: item && I18n ? I18n.pick(item.name) : entry.itemId,
          icon: item ? item.icon : '◆',
          rarity: item ? item.rarity : 'common',
          rarityDef: rDef,
          sellCurrency: item ? item.sellCurrency : 'MC',
          baseValue: item ? item.baseValue : 0,
          baseMc: item ? item.baseMc : 0,
          percent: (entry.weight / totalW) * 100
        };
      }).sort((a, b) => (b.rarityDef.order - a.rarityDef.order) || (a.percent - b.percent));
    }

    if (type === 'scratch') {
      const sc = Cat.getScratch(id);
      if (!sc || !Array.isArray(sc.outcomes)) return [];
      const totalW = sc.outcomes.reduce((s, o) => s + (Number(o.weight) || 0), 0) || 1;
      return sc.outcomes.map((o) => ({
        amount: o.amount,
        currency: o.currency,
        tier: o.tier,
        label: I18n ? I18n.pick(o.label) : String(o.amount),
        percent: (o.weight / totalW) * 100
      }));
    }

    return [];
  }

  // --- OTWIERANIE SKRZYNEK Z RUDAMI (ATOMOWE COMMIT-BEFORE-ANIMATE) ---
  function openCase(caseId, count = 1) {
    const Cat = window.VaultCatalog;
    const Eco = window.VaultEconomy;
    const Inv = window.VaultInventory;
    const Rng = window.VaultRng;
    const s = window.VaultState ? window.VaultState.getState() : null;

    if (!Cat || !Eco || !Inv || !Rng || !s) return { ok: false, errorCode: 'UNKNOWN' };

    const caseDef = Cat.getCase(caseId);
    if (!caseDef) return { ok: false, errorCode: 'UNKNOWN' };

    if ((s.level || 1) < (caseDef.minLevel || 1)) {
      return { ok: false, errorCode: 'LEVEL_REQUIRED', lvl: caseDef.minLevel };
    }

    const qty = Math.max(1, Math.min(5, Math.floor(Number(count) || 1)));
    const totalPrice = caseDef.price * qty;

    if (!Eco.canAfford(caseDef.currency, totalPrice)) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: caseDef.currency };
    }

    const drops = [];
    const newlyDiscoveredIds = [];
    const overflowSold = {};
    let totalValueMc = 0;

    const tx = Eco.transact({
      spend: { [caseDef.currency]: totalPrice },
      xp: qty * 10,
      statsDelta: { casesOpened: qty },
      reason: 'open_case',
      immediate: true,
      backup: qty >= 3,
      history: { type: 'case', caseId: caseDef.id, count: qty, cost: totalPrice, currency: caseDef.currency },
      onMutate: (st) => {
        for (let i = 0; i < qty; i++) {
          const picked = Rng.pickWeighted(caseDef.pool, (e) => e.weight);
          if (!picked) continue;
          const inst = Inv.rollItemInstance(picked.itemId, { source: `case:${caseDef.id}` });
          if (!inst) continue;
          const res = Inv.pushInstanceInState(st, inst);
          if (res.enriched) {
            drops.push(res.enriched);
            totalValueMc += res.enriched.valueMc;
          }
          if (res.newlyDiscovered && !newlyDiscoveredIds.includes(inst.itemId)) {
            newlyDiscoveredIds.push(inst.itemId);
          }
          if (res.overflow) {
            Object.keys(res.overflow).forEach((c) => {
              overflowSold[c] = (overflowSold[c] || 0) + res.overflow[c];
            });
          }
        }
        return true;
      }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      caseDef,
      count: qty,
      drops,
      newlyDiscoveredIds,
      totalValueMc,
      overflowSold
    };
  }

  // --- OTWIERANIE PACZEK KART NIERUCHOMOŚCI (ATOMOWE) ---
  function openPack(packId) {
    const Cat = window.VaultCatalog;
    const Eco = window.VaultEconomy;
    const Inv = window.VaultInventory;
    const Rng = window.VaultRng;
    const s = window.VaultState ? window.VaultState.getState() : null;

    if (!Cat || !Eco || !Inv || !Rng || !s) return { ok: false, errorCode: 'UNKNOWN' };

    const packDef = Cat.getPack(packId);
    if (!packDef) return { ok: false, errorCode: 'UNKNOWN' };

    if ((s.level || 1) < (packDef.minLevel || 1)) {
      return { ok: false, errorCode: 'LEVEL_REQUIRED', lvl: packDef.minLevel };
    }

    if (!Eco.canAfford(packDef.currency, packDef.price)) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: packDef.currency };
    }

    const cards = [];
    const newlyDiscoveredIds = [];
    const overflowSold = {};
    let totalValueMc = 0;
    const count = Math.max(3, Math.min(6, packDef.cardsPerPack || 3));

    const tx = Eco.transact({
      spend: { [packDef.currency]: packDef.price },
      xp: 14,
      statsDelta: { packsOpened: 1 },
      reason: 'open_pack',
      immediate: true,
      backup: true,
      history: { type: 'pack', packId: packDef.id, cost: packDef.price, currency: packDef.currency },
      onMutate: (st) => {
        for (let i = 0; i < count; i++) {
          const picked = Rng.pickWeighted(packDef.pool, (e) => e.weight);
          if (!picked) continue;
          const inst = Inv.rollItemInstance(picked.itemId, { source: `pack:${packDef.id}` });
          if (!inst) continue;
          const res = Inv.pushInstanceInState(st, inst);
          if (res.enriched) {
            cards.push(res.enriched);
            totalValueMc += res.enriched.valueMc;
          }
          if (res.newlyDiscovered && !newlyDiscoveredIds.includes(inst.itemId)) {
            newlyDiscoveredIds.push(inst.itemId);
          }
          if (res.overflow) {
            Object.keys(res.overflow).forEach((c) => {
              overflowSold[c] = (overflowSold[c] || 0) + res.overflow[c];
            });
          }
        }
        return true;
      }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      packDef,
      cards,
      newlyDiscoveredIds,
      totalValueMc,
      overflowSold
    };
  }

  // --- ZDRAPKI (Z PEŁNĄ OCHRONĄ SESJI F5) ---
  function buildScratchVisualGrid(scratchDef, winningOutcome) {
    const Rng = window.VaultRng;
    const nonMiss = scratchDef.outcomes.filter((o) => o.amount > 0);
    const grid = [];

    if (winningOutcome && winningOutcome.amount > 0) {
      for (let i = 0; i < 3; i++) {
        grid.push({
          amount: winningOutcome.amount,
          currency: winningOutcome.currency,
          tier: winningOutcome.tier,
          label: winningOutcome.label,
          match: true
        });
      }
      const decoys = nonMiss.filter((o) => o.amount !== winningOutcome.amount || o.currency !== winningOutcome.currency);
      const counts = new Map();
      while (grid.length < 6) {
        const d = Rng.pickOne(decoys.length ? decoys : nonMiss);
        const key = `${d.currency}:${d.amount}`;
        if ((counts.get(key) || 0) >= 2) continue;
        counts.set(key, (counts.get(key) || 0) + 1);
        grid.push({
          amount: d.amount,
          currency: d.currency,
          tier: d.tier,
          label: d.label,
          match: false
        });
      }
    } else {
      // Pusty los: żadna kwota nie może pojawić się 3 razy
      const counts = new Map();
      let safety = 0;
      while (grid.length < 6 && safety < 50) {
        safety++;
        const d = Rng.pickOne(nonMiss);
        const key = `${d.currency}:${d.amount}`;
        if ((counts.get(key) || 0) >= 2) continue;
        counts.set(key, (counts.get(key) || 0) + 1);
        grid.push({
          amount: d.amount,
          currency: d.currency,
          tier: d.tier,
          label: d.label,
          match: false
        });
      }
    }

    return Rng.shuffle(grid);
  }

  function buyScratch(scratchId, opts = {}) {
    const Cat = window.VaultCatalog;
    const Eco = window.VaultEconomy;
    const Rng = window.VaultRng;
    const s = window.VaultState ? window.VaultState.getState() : null;
    if (!Cat || !Eco || !Rng || !s) return { ok: false, errorCode: 'UNKNOWN' };

    // Wznowienie istniejącej sesji zdrapki
    if (s.activeSession && s.activeSession.game === 'scratch' && !s.activeSession.claimed) {
      if (opts.instant) {
        return revealScratch(s.activeSession.sessionId);
      }
      return { ok: true, resumed: true, instant: false, session: s.activeSession };
    }
    if (s.activeSession && s.activeSession.game !== 'scratch') {
      return { ok: false, errorCode: 'ACTIVE_SESSION' };
    }

    const scDef = Cat.getScratch(scratchId);
    if (!scDef) return { ok: false, errorCode: 'UNKNOWN' };

    if ((s.level || 1) < (scDef.minLevel || 1)) {
      return { ok: false, errorCode: 'LEVEL_REQUIRED', lvl: scDef.minLevel };
    }

    if (!Eco.canAfford(scDef.currency, scDef.price)) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: scDef.currency };
    }

    const outcome = Rng.pickWeighted(scDef.outcomes, (o) => o.weight);
    const visualGrid = buildScratchVisualGrid(scDef, outcome);
    const won = Boolean(outcome && outcome.amount > 0);

    if (opts.instant) {
      const tx = Eco.transact({
        spend: { [scDef.currency]: scDef.price },
        credit: won ? { [outcome.currency]: outcome.amount } : {},
        xp: won ? 10 : 3,
        statsDelta: { scratchPlayed: 1 },
        reason: 'scratch_instant',
        immediate: true,
        backup: won,
        history: { type: 'scratch', scratchId: scDef.id, won, outcome }
      });
      if (!tx.ok) return tx;
      return { ok: true, instant: true, won, outcome, visualGrid, scratchDef: scDef };
    }

    const session = {
      game: 'scratch',
      sessionId: Rng.generateUid('scr'),
      scratchId: scDef.id,
      outcome,
      visualGrid,
      won,
      claimed: false,
      startedAt: Date.now()
    };

    const tx = Eco.transact({
      spend: { [scDef.currency]: scDef.price },
      reason: 'scratch_buy',
      immediate: true,
      backup: false,
      onMutate: (st) => {
        st.activeSession = session;
        return true;
      }
    });

    if (!tx.ok) return tx;
    return { ok: true, instant: false, resumed: false, session };
  }

  function revealScratch(sessionId) {
    const Eco = window.VaultEconomy;
    const s = window.VaultState ? window.VaultState.getState() : null;
    if (!Eco || !s) return { ok: false, errorCode: 'UNKNOWN' };

    const sess = s.activeSession;
    if (!sess || sess.game !== 'scratch' || sess.claimed) {
      return { ok: false, errorCode: 'UNKNOWN' };
    }
    if (sessionId && sess.sessionId !== sessionId) {
      return { ok: false, errorCode: 'UNKNOWN' };
    }

    const outcome = sess.outcome;
    const won = Boolean(outcome && outcome.amount > 0);

    const tx = Eco.transact({
      credit: won ? { [outcome.currency]: outcome.amount } : {},
      xp: won ? 10 : 3,
      statsDelta: { scratchPlayed: 1 },
      reason: 'scratch_reveal',
      immediate: true,
      backup: won,
      history: { type: 'scratch', scratchId: sess.scratchId, won, outcome },
      onMutate: (st) => {
        st.activeSession = null;
        return true;
      }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      instant: true,
      won,
      outcome,
      visualGrid: sess.visualGrid
    };
  }

  // --- POWIADOMIENIA TOAST (PRZEKAZYWANE DO UI) ---
  function toast(message, type = 'info', durationMs = 3200) {
    if (window.VaultUI && typeof window.VaultUI.toast === 'function') {
      window.VaultUI.toast(message, type, durationMs);
    } else {
      emitCore('ui:toast', { message, type, durationMs });
    }
  }

  // --- PUBLICZNA FASADA ---
  const api = {
    version: '2.0.0',
    get I18n() { return window.VaultI18n; },
    get Crypto() { return window.VaultCrypto; },
    get Rng() { return window.VaultRng; },
    get Art() { return window.VaultArt; },
    get Catalog() { return window.VaultCatalog; },
    get State() { return window.VaultState; },
    get Economy() { return window.VaultEconomy; },
    get Inventory() { return window.VaultInventory; },
    get Audio() { return window.VaultAudio; },
    get Fx() { return window.VaultFx; },
    get UI() { return window.VaultUI; },

    // Aliasy wygody i18n
    t: (k, p) => (window.VaultI18n ? window.VaultI18n.t(k, p) : k),
    pick: (v) => (window.VaultI18n ? window.VaultI18n.pick(v) : String(v || '')),
    formatNumber: (n) => (window.VaultI18n ? window.VaultI18n.formatNumber(n) : String(n)),
    formatCompact: (n) => (window.VaultI18n ? window.VaultI18n.formatCompact(n) : String(n)),
    formatDuration: (ms) => (window.VaultI18n ? window.VaultI18n.formatDuration(ms) : String(ms)),
    escapeHtml: (s) => (window.VaultI18n ? window.VaultI18n.escapeHtml(s) : String(s || '')),
    errorMessage: (c, ctx) => (window.VaultI18n ? window.VaultI18n.errorMessage(c, ctx) : String(c || 'Error')),

    on,
    toast,
    acquireLock,
    releaseLock,
    isBusy,
    registerGame,
    getGame,
    getGames,
    getActiveSession,
    getContainerOdds,
    openCase,
    openPack,
    buyScratch,
    revealScratch,

    async init() {
      if (booted) return api;
      booted = true;

      if (window.VaultState) {
        await window.VaultState.init();
      }

      const s = window.VaultState ? window.VaultState.getState() : null;
      if (s && s.settings) {
        if (window.VaultFx && typeof window.VaultFx.setAnimLevel === 'function') {
          window.VaultFx.setAnimLevel(s.settings.animLevel || 'full');
        }
        if (window.VaultAudio && typeof window.VaultAudio.applySettings === 'function') {
          window.VaultAudio.applySettings(s.settings);
        }
      }

      if (window.VaultI18n) {
        window.VaultI18n.applyDom(document);
      }

      if (window.VaultUI && typeof window.VaultUI.init === 'function') {
        window.VaultUI.init(api);
      }

      emitCore('vault:ready', api);
      window.dispatchEvent(new CustomEvent('mecepy:vault:ready', { detail: api }));
      return api;
    }
  };

  window.MecepyVault = api;
  window.dispatchEvent(new CustomEvent('mecepy:vault:loaded', { detail: api }));

  // Automatyczny start po gotowości DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { api.init(); }, { once: true });
  } else {
    setTimeout(() => { api.init(); }, 0);
  }
})();
