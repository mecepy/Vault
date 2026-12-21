/* ==========================================================================
   MECEPY VAULT v2 — Moduł Wieży Ryzyka (ochrona sesji F5 + 4 trudności)
   Rejestracja: window.MecepyVault.registerGame({ id: 'tower', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const TOWER_DICT = {
    pl: {
      'twr.currency': 'Waluta stawki',
      'twr.bet': 'Stawka',
      'twr.difficulty': 'Poziom trudności',
      'twr.diffEasy': 'Łatwy (3/4)',
      'twr.diffMedium': 'Średni (2/3)',
      'twr.diffHard': 'Trudny (1/2)',
      'twr.diffExtreme': 'Ekstremalny (1/3)',
      'twr.floorLabel': 'Piętro',
      'twr.currentMult': 'Aktualny mnożnik',
      'twr.nextMult': 'Następne piętro',
      'twr.btnStart': 'Wejdź do wieży',
      'twr.btnStartHold': 'Przytrzymaj, aby zagrać',
      'twr.btnCashout': 'Wypłać {amount}',
      'twr.btnRandom': 'Losowe pole (R)',
      'twr.resumed': 'Wznowiono aktywną wspinaczkę',
      'twr.winBanner': 'Wypłacono +{payout} ({mult}×) z piętra {floor}!',
      'twr.topBanner': 'SZCZYT ZDOBYTY! Wygrana +{payout} ({mult}×)!',
      'twr.trapBanner': 'Pułapka na piętrze {floor} — stawka utracona.',
      'twr.recent': 'Ostatnie próby',
      'twr.noRecent': 'Brak rozegranych rund w tej sesji.',
      'twr.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'twr.rulesHint': 'Wybierz jedno pole na podświetlonym piętrze. Możesz wypłacić wygraną po każdym bezpiecznym kroku.'
    },
    en: {
      'twr.currency': 'Bet currency',
      'twr.bet': 'Stake',
      'twr.difficulty': 'Difficulty',
      'twr.diffEasy': 'Easy (3/4)',
      'twr.diffMedium': 'Medium (2/3)',
      'twr.diffHard': 'Hard (1/2)',
      'twr.diffExtreme': 'Extreme (1/3)',
      'twr.floorLabel': 'Floor',
      'twr.currentMult': 'Current multiplier',
      'twr.nextMult': 'Next floor',
      'twr.btnStart': 'Enter tower',
      'twr.btnStartHold': 'Hold to enter',
      'twr.btnCashout': 'Cash out {amount}',
      'twr.btnRandom': 'Random tile (R)',
      'twr.resumed': 'Active Tower climb resumed',
      'twr.winBanner': 'Cashed out +{payout} ({mult}×) at floor {floor}!',
      'twr.topBanner': 'SUMMIT REACHED! Won +{payout} ({mult}×)!',
      'twr.trapBanner': 'Hit a trap on floor {floor} — stake lost.',
      'twr.recent': 'Recent climbs',
      'twr.noRecent': 'No climbs played in this session yet.',
      'twr.minBetErr': 'Minimum bet for {cur} is {min}.',
      'twr.rulesHint': 'Pick one tile on the highlighted floor. Cash out anytime after a safe step.'
    },
    es: {
      'twr.currency': 'Moneda de apuesta',
      'twr.bet': 'Apuesta',
      'twr.difficulty': 'Dificultad',
      'twr.diffEasy': 'Fácil (3/4)',
      'twr.diffMedium': 'Medio (2/3)',
      'twr.diffHard': 'Difícil (1/2)',
      'twr.diffExtreme': 'Extremo (1/3)',
      'twr.floorLabel': 'Piso',
      'twr.currentMult': 'Multiplicador actual',
      'twr.nextMult': 'Siguiente piso',
      'twr.btnStart': 'Entrar en la torre',
      'twr.btnStartHold': 'Mantén para entrar',
      'twr.btnCashout': 'Retirar {amount}',
      'twr.btnRandom': 'Casilla aleatoria (R)',
      'twr.resumed': 'Escalada activa reanudada',
      'twr.winBanner': '¡Retiraste +{payout} ({mult}×) en el piso {floor}!',
      'twr.topBanner': '¡CIMA ALCANZADA! Ganaste +{payout} ({mult}×)!',
      'twr.trapBanner': 'Trampa en el piso {floor} — apuesta perdida.',
      'twr.recent': 'Intentos recientes',
      'twr.noRecent': 'Sin partidas en esta sesión.',
      'twr.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'twr.rulesHint': 'Elige una casilla en el piso iluminado. Retira en cualquier momento.'
    }
  };

  const DIFFICULTIES = Object.freeze([
    { id: 'easy',    labelKey: 'twr.diffEasy',    floors: 8, cols: 4, traps: 1 },
    { id: 'medium',  labelKey: 'twr.diffMedium',  floors: 8, cols: 3, traps: 1 },
    { id: 'hard',    labelKey: 'twr.diffHard',    floors: 8, cols: 2, traps: 1 },
    { id: 'extreme', labelKey: 'twr.diffExtreme', floors: 7, cols: 3, traps: 2 }
  ]);

  function injectModuleStyles() {
    if (document.getElementById('vaultModTowerStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModTowerStyles';
    style.textContent = `
      .vtw-sidebar {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vtw-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vtw-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }
      .vtw-diff-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }
      .vtw-diff-btn {
        padding: 8px 6px;
        border-radius: 9px;
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid var(--v-border);
        color: var(--v-text-secondary);
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .vtw-diff-btn:hover:not(:disabled) {
        border-color: var(--v-border-hover);
        color: var(--v-text);
      }
      .vtw-diff-btn.active {
        background: var(--v-accent);
        border-color: var(--v-accent);
        color: var(--v-accent-contrast);
      }
      .vtw-diff-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .vtw-hud {
        width: min(470px, 100%);
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .vtw-hud-cell {
        padding: 10px 8px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .vtw-hud-cell span {
        font-size: 0.66rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vtw-hud-cell strong {
        font-size: 0.98rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      .vtw-tower {
        width: min(470px, 100%);
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .vtw-row {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr);
        gap: 8px;
        align-items: center;
        padding: 4px 6px;
        border-radius: 11px;
        border: 1px solid transparent;
        transition: background 0.16s ease, border-color 0.16s ease;
      }
      .vtw-row.is-active-row {
        background: rgba(56, 189, 248, 0.09);
        border-color: rgba(56, 189, 248, 0.45);
      }
      .vtw-row-mult {
        font-size: 0.76rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: var(--v-text-muted);
        text-align: right;
        padding-right: 4px;
      }
      .vtw-row.is-active-row .vtw-row-mult {
        color: var(--v-accent);
      }
      .vtw-row.is-passed-row .vtw-row-mult {
        color: var(--v-ok);
      }
      .vtw-cells {
        display: grid;
        gap: 7px;
      }
      .vtw-tile {
        height: 44px;
        border-radius: 9px;
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.055), rgba(14, 18, 28, 0.95));
        border: 1px solid var(--v-border-strong);
        color: var(--v-text-muted);
        font-family: inherit;
        font-size: 1.05rem;
        font-weight: 800;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: transform 0.14s var(--v-ease), border-color 0.16s ease, background 0.16s ease;
      }
      .vtw-tile:hover:not(:disabled) {
        transform: translateY(-2px);
        border-color: var(--v-accent);
        background: linear-gradient(160deg, rgba(56, 189, 248, 0.2), rgba(18, 26, 40, 0.98));
        color: #ffffff;
      }
      .vtw-tile:disabled {
        cursor: default;
      }
      .vtw-tile.is-safe {
        background: rgba(52, 211, 153, 0.2);
        border-color: rgba(52, 211, 153, 0.72);
        color: #34d399;
        text-shadow: 0 0 12px rgba(52, 211, 153, 0.8);
      }
      .vtw-tile.is-trap-hit {
        background: rgba(248, 113, 113, 0.3);
        border-color: rgba(248, 113, 113, 0.88);
        color: #f87171;
      }
      .vtw-tile.is-reveal-trap {
        background: rgba(248, 113, 113, 0.09);
        border-color: rgba(248, 113, 113, 0.32);
        color: rgba(248, 113, 113, 0.76);
      }
      .vtw-tile.is-reveal-safe {
        background: rgba(52, 211, 153, 0.05);
        border-color: rgba(52, 211, 153, 0.16);
        color: rgba(52, 211, 153, 0.42);
      }

      .vtw-banner {
        width: min(470px, 100%);
        padding: 11px 14px;
        border-radius: 10px;
        font-size: 0.86rem;
        font-weight: 700;
        text-align: center;
      }
      .vtw-banner.is-win { background: rgba(52, 211, 153, 0.13); border: 1px solid rgba(52, 211, 153, 0.45); color: var(--v-ok); }
      .vtw-banner.is-lose { background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: var(--v-danger); }
      .vtw-banner.is-info { background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.42); color: var(--v-warn); }

      .vtw-recent-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .vtw-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.73rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vtw-pill.is-win { color: var(--v-ok); background: rgba(52, 211, 153, 0.1); border-color: rgba(52, 211, 153, 0.35); }
      .vtw-pill.is-lose { color: var(--v-danger); background: rgba(248, 113, 113, 0.09); border-color: rgba(248, 113, 113, 0.32); }

      @media (max-width: 600px) {
        .vtw-row {
          grid-template-columns: 54px minmax(0, 1fr);
          gap: 6px;
          padding: 3px 4px;
        }
        .vtw-tile {
          height: 40px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createTowerModule() {
    let V = null;
    let rootEl = null;

    const HOUSE_EDGE = 0.06;
    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CURRENCY = { MC: 10, CR: 1, NV: 1 };

    let currency = 'MC';
    let betAmount = 50;
    let difficultyId = 'medium';

    let activeSession = null;
    let resumedNotice = false;
    let lastRound = null;
    let recentRounds = [];

    let unsubs = [];
    let keydownHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CURRENCY[cur] || 1;
    }

    function getDiff(id) {
      return DIFFICULTIES.find((d) => d.id === (id || difficultyId)) || DIFFICULTIES[1];
    }

    function getMultForFloor(cols, traps, floorStep) {
      if (floorStep <= 0) return 1.00;
      return V.Rng.calculateTowerMultiplier(cols, traps, floorStep, HOUSE_EDGE);
    }

    function shouldRequireHold() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      return betMc >= 1000 || (bal > 0 && betAmount >= bal * 0.4);
    }

    function startRound() {
      if (activeSession || V.State.isTabLocked()) return;
      const s = V.State.getState();
      if (s && s.activeSession && s.activeSession.game !== 'tower') {
        V.toast(V.errorMessage('ACTIVE_SESSION'), 'error');
        return;
      }

      const minBet = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minBet) {
        V.toast(V.t('twr.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minBet) }), 'error');
        return;
      }
      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const diff = getDiff();
      const board = V.Rng.generateTowerBoard(diff.floors, diff.cols, diff.traps);

      const session = {
        game: 'tower',
        sessionId: V.Rng.generateUid('twr'),
        currency,
        bet: cleanBet,
        difficultyId: diff.id,
        floors: board.floors,
        cols: board.cols,
        traps: board.trapsPerFloor,
        trapRows: board.trapRows,
        pickedCols: [],
        startedAt: Date.now()
      };

      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        reason: 'tower_start',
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
      lastRound = null;
      resumedNotice = false;
      if (V.Audio) V.Audio.playClick();
      renderAll();
    }

    function pickTile(floorIdx, colIdx, btnEl) {
      if (!activeSession || V.State.isTabLocked()) return;
      const currentFloor = activeSession.pickedCols.length;
      if (floorIdx !== currentFloor) return;
      if (colIdx < 0 || colIdx >= activeSession.cols) return;

      const trapCols = activeSession.trapRows[floorIdx] || [];
      const isTrap = trapCols.includes(colIdx);

      if (isTrap) {
        const finished = {
          won: false,
          topped: false,
          currency: activeSession.currency,
          bet: activeSession.bet,
          payout: 0,
          mult: 0,
          floorReached: floorIdx + 1,
          floors: activeSession.floors,
          cols: activeSession.cols,
          traps: activeSession.traps,
          trapRows: activeSession.trapRows.slice(),
          pickedCols: activeSession.pickedCols.slice(),
          hitFloor: floorIdx,
          hitCol: colIdx
        };

        const betMc = V.Economy.toMcValue(finished.currency, finished.bet);
        V.Economy.transact({
          xp: betMc >= 20 ? 3 : 0,
          statsDelta: { gamesPlayed: 1 },
          reason: 'tower_trap',
          immediate: true,
          backup: true,
          history: { type: 'tower', won: false, difficulty: activeSession.difficultyId, floor: floorIdx + 1 },
          onMutate: (st) => {
            st.activeSession = null;
            return true;
          }
        });

        activeSession = null;
        resumedNotice = false;
        lastRound = finished;
        pushRecent(finished);

        if (V.Audio && V.Audio.playMineBoom) V.Audio.playMineBoom();
        if (V.Fx && V.Fx.shake) V.Fx.shake(rootEl && rootEl.querySelector('#vtwStage'), 'medium');
        if (V.Fx && V.Fx.vibrate) V.Fx.vibrate([55, 30, 80]);
        renderAll();
        return;
      }

      const nextPicked = activeSession.pickedCols.concat(colIdx);
      if (nextPicked.length >= activeSession.floors) {
        activeSession.pickedCols = nextPicked;
        if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(nextPicked.length + 2);
        cashoutRound(true);
        return;
      }

      const mut = V.State.mutate((st) => {
        if (!st.activeSession || st.activeSession.game !== 'tower') return false;
        st.activeSession.pickedCols.push(colIdx);
        activeSession = st.activeSession;
        return true;
      }, { immediate: true, reason: 'tower_step' });

      if (!mut.ok) return;

      if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(activeSession.pickedCols.length);
      if (V.Fx && V.Fx.getAnimLevel() === 'full' && btnEl) {
        V.Fx.burst({ origin: btnEl, count: 14, colors: ['#34d399', '#38bdf8', '#ffffff'], shape: 'diamond' });
      }
      renderAll();
    }

    function pickRandomOnCurrentFloor() {
      if (!activeSession || V.State.isTabLocked()) return;
      const col = V.Rng.randomInt(0, activeSession.cols - 1);
      const fl = activeSession.pickedCols.length;
      const btn = rootEl && rootEl.querySelector(`.vtw-tile[data-fl="${fl}"][data-col="${col}"]`);
      pickTile(fl, col, btn);
    }

    function cashoutRound(isTop = false) {
      if (!activeSession || V.State.isTabLocked()) return;
      const floorStep = activeSession.pickedCols.length;
      if (floorStep <= 0) return;

      const mult = getMultForFloor(activeSession.cols, activeSession.traps, floorStep);
      const payout = Math.floor(activeSession.bet * mult);
      const finished = {
        won: true,
        topped: Boolean(isTop),
        currency: activeSession.currency,
        bet: activeSession.bet,
        payout,
        mult,
        floorReached: floorStep,
        floors: activeSession.floors,
        cols: activeSession.cols,
        traps: activeSession.traps,
        trapRows: activeSession.trapRows.slice(),
        pickedCols: activeSession.pickedCols.slice(),
        hitFloor: -1,
        hitCol: -1
      };

      const tx = V.Economy.transact({
        credit: payout > 0 ? { [finished.currency]: payout } : {},
        xp: Math.min(110, Math.max(6, Math.round(floorStep * 6 + mult * 2))),
        statsDelta: { gamesPlayed: 1 },
        reason: 'tower_cashout',
        immediate: true,
        backup: true,
        history: { type: 'tower', won: true, payout, mult, floor: floorStep, difficulty: activeSession.difficultyId },
        onMutate: (st) => {
          st.activeSession = null;
          return true;
        }
      });

      if (!tx.ok) {
        V.toast(V.errorMessage(tx.errorCode, tx), 'error');
        return;
      }

      activeSession = null;
      resumedNotice = false;
      lastRound = finished;
      pushRecent(finished);

      const stage = rootEl && rootEl.querySelector('#vtwStage');
      if (isTop || mult >= 10) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('legendary', 'gold');
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity('legendary', 'gold', stage);
      } else {
        if (V.Audio && V.Audio.playSell) V.Audio.playSell();
        if (V.Fx && V.Fx.burst) V.Fx.burst({ origin: stage, count: 22, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'diamond' });
      }
      renderAll();
    }

    function pushRecent(r) {
      recentRounds.unshift(r);
      if (recentRounds.length > 10) recentRounds.pop();
    }

    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vtw-sidebar" id="vtwControlsBox"></div>
          <div class="v-stage" id="vtwStage" style="padding:16px 14px;">
            <div class="vtw-hud" id="vtwHud"></div>
            <div class="vtw-tower" id="vtwTower"></div>
            <div id="vtwBannerHost" style="width:100%;display:flex;justify-content:center;"></div>
          </div>
        </div>
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('twr.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('twr.rulesHint'))}</span>
          </div>
          <div class="vtw-recent-list" id="vtwRecentList"></div>
        </div>
      `;
      renderAll();
      bindEvents();
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vtwControlsBox');
      if (!box) return;

      const playing = Boolean(activeSession);
      const curCode = playing ? activeSession.currency : currency;
      const curBet = playing ? activeSession.bet : betAmount;
      const curDiffId = playing ? activeSession.difficultyId : difficultyId;
      const bal = V.Economy.getBalance(curCode);
      const shortCur = V.t(`currency.${curCode}.short`);

      const curBtns = ALLOWED_CURRENCIES.map((code) => {
        const active = code === curCode;
        const cDef = V.Catalog.CURRENCIES[code];
        return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vtw-cur="${code}" style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${playing ? 'disabled' : ''}>${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      const diffBtns = DIFFICULTIES.map((d) => `
        <button type="button" class="vtw-diff-btn ${curDiffId === d.id ? 'active' : ''}" data-vtw-diff="${d.id}" ${playing ? 'disabled' : ''}>
          ${V.escapeHtml(V.t(d.labelKey))}
        </button>
      `).join('');

      let actionHtml = '';
      if (playing) {
        const steps = activeSession.pickedCols.length;
        const mult = getMultForFloor(activeSession.cols, activeSession.traps, steps);
        const payout = Math.floor(activeSession.bet * mult);
        const pStr = `${V.formatNumber(payout)} ${shortCur}`;
        actionHtml = `
          <button type="button" class="v-btn v-btn-ok" id="vtwCashoutBtn" style="width:100%;padding:12px;" ${steps > 0 && !V.State.isTabLocked() ? '' : 'disabled'}>
            ${V.escapeHtml(steps > 0 ? V.t('twr.btnCashout', { amount: pStr }) : V.t('twr.btnCashout', { amount: '0 ' + shortCur }))}
          </button>
          <button type="button" class="v-btn v-btn-secondary" id="vtwRandomBtn" style="width:100%;" ${V.State.isTabLocked() ? 'disabled' : ''}>
            ${V.escapeHtml(V.t('twr.btnRandom'))}
          </button>
        `;
      } else {
        const minB = getMinBet(curCode);
        const affordable = curBet >= minB && bal >= curBet && !V.State.isTabLocked();
        const reqHold = affordable && shouldRequireHold();
        actionHtml = `
          <button type="button"
            class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
            id="vtwStartBtn"
            style="width:100%;padding:12px;"
            ${reqHold ? 'data-hold-ms="850"' : ''}
            ${affordable ? '' : 'disabled'}>
            <span>${V.escapeHtml(reqHold ? V.t('twr.btnStartHold') : V.t('twr.btnStart'))}</span>
          </button>
        `;
      }

      box.innerHTML = `
        <div class="vtw-field">
          <div class="vtw-field-head">
            <span>${V.escapeHtml(V.t('twr.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curBtns}</div>
        </div>
        <div class="vtw-field">
          <div class="vtw-field-head">
            <span>${V.escapeHtml(V.t('twr.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(curCode, curBet))} MC</span>
          </div>
          <input type="number" id="vtwBetInput" class="v-input" min="${getMinBet(curCode)}" step="1" value="${curBet}" ${playing ? 'disabled' : ''} />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vtw-betmod="half" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vtw-betmod="double" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vtw-betmod="q25" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vtw-betmod="max" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>MAX</button>
          </div>
        </div>
        <div class="vtw-field">
          <div class="vtw-field-head"><span>${V.escapeHtml(V.t('twr.difficulty'))}</span></div>
          <div class="vtw-diff-grid">${diffBtns}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">${actionHtml}</div>
      `;
    }

    function renderHud() {
      const hud = rootEl && rootEl.querySelector('#vtwHud');
      if (!hud) return;
      const diff = getDiff();
      const floors = activeSession ? activeSession.floors : diff.floors;
      const cols = activeSession ? activeSession.cols : diff.cols;
      const traps = activeSession ? activeSession.traps : diff.traps;
      const step = activeSession ? activeSession.pickedCols.length : 0;
      const curMult = activeSession ? getMultForFloor(cols, traps, step) : (lastRound && lastRound.won ? lastRound.mult : 1.00);
      const nextMult = step < floors ? getMultForFloor(cols, traps, step + 1) : 0;

      hud.innerHTML = `
        <div class="vtw-hud-cell">
          <span>${V.escapeHtml(V.t('twr.floorLabel'))}</span>
          <strong>${activeSession ? `${step} / ${floors}` : `0 / ${floors}`}</strong>
        </div>
        <div class="vtw-hud-cell">
          <span>${V.escapeHtml(V.t('twr.currentMult'))}</span>
          <strong style="color:${curMult > 1 ? 'var(--v-ok)' : 'var(--v-text)'};">${curMult.toFixed(2)}×</strong>
        </div>
        <div class="vtw-hud-cell">
          <span>${V.escapeHtml(V.t('twr.nextMult'))}</span>
          <strong style="color:var(--v-accent);">${nextMult > 0 ? `${nextMult.toFixed(2)}×` : '—'}</strong>
        </div>
      `;
    }

    function renderTower() {
      const tower = rootEl && rootEl.querySelector('#vtwTower');
      if (!tower) return;

      const playing = Boolean(activeSession);
      const diff = getDiff();
      const floors = playing ? activeSession.floors : (lastRound ? lastRound.floors : diff.floors);
      const cols = playing ? activeSession.cols : (lastRound ? lastRound.cols : diff.cols);
      const traps = playing ? activeSession.traps : (lastRound ? lastRound.traps : diff.traps);
      const pickedCols = playing ? activeSession.pickedCols : (lastRound ? lastRound.pickedCols : []);
      const activeFloor = playing ? pickedCols.length : -1;

      const rowsHtml = [];
      for (let fl = floors - 1; fl >= 0; fl--) {
        const mult = getMultForFloor(cols, traps, fl + 1);
        const isActiveRow = playing && fl === activeFloor;
        const isPassedRow = fl < pickedCols.length;
        const rowCls = `vtw-row ${isActiveRow ? 'is-active-row' : ''} ${isPassedRow ? 'is-passed-row' : ''}`;
        const trapSet = !playing && lastRound ? new Set(lastRound.trapRows[fl] || []) : null;

        const cellsHtml = [];
        for (let c = 0; c < cols; c++) {
          let cls = 'vtw-tile';
          let sym = isActiveRow ? '▲' : '';
          let disabled = !isActiveRow || V.State.isTabLocked();

          if (playing) {
            if (isPassedRow && pickedCols[fl] === c) {
              cls += ' is-safe';
              sym = '◆';
            }
          } else if (lastRound) {
            disabled = true;
            if (lastRound.hitFloor === fl && lastRound.hitCol === c) {
              cls += ' is-trap-hit';
              sym = '✕';
            } else if (isPassedRow && pickedCols[fl] === c) {
              cls += ' is-safe';
              sym = '◆';
            } else if (trapSet && trapSet.has(c)) {
              cls += ' is-reveal-trap';
              sym = '▲';
            } else {
              cls += ' is-reveal-safe';
              sym = '◇';
            }
          }

          cellsHtml.push(`
            <button type="button" class="${cls}" data-fl="${fl}" data-col="${c}" ${disabled ? 'disabled' : ''}>
              ${sym}
            </button>
          `);
        }

        const multLabel = mult >= 100 ? `${Math.round(mult)}×` : `${mult.toFixed(2)}×`;
        rowsHtml.push(`
          <div class="${rowCls}">
            <div class="vtw-row-mult">${multLabel}</div>
            <div class="vtw-cells" style="grid-template-columns:repeat(${cols},minmax(0,1fr));">${cellsHtml.join('')}</div>
          </div>
        `);
      }

      tower.innerHTML = rowsHtml.join('');
    }

    function renderBanner() {
      const host = rootEl && rootEl.querySelector('#vtwBannerHost');
      if (!host) return;

      if (activeSession && resumedNotice) {
        host.innerHTML = `<div class="vtw-banner is-info">${V.escapeHtml(V.t('twr.resumed'))}</div>`;
      } else if (!activeSession && lastRound) {
        if (lastRound.won) {
          const pStr = `${V.formatNumber(lastRound.payout)} ${V.t(`currency.${lastRound.currency}.short`)}`;
          const key = lastRound.topped ? 'twr.topBanner' : 'twr.winBanner';
          host.innerHTML = `<div class="vtw-banner is-win">${V.escapeHtml(V.t(key, { payout: pStr, mult: lastRound.mult.toFixed(2), floor: lastRound.floorReached }))}</div>`;
        } else {
          host.innerHTML = `<div class="vtw-banner is-lose">${V.escapeHtml(V.t('twr.trapBanner', { floor: lastRound.floorReached }))}</div>`;
        }
      } else {
        host.innerHTML = '';
      }
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vtwRecentList');
      if (!list) return;
      if (!recentRounds.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('twr.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentRounds.map((r) => {
        const sc = V.t(`currency.${r.currency}.short`);
        const txt = r.won
          ? `${r.mult.toFixed(2)}× (+${V.formatCompact(r.payout)} ${sc})`
          : `P${r.floorReached} (-${V.formatCompact(r.bet)} ${sc})`;
        return `<span class="vtw-pill ${r.won ? 'is-win' : 'is-lose'}">${V.escapeHtml(txt)}</span>`;
      }).join('');
    }

    function renderAll() {
      renderControls();
      renderHud();
      renderTower();
      renderBanner();
      renderRecent();
    }

    function bindEvents() {
      if (!rootEl) return;

      const ctrl = rootEl.querySelector('#vtwControlsBox');
      if (ctrl) {
        ctrl.addEventListener('click', (e) => {
          const curBtn = e.target.closest('[data-vtw-cur]');
          if (curBtn && !activeSession) {
            currency = curBtn.dataset.vtwCur;
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
            if (V.Audio) V.Audio.playClick();
            renderAll();
            return;
          }
          const modBtn = e.target.closest('[data-vtw-betmod]');
          if (modBtn && !activeSession) {
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const act = modBtn.dataset.vtwBetmod;
            if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
            else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
            else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
            else if (act === 'max') betAmount = Math.max(minB, bal);
            if (V.Audio) V.Audio.playClick();
            renderControls();
            return;
          }
          const diffBtn = e.target.closest('[data-vtw-diff]');
          if (diffBtn && !activeSession) {
            difficultyId = diffBtn.dataset.vtwDiff;
            lastRound = null;
            if (V.Audio) V.Audio.playClick();
            renderAll();
            return;
          }
          const stBtn = e.target.closest('#vtwStartBtn');
          if (stBtn && !stBtn.disabled && !stBtn.hasAttribute('data-hold-ms')) {
            startRound();
            return;
          }
          if (e.target.closest('#vtwCashoutBtn')) {
            cashoutRound(false);
            return;
          }
          if (e.target.closest('#vtwRandomBtn')) {
            pickRandomOnCurrentFloor();
          }
        });

        ctrl.addEventListener('vault:holdconfirm', (e) => {
          const stBtn = e.target.closest('#vtwStartBtn');
          if (stBtn && !stBtn.disabled) startRound();
        });

        ctrl.addEventListener('input', (e) => {
          if (activeSession || !e.target || e.target.id !== 'vtwBetInput') return;
          betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const stBtn = ctrl.querySelector('#vtwStartBtn');
          if (stBtn) stBtn.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
        });

        ctrl.addEventListener('change', (e) => {
          if (activeSession || !e.target || e.target.id !== 'vtwBetInput') return;
          betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
          renderControls();
        });
      }

      const tower = rootEl.querySelector('#vtwTower');
      if (tower) {
        tower.addEventListener('click', (e) => {
          const tile = e.target.closest('.vtw-tile');
          if (!tile || tile.disabled) return;
          pickTile(Number(tile.dataset.fl), Number(tile.dataset.col), tile);
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      const existing = V.getActiveSession('tower');
      if (existing && Array.isArray(existing.trapRows)) {
        activeSession = existing;
        currency = existing.currency || 'MC';
        betAmount = existing.bet || 50;
        difficultyId = existing.difficultyId || 'medium';
        resumedNotice = true;
        lastRound = null;
      } else {
        activeSession = null;
        resumedNotice = false;
        lastRound = null;
      }

      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (!activeSession) renderControls();
      }));

      keydownHandler = (e) => {
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (e.code === 'KeyR' && activeSession) {
          e.preventDefault();
          pickRandomOnCurrentFloor();
        }
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (keydownHandler) {
        document.removeEventListener('keydown', keydownHandler);
        keydownHandler = null;
      }
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      renderLayout();
    }

    return {
      id: 'tower',
      category: 'games',
      order: 55,
      icon: '▲',
      titleKey: 'games.tower',
      descKey: 'ui.moduleDesc.tower',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(TOWER_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, TOWER_DICT[lang]);
    });
    vault.registerGame(createTowerModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
