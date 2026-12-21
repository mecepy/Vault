/* ==========================================================================
   MECEPY VAULT — Etap 5 (1/4): Moduł Mines (Saper 5×5 z ochroną sesji F5)
   Rejestracja: window.MecepyVault.registerGame({ id: 'mines', category: 'games' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const MINES_DICT = {
    pl: {
      'mines.currency': 'Waluta stawki',
      'mines.bet': 'Stawka',
      'mines.mineCount': 'Liczba min',
      'mines.gemsLeft': 'Pozostałe klejnoty',
      'mines.currentMult': 'Aktualny mnożnik',
      'mines.nextMult': 'Następne pole',
      'mines.nextChance': 'Szansa trafienia',
      'mines.currentPayout': 'Do wypłaty',
      'mines.btnStart': 'Rozpocznij grę',
      'mines.btnStartHold': 'Przytrzymaj, aby zagrać',
      'mines.btnCashout': 'Wypłać {amount}',
      'mines.btnPickRandom': 'Losowe pole (R)',
      'mines.resumed': 'Wznowiono aktywną rundę Mines',
      'mines.winBanner': 'Wypłacono +{payout} ({mult}×)!',
      'mines.perfectBanner': 'Plansza wyczyszczona! Wygrana +{payout} ({mult}×)!',
      'mines.boomBanner': 'Trafiono minę — stawka utracona.',
      'mines.pickFirst': 'Odkryj przynajmniej 1 bezpieczne pole, aby wypłacić.',
      'mines.zeroProfitWarn': 'Przy tej stawce wypłata jest równa stawce — odkryj kolejne pole dla zysku.',
      'mines.recent': 'Ostatnie rundy',
      'mines.noRecent': 'Brak rozegranych rund w tej sesji.',
      'mines.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'mines.rulesHint': 'Odkrywaj bezpieczne pola, aby podbijać mnożnik. Wypłać w dowolnym momencie przed trafieniem w minę.'
    },
    en: {
      'mines.currency': 'Bet currency',
      'mines.bet': 'Stake',
      'mines.mineCount': 'Mines count',
      'mines.gemsLeft': 'Gems left',
      'mines.currentMult': 'Current multiplier',
      'mines.nextMult': 'Next tile',
      'mines.nextChance': 'Hit chance',
      'mines.currentPayout': 'Cashout value',
      'mines.btnStart': 'Start game',
      'mines.btnStartHold': 'Hold to start',
      'mines.btnCashout': 'Cash out {amount}',
      'mines.btnPickRandom': 'Random tile (R)',
      'mines.resumed': 'Active Mines round resumed',
      'mines.winBanner': 'Cashed out +{payout} ({mult}×)!',
      'mines.perfectBanner': 'Board cleared! Won +{payout} ({mult}×)!',
      'mines.boomBanner': 'Hit a mine — stake lost.',
      'mines.pickFirst': 'Reveal at least 1 safe tile to cash out.',
      'mines.zeroProfitWarn': 'Payout equals stake at this step — reveal another tile for profit.',
      'mines.recent': 'Recent rounds',
      'mines.noRecent': 'No rounds played in this session yet.',
      'mines.minBetErr': 'Minimum bet for {cur} is {min}.',
      'mines.rulesHint': 'Reveal safe tiles to grow the multiplier. Cash out anytime before hitting a mine.'
    },
    es: {
      'mines.currency': 'Moneda de apuesta',
      'mines.bet': 'Apuesta',
      'mines.mineCount': 'Número de minas',
      'mines.gemsLeft': 'Gemas restantes',
      'mines.currentMult': 'Multiplicador actual',
      'mines.nextMult': 'Siguiente casilla',
      'mines.nextChance': 'Probabilidad',
      'mines.currentPayout': 'A retirar',
      'mines.btnStart': 'Iniciar partida',
      'mines.btnStartHold': 'Mantén para jugar',
      'mines.btnCashout': 'Retirar {amount}',
      'mines.btnPickRandom': 'Casilla aleatoria (R)',
      'mines.resumed': 'Partida de Minas reanudada',
      'mines.winBanner': '¡Retiraste +{payout} ({mult}×)!',
      'mines.perfectBanner': '¡Tablero completado! Ganaste +{payout} ({mult}×)!',
      'mines.boomBanner': 'Pisaste una mina — apuesta perdida.',
      'mines.pickFirst': 'Descubre al menos 1 casilla segura para retirar.',
      'mines.zeroProfitWarn': 'El pago iguala la apuesta — descubre otra casilla para ganar.',
      'mines.recent': 'Rondas recientes',
      'mines.noRecent': 'Sin rondas jugadas en esta sesión.',
      'mines.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'mines.rulesHint': 'Descubre casillas seguras para aumentar el multiplicador. Retira antes de pisar una mina.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModMinesStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModMinesStyles';
    style.textContent = `
      .vm-sidebar {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vm-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vm-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }
      .vm-preset-row {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 5px;
      }
      .vm-preset-btn {
        padding: 6px 2px;
        border-radius: 7px;
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid var(--v-border);
        color: var(--v-text-secondary);
        font-family: inherit;
        font-size: 0.75rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .vm-preset-btn:hover:not(:disabled) {
        border-color: var(--v-border-hover);
        color: var(--v-text);
      }
      .vm-preset-btn.active {
        background: var(--v-accent);
        border-color: var(--v-accent);
        color: var(--v-accent-contrast);
      }
      .vm-preset-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      /* Statystyki na żywo nad planszą */
      .vm-hud-strip {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .vm-hud-cell {
        padding: 10px 12px;
        border-radius: var(--v-radius-sm);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        display: flex;
        flex-direction: column;
        gap: 2px;
        text-align: center;
      }
      .vm-hud-cell span {
        font-size: 0.68rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vm-hud-cell strong {
        font-size: 1.02rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: var(--v-text);
      }

      /* Plansza 5x5 */
      .vm-board {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 9px;
        width: min(410px, 100%);
        user-select: none;
        -webkit-user-select: none;
      }
      .vm-tile {
        position: relative;
        aspect-ratio: 1 / 1;
        border-radius: 12px;
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.06), rgba(13, 17, 26, 0.96));
        border: 1px solid var(--v-border-strong);
        box-shadow: 0 5px 0 rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
        font-size: 1.55rem;
        color: var(--v-text-muted);
        cursor: pointer;
        padding: 0;
        font-family: inherit;
        transition: transform 0.14s var(--v-ease), background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, opacity 0.2s ease;
      }
      .vm-tile:hover:not(:disabled) {
        transform: translateY(-2px);
        border-color: var(--v-accent);
        background: linear-gradient(160deg, rgba(255, 255, 255, 0.11), rgba(18, 24, 36, 0.98));
        box-shadow: 0 7px 0 rgba(0, 0, 0, 0.5), 0 0 18px -8px var(--v-accent);
      }
      .vm-tile:active:not(:disabled) {
        transform: translateY(2px);
        box-shadow: 0 2px 0 rgba(0, 0, 0, 0.55);
      }
      .vm-tile:disabled {
        cursor: default;
      }

      .vm-tile.is-safe {
        background: radial-gradient(circle at 50% 35%, rgba(52, 211, 153, 0.28), rgba(10, 22, 20, 0.96));
        border-color: rgba(52, 211, 153, 0.72);
        color: #34d399;
        text-shadow: 0 0 18px rgba(52, 211, 153, 0.85);
        box-shadow: 0 2px 0 rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(52, 211, 153, 0.16);
        transform: translateY(1px);
        animation: vmPopSafe 0.28s var(--v-ease);
      }
      .vm-tile.is-boom {
        background: radial-gradient(circle at 50% 35%, rgba(248, 113, 113, 0.36), rgba(32, 10, 14, 0.96));
        border-color: rgba(248, 113, 113, 0.85);
        color: #f87171;
        text-shadow: 0 0 20px rgba(248, 113, 113, 0.95);
        box-shadow: 0 0 24px -6px rgba(248, 113, 113, 0.75);
        transform: translateY(1px);
        animation: vmPopBoom 0.34s var(--v-ease);
      }
      .vm-tile.is-reveal-safe {
        background: rgba(52, 211, 153, 0.06);
        border-color: rgba(52, 211, 153, 0.22);
        color: rgba(52, 211, 153, 0.52);
        box-shadow: none;
        opacity: 0.65;
      }
      .vm-tile.is-reveal-mine {
        background: rgba(248, 113, 113, 0.09);
        border-color: rgba(248, 113, 113, 0.34);
        color: rgba(248, 113, 113, 0.82);
        box-shadow: none;
        opacity: 0.78;
      }

      .vm-banner {
        width: min(410px, 100%);
        padding: 11px 14px;
        border-radius: var(--v-radius-sm);
        font-size: 0.86rem;
        font-weight: 700;
        text-align: center;
        animation: vFadeUp 0.22s var(--v-ease) both;
      }
      .vm-banner.is-win {
        background: rgba(52, 211, 153, 0.13);
        border: 1px solid rgba(52, 211, 153, 0.42);
        color: var(--v-ok);
      }
      .vm-banner.is-lose {
        background: rgba(248, 113, 113, 0.12);
        border: 1px solid rgba(248, 113, 113, 0.4);
        color: var(--v-danger);
      }
      .vm-banner.is-info {
        background: rgba(251, 191, 36, 0.1);
        border: 1px solid rgba(251, 191, 36, 0.38);
        color: var(--v-warn);
      }

      /* Historia rund */
      .vm-recent-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .vm-recent-pill {
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 0.73rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vm-recent-pill.is-win {
        color: var(--v-ok);
        background: rgba(52, 211, 153, 0.1);
        border-color: rgba(52, 211, 153, 0.35);
      }
      .vm-recent-pill.is-lose {
        color: var(--v-danger);
        background: rgba(248, 113, 113, 0.09);
        border-color: rgba(248, 113, 113, 0.32);
      }

      @keyframes vmPopSafe {
        0% { transform: scale(0.84); }
        60% { transform: scale(1.07); }
        100% { transform: scale(1) translateY(1px); }
      }
      @keyframes vmPopBoom {
        0% { transform: scale(0.82); }
        45% { transform: scale(1.12); }
        100% { transform: scale(1) translateY(1px); }
      }

      @media (max-width: 600px) {
        .vm-board {
          gap: 7px;
        }
        .vm-tile {
          border-radius: 10px;
          font-size: 1.32rem;
        }
        .vm-hud-cell strong {
          font-size: 0.92rem;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createMinesModule() {
    let V = null;
    let rootEl = null;

    const BOARD_SIZE = 25;
    const HOUSE_EDGE = 0.06; // stałe 94% RTP
    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CURRENCY = { MC: 10, CR: 1, NV: 1 };
    const MINE_PRESETS = [1, 3, 5, 10, 15, 20];

    // Konfiguracja
    let currency = 'MC';
    let betAmount = 50;
    let mineCount = 3;

    // Stan rundy
    let activeSession = null; // referencja do s.activeSession gdy game === 'mines'
    let resumedNotice = false;
    let lastRound = null; // { won, perfect, bet, currency, payout, mult, mineCount, mineIndices, revealed, hitMineIdx }
    let recentRounds = [];

    let unsubs = [];
    let keydownHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CURRENCY[cur] || 1;
    }

    function getCurrentMult(sess) {
      if (!sess || !sess.revealed || sess.revealed.length === 0) return 1.00;
      return V.Rng.calculateMinesMultiplier(BOARD_SIZE, sess.mineCount, sess.revealed.length, HOUSE_EDGE);
    }

    function getNextMult(sess) {
      const m = sess ? sess.mineCount : mineCount;
      const nextSafe = (sess && sess.revealed ? sess.revealed.length : 0) + 1;
      if (nextSafe > BOARD_SIZE - m) return 0;
      return V.Rng.calculateMinesMultiplier(BOARD_SIZE, m, nextSafe, HOUSE_EDGE);
    }

    function getNextSafeChancePct(sess) {
      const m = sess ? sess.mineCount : mineCount;
      const revealedCount = sess && sess.revealed ? sess.revealed.length : 0;
      const remaining = BOARD_SIZE - revealedCount;
      const safeRemaining = Math.max(0, BOARD_SIZE - m - revealedCount);
      if (remaining <= 0) return 0;
      return Math.round((safeRemaining / remaining) * 1000) / 10;
    }

    function getPayout(sess) {
      if (!sess || !sess.revealed || sess.revealed.length === 0) return 0;
      const mult = getCurrentMult(sess);
      return Math.floor(sess.bet * mult);
    }

    function shouldRequireHoldStart() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      if (betMc >= 1000) return true;
      if (bal > 0 && betAmount >= bal * 0.4) return true;
      return false;
    }

    // --- ROZPOCZĘCIE RUNDY (ATOMOWY COMMIT PRZED PIERWSZYM KLIKNIĘCIEM) ---
    function startRound() {
      if (activeSession || V.State.isTabLocked()) return;

      const s = V.State.getState();
      if (s && s.activeSession && s.activeSession.game !== 'mines') {
        V.toast(V.errorMessage('ACTIVE_SESSION'), 'error');
        return;
      }

      const minBet = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minBet) {
        V.toast(V.t('mines.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minBet) }), 'error');
        return;
      }

      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const cleanMines = Math.max(1, Math.min(20, Math.floor(Number(mineCount) || 3)));
      const generated = V.Rng.generateMinesBoard(BOARD_SIZE, cleanMines);

      const session = {
        game: 'mines',
        sessionId: V.Rng.generateUid('mns'),
        currency,
        bet: cleanBet,
        mineCount: cleanMines,
        mineIndices: generated.mineIndices,
        revealed: [],
        startedAt: Date.now()
      };

      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        reason: 'mines_start',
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
      V.Audio.playClick();
      renderAll();
    }

    // --- ODKRYCIE POLA ---
    function revealTile(index, tileBtnEl) {
      if (!activeSession || V.State.isTabLocked()) return;
      const idx = Math.floor(Number(index));
      if (idx < 0 || idx >= BOARD_SIZE) return;
      if (activeSession.revealed.includes(idx)) return;

      const isMine = activeSession.mineIndices.includes(idx);

      if (isMine) {
        // Przegrana — natychmiastowe zamknięcie sesji i ujawnienie planszy
        const finished = {
          won: false,
          perfect: false,
          bet: activeSession.bet,
          currency: activeSession.currency,
          payout: 0,
          mult: 0,
          mineCount: activeSession.mineCount,
          mineIndices: activeSession.mineIndices.slice(),
          revealed: activeSession.revealed.slice(),
          hitMineIdx: idx
        };

        const betMc = V.Economy.toMcValue(finished.currency, finished.bet);
        V.Economy.transact({
          xp: betMc >= 20 ? 3 : 0,
          statsDelta: { gamesPlayed: 1 },
          reason: 'mines_boom',
          backup: true,
          history: {
            type: 'mines',
            won: false,
            currency: finished.currency,
            bet: finished.bet,
            mines: finished.mineCount,
            safeCount: finished.revealed.length
          },
          onMutate: (st) => {
            st.activeSession = null;
            return true;
          }
        });

        activeSession = null;
        resumedNotice = false;
        lastRound = finished;
        pushRecent(finished);

        V.Audio.playMineBoom();
        V.Fx.shake(rootEl && rootEl.querySelector('#vmStage'), 'medium');
        V.Fx.vibrate([60, 30, 80]);
        renderAll();
        return;
      }

      // Bezpieczne pole!
      const nextRevealed = activeSession.revealed.concat(idx);
      const maxSafe = BOARD_SIZE - activeSession.mineCount;

      if (nextRevealed.length >= maxSafe) {
        // Wyczyszczono całą planszę -> automatyczny cashout!
        activeSession.revealed = nextRevealed;
        V.Audio.playMineSafe(nextRevealed.length);
        cashoutRound(true);
        return;
      }

      // Atomowy zapis postępu rundy (ochrona przed F5)
      const mut = V.State.mutate((st) => {
        if (!st.activeSession || st.activeSession.game !== 'mines') return false;
        if (!st.activeSession.revealed.includes(idx)) {
          st.activeSession.revealed.push(idx);
        }
        activeSession = st.activeSession;
        return true;
      }, { immediate: true, reason: 'mines_step' });

      if (!mut.ok) return;

      V.Audio.playMineSafe(activeSession.revealed.length);
      if (V.Fx.getAnimLevel() === 'full' && tileBtnEl) {
        V.Fx.burst({
          origin: tileBtnEl,
          count: 14,
          colors: ['#34d399', '#6ee7b7', '#ffffff'],
          shape: 'diamond',
          size: 3.2,
          speedMin: 1.2,
          speedMax: 3.8,
          lift: 0.8
        });
      }

      renderAll();
    }

    function pickRandomSafeTile() {
      if (!activeSession || V.State.isTabLocked()) return;
      const unrevealed = [];
      for (let i = 0; i < BOARD_SIZE; i++) {
        if (!activeSession.revealed.includes(i)) unrevealed.push(i);
      }
      if (!unrevealed.length) return;
      const pick = V.Rng.pickOne(unrevealed);
      const btn = rootEl && rootEl.querySelector(`.vm-tile[data-vm-idx="${pick}"]`);
      revealTile(pick, btn);
    }

    // --- WYPŁATA (CASHOUT) ---
    function cashoutRound(isPerfect = false) {
      if (!activeSession || V.State.isTabLocked()) return;
      if (!activeSession.revealed || activeSession.revealed.length === 0) {
        V.toast(V.t('mines.pickFirst'), 'warn');
        return;
      }

      const mult = getCurrentMult(activeSession);
      const payout = getPayout(activeSession);
      const finished = {
        won: true,
        perfect: Boolean(isPerfect),
        bet: activeSession.bet,
        currency: activeSession.currency,
        payout,
        mult,
        mineCount: activeSession.mineCount,
        mineIndices: activeSession.mineIndices.slice(),
        revealed: activeSession.revealed.slice(),
        hitMineIdx: -1
      };

      const xpGain = Math.min(80, Math.max(5, Math.round(finished.revealed.length * 4 + mult * 3)));

      const tx = V.Economy.transact({
        credit: payout > 0 ? { [finished.currency]: payout } : {},
        xp: xpGain,
        statsDelta: { gamesPlayed: 1 },
        reason: 'mines_cashout',
        backup: true,
        history: {
          type: 'mines',
          won: true,
          currency: finished.currency,
          bet: finished.bet,
          payout,
          mult,
          mines: finished.mineCount,
          safeCount: finished.revealed.length
        },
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

      const stageEl = rootEl && rootEl.querySelector('#vmStage');
      if (isPerfect || mult >= 8) {
        V.Audio.playRarityDrop('legendary', 'gold');
        V.Fx.celebrateRarity('legendary', 'gold', stageEl);
      } else if (mult >= 3) {
        V.Audio.playRarityDrop('rare', 'standard');
        V.Fx.celebrateRarity('rare', 'standard', stageEl);
      } else {
        V.Audio.playSell();
        V.Fx.burst({ origin: stageEl, count: 26, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'diamond' });
      }

      renderAll();
    }

    function pushRecent(round) {
      recentRounds.unshift(round);
      if (recentRounds.length > 10) recentRounds.pop();
    }

    // --- RENDEROWANIE INTERFEJSU ---
    function renderLayout() {
      if (!rootEl) return;

      rootEl.innerHTML = `
        <div class="v-game-split">
          <!-- LEWY PANEL STEROWANIA -->
          <div class="v-box vm-sidebar" id="vmControlsBox"></div>

          <!-- PRAWA SCENA: PLANSZA 5x5 -->
          <div class="v-stage" id="vmStage" style="padding:18px 16px;">
            <div class="vm-hud-strip" id="vmHudStrip"></div>
            <div class="vm-board" id="vmBoard" role="grid" aria-label="Mines 5x5"></div>
            <div id="vmBannerHost" style="width:100%;display:flex;justify-content:center;"></div>
          </div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('mines.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('mines.rulesHint'))}</span>
          </div>
          <div class="vm-recent-list" id="vmRecentList"></div>
        </div>
      `;

      renderAll();
      bindEvents();
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vmControlsBox');
      if (!box) return;

      const playing = Boolean(activeSession);
      const curCode = playing ? activeSession.currency : currency;
      const curBet = playing ? activeSession.bet : betAmount;
      const curMines = playing ? activeSession.mineCount : mineCount;
      const bal = V.Economy.getBalance(curCode);
      const shortCur = V.t(`currency.${curCode}.short`);

      const curButtons = ALLOWED_CURRENCIES.map((code) => {
        const active = code === curCode;
        const cDef = V.Catalog.CURRENCIES[code];
        return `
          <button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vm-cur="${code}"
            style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${playing ? 'disabled' : ''}>
            ${V.escapeHtml(V.t(`currency.${code}.short`))}
          </button>
        `;
      }).join('');

      const presetButtons = MINE_PRESETS.map((n) => `
        <button type="button" class="vm-preset-btn ${curMines === n ? 'active' : ''}" data-vm-mines="${n}" ${playing ? 'disabled' : ''}>${n}</button>
      `).join('');

      let actionButtonsHtml = '';
      if (playing) {
        const revealedCount = activeSession.revealed.length;
        const payout = getPayout(activeSession);
        const payoutStr = `${V.formatNumber(payout)} ${shortCur}`;
        const canCashout = revealedCount > 0 && !V.State.isTabLocked();
        const zeroProfit = revealedCount > 0 && payout <= activeSession.bet;

        actionButtonsHtml = `
          <button type="button" class="v-btn v-btn-ok" id="vmCashoutBtn" style="width:100%;padding:12px;" ${canCashout ? '' : 'disabled'}>
            ${V.escapeHtml(revealedCount > 0 ? V.t('mines.btnCashout', { amount: payoutStr }) : V.t('action.cashout'))}
          </button>
          <button type="button" class="v-btn v-btn-secondary" id="vmRandomBtn" style="width:100%;" ${V.State.isTabLocked() ? 'disabled' : ''}>
            ${V.escapeHtml(V.t('mines.btnPickRandom'))}
          </button>
          ${zeroProfit ? `<div style="font-size:0.73rem;color:var(--v-warn);text-align:center;">${V.escapeHtml(V.t('mines.zeroProfitWarn'))}</div>` : ''}
        `;
      } else {
        const minBet = getMinBet(curCode);
        const affordable = curBet >= minBet && V.Economy.canAfford(curCode, curBet) && !V.State.isTabLocked();
        const reqHold = affordable && shouldRequireHoldStart();
        actionButtonsHtml = `
          <button type="button"
            class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
            id="vmStartBtn"
            style="width:100%;padding:12px;"
            ${reqHold ? 'data-hold-ms="850"' : ''}
            ${affordable ? '' : 'disabled'}>
            <span>${V.escapeHtml(reqHold ? V.t('mines.btnStartHold') : V.t('mines.btnStart'))}</span>
          </button>
        `;
      }

      box.innerHTML = `
        <div class="vm-field">
          <div class="vm-field-head">
            <span>${V.escapeHtml(V.t('mines.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curButtons}</div>
        </div>

        <div class="vm-field">
          <div class="vm-field-head">
            <span>${V.escapeHtml(V.t('mines.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(curCode, curBet))} MC</span>
          </div>
          <input type="number" id="vmBetInput" class="v-input" min="${getMinBet(curCode)}" step="1" value="${curBet}" ${playing ? 'disabled' : ''} />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vm-betmod="half" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vm-betmod="double" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vm-betmod="q25" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vm-betmod="max" style="flex:1;padding:5px;" ${playing ? 'disabled' : ''}>MAX</button>
          </div>
        </div>

        <div class="vm-field">
          <div class="vm-field-head">
            <span>${V.escapeHtml(V.t('mines.mineCount'))}</span>
            <strong style="color:var(--v-text);font-variant-numeric:tabular-nums;">${curMines} / 20</strong>
          </div>
          <div class="vm-preset-row">${presetButtons}</div>
          <input type="range" id="vmMinesRange" class="v-range" min="1" max="20" step="1" value="${curMines}" ${playing ? 'disabled' : ''} aria-label="Liczba min" />
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
          ${actionButtonsHtml}
        </div>
      `;
    }

    function renderHudStrip() {
      const strip = rootEl && rootEl.querySelector('#vmHudStrip');
      if (!strip) return;

      const curMult = activeSession
        ? getCurrentMult(activeSession)
        : (lastRound && lastRound.won ? lastRound.mult : 1.00);
      const nextMult = getNextMult(activeSession);
      const nextChance = getNextSafeChancePct(activeSession);
      const gemsLeft = activeSession
        ? Math.max(0, BOARD_SIZE - activeSession.mineCount - activeSession.revealed.length)
        : (BOARD_SIZE - mineCount);

      strip.innerHTML = `
        <div class="vm-hud-cell">
          <span>${V.escapeHtml(V.t('mines.currentMult'))}</span>
          <strong style="color:${curMult > 1 ? 'var(--v-ok)' : 'var(--v-text)'};">${curMult.toFixed(2)}×</strong>
        </div>
        <div class="vm-hud-cell">
          <span>${V.escapeHtml(V.t('mines.nextMult'))}</span>
          <strong style="color:var(--v-accent);">${nextMult > 0 ? `${nextMult.toFixed(2)}×` : '—'}</strong>
        </div>
        <div class="vm-hud-cell">
          <span>${V.escapeHtml(activeSession ? V.t('mines.gemsLeft') : V.t('mines.nextChance'))}</span>
          <strong>${activeSession ? `${gemsLeft} (${nextChance}%)` : `${nextChance}%`}</strong>
        </div>
      `;
    }

    function renderBoard() {
      const board = rootEl && rootEl.querySelector('#vmBoard');
      if (!board) return;

      const playing = Boolean(activeSession);
      const revealedSet = new Set(
        playing ? activeSession.revealed : (lastRound ? lastRound.revealed : [])
      );
      const mineSet = new Set(
        !playing && lastRound ? lastRound.mineIndices : []
      );
      const boomIdx = !playing && lastRound ? lastRound.hitMineIdx : -1;

      const cells = [];
      for (let i = 0; i < BOARD_SIZE; i++) {
        let cls = 'vm-tile';
        let icon = '';
        let disabled = !playing || V.State.isTabLocked();

        if (playing) {
          if (revealedSet.has(i)) {
            cls += ' is-safe';
            icon = '◆';
            disabled = true;
          }
        } else if (lastRound) {
          disabled = true;
          if (i === boomIdx) {
            cls += ' is-boom';
            icon = '✕';
          } else if (revealedSet.has(i)) {
            cls += ' is-safe';
            icon = '◆';
          } else if (mineSet.has(i)) {
            cls += ' is-reveal-mine';
            icon = '✹';
          } else {
            cls += ' is-reveal-safe';
            icon = '◇';
          }
        }

        cells.push(`
          <button type="button" class="${cls}" data-vm-idx="${i}" ${disabled ? 'disabled' : ''} aria-label="Pole ${i + 1}">
            ${icon}
          </button>
        `);
      }

      board.innerHTML = cells.join('');
    }

    function renderBanner() {
      const host = rootEl && rootEl.querySelector('#vmBannerHost');
      if (!host) return;

      if (activeSession && resumedNotice) {
        host.innerHTML = `<div class="vm-banner is-info">${V.escapeHtml(V.t('mines.resumed'))}</div>`;
        return;
      }

      if (!activeSession && lastRound) {
        if (lastRound.won) {
          const payoutStr = `${V.formatNumber(lastRound.payout)} ${V.t(`currency.${lastRound.currency}.short`)}`;
          const key = lastRound.perfect ? 'mines.perfectBanner' : 'mines.winBanner';
          host.innerHTML = `<div class="vm-banner is-win">${V.escapeHtml(V.t(key, { payout: payoutStr, mult: lastRound.mult.toFixed(2) }))}</div>`;
        } else {
          host.innerHTML = `<div class="vm-banner is-lose">${V.escapeHtml(V.t('mines.boomBanner'))}</div>`;
        }
        return;
      }

      host.innerHTML = '';
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vmRecentList');
      if (!list) return;

      if (!recentRounds.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('mines.noRecent'))}</span>`;
        return;
      }

      list.innerHTML = recentRounds.map((r) => {
        const shortCur = V.t(`currency.${r.currency}.short`);
        const txt = r.won
          ? `${r.mult.toFixed(2)}× (+${V.formatCompact(r.payout)} ${shortCur})`
          : `0.00× (-${V.formatCompact(r.bet)} ${shortCur})`;
        return `<span class="vm-recent-pill ${r.won ? 'is-win' : 'is-lose'}">${V.escapeHtml(txt)}</span>`;
      }).join('');
    }

    function renderAll() {
      renderControls();
      renderHudStrip();
      renderBoard();
      renderBanner();
      renderRecent();
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;

      const ctrl = rootEl.querySelector('#vmControlsBox');
      if (ctrl) {
        ctrl.addEventListener('click', (e) => {
          const curBtn = e.target.closest('[data-vm-cur]');
          if (curBtn && !activeSession) {
            currency = curBtn.dataset.vmCur;
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
            V.Audio.playClick();
            renderAll();
            return;
          }

          const modBtn = e.target.closest('[data-vm-betmod]');
          if (modBtn && !activeSession) {
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const act = modBtn.dataset.vmBetmod;
            if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
            else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
            else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
            else if (act === 'max') betAmount = Math.max(minB, bal);
            V.Audio.playClick();
            renderControls();
            return;
          }

          const mineBtn = e.target.closest('[data-vm-mines]');
          if (mineBtn && !activeSession) {
            mineCount = Math.max(1, Math.min(20, Number(mineBtn.dataset.vmMines) || 3));
            V.Audio.playClick();
            renderControls();
            renderHudStrip();
            return;
          }

          const startBtn = e.target.closest('#vmStartBtn');
          if (startBtn && !startBtn.disabled && !startBtn.hasAttribute('data-hold-ms')) {
            startRound();
            return;
          }

          const cashBtn = e.target.closest('#vmCashoutBtn');
          if (cashBtn && !cashBtn.disabled) {
            cashoutRound(false);
            return;
          }

          const randBtn = e.target.closest('#vmRandomBtn');
          if (randBtn && !randBtn.disabled) {
            pickRandomSafeTile();
          }
        });

        ctrl.addEventListener('vault:holdconfirm', (e) => {
          const startBtn = e.target.closest('#vmStartBtn');
          if (startBtn && !startBtn.disabled) {
            startRound();
          }
        });

        ctrl.addEventListener('input', (e) => {
          if (activeSession) return;
          if (e.target && e.target.id === 'vmBetInput') {
            betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
            // Odświeżamy przycisk Start bez utraty fokusu w polu liczbowym
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const affordable = betAmount >= minB && bal >= betAmount && !V.State.isTabLocked();
            const startBtn = ctrl.querySelector('#vmStartBtn');
            if (startBtn) startBtn.disabled = !affordable;
          } else if (e.target && e.target.id === 'vmMinesRange') {
            mineCount = Math.max(1, Math.min(20, Number(e.target.value) || 3));
            renderControls();
            renderHudStrip();
          }
        });

        ctrl.addEventListener('change', (e) => {
          if (e.target && e.target.id === 'vmBetInput' && !activeSession) {
            betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
            renderControls();
          }
        });
      }

      const board = rootEl.querySelector('#vmBoard');
      if (board) {
        board.addEventListener('click', (e) => {
          const tile = e.target.closest('[data-vm-idx]');
          if (!tile || tile.disabled) return;
          revealTile(tile.dataset.vmIdx, tile);
        });
      }
    }

    // --- CYKL ŻYCIA MODUŁU ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      // Wznawianie aktywnej sesji po odświeżeniu karty (F5)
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
          pickRandomSafeTile();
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

    function onThemeChange() {
      if (!rootEl) return;
      renderAll();
    }

    return {
      id: 'mines',
      category: 'games',
      order: 30,
      icon: '◈',
      titleKey: 'games.mines',
      descKey: 'ui.moduleDesc.mines',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(MINES_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, MINES_DICT[lang]);
    });
    vault.registerGame(createMinesModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
