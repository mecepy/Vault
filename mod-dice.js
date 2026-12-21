/* ==========================================================================
   MECEPY VAULT v2 — Moduł Kości (2%–95%, Poniżej / Powyżej, exact RNG)
   Rejestracja: window.MecepyVault.registerGame({ id: 'dice', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const DICE_DICT = {
    pl: {
      'dice.currency': 'Waluta stawki',
      'dice.bet': 'Stawka',
      'dice.modeUnder': 'Poniżej {t}',
      'dice.modeOver': 'Powyżej {t}',
      'dice.chance': 'Szansa wygranej',
      'dice.multiplier': 'Mnożnik',
      'dice.payout': 'Wypłata przy wygranej',
      'dice.btnRoll': 'Rzuć kostką',
      'dice.btnRollHold': 'Przytrzymaj, aby rzucić',
      'dice.winMsg': 'Wypadło {roll} — wygrana +{payout}!',
      'dice.loseMsg': 'Wypadło {roll} — tym razem pudło.',
      'dice.zeroProfitWarn': 'Przy tak małej stawce i wysokim % wypłata nie przekroczy stawki.',
      'dice.recent': 'Historia rzutów',
      'dice.noRecent': 'Brak rzutów w tej sesji.',
      'dice.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'dice.spaceHint': 'Spacja: rzuć kostką'
    },
    en: {
      'dice.currency': 'Bet currency',
      'dice.bet': 'Stake',
      'dice.modeUnder': 'Roll under {t}',
      'dice.modeOver': 'Roll over {t}',
      'dice.chance': 'Win chance',
      'dice.multiplier': 'Multiplier',
      'dice.payout': 'Payout on win',
      'dice.btnRoll': 'Roll dice',
      'dice.btnRollHold': 'Hold to roll',
      'dice.winMsg': 'Rolled {roll} — won +{payout}!',
      'dice.loseMsg': 'Rolled {roll} — missed this time.',
      'dice.zeroProfitWarn': 'At this tiny stake and high chance, floored payout equals the stake.',
      'dice.recent': 'Recent rolls',
      'dice.noRecent': 'No rolls in this session yet.',
      'dice.minBetErr': 'Minimum bet for {cur} is {min}.',
      'dice.spaceHint': 'Space: roll dice'
    },
    es: {
      'dice.currency': 'Moneda de apuesta',
      'dice.bet': 'Apuesta',
      'dice.modeUnder': 'Menor que {t}',
      'dice.modeOver': 'Mayor que {t}',
      'dice.chance': 'Probabilidad',
      'dice.multiplier': 'Multiplicador',
      'dice.payout': 'Pago al ganar',
      'dice.btnRoll': 'Lanzar dado',
      'dice.btnRollHold': 'Mantén para lanzar',
      'dice.winMsg': 'Salió {roll} — ¡ganaste +{payout}!',
      'dice.loseMsg': 'Salió {roll} — fallo esta vez.',
      'dice.zeroProfitWarn': 'Con una apuesta tan baja y % alto, el pago iguala la apuesta.',
      'dice.recent': 'Tiradas recientes',
      'dice.noRecent': 'Sin tiradas en esta sesión.',
      'dice.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'dice.spaceHint': 'Espacio: lanzar dado'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModDiceStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModDiceStyles';
    style.textContent = `
      .vdc-sidebar {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vdc-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vdc-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }

      .vdc-readout {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        width: 100%;
      }
      .vdc-metric {
        padding: 12px 10px;
        border-radius: 11px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .vdc-metric span {
        font-size: 0.67rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vdc-metric strong {
        font-size: 1.08rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      /* Duży licznik wyniku + tor 0–100 */
      .vdc-roll-big {
        font-size: clamp(2.4rem, 6vw, 3.6rem);
        font-weight: 800;
        letter-spacing: -0.03em;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        color: var(--v-text);
        transition: color 0.16s ease;
      }
      .vdc-roll-big.is-win { color: var(--v-ok); text-shadow: 0 0 24px rgba(52, 211, 153, 0.45); }
      .vdc-roll-big.is-lose { color: var(--v-danger); text-shadow: 0 0 24px rgba(248, 113, 113, 0.45); }

      .vdc-track-wrap {
        position: relative;
        width: 100%;
        padding: 28px 6px 14px;
      }
      .vdc-track {
        position: relative;
        width: 100%;
        height: 18px;
        border-radius: 999px;
        overflow: hidden;
        background: #2b141a;
        border: 1px solid var(--v-border-strong);
      }
      .vdc-zone-win {
        position: absolute;
        top: 0;
        bottom: 0;
        background: linear-gradient(90deg, #10b981, #34d399);
        transition: left 0.08s linear, width 0.08s linear;
      }
      .vdc-marker {
        position: absolute;
        top: 2px;
        left: 50%;
        transform: translateX(-50%);
        padding: 2px 7px;
        border-radius: 6px;
        font-size: 0.72rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        background: #f3f4f6;
        color: #07090e;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.85);
        pointer-events: none;
        transition: left 0.28s var(--v-ease), background 0.16s ease;
      }
      .vdc-marker.is-win { background: #34d399; color: #05130d; }
      .vdc-marker.is-lose { background: #f87171; color: #1c0507; }

      .vdc-ticks {
        display: flex;
        justify-content: space-between;
        font-size: 0.68rem;
        color: var(--v-text-muted);
        font-variant-numeric: tabular-nums;
        margin-top: 6px;
      }

      .vdc-banner {
        width: 100%;
        padding: 10px 14px;
        border-radius: 10px;
        font-size: 0.85rem;
        font-weight: 700;
        text-align: center;
      }
      .vdc-banner.is-win { background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.42); color: var(--v-ok); }
      .vdc-banner.is-lose { background: rgba(248, 113, 113, 0.11); border: 1px solid rgba(248, 113, 113, 0.4); color: var(--v-danger); }

      .vdc-recent-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .vdc-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vdc-pill.is-win { color: var(--v-ok); background: rgba(52, 211, 153, 0.11); border-color: rgba(52, 211, 153, 0.36); }
      .vdc-pill.is-lose { color: var(--v-danger); background: rgba(248, 113, 113, 0.09); border-color: rgba(248, 113, 113, 0.32); }

      @media (max-width: 600px) {
        .vdc-metric strong { font-size: 0.94rem; }
      }
    `;
    document.head.appendChild(style);
  }

  function createDiceModule() {
    let V = null;
    let rootEl = null;

    const RTP_PCT = 96; // stałe 96% RTP (4% house edge, bezpieczne nawet przy 95%)
    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CURRENCY = { MC: 10, CR: 1, NV: 1 };

    let currency = 'MC';
    let betAmount = 50;
    let chancePct = 50; // 2..95
    let mode = 'under'; // 'under' | 'over'

    let lastResult = null;
    let recentRolls = [];
    let isRolling = false;
    let rollTimer = null;

    let unsubs = [];
    let keydownHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CURRENCY[cur] || 1;
    }

    function getMultiplier(ch) {
      const c = Math.max(2, Math.min(95, Math.floor(Number(ch) || 50)));
      return Math.max(1.01, Math.floor((RTP_PCT / c) * 100) / 100);
    }

    function getThreshold() {
      return mode === 'under' ? chancePct : (100 - chancePct);
    }

    function shouldRequireHold() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      return betMc >= 1000 || (bal > 0 && betAmount >= bal * 0.4);
    }

    function executeRoll() {
      if (isRolling || V.State.isTabLocked()) return;
      const minB = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minB) {
        V.toast(V.t('dice.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minB) }), 'error');
        return;
      }
      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const cleanChance = Math.max(2, Math.min(95, Math.floor(Number(chancePct) || 50)));
      const threshold = mode === 'under' ? cleanChance : (100 - cleanChance);
      const mult = getMultiplier(cleanChance);
      const roll = V.Rng.rollDice(); // 0.00..99.99 (10000 dokładnych wyników)
      const won = mode === 'under' ? (roll < threshold) : (roll >= threshold);
      const payout = won ? Math.floor(cleanBet * mult) : 0;

      // Atomowe rozliczenie (Commit-Before-Animate)
      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        credit: won && payout > 0 ? { [currency]: payout } : {},
        xp: won ? Math.min(40, Math.max(2, Math.round(mult * 2))) : 1,
        statsDelta: { gamesPlayed: 1 },
        reason: won ? 'dice_win' : 'dice_lose',
        immediate: true,
        backup: won && payout >= cleanBet * 5,
        history: { type: 'dice', won, currency, bet: cleanBet, payout, roll, chancePct: cleanChance, mode }
      });

      if (!tx.ok) {
        V.toast(V.errorMessage(tx.errorCode, tx), 'error');
        return;
      }

      const resObj = { won, roll, payout, mult, currency, bet: cleanBet, threshold, mode };
      recentRolls.unshift(resObj);
      if (recentRolls.length > 14) recentRolls.pop();

      const animLevel = V.Fx && V.Fx.getAnimLevel ? V.Fx.getAnimLevel() : 'full';
      lastResult = resObj;

      if (animLevel === 'off') {
        finalizeFeedback(resObj);
        return;
      }

      isRolling = true;
      updateStageVisuals();
      clearTimeout(rollTimer);
      rollTimer = setTimeout(() => {
        rollTimer = null;
        isRolling = false;
        finalizeFeedback(resObj);
      }, animLevel === 'medium' ? 140 : 240);
    }

    function finalizeFeedback(resObj) {
      updateStageVisuals();
      renderControls();
      renderRecent();

      const stage = rootEl && rootEl.querySelector('#vdcStage');
      if (resObj.won) {
        if (resObj.mult >= 10 && V.Fx && V.Fx.celebrateRarity) {
          if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('legendary', 'gold');
          V.Fx.celebrateRarity('legendary', 'gold', stage);
        } else {
          if (V.Audio && V.Audio.playSell) V.Audio.playSell();
        }
      } else {
        if (V.Audio && V.Audio.playError) V.Audio.playError();
      }
    }

    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vdc-sidebar" id="vdcControlsBox"></div>

          <div class="v-stage" id="vdcStage" style="padding:20px 18px;gap:14px;">
            <div class="vdc-readout" id="vdcReadout"></div>

            <div class="vdc-roll-big" id="vdcRollBig">—</div>

            <div class="vdc-track-wrap">
              <div class="vdc-marker" id="vdcMarker" style="display:none;">50.00</div>
              <div class="vdc-track">
                <div class="vdc-zone-win" id="vdcZoneWin"></div>
              </div>
              <div class="vdc-ticks"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
            </div>

            <div style="width:100%;display:flex;flex-direction:column;gap:6px;">
              <input type="range" id="vdcChanceRange" class="v-range" min="2" max="95" step="1" value="${chancePct}" aria-label="Szansa wygranej" />
              <div style="display:flex;justify-content:space-between;font-size:0.73rem;color:var(--v-text-muted);">
                <span>2%</span>
                <strong style="color:var(--v-text);" id="vdcThresholdLbl"></strong>
                <span>95%</span>
              </div>
            </div>

            <div id="vdcBannerHost" style="width:100%;"></div>
          </div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('dice.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('dice.spaceHint'))}</span>
          </div>
          <div class="vdc-recent-list" id="vdcRecentList"></div>
        </div>
      `;

      renderControls();
      updateStageVisuals();
      renderRecent();
      bindEvents();
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vdcControlsBox');
      if (!box) return;

      const bal = V.Economy.getBalance(currency);
      const shortCur = V.t(`currency.${currency}.short`);
      const minB = getMinBet(currency);
      const affordable = betAmount >= minB && bal >= betAmount && !V.State.isTabLocked();
      const reqHold = affordable && shouldRequireHold();
      const mult = getMultiplier(chancePct);
      const estPayout = Math.floor(betAmount * mult);
      const zeroProfit = estPayout <= betAmount && betAmount >= minB;

      const curBtns = ALLOWED_CURRENCIES.map((code) => {
        const active = code === currency;
        const cDef = V.Catalog.CURRENCIES[code];
        return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vdc-cur="${code}" style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}">${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      const tStr = getThreshold().toFixed(2);

      box.innerHTML = `
        <div class="vdc-field">
          <div class="vdc-field-head">
            <span>${V.escapeHtml(V.t('dice.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curBtns}</div>
        </div>

        <div class="vdc-field">
          <div class="vdc-field-head">
            <span>${V.escapeHtml(V.t('dice.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(currency, betAmount))} MC</span>
          </div>
          <input type="number" id="vdcBetInput" class="v-input" min="${minB}" step="1" value="${betAmount}" />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vdc-betmod="half" style="flex:1;padding:5px;">½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vdc-betmod="double" style="flex:1;padding:5px;">2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vdc-betmod="q25" style="flex:1;padding:5px;">25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vdc-betmod="max" style="flex:1;padding:5px;">MAX</button>
          </div>
        </div>

        <div class="vdc-field">
          <div class="v-seg" style="width:100%;">
            <button type="button" class="v-seg-btn ${mode === 'under' ? 'active' : ''}" data-vdc-mode="under" style="flex:1;">${V.escapeHtml(V.t('dice.modeUnder', { t: mode === 'under' ? tStr : String(chancePct) + '.00' }))}</button>
            <button type="button" class="v-seg-btn ${mode === 'over' ? 'active' : ''}" data-vdc-mode="over" style="flex:1;">${V.escapeHtml(V.t('dice.modeOver', { t: mode === 'over' ? tStr : String(100 - chancePct) + '.00' }))}</button>
          </div>
        </div>

        ${zeroProfit ? `<div style="font-size:0.72rem;color:var(--v-warn);">${V.escapeHtml(V.t('dice.zeroProfitWarn'))}</div>` : ''}

        <button type="button"
          class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
          id="vdcRollBtn"
          style="width:100%;padding:13px;font-size:0.95rem;margin-top:4px;"
          ${reqHold ? 'data-hold-ms="850"' : ''}
          ${affordable && !isRolling ? '' : 'disabled'}>
          <span>${V.escapeHtml(reqHold ? V.t('dice.btnRollHold') : V.t('dice.btnRoll'))}</span>
        </button>
      `;
    }

    function updateStageVisuals() {
      const mult = getMultiplier(chancePct);
      const payout = Math.floor(betAmount * mult);
      const shortCur = V.t(`currency.${currency}.short`);
      const threshold = getThreshold();

      const readout = rootEl && rootEl.querySelector('#vdcReadout');
      if (readout) {
        readout.innerHTML = `
          <div class="vdc-metric">
            <span>${V.escapeHtml(V.t('dice.chance'))}</span>
            <strong style="color:var(--v-ok);">${chancePct}%</strong>
          </div>
          <div class="vdc-metric">
            <span>${V.escapeHtml(V.t('dice.multiplier'))}</span>
            <strong style="color:var(--v-accent);">${mult.toFixed(2)}×</strong>
          </div>
          <div class="vdc-metric">
            <span>${V.escapeHtml(V.t('dice.payout'))}</span>
            <strong style="color:var(--c-mc);">${V.formatCompact(payout)} ${V.escapeHtml(shortCur)}</strong>
          </div>
        `;
      }

      const zone = rootEl && rootEl.querySelector('#vdcZoneWin');
      if (zone) {
        if (mode === 'under') {
          zone.style.left = '0%';
          zone.style.width = `${chancePct}%`;
        } else {
          zone.style.left = `${100 - chancePct}%`;
          zone.style.width = `${chancePct}%`;
        }
      }

      const thLbl = rootEl && rootEl.querySelector('#vdcThresholdLbl');
      if (thLbl) {
        thLbl.textContent = mode === 'under'
          ? V.t('dice.modeUnder', { t: threshold.toFixed(2) })
          : V.t('dice.modeOver', { t: threshold.toFixed(2) });
      }

      const bigEl = rootEl && rootEl.querySelector('#vdcRollBig');
      const markerEl = rootEl && rootEl.querySelector('#vdcMarker');
      const bannerHost = rootEl && rootEl.querySelector('#vdcBannerHost');

      if (lastResult) {
        if (bigEl) {
          bigEl.textContent = lastResult.roll.toFixed(2);
          bigEl.className = `vdc-roll-big ${lastResult.won ? 'is-win' : 'is-lose'}`;
        }
        if (markerEl) {
          markerEl.style.display = 'block';
          markerEl.style.left = `${Math.max(4, Math.min(96, lastResult.roll))}%`;
          markerEl.textContent = lastResult.roll.toFixed(2);
          markerEl.className = `vdc-marker ${lastResult.won ? 'is-win' : 'is-lose'}`;
        }
        if (bannerHost && !isRolling) {
          const pStr = `${V.formatNumber(lastResult.payout)} ${V.t(`currency.${lastResult.currency}.short`)}`;
          bannerHost.innerHTML = `<div class="vdc-banner ${lastResult.won ? 'is-win' : 'is-lose'}">${V.escapeHtml(lastResult.won ? V.t('dice.winMsg', { roll: lastResult.roll.toFixed(2), payout: pStr }) : V.t('dice.loseMsg', { roll: lastResult.roll.toFixed(2) }))}</div>`;
        }
      } else {
        if (bigEl) { bigEl.textContent = '—'; bigEl.className = 'vdc-roll-big'; }
        if (markerEl) markerEl.style.display = 'none';
        if (bannerHost) bannerHost.innerHTML = '';
      }
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vdcRecentList');
      if (!list) return;
      if (!recentRolls.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('dice.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentRolls.map((r) => (
        `<span class="vdc-pill ${r.won ? 'is-win' : 'is-lose'}">${r.roll.toFixed(2)}</span>`
      )).join('');
    }

    function bindEvents() {
      if (!rootEl) return;
      const ctrl = rootEl.querySelector('#vdcControlsBox');
      if (ctrl) {
        ctrl.addEventListener('click', (e) => {
          const curBtn = e.target.closest('[data-vdc-cur]');
          if (curBtn) {
            currency = curBtn.dataset.vdcCur;
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
            if (V.Audio) V.Audio.playClick();
            renderControls();
            updateStageVisuals();
            return;
          }
          const modBtn = e.target.closest('[data-vdc-betmod]');
          if (modBtn) {
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const act = modBtn.dataset.vdcBetmod;
            if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
            else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
            else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
            else if (act === 'max') betAmount = Math.max(minB, bal);
            if (V.Audio) V.Audio.playClick();
            renderControls();
            updateStageVisuals();
            return;
          }
          const mBtn = e.target.closest('[data-vdc-mode]');
          if (mBtn) {
            mode = mBtn.dataset.vdcMode;
            if (V.Audio) V.Audio.playClick();
            renderControls();
            updateStageVisuals();
            return;
          }
          const rBtn = e.target.closest('#vdcRollBtn');
          if (rBtn && !rBtn.disabled && !rBtn.hasAttribute('data-hold-ms')) {
            executeRoll();
          }
        });

        ctrl.addEventListener('vault:holdconfirm', (e) => {
          const rBtn = e.target.closest('#vdcRollBtn');
          if (rBtn && !rBtn.disabled) executeRoll();
        });

        ctrl.addEventListener('input', (e) => {
          if (e.target && e.target.id === 'vdcBetInput') {
            betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
            const bal = V.Economy.getBalance(currency);
            const minB = getMinBet(currency);
            const rBtn = ctrl.querySelector('#vdcRollBtn');
            if (rBtn) rBtn.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
            updateStageVisuals();
          }
        });

        ctrl.addEventListener('change', (e) => {
          if (e.target && e.target.id === 'vdcBetInput') {
            betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
            renderControls();
            updateStageVisuals();
          }
        });
      }

      const range = rootEl.querySelector('#vdcChanceRange');
      if (range) {
        range.addEventListener('input', () => {
          chancePct = Math.max(2, Math.min(95, Math.floor(Number(range.value) || 50)));
          updateStageVisuals();
          const uBtn = rootEl.querySelector('[data-vdc-mode="under"]');
          const oBtn = rootEl.querySelector('[data-vdc-mode="over"]');
          if (uBtn) uBtn.textContent = V.t('dice.modeUnder', { t: `${chancePct}.00` });
          if (oBtn) oBtn.textContent = V.t('dice.modeOver', { t: `${100 - chancePct}.00` });
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();
      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (!isRolling) renderControls();
      }));

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (!shouldRequireHold()) {
          e.preventDefault();
          executeRoll();
        }
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      clearTimeout(rollTimer);
      rollTimer = null;
      isRolling = false;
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
      id: 'dice',
      category: 'games',
      order: 58,
      icon: '⚄',
      titleKey: 'games.dice',
      descKey: 'ui.moduleDesc.dice',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(DICE_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, DICE_DICT[lang]);
    });
    vault.registerGame(createDiceModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
