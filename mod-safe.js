/* ==========================================================================
   MECEPY VAULT v2 — Moduł Sejfu (3 z 9 skrytek + ochrona sesji F5)
   Rejestracja: window.MecepyVault.registerGame({ id: 'safe', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const SAFE_DICT = {
    pl: {
      'safe.choose': 'Wybierz skarbiec',
      'safe.alarmsCount': '{n} alarmy / 9 skrytek',
      'safe.btnStart': 'Włam się ({price})',
      'safe.btnStartHold': 'Przytrzymaj, aby otworzyć ({price})',
      'safe.btnCashout': 'Zabierz łup ({amount})',
      'safe.btnRandom': 'Losowa skrytka (R)',
      'safe.currentMult': 'Mnożnik łupu',
      'safe.nextMult': 'Następna skrytka',
      'safe.safeLeft': 'Bezpieczne skrytki',
      'safe.resumed': 'Wznowiono otwarty sejf',
      'safe.winBanner': 'Skok udany! Zabrano +{payout} ({mult}×)!',
      'safe.perfectBanner': 'SKARBIEC WYCZYSZCZONY! +{payout} ({mult}×) + bonus +{sh} SH!',
      'safe.alarmBanner': 'ALARM! Ochrona zamknęła skarbiec — wkład utracony.',
      'safe.lockedLevel': 'Wymagany poz. {lvl}',
      'safe.finishFirst': 'Najpierw zakończ bieżący skok na sejf.',
      'safe.hint': 'Otwieraj pancerne skrytki 3×3. Wypłać łup w dowolnym momencie zanim włączysz alarm.'
    },
    en: {
      'safe.choose': 'Select a vault',
      'safe.alarmsCount': '{n} alarms / 9 boxes',
      'safe.btnStart': 'Crack vault ({price})',
      'safe.btnStartHold': 'Hold to enter ({price})',
      'safe.btnCashout': 'Take loot ({amount})',
      'safe.btnRandom': 'Random box (R)',
      'safe.currentMult': 'Loot multiplier',
      'safe.nextMult': 'Next box',
      'safe.safeLeft': 'Safe boxes left',
      'safe.resumed': 'Active vault heist resumed',
      'safe.winBanner': 'Heist succeeded! Took +{payout} ({mult}×)!',
      'safe.perfectBanner': 'VAULT CLEARED! +{payout} ({mult}×) + bonus +{sh} SH!',
      'safe.alarmBanner': 'ALARM TRIGGERED! Vault locked down — stake lost.',
      'safe.lockedLevel': 'Lvl {lvl} required',
      'safe.finishFirst': 'Finish your current vault heist first.',
      'safe.hint': 'Open 3×3 steel deposit boxes. Cash out anytime before tripping an alarm.'
    },
    es: {
      'safe.choose': 'Elige una bóveda',
      'safe.alarmsCount': '{n} alarmas / 9 cajas',
      'safe.btnStart': 'Abrir bóveda ({price})',
      'safe.btnStartHold': 'Mantén para entrar ({price})',
      'safe.btnCashout': 'Retirar botín ({amount})',
      'safe.btnRandom': 'Caja aleatoria (R)',
      'safe.currentMult': 'Multiplicador',
      'safe.nextMult': 'Siguiente caja',
      'safe.safeLeft': 'Cajas seguras',
      'safe.resumed': 'Bóveda activa reanudada',
      'safe.winBanner': '¡Golpe exitoso! Retiraste +{payout} ({mult}×)!',
      'safe.perfectBanner': '¡BÓVEDA VACIADA! +{payout} ({mult}×) + bono +{sh} SH!',
      'safe.alarmBanner': '¡ALARMA! Bóveda sellada — apuesta perdida.',
      'safe.lockedLevel': 'Requiere niv. {lvl}',
      'safe.finishFirst': 'Termina primero la bóveda actual.',
      'safe.hint': 'Abre cajas fuertes 3×3 y retira tu botín antes de activar una alarma.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModSafeStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModSafeStyles';
    style.textContent = `
      .vsf-tiers {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 10px;
      }
      .vsf-tier {
        --sf-acc: var(--v-accent);
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 13px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(255,255,255,0.045), rgba(9,12,18,0.95));
        border: 1px solid var(--v-border);
        border-top: 2.5px solid var(--sf-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.15s var(--v-ease), border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .vsf-tier:hover {
        transform: translateY(-2px);
        border-color: var(--sf-acc);
      }
      .vsf-tier.active {
        border-color: var(--sf-acc);
        box-shadow: 0 0 0 1px var(--sf-acc), 0 12px 26px -16px var(--sf-acc);
      }
      .vsf-tier.is-locked {
        opacity: 0.55;
      }

      .vsf-hud {
        width: min(440px, 100%);
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .vsf-hud-cell {
        padding: 10px 8px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .vsf-hud-cell span {
        font-size: 0.66rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vsf-hud-cell strong {
        font-size: 1rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      /* Pancerna siatka sejfu 3x3 */
      .vsf-vault-frame {
        width: min(400px, 100%);
        padding: 14px;
        border-radius: 18px;
        background: linear-gradient(165deg, #1b2232 0%, #0b0f18 100%);
        border: 2px solid var(--v-border-strong);
        box-shadow: 0 24px 48px -20px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255,255,255,0.1);
      }
      .vsf-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }
      .vsf-box {
        position: relative;
        aspect-ratio: 1 / 1;
        border-radius: 12px;
        background: linear-gradient(155deg, #252f44 0%, #111726 100%);
        border: 1.5px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 6px 0 rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255,255,255,0.12);
        color: var(--v-text-secondary);
        font-family: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 6px;
        transition: transform 0.15s var(--v-ease), border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
      }
      .vsf-box:hover:not(:disabled) {
        transform: translateY(-2px);
        border-color: var(--v-accent);
        box-shadow: 0 8px 0 rgba(0, 0, 0, 0.55), 0 0 20px -8px var(--v-accent);
      }
      .vsf-box:disabled {
        cursor: default;
      }
      .vsf-box-num {
        position: absolute;
        top: 6px;
        left: 8px;
        font-size: 0.65rem;
        font-weight: 800;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        color: var(--v-text-muted);
      }
      .vsf-box-handle {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.22);
        background: rgba(7, 10, 16, 0.65);
        display: grid;
        place-items: center;
        font-size: 1.05rem;
      }
      .vsf-box.is-open-loot {
        background: radial-gradient(circle at 50% 35%, rgba(52, 211, 153, 0.28), rgba(10, 24, 20, 0.96));
        border-color: rgba(52, 211, 153, 0.78);
        color: #34d399;
        box-shadow: 0 2px 0 rgba(0, 0, 0, 0.45), inset 0 0 22px rgba(52, 211, 153, 0.18);
        transform: translateY(1px);
      }
      .vsf-box.is-open-alarm {
        background: radial-gradient(circle at 50% 35%, rgba(248, 113, 113, 0.38), rgba(34, 10, 14, 0.96));
        border-color: rgba(248, 113, 113, 0.88);
        color: #f87171;
        box-shadow: 0 0 26px -6px rgba(248, 113, 113, 0.8);
        transform: translateY(1px);
      }
      .vsf-box.is-reveal-alarm {
        background: rgba(248, 113, 113, 0.1);
        border-color: rgba(248, 113, 113, 0.35);
        color: rgba(248, 113, 113, 0.82);
        box-shadow: none;
        opacity: 0.78;
      }
      .vsf-box.is-reveal-loot {
        background: rgba(52, 211, 153, 0.06);
        border-color: rgba(52, 211, 153, 0.22);
        color: rgba(52, 211, 153, 0.55);
        box-shadow: none;
        opacity: 0.65;
      }

      .vsf-banner {
        width: min(440px, 100%);
        padding: 11px 14px;
        border-radius: 10px;
        font-size: 0.86rem;
        font-weight: 700;
        text-align: center;
      }
      .vsf-banner.is-win { background: rgba(52, 211, 153, 0.13); border: 1px solid rgba(52, 211, 153, 0.45); color: var(--v-ok); }
      .vsf-banner.is-lose { background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: var(--v-danger); }
      .vsf-banner.is-info { background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.42); color: var(--v-warn); }

      @media (max-width: 600px) {
        .vsf-tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  function createSafeModule() {
    let V = null;
    let rootEl = null;

    const HOUSE_EDGE = 0.06;

    let selectedTierId = null;
    let activeSession = null;
    let resumedNotice = false;
    let lastRound = null;

    let unsubs = [];
    let keydownHandler = null;

    function getTier(id) {
      const list = V.Catalog.SAFE_TIERS || [];
      return list.find((t) => t.id === (id || selectedTierId)) || list[0];
    }

    function getCurrentMult(sess) {
      if (!sess || !sess.opened || sess.opened.length === 0) return 1.00;
      return V.Rng.calculateMinesMultiplier(sess.boxes, sess.alarms, sess.opened.length, HOUSE_EDGE);
    }

    function getNextMult(sess, tier) {
      const boxes = sess ? sess.boxes : tier.boxes;
      const alarms = sess ? sess.alarms : tier.alarms;
      const nextStep = (sess && sess.opened ? sess.opened.length : 0) + 1;
      if (nextStep > boxes - alarms) return 0;
      return V.Rng.calculateMinesMultiplier(boxes, alarms, nextStep, HOUSE_EDGE);
    }

    function shouldRequireHold(tier) {
      if (!tier) return false;
      const betMc = V.Economy.toMcValue(tier.currency, tier.bet);
      const bal = V.Economy.getBalance(tier.currency);
      return betMc >= 1000 || (bal > 0 && tier.bet >= bal * 0.4);
    }

    // --- START SKOKU NA SEJF (COMMIT-BEFORE-PLAY) ---
    function startHeist() {
      if (activeSession || V.State.isTabLocked()) return;
      const s = V.State.getState();
      if (s && s.activeSession && s.activeSession.game !== 'safe') {
        V.toast(V.errorMessage('ACTIVE_SESSION'), 'error');
        return;
      }

      const tier = getTier();
      if (!tier) return;
      if ((s.level || 1) < (tier.minLevel || 1)) {
        V.toast(V.errorMessage('LEVEL_REQUIRED', { lvl: tier.minLevel }), 'error');
        return;
      }
      if (!V.Economy.canAfford(tier.currency, tier.bet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency: tier.currency }), 'error');
        return;
      }

      const gen = V.Rng.generateSafeVault(tier.boxes, tier.alarms);
      const session = {
        game: 'safe',
        sessionId: V.Rng.generateUid('sfe'),
        tierId: tier.id,
        currency: tier.currency,
        bet: tier.bet,
        boxes: tier.boxes,
        alarms: tier.alarms,
        alarmIndices: gen.alarmIndices,
        opened: [],
        startedAt: Date.now()
      };

      const tx = V.Economy.transact({
        spend: { [tier.currency]: tier.bet },
        reason: 'safe_start',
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

    function openBox(idx, boxBtn) {
      if (!activeSession || V.State.isTabLocked()) return;
      const n = Math.floor(Number(idx));
      if (n < 0 || n >= activeSession.boxes) return;
      if (activeSession.opened.includes(n)) return;

      const isAlarm = activeSession.alarmIndices.includes(n);

      if (isAlarm) {
        const finished = {
          won: false,
          perfect: false,
          currency: activeSession.currency,
          bet: activeSession.bet,
          payout: 0,
          mult: 0,
          bonusSh: 0,
          alarmIndices: activeSession.alarmIndices.slice(),
          opened: activeSession.opened.slice(),
          hitAlarmIdx: n
        };

        V.Economy.transact({
          xp: 4,
          statsDelta: { gamesPlayed: 1 },
          reason: 'safe_alarm',
          immediate: true,
          backup: true,
          history: { type: 'safe', won: false, tierId: activeSession.tierId, opened: finished.opened.length },
          onMutate: (st) => {
            st.activeSession = null;
            return true;
          }
        });

        activeSession = null;
        resumedNotice = false;
        lastRound = finished;

        if (V.Audio && V.Audio.playMineBoom) V.Audio.playMineBoom();
        if (V.Fx && V.Fx.shake) V.Fx.shake(rootEl && rootEl.querySelector('#vsfStage'), 'medium');
        if (V.Fx && V.Fx.vibrate) V.Fx.vibrate([70, 35, 90]);
        renderAll();
        return;
      }

      const nextOpened = activeSession.opened.concat(n);
      const maxSafe = activeSession.boxes - activeSession.alarms;

      if (nextOpened.length >= maxSafe) {
        activeSession.opened = nextOpened;
        if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(nextOpened.length + 2);
        cashoutHeist(true);
        return;
      }

      const mut = V.State.mutate((st) => {
        if (!st.activeSession || st.activeSession.game !== 'safe') return false;
        if (!st.activeSession.opened.includes(n)) st.activeSession.opened.push(n);
        activeSession = st.activeSession;
        return true;
      }, { immediate: true, reason: 'safe_step' });

      if (!mut.ok) return;

      if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(activeSession.opened.length);
      if (V.Fx && V.Fx.getAnimLevel() === 'full' && boxBtn) {
        V.Fx.burst({ origin: boxBtn, count: 16, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'diamond' });
      }
      renderAll();
    }

    function cashoutHeist(isPerfect = false) {
      if (!activeSession || V.State.isTabLocked()) return;
      if (!activeSession.opened.length) return;

      const mult = getCurrentMult(activeSession);
      const payout = Math.floor(activeSession.bet * mult);
      const bonusSh = isPerfect ? Math.max(25, Math.round(V.Economy.toMcValue(activeSession.currency, activeSession.bet) * 0.15)) : 0;

      const credit = {};
      if (payout > 0) credit[activeSession.currency] = payout;
      if (bonusSh > 0) credit.SH = (credit.SH || 0) + bonusSh;

      const finished = {
        won: true,
        perfect: Boolean(isPerfect),
        currency: activeSession.currency,
        bet: activeSession.bet,
        payout,
        mult,
        bonusSh,
        alarmIndices: activeSession.alarmIndices.slice(),
        opened: activeSession.opened.slice(),
        hitAlarmIdx: -1
      };

      const tx = V.Economy.transact({
        credit,
        xp: Math.min(120, Math.max(8, Math.round(finished.opened.length * 7 + mult * 3))),
        statsDelta: { gamesPlayed: 1 },
        reason: 'safe_cashout',
        immediate: true,
        backup: true,
        history: { type: 'safe', won: true, tierId: activeSession.tierId, payout, mult, perfect: isPerfect },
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

      const stage = rootEl && rootEl.querySelector('#vsfStage');
      if (isPerfect || mult >= 7) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('legendary', 'gold');
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity('legendary', 'gold', stage);
      } else {
        if (V.Audio && V.Audio.playSell) V.Audio.playSell();
        if (V.Fx && V.Fx.burst) V.Fx.burst({ origin: stage, count: 24, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'diamond' });
      }
      renderAll();
    }

    function openRandomBox() {
      if (!activeSession || V.State.isTabLocked()) return;
      const closed = [];
      for (let i = 0; i < activeSession.boxes; i++) {
        if (!activeSession.opened.includes(i)) closed.push(i);
      }
      if (!closed.length) return;
      const pick = V.Rng.pickOne(closed);
      const btn = rootEl && rootEl.querySelector(`.vsf-box[data-vsf-idx="${pick}"]`);
      openBox(pick, btn);
    }

    // --- RENDER ---
    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('safe.choose'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('safe.hint'))}</span>
          </div>
          <div class="vsf-tiers" id="vsfTiers"></div>
        </div>

        <div class="v-stage" id="vsfStage" style="padding:18px 16px;">
          <div class="vsf-hud" id="vsfHud"></div>
          <div class="vsf-vault-frame">
            <div class="vsf-grid" id="vsfGrid"></div>
          </div>
          <div id="vsfBannerHost" style="width:100%;display:flex;justify-content:center;"></div>
          <div class="v-btn-row" id="vsfActions" style="justify-content:center;width:100%;"></div>
        </div>
      `;
      renderAll();
      bindEvents();
    }

    function renderTiers() {
      const wrap = rootEl && rootEl.querySelector('#vsfTiers');
      if (!wrap) return;
      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;

      wrap.innerHTML = (V.Catalog.SAFE_TIERS || []).map((t) => {
        const isActive = t.id === selectedTierId;
        const locked = lvl < (t.minLevel || 1);
        return `
          <button type="button" class="vsf-tier ${isActive ? 'active' : ''} ${locked ? 'is-locked' : ''}"
            data-vsf-tier="${V.escapeHtml(t.id)}" style="--sf-acc:${V.escapeHtml(t.accent || '#fbbf24')};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="font-size:0.88rem;">${V.escapeHtml(V.pick(t.name))}</strong>
              ${locked
                ? `<span class="v-tag" style="color:var(--v-danger);">${V.escapeHtml(V.t('safe.lockedLevel', { lvl: t.minLevel }))}</span>`
                : `<span class="v-tag">${V.escapeHtml(V.t('safe.alarmsCount', { n: t.alarms }))}</span>`
              }
            </div>
            <div style="font-size:0.86rem;font-weight:800;">${V.UI.formatCurrencyInline(t.currency, t.bet)}</div>
          </button>
        `;
      }).join('');
    }

    function renderHud() {
      const hud = rootEl && rootEl.querySelector('#vsfHud');
      const tier = getTier();
      if (!hud || !tier) return;

      const curMult = activeSession ? getCurrentMult(activeSession) : (lastRound && lastRound.won ? lastRound.mult : 1.00);
      const nextMult = getNextMult(activeSession, tier);
      const boxes = activeSession ? activeSession.boxes : tier.boxes;
      const alarms = activeSession ? activeSession.alarms : tier.alarms;
      const safeLeft = Math.max(0, boxes - alarms - (activeSession ? activeSession.opened.length : 0));

      hud.innerHTML = `
        <div class="vsf-hud-cell">
          <span>${V.escapeHtml(V.t('safe.currentMult'))}</span>
          <strong style="color:${curMult > 1 ? 'var(--v-ok)' : 'var(--v-text)'};">${curMult.toFixed(2)}×</strong>
        </div>
        <div class="vsf-hud-cell">
          <span>${V.escapeHtml(V.t('safe.nextMult'))}</span>
          <strong style="color:var(--v-accent);">${nextMult > 0 ? `${nextMult.toFixed(2)}×` : '—'}</strong>
        </div>
        <div class="vsf-hud-cell">
          <span>${V.escapeHtml(V.t('safe.safeLeft'))}</span>
          <strong>${safeLeft} / ${boxes - alarms}</strong>
        </div>
      `;
    }

    function renderGrid() {
      const grid = rootEl && rootEl.querySelector('#vsfGrid');
      if (!grid) return;

      const playing = Boolean(activeSession);
      const openedSet = new Set(playing ? activeSession.opened : (lastRound ? lastRound.opened : []));
      const alarmSet = new Set(!playing && lastRound ? lastRound.alarmIndices : []);
      const hitIdx = !playing && lastRound ? lastRound.hitAlarmIdx : -1;

      const html = [];
      for (let i = 0; i < 9; i++) {
        let cls = 'vsf-box';
        let sym = '●';
        let disabled = !playing || V.State.isTabLocked();

        if (playing) {
          if (openedSet.has(i)) {
            cls += ' is-open-loot';
            sym = '◆';
            disabled = true;
          }
        } else if (lastRound) {
          disabled = true;
          if (i === hitIdx) {
            cls += ' is-open-alarm';
            sym = '⚠';
          } else if (openedSet.has(i)) {
            cls += ' is-open-loot';
            sym = '◆';
          } else if (alarmSet.has(i)) {
            cls += ' is-reveal-alarm';
            sym = '⚠';
          } else {
            cls += ' is-reveal-loot';
            sym = '◇';
          }
        }

        html.push(`
          <button type="button" class="${cls}" data-vsf-idx="${i}" ${disabled ? 'disabled' : ''}>
            <span class="vsf-box-num">#0${i + 1}</span>
            <span class="vsf-box-handle" aria-hidden="true">${sym}</span>
          </button>
        `);
      }
      grid.innerHTML = html.join('');
    }

    function renderBannerAndActions() {
      const bHost = rootEl && rootEl.querySelector('#vsfBannerHost');
      const aHost = rootEl && rootEl.querySelector('#vsfActions');
      const tier = getTier();
      if (!bHost || !aHost || !tier) return;

      if (activeSession && resumedNotice) {
        bHost.innerHTML = `<div class="vsf-banner is-info">${V.escapeHtml(V.t('safe.resumed'))}</div>`;
      } else if (!activeSession && lastRound) {
        if (lastRound.won) {
          const pStr = `${V.formatNumber(lastRound.payout)} ${V.t(`currency.${lastRound.currency}.short`)}`;
          const key = lastRound.perfect ? 'safe.perfectBanner' : 'safe.winBanner';
          bHost.innerHTML = `<div class="vsf-banner is-win">${V.escapeHtml(V.t(key, { payout: pStr, mult: lastRound.mult.toFixed(2), sh: V.formatNumber(lastRound.bonusSh) }))}</div>`;
        } else {
          bHost.innerHTML = `<div class="vsf-banner is-lose">${V.escapeHtml(V.t('safe.alarmBanner'))}</div>`;
        }
      } else {
        bHost.innerHTML = '';
      }

      if (activeSession) {
        const openedCount = activeSession.opened.length;
        const payout = Math.floor(activeSession.bet * getCurrentMult(activeSession));
        const pStr = `${V.formatNumber(payout)} ${V.t(`currency.${activeSession.currency}.short`)}`;
        aHost.innerHTML = `
          <button type="button" class="v-btn v-btn-ok" id="vsfCashoutBtn" ${openedCount > 0 && !V.State.isTabLocked() ? '' : 'disabled'}>
            ${V.escapeHtml(V.t('safe.btnCashout', { amount: pStr }))}
          </button>
          <button type="button" class="v-btn v-btn-secondary" id="vsfRandomBtn" ${V.State.isTabLocked() ? 'disabled' : ''}>
            ${V.escapeHtml(V.t('safe.btnRandom'))}
          </button>
        `;
      } else {
        const s = V.State.getState();
        const lvl = s ? (s.level || 1) : 1;
        const canEnter = lvl >= (tier.minLevel || 1) && V.Economy.canAfford(tier.currency, tier.bet) && !V.State.isTabLocked();
        const reqHold = canEnter && shouldRequireHold(tier);
        const priceStr = `${V.formatNumber(tier.bet)} ${V.t(`currency.${tier.currency}.short`)}`;
        aHost.innerHTML = `
          <button type="button"
            class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
            id="vsfStartBtn"
            ${reqHold ? 'data-hold-ms="850"' : ''}
            ${canEnter ? '' : 'disabled'}>
            <span>${V.escapeHtml(V.t(reqHold ? 'safe.btnStartHold' : 'safe.btnStart', { price: priceStr }))}</span>
          </button>
        `;
      }
    }

    function renderAll() {
      renderTiers();
      renderHud();
      renderGrid();
      renderBannerAndActions();
    }

    function bindEvents() {
      if (!rootEl) return;

      const tiers = rootEl.querySelector('#vsfTiers');
      if (tiers) {
        tiers.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-vsf-tier]');
          if (!btn) return;
          if (activeSession) {
            V.toast(V.t('safe.finishFirst'), 'warn');
            return;
          }
          selectedTierId = btn.dataset.vsfTier;
          lastRound = null;
          if (V.Audio) V.Audio.playClick();
          renderAll();
        });
      }

      const grid = rootEl.querySelector('#vsfGrid');
      if (grid) {
        grid.addEventListener('click', (e) => {
          const box = e.target.closest('[data-vsf-idx]');
          if (!box || box.disabled) return;
          openBox(box.dataset.vsfIdx, box);
        });
      }

      const act = rootEl.querySelector('#vsfActions');
      if (act) {
        act.addEventListener('click', (e) => {
          const stBtn = e.target.closest('#vsfStartBtn');
          if (stBtn && !stBtn.disabled && !stBtn.hasAttribute('data-hold-ms')) {
            startHeist();
            return;
          }
          if (e.target.closest('#vsfCashoutBtn')) {
            cashoutHeist(false);
            return;
          }
          if (e.target.closest('#vsfRandomBtn')) {
            openRandomBox();
          }
        });

        act.addEventListener('vault:holdconfirm', (e) => {
          const stBtn = e.target.closest('#vsfStartBtn');
          if (stBtn && !stBtn.disabled) startHeist();
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      const existing = V.getActiveSession('safe');
      if (existing && Array.isArray(existing.alarmIndices)) {
        activeSession = existing;
        selectedTierId = existing.tierId || (V.Catalog.SAFE_TIERS[0] && V.Catalog.SAFE_TIERS[0].id);
        resumedNotice = true;
        lastRound = null;
      } else {
        activeSession = null;
        resumedNotice = false;
        lastRound = null;
        if (!selectedTierId && V.Catalog.SAFE_TIERS.length) {
          selectedTierId = V.Catalog.SAFE_TIERS[0].id;
        }
      }

      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (!activeSession) renderBannerAndActions();
      }));

      keydownHandler = (e) => {
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (e.code === 'KeyR' && activeSession) {
          e.preventDefault();
          openRandomBox();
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
      id: 'safe',
      category: 'games',
      order: 60,
      icon: '▣',
      titleKey: 'games.safe',
      descKey: 'ui.moduleDesc.safe',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(SAFE_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, SAFE_DICT[lang]);
    });
    vault.registerGame(createSafeModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
