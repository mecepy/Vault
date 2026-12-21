/* ==========================================================================
   MECEPY VAULT v2 — Silnik Ekonomii, Bonusów (>7 dni), Kuźni i Ratunku
   Eksport globalny: window.VaultEconomy
   Zależności: window.VaultCatalog, window.VaultState, window.VaultRng
   ========================================================================== */
(function () {
  'use strict';

  const HOURLY_COOLDOWN_MS = 60 * 60 * 1000;      // 60 min
  const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;  // 24h
  const DAILY_STREAK_GRACE_MS = 48 * 60 * 60 * 1000; // 48h zanim seria wygaśnie
  const BAILOUT_COOLDOWN_MS = 15 * 60 * 1000;     // 15 min
  const BAILOUT_THRESHOLD_MC = 35;
  const BAILOUT_AMOUNT_MC = 45;

  // Parametry gry ratunkowej Aim-Clicker (tylko przy niemal pustym koncie)
  const RESCUE_MAX_NETWORTH_MC = 60;
  const RESCUE_WINDOW_MS = 10 * 60 * 1000;        // 10 min
  const RESCUE_WINDOW_CAP_MC = 150;
  const RESCUE_MIN_HIT_INTERVAL_MS = 170;

  // Minimalne progi wydawalności walut pomocniczych (poniżej nich resztki nie blokują ratunku)
  const MIN_SPENDABLE_SH = 50; // Zdrapka Odłamków
  const MIN_SPENDABLE_ST = 2;  // Zdrapka Sezonowa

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

  // --- MONOTONICZNY CZAS I DETEKCJA COFNIĘCIA ZEGARA ---
  function getTimeCheck() {
    const s = getState();
    const g = window.VaultState ? window.VaultState.getGuardInfo() : null;
    const rawNow = Date.now();
    const maxTs = Math.max(
      s ? (s.maxSeenTs || 0) : 0,
      g ? (g.maxSeenTs || 0) : 0
    );
    const clockTamper = rawNow < maxTs - 90000;
    const safeNow = Math.max(rawNow, maxTs);
    return { now: rawNow, safeNow, maxTs, clockTamper };
  }

  // --- SEZONY I MOTYWY EKOSYSTEMU MECEPY ---
  function getSeasonalEventInfo() {
    const rootTheme = (document.documentElement.dataset && (document.documentElement.dataset.theme || document.documentElement.dataset.season)) || '';
    if (window.MecepyThemes && typeof window.MecepyThemes.getActiveSeason === 'function') {
      const info = window.MecepyThemes.getActiveSeason();
      if (info && info.active) {
        return { active: true, id: info.id || 'season', name: info.name || 'Event Sezonowy' };
      }
    }
    const cleanTheme = String(rootTheme).toLowerCase();
    const seasonalKeywords = ['christmas', 'winter', 'halloween', 'easter', 'summer', 'valentine', 'newyear', 'swieta', 'zima', 'lato'];
    if (seasonalKeywords.some((kw) => cleanTheme.includes(kw))) {
      return { active: true, id: cleanTheme, name: cleanTheme.toUpperCase() };
    }

    const d = new Date();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    if ((m === 12 && day >= 10) || (m === 1 && day <= 10)) {
      return { active: true, id: 'winter_vault', name: { pl: 'Zimowy Skarbiec', en: 'Winter Vault', es: 'Bóveda Invernal' } };
    }
    if (m === 10 && day >= 20) {
      return { active: true, id: 'halloween_vault', name: { pl: 'Noc Skarbca', en: 'Spooky Vault', es: 'Noche de Bóveda' } };
    }
    if ((m === 3 && day >= 25) || (m === 4 && day <= 15)) {
      return { active: true, id: 'spring_vault', name: { pl: 'Wiosenny Rozkwit', en: 'Spring Bloom', es: 'Primavera' } };
    }
    if (m === 7 || m === 8) {
      return { active: true, id: 'summer_vault', name: { pl: 'Letnia Gorączka Złota', en: 'Summer Gold Rush', es: 'Fiebre del Oro' } };
    }

    return { active: false, id: null, name: '' };
  }

  function isSeasonalEventActive() {
    return getSeasonalEventInfo().active;
  }

  // --- SALDA I PRZELICZNIKI ---
  function getBalance(currency) {
    const s = getState();
    if (!s || !s.wallets) return 0;
    const val = Number(s.wallets[currency]);
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  }

  function getAllBalances() {
    const Cat = getCatalog();
    const out = {};
    const keys = Cat ? Object.keys(Cat.CURRENCIES) : ['MC', 'SH', 'CR', 'NV', 'ST'];
    keys.forEach((c) => { out[c] = getBalance(c); });
    return out;
  }

  function canAfford(currencyOrMap, amount) {
    if (typeof currencyOrMap === 'string') {
      const need = Math.floor(Number(amount) || 0);
      if (need < 0) return false;
      return getBalance(currencyOrMap) >= need;
    }
    if (currencyOrMap && typeof currencyOrMap === 'object') {
      const keys = Object.keys(currencyOrMap);
      for (let i = 0; i < keys.length; i++) {
        const cur = keys[i];
        const need = Math.floor(Number(currencyOrMap[cur]) || 0);
        if (need < 0) return false;
        if (getBalance(cur) < need) return false;
      }
      return true;
    }
    return false;
  }

  function toMcValue(currency, amount) {
    const Cat = getCatalog();
    const cDef = Cat && Cat.CURRENCIES[currency];
    const rate = cDef ? cDef.mcRate : 1;
    const clean = Number(amount);
    if (!Number.isFinite(clean) || clean <= 0) return 0;
    return Math.round(clean * rate);
  }

  function xpRequiredForLevel(lvl) {
    const n = Math.max(1, Math.floor(Number(lvl) || 1));
    return Math.round(120 * Math.pow(n, 1.38));
  }

  function getInventoryMc(s) {
    if (!s) return 0;
    if (window.VaultInventory && typeof window.VaultInventory.getInventoryTotalMc === 'function') {
      return window.VaultInventory.getInventoryTotalMc(s);
    }
    if (Array.isArray(s.inventory) && getCatalog()) {
      const Cat = getCatalog();
      let sum = 0;
      s.inventory.forEach((it) => {
        const def = Cat.getItem(it.itemId);
        if (def) sum += def.baseMc || toMcValue(def.sellCurrency || 'MC', def.baseValue || 0);
      });
      return sum;
    }
    return 0;
  }

  // Pełna wartość konta (do Profilu i statystyk)
  function getNetWorthMc(targetState) {
    const s = targetState || getState();
    if (!s) return 0;
    let total = 0;
    const wallets = s.wallets || {};
    Object.keys(wallets).forEach((cur) => {
      total += toMcValue(cur, wallets[cur]);
    });
    total += getInventoryMc(s);
    return Math.round(total);
  }

  // Płynny majątek (do Zasiłku i Aim-Clickera — ignoruje niewydawalne resztki SH < 50 i ST < 2)
  function getLiquidWorthMc(targetState) {
    const s = targetState || getState();
    if (!s) return 0;
    const w = s.wallets || {};
    let total = 0;

    total += toMcValue('MC', w.MC || 0);
    total += toMcValue('CR', w.CR || 0);
    total += toMcValue('NV', w.NV || 0);

    const sh = Math.floor(Number(w.SH) || 0);
    if (sh >= MIN_SPENDABLE_SH) {
      total += toMcValue('SH', sh);
    }

    const st = Math.floor(Number(w.ST) || 0);
    if (st >= MIN_SPENDABLE_ST) {
      total += toMcValue('ST', st);
    }

    total += getInventoryMc(s);
    return Math.round(total);
  }

  // --- ATOMOWA TRANSAKCJA EKONOMICZNA ---
  function transact(opts = {}) {
    if (!window.VaultState) return { ok: false, errorCode: 'UNKNOWN' };
    if (window.VaultState.isTabLocked()) return { ok: false, errorCode: 'TAB_LOCKED' };

    const Cat = getCatalog();
    const spend = opts.spend && typeof opts.spend === 'object' ? opts.spend : {};
    const credit = opts.credit && typeof opts.credit === 'object' ? opts.credit : {};
    const xpGain = Math.max(0, Math.floor(Number(opts.xp) || 0));
    const statsDelta = opts.statsDelta && typeof opts.statsDelta === 'object' ? opts.statsDelta : null;

    const spendKeys = Object.keys(spend);
    for (let i = 0; i < spendKeys.length; i++) {
      const cur = spendKeys[i];
      if (!Cat || !Cat.CURRENCIES[cur]) return { ok: false, errorCode: 'UNKNOWN' };
      const amt = Math.floor(Number(spend[cur]) || 0);
      if (amt < 0 || !Number.isFinite(amt)) return { ok: false, errorCode: 'UNKNOWN' };
      if (amt > 0 && getBalance(cur) < amt) {
        return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: cur };
      }
    }

    const creditKeys = Object.keys(credit);
    for (let i = 0; i < creditKeys.length; i++) {
      const cur = creditKeys[i];
      if (!Cat || !Cat.CURRENCIES[cur]) return { ok: false, errorCode: 'UNKNOWN' };
      const amt = Math.floor(Number(credit[cur]) || 0);
      if (amt < 0 || !Number.isFinite(amt)) return { ok: false, errorCode: 'UNKNOWN' };
    }

    let leveledUp = false;
    let newLevel = 1;
    let levelRewardMc = 0;

    const mut = window.VaultState.mutate((s) => {
      let spentMc = 0;
      let earnedMc = 0;

      spendKeys.forEach((cur) => {
        const amt = Math.floor(Number(spend[cur]) || 0);
        if (amt > 0) {
          s.wallets[cur] = Math.max(0, (s.wallets[cur] || 0) - amt);
          spentMc += toMcValue(cur, amt);
        }
      });

      creditKeys.forEach((cur) => {
        const amt = Math.floor(Number(credit[cur]) || 0);
        if (amt > 0) {
          s.wallets[cur] = Math.min(1e12, (s.wallets[cur] || 0) + amt);
          earnedMc += toMcValue(cur, amt);
        }
      });

      if (spentMc > 0) s.stats.totalSpentMc = (s.stats.totalSpentMc || 0) + spentMc;
      if (earnedMc > 0) s.stats.totalEarnedMc = (s.stats.totalEarnedMc || 0) + earnedMc;

      if (statsDelta) {
        Object.keys(statsDelta).forEach((k) => {
          const delta = Number(statsDelta[k]);
          if (Number.isFinite(delta) && typeof s.stats[k] === 'number') {
            s.stats[k] = Math.max(0, s.stats[k] + Math.floor(delta));
          }
        });
      }

      if (xpGain > 0) {
        s.xp = (s.xp || 0) + xpGain;
        let req = xpRequiredForLevel(s.level);
        while (s.xp >= req && s.level < 999) {
          s.xp -= req;
          s.level += 1;
          leveledUp = true;
          const bonusMc = 40 + s.level * 15;
          s.wallets.MC = Math.min(1e12, (s.wallets.MC || 0) + bonusMc);
          levelRewardMc += bonusMc;
          req = xpRequiredForLevel(s.level);
        }
      }
      newLevel = s.level;

      if (typeof opts.onMutate === 'function') {
        const customRes = opts.onMutate(s);
        if (customRes === false) return false;
      }

      if (opts.history && typeof opts.history === 'object') {
        s.history.unshift(Object.assign({ ts: Date.now() }, opts.history));
      }

      return true;
    }, {
      immediate: opts.immediate !== false,
      backup: Boolean(opts.backup),
      reason: opts.reason || 'economy_tx'
    });

    if (!mut.ok) return mut;

    emit('economy:balance', {
      wallets: getAllBalances(),
      spend,
      credit,
      reason: opts.reason || 'economy_tx'
    });

    if (leveledUp) {
      emit('economy:levelup', { level: newLevel, rewardMc: levelRewardMc });
    }

    return {
      ok: true,
      leveledUp,
      level: newLevel,
      levelRewardMc,
      wallets: getAllBalances()
    };
  }

  // --- SYSTEM BONUSÓW (1H / 24H BEZ LIMITU 7 DNI / ZASIŁEK AWARYJNY) ---
  function getBonusStatus() {
    const s = getState();
    const Cat = getCatalog();
    const tc = getTimeCheck();
    const season = getSeasonalEventInfo();

    if (!s || !Cat) {
      return { clockTamper: tc.clockTamper, seasonal: season, anyReady: false };
    }

    const lvl = s.level || 1;
    const now = tc.now;

    // 1. Bonus godzinowy
    const lastH = s.timers.lastHourlyAt || 0;
    const hourlyElapsed = lastH === 0 ? HOURLY_COOLDOWN_MS : Math.max(0, now - lastH);
    const hourlyRem = tc.clockTamper ? HOURLY_COOLDOWN_MS : Math.max(0, HOURLY_COOLDOWN_MS - hourlyElapsed);
    const hourlyRewards = { MC: 65 + (lvl - 1) * 14 };
    if (lvl >= 3) hourlyRewards.SH = 4 + Math.floor(lvl / 2);
    if (season.active) hourlyRewards.ST = 1;
    const hourlyReady = !tc.clockTamper && hourlyRem === 0;

    // 2. Bonus dzienny (bez limitu 7 dni — cykle tygodniowe + kamienie milowe 14/21/30+)
    const lastD = s.timers.lastDailyAt || 0;
    const dailyElapsed = lastD === 0 ? DAILY_COOLDOWN_MS : Math.max(0, now - lastD);
    const dailyRem = tc.clockTamper ? DAILY_COOLDOWN_MS : Math.max(0, DAILY_COOLDOWN_MS - dailyElapsed);
    const streakExpired = lastD > 0 && (now - lastD) > DAILY_STREAK_GRACE_MS;
    const effectiveStreak = streakExpired ? 0 : (s.timers.dailyStreak || 0);
    const nextDay = effectiveStreak + 1;

    const dailyInfo = Cat.getDailyRewardForDay(nextDay);
    const dailyRewards = Object.assign({}, dailyInfo.rewards);
    if (season.active) dailyRewards.ST = (dailyRewards.ST || 0) + 2;
    const dailyReady = !tc.clockTamper && dailyRem === 0;

    const cycleStartDay = (dailyInfo.cycle - 1) * 7 + 1;
    const weekPreview = [];
    for (let i = 0; i < 7; i++) {
      const dNum = cycleStartDay + i;
      const dInfo = Cat.getDailyRewardForDay(dNum);
      weekPreview.push({
        day: dNum,
        claimed: dNum <= effectiveStreak,
        current: dNum === nextDay,
        isMilestone: dInfo.isMilestone,
        rewards: dInfo.rewards
      });
    }

    // 3. Zasiłek awaryjny (płynny majątek < 35 MC — bez blokady przez resztki SH/ST)
    const liquidWorth = getLiquidWorthMc(s);
    const lastB = s.timers.lastBailoutAt || 0;
    const bailElapsed = lastB === 0 ? BAILOUT_COOLDOWN_MS : Math.max(0, now - lastB);
    const bailRem = tc.clockTamper ? BAILOUT_COOLDOWN_MS : Math.max(0, BAILOUT_COOLDOWN_MS - bailElapsed);
    const bailEligible = liquidWorth < BAILOUT_THRESHOLD_MC;
    const bailReady = !tc.clockTamper && bailEligible && bailRem === 0;

    return {
      clockTamper: tc.clockTamper,
      seasonal: season,
      anyReady: hourlyReady || dailyReady || bailReady,
      hourly: {
        ready: hourlyReady,
        remainingMs: hourlyRem,
        rewards: hourlyRewards
      },
      daily: {
        ready: dailyReady,
        remainingMs: dailyRem,
        currentStreak: effectiveStreak,
        nextDay,
        cycle: dailyInfo.cycle,
        dayInWeek: dailyInfo.dayInWeek,
        cycleMult: dailyInfo.cycleMult,
        isMilestone: dailyInfo.isMilestone,
        rewards: dailyRewards,
        nextMilestone: Cat.getNextMilestone(effectiveStreak),
        weekPreview
      },
      bailout: {
        ready: bailReady,
        eligible: bailEligible,
        remainingMs: bailRem,
        thresholdMc: BAILOUT_THRESHOLD_MC,
        rewards: { MC: BAILOUT_AMOUNT_MC }
      }
    };
  }

  function claimHourly() {
    const status = getBonusStatus();
    if (status.clockTamper) return { ok: false, errorCode: 'CLOCK_TAMPER' };
    if (!status.hourly.ready) {
      return {
        ok: false,
        errorCode: 'COOLDOWN',
        time: window.VaultI18n ? window.VaultI18n.formatDuration(status.hourly.remainingMs) : ''
      };
    }

    const now = Date.now();
    const rewards = status.hourly.rewards;
    const tx = transact({
      credit: rewards,
      xp: 12,
      reason: 'bonus_hourly',
      immediate: true,
      backup: true,
      history: { type: 'bonus_hourly', rewards },
      onMutate: (st) => {
        st.timers.lastHourlyAt = Math.max(st.timers.lastHourlyAt || 0, now);
        return true;
      }
    });

    if (!tx.ok) return tx;
    return { ok: true, rewards, status: getBonusStatus() };
  }

  function claimDaily() {
    const status = getBonusStatus();
    if (status.clockTamper) return { ok: false, errorCode: 'CLOCK_TAMPER' };
    if (!status.daily.ready) {
      return {
        ok: false,
        errorCode: 'COOLDOWN',
        time: window.VaultI18n ? window.VaultI18n.formatDuration(status.daily.remainingMs) : ''
      };
    }

    const now = Date.now();
    const rewards = status.daily.rewards;
    const nextDay = status.daily.nextDay;

    const tx = transact({
      credit: rewards,
      xp: 35 + Math.min(120, nextDay * 4),
      reason: 'bonus_daily',
      immediate: true,
      backup: true,
      history: { type: 'bonus_daily', day: nextDay, rewards },
      onMutate: (st) => {
        st.timers.lastDailyAt = Math.max(st.timers.lastDailyAt || 0, now);
        st.timers.dailyStreak = nextDay;
        return true;
      }
    });

    if (!tx.ok) return tx;
    return { ok: true, day: nextDay, rewards, isMilestone: status.daily.isMilestone, status: getBonusStatus() };
  }

  function claimBailout() {
    const status = getBonusStatus();
    if (status.clockTamper) return { ok: false, errorCode: 'CLOCK_TAMPER' };
    if (!status.bailout.eligible) return { ok: false, errorCode: 'UNKNOWN' };
    if (!status.bailout.ready) {
      return {
        ok: false,
        errorCode: 'COOLDOWN',
        time: window.VaultI18n ? window.VaultI18n.formatDuration(status.bailout.remainingMs) : ''
      };
    }

    const now = Date.now();
    const rewards = status.bailout.rewards;
    const tx = transact({
      credit: rewards,
      xp: 4,
      reason: 'bonus_bailout',
      immediate: true,
      backup: true,
      history: { type: 'bonus_bailout', rewards },
      onMutate: (st) => {
        st.timers.lastBailoutAt = Math.max(st.timers.lastBailoutAt || 0, now);
        return true;
      }
    });

    if (!tx.ok) return tx;
    return { ok: true, rewards, status: getBonusStatus() };
  }

  // --- KUŹNIA WALUT (KANTOR 100% + TRANSMUTACJA Z RYZYKIEM) ---
  function executeForge(recipeId, multiplier = 1) {
    const Cat = getCatalog();
    const Rng = window.VaultRng;
    const s = getState();
    if (!Cat || !Rng || !s) return { ok: false, errorCode: 'UNKNOWN' };

    const recipe = Cat.getForgeRecipe(recipeId);
    if (!recipe) return { ok: false, errorCode: 'UNKNOWN' };

    if ((s.level || 1) < (recipe.minLevel || 1)) {
      return { ok: false, errorCode: 'LEVEL_REQUIRED', lvl: recipe.minLevel };
    }

    const mult = [1, 5, 10].includes(Number(multiplier)) ? Number(multiplier) : 1;
    const totalCost = {};
    Object.keys(recipe.cost).forEach((cur) => {
      totalCost[cur] = recipe.cost[cur] * mult;
    });

    if (!canAfford(totalCost)) {
      const missingCur = Object.keys(totalCost).find((cur) => getBalance(cur) < totalCost[cur]) || 'MC';
      return { ok: false, errorCode: 'INSUFFICIENT_FUNDS', currency: missingCur };
    }

    let wins = 0;
    let totalFailShards = 0;
    const received = {};

    for (let i = 0; i < mult; i++) {
      const okRoll = recipe.mode === 'exchange' || recipe.chancePct >= 100
        ? true
        : Rng.chance(recipe.chancePct);

      if (okRoll) {
        wins++;
        Object.keys(recipe.reward).forEach((cur) => {
          received[cur] = (received[cur] || 0) + recipe.reward[cur];
        });
      } else if (recipe.failShards > 0) {
        totalFailShards += recipe.failShards;
      }
    }

    if (totalFailShards > 0) {
      received.SH = (received.SH || 0) + totalFailShards;
    }

    const tx = transact({
      spend: totalCost,
      credit: received,
      xp: wins * 6 + (mult - wins) * 2,
      reason: `forge_${recipe.mode}`,
      immediate: true,
      backup: mult >= 5,
      history: { type: 'forge', recipeId: recipe.id, tries: mult, wins, received }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      recipe,
      tries: mult,
      wins,
      received,
      failShards: totalFailShards
    };
  }

  // --- GRA RATUNKOWA AIM-CLICKER (OPARTA O PŁYNNY MAJĄTEK — ZERO SOFTLOCKA) ---
  function getRescueStatus() {
    const s = getState();
    const tc = getTimeCheck();
    if (!s) {
      return { eligible: false, remainingCapMc: 0, capMc: RESCUE_WINDOW_CAP_MC, maxNetWorthMc: RESCUE_MAX_NETWORTH_MC, resetInMs: 0, clockTamper: tc.clockTamper };
    }

    const liquidWorth = getLiquidWorthMc(s);
    const eligible = !tc.clockTamper && liquidWorth < RESCUE_MAX_NETWORTH_MC;
    const winStart = s.timers.rescueWindowStart || 0;
    const elapsed = winStart > 0 ? Math.max(0, tc.now - winStart) : RESCUE_WINDOW_MS;
    const windowActive = winStart > 0 && elapsed < RESCUE_WINDOW_MS;
    const earnedInWindow = windowActive ? (s.timers.rescueEarnedWindow || 0) : 0;
    const remainingCapMc = Math.max(0, RESCUE_WINDOW_CAP_MC - earnedInWindow);
    const resetInMs = windowActive ? Math.max(0, RESCUE_WINDOW_MS - elapsed) : 0;

    return {
      eligible,
      netWorth: liquidWorth,
      totalNetWorth: getNetWorthMc(s),
      maxNetWorthMc: RESCUE_MAX_NETWORTH_MC,
      capMc: RESCUE_WINDOW_CAP_MC,
      earnedInWindow,
      remainingCapMc,
      resetInMs,
      clockTamper: tc.clockTamper
    };
  }

  function claimRescueHit(targetType = 'standard') {
    const tc = getTimeCheck();
    if (tc.clockTamper) return { ok: false, errorCode: 'CLOCK_TAMPER' };

    const st = getState();
    if (!st) return { ok: false, errorCode: 'UNKNOWN' };

    const status = getRescueStatus();
    if (!status.eligible) {
      return { ok: false, errorCode: 'RESCUE_NOT_ELIGIBLE', max: RESCUE_MAX_NETWORTH_MC };
    }

    const now = Date.now();
    if (st.timers.lastRescueAt && (now - st.timers.lastRescueAt) < RESCUE_MIN_HIT_INTERVAL_MS) {
      return { ok: false, errorCode: 'BUSY' };
    }

    if (status.remainingCapMc <= 0) {
      return { ok: false, errorCode: 'RESCUE_LIMIT', resetInMs: status.resetInMs };
    }

    let credit = {};
    let mcEquivalent = 0;

    if (targetType === 'micro') {
      const roll = window.VaultRng ? window.VaultRng.rollPercent() : 50;
      if (roll < 6) {
        credit = { NV: 1 };
        mcEquivalent = 40;
      } else if (roll < 42) {
        credit = { CR: 1 };
        mcEquivalent = 20;
      } else {
        credit = { SH: 8, MC: 10 };
        mcEquivalent = 15;
      }
    } else if (targetType === 'small') {
      const gain = Math.min(status.remainingCapMc, 4);
      credit = { MC: gain };
      mcEquivalent = gain;
    } else {
      const gain = Math.min(status.remainingCapMc, 1);
      credit = { MC: gain };
      mcEquivalent = gain;
    }

    const tx = transact({
      credit,
      xp: targetType === 'micro' ? 8 : (targetType === 'small' ? 2 : 1),
      reason: 'rescue_aim_hit',
      immediate: true,
      backup: targetType === 'micro',
      onMutate: (s) => {
        const winStart = s.timers.rescueWindowStart || 0;
        if (!winStart || (now - winStart) >= RESCUE_WINDOW_MS) {
          s.timers.rescueWindowStart = now;
          s.timers.rescueEarnedWindow = mcEquivalent;
        } else {
          s.timers.rescueEarnedWindow = (s.timers.rescueEarnedWindow || 0) + mcEquivalent;
        }
        s.timers.lastRescueAt = now;
        return true;
      }
    });

    if (!tx.ok) return tx;
    return {
      ok: true,
      credit,
      targetType,
      status: getRescueStatus()
    };
  }

  window.VaultEconomy = Object.freeze({
    on,
    getBalance,
    getAllBalances,
    canAfford,
    toMcValue,
    xpRequiredForLevel,
    getNetWorthMc,
    getLiquidWorthMc,
    transact,
    getTimeCheck,
    getSeasonalEventInfo,
    isSeasonalEventActive,
    getBonusStatus,
    claimHourly,
    claimDaily,
    claimBailout,
    executeForge,
    getRescueStatus,
    claimRescueHit
  });
})();
