/* ==========================================================================
   MECEPY VAULT — Etap 5 (2/4): Moduł Crash (Rakieta <canvas> + Auto-Cashout)
   Rejestracja: window.MecepyVault.registerGame({ id: 'crash', category: 'games' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const CRASH_DICT = {
    pl: {
      'crash.currency': 'Waluta stawki',
      'crash.bet': 'Stawka',
      'crash.autoCashout': 'Auto-Wypłata (0 = wył.)',
      'crash.btnStart': 'Start rakiety',
      'crash.btnStartHold': 'Przytrzymaj, aby wystartować',
      'crash.btnCashout': 'Wypłać {amount}',
      'crash.statusReady': 'Gotowa do startu',
      'crash.statusFlying': 'W locie — wypłać przed wybuchem!',
      'crash.statusCashed': 'Wypłacono przy {mult}× (+{payout})',
      'crash.statusCrashed': 'Eksplozja przy {mult}×!',
      'crash.resumed': 'Wznowiono aktywny lot',
      'crash.resumedWin': 'Podczas nieobecności zadziałała Auto-Wypłata ({mult}×): +{payout}!',
      'crash.resumedCrash': 'Rakieta eksplodowała podczas nieobecności przy {mult}×.',
      'crash.recent': 'Historia lotów',
      'crash.noRecent': 'Brak rozegranych lotów w tej sesji.',
      'crash.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'crash.spaceHint': 'Spacja: start / wypłata',
      'crash.instantCrash': 'Natychmiastowa eksplozja (1.00×)!'
    },
    en: {
      'crash.currency': 'Bet currency',
      'crash.bet': 'Stake',
      'crash.autoCashout': 'Auto Cashout (0 = off)',
      'crash.btnStart': 'Launch rocket',
      'crash.btnStartHold': 'Hold to launch',
      'crash.btnCashout': 'Cash out {amount}',
      'crash.statusReady': 'Ready for launch',
      'crash.statusFlying': 'Flying — cash out before crash!',
      'crash.statusCashed': 'Cashed out at {mult}× (+{payout})',
      'crash.statusCrashed': 'Crashed at {mult}×!',
      'crash.resumed': 'Active flight resumed',
      'crash.resumedWin': 'Auto Cashout triggered while away ({mult}×): +{payout}!',
      'crash.resumedCrash': 'Rocket crashed while away at {mult}×.',
      'crash.recent': 'Recent flights',
      'crash.noRecent': 'No flights played in this session yet.',
      'crash.minBetErr': 'Minimum bet for {cur} is {min}.',
      'crash.spaceHint': 'Space: launch / cash out',
      'crash.instantCrash': 'Instant crash (1.00×)!'
    },
    es: {
      'crash.currency': 'Moneda de apuesta',
      'crash.bet': 'Apuesta',
      'crash.autoCashout': 'Retiro automático (0 = no)',
      'crash.btnStart': 'Lanzar cohete',
      'crash.btnStartHold': 'Mantén para lanzar',
      'crash.btnCashout': 'Retirar {amount}',
      'crash.statusReady': 'Listo para despegar',
      'crash.statusFlying': 'En vuelo — ¡retira antes de explotar!',
      'crash.statusCashed': 'Retirado en {mult}× (+{payout})',
      'crash.statusCrashed': '¡Explosión en {mult}×!',
      'crash.resumed': 'Vuelo activo reanudado',
      'crash.resumedWin': 'Retiro automático ejecutado ({mult}×): +{payout}!',
      'crash.resumedCrash': 'El cohete explotó durante tu ausencia en {mult}×.',
      'crash.recent': 'Historial de vuelos',
      'crash.noRecent': 'Sin vuelos jugados en esta sesión.',
      'crash.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'crash.spaceHint': 'Espacio: lanzar / retirar',
      'crash.instantCrash': '¡Explosión instantánea (1.00×)!'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModCrashStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModCrashStyles';
    style.textContent = `
      .vcr-sidebar {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vcr-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vcr-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }
      .vcr-canvas-box {
        position: relative;
        width: 100%;
        height: 310px;
        border-radius: var(--v-radius-md);
        background: radial-gradient(circle at 50% 100%, rgba(56, 189, 248, 0.08), rgba(6, 8, 13, 0.96) 72%);
        border: 1px solid var(--v-border-strong);
        overflow: hidden;
        contain: layout paint;
      }
      .vcr-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .vcr-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        pointer-events: none;
        padding: 16px;
        text-align: center;
      }
      .vcr-mult {
        font-size: clamp(2.4rem, 6vw, 3.8rem);
        font-weight: 800;
        letter-spacing: -0.03em;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        color: var(--v-text);
        text-shadow: 0 6px 28px rgba(0, 0, 0, 0.85);
        transition: color 0.15s ease;
      }
      .vcr-mult.is-flying { color: #38bdf8; }
      .vcr-mult.is-high { color: #fbbf24; }
      .vcr-mult.is-cashed { color: #34d399; }
      .vcr-mult.is-crashed { color: #f87171; }

      .vcr-status {
        font-size: 0.84rem;
        font-weight: 600;
        color: var(--v-text-secondary);
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(7, 9, 14, 0.72);
        border: 1px solid var(--v-border);
      }
      .vcr-status.is-win {
        color: var(--v-ok);
        border-color: rgba(52, 211, 153, 0.42);
      }
      .vcr-status.is-lose {
        color: var(--v-danger);
        border-color: rgba(248, 113, 113, 0.42);
      }

      .vcr-recent-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .vcr-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vcr-pill.is-low { color: #f87171; background: rgba(248, 113, 113, 0.1); border-color: rgba(248, 113, 113, 0.34); }
      .vcr-pill.is-mid { color: #38bdf8; background: rgba(56, 189, 248, 0.1); border-color: rgba(56, 189, 248, 0.34); }
      .vcr-pill.is-high { color: #34d399; background: rgba(52, 211, 153, 0.12); border-color: rgba(52, 211, 153, 0.38); }
      .vcr-pill.is-mega { color: #fbbf24; background: rgba(251, 191, 36, 0.14); border-color: rgba(251, 191, 36, 0.45); }

      @media (max-width: 600px) {
        .vcr-canvas-box {
          height: 248px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createCrashModule() {
    let V = null;
    let rootEl = null;

    const HOUSE_EDGE = 0.06; // stałe 94% RTP
    const MAX_MULT = 500;
    const GROWTH_RATE = 0.075; // mult(t) = exp(0.075 * t)
    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CURRENCY = { MC: 10, CR: 1, NV: 1 };
    const AUTO_PRESETS = [0, 1.5, 2, 5, 10];

    // Konfiguracja
    let currency = 'MC';
    let betAmount = 50;
    let autoCashout = 0; // 0 = wyłączony

    // Stan lotu
    let phase = 'idle'; // 'idle' | 'flying' | 'cashed' | 'crashed'
    let activeSession = null;
    let currentMult = 1.00;
    let currentElapsedSec = 0;
    let lastOutcome = null; // { won, mult, crashPoint, payout, bet, currency, msgKey }
    let recentFlights = [];

    let canvasEl = null;
    let ctx = null;
    let rafId = null;
    let unsubs = [];
    let keydownHandler = null;
    let resizeHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CURRENCY[cur] || 1;
    }

    function multFromSeconds(sec) {
      const t = Math.max(0, Number(sec) || 0);
      return Math.min(MAX_MULT, Math.pow(Math.E, GROWTH_RATE * t));
    }

    function secondsFromMult(mult) {
      const m = Math.max(1, Number(mult) || 1);
      return Math.log(m) / GROWTH_RATE;
    }

    function floorMult(m) {
      return Math.max(1.00, Math.floor(m * 100) / 100);
    }

    function shouldRequireHoldStart() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      if (betMc >= 1000) return true;
      if (bal > 0 && betAmount >= bal * 0.4) return true;
      return false;
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // --- RYSOWANIE WYKRESU NA <canvas> ---
    function resizeCanvas() {
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(rect.width * dpr);
      const th = Math.round(rect.height * dpr);
      if (canvasEl.width !== tw || canvasEl.height !== th) {
        canvasEl.width = tw;
        canvasEl.height = th;
      }
    }

    function drawGraph(elapsedSec, multVal, statePhase) {
      if (!canvasEl) return;
      if (!ctx) ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      resizeCanvas();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvasEl.width / dpr;
      const h = canvasEl.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const padL = 44;
      const padR = 18;
      const padT = 18;
      const padB = 26;
      const plotW = Math.max(20, w - padL - padR);
      const plotH = Math.max(20, h - padT - padB);

      const maxT = Math.max(8, elapsedSec * 1.18);
      const maxM = Math.max(2.2, multVal * 1.24);

      const toX = (t) => padL + (t / maxT) * plotW;
      const toY = (m) => padT + plotH - ((m - 1) / (maxM - 1)) * plotH;

      // Siatka pozioma (mnożniki)
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillStyle = 'rgba(161, 167, 182, 0.65)';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const ySteps = 4;
      for (let i = 0; i <= ySteps; i++) {
        const m = 1 + ((maxM - 1) * i) / ySteps;
        const y = toY(m);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillText(`${m.toFixed(1)}×`, padL - 7, y);
      }

      // Linia Auto-Cashout (jeśli ustawiona i widoczna na skali)
      const targetAuto = activeSession ? activeSession.autoCashout : autoCashout;
      if (targetAuto >= 1.01 && targetAuto <= maxM) {
        const ay = toY(targetAuto);
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padL, ay);
        ctx.lineTo(w - padR, ay);
        ctx.stroke();
        ctx.restore();
      }

      if (elapsedSec <= 0.01 && statePhase === 'idle') {
        ctx.restore();
        return;
      }

      // Kolor krzywej zależny od fazy i mnożnika
      let lineColor = '#38bdf8';
      if (statePhase === 'crashed') lineColor = '#f87171';
      else if (statePhase === 'cashed') lineColor = '#34d399';
      else if (multVal >= 5) lineColor = '#fbbf24';

      const steps = 64;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = (elapsedSec * i) / steps;
        const m = Math.min(multVal, multFromSeconds(t));
        pts.push({ x: toX(t), y: toY(m) });
      }

      // Wypełnienie pod krzywą
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      areaGrad.addColorStop(0, statePhase === 'crashed'
        ? 'rgba(248, 113, 113, 0.24)'
        : (statePhase === 'cashed' ? 'rgba(52, 211, 153, 0.24)' : 'rgba(56, 189, 248, 0.22)'));
      areaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.moveTo(pts[0].x, padT + plotH);
      for (let i = 0; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // Główna krzywa
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (V.Fx.getAnimLevel() === 'full') {
        ctx.shadowColor = lineColor;
        ctx.shadowBlur = 14;
      }
      ctx.stroke();

      // Punkt rakiety na końcu krzywej
      const tip = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, statePhase === 'crashed' ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = statePhase === 'crashed' ? '#f87171' : '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // --- START LOTU (ATOMOWY COMMIT PRZED STARTEM) ---
    function startFlight() {
      if (phase === 'flying' || activeSession || V.State.isTabLocked()) return;

      const s = V.State.getState();
      if (s && s.activeSession && s.activeSession.game !== 'crash') {
        V.toast(V.errorMessage('ACTIVE_SESSION'), 'error');
        return;
      }

      const minBet = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minBet) {
        V.toast(V.t('crash.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minBet) }), 'error');
        return;
      }

      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const cleanAuto = autoCashout >= 1.01 ? Math.min(MAX_MULT, Math.round(autoCashout * 100) / 100) : 0;
      const crashPoint = V.Rng.rollCrashPoint(HOUSE_EDGE, MAX_MULT);

      // Natychmiastowa eksplozja na 1.00x (wbudowane 6% house edge)
      if (crashPoint <= 1.00) {
        const tx = V.Economy.transact({
          spend: { [currency]: cleanBet },
          statsDelta: { gamesPlayed: 1 },
          reason: 'crash_instant_boom',
          backup: true,
          history: { type: 'crash', won: false, currency, bet: cleanBet, crashPoint: 1.00 }
        });
        if (!tx.ok) {
          V.toast(V.errorMessage(tx.errorCode, tx), 'error');
          return;
        }
        phase = 'crashed';
        currentMult = 1.00;
        currentElapsedSec = 0.05;
        lastOutcome = { won: false, mult: 1.00, crashPoint: 1.00, payout: 0, bet: cleanBet, currency, instantBoom: true };
        pushRecent(1.00);
        V.Audio.playMineBoom();
        V.Fx.shake(rootEl && rootEl.querySelector('#vcrStage'), 'medium');
        renderAll();
        drawGraph(0.05, 1.00, 'crashed');
        return;
      }

      // Tryb animacji OFF + ustawiony Auto-Cashout -> natychmiastowe rozliczenie
      if (V.Fx.getAnimLevel() === 'off' && cleanAuto >= 1.01) {
        const won = crashPoint >= cleanAuto;
        const payout = won ? Math.floor(cleanBet * cleanAuto) : 0;
        const tx = V.Economy.transact({
          spend: { [currency]: cleanBet },
          credit: won && payout > 0 ? { [currency]: payout } : {},
          xp: won ? Math.min(80, Math.max(5, Math.round(cleanAuto * 4))) : 2,
          statsDelta: { gamesPlayed: 1 },
          reason: won ? 'crash_auto_win' : 'crash_auto_lose',
          backup: true,
          history: { type: 'crash', won, currency, bet: cleanBet, payout, mult: won ? cleanAuto : crashPoint, crashPoint }
        });
        if (!tx.ok) {
          V.toast(V.errorMessage(tx.errorCode, tx), 'error');
          return;
        }
        phase = won ? 'cashed' : 'crashed';
        currentMult = won ? cleanAuto : crashPoint;
        currentElapsedSec = secondsFromMult(currentMult);
        lastOutcome = { won, mult: currentMult, crashPoint, payout, bet: cleanBet, currency };
        pushRecent(crashPoint);
        if (won) V.Audio.playSell();
        else V.Audio.playMineBoom();
        renderAll();
        drawGraph(currentElapsedSec, currentMult, phase);
        return;
      }

      const session = {
        game: 'crash',
        sessionId: V.Rng.generateUid('crs'),
        currency,
        bet: cleanBet,
        crashPoint,
        autoCashout: cleanAuto,
        startedAt: Date.now()
      };

      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        reason: 'crash_start',
        backup: false,
        onMutate: (st) => {
          st.activeSession = session;
          return true;
        }
      });

      if (!tx.ok) {
        V.toast(V.errorMessage(tx.errorCode, tx), 'error');
        return;
      }

      activeSession = session;
      lastOutcome = null;
      phase = 'flying';
      currentMult = 1.00;
      currentElapsedSec = 0;

      V.Audio.startCrashEngine();
      renderAll();
      runFlightLoop();
    }

    function runFlightLoop() {
      stopLoop();
      if (!activeSession || phase !== 'flying') return;

      function tick() {
        if (!activeSession || phase !== 'flying' || !rootEl) {
          rafId = null;
          return;
        }

        const elapsedSec = Math.max(0, (Date.now() - activeSession.startedAt) / 1000);
        const rawMult = multFromSeconds(elapsedSec);
        const mult = floorMult(rawMult);

        // 1. Sprawdzenie Auto-Cashout (przed eksplozją, jeśli crashPoint >= autoCashout)
        if (
          activeSession.autoCashout >= 1.01 &&
          activeSession.crashPoint >= activeSession.autoCashout &&
          rawMult >= activeSession.autoCashout
        ) {
          settleCashout(activeSession.autoCashout, false);
          return;
        }

        // 2. Sprawdzenie punktu eksplozji
        if (rawMult >= activeSession.crashPoint) {
          settleCrash(false);
          return;
        }

        currentElapsedSec = elapsedSec;
        currentMult = mult;

        V.Audio.updateCrashEngine(mult);
        updateLiveOverlay();
        drawGraph(elapsedSec, mult, 'flying');

        rafId = requestAnimationFrame(tick);
      }

      rafId = requestAnimationFrame(tick);
    }

    function settleCashout(lockedMult, fromResume = false) {
      if (!activeSession) return;
      stopLoop();

      const sess = activeSession;
      const mult = floorMult(Math.min(sess.crashPoint, Math.max(1.01, Number(lockedMult) || currentMult)));
      const payout = Math.floor(sess.bet * mult);
      const xpGain = Math.min(90, Math.max(5, Math.round(mult * 4)));

      const tx = V.Economy.transact({
        credit: payout > 0 ? { [sess.currency]: payout } : {},
        xp: xpGain,
        statsDelta: { gamesPlayed: 1 },
        reason: 'crash_cashout',
        backup: true,
        history: {
          type: 'crash',
          won: true,
          currency: sess.currency,
          bet: sess.bet,
          payout,
          mult,
          crashPoint: sess.crashPoint
        },
        onMutate: (st) => {
          st.activeSession = null;
          return true;
        }
      });

      if (!tx.ok) {
        V.Audio.stopCrashEngine(false);
        return;
      }

      activeSession = null;
      phase = 'cashed';
      currentMult = mult;
      currentElapsedSec = secondsFromMult(mult);
      lastOutcome = { won: true, mult, crashPoint: sess.crashPoint, payout, bet: sess.bet, currency: sess.currency, fromResume };
      pushRecent(sess.crashPoint);

      V.Audio.stopCrashEngine('cashout');
      const stageEl = rootEl && rootEl.querySelector('#vcrStage');
      if (mult >= 10) {
        V.Audio.playRarityDrop('legendary', 'gold');
        V.Fx.celebrateRarity('legendary', 'gold', stageEl);
      } else if (mult >= 3) {
        V.Fx.celebrateRarity('rare', 'standard', stageEl);
      } else {
        V.Fx.burst({ origin: stageEl, count: 24, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'spark' });
      }

      renderAll();
      drawGraph(currentElapsedSec, currentMult, 'cashed');
    }

    function settleCrash(fromResume = false) {
      if (!activeSession) return;
      stopLoop();

      const sess = activeSession;
      const betMc = V.Economy.toMcValue(sess.currency, sess.bet);

      V.Economy.transact({
        xp: betMc >= 20 ? 2 : 0,
        statsDelta: { gamesPlayed: 1 },
        reason: 'crash_boom',
        backup: true,
        history: {
          type: 'crash',
          won: false,
          currency: sess.currency,
          bet: sess.bet,
          crashPoint: sess.crashPoint
        },
        onMutate: (st) => {
          st.activeSession = null;
          return true;
        }
      });

      activeSession = null;
      phase = 'crashed';
      currentMult = sess.crashPoint;
      currentElapsedSec = secondsFromMult(sess.crashPoint);
      lastOutcome = { won: false, mult: sess.crashPoint, crashPoint: sess.crashPoint, payout: 0, bet: sess.bet, currency: sess.currency, fromResume };
      pushRecent(sess.crashPoint);

      V.Audio.stopCrashEngine(true);
      V.Fx.shake(rootEl && rootEl.querySelector('#vcrStage'), 'medium');
      V.Fx.vibrate([50, 30, 75]);

      renderAll();
      drawGraph(currentElapsedSec, currentMult, 'crashed');
    }

    function manualCashout() {
      if (phase !== 'flying' || !activeSession) return;
      const elapsedSec = Math.max(0, (Date.now() - activeSession.startedAt) / 1000);
      const rawMult = multFromSeconds(elapsedSec);
      if (rawMult >= activeSession.crashPoint) {
        settleCrash(false);
        return;
      }
      if (rawMult < 1.01) return;
      settleCashout(floorMult(rawMult), false);
    }

    function pushRecent(crashPoint) {
      recentFlights.unshift(crashPoint);
      if (recentFlights.length > 14) recentFlights.pop();
    }

    // --- RENDEROWANIE INTERFEJSU ---
    function renderLayout() {
      if (!rootEl) return;

      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vcr-sidebar" id="vcrControlsBox"></div>

          <div class="v-stage" id="vcrStage" style="padding:16px;">
            <div class="vcr-canvas-box">
              <canvas class="vcr-canvas" id="vcrCanvas"></canvas>
              <div class="vcr-overlay">
                <div class="vcr-mult" id="vcrMultEl">1.00×</div>
                <div class="vcr-status" id="vcrStatusEl"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('crash.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('crash.spaceHint'))}</span>
          </div>
          <div class="vcr-recent-list" id="vcrRecentList"></div>
        </div>
      `;

      canvasEl = rootEl.querySelector('#vcrCanvas');
      ctx = canvasEl ? canvasEl.getContext('2d') : null;

      renderAll();
      drawGraph(currentElapsedSec, currentMult, phase);
      bindEvents();
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vcrControlsBox');
      if (!box) return;

      const flying = phase === 'flying' && Boolean(activeSession);
      const curCode = flying ? activeSession.currency : currency;
      const curBet = flying ? activeSession.bet : betAmount;
      const curAuto = flying ? activeSession.autoCashout : autoCashout;
      const bal = V.Economy.getBalance(curCode);
      const shortCur = V.t(`currency.${curCode}.short`);

      const curButtons = ALLOWED_CURRENCIES.map((code) => {
        const active = code === curCode;
        const cDef = V.Catalog.CURRENCIES[code];
        return `
          <button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vcr-cur="${code}"
            style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${flying ? 'disabled' : ''}>
            ${V.escapeHtml(V.t(`currency.${code}.short`))}
          </button>
        `;
      }).join('');

      const autoBtns = AUTO_PRESETS.map((val) => `
        <button type="button" class="v-btn v-btn-secondary v-btn-sm ${Number(curAuto) === val ? 'v-btn-accent' : ''}"
          data-vcr-auto="${val}" style="flex:1;padding:5px 2px;font-size:0.72rem;" ${flying ? 'disabled' : ''}>
          ${val === 0 ? 'OFF' : `${val}×`}
        </button>
      `).join('');

      let actionHtml = '';
      if (flying) {
        const livePayout = Math.floor(activeSession.bet * currentMult);
        actionHtml = `
          <button type="button" class="v-btn v-btn-ok" id="vcrCashoutBtn" style="width:100%;padding:13px;font-size:0.95rem;">
            ${V.escapeHtml(V.t('crash.btnCashout', { amount: `${V.formatNumber(livePayout)} ${shortCur}` }))}
          </button>
        `;
      } else {
        const minBet = getMinBet(curCode);
        const affordable = curBet >= minBet && V.Economy.canAfford(curCode, curBet) && !V.State.isTabLocked();
        const reqHold = affordable && shouldRequireHoldStart();
        actionHtml = `
          <button type="button"
            class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
            id="vcrStartBtn"
            style="width:100%;padding:13px;font-size:0.95rem;"
            ${reqHold ? 'data-hold-ms="850"' : ''}
            ${affordable ? '' : 'disabled'}>
            <span>${V.escapeHtml(reqHold ? V.t('crash.btnStartHold') : V.t('crash.btnStart'))}</span>
          </button>
        `;
      }

      box.innerHTML = `
        <div class="vcr-field">
          <div class="vcr-field-head">
            <span>${V.escapeHtml(V.t('crash.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curButtons}</div>
        </div>

        <div class="vcr-field">
          <div class="vcr-field-head">
            <span>${V.escapeHtml(V.t('crash.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(curCode, curBet))} MC</span>
          </div>
          <input type="number" id="vcrBetInput" class="v-input" min="${getMinBet(curCode)}" step="1" value="${curBet}" ${flying ? 'disabled' : ''} />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-betmod="half" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-betmod="double" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-betmod="q25" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-betmod="max" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>MAX</button>
          </div>
        </div>

        <div class="vcr-field">
          <div class="vcr-field-head">
            <span>${V.escapeHtml(V.t('crash.autoCashout'))}</span>
            <strong style="color:var(--v-text);">${curAuto >= 1.01 ? `${curAuto}×` : 'OFF'}</strong>
          </div>
          <input type="number" id="vcrAutoInput" class="v-input" min="0" max="${MAX_MULT}" step="0.1" value="${curAuto}" ${flying ? 'disabled' : ''} />
          <div class="v-btn-row" style="gap:4px;">${autoBtns}</div>
        </div>

        <div style="margin-top:4px;">${actionHtml}</div>
      `;
    }

    function updateLiveOverlay() {
      const multEl = rootEl && rootEl.querySelector('#vcrMultEl');
      const statusEl = rootEl && rootEl.querySelector('#vcrStatusEl');
      const cashBtn = rootEl && rootEl.querySelector('#vcrCashoutBtn');

      if (multEl) {
        multEl.textContent = `${currentMult.toFixed(2)}×`;
        multEl.className = 'vcr-mult';
        if (phase === 'flying') multEl.classList.add(currentMult >= 5 ? 'is-high' : 'is-flying');
        else if (phase === 'cashed') multEl.classList.add('is-cashed');
        else if (phase === 'crashed') multEl.classList.add('is-crashed');
      }

      if (statusEl) {
        statusEl.className = 'vcr-status';
        if (phase === 'idle') {
          statusEl.textContent = V.t('crash.statusReady');
        } else if (phase === 'flying') {
          statusEl.textContent = V.t('crash.statusFlying');
        } else if (phase === 'cashed' && lastOutcome) {
          statusEl.classList.add('is-win');
          const payoutStr = `${V.formatNumber(lastOutcome.payout)} ${V.t(`currency.${lastOutcome.currency}.short`)}`;
          statusEl.textContent = V.t(lastOutcome.fromResume ? 'crash.resumedWin' : 'crash.statusCashed', {
            mult: lastOutcome.mult.toFixed(2),
            payout: payoutStr
          });
        } else if (phase === 'crashed' && lastOutcome) {
          statusEl.classList.add('is-lose');
          if (lastOutcome.instantBoom) {
            statusEl.textContent = V.t('crash.instantCrash');
          } else {
            statusEl.textContent = V.t(lastOutcome.fromResume ? 'crash.resumedCrash' : 'crash.statusCrashed', {
              mult: lastOutcome.crashPoint.toFixed(2)
            });
          }
        }
      }

      if (cashBtn && activeSession && phase === 'flying') {
        const livePayout = Math.floor(activeSession.bet * currentMult);
        const shortCur = V.t(`currency.${activeSession.currency}.short`);
        cashBtn.textContent = V.t('crash.btnCashout', { amount: `${V.formatNumber(livePayout)} ${shortCur}` });
      }
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vcrRecentList');
      if (!list) return;
      if (!recentFlights.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('crash.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentFlights.map((pt) => {
        const cls = pt < 1.5 ? 'is-low' : (pt < 3 ? 'is-mid' : (pt < 10 ? 'is-high' : 'is-mega'));
        return `<span class="vcr-pill ${cls}">${pt.toFixed(2)}×</span>`;
      }).join('');
    }

    function renderAll() {
      renderControls();
      updateLiveOverlay();
      renderRecent();
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;

      const ctrl = rootEl.querySelector('#vcrControlsBox');
      if (ctrl) {
        ctrl.addEventListener('click', (e) => {
          const curBtn = e.target.closest('[data-vcr-cur]');
          if (curBtn && phase !== 'flying') {
            currency = curBtn.dataset.vcrCur;
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
            V.Audio.playClick();
            renderControls();
            return;
          }

          const modBtn = e.target.closest('[data-vcr-betmod]');
          if (modBtn && phase !== 'flying') {
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const act = modBtn.dataset.vcrBetmod;
            if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
            else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
            else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
            else if (act === 'max') betAmount = Math.max(minB, bal);
            V.Audio.playClick();
            renderControls();
            return;
          }

          const autoBtn = e.target.closest('[data-vcr-auto]');
          if (autoBtn && phase !== 'flying') {
            autoCashout = Number(autoBtn.dataset.vcrAuto) || 0;
            V.Audio.playClick();
            renderControls();
            drawGraph(currentElapsedSec, currentMult, phase);
            return;
          }

          const startBtn = e.target.closest('#vcrStartBtn');
          if (startBtn && !startBtn.disabled && !startBtn.hasAttribute('data-hold-ms')) {
            startFlight();
            return;
          }

          const cashBtn = e.target.closest('#vcrCashoutBtn');
          if (cashBtn && !cashBtn.disabled) {
            manualCashout();
          }
        });

        ctrl.addEventListener('vault:holdconfirm', (e) => {
          const startBtn = e.target.closest('#vcrStartBtn');
          if (startBtn && !startBtn.disabled) {
            startFlight();
          }
        });

        ctrl.addEventListener('input', (e) => {
          if (phase === 'flying') return;
          if (e.target && e.target.id === 'vcrBetInput') {
            betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const startBtn = ctrl.querySelector('#vcrStartBtn');
            if (startBtn) startBtn.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
          } else if (e.target && e.target.id === 'vcrAutoInput') {
            const v = Number(e.target.value);
            autoCashout = Number.isFinite(v) && v >= 1.01 ? Math.min(MAX_MULT, Math.round(v * 100) / 100) : 0;
            drawGraph(currentElapsedSec, currentMult, phase);
          }
        });

        ctrl.addEventListener('change', (e) => {
          if (phase === 'flying') return;
          if (e.target && e.target.id === 'vcrBetInput') {
            betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
            renderControls();
          } else if (e.target && e.target.id === 'vcrAutoInput') {
            renderControls();
          }
        });
      }
    }

    // --- CYKL ŻYCIA MODUŁU ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      renderLayout();

      // Wznawianie aktywnej sesji po odświeżeniu karty (F5)
      const existing = V.getActiveSession('crash');
      if (existing && typeof existing.crashPoint === 'number') {
        activeSession = existing;
        currency = existing.currency || 'MC';
        betAmount = existing.bet || 50;
        autoCashout = existing.autoCashout || 0;

        const elapsedSec = Math.max(0, (Date.now() - existing.startedAt) / 1000);
        const rawMult = multFromSeconds(elapsedSec);

        if (existing.autoCashout >= 1.01 && existing.crashPoint >= existing.autoCashout && rawMult >= existing.autoCashout) {
          settleCashout(existing.autoCashout, true);
        } else if (rawMult >= existing.crashPoint) {
          settleCrash(true);
        } else {
          phase = 'flying';
          currentElapsedSec = elapsedSec;
          currentMult = floorMult(rawMult);
          V.Audio.startCrashEngine();
          renderAll();
          runFlightLoop();
        }
      }

      unsubs.push(V.on('economy:balance', () => {
        if (phase !== 'flying') renderControls();
      }));

      resizeHandler = () => drawGraph(currentElapsedSec, currentMult, phase);
      window.addEventListener('resize', resizeHandler, { passive: true });

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (phase === 'flying') {
          e.preventDefault();
          manualCashout();
        } else if (!shouldRequireHoldStart()) {
          e.preventDefault();
          startFlight();
        }
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      stopLoop();
      V.Audio.stopCrashEngine(false);
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      if (keydownHandler) {
        document.removeEventListener('keydown', keydownHandler);
        keydownHandler = null;
      }
      canvasEl = null;
      ctx = null;
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      if (phase === 'flying') {
        renderControls();
        updateLiveOverlay();
        renderRecent();
      } else {
        renderLayout();
      }
    }

    function onThemeChange() {
      if (!rootEl) return;
      drawGraph(currentElapsedSec, currentMult, phase);
    }

    return {
      id: 'crash',
      category: 'games',
      order: 40,
      icon: '⚡',
      titleKey: 'games.crash',
      descKey: 'ui.moduleDesc.crash',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(CRASH_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, CRASH_DICT[lang]);
    });
    vault.registerGame(createCrashModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
