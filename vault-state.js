/* ==========================================================================
   MECEPY VAULT v2 — Wielowarstwowy Silnik Stanu, timersGuard i Zapisu
   Eksport globalny: window.VaultState
   Zależności: window.VaultCrypto, window.VaultRng, window.VaultCatalog
   ========================================================================== */
(function () {
  'use strict';

  const SCHEMA_VERSION = 2;
  const MAX_INVENTORY = 4000;
  const MAX_HISTORY = 80;
  const MAX_AUDIT_LOG = 60;
  const MAX_USED_EXPORTS = 250;

  // Klucze pamięci (localStorage + IndexedDB)
  const LS_SYNC_STATE_KEY = 'mecepy_vault_sync_v2';
  const LS_GCM_STATE_KEY = 'mecepy_vault_gcm_v2';
  const LS_GUARD_KEY = 'mecepy_vault_timers_guard_v2';
  const LS_TAB_LEASE_KEY = 'mecepy_vault_tab_lease_v2';
  const BC_CHANNEL_NAME = 'mecepy_vault_tabs_v2';

  const IDB_NAME = 'MecepyVaultDB_v2';
  const IDB_VERSION = 1;
  const IDB_STORE = 'vaultStore';

  const TAB_ID = (window.VaultRng && typeof window.VaultRng.generateUid === 'function')
    ? window.VaultRng.generateUid('tab')
    : `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

  const TAB_LEASE_MS = 9000;
  const TAB_HEARTBEAT_MS = 3000;

  let state = null;
  let timersGuard = null;
  let initialized = false;
  let tabLocked = false;
  let bc = null;
  let heartbeatTimer = null;
  let asyncSaveTimer = null;
  let idbPromise = null;

  const listeners = new Map();

  // --- EVENT BUS ---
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

  // --- POMOCNIKI BEZPIECZNEGO ZAPISU ---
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

  function openIdb() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        resolve(null);
        return;
      }
      try {
        const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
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
        req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function idbSet(key, val) {
    const db = await openIdb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  // --- DOMYŚLNE STRUKTURY I TWARDA SANITACJA ---
  function createDefaultGuard() {
    return {
      v: 2,
      maxSeenTs: Date.now(),
      lastHourlyAt: 0,
      lastDailyAt: 0,
      dailyStreak: 0,
      lastBailoutAt: 0,
      lastRescueAt: 0,
      rescueWindowStart: 0,
      rescueEarnedWindow: 0,
      usedExports: [],
      highestRevByProfile: {}
    };
  }

  function sanitizeGuard(raw) {
    const base = createDefaultGuard();
    if (!raw || typeof raw !== 'object') return base;

    const cleanTs = (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    };

    base.maxSeenTs = Math.max(Date.now(), cleanTs(raw.maxSeenTs));
    base.lastHourlyAt = cleanTs(raw.lastHourlyAt);
    base.lastDailyAt = cleanTs(raw.lastDailyAt);
    base.dailyStreak = Math.max(0, Math.floor(Number(raw.dailyStreak) || 0));
    base.lastBailoutAt = cleanTs(raw.lastBailoutAt);
    base.lastRescueAt = cleanTs(raw.lastRescueAt);
    base.rescueWindowStart = cleanTs(raw.rescueWindowStart);
    base.rescueEarnedWindow = Math.max(0, Math.floor(Number(raw.rescueEarnedWindow) || 0));

    if (Array.isArray(raw.usedExports)) {
      const seen = new Set();
      const out = [];
      for (let i = 0; i < raw.usedExports.length; i++) {
        const id = String(raw.usedExports[i] || '').trim();
        if (id && !seen.has(id)) {
          seen.add(id);
          out.push(id);
        }
      }
      base.usedExports = out.slice(-MAX_USED_EXPORTS);
    }

    if (raw.highestRevByProfile && typeof raw.highestRevByProfile === 'object') {
      const map = {};
      Object.keys(raw.highestRevByProfile).slice(0, 40).forEach((pid) => {
        const rev = Math.floor(Number(raw.highestRevByProfile[pid]) || 0);
        if (pid && rev > 0) map[pid] = rev;
      });
      base.highestRevByProfile = map;
    }

    return base;
  }

  function mergeGuards(a, b) {
    const ga = sanitizeGuard(a);
    const gb = sanitizeGuard(b);
    const merged = createDefaultGuard();

    merged.maxSeenTs = Math.max(ga.maxSeenTs, gb.maxSeenTs, Date.now());
    merged.lastHourlyAt = Math.max(ga.lastHourlyAt, gb.lastHourlyAt);
    merged.lastDailyAt = Math.max(ga.lastDailyAt, gb.lastDailyAt);
    // Seria odpowiada nowszemu lastDailyAt (lub większej przy remisie)
    if (ga.lastDailyAt > gb.lastDailyAt) merged.dailyStreak = ga.dailyStreak;
    else if (gb.lastDailyAt > ga.lastDailyAt) merged.dailyStreak = gb.dailyStreak;
    else merged.dailyStreak = Math.max(ga.dailyStreak, gb.dailyStreak);

    merged.lastBailoutAt = Math.max(ga.lastBailoutAt, gb.lastBailoutAt);
    merged.lastRescueAt = Math.max(ga.lastRescueAt, gb.lastRescueAt);
    if (ga.rescueWindowStart >= gb.rescueWindowStart) {
      merged.rescueWindowStart = ga.rescueWindowStart;
      merged.rescueEarnedWindow = ga.rescueWindowStart === gb.rescueWindowStart
        ? Math.max(ga.rescueEarnedWindow, gb.rescueEarnedWindow)
        : ga.rescueEarnedWindow;
    } else {
      merged.rescueWindowStart = gb.rescueWindowStart;
      merged.rescueEarnedWindow = gb.rescueEarnedWindow;
    }

    const expSet = new Set([...ga.usedExports, ...gb.usedExports]);
    merged.usedExports = Array.from(expSet).slice(-MAX_USED_EXPORTS);

    const revMap = Object.assign({}, ga.highestRevByProfile);
    Object.keys(gb.highestRevByProfile).forEach((pid) => {
      revMap[pid] = Math.max(revMap[pid] || 0, gb.highestRevByProfile[pid] || 0);
    });
    merged.highestRevByProfile = revMap;

    return merged;
  }

  function createDefaultState() {
    const now = Date.now();
    const pid = (window.VaultRng && typeof window.VaultRng.generateUuid === 'function')
      ? window.VaultRng.generateUuid()
      : `prof_${now.toString(36)}`;

    return {
      schemaVersion: SCHEMA_VERSION,
      profileId: pid,
      rev: 0,
      createdAt: now,
      updatedAt: now,
      maxSeenTs: now,
      importedFromExternalAt: 0,
      clockTamperDetected: false,
      level: 1,
      xp: 0,
      wallets: { MC: 250, SH: 0, CR: 0, NV: 0, ST: 0 },
      timers: {
        lastHourlyAt: 0,
        lastDailyAt: 0,
        dailyStreak: 0,
        lastBailoutAt: 0,
        lastRescueAt: 0,
        rescueWindowStart: 0,
        rescueEarnedWindow: 0
      },
      inventory: [],
      collection: [],
      craftedMegas: [],
      stats: {
        casesOpened: 0,
        packsOpened: 0,
        scratchPlayed: 0,
        gamesPlayed: 0,
        upgradesWon: 0,
        upgradesLost: 0,
        contractsDone: 0,
        megasCrafted: 0,
        bestDropMc: 0,
        bestDropId: null,
        totalSpentMc: 0,
        totalEarnedMc: 0
      },
      settings: {
        animLevel: 'full',
        themeSync: true,
        fastOpen: false,
        soundMaster: 0.7,
        soundUi: true,
        soundGames: true,
        welcomeAccepted: false
      },
      activeSession: null,
      history: [],
      auditLog: []
    };
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    const Catalog = window.VaultCatalog;
    const cleanNonNegInt = (v, fallback = 0) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
    };

    base.schemaVersion = SCHEMA_VERSION;
    base.profileId = typeof raw.profileId === 'string' && raw.profileId.length >= 6
      ? raw.profileId.slice(0, 64)
      : base.profileId;
    base.rev = cleanNonNegInt(raw.rev, 0);
    base.createdAt = cleanNonNegInt(raw.createdAt, base.createdAt) || base.createdAt;
    base.updatedAt = cleanNonNegInt(raw.updatedAt, base.updatedAt) || base.updatedAt;
    base.maxSeenTs = Math.max(Date.now(), cleanNonNegInt(raw.maxSeenTs, base.maxSeenTs));
    base.importedFromExternalAt = cleanNonNegInt(raw.importedFromExternalAt, 0);
    base.clockTamperDetected = Boolean(raw.clockTamperDetected);

    base.level = Math.max(1, Math.min(999, cleanNonNegInt(raw.level, 1)));
    base.xp = cleanNonNegInt(raw.xp, 0);

    // Portfele (odrzucenie NaN, Infinity, wartości ujemnych i nieznanych walut)
    const walletKeys = Catalog ? Object.keys(Catalog.CURRENCIES) : ['MC', 'SH', 'CR', 'NV', 'ST'];
    walletKeys.forEach((code) => {
      const v = raw.wallets && raw.wallets[code] !== undefined ? raw.wallets[code] : (code === 'MC' ? 250 : 0);
      base.wallets[code] = Math.min(1e12, cleanNonNegInt(v, 0));
    });

    // Timery
    if (raw.timers && typeof raw.timers === 'object') {
      base.timers.lastHourlyAt = cleanNonNegInt(raw.timers.lastHourlyAt, 0);
      base.timers.lastDailyAt = cleanNonNegInt(raw.timers.lastDailyAt, 0);
      base.timers.dailyStreak = Math.min(10000, cleanNonNegInt(raw.timers.dailyStreak, 0));
      base.timers.lastBailoutAt = cleanNonNegInt(raw.timers.lastBailoutAt, 0);
      base.timers.lastRescueAt = cleanNonNegInt(raw.timers.lastRescueAt, 0);
      base.timers.rescueWindowStart = cleanNonNegInt(raw.timers.rescueWindowStart, 0);
      base.timers.rescueEarnedWindow = cleanNonNegInt(raw.timers.rescueEarnedWindow, 0);
    }

    // Ekwipunek (tylko poprawne itemId istniejące w bieżącym katalogu, unikalne uid, limit pojemności)
    const validFinishes = new Set(['standard', 'foil', 'holo', 'gold']);
    if (Array.isArray(raw.inventory)) {
      const seenUid = new Set();
      const cleaned = [];
      for (let i = 0; i < raw.inventory.length && cleaned.length < MAX_INVENTORY; i++) {
        const it = raw.inventory[i];
        if (!it || typeof it !== 'object') continue;
        const itemId = String(it.itemId || '');
        const def = Catalog ? Catalog.getItem(itemId) : null;
        if (!def) continue;
        const uid = typeof it.uid === 'string' && it.uid.length >= 4 && !seenUid.has(it.uid)
          ? it.uid.slice(0, 64)
          : window.VaultRng.generateUid('itm');
        seenUid.add(uid);
        const finish = validFinishes.has(it.finish) ? it.finish : 'standard';
        const fl = Number(it.float);
        const safeFloat = Number.isFinite(fl) ? Math.max(0.0001, Math.min(0.9999, Math.round(fl * 10000) / 10000)) : 0.5;
        cleaned.push({
          uid,
          itemId: def.id,
          kind: def.kind,
          rarity: def.rarity,
          finish,
          float: safeFloat,
          locked: Boolean(it.locked),
          isMega: Boolean(def.isMega),
          obtainedAt: cleanNonNegInt(it.obtainedAt, base.updatedAt),
          source: typeof it.source === 'string' ? it.source.slice(0, 32) : 'drop'
        });
      }
      base.inventory = cleaned;
    }

    // Kolekcja i wytworzone MEGA
    if (Array.isArray(raw.collection)) {
      const set = new Set();
      raw.collection.forEach((id) => {
        if (typeof id === 'string' && (!Catalog || Catalog.getItem(id))) set.add(id);
      });
      base.inventory.forEach((it) => set.add(it.itemId));
      base.collection = Array.from(set);
    } else {
      base.collection = Array.from(new Set(base.inventory.map((it) => it.itemId)));
    }

    if (Array.isArray(raw.craftedMegas)) {
      const set = new Set();
      raw.craftedMegas.forEach((id) => {
        if (typeof id === 'string' && (!Catalog || Catalog.getItem(id))) set.add(id);
      });
      base.craftedMegas = Array.from(set);
    }

    // Statystyki
    if (raw.stats && typeof raw.stats === 'object') {
      Object.keys(base.stats).forEach((k) => {
        if (k === 'bestDropId') {
          base.stats.bestDropId = typeof raw.stats.bestDropId === 'string' ? raw.stats.bestDropId : null;
        } else {
          base.stats[k] = cleanNonNegInt(raw.stats[k], 0);
        }
      });
    }

    // Ustawienia
    if (raw.settings && typeof raw.settings === 'object') {
      const anim = raw.settings.animLevel;
      base.settings.animLevel = (anim === 'off' || anim === 'medium' || anim === 'full') ? anim : 'full';
      base.settings.themeSync = raw.settings.themeSync !== false;
      base.settings.fastOpen = Boolean(raw.settings.fastOpen);
      const vol = Number(raw.settings.soundMaster);
      base.settings.soundMaster = Number.isFinite(vol) ? Math.max(0, Math.min(1, vol)) : 0.7;
      base.settings.soundUi = raw.settings.soundUi !== false;
      base.settings.soundGames = raw.settings.soundGames !== false;
      base.settings.welcomeAccepted = Boolean(raw.settings.welcomeAccepted);
    }

    // Aktywna sesja gry (F5 protection)
    if (raw.activeSession && typeof raw.activeSession === 'object' && typeof raw.activeSession.game === 'string') {
      base.activeSession = raw.activeSession;
    }

    // Historia i dziennik anomalii
    if (Array.isArray(raw.history)) {
      base.history = raw.history.slice(0, MAX_HISTORY);
    }
    if (Array.isArray(raw.auditLog)) {
      base.auditLog = raw.auditLog.slice(0, MAX_AUDIT_LOG);
    }

    return base;
  }

  // Nakłada twarde klamry z niezależnego timersGuard na bieżący stan (nigdy nie pozwala cofnąć czasu bonusów)
  function applyGuardClampsToState(targetState, guard) {
    if (!targetState || !guard) return targetState;
    targetState.maxSeenTs = Math.max(targetState.maxSeenTs || 0, guard.maxSeenTs || 0, Date.now());
    targetState.timers.lastHourlyAt = Math.max(targetState.timers.lastHourlyAt || 0, guard.lastHourlyAt || 0);

    if ((guard.lastDailyAt || 0) > (targetState.timers.lastDailyAt || 0)) {
      targetState.timers.lastDailyAt = guard.lastDailyAt;
      targetState.timers.dailyStreak = Math.max(targetState.timers.dailyStreak || 0, guard.dailyStreak || 0);
    }
    targetState.timers.lastBailoutAt = Math.max(targetState.timers.lastBailoutAt || 0, guard.lastBailoutAt || 0);
    targetState.timers.lastRescueAt = Math.max(targetState.timers.lastRescueAt || 0, guard.lastRescueAt || 0);
    if ((guard.rescueWindowStart || 0) > (targetState.timers.rescueWindowStart || 0)) {
      targetState.timers.rescueWindowStart = guard.rescueWindowStart;
      targetState.timers.rescueEarnedWindow = guard.rescueEarnedWindow;
    } else if ((guard.rescueWindowStart || 0) === (targetState.timers.rescueWindowStart || 0)) {
      targetState.timers.rescueEarnedWindow = Math.max(
        targetState.timers.rescueEarnedWindow || 0,
        guard.rescueEarnedWindow || 0
      );
    }
    return targetState;
  }

  function syncGuardFromState(srcState) {
    if (!srcState) return;
    if (!timersGuard) timersGuard = createDefaultGuard();

    timersGuard.maxSeenTs = Math.max(timersGuard.maxSeenTs || 0, srcState.maxSeenTs || 0, Date.now());
    timersGuard.lastHourlyAt = Math.max(timersGuard.lastHourlyAt || 0, srcState.timers.lastHourlyAt || 0);
    if ((srcState.timers.lastDailyAt || 0) >= (timersGuard.lastDailyAt || 0)) {
      timersGuard.lastDailyAt = srcState.timers.lastDailyAt || 0;
      timersGuard.dailyStreak = srcState.timers.dailyStreak || 0;
    }
    timersGuard.lastBailoutAt = Math.max(timersGuard.lastBailoutAt || 0, srcState.timers.lastBailoutAt || 0);
    timersGuard.lastRescueAt = Math.max(timersGuard.lastRescueAt || 0, srcState.timers.lastRescueAt || 0);
    timersGuard.rescueWindowStart = Math.max(timersGuard.rescueWindowStart || 0, srcState.timers.rescueWindowStart || 0);
    timersGuard.rescueEarnedWindow = srcState.timers.rescueEarnedWindow || 0;

    if (srcState.profileId && srcState.rev > 0) {
      timersGuard.highestRevByProfile[srcState.profileId] = Math.max(
        timersGuard.highestRevByProfile[srcState.profileId] || 0,
        srcState.rev
      );
    }
  }

  // --- ZAPIS SYNCHRONICZNY (PAGEHIDE / MOBILE) I ASYNCHRONICZNY (IDB + GCM) ---
  function flushSync() {
    if (!state || tabLocked || !window.VaultCrypto) return false;
    syncGuardFromState(state);

    let ok = true;
    try {
      const packedGuard = window.VaultCrypto.packSyncGuard(timersGuard);
      safeLsSet(LS_GUARD_KEY, packedGuard);
    } catch (e) {
      ok = false;
    }

    try {
      const packedSnap = window.VaultCrypto.packSyncSnapshot(state);
      safeLsSet(LS_SYNC_STATE_KEY, packedSnap);
    } catch (e) {
      ok = false;
    }

    return ok;
  }

  async function persistAsync(backupGcm = false) {
    if (!state || tabLocked || !window.VaultCrypto) return;
    syncGuardFromState(state);

    try {
      const packedGuard = window.VaultCrypto.packSyncGuard(timersGuard);
      safeLsSet(LS_GUARD_KEY, packedGuard);
      await idbSet('timersGuard', packedGuard);
    } catch (e) {}

    try {
      const encrypted = await window.VaultCrypto.encryptLocalState(state);
      await idbSet('stateGcm', encrypted);
      if (backupGcm) {
        safeLsSet(LS_GCM_STATE_KEY, encrypted);
      }
    } catch (e) {}
  }

  function schedulePersist(opts = {}) {
    // Zawsze najpierw zapis synchroniczny dla 100% odporności na nagłe zamknięcie / cofnięcie na mobile
    flushSync();

    if (opts.immediate) {
      clearTimeout(asyncSaveTimer);
      asyncSaveTimer = null;
      persistAsync(Boolean(opts.backup));
      return;
    }

    clearTimeout(asyncSaveTimer);
    asyncSaveTimer = setTimeout(() => {
      asyncSaveTimer = null;
      persistAsync(Boolean(opts.backup));
    }, 350);
  }

  // --- ODCZYT ZE WSZYSTKICH ŹRÓDEŁ (LS SYNC + LS GCM + IDB) ---
  async function loadTimersGuard() {
    const Crypto = window.VaultCrypto;
    let gLs = null;
    let gIdb = null;

    const rawLs = safeLsGet(LS_GUARD_KEY);
    if (rawLs && Crypto) {
      const parsed = Crypto.unpackSyncGuard(rawLs);
      if (parsed.ok) gLs = parsed.data;
    }

    const rawIdb = await idbGet('timersGuard');
    if (rawIdb && Crypto) {
      const parsed = Crypto.unpackSyncGuard(rawIdb);
      if (parsed.ok) gIdb = parsed.data;
    }

    if (gLs && gIdb) return mergeGuards(gLs, gIdb);
    if (gLs) return sanitizeGuard(gLs);
    if (gIdb) return sanitizeGuard(gIdb);
    return createDefaultGuard();
  }

  async function loadBestAvailableState() {
    const Crypto = window.VaultCrypto;
    const candidates = [];

    const tryCandidate = async (raw, label) => {
      if (!raw || !Crypto) return;
      const res = await Crypto.decryptLocalState(raw);
      if (res.ok && res.state) {
        candidates.push({
          label,
          state: sanitizeState(res.state)
        });
      }
    };

    await tryCandidate(safeLsGet(LS_SYNC_STATE_KEY), 'ls_sync');
    await tryCandidate(safeLsGet(LS_GCM_STATE_KEY), 'ls_gcm');
    await tryCandidate(await idbGet('stateGcm'), 'idb_gcm');

    if (candidates.length === 0) {
      return createDefaultState();
    }

    // Wybieramy snapshot o najwyższej rewizji (lub najnowszym updatedAt przy remisie)
    candidates.sort((a, b) => {
      const revDiff = (b.state.rev || 0) - (a.state.rev || 0);
      if (revDiff !== 0) return revDiff;
      return (b.state.updatedAt || 0) - (a.state.updatedAt || 0);
    });

    return candidates[0].state;
  }

  // --- BLOKADA WIELOKROTNYCH KART (BROADCASTCHANNEL + LEASE) ---
  function writeTabLease() {
    if (tabLocked) return;
    safeLsSet(LS_TAB_LEASE_KEY, JSON.stringify({ tabId: TAB_ID, ts: Date.now() }));
  }

  function setupMultiTabGuard() {
    writeTabLease();

    if (typeof window.BroadcastChannel === 'function') {
      try {
        bc = new BroadcastChannel(BC_CHANNEL_NAME);
        bc.onmessage = (ev) => {
          const msg = ev && ev.data;
          if (!msg || msg.tabId === TAB_ID) return;
          if (msg.type === 'CLAIM_ACTIVE') {
            tabLocked = true;
            emit('tab:locked', { owner: msg.tabId });
          } else if (msg.type === 'PING' && !tabLocked) {
            bc.postMessage({ type: 'CLAIM_ACTIVE', tabId: TAB_ID });
          }
        };
        // Nowo otwarta karta przejmuje aktywną sesję i blokuje starszą
        bc.postMessage({ type: 'CLAIM_ACTIVE', tabId: TAB_ID });
      } catch (e) {
        bc = null;
      }
    }

    window.addEventListener('storage', (ev) => {
      if (ev.key !== LS_TAB_LEASE_KEY || !ev.newValue) return;
      try {
        const lease = JSON.parse(ev.newValue);
        if (lease && lease.tabId && lease.tabId !== TAB_ID) {
          tabLocked = true;
          emit('tab:locked', { owner: lease.tabId });
        }
      } catch (e) {}
    });

    clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
      if (!tabLocked && !document.hidden) {
        writeTabLease();
      }
    }, TAB_HEARTBEAT_MS);
  }

  async function takeOverTab() {
    tabLocked = false;
    // Wczytujemy najświeższy stan z pamięci (żeby nie nadpisać postępu z poprzedniej karty!)
    timersGuard = await loadTimersGuard();
    const fresh = await loadBestAvailableState();
    applyGuardClampsToState(fresh, timersGuard);
    state = fresh;
    writeTabLease();
    if (bc) {
      try { bc.postMessage({ type: 'CLAIM_ACTIVE', tabId: TAB_ID }); } catch (e) {}
    }
    emit('tab:active', { tabId: TAB_ID });
    emit('state:change', { reason: 'takeover', state });
    return { ok: true };
  }

  function isTabLocked() {
    return tabLocked;
  }

  // --- ZDARZENIA CYKLU ŻYCIA STRONY (KLUCZOWE DLA MOBILE) ---
  function bindLifecycleFlush() {
    const emergencyFlush = () => {
      if (!tabLocked && state) {
        state.maxSeenTs = Math.max(state.maxSeenTs || 0, Date.now());
        flushSync();
      }
    };

    window.addEventListener('pagehide', emergencyFlush);
    window.addEventListener('beforeunload', emergencyFlush);
    document.addEventListener('freeze', emergencyFlush);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        emergencyFlush();
      } else if (state && !tabLocked) {
        // Po powrocie do karty weryfikujemy czy inna karta nie przejęła lease i czy zegar się nie cofnął
        try {
          const rawLease = safeLsGet(LS_TAB_LEASE_KEY);
          if (rawLease) {
            const lease = JSON.parse(rawLease);
            if (lease && lease.tabId && lease.tabId !== TAB_ID && (Date.now() - lease.ts) < TAB_LEASE_MS * 2) {
              tabLocked = true;
              emit('tab:locked', { owner: lease.tabId });
              return;
            }
          }
        } catch (e) {}
        checkClockAndSyncGuard();
      }
    });
  }

  function checkClockAndSyncGuard() {
    if (!state) return;
    const now = Date.now();
    const maxTs = Math.max(state.maxSeenTs || 0, timersGuard ? timersGuard.maxSeenTs : 0);
    // Tolerancja 90 sekund na drobne korekty NTP
    if (now < maxTs - 90000) {
      if (!state.clockTamperDetected) {
        state.clockTamperDetected = true;
        recordAudit('clock_tamper', { now, maxTs });
        flushSync();
      }
    } else {
      state.clockTamperDetected = false;
      state.maxSeenTs = Math.max(maxTs, now);
      if (timersGuard) timersGuard.maxSeenTs = state.maxSeenTs;
    }
  }

  // --- DZIENNIK ANOMALII ---
  function recordAudit(type, detail = {}) {
    if (!state) return;
    if (!Array.isArray(state.auditLog)) state.auditLog = [];
    state.auditLog.unshift({
      ts: Date.now(),
      type: String(type || 'info'),
      detail
    });
    if (state.auditLog.length > MAX_AUDIT_LOG) {
      state.auditLog.length = MAX_AUDIT_LOG;
    }
  }

  // --- INICJALIZACJA ---
  async function init() {
    if (initialized) return state;
    timersGuard = await loadTimersGuard();
    state = await loadBestAvailableState();
    applyGuardClampsToState(state, timersGuard);
    checkClockAndSyncGuard();

    setupMultiTabGuard();
    bindLifecycleFlush();

    initialized = true;
    schedulePersist({ immediate: true, backup: true });
    emit('state:ready', state);
    return state;
  }

  // --- MUTACJE STANU ---
  function getState() {
    return state;
  }

  function mutate(mutatorFn, opts = {}) {
    if (tabLocked) {
      return { ok: false, errorCode: 'TAB_LOCKED' };
    }
    if (!state || typeof mutatorFn !== 'function') {
      return { ok: false, errorCode: 'UNKNOWN' };
    }

    const result = mutatorFn(state);
    if (result === false) {
      return { ok: false, errorCode: 'ABORTED' };
    }

    const now = Date.now();
    state.rev = (Number(state.rev) || 0) + 1;
    state.updatedAt = now;
    state.maxSeenTs = Math.max(state.maxSeenTs || 0, now);

    // Zabezpieczenie limitu historii
    if (Array.isArray(state.history) && state.history.length > MAX_HISTORY) {
      state.history.length = MAX_HISTORY;
    }

    schedulePersist({
      immediate: opts.immediate !== false,
      backup: Boolean(opts.backup)
    });

    emit('state:change', {
      reason: opts.reason || 'mutate',
      state
    });

    return { ok: true, state, result };
  }

  function updateSettings(partial) {
    if (!partial || typeof partial !== 'object') return { ok: false };
    return mutate((s) => {
      if (partial.animLevel && ['off', 'medium', 'full'].includes(partial.animLevel)) {
        s.settings.animLevel = partial.animLevel;
      }
      if (typeof partial.themeSync === 'boolean') s.settings.themeSync = partial.themeSync;
      if (typeof partial.fastOpen === 'boolean') s.settings.fastOpen = partial.fastOpen;
      if (typeof partial.soundMaster === 'number' && Number.isFinite(partial.soundMaster)) {
        s.settings.soundMaster = Math.max(0, Math.min(1, partial.soundMaster));
      }
      if (typeof partial.soundUi === 'boolean') s.settings.soundUi = partial.soundUi;
      if (typeof partial.soundGames === 'boolean') s.settings.soundGames = partial.soundGames;
      if (typeof partial.welcomeAccepted === 'boolean') s.settings.welcomeAccepted = partial.welcomeAccepted;
      return true;
    }, { immediate: true, reason: 'settings' });
  }

  // --- EKSPORT I IMPORT .TXT Z WIELOWARSTWOWĄ OCHRONĄ ANTY-DUPLIKACYJNĄ ---
  async function exportToTxt(password = '') {
    if (!state || !window.VaultCrypto) {
      return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
    }
    flushSync();
    return window.VaultCrypto.exportSaveTxt(state, password);
  }

  async function importFromTxt(rawText, password = '') {
    if (tabLocked) return { ok: false, errorCode: 'TAB_LOCKED' };
    if (!window.VaultCrypto) return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };

    const res = await window.VaultCrypto.importSaveTxt(rawText, password);
    if (!res.ok) {
      recordAudit('import_failed', { code: res.errorCode });
      flushSync();
      return res;
    }

    const meta = res.meta;
    const latestGuard = mergeGuards(timersGuard, await loadTimersGuard());
    timersGuard = latestGuard;

    // 1. Blokada powtórnego wczytania tego samego pliku eksportu (REPLAY_EXPORT)
    if (meta.exportId && timersGuard.usedExports.includes(meta.exportId)) {
      recordAudit('replay_export', { exportId: meta.exportId, rev: meta.rev });
      flushSync();
      return { ok: false, errorCode: 'REPLAY_EXPORT' };
    }

    // 2. Blokada cofnięcia tego samego profilu do starszej rewizji (OLDER_REVISION)
    const knownMaxRev = timersGuard.highestRevByProfile[meta.profileId] || 0;
    if (knownMaxRev > 0 && Number(meta.rev) < knownMaxRev) {
      recordAudit('older_revision', { profileId: meta.profileId, importedRev: meta.rev, knownMaxRev });
      flushSync();
      return { ok: false, errorCode: 'OLDER_REVISION' };
    }

    // 3. Twarda sanitacja importowanego stanu
    const importedState = sanitizeState(res.state);
    const now = Date.now();
    const exportedAt = Math.max(0, Math.floor(Number(meta.exportedAt) || now));

    // 4. KLUCZOWA OCHRONA ANTY-LOOP DLA BONUSÓW 1H / 24H (nawet po wyczyszczeniu cookies!):
    //    - Timery nigdy nie mogą spaść poniżej lokalnego timersGuard ani poniżej momentu wygenerowania pliku exportedAt.
    //    - Dzięki temu cykl: eksport -> wyczyść pamięć -> import -> odbierz bonus -> eksport jest niemożliwy.
    importedState.maxSeenTs = Math.max(now, importedState.maxSeenTs || 0, timersGuard.maxSeenTs || 0, exportedAt);
    importedState.timers.lastHourlyAt = Math.max(
      importedState.timers.lastHourlyAt || 0,
      timersGuard.lastHourlyAt || 0,
      exportedAt
    );
    importedState.timers.lastDailyAt = Math.max(
      importedState.timers.lastDailyAt || 0,
      timersGuard.lastDailyAt || 0,
      exportedAt
    );
    importedState.timers.lastBailoutAt = Math.max(
      importedState.timers.lastBailoutAt || 0,
      timersGuard.lastBailoutAt || 0,
      exportedAt
    );
    importedState.timers.lastRescueAt = Math.max(
      importedState.timers.lastRescueAt || 0,
      timersGuard.lastRescueAt || 0
    );

    // Zachowujemy zaakceptowanie ekranu startowego i rejestrujemy import
    importedState.settings.welcomeAccepted = true;
    importedState.importedFromExternalAt = now;
    importedState.rev = Math.max(importedState.rev, knownMaxRev) + 1;
    importedState.updatedAt = now;

    // Zapisujemy exportId w niezależnym rejestrze zużytych eksportów
    if (meta.exportId) {
      timersGuard.usedExports.push(meta.exportId);
      if (timersGuard.usedExports.length > MAX_USED_EXPORTS) {
        timersGuard.usedExports = timersGuard.usedExports.slice(-MAX_USED_EXPORTS);
      }
    }
    timersGuard.highestRevByProfile[importedState.profileId] = importedState.rev;

    state = importedState;
    syncGuardFromState(state);
    recordAudit('import_ok', { exportId: meta.exportId, rev: state.rev });

    await persistAsync(true);
    flushSync();

    emit('state:change', { reason: 'import', state });
    return { ok: true, state, meta };
  }

  // --- RESET KONTA (ZACHOWUJE TIMERSGUARD, ŻEBY RESET NIE BYŁ EXPLOITEM NA BONUSY) ---
  async function resetAccount() {
    if (tabLocked) return { ok: false, errorCode: 'TAB_LOCKED' };

    const fresh = createDefaultState();
    fresh.settings.welcomeAccepted = true;

    // Nakładamy bieżący timersGuard + bieżący znacznik na timery, aby reset nie dawał natychmiastowej pętli farmienia
    syncGuardFromState(state);
    const now = Date.now();
    timersGuard.maxSeenTs = Math.max(timersGuard.maxSeenTs || 0, now);
    applyGuardClampsToState(fresh, timersGuard);

    state = fresh;
    recordAudit('account_reset', { ts: now });

    safeLsRemove(LS_SYNC_STATE_KEY);
    safeLsRemove(LS_GCM_STATE_KEY);
    await persistAsync(true);
    flushSync();

    emit('state:change', { reason: 'reset', state });
    return { ok: true, state };
  }

  function getGuardInfo() {
    return timersGuard ? Object.assign({}, timersGuard) : createDefaultGuard();
  }

  window.VaultState = Object.freeze({
    SCHEMA_VERSION,
    MAX_INVENTORY,
    init,
    getState,
    mutate,
    updateSettings,
    flushSync,
    exportToTxt,
    importFromTxt,
    resetAccount,
    isTabLocked,
    takeOverTab,
    on,
    recordAudit,
    getGuardInfo
  });
})();
