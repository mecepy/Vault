/* ==========================================================================
   MECEPY VAULT — Moduł 6/10: Ekonomia, portfel, XP, bonusy i Kuźnia Walut
   Eksport: window.VaultModules.Economy
   Zależności: VaultModules.Catalog, VaultModules.State, VaultModules.Rng
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const MAX_BALANCE = 999999999999;
  const MAX_FORGE_MULTIPLIER = 25;
  const MAX_TRANSMUTE_CHANCE = 90;

  const eventListeners = new Set();

  function getCatalog() {
    return window.VaultModules && window.VaultModules.Catalog;
  }

  function getStateMod() {
    return window.VaultModules && window.VaultModules.State;
  }

  function getRng() {
    return window.VaultModules && window.VaultModules.Rng;
  }

  function emitEconomyEvent(type, payload) {
    eventListeners.forEach((cb) => {
      try { cb(type, payload); } catch (e) {}
    });
  }

  function getState() {
    const State = getStateMod();
    return State ? State.getState() : null;
  }

  function isValidCurrency(code) {
    const Cat = getCatalog();
    return Boolean(Cat && Cat.CURRENCIES && Object.prototype.hasOwnProperty.call(Cat.CURRENCIES, code));
  }

  function sanitizeAmount(val) {
    const n = Math.floor(Number(val));
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(MAX_BALANCE, n);
  }

  function normalizeCurrencyMap(map) {
    const out = {};
    if (!map || typeof map !== 'object') return out;
    Object.keys(map).forEach((code) => {
      if (!isValidCurrency(code)) return;
      const amt = sanitizeAmount(map[code]);
      if (amt > 0) out[code] = (out[code] || 0) + amt;
    });
    return out;
  }

  function getLocalDayKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // --- INTEGRACJA Z AKTYWNYM MOTYWEM SEZONOWYM (/motywy.js) ---
  function getActiveSeasonKey() {
    if (typeof document === 'undefined' || !document.documentElement) return '';
    return document.documentElement.getAttribute('data-season') || '';
  }

  function getActiveSeasonInfo() {
    const key = getActiveSeasonKey();
    const Cat = getCatalog();
    if (!key || !Cat || typeof Cat.resolveSeasonProfile !== 'function') return null;
    const profile = Cat.resolveSeasonProfile(key);
    return profile ? { key, profile } : null;
  }

  function isSeasonalEventActive() {
    return Boolean(getActiveSeasonInfo());
  }

  // --- PORTFEL I WARTOŚĆ KONTA (NET WORTH) ---
  function getBalance(currency) {
    const s = getState();
    if (!s || !s.balances || !isValidCurrency(currency)) return 0;
    return Math.max(0, Math.floor(Number(s.balances[currency]) || 0));
  }

  function getAllBalances() {
    const Cat = getCatalog();
    const order = (Cat && Cat.CURRENCY_ORDER) || ['MC', 'SH', 'CR', 'NV', 'ST'];
    const result = {};
    order.forEach((code) => {
      result[code] = getBalance(code);
    });
    return result;
  }

  function toMcValue(currency, amount) {
    const Cat = getCatalog();
    const rate = Cat && typeof Cat.getCurrencyRateMc === 'function'
      ? Cat.getCurrencyRateMc(currency)
      : (currency === 'MC' ? 1 : 0);
    const amt = Math.max(0, Number(amount) || 0);
    return Math.round(amt * rate);
  }

  function canAfford(currencyOrMap, maybeAmount) {
    let costs;
    if (typeof currencyOrMap === 'string') {
      const amt = sanitizeAmount(maybeAmount);
      if (!isValidCurrency(currencyOrMap) || amt <= 0) return false;
      costs = { [currencyOrMap]: amt };
    } else {
      costs = normalizeCurrencyMap(currencyOrMap);
    }

    const keys = Object.keys(costs);
    if (!keys.length) return true;

    for (let i = 0; i < keys.length; i++) {
      const code = keys[i];
      if (getBalance(code) < costs[code]) return false;
    }
    return true;
  }

  function getWalletsValueMc() {
    const balances = getAllBalances();
    let total = 0;
    Object.keys(balances).forEach((code) => {
      total += toMcValue(code, balances[code]);
    });
    return total;
  }

  // Zlicza wartość WSZYSTKICH przedmiotów w ekwipunku (w tym zablokowanych kłódką)
  function getInventoryValueMc() {
    const s = getState();
    if (!s || !Array.isArray(s.inventory)) return 0;
    let total = 0;
    for (let i = 0; i < s.inventory.length; i++) {
      const item = s.inventory[i];
      if (!item) continue;
      total += toMcValue(item.sellCurrency || 'MC', item.value || 0);
    }
    return total;
  }

  function getNetWorthMc() {
    return getWalletsValueMc() + getInventoryValueMc();
  }

  // --- POZIOMY I XP ---
  function getXpRequired(level) {
    const Cat = getCatalog();
    const fn = Cat && Cat.ECONOMY_CONFIG && Cat.ECONOMY_CONFIG.xpCurve;
    const lvl = Math.max(1, Math.floor(Number(level) || 1));
    return typeof fn === 'function' ? Math.max(50, Math.floor(fn(lvl))) : Math.round(120 * Math.pow(lvl, 1.45));
  }

  function getLevelProgress() {
    const s = getState();
    const level = s ? Math.max(1, s.level || 1) : 1;
    const xp = s ? Math.max(0, s.xp || 0) : 0;
    const xpRequired = getXpRequired(level);
    const percent = Math.min(100, Math.max(0, Math.round((xp / xpRequired) * 1000) / 10));
    return { level, xp, xpRequired, percent };
  }

  // Wewnętrzna funkcja wywoływana wyłącznie wewnątrz State.mutate(...)
  function applyXpToState(s, rawXp) {
    const gain = sanitizeAmount(rawXp);
    if (gain <= 0) {
      return { gained: 0, leveledUp: false, oldLevel: s.level, newLevel: s.level };
    }
    const oldLevel = Math.max(1, s.level || 1);
    s.xp = Math.max(0, Math.floor(s.xp || 0)) + gain;

    let guard = 0;
    while (guard < 250) {
      const req = getXpRequired(s.level);
      if (s.xp < req) break;
      s.xp -= req;
      s.level += 1;
      guard++;
    }

    return {
      gained: gain,
      leveledUp: s.level > oldLevel,
      oldLevel,
      newLevel: s.level
    };
  }

  // --- TRANSAKCJE ATOMOWE ---
  // Jedna operacja: weryfikuje koszty, odejmuje spend, dodaje credit, nalicza XP i statystyki.
  function transact(spec) {
    const State = getStateMod();
    if (!State) return { ok: false, errorCode: 'STATE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };
    if (!spec || typeof spec !== 'object') return { ok: false, errorCode: 'INVALID_SPEC' };

    const spendMap = normalizeCurrencyMap(spec.spend);
    const creditMap = normalizeCurrencyMap(spec.credit);
    const xpGain = sanitizeAmount(spec.xp);
    const statsDelta = spec.statsDelta && typeof spec.statsDelta === 'object' ? spec.statsDelta : null;
    const trackSpendStats = spec.trackStats !== false;

    let missingCurrency = null;
    let xpInfo = null;
    const deltas = {};

    const res = State.mutate((s) => {
      // 1. Walidacja sald przed jakąkolwiek zmianą
      const spendKeys = Object.keys(spendMap);
      for (let i = 0; i < spendKeys.length; i++) {
        const code = spendKeys[i];
        const cur = Math.max(0, Math.floor(Number(s.balances[code]) || 0));
        if (cur < spendMap[code]) {
          missingCurrency = code;
          return false;
        }
      }

      // 2. Odpisanie kosztów
      spendKeys.forEach((code) => {
        s.balances[code] = Math.max(0, Math.floor(Number(s.balances[code]) || 0) - spendMap[code]);
        deltas[code] = (deltas[code] || 0) - spendMap[code];
        if (trackSpendStats) {
          s.stats.totalSpentMc = Math.min(MAX_BALANCE, (s.stats.totalSpentMc || 0) + toMcValue(code, spendMap[code]));
        }
      });

      // 3. Dodanie nagród / przychodów
      Object.keys(creditMap).forEach((code) => {
        const cur = Math.max(0, Math.floor(Number(s.balances[code]) || 0));
        s.balances[code] = Math.min(MAX_BALANCE, cur + creditMap[code]);
        deltas[code] = (deltas[code] || 0) + creditMap[code];
        if (trackSpendStats) {
          s.stats.totalEarnedMc = Math.min(MAX_BALANCE, (s.stats.totalEarnedMc || 0) + toMcValue(code, creditMap[code]));
        }
      });

      // 4. XP i ewentualny awans poziomu
      xpInfo = applyXpToState(s, xpGain);

      // 5. Statystyki dodatkowe
      if (statsDelta) {
        Object.keys(statsDelta).forEach((k) => {
          const d = Math.floor(Number(statsDelta[k]) || 0);
          if (d !== 0 && typeof s.stats[k] === 'number') {
            s.stats[k] = Math.max(0, s.stats[k] + d);
          }
        });
      }

      // 6. Opcjonalny dodatkowy callback w tej samej atomowej transakcji
      if (typeof spec.onMutate === 'function') {
        const extra = spec.onMutate(s);
        if (extra === false) return false;
      }

      return true;
    }, {
      immediate: spec.immediate !== false,
      backup: Boolean(spec.backup),
      reason: spec.reason || 'economy'
    });

    if (!res.ok) {
      if (missingCurrency) {
        return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: missingCurrency };
      }
      return { ok: false, errorCode: res.errorCode || 'TX_FAILED' };
    }

    if (spec.history && typeof spec.history === 'object') {
      State.pushHistory(spec.history);
    }

    if (Object.keys(deltas).length > 0) {
      emitEconomyEvent('balance', { deltas, balances: getAllBalances(), reason: spec.reason || 'economy' });
    }
    if (xpInfo && xpInfo.leveledUp) {
      emitEconomyEvent('levelUp', xpInfo);
    }

    return {
      ok: true,
      deltas,
      balances: getAllBalances(),
      xp: xpInfo
    };
  }

  function spend(currency, amount, options = {}) {
    const amt = sanitizeAmount(amount);
    if (!isValidCurrency(currency) || amt <= 0) {
      return { ok: false, errorCode: 'INVALID_AMOUNT' };
    }
    return transact({
      spend: { [currency]: amt },
      xp: options.xp || 0,
      statsDelta: options.statsDelta,
      history: options.history,
      reason: options.reason || 'spend',
      backup: Boolean(options.backup),
      trackStats: options.trackStats !== false
    });
  }

  function spendMulti(costsMap, options = {}) {
    const clean = normalizeCurrencyMap(costsMap);
    if (!Object.keys(clean).length) return { ok: false, errorCode: 'INVALID_AMOUNT' };
    return transact({
      spend: clean,
      xp: options.xp || 0,
      statsDelta: options.statsDelta,
      history: options.history,
      reason: options.reason || 'spend',
      backup: Boolean(options.backup),
      trackStats: options.trackStats !== false
    });
  }

  function credit(currency, amount, options = {}) {
    const amt = sanitizeAmount(amount);
    if (!isValidCurrency(currency) || amt <= 0) {
      return { ok: false, errorCode: 'INVALID_AMOUNT' };
    }
    return transact({
      credit: { [currency]: amt },
      xp: options.xp || 0,
      statsDelta: options.statsDelta,
      history: options.history,
      reason: options.reason || 'credit',
      backup: Boolean(options.backup),
      trackStats: options.trackStats !== false
    });
  }

  function creditMulti(rewardsMap, options = {}) {
    const clean = normalizeCurrencyMap(rewardsMap);
    if (!Object.keys(clean).length) return { ok: false, errorCode: 'INVALID_AMOUNT' };
    return transact({
      credit: clean,
      xp: options.xp || 0,
      statsDelta: options.statsDelta,
      history: options.history,
      reason: options.reason || 'credit',
      backup: Boolean(options.backup),
      trackStats: options.trackStats !== false
    });
  }

  function addXp(amount, options = {}) {
    const gain = sanitizeAmount(amount);
    if (gain <= 0) return { ok: false, errorCode: 'INVALID_AMOUNT' };
    return transact({
      xp: gain,
      reason: options.reason || 'xp',
      immediate: options.immediate !== false
    });
  }

  // --- BANK I BONUSY CZASOWE (1H / 24H + STREAK / ZASIŁEK AWARYJNY) ---
  function getHourlyStatus(now = Date.now()) {
    const Cat = getCatalog();
    const State = getStateMod();
    const s = getState();
    const cfg = Cat && Cat.ECONOMY_CONFIG && Cat.ECONOMY_CONFIG.hourly;
    if (!s || !cfg) return { ready: false, remainingMs: 0, reward: {}, clockTampered: false };

    const clockTampered = State ? State.isClockTampered() : false;
    const last = s.timers.lastHourlyAt || 0;
    const elapsed = last > 0 ? Math.max(0, now - last) : cfg.cooldownMs;
    const remainingMs = last > 0 ? Math.max(0, cfg.cooldownMs - elapsed) : 0;

    const lvlBonusPct = Math.min(
      cfg.maxLevelBonusPct || 60,
      Math.max(0, ((s.level || 1) - 1) * (cfg.levelBonusPct || 0))
    );
    const baseMc = (cfg.reward && cfg.reward.MC) || 250;
    const finalMc = Math.round(baseMc * (1 + lvlBonusPct / 100));

    const reward = { MC: finalMc };
    const seasonalActive = isSeasonalEventActive();
    if (seasonalActive && cfg.seasonalTokenBonus > 0) {
      reward.ST = cfg.seasonalTokenBonus;
    }

    return {
      ready: !clockTampered && remainingMs === 0,
      remainingMs,
      reward,
      levelBonusPct: lvlBonusPct,
      seasonalActive,
      clockTampered
    };
  }

  function claimHourly() {
    const State = getStateMod();
    if (!State) return { ok: false, errorCode: 'STATE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const now = Date.now();
    const status = getHourlyStatus(now);
    if (status.clockTampered) return { ok: false, errorCode: 'CLOCK_TAMPERED' };
    if (!status.ready) return { ok: false, errorCode: 'COOLDOWN', remainingMs: status.remainingMs };

    const tx = transact({
      credit: status.reward,
      xp: 12,
      reason: 'bonus_hourly',
      backup: true,
      history: { type: 'bonus_hourly', reward: status.reward },
      onMutate: (s) => {
        s.timers.lastHourlyAt = now;
      }
    });

    if (!tx.ok) return tx;
    emitEconomyEvent('rewardClaimed', { kind: 'hourly', reward: status.reward });
    return { ok: true, reward: status.reward, xp: tx.xp };
  }

  function getDailyStatus(now = Date.now()) {
    const Cat = getCatalog();
    const State = getStateMod();
    const s = getState();
    const cfg = Cat && Cat.ECONOMY_CONFIG && Cat.ECONOMY_CONFIG.daily;
    if (!s || !cfg) return { ready: false, remainingMs: 0, reward: {}, currentStreak: 0, nextDay: 1, clockTampered: false };

    const clockTampered = State ? State.isClockTampered() : false;
    const last = s.timers.lastDailyAt || 0;
    const elapsed = last > 0 ? Math.max(0, now - last) : cfg.cooldownMs;
    const remainingMs = last > 0 ? Math.max(0, cfg.cooldownMs - elapsed) : 0;

    const currentStreak = Math.max(0, s.timers.dailyStreak || 0);
    const streakBroken = last > 0 && elapsed > cfg.streakBreakMs;
    const effectiveStreak = streakBroken ? 0 : currentStreak;
    const totalDays = cfg.rewards.length || 7;
    const nextDay = (effectiveStreak % totalDays) + 1;
    const rawTier = cfg.rewards[nextDay - 1] || cfg.rewards[0];

    const reward = {};
    if (rawTier.MC > 0) reward.MC = rawTier.MC;
    if (rawTier.CR > 0) reward.CR = rawTier.CR;
    if (rawTier.NV > 0) reward.NV = rawTier.NV;
    const seasonalActive = isSeasonalEventActive();
    if (seasonalActive && rawTier.ST > 0) {
      reward.ST = rawTier.ST;
    }

    return {
      ready: !clockTampered && remainingMs === 0,
      remainingMs,
      currentStreak: effectiveStreak,
      nextDay,
      streakBroken,
      reward,
      seasonalActive,
      allDays: cfg.rewards,
      clockTampered
    };
  }

  function claimDaily() {
    const State = getStateMod();
    if (!State) return { ok: false, errorCode: 'STATE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const now = Date.now();
    const status = getDailyStatus(now);
    if (status.clockTampered) return { ok: false, errorCode: 'CLOCK_TAMPERED' };
    if (!status.ready) return { ok: false, errorCode: 'COOLDOWN', remainingMs: status.remainingMs };

    const newStreak = status.currentStreak + 1;
    const xpReward = 20 + status.nextDay * 6;

    const tx = transact({
      credit: status.reward,
      xp: xpReward,
      reason: 'bonus_daily',
      backup: true,
      history: { type: 'bonus_daily', day: status.nextDay, streak: newStreak, reward: status.reward },
      onMutate: (s) => {
        s.timers.lastDailyAt = now;
        s.timers.dailyStreak = newStreak;
      }
    });

    if (!tx.ok) return tx;
    emitEconomyEvent('rewardClaimed', { kind: 'daily', day: status.nextDay, streak: newStreak, reward: status.reward });
    return { ok: true, day: status.nextDay, streak: newStreak, reward: status.reward, xp: tx.xp };
  }

  function getBailoutStatus(now = Date.now()) {
    const Cat = getCatalog();
    const State = getStateMod();
    const s = getState();
    const cfg = Cat && Cat.ECONOMY_CONFIG && Cat.ECONOMY_CONFIG.bailout;
    if (!s || !cfg) return { eligible: false, ready: false, remainingMs: 0, reward: {}, clockTampered: false };

    const clockTampered = State ? State.isClockTampered() : false;
    const netWorthMc = getNetWorthMc();
    const hasActiveSession = Boolean(s.activeSession);
    const todayKey = getLocalDayKey(now);
    const usedToday = s.timers.bailoutDayKey === todayKey ? (s.timers.bailoutCountToday || 0) : 0;

    const last = s.timers.lastBailoutAt || 0;
    const remainingMs = last > 0 ? Math.max(0, cfg.cooldownMs - Math.max(0, now - last)) : 0;

    let blockReason = null;
    if (clockTampered) blockReason = 'CLOCK_TAMPERED';
    else if (hasActiveSession) blockReason = 'ACTIVE_SESSION';
    else if (netWorthMc >= cfg.maxNetWorthMc) blockReason = 'NET_WORTH_TOO_HIGH';
    else if (usedToday >= cfg.maxPerDay) blockReason = 'DAILY_LIMIT';
    else if (remainingMs > 0) blockReason = 'COOLDOWN';

    return {
      eligible: netWorthMc < cfg.maxNetWorthMc && !hasActiveSession,
      ready: blockReason === null,
      blockReason,
      remainingMs,
      netWorthMc,
      maxNetWorthMc: cfg.maxNetWorthMc,
      usedToday,
      maxPerDay: cfg.maxPerDay,
      reward: { ...(cfg.reward || { MC: 150 }) },
      clockTampered
    };
  }

  function claimBailout() {
    const State = getStateMod();
    if (!State) return { ok: false, errorCode: 'STATE_UNAVAILABLE' };
    if (State.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const now = Date.now();
    const status = getBailoutStatus(now);
    if (!status.ready) {
      return {
        ok: false,
        errorCode: status.blockReason || 'NOT_ELIGIBLE',
        remainingMs: status.remainingMs,
        netWorthMc: status.netWorthMc,
        maxNetWorthMc: status.maxNetWorthMc
      };
    }

    const todayKey = getLocalDayKey(now);
    const tx = transact({
      credit: status.reward,
      reason: 'bonus_bailout',
      backup: true,
      trackStats: false,
      history: { type: 'bonus_bailout', reward: status.reward },
      onMutate: (s) => {
        s.timers.lastBailoutAt = now;
        if (s.timers.bailoutDayKey !== todayKey) {
          s.timers.bailoutDayKey = todayKey;
          s.timers.bailoutCountToday = 1;
        } else {
          s.timers.bailoutCountToday = (s.timers.bailoutCountToday || 0) + 1;
        }
      }
    });

    if (!tx.ok) return tx;
    emitEconomyEvent('rewardClaimed', { kind: 'bailout', reward: status.reward });
    return { ok: true, reward: status.reward };
  }

  function getRewardsSummary(now = Date.now()) {
    const hourly = getHourlyStatus(now);
    const daily = getDailyStatus(now);
    const bailout = getBailoutStatus(now);
    const seasonal = getActiveSeasonInfo();
    return {
      hourly,
      daily,
      bailout,
      seasonal,
      anyReady: Boolean(hourly.ready || daily.ready || bailout.ready)
    };
  }

  // --- KUŹNIA WALUT (TRANSMUTACJA Z RYZYKIEM + KANTOR 100%) ---
  function getForgeRecipes() {
    const Cat = getCatalog();
    const src = (Cat && Cat.FORGE_RECIPES) || { transmute: [], exchange: [] };
    return {
      transmute: src.transmute.slice(),
      exchange: src.exchange.slice()
    };
  }

  function findTransmuteRecipe(recipeId) {
    const Cat = getCatalog();
    const list = (Cat && Cat.FORGE_RECIPES && Cat.FORGE_RECIPES.transmute) || [];
    return list.find((r) => r.id === recipeId) || null;
  }

  function findExchangeRecipe(recipeId) {
    const Cat = getCatalog();
    const list = (Cat && Cat.FORGE_RECIPES && Cat.FORGE_RECIPES.exchange) || [];
    return list.find((r) => r.id === recipeId) || null;
  }

  function previewTransmute(recipeId, options = {}) {
    const recipe = findTransmuteRecipe(recipeId);
    if (!recipe) return null;

    const mult = Math.max(1, Math.min(MAX_FORGE_MULTIPLIER, Math.floor(Number(options.multiplier) || 1)));
    const useStabilizer = Boolean(options.useStabilizer && recipe.stabilizerCostSh > 0 && recipe.stabilizerBonusPct > 0);

    const fromAmount = recipe.fromAmount * mult;
    const toAmount = recipe.toAmount * mult;
    const stabilizerCostSh = useStabilizer ? recipe.stabilizerCostSh * mult : 0;
    const failShards = Math.max(1, (recipe.failShards || 0) * mult);
    const chancePct = Math.min(
      MAX_TRANSMUTE_CHANCE,
      recipe.baseChancePct + (useStabilizer ? recipe.stabilizerBonusPct : 0)
    );

    const costs = { [recipe.fromCurrency]: fromAmount };
    if (stabilizerCostSh > 0) {
      costs.SH = (costs.SH || 0) + stabilizerCostSh;
    }

    return {
      recipe,
      multiplier: mult,
      useStabilizer,
      fromCurrency: recipe.fromCurrency,
      fromAmount,
      toCurrency: recipe.toCurrency,
      toAmount,
      stabilizerCostSh,
      stabilizerBonusPct: recipe.stabilizerBonusPct || 0,
      chancePct,
      failShards,
      costs,
      affordable: canAfford(costs),
      xp: (recipe.xp || 10) * mult
    };
  }

  function transmute(recipeId, options = {}) {
    const Rng = getRng();
    if (!Rng) return { ok: false, errorCode: 'RNG_UNAVAILABLE' };

    const preview = previewTransmute(recipeId, options);
    if (!preview) return { ok: false, errorCode: 'INVALID_RECIPE' };
    if (!preview.affordable) {
      const missing = Object.keys(preview.costs).find((c) => getBalance(c) < preview.costs[c]) || preview.fromCurrency;
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: missing };
    }

    const rollResult = Rng.rollTargetPercent(preview.chancePct);
    const won = rollResult.won;

    const creditMap = won
      ? { [preview.toCurrency]: preview.toAmount }
      : { SH: preview.failShards };

    const tx = transact({
      spend: preview.costs,
      credit: creditMap,
      xp: won ? preview.xp : Math.max(2, Math.floor(preview.xp * 0.35)),
      statsDelta: won ? { forgeSuccess: 1 } : { forgeFail: 1 },
      reason: won ? 'forge_transmute_win' : 'forge_transmute_fail',
      backup: true,
      history: {
        type: 'forge_transmute',
        recipeId: preview.recipe.id,
        won,
        chancePct: preview.chancePct,
        roll: rollResult.roll,
        spent: preview.costs,
        received: creditMap
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      won,
      chancePct: preview.chancePct,
      roll: rollResult.roll,
      spent: preview.costs,
      received: creditMap,
      toCurrency: preview.toCurrency,
      toAmount: won ? preview.toAmount : 0,
      shardsRecovered: won ? 0 : preview.failShards,
      xp: tx.xp
    };
    emitEconomyEvent('forgeTransmute', payload);
    return payload;
  }

  function previewExchange(recipeId, options = {}) {
    const recipe = findExchangeRecipe(recipeId);
    if (!recipe) return null;

    const mult = Math.max(1, Math.min(MAX_FORGE_MULTIPLIER, Math.floor(Number(options.multiplier) || 1)));
    const fromAmount = recipe.fromAmount * mult;
    const toAmount = recipe.toAmount * mult;
    const costs = { [recipe.fromCurrency]: fromAmount };

    return {
      recipe,
      multiplier: mult,
      fromCurrency: recipe.fromCurrency,
      fromAmount,
      toCurrency: recipe.toCurrency,
      toAmount,
      costs,
      affordable: canAfford(costs),
      xp: (recipe.xp || 8) * mult
    };
  }

  function exchange(recipeId, options = {}) {
    const preview = previewExchange(recipeId, options);
    if (!preview) return { ok: false, errorCode: 'INVALID_RECIPE' };
    if (!preview.affordable) {
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: preview.fromCurrency };
    }

    const received = { [preview.toCurrency]: preview.toAmount };
    const tx = transact({
      spend: preview.costs,
      credit: received,
      xp: preview.xp,
      reason: 'forge_exchange',
      backup: true,
      history: {
        type: 'forge_exchange',
        recipeId: preview.recipe.id,
        spent: preview.costs,
        received
      }
    });

    if (!tx.ok) return tx;

    const payload = {
      ok: true,
      spent: preview.costs,
      received,
      toCurrency: preview.toCurrency,
      toAmount: preview.toAmount,
      xp: tx.xp
    };
    emitEconomyEvent('forgeExchange', payload);
    return payload;
  }

  function subscribe(cb) {
    if (typeof cb === 'function') eventListeners.add(cb);
    return () => eventListeners.delete(cb);
  }

  window.VaultModules.Economy = {
    getBalance,
    getAllBalances,
    toMcValue,
    canAfford,
    getWalletsValueMc,
    getInventoryValueMc,
    getNetWorthMc,
    getXpRequired,
    getLevelProgress,
    transact,
    spend,
    spendMulti,
    credit,
    creditMulti,
    addXp,
    getActiveSeasonInfo,
    isSeasonalEventActive,
    getHourlyStatus,
    claimHourly,
    getDailyStatus,
    claimDaily,
    getBailoutStatus,
    claimBailout,
    getRewardsSummary,
    getForgeRecipes,
    previewTransmute,
    transmute,
    previewExchange,
    exchange,
    subscribe
  };
})();
