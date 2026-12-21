/* ==========================================================================
   MECEPY VAULT v2 — Moduł Mines (Saper 5×5, ochrona sesji F5, Hold-to-Confirm)
   Rejestracja: window.MecepyVault.registerGame({ id: 'mines', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const MINES_DICT = {
    pl: {
      'mn.currency': 'Waluta stawki',
      'mn.bet': 'Stawka',
      'mn.minesCount': 'Liczba min (1–24)',
      'mn.currentMult': 'Mnożnik',
      'mn.nextMult': 'Następne pole',
      'mn.gemsLeft': 'Bezpieczne pola',
      'mn.btnStart': 'Rozpocznij rundę',
      'mn.btnStartHold': 'Przytrzymaj, aby zagrać',
      'mn.btnCashout': 'Wypłać {amount}',
      'mn.btnRandom': 'Losowe pole (R)',
      'mn.resumed': 'Wznowiono aktywną planszę Mines',
      'mn.winBanner': 'Wypłacono +{payout} ({mult}×)!',
      'mn.clearBanner': 'PLANSZA WYCZYSZCZONA! Wygrana +{payout} ({mult}×)!',
      'mn.boomBanner': 'Mina! Stawka została utracona.',
      'mn.recent': 'Ostatnie rundy',
      'mn.noRecent': 'Brak rozegranych rund w tej sesji.',
      'mn.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'mn.hint': 'Odsłaniaj pola 5×5 unikając min. Wypłać wygraną w dowolnym momencie (klawisz R: losowe pole).'
    },
    en: {
      'mn.currency': 'Bet currency',
      'mn.bet': 'Stake',
      'mn.minesCount': 'Mines count (1–24)',
      'mn.currentMult': 'Multiplier',
      'mn.nextMult': 'Next tile',
      'mn.gemsLeft': 'Safe tiles left',
      'mn.btnStart': 'Start round',
      'mn.btnStartHold': 'Hold to start',
      'mn.btnCashout': 'Cash out {amount}',
      'mn.btnRandom': 'Random tile (R)',
      'mn.resumed': 'Active Mines board resumed',
      'mn.winBanner': 'Cashed out +{payout} ({mult}×)!',
      'mn.clearBanner': 'BOARD CLEARED! Won +{payout} ({mult}×)!',
      'mn.boomBanner': 'Hit a mine! Stake lost.',
      'mn.recent': 'Recent rounds',
      'mn.noRecent': 'No rounds played in this session yet.',
      'mn.minBetErr': 'Minimum bet for {cur} is {min}.',
      'mn.hint': 'Reveal safe tiles on the 5×5 board. Cash out anytime (R key: random tile).'
    },
    es: {
      'mn.currency': 'Moneda de apuesta',
      'mn.bet': 'Apuesta',
      'mn.minesCount': 'Número de minas (1–24)',
      'mn.currentMult': 'Multiplicador',
      'mn.nextMult': 'Siguiente casilla',
      'mn.gemsLeft': 'Casillas seguras',
      'mn.btnStart': 'Empezar ronda',
      'mn.btnStartHold': 'Mantén para empezar',
      'mn.btnCashout': 'Retirar {amount}',
      'mn.btnRandom': 'Casilla aleatoria (R)',
      'mn.resumed': 'Tablero activo de Minas reanudado',
      'mn.winBanner': '¡Retiraste +{payout} ({mult}×)!',
      'mn.clearBanner': '¡TABLERO COMPLETADO! Ganaste +{payout} ({mult}×)!',
      'mn.boomBanner': '¡Mina! Apuesta perdida.',
      'mn.recent': 'Rondas recientes',
      'mn.noRecent': 'Sin rondas en esta sesión.',
      'mn.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'mn.hint': 'Descubre casillas seguras en el tablero 5×5 y retira antes de pisar una mina.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModMinesStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModMinesStyles';
    style.textContent = `
      .vmn-sidebar { display: flex; flex-direction: column; gap: 12px; }
      .vmn-field { display: flex; flex-direction: column; gap: 6px; }
      .vmn-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }
      .vmn-presets {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 5px;
      }
      .vmn-preset-btn {
        padding: 6px 4px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid var(--v-border);
        color: var(--v-text-secondary);
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .vmn-preset-btn:hover:not(:disabled) { border-color: var(--v-border-hover); color: var(--v-text); }
      .vmn-preset-btn.active { background: var(--v-accent); border-color: var(--v-accent); color: var(--v-accent-contrast); }
      .vmn-preset-btn:disabled { opacity: 0.45; cursor: not-allowed; }

      .vmn-hud {
        width: min(440px, 100%);
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .vmn-hud-cell {
        padding: 10px 8px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .vmn-hud-cell span {
        font-size: 0.65rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vmn-hud-cell strong {
        font-size: 1rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      .vmn-board {
        width: min(420px, 100%);
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 8px;
        padding: 12px;
        border-radius: 16px;
        background: linear-gradient(165deg, #171e2e 0%, #090d16 100%);
        border: 1.5px solid var(--v-border-strong);
        box-shadow: 0 22px 44px -22px rgba(0, 0, 0, 0.95);
      }
      .vmn-tile {
        aspect-ratio: 1 / 1;
        border-radius: 10px;
        background: linear-gradient(160deg, #232d42 0%, #111726 100%);
        border: 1.5px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 4px 0 rgba(0, 0, 0, 0.45);
        color: var(--v-text-muted);
        font-family: inherit;
        font-size: 1.2rem;
        font-weight: 800;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: transform 0.14s var(--v-ease), border-color 0.15s ease, background 0.15s ease;
      }
      .vmn-tile:hover:not(:disabled) {
        transform: translateY(-2px);
        border-color: var(--v-accent);
        background: linear-gradient(160deg, rgba(56, 189, 248, 0.22), #151e30);
      }
      .vmn-tile:disabled { cursor: default; }
      .vmn-tile.is-safe {
        background: radial-gradient(circle at 50% 35%, rgba(52, 211, 153, 0.3), rgba(9, 26, 20, 0.96));
        border-color: rgba(52, 211, 153, 0.78);
        color: #34d399;
        box-shadow: 0 1px 0 rgba(0, 0, 0, 0.4), inset 0 0 18px rgba(52, 211, 153, 0.22);
        transform: translateY(1px);
      }
      .vmn-tile.is-mine-hit {
        background: radial-gradient(circle at 50% 35%, rgba(248, 113, 113, 0.4), rgba(34, 9, 14, 0.96));
        border-color: rgba(248, 113, 113, 0.9);
        color: #f87171;
        box-shadow: 0 0 22px -6px rgba(248, 113, 113, 0.8);
      }
      .vmn-tile.is-reveal-mine {
        background: rgba(248, 113, 113, 0.1);
        border-color: rgba(248, 113, 113, 0.35);
        color: rgba(248, 113, 113, 0.8);
        box-shadow: none;
        opacity: 0.8;
      }
      .vmn-tile.is-reveal-safe {
        background: rgba(52, 211, 153, 0.05);
        border-color: rgba(52, 211, 153, 0.18);
        color: rgba(52, 211, 153, 0.45);
        box-shadow: none;
        opacity: 0.65;
      }

      .vmn-banner {
        width: min(420px, 100%);
        padding: 11px 14px;
        border-radius: 10px;
        font-size: 0.85rem;
        font-weight: 700;
        text-align: center;
      }
      .vmn-banner.is-win { background: rgba(52, 211, 153, 0.13); border: 1px solid rgba(52, 211, 153, 0.45); color: var(--v-ok); }
      .vmn-banner.is-lose { background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: var(--v-danger); }
      .vmn-banner.is-info { background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.42); color: var(--v-warn); }

      .vmn-recent { display: flex; flex-wrap: wrap; gap: 6px; }
      .vmn-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vmn-pill.is-win { color: var(--v-ok); background: rgba(52, 211, 153, 0.1); border-color: rgba(52, 211, 153, 0.35); }
      .vmn-pill.is-lose { color: var(--v-danger); background: rgba(248, 113, 113, 0.09); border-color: rgba(248, 113, 113, 0.32); }

      @media (max-width: 560px) {
        .vmn-board { gap: 6px; padding: 9px; }
        .vmn-tile { font-size: 1rem; border-radius: 8px; }
      }
    `;
    document.head.appendChild(style);
  }

  function createMinesModule() {
    let V = null;
    let rootEl = null;

    const BOARD_SIZE = 25;
    const HOUSE_EDGE = 0.06;
    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CUR = { MC: 10, CR: 1, NV: 1 };
    const MINE_PRESETS = [1, 3, 5, 10, 15, 20];

    let currency = 'MC';
    let betAmount = 50;
    let mineCount = 3;

    let activeSession = null;
    let resumedNotice = false;
    let lastRound = null;
    let recentRounds = [];

    let unsubs = [];
    let keydownHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CUR[cur] || 1;
    }

    function getCurrentMult(sess) {
      if (!sess || !sess.revealed || !sess.revealed.length) return 1.00;
      return V.Rng.calculateMinesMultiplier(sess.boardSize || BOARD_SIZE, sess.mineCount, sess.revealed.length, HOUSE_EDGE);
    }

    function getNextMult(sess) {
      const mCnt = sess ? sess.mineCount : mineCount;
      const bSize = sess ? (sess.boardSize || BOARD_SIZE) : BOARD_SIZE;
      const nextStep = (sess && sess.revealed ? sess.revealed.length : 0) + 1;
      if (nextStep > bSize - mCnt) return 0;
      return V.Rng.calculateMinesMultiplier(bSize, mCnt, nextStep, HOUSE_EDGE);
    }

    function shouldRequireHold() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      return betMc >= 1000 || (bal > 0 && betAmount >= bal * 0.4);
    }

    function startRound() {
      if (activeSession || V.State.isTabLocked()) return;
      const s = V.State.getState();
      if (s && s.activeSession && s.activeSession.game !== 'mines') {
        V.toast(V.errorMessage('ACTIVE_SESSION'), 'error');
        return;
      }

      const minB = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minB) {
        V.toast(V.t('mn.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minB) }), 'error');
        return;
      }
      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const cleanMines = Math.max(1, Math.min(24, Math.floor(Number(mineCount) || 3)));
      const gen = V.Rng.generateMinesBoard(BOARD_SIZE, cleanMines);

      const session = {
        game: 'mines',
        sessionId: V.Rng.generateUid('mns'),
        currency,
        bet: cleanBet,
        boardSize: BOARD_SIZE,
        mineCount: cleanMines,
        mineIndices: gen.mineIndices,
        revealed: [],
        startedAt: Date.now()
      };

      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        reason: 'mines_start',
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

    function revealTile(idx, btnEl) {
      if (!activeSession || V.State.isTabLocked()) return;
      const n = Math.floor(Number(idx));
      if (n < 0 || n >= BOARD_SIZE) return;
      if (activeSession.revealed.includes(n)) return;

      const isMine = activeSession.mineIndices.includes(n);

      if (isMine) {
        const finished = {
          won: false,
          cleared: false,
          currency: activeSession.currency,
          bet: activeSession.bet,
          payout: 0,
          mult: 0,
          mineIndices: activeSession.mineIndices.slice(),
          revealed: activeSession.revealed.slice(),
          hitMineIdx: n
        };

        const betMc = V.Economy.toMcValue(finished.currency, finished.bet);
        V.Economy.transact({
          xp: betMc >= 20 ? 3 : 0,
          statsDelta: { gamesPlayed: 1 },
          reason: 'mines_boom',
          immediate: true,
          backup: true,
          history: { type: 'mines', won: false, mines: activeSession.mineCount, hits: finished.revealed.length },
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
        if (V.Fx && V.Fx.shake) V.Fx.shake(rootEl && rootEl.querySelector('#vmnStage'), 'medium');
        if (V.Fx && V.Fx.vibrate) V.Fx.vibrate([65, 35, 90]);
        renderAll();
        return;
      }

      const nextRev = activeSession.revealed.concat(n);
      const maxSafe = BOARD_SIZE - activeSession.mineCount;

      if (nextRev.length >= maxSafe) {
        activeSession.revealed = nextRev;
        if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(Math.min(18, nextRev.length));
        cashoutRound(true);
        return;
      }

      const mut = V.State.mutate((st) => {
        if (!st.activeSession || st.activeSession.game !== 'mines') return false;
        if (!st.activeSession.revealed.includes(n)) st.activeSession.revealed.push(n);
        activeSession = st.activeSession;
        return true;
      }, { immediate: true, reason: 'mines_step' });

      if (!mut.ok) return;

      if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(Math.min(18, activeSession.revealed.length));
      if (V.Fx && V.Fx.getAnimLevel && V.Fx.getAnimLevel() === 'full' && btnEl) {
        V.Fx.burst({ origin: btnEl, count: 14, colors: ['#34d399', '#38bdf8', '#ffffff'], shape: 'diamond' });
      }
      renderAll();
    }

    function revealRandomTile() {
      if (!activeSession || V.State.isTabLocked()) return;
      const closed = [];
      for (let i = 0; i < BOARD_SIZE; i++) {
        if (!activeSession.revealed.includes(i)) closed.push(i);
      }
      if (!closed.length) return;
      const pick = V.Rng.pickOne(closed);
      const btn = rootEl && rootEl.querySelector(`.vmn-tile[data-vmn-idx="${pick}"]`);
      revealTile(pick, btn);
    }

    function cashoutRound(cleared = false) {
      if (!activeSession || V.State.isTabLocked()) return;
      if (!activeSession.revealed.length) return;

      const mult = getCurrentMult(activeSession);
      const payout = Math.floor(activeSession.bet * mult);
      const finished = {
        won: true,
        cleared: Boolean(cleared),
        currency: activeSession.currency,
        bet: activeSession.bet,
        payout,
        mult,
        mineIndices: activeSession.mineIndices.slice(),
        revealed: activeSession.revealed.slice(),
        hitMineIdx: -1
      };

      const tx = V.Economy.transact({
        credit: payout > 0 ? { [finished.currency]: payout } : {},
        xp: Math.min(120, Math.max(5, Math.round(finished.revealed.length * 4 + mult * 2))),
        statsDelta: { gamesPlayed: 1 },
        reason: 'mines_cashout',
        immediate: true,
        backup: true,
        history: { type: 'mines', won: true, payout, mult, mines: activeSession.mineCount, hits: finished.revealed.length },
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

      const stage = rootEl && rootEl.querySelector('#vmnStage');
      if (cleared || mult >= 8) {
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

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vmnControls');
      if (!box) return;

      const playing = Boolean(activeSession);
      const curCode = playing ? activeSession.currency : currency;
      const curBet = playing ? activeSession.bet : betAmount;
      const curMines = playing ? activeSession.mineCount : mineCount;
      const bal = V.Economy.getBalance(curCode);
      const shortCur = V.t(`currency.${curCode}.short`);

      const curBtns = ALLOWED_CURRENCIES.map((code) => {
        const active = code === curCode;
        const cDef = V.Catalog.CURRENCIES[code];
        return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vmn-cur="${code}" style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${playing ? 'disabled' : ''}>${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      const presetBtns = MINE_PRESETS.map((n) => (
        `<button type="button" class="vmn-preset-btn ${curMines === n ? 'active' : ''}" data-vmn-mines="${n}" ${playing ? 'disabled' : ''}>${n}</button>`
      )).join('');

      let actionHtml = '';
      if (playing) {
        const hits = activeSession.revealed.length;
        const payout = Math.floor(activeSession.bet * getCurrentMult(activeSession));
        const pStr = `${V.formatNumber(payout)} ${shortCur}`;
        actionHtml = `
          <button type="button" class="v-btn v-btn-ok" id="vmnCashoutBtn" style="width:100%;padding:12px;" ${hits > 0 && !V.State.isTabLocked() ? '' : 'disabled'}>
            ${V.escapeHtml(V.t('mn.btnCashout', { amount: hits > 0 ? pStr : `0 ${shortCur}` }))}
          </button>
          <button type="button" class="v-btn v-btn-secondary" id="vmnRandomBtn" style="width:100%;" ${V.State.isTabLocked() ? 'disabled' : ''}>
            ${V.escapeHtml(V.t('mn.btnRandom'))}
          </button>
        `;
      } else {
        const minB = getMinBet(curCode);
        const affordable = curBet >= minB && bal >= curBet && !V.State.isTabLocked();
        const reqHold = affordable && shouldRequireHold();
        actionHtml = `
          <button type="button"
            class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
            id="vmnStartBtn"
            style="width:100%;padding:12px;"
            ${reqHold ? 'data-hold-ms="850"' : ''}
            ${affordable ? '' : 'disabled'}>
            <span>${V.escapeHtml(reqHold ? V.t('mn.btnStartHold') : V.t('mn.btnStart'))}</span>
          </button>
        `;
      }

      box.innerHTML = `
        <div class="vmn-field">
          <div class="vmn-field-head">
            <span>${V.escapeHtml(V.t('mn.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curBtns}</div>
        </div>

        <div class="vmn-field">
          <div class="vmn-field-head">
            <span>${V.escapeHtml(V.t('mn.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(curCode, curBet))} MC</span>
          </div>
          <input type="number" id="vmnBetInp" class="v-input" min="${getMinBet(curCode)}" step="1" value="${curBet}" ${playing ? 'disabled' : ''} />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vmn-mod="half" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vmn-mod="double" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vmn-mod="q25" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vmn-mod="max" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>MAX</button>
          </div>
        </div>

        <div class="vmn-field">
          <div class="vmn-field-head">
            <span>${V.escapeHtml(V.t('mn.minesCount'))}</span>
            <strong style="color:var(--v-danger);">${curMines}</strong>
          </div>
          <input type="range" id="vmnMinesRange" class="v-range" min="1" max="24" step="1" value="${curMines}" ${playing ? 'disabled' : ''} />
          <div class="vmn-presets">${presetBtns}</div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">${actionHtml}</div>
      `;
    }

    function renderHud() {
      const hud = rootEl && rootEl.querySelector('#vmnHud');
      if (!hud) return;
      const curMult = activeSession ? getCurrentMult(activeSession) : (lastRound && lastRound.won ? lastRound.mult : 1.00);
      const nextMult = getNextMult(activeSession);
      const mCnt = activeSession ? activeSession.mineCount : mineCount;
      const safeTotal = BOARD_SIZE - mCnt;
      const safeLeft = Math.max(0, safeTotal - (activeSession ? activeSession.revealed.length : 0));

      hud.innerHTML = `
        <div class="vmn-hud-cell">
          <span>${V.escapeHtml(V.t('mn.currentMult'))}</span>
          <strong style="color:${curMult > 1 ? 'var(--v-ok)' : 'var(--v-text)'};">${curMult.toFixed(2)}×</strong>
        </div>
        <div class="vmn-hud-cell">
          <span>${V.escapeHtml(V.t('mn.nextMult'))}</span>
          <strong style="color:var(--v-accent);">${nextMult > 0 ? `${nextMult.toFixed(2)}×` : '—'}</strong>
        </div>
        <div class="vmn-hud-cell">
          <span>${V.escapeHtml(V.t('mn.gemsLeft'))}</span>
          <strong>${safeLeft} / ${safeTotal}</strong>
        </div>
      `;
    }

    function renderBoard() {
      const board = rootEl && rootEl.querySelector('#vmnBoard');
      if (!board) return;

      const playing = Boolean(activeSession);
      const revSet = new Set(playing ? activeSession.revealed : (lastRound ? lastRound.revealed : []));
      const mineSet = new Set(!playing && lastRound ? lastRound.mineIndices : []);
      const hitIdx = !playing && lastRound ? lastRound.hitMineIdx : -1;

      const cells = [];
      for (let i = 0; i < BOARD_SIZE; i++) {
        let cls = 'vmn-tile';
        let sym = '';
        let disabled = !playing || V.State.isTabLocked();

        if (playing) {
          if (revSet.has(i)) {
            cls += ' is-safe';
            sym = '◆';
            disabled = true;
          }
        } else if (lastRound) {
          disabled = true;
          if (i === hitIdx) {
            cls += ' is-mine-hit';
            sym = '✕';
          } else if (revSet.has(i)) {
            cls += ' is-safe';
            sym = '◆';
          } else if (mineSet.has(i)) {
            cls += ' is-reveal-mine';
            sym = '●';
          } else {
            cls += ' is-reveal-safe';
            sym = '◇';
          }
        }

        cells.push(`<button type="button" class="${cls}" data-vmn-idx="${i}" ${disabled ? 'disabled' : ''}>${sym}</button>`);
      }
      board.innerHTML = cells.join('');
    }

    function renderBanner() {
      const host = rootEl && rootEl.querySelector('#vmnBanner');
      if (!host) return;

      if (activeSession && resumedNotice) {
        host.innerHTML = `<div class="vmn-banner is-info">${V.escapeHtml(V.t('mn.resumed'))}</div>`;
      } else if (!activeSession && lastRound) {
        if (lastRound.won) {
          const pStr = `${V.formatNumber(lastRound.payout)} ${V.t(`currency.${lastRound.currency}.short`)}`;
          const key = lastRound.cleared ? 'mn.clearBanner' : 'mn.winBanner';
          host.innerHTML = `<div class="vmn-banner is-win">${V.escapeHtml(V.t(key, { payout: pStr, mult: lastRound.mult.toFixed(2) }))}</div>`;
        } else {
          host.innerHTML = `<div class="vmn-banner is-lose">${V.escapeHtml(V.t('mn.boomBanner'))}</div>`;
        }
      } else {
        host.innerHTML = '';
      }
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vmnRecent');
      if (!list) return;
      if (!recentRounds.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('mn.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentRounds.map((r) => {
        const sc = V.t(`currency.${r.currency}.short`);
        const txt = r.won
          ? `${r.mult.toFixed(2)}× (+${V.formatCompact(r.payout)} ${sc})`
          : `MINA (-${V.formatCompact(r.bet)} ${sc})`;
        return `<span class="vmn-pill ${r.won ? 'is-win' : 'is-lose'}">${V.escapeHtml(txt)}</span>`;
      }).join('');
    }

    function renderAll() {
      renderControls();
      renderHud();
      renderBoard();
      renderBanner();
      renderRecent();
    }

    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vmn-sidebar" id="vmnControls"></div>
          <div class="v-stage" id="vmnStage" style="padding:18px 14px;">
            <div class="vmn-hud" id="vmnHud"></div>
            <div class="vmn-board" id="vmnBoard"></div>
            <div id="vmnBanner" style="width:100%;display:flex;justify-content:center;"></div>
          </div>
        </div>
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('mn.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('mn.hint'))}</span>
          </div>
          <div class="vmn-recent" id="vmnRecent"></div>
        </div>
      `;
      renderAll();
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const ctrl = rootEl.querySelector('#vmnControls');
      if (ctrl) {
        ctrl.addEventListener('click', (e) => {
          const curBtn = e.target.closest('[data-vmn-cur]');
          if (curBtn && !activeSession) {
            currency = curBtn.dataset.vmnCur;
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
            if (V.Audio) V.Audio.playClick();
            renderAll();
            return;
          }
          const modBtn = e.target.closest('[data-vmn-mod]');
          if (modBtn && !activeSession) {
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const act = modBtn.dataset.vmnMod;
            if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
            else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
            else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
            else if (act === 'max') betAmount = Math.max(minB, bal);
            if (V.Audio) V.Audio.playClick();
            renderControls();
            return;
          }
          const pBtn = e.target.closest('[data-vmn-mines]');
          if (pBtn && !activeSession) {
            mineCount = Math.max(1, Math.min(24, Number(pBtn.dataset.vmnMines) || 3));
            lastRound = null;
            if (V.Audio) V.Audio.playClick();
            renderAll();
            return;
          }
          const stBtn = e.target.closest('#vmnStartBtn');
          if (stBtn && !stBtn.disabled && !stBtn.hasAttribute('data-hold-ms')) {
            startRound();
            return;
          }
          if (e.target.closest('#vmnCashoutBtn')) {
            cashoutRound(false);
            return;
          }
          if (e.target.closest('#vmnRandomBtn')) {
            revealRandomTile();
          }
        });

        ctrl.addEventListener('vault:holdconfirm', (e) => {
          const stBtn = e.target.closest('#vmnStartBtn');
          if (stBtn && !stBtn.disabled) startRound();
        });

        ctrl.addEventListener('input', (e) => {
          if (activeSession || !e.target) return;
          if (e.target.id === 'vmnBetInp') {
            betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const stBtn = ctrl.querySelector('#vmnStartBtn');
            if (stBtn) stBtn.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
          } else if (e.target.id === 'vmnMinesRange') {
            mineCount = Math.max(1, Math.min(24, Math.floor(Number(e.target.value) || 3)));
            const strong = e.target.previousElementSibling && e.target.previousElementSibling.querySelector('strong');
            if (strong) strong.textContent = String(mineCount);
            renderHud();
          }
        });

        ctrl.addEventListener('change', (e) => {
          if (activeSession || !e.target) return;
          if (e.target.id === 'vmnBetInp') {
            betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
            renderControls();
          } else if (e.target.id === 'vmnMinesRange') {
            renderAll();
          }
        });
      }

      const board = rootEl.querySelector('#vmnBoard');
      if (board) {
        board.addEventListener('click', (e) => {
          const tile = e.target.closest('[data-vmn-idx]');
          if (!tile || tile.disabled) return;
          revealTile(Number(tile.dataset.vmnIdx), tile);
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      const existing = V.getActiveSession('mines');
      if (existing && Array.isArray(existing.mineIndices)) {
        activeSession = existing;
        currency = existing.currency || 'MC';
        betAmount = existing.bet || 50;
        mineCount = existing.mineCount || 3;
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
          revealRandomTile();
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
      id: 'mines',
      category: 'games',
      order: 40,
      icon: '◈',
      titleKey: 'games.mines',
      descKey: 'ui.moduleDesc.mines',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(MINES_DICT).forEach((lang) => vault.I18n.registerDict(lang, MINES_DICT[lang]));
    vault.registerGame(createMinesModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
