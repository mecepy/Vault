/* ==========================================================================
   MECEPY VAULT — Moduł 5/10: Zarządzanie stanem, persistence (LS + IDB),
   migracje schematu, strażnik zegara i blokada wielokrotnych kart
   Eksport: window.VaultModules.State
   Zależności: VaultModules.Crypto, VaultModules.Catalog (opcjonalnie Rng)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const SCHEMA_VERSION = 1;
  const LS_PRIMARY_KEY = 'mecepy_vault_primary_v1';
  const LS_BACKUP_KEY = 'mecepy_vault_backup_v1';
  const LS_TAB_CLAIM_KEY = 'mecepy_vault_active_tab_v1';

  const IDB_NAME = 'mecepy_vault_db';
  const IDB_VERSION = 1;
  const IDB_STORE = 'saves';
  const IDB_KEY_PRIMARY = 'primary';
  const IDB_KEY_BACKUP = 'backup';

  const CHANNEL_NAME = 'mecepy_vault_sync_v1';
  const MAX_INVENTORY_ITEMS = 4000;
  const MAX_HISTORY_ITEMS = 40;

  function getCrypto() {
    return window.VaultModules && window.VaultModules.Crypto;
  }

  function getCatalog() {
    return window.VaultModules && window.VaultModules.Catalog;
  }

  function getRng() {
    return window.VaultModules && window.VaultModules.Rng;
  }

  function makeId(prefix) {
    const Rng = getRng();
    if (Rng && typeof Rng.generateUid === 'function') {
      return Rng.generateUid(prefix);
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function safeLsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeLsSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeLsRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
  }

  // --- WRAPPER INDEXEDDB (z bezpiecznym fallbackiem i timeoutem) ---
  let idbPromise = null;

  function openIdb() {
    if (idbPromise) return idbPromise;
    if (typeof window === 'undefined' || !window.indexedDB) {
      return Promise.resolve(null);
    }

    idbPromise = new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };

      const timeout = setTimeout(() => done(null), 1800);

      try {
        const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => {
          clearTimeout(timeout);
          done(req.result);
        };
        req.onerror = () => {
          clearTimeout(timeout);
          done(null);
        };
        req.onblocked = () => {
          clearTimeout(timeout);
          done(null);
        };
      } catch (e) {
        clearTimeout(timeout);
        done(null);
      }
    });

    return idbPromise;
  }

  async function idbGet(key) {
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function idbSet(key, value) {
    const db = await openIdb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  // --- SCHEMAT DOMYŚLNY I SANITACJA / MIGRACJA ---
  function getDefaultBalances() {
    const Cat = getCatalog();
    const start = (Cat && Cat.ECONOMY_CONFIG && Cat.ECONOMY_CONFIG.startBalances) || {
      MC: 1500, SH: 0, CR: 2, NV: 0, ST: 0
    };
    return {
      MC: Math.max(0, Math.floor(Number(start.MC) || 0)),
      SH: Math.max(0, Math.floor(Number(start.SH) || 0)),
      CR: Math.max(0, Math.floor(Number(start.CR) || 0)),
      NV: Math.max(0, Math.floor(Number(start.NV) || 0)),
      ST: Math.max(0, Math.floor(Number(start.ST) || 0))
    };
  }

  function createDefaultState() {
    const now = Date.now();
    return {
      schemaVersion: SCHEMA_VERSION,
      profileId: makeId('prf'),
      rev: 1,
      createdAt: now,
      updatedAt: now,
      maxSeenTs: now,
      welcomeAccepted: false,
      level: 1,
      xp: 0,
      balances: getDefaultBalances(),
      timers: {
        lastHourlyAt: 0,
        lastDailyAt: 0,
        dailyStreak: 0,
        lastBailoutAt: 0,
        bailoutDayKey: '',
        bailoutCountToday: 0
      },
      inventory: [],
      collection: {},
      stats: {
        openedTotal: 0,
        gamesPlayed: 0,
        totalEarnedMc: 0,
        totalSpentMc: 0,
        bestDrop: null,
        forgeSuccess: 0,
        forgeFail: 0,
        contractsDone: 0,
        upgradesWon: 0,
        upgradesLost: 0
      },
      history: [],
      activeSession: null,
      settings: {
        animLevel: 'full', // 'off' | 'medium' | 'full'
        soundMaster: 0.7,
        soundUi: true,
        soundGames: true,
        themeSync: true,
        fastOpen: false
      }
    };
  }

  function clampInt(val, min = 0, max = 999999999999) {
    const n = Math.floor(Number(val));
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function sanitizeInventoryItem(raw, seenUids) {
    if (!raw || typeof raw !== 'object') return null;
    const itemId = String(raw.itemId || '').trim();
    if (!itemId) return null;

    const Cat = getCatalog();
    const def = Cat && typeof Cat.getItem === 'function' ? Cat.getItem(itemId) : null;

    let uid = String(raw.uid || '').trim();
    if (!uid || seenUids.has(uid)) {
      uid = makeId('itm');
    }
    seenUids.add(uid);

    const validFinishes = ['standard', 'foil', 'holo', 'gold'];
    const finish = validFinishes.includes(raw.finish) ? raw.finish : 'standard';

    const validRarities = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
    const rarity = validRarities.includes(raw.rarity)
      ? raw.rarity
      : (def ? def.rarity : 'common');

    const validCurrencies = (Cat && Cat.CURRENCY_ORDER) || ['MC', 'SH', 'CR', 'NV', 'ST'];
    const sellCurrency = validCurrencies.includes(raw.sellCurrency)
      ? raw.sellCurrency
      : (def ? def.sellCurrency : 'MC');

    const floatRaw = Number(raw.float);
    const floatVal = Number.isFinite(floatRaw)
      ? Math.min(0.9999, Math.max(0.0001, Math.round(floatRaw * 10000) / 10000))
      : 0.5;

    return {
      uid,
      itemId,
      rarity,
      kind: String(raw.kind || (def ? def.kind : 'item')),
      finish,
      float: floatVal,
      floatTier: String(raw.floatTier || 'standard'),
      serial: String(raw.serial || 'MV-0000-0000').slice(0, 32),
      sellCurrency,
      value: clampInt(raw.value, 1, 1000000000),
      salvageValue: clampInt(raw.salvageValue, 1, 100000000),
      obtainedAt: clampInt(raw.obtainedAt, 0, Date.now() + 86400000),
      locked: Boolean(raw.locked),
      source: String(raw.source || 'drop').slice(0, 48)
    };
  }

  function migrateAndSanitize(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const now = Date.now();
    const out = base;

    out.schemaVersion = SCHEMA_VERSION;
    out.profileId = (typeof raw.profileId === 'string' && raw.profileId.trim())
      ? raw.profileId.trim().slice(0, 64)
      : base.profileId;

    out.rev = clampInt(raw.rev, 1, 999999999);
    out.createdAt = clampInt(raw.createdAt || now, 1577836800000, now + 86400000 * 365 * 50);
    out.updatedAt = clampInt(raw.updatedAt || now, out.createdAt, now + 86400000 * 365 * 50);
    out.maxSeenTs = Math.max(
      out.createdAt,
      clampInt(raw.maxSeenTs || out.updatedAt, 0, now + 86400000 * 365 * 50)
    );

    out.welcomeAccepted = Boolean(raw.welcomeAccepted);
    out.level = clampInt(raw.level, 1, 9999);
    out.xp = clampInt(raw.xp, 0, 999999999);

    // Waluty
    const Cat = getCatalog();
    const codes = (Cat && Cat.CURRENCY_ORDER) || ['MC', 'SH', 'CR', 'NV', 'ST'];
    const rawBal = raw.balances && typeof raw.balances === 'object' ? raw.balances : {};
    out.balances = {};
    codes.forEach((code) => {
      out.balances[code] = clampInt(rawBal[code], 0, 999999999999);
    });

    // Timery
    const rt = raw.timers && typeof raw.timers === 'object' ? raw.timers : {};
    out.timers = {
      lastHourlyAt: clampInt(rt.lastHourlyAt, 0),
      lastDailyAt: clampInt(rt.lastDailyAt, 0),
      dailyStreak: clampInt(rt.dailyStreak, 0, 3650),
      lastBailoutAt: clampInt(rt.lastBailoutAt, 0),
      bailoutDayKey: typeof rt.bailoutDayKey === 'string' ? rt.bailoutDayKey.slice(0, 16) : '',
      bailoutCountToday: clampInt(rt.bailoutCountToday, 0, 100)
    };

    // Ekwipunek
    const seenUids = new Set();
    const rawInv = Array.isArray(raw.inventory) ? raw.inventory : [];
    out.inventory = [];
    for (let i = 0; i < rawInv.length && out.inventory.length < MAX_INVENTORY_ITEMS; i++) {
      const cleanItem = sanitizeInventoryItem(rawInv[i], seenUids);
      if (cleanItem) out.inventory.push(cleanItem);
    }

    // Kolekcja
    const rawCol = raw.collection && typeof raw.collection === 'object' ? raw.collection : {};
    out.collection = {};
    Object.keys(rawCol).forEach((itemId) => {
      const entry = rawCol[itemId];
      if (!entry || typeof entry !== 'object') return;
      const finishes = Array.isArray(entry.finishes)
        ? Array.from(new Set(entry.finishes.filter((f) => ['standard', 'foil', 'holo', 'gold'].includes(f))))
        : [];
      const bf = Number(entry.bestFloat);
      out.collection[itemId] = {
        firstAt: clampInt(entry.firstAt || now, 0),
        count: clampInt(entry.count, 1, 9999999),
        finishes,
        bestFloat: Number.isFinite(bf) ? Math.min(0.9999, Math.max(0.0001, bf)) : 0.5
      };
    });

    // Statystyki
    const rs = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
    out.stats = {
      openedTotal: clampInt(rs.openedTotal, 0),
      gamesPlayed: clampInt(rs.gamesPlayed, 0),
      totalEarnedMc: clampInt(rs.totalEarnedMc, 0),
      totalSpentMc: clampInt(rs.totalSpentMc, 0),
      bestDrop: (rs.bestDrop && typeof rs.bestDrop === 'object' && rs.bestDrop.itemId)
        ? {
            itemId: String(rs.bestDrop.itemId),
            value: clampInt(rs.bestDrop.value, 1),
            sellCurrency: String(rs.bestDrop.sellCurrency || 'MC'),
            finish: String(rs.bestDrop.finish || 'standard'),
            float: Number(rs.bestDrop.float) || 0.5,
            obtainedAt: clampInt(rs.bestDrop.obtainedAt || now, 0)
          }
        : null,
      forgeSuccess: clampInt(rs.forgeSuccess, 0),
      forgeFail: clampInt(rs.forgeFail, 0),
      contractsDone: clampInt(rs.contractsDone, 0),
      upgradesWon: clampInt(rs.upgradesWon, 0),
      upgradesLost: clampInt(rs.upgradesLost, 0)
    };

    // Historia
    if (Array.isArray(raw.history)) {
      out.history = raw.history.slice(0, MAX_HISTORY_ITEMS).filter((h) => h && typeof h === 'object');
    }

    // Aktywna sesja gry wieloetapowej (ochrona przed F5 w Mines/Sejf/Crash)
    if (raw.activeSession && typeof raw.activeSession === 'object' && typeof raw.activeSession.game === 'string') {
      out.activeSession = raw.activeSession;
    } else {
      out.activeSession = null;
    }

    // Ustawienia
    const rset = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const animLevel = ['off', 'medium', 'full'].includes(rset.animLevel) ? rset.animLevel : 'full';
    const vol = Number(rset.soundMaster);
    out.settings = {
      animLevel,
      soundMaster: Number.isFinite(vol) ? Math.min(1, Math.max(0, vol)) : 0.7,
      soundUi: typeof rset.soundUi === 'boolean' ? rset.soundUi : true,
      soundGames: typeof rset.soundGames === 'boolean' ? rset.soundGames : true,
      themeSync: typeof rset.themeSync === 'boolean' ? rset.themeSync : true,
      fastOpen: typeof rset.fastOpen === 'boolean' ? rset.fastOpen : false
    };

    return out;
  }

  // --- STAN WEWNĘTRZNY MODUŁU ---
  let state = createDefaultState();
  let initialized = false;
  let recoveredFromBackup = false;
  let clockTampered = false;
  let tabLocked = false;
  let lastSavedRev = 0;

  const tabId = makeId('tab');
  let broadcastChannel = null;

  const stateListeners = new Set();
  const tabLockListeners = new Set();

  // Kolejka sekwencyjnego zapisu (chroni przed wyścigiem asynchronicznego AES)
  let saveRunning = false;
  let pendingWriteBackup = false;
  let debounceTimer = null;
  let saveWaiters = [];

  function notifyStateListeners(reason) {
    stateListeners.forEach((cb) => {
      try { cb(state, reason); } catch (e) {}
    });
  }

  function notifyTabLock(locked) {
    if (tabLocked === locked) return;
    tabLocked = locked;
    tabLockListeners.forEach((cb) => {
      try { cb(tabLocked); } catch (e) {}
    });
  }

  // --- STRAŻNIK ZEGARA SYSTEMOWEGO ---
  function getClockRollbackTolerance() {
    const Cat = getCatalog();
    return (Cat && Cat.ECONOMY_CONFIG && Cat.ECONOMY_CONFIG.maxClockRollbackMs) || (2 * 60 * 1000);
  }

  function updateClockGuard() {
    const now = Date.now();
    const tolerance = getClockRollbackTolerance();
    if (now + tolerance < state.maxSeenTs) {
      clockTampered = true;
    } else {
      clockTampered = false;
      if (now > state.maxSeenTs) {
        state.maxSeenTs = now;
      }
    }
    return !clockTampered;
  }

  // --- SYNCHRONIZACJA WIELOKROTNYCH KART ---
  function broadcastClaim() {
    const payload = { type: 'CLAIM', tabId, ts: Date.now() };
    safeLsSet(LS_TAB_CLAIM_KEY, JSON.stringify(payload));
    if (broadcastChannel) {
      try { broadcastChannel.postMessage(payload); } catch (e) {}
    }
  }

  function handleIncomingTabMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'CLAIM' && msg.tabId && msg.tabId !== tabId) {
      notifyTabLock(true);
    }
  }

  function initMultiTabGuard() {
    if (typeof window === 'undefined') return;

    if (typeof window.BroadcastChannel === 'function') {
      try {
        broadcastChannel = new window.BroadcastChannel(CHANNEL_NAME);
        broadcastChannel.onmessage = (ev) => handleIncomingTabMessage(ev.data);
      } catch (e) {
        broadcastChannel = null;
      }
    }

    window.addEventListener('storage', (ev) => {
      if (ev.key === LS_TAB_CLAIM_KEY && ev.newValue) {
        try {
          handleIncomingTabMessage(JSON.parse(ev.newValue));
        } catch (e) {}
      }
    });

    // Ostrzeżenie przed zamknięciem karty podczas aktywnej rundy gry lub niezapisanej zmiany
    window.addEventListener('beforeunload', (ev) => {
      if (!tabLocked && (state.activeSession || state.rev > lastSavedRev)) {
        ev.preventDefault();
        ev.returnValue = '';
      }
    });

    broadcastClaim();
  }

  // --- ODCZYT I ODZYSKIWANIE Z 4 ŹRÓDEŁ (LS primary, IDB primary, LS backup, IDB backup) ---
  async function loadBestAvailableState() {
    const Crypto = getCrypto();
    if (!Crypto) {
      return { state: createDefaultState(), recovered: false, fresh: true };
    }

    const [lsPrim, idbPrim, lsBack, idbBack] = await Promise.all([
      Promise.resolve(safeLsGet(LS_PRIMARY_KEY)),
      idbGet(IDB_KEY_PRIMARY),
      Promise.resolve(safeLsGet(LS_BACKUP_KEY)),
      idbGet(IDB_KEY_BACKUP)
    ]);

    const sources = [
      { name: 'ls_primary', raw: lsPrim, isBackup: false },
      { name: 'idb_primary', raw: idbPrim, isBackup: false },
      { name: 'ls_backup', raw: lsBack, isBackup: true },
      { name: 'idb_backup', raw: idbBack, isBackup: true }
    ];

    const candidates = [];
    let primaryCorrupted = false;

    for (const src of sources) {
      if (!src.raw) continue;
      const res = await Crypto.decryptLocal(src.raw);
      if (res.ok && res.data) {
        const clean = migrateAndSanitize(res.data);
        candidates.push({
          name: src.name,
          isBackup: src.isBackup,
          state: clean,
          rev: clean.rev,
          updatedAt: clean.updatedAt
        });
      } else if (!src.isBackup) {
        primaryCorrupted = true;
      }
    }

    if (candidates.length === 0) {
      return { state: createDefaultState(), recovered: false, fresh: true };
    }

    // Wybór najnowszego poprawnego zapisu (najwyższe rev, a przy remisie updatedAt)
    candidates.sort((a, b) => (b.rev - a.rev) || (b.updatedAt - a.updatedAt));
    const winner = candidates[0];
    const usedRecovery = winner.isBackup || (primaryCorrupted && winner.name !== 'ls_primary');

    return {
      state: winner.state,
      recovered: usedRecovery,
      fresh: false
    };
  }

  // --- SEKWENCYJNY ZAPIS DO LOCALSTORAGE I INDEXEDDB ---
  async function flushSaveLoop() {
    if (saveRunning) return;
    if (tabLocked) {
      const w = saveWaiters;
      saveWaiters = [];
      w.forEach((fn) => fn(false));
      return;
    }

    const Crypto = getCrypto();
    if (!Crypto) return;

    saveRunning = true;
    try {
      while (!tabLocked && (state.rev > lastSavedRev || pendingWriteBackup)) {
        const targetRev = state.rev;
        const shouldBackup = pendingWriteBackup;
        pendingWriteBackup = false;

        // Klon stanu w momencie zapisu
        const snapshot = JSON.parse(JSON.stringify(state));
        const encrypted = await Crypto.encryptLocal(snapshot);

        if (tabLocked) break;

        safeLsSet(LS_PRIMARY_KEY, encrypted);
        await idbSet(IDB_KEY_PRIMARY, encrypted);

        if (shouldBackup) {
          safeLsSet(LS_BACKUP_KEY, encrypted);
          await idbSet(IDB_KEY_BACKUP, encrypted);
        }

        lastSavedRev = targetRev;
      }
    } catch (e) {
      // Błąd zapisu (np. pełny quota localStorage) — stan pozostaje w pamięci i IDB
    } finally {
      saveRunning = false;
      const waiters = saveWaiters;
      saveWaiters = [];
      waiters.forEach((fn) => fn(!tabLocked));
    }
  }

  function saveNow(options = {}) {
    if (tabLocked) return Promise.resolve(false);
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (options.backup) pendingWriteBackup = true;
    return new Promise((resolve) => {
      saveWaiters.push(resolve);
      flushSaveLoop();
    });
  }

  function scheduleSave(delayMs = 250, options = {}) {
    if (tabLocked) return;
    if (options.backup) pendingWriteBackup = true;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      flushSaveLoop();
    }, delayMs);
  }

  // --- PUBLICZNE OPERACJE NA STANIE ---
  async function init() {
    if (initialized) {
      return { state, recoveredFromBackup, clockTampered };
    }

    initMultiTabGuard();
    const loaded = await loadBestAvailableState();
    state = loaded.state;
    recoveredFromBackup = loaded.recovered;
    updateClockGuard();
    lastSavedRev = loaded.fresh ? 0 : state.rev;
    initialized = true;

    // Przy pierwszym uruchomieniu lub po odzyskaniu z kopii od razu synchronizujemy wszystkie 4 sloty
    if (loaded.fresh || loaded.recovered) {
      await saveNow({ backup: true });
    }

    notifyStateListeners('init');
    return { state, recoveredFromBackup, clockTampered };
  }

  // Główna funkcja mutująca stan (atomowy commit przed animacją)
  function mutate(mutatorFn, options = {}) {
    if (tabLocked) {
      return { ok: false, errorCode: 'TAB_LOCKED' };
    }
    if (typeof mutatorFn !== 'function') {
      return { ok: false, errorCode: 'INVALID_MUTATOR' };
    }

    updateClockGuard();
    const result = mutatorFn(state);
    if (result === false) {
      return { ok: false, errorCode: 'ABORTED' };
    }

    state.rev = clampInt(state.rev + 1, 1, 999999999);
    state.updatedAt = Date.now();
    if (state.updatedAt > state.maxSeenTs && !clockTampered) {
      state.maxSeenTs = state.updatedAt;
    }

    const reason = options.reason || 'mutate';
    notifyStateListeners(reason);

    if (options.immediate !== false) {
      saveNow({ backup: Boolean(options.backup) });
    } else {
      scheduleSave(options.delayMs || 300, { backup: Boolean(options.backup) });
    }

    return { ok: true, result };
  }

  function createSafetyBackup() {
    return saveNow({ backup: true });
  }

  function setActiveSession(sessionObj) {
    return mutate((s) => {
      s.activeSession = sessionObj || null;
    }, { immediate: true, reason: 'session' });
  }

  function clearActiveSession() {
    return setActiveSession(null);
  }

  function updateSettings(partial) {
    if (!partial || typeof partial !== 'object') return { ok: false };
    return mutate((s) => {
      if (['off', 'medium', 'full'].includes(partial.animLevel)) {
        s.settings.animLevel = partial.animLevel;
      }
      if (typeof partial.soundMaster === 'number' && Number.isFinite(partial.soundMaster)) {
        s.settings.soundMaster = Math.min(1, Math.max(0, partial.soundMaster));
      }
      if (typeof partial.soundUi === 'boolean') s.settings.soundUi = partial.soundUi;
      if (typeof partial.soundGames === 'boolean') s.settings.soundGames = partial.soundGames;
      if (typeof partial.themeSync === 'boolean') s.settings.themeSync = partial.themeSync;
      if (typeof partial.fastOpen === 'boolean') s.settings.fastOpen = partial.fastOpen;
    }, { immediate: true, reason: 'settings' });
  }

  function markWelcomeAccepted() {
    return mutate((s) => {
      s.welcomeAccepted = true;
    }, { immediate: true, reason: 'welcome' });
  }

  function pushHistory(entry) {
    if (!entry || typeof entry !== 'object') return;
    mutate((s) => {
      s.history.unshift({
        id: makeId('hst'),
        ts: Date.now(),
        ...entry
      });
      if (s.history.length > MAX_HISTORY_ITEMS) {
        s.history.length = MAX_HISTORY_ITEMS;
      }
    }, { immediate: false, delayMs: 400, reason: 'history' });
  }

  // --- EKSPORT / IMPORT JEDNEGO PLIKU .TXT ---
  async function exportToTxt(options = {}) {
    const Crypto = getCrypto();
    if (!Crypto) throw new Error('CRYPTO_UNAVAILABLE');
    await saveNow({ backup: true });
    return Crypto.exportSaveFile(state, { passphrase: options.passphrase || '' });
  }

  async function importFromTxt(rawText, options = {}) {
    if (tabLocked) {
      return { ok: false, errorCode: 'TAB_LOCKED' };
    }
    const Crypto = getCrypto();
    if (!Crypto) {
      return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
    }

    const res = await Crypto.importSaveFile(rawText, { passphrase: options.passphrase || '' });
    if (!res.ok || !res.data) {
      return res;
    }

    // Zapisujemy obecny stan jako backup przed nadpisaniem
    await saveNow({ backup: true });

    const imported = migrateAndSanitize(res.data);
    // Podbijamy rev ponad dotychczasowy, aby nowo wczytany zapis zawsze wygrywał w synchronizacji
    imported.rev = Math.max(imported.rev, state.rev) + 1;
    imported.updatedAt = Date.now();
    imported.welcomeAccepted = true;

    state = imported;
    updateClockGuard();
    await saveNow({ backup: true });
    notifyStateListeners('import');

    return { ok: true, state, errorCode: null };
  }

  async function resetAccount(keepWelcome = true) {
    if (tabLocked) return { ok: false, errorCode: 'TAB_LOCKED' };
    const prevSettings = { ...state.settings };
    const prevRev = state.rev;
    const fresh = createDefaultState();
    fresh.rev = prevRev + 1;
    fresh.welcomeAccepted = Boolean(keepWelcome);
    fresh.settings = prevSettings;

    state = fresh;
    updateClockGuard();
    await saveNow({ backup: true });
    notifyStateListeners('reset');
    return { ok: true, state };
  }

  async function takeOverSession() {
    // Przejmij kontrolę: najpierw odczytaj najświeższe dane zapisane przez drugą kartę
    const loaded = await loadBestAvailableState();
    state = loaded.state;
    updateClockGuard();
    lastSavedRev = state.rev;
    notifyTabLock(false);
    broadcastClaim();
    notifyStateListeners('takeover');
    return { ok: true, state };
  }

  function subscribe(cb) {
    if (typeof cb === 'function') stateListeners.add(cb);
    return () => stateListeners.delete(cb);
  }

  function onTabLockChange(cb) {
    if (typeof cb === 'function') tabLockListeners.add(cb);
    return () => tabLockListeners.delete(cb);
  }

  window.VaultModules.State = {
    SCHEMA_VERSION,
    init,
    getState: () => state,
    isInitialized: () => initialized,
    isTabLocked: () => tabLocked,
    isClockTampered: () => {
      updateClockGuard();
      return clockTampered;
    },
    wasRecoveredFromBackup: () => recoveredFromBackup,
    mutate,
    saveNow,
    scheduleSave,
    createSafetyBackup,
    setActiveSession,
    clearActiveSession,
    updateSettings,
    markWelcomeAccepted,
    pushHistory,
    exportToTxt,
    importFromTxt,
    resetAccount,
    takeOverSession,
    subscribe,
    onTabLockChange
  };
})();
