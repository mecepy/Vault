/* ==========================================================================
   MECEPY VAULT v2 — Moduł Crash (Rakieta na żywo, Auto-Wypłata, ochrona F5)
   Rejestracja: window.MecepyVault.registerGame({ id: 'crash', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const CRASH_DICT = {
    pl: {
      'cr.currency': 'Waluta stawki',
      'cr.bet': 'Stawka',
      'cr.autoCashout': 'Auto-Wypłata (opcjonalnie)',
      'cr.autoPh': 'np. 2.00 (puste = ręcznie)',
      'cr.btnLaunch': 'Odpal rakietę',
      'cr.btnLaunchHold': 'Przytrzymaj, aby odpalić',
      'cr.btnCashout': 'WYPŁAĆ {amount} ({mult}×)',
      'cr.statusIdle': 'Gotowa do startu',
      'cr.statusFlying': 'W locie...',
      'cr.statusWin': 'Wypłacono przy {mult}× (+{payout})!',
      'cr.statusCrash': 'EKSPLOZJA przy {point}× — stawka utracona.',
      'cr.resumedWin': 'Rozliczono wcześniejszy lot (Auto-Wypłata {mult}×: +{payout}).',
      'cr.resumedCrash': 'Poprzednia rakieta rozbiła się przy {point}×.',
      'cr.recent': 'Historia lotów',
      'cr.noRecent': 'Brak zakończonych lotów w tej sesji.',
      'cr.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'cr.spaceHint': 'Spacja: wypłać w locie (lub ustaw Auto-Wypłatę)'
    },
    en: {
      'cr.currency': 'Bet currency',
      'cr.bet': 'Stake',
      'cr.autoCashout': 'Auto-Cashout (optional)',
      'cr.autoPh': 'e.g. 2.00 (empty = manual)',
      'cr.btnLaunch': 'Launch rocket',
      'cr.btnLaunchHold': 'Hold to launch',
      'cr.btnCashout': 'CASH OUT {amount} ({mult}×)',
      'cr.statusIdle': 'Ready for launch',
      'cr.statusFlying': 'In flight...',
      'cr.statusWin': 'Cashed out at {mult}× (+{payout})!',
      'cr.statusCrash': 'CRASHED at {point}× — stake lost.',
      'cr.resumedWin': 'Previous flight settled (Auto-Cashout {mult}×: +{payout}).',
      'cr.resumedCrash': 'Previous rocket crashed at {point}×.',
      'cr.recent': 'Recent flights',
      'cr.noRecent': 'No finished flights in this session yet.',
      'cr.minBetErr': 'Minimum bet for {cur} is {min}.',
      'cr.spaceHint': 'Space: cash out mid-flight (or set Auto-Cashout)'
    },
    es: {
      'cr.currency': 'Moneda de apuesta',
      'cr.bet': 'Apuesta',
      'cr.autoCashout': 'Auto-Retiro (opcional)',
      'cr.autoPh': 'ej. 2.00 (vacío = manual)',
      'cr.btnLaunch': 'Lanzar cohete',
      'cr.btnLaunchHold': 'Mantén para lanzar',
      'cr.btnCashout': 'RETIRAR {amount} ({mult}×)',
      'cr.statusIdle': 'Listo para despegar',
      'cr.statusFlying': 'En vuelo...',
      'cr.statusWin': '¡Retiraste en {mult}× (+{payout})!',
      'cr.statusCrash': 'EXPLOSIÓN en {point}× — apuesta perdida.',
      'cr.resumedWin': 'Vuelo anterior cobrado (Auto-Retiro {mult}×: +{payout}).',
      'cr.resumedCrash': 'El cohete anterior explotó en {point}×.',
      'cr.recent': 'Historial de vuelos',
      'cr.noRecent': 'Sin vuelos terminados en esta sesión.',
      'cr.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'cr.spaceHint': 'Espacio: retirar en vuelo'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModCrashStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModCrashStyles';
    style.textContent = `
      .vcr-sidebar { display: flex; flex-direction: column; gap: 12px; }
      .vcr-field { display: flex; flex-direction: column; gap: 6px; }
      .vcr-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }

      .vcr-screen {
        position: relative;
        width: 100%;
        height: 310px;
        border-radius: var(--v-radius-md);
        background:
          radial-gradient(circle at 50% 80%, rgba(56, 189, 248, 0.09), rgba(6, 9, 15, 0.98) 72%);
        border: 1.5px solid var(--v-border-strong);
        overflow: hidden;
      }
      .vcr-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .vcr-overlay-readout {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 16px;
        text-align: center;
      }
      .vcr-mult-big {
        font-size: clamp(2.5rem, 6vw, 3.8rem);
        font-weight: 800;
        letter-spacing: -0.03em;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        color: var(--v-text);
        text-shadow: 0 8px 28px rgba(0, 0, 0, 0.85);
      }
      .vcr-mult-big.is-flying { color: var(--v-accent); }
      .vcr-mult-big.is-win { color: var(--v-ok); text-shadow: 0 0 28px rgba(52, 211, 153, 0.5); }
      .vcr-mult-big.is-crash { color: var(--v-danger); text-shadow: 0 0 28px rgba(248, 113, 113, 0.5); }

      .vcr-sub {
        font-size: 0.84rem;
        font-weight: 700;
        color: var(--v-text-secondary);
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(7, 10, 16, 0.72);
        border: 1px solid var(--v-border);
      }

      .vcr-recent { display: flex; flex-wrap: wrap; gap: 6px; }
      .vcr-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.73rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vcr-pill.is-low { color: var(--v-danger); background: rgba(248, 113, 113, 0.09); border-color: rgba(248, 113, 113, 0.34); }
      .vcr-pill.is-mid { color: var(--v-ok); background: rgba(52, 211, 153, 0.11); border-color: rgba(52, 211, 153, 0.36); }
      .vcr-pill.is-high { color: #fde047; background: rgba(251, 191, 36, 0.16); border-color: rgba(251, 191, 36, 0.5); }

      @media (max-width: 640px) {
        .vcr-screen { height: 250px; }
      }
    `;
    document.head.appendChild(style);
  }

  function createCrashModule() {
    let V = null;
    let rootEl = null;

    const HOUSE_EDGE = 0.06;
    const MAX_MULT = 500;
    const GROWTH_RATE = 0.000145; // mult(t) = e^(GROWTH_RATE * t_ms)
    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CUR = { MC: 10, CR: 1, NV: 1 };

    let currency = 'MC';
    let betAmount = 50;
    let autoCashoutStr = '2.00';

    let activeSession = null;
    let phase = 'idle'; // 'idle' | 'flying' | 'cashed' | 'crashed'
    let currentMult = 1.00;
    let lastOutcome = null;
    let recentPoints = [];

    let canvasEl = null;
    let ctx = null;
    let rafId = null;

    let unsubs = [];
    let keydownHandler = null;
    let resizeHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CUR[cur] || 1;
    }

    function parseAutoCashout() {
      const n = Number(String(autoCashoutStr || '').replace(',', '.'));
      if (!Number.isFinite(n) || n < 1.01) return 0;
      return Math.min(MAX_MULT, Math.floor(n * 100) / 100);
    }

    function multAtElapsed(ms) {
      const t = Math.max(0, Number(ms) || 0);
      const raw = Math.exp(GROWTH_RATE * t);
      return Math.min(MAX_MULT, Math.max(1.00, Math.floor(raw * 100) / 100));
    }

    function shouldRequireHold() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      return betMc >= 1000 || (bal > 0 && betAmount >= bal * 0.4);
    }

    function stopRaf() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function pushPoint(pt) {
      recentPoints.unshift(pt);
      if (recentPoints.length > 14) recentPoints.pop();
    }

    // --- START LOTU ---
    function launchRocket() {
      if (activeSession || phase === 'flying' || V.State.isTabLocked()) return;
      const s = V.State.getState();
      if (s && s.activeSession && s.activeSession.game !== 'crash') {
        V.toast(V.errorMessage('ACTIVE_SESSION'), 'error');
        return;
      }

      const minB = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minB) {
        V.toast(V.t('cr.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minB) }), 'error');
        return;
      }
      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const crashPoint = V.Rng.rollCrashPoint(HOUSE_EDGE, MAX_MULT);
      const autoTarget = parseAutoCashout();
      const animOff = V.Fx && V.Fx.getAnimLevel && V.Fx.getAnimLevel() === 'off';

      // Przy animacjach wyłączonych: natychmiastowe rozliczenie z użyciem Auto-Wypłaty (domyślnie 2.00×)
      if (animOff) {
        const effTarget = autoTarget >= 1.01 ? autoTarget : 2.00;
        const won = crashPoint >= effTarget;
        const payout = won ? Math.floor(cleanBet * effTarget) : 0;

        const tx = V.Economy.transact({
          spend: { [currency]: cleanBet },
          credit: won && payout > 0 ? { [currency]: payout } : {},
          xp: won ? Math.min(80, Math.max(4, Math.round(effTarget * 3))) : 2,
          statsDelta: { gamesPlayed: 1 },
          reason: won ? 'crash_instant_win' : 'crash_instant_lose',
          immediate: true,
          backup: won,
          history: { type: 'crash', won, crashPoint, cashoutMult: won ? effTarget : 0, payout }
        });
        if (!tx.ok) {
          V.toast(V.errorMessage(tx.errorCode, tx), 'error');
          return;
        }
        phase = won ? 'cashed' : 'crashed';
        currentMult = won ? effTarget : crashPoint;
        lastOutcome = { won, crashPoint, cashoutMult: effTarget, payout, currency, bet: cleanBet, resumed: false };
        pushPoint(crashPoint);
        renderControls();
        renderReadout();
        renderRecent();
        drawGraph(won ? effTarget : crashPoint);
        if (won && V.Audio) V.Audio.playSell();
        else if (!won && V.Audio) V.Audio.playError();
        return;
      }

      const session = {
        game: 'crash',
        sessionId: V.Rng.generateUid('crs'),
        currency,
        bet: cleanBet,
        crashPoint,
        autoCashout: autoTarget,
        startedAt: Date.now()
      };

      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        reason: 'crash_start',
        immediate: true,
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

      if (V.Audio) V.Audio.playClick();
      renderControls();
      renderReadout();

      if (crashPoint <= 1.00) {
        settleCrash(false);
        return;
      }

      stopRaf();
      rafId = requestAnimationFrame(flightTick);
    }

    function settleWin(cashoutMult, isResumed = false) {
      if (!activeSession) return;
      stopRaf();

      const sess = activeSession;
      const safeMult = Math.max(1.01, Math.min(sess.crashPoint, Math.floor(cashoutMult * 100) / 100));
      const payout = Math.floor(sess.bet * safeMult);

      const tx = V.Economy.transact({
        credit: payout > 0 ? { [sess.currency]: payout } : {},
        xp: Math.min(110, Math.max(5, Math.round(safeMult * 4))),
        statsDelta: { gamesPlayed: 1 },
        reason: 'crash_cashout',
        immediate: true,
        backup: true,
        history: { type: 'crash', won: true, crashPoint: sess.crashPoint, cashoutMult: safeMult, payout },
        onMutate: (st) => {
          st.activeSession = null;
          return true;
        }
      });

      if (!tx.ok) return;

      activeSession = null;
      phase = 'cashed';
      currentMult = safeMult;
      lastOutcome = {
        won: true,
        crashPoint: sess.crashPoint,
        cashoutMult: safeMult,
        payout,
        currency: sess.currency,
        bet: sess.bet,
        resumed: isResumed
      };
      pushPoint(sess.crashPoint);

      const scr = rootEl && rootEl.querySelector('#vcrScreen');
      if (safeMult >= 10) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('legendary', 'gold');
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity('legendary', 'gold', scr);
      } else {
        if (V.Audio && V.Audio.playSell) V.Audio.playSell();
        if (V.Fx && V.Fx.burst) V.Fx.burst({ origin: scr, count: 20, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'diamond' });
      }

      renderControls();
      renderReadout();
      renderRecent();
      drawGraph(safeMult);
    }

    function settleCrash(isResumed = false) {
      if (!activeSession) return;
      stopRaf();

      const sess = activeSession;
      const betMc = V.Economy.toMcValue(sess.currency, sess.bet);
      V.Economy.transact({
        xp: betMc >= 20 ? 3 : 0,
        statsDelta: { gamesPlayed: 1 },
        reason: 'crash_boom',
        immediate: true,
        backup: true,
        history: { type: 'crash', won: false, crashPoint: sess.crashPoint, cashoutMult: 0, payout: 0 },
        onMutate: (st) => {
          st.activeSession = null;
          return true;
        }
      });

      activeSession = null;
      phase = 'crashed';
      currentMult = sess.crashPoint;
      lastOutcome = {
        won: false,
        crashPoint: sess.crashPoint,
        cashoutMult: 0,
        payout: 0,
        currency: sess.currency,
        bet: sess.bet,
        resumed: isResumed
      };
      pushPoint(sess.crashPoint);

      if (!isResumed) {
        if (V.Audio && V.Audio.playMineBoom) V.Audio.playMineBoom();
        if (V.Fx && V.Fx.shake) V.Fx.shake(rootEl && rootEl.querySelector('#vcrScreen'), 'medium');
        if (V.Fx && V.Fx.vibrate) V.Fx.vibrate([70, 35, 90]);
      }

      renderControls();
      renderReadout();
      renderRecent();
      drawGraph(sess.crashPoint);
    }

    function flightTick() {
      if (!activeSession || phase !== 'flying' || !rootEl) {
        rafId = null;
        return;
      }

      const elapsed = Date.now() - activeSession.startedAt;
      const m = multAtElapsed(elapsed);

      if (activeSession.autoCashout >= 1.01 && m >= activeSession.autoCashout && activeSession.autoCashout <= activeSession.crashPoint) {
        settleWin(activeSession.autoCashout, false);
        return;
      }

      if (m >= activeSession.crashPoint) {
        settleCrash(false);
        return;
      }

      currentMult = m;
      renderReadout();
      updateLiveCashoutButton();
      drawGraph(m);
      rafId = requestAnimationFrame(flightTick);
    }

    function drawGraph(mult) {
      if (!canvasEl) return;
      if (!ctx) ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      const rect = canvasEl.getBoundingClientRect();
      const w = Math.max(200, rect.width || 400);
      const h = Math.max(150, rect.height || 260);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(w * dpr);
      const th = Math.round(h * dpr);
      if (canvasEl.width !== tw || canvasEl.height !== th) {
        canvasEl.width = tw;
        canvasEl.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Siatka tła
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const gy = (h / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const m = Math.max(1.00, Number(mult) || 1.00);
      const padL = 24;
      const padB = 26;
      const padR = 24;
      const padT = 24;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      // Zakres wizualny rośnie płynnie z mnożnikiem
      const maxScale = Math.max(2.2, m * 1.18);
      const progress = Math.min(1, Math.log(m) / Math.log(maxScale));
      const steps = 40;

      const lineColor = phase === 'crashed' ? '#f87171' : (phase === 'cashed' ? '#34d399' : '#38bdf8');
      const fillColor = phase === 'crashed'
        ? 'rgba(248, 113, 113, 0.16)'
        : (phase === 'cashed' ? 'rgba(52, 211, 153, 0.16)' : 'rgba(56, 189, 248, 0.16)');

      if (m <= 1.00 && phase === 'idle') return;

      ctx.beginPath();
      let endX = padL;
      let endY = h - padB;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = padL + u * plotW * Math.max(0.08, progress);
        const curveVal = Math.pow(u, 1.85);
        const py = (h - padB) - curveVal * plotH * Math.min(0.95, (m - 1) / (maxScale - 1));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
        endX = px;
        endY = py;
      }

      // Wypełnienie pod krzywą
      ctx.save();
      ctx.lineTo(endX, h - padB);
      ctx.lineTo(padL, h - padB);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.restore();

      // Krzywa lotu
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Punkt rakiety na końcu krzywej
      ctx.beginPath();
      ctx.arc(endX, endY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    function updateLiveCashoutButton() {
      const btn = rootEl && rootEl.querySelector('#vcrCashoutBtn');
      if (!btn || !activeSession) return;
      const payout = Math.floor(activeSession.bet * currentMult);
      const shortCur = V.t(`currency.${activeSession.currency}.short`);
      btn.textContent = V.t('cr.btnCashout', {
        amount: `${V.formatNumber(payout)} ${shortCur}`,
        mult: currentMult.toFixed(2)
      });
    }

    function renderReadout() {
      const big = rootEl && rootEl.querySelector('#vcrMultBig');
      const sub = rootEl && rootEl.querySelector('#vcrSub');
      if (!big || !sub) return;

      big.textContent = `${currentMult.toFixed(2)}×`;
      big.className = `vcr-mult-big ${phase === 'flying' ? 'is-flying' : (phase === 'cashed' ? 'is-win' : (phase === 'crashed' ? 'is-crash' : ''))}`;

      if (phase === 'flying') {
        sub.textContent = V.t('cr.statusFlying');
        sub.style.color = 'var(--v-accent)';
      } else if (phase === 'cashed' && lastOutcome) {
        const pStr = `${V.formatNumber(lastOutcome.payout)} ${V.t(`currency.${lastOutcome.currency}.short`)}`;
        sub.textContent = V.t(lastOutcome.resumed ? 'cr.resumedWin' : 'cr.statusWin', {
          mult: lastOutcome.cashoutMult.toFixed(2),
          payout: pStr
        });
        sub.style.color = 'var(--v-ok)';
      } else if (phase === 'crashed' && lastOutcome) {
        sub.textContent = V.t(lastOutcome.resumed ? 'cr.resumedCrash' : 'cr.statusCrash', {
          point: lastOutcome.crashPoint.toFixed(2)
        });
        sub.style.color = 'var(--v-danger)';
      } else {
        sub.textContent = V.t('cr.statusIdle');
        sub.style.color = 'var(--v-text-secondary)';
      }
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vcrControls');
      if (!box) return;

      const flying = phase === 'flying' && Boolean(activeSession);
      const curCode = flying ? activeSession.currency : currency;
      const curBet = flying ? activeSession.bet : betAmount;
      const bal = V.Economy.getBalance(curCode);
      const shortCur = V.t(`currency.${curCode}.short`);

      const curBtns = ALLOWED_CURRENCIES.map((code) => {
        const active = code === curCode;
        const cDef = V.Catalog.CURRENCIES[code];
        return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vcr-cur="${code}" style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${flying ? 'disabled' : ''}>${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      let actionHtml = '';
      if (flying) {
        const payout = Math.floor(activeSession.bet * currentMult);
        actionHtml = `
          <button type="button" class="v-btn v-btn-ok" id="vcrCashoutBtn" style="width:100%;padding:14px;font-size:0.96rem;">
            ${V.escapeHtml(V.t('cr.btnCashout', { amount: `${V.formatNumber(payout)} ${shortCur}`, mult: currentMult.toFixed(2) }))}
          </button>
        `;
      } else {
        const minB = getMinBet(curCode);
        const affordable = curBet >= minB && bal >= curBet && !V.State.isTabLocked();
        const reqHold = affordable && shouldRequireHold();
        actionHtml = `
          <button type="button"
            class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
            id="vcrLaunchBtn"
            style="width:100%;padding:13px;font-size:0.95rem;"
            ${reqHold ? 'data-hold-ms="850"' : ''}
            ${affordable ? '' : 'disabled'}>
            <span>${V.escapeHtml(reqHold ? V.t('cr.btnLaunchHold') : V.t('cr.btnLaunch'))}</span>
          </button>
        `;
      }

      box.innerHTML = `
        <div class="vcr-field">
          <div class="vcr-field-head">
            <span>${V.escapeHtml(V.t('cr.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curBtns}</div>
        </div>

        <div class="vcr-field">
          <div class="vcr-field-head">
            <span>${V.escapeHtml(V.t('cr.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(curCode, curBet))} MC</span>
          </div>
          <input type="number" id="vcrBetInp" class="v-input" min="${getMinBet(curCode)}" step="1" value="${curBet}" ${flying ? 'disabled' : ''} />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-mod="half" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-mod="double" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-mod="q25" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vcr-mod="max" style="flex:1;padding:5px;" ${flying ? 'disabled' : ''}>MAX</button>
          </div>
        </div>

        <div class="vcr-field">
          <div class="vcr-field-head">
            <span>${V.escapeHtml(V.t('cr.autoCashout'))}</span>
          </div>
          <input type="number" id="vcrAutoInp" class="v-input" min="1.01" max="${MAX_MULT}" step="0.1"
            placeholder="${V.escapeHtml(V.t('cr.autoPh'))}" value="${V.escapeHtml(autoCashoutStr)}" ${flying ? 'disabled' : ''} />
        </div>

        <div style="margin-top:4px;">${actionHtml}</div>
      `;
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vcrRecent');
      if (!list) return;
      if (!recentPoints.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('cr.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentPoints.map((pt) => {
        const cls = pt >= 10 ? 'is-high' : (pt >= 2 ? 'is-mid' : 'is-low');
        return `<span class="vcr-pill ${cls}">${pt.toFixed(2)}×</span>`;
      }).join('');
    }

    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vcr-sidebar" id="vcrControls"></div>
          <div class="v-stage" style="padding:14px;">
            <div class="vcr-screen" id="vcrScreen">
              <canvas class="vcr-canvas" id="vcrCanvas"></canvas>
              <div class="vcr-overlay-readout">
                <div class="vcr-mult-big" id="vcrMultBig">1.00×</div>
                <div class="vcr-sub" id="vcrSub"></div>
              </div>
            </div>
          </div>
        </div>
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('cr.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('cr.spaceHint'))}</span>
          </div>
          <div class="vcr-recent" id="vcrRecent"></div>
        </div>
      `;

      canvasEl = rootEl.querySelector('#vcrCanvas');
      ctx = canvasEl ? canvasEl.getContext('2d') : null;

      renderControls();
      renderReadout();
      renderRecent();
      drawGraph(currentMult);
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;
      const ctrl = rootEl.querySelector('#vcrControls');
      if (!ctrl) return;

      ctrl.addEventListener('click', (e) => {
        const curBtn = e.target.closest('[data-vcr-cur]');
        if (curBtn && phase !== 'flying') {
          currency = curBtn.dataset.vcrCur;
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
          if (V.Audio) V.Audio.playClick();
          renderControls();
          return;
        }
        const modBtn = e.target.closest('[data-vcr-mod]');
        if (modBtn && phase !== 'flying') {
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const act = modBtn.dataset.vcrMod;
          if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
          else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
          else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
          else if (act === 'max') betAmount = Math.max(minB, bal);
          if (V.Audio) V.Audio.playClick();
          renderControls();
          return;
        }
        const lBtn = e.target.closest('#vcrLaunchBtn');
        if (lBtn && !lBtn.disabled && !lBtn.hasAttribute('data-hold-ms')) {
          launchRocket();
          return;
        }
        if (e.target.closest('#vcrCashoutBtn') && activeSession && phase === 'flying') {
          settleWin(currentMult, false);
        }
      });

      ctrl.addEventListener('vault:holdconfirm', (e) => {
        const lBtn = e.target.closest('#vcrLaunchBtn');
        if (lBtn && !lBtn.disabled) launchRocket();
      });

      ctrl.addEventListener('input', (e) => {
        if (phase === 'flying' || !e.target) return;
        if (e.target.id === 'vcrBetInp') {
          betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const lBtn = ctrl.querySelector('#vcrLaunchBtn');
          if (lBtn) lBtn.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
        } else if (e.target.id === 'vcrAutoInp') {
          autoCashoutStr = e.target.value;
        }
      });

      ctrl.addEventListener('change', (e) => {
        if (phase === 'flying' || !e.target) return;
        if (e.target.id === 'vcrBetInp') {
          betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
          renderControls();
        }
      });
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      const existing = V.getActiveSession('crash');
      activeSession = null;
      phase = 'idle';
      currentMult = 1.00;
      lastOutcome = null;

      renderLayout();

      // Bezpieczne wznowienie lub rozliczenie sesji po F5
      if (existing && Number.isFinite(Number(existing.crashPoint))) {
        activeSession = existing;
        currency = existing.currency || 'MC';
        betAmount = existing.bet || 50;
        const elapsed = Math.max(0, Date.now() - (existing.startedAt || 0));
        const liveM = multAtElapsed(elapsed);

        if (existing.autoCashout >= 1.01 && existing.autoCashout <= existing.crashPoint && liveM >= existing.autoCashout) {
          settleWin(existing.autoCashout, true);
        } else if (liveM >= existing.crashPoint) {
          settleCrash(true);
        } else {
          phase = 'flying';
          currentMult = liveM;
          renderControls();
          renderReadout();
          rafId = requestAnimationFrame(flightTick);
        }
      }

      unsubs.push(V.on('economy:balance', () => {
        if (phase !== 'flying') renderControls();
      }));

      resizeHandler = () => drawGraph(currentMult);
      window.addEventListener('resize', resizeHandler, { passive: true });

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (activeSession && phase === 'flying') {
          e.preventDefault();
          settleWin(currentMult, false);
        }
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      stopRaf();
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
      const wasFlying = phase === 'flying' && Boolean(activeSession);
      renderLayout();
      if (wasFlying) {
        stopRaf();
        rafId = requestAnimationFrame(flightTick);
      }
    }

    return {
      id: 'crash',
      category: 'games',
      order: 45,
      icon: '↗',
      titleKey: 'games.crash',
      descKey: 'ui.moduleDesc.crash',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(CRASH_DICT).forEach((lang) => vault.I18n.registerDict(lang, CRASH_DICT[lang]));
    vault.registerGame(createCrashModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
