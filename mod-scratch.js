/* ==========================================================================
   MECEPY VAULT v2 — Moduł Zdrapek (Folia Canvas, 10 rodzajów, ochrona F5)
   Rejestracja: window.MecepyVault.registerGame({ id: 'scratch', category: 'shop' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const SCRATCH_DICT = {
    pl: {
      'sc.filterAll': 'Wszystkie',
      'sc.seasonal': 'Sezon',
      'sc.lvlReq': 'Poz. {lvl}',
      'sc.btnBuy': 'Kup zdrapkę ({price})',
      'sc.btnBuyHold': 'Przytrzymaj ({price})',
      'sc.btnInstant': 'Kup i sprawdź od razu',
      'sc.btnRevealAll': 'Zdrap całość',
      'sc.ruleHint': 'Zdrap folię, aby odsłonić 6 pól. Trzy takie same kwoty oznaczają wygraną!',
      'sc.resumed': 'Wznowiono rozpoczętą zdrapkę',
      'sc.winBanner': 'Wygrana! Trafiono 3× {reward}!',
      'sc.missBanner': 'Pusty los — brak 3 identycznych kwot.',
      'sc.progress': 'Odsłonięto: {pct}%',
      'sc.emptyFilter': 'Brak zdrapek dla wybranej waluty.'
    },
    en: {
      'sc.filterAll': 'All',
      'sc.seasonal': 'Season',
      'sc.lvlReq': 'Lvl {lvl}',
      'sc.btnBuy': 'Buy ticket ({price})',
      'sc.btnBuyHold': 'Hold ({price})',
      'sc.btnInstant': 'Buy & instant reveal',
      'sc.btnRevealAll': 'Scratch all',
      'sc.ruleHint': 'Scratch off the foil to uncover 6 fields. Match 3 identical values to win!',
      'sc.resumed': 'Unfinished scratch card resumed',
      'sc.winBanner': 'Winner! Matched 3× {reward}!',
      'sc.missBanner': 'No prize — no 3 matching amounts.',
      'sc.progress': 'Revealed: {pct}%',
      'sc.emptyFilter': 'No scratch cards for the selected currency.'
    },
    es: {
      'sc.filterAll': 'Todas',
      'sc.seasonal': 'Temp.',
      'sc.lvlReq': 'Niv. {lvl}',
      'sc.btnBuy': 'Comprar boleto ({price})',
      'sc.btnBuyHold': 'Mantén ({price})',
      'sc.btnInstant': 'Comprar y revelar',
      'sc.btnRevealAll': 'Rascar todo',
      'sc.ruleHint': 'Rasca la lámina para ver 6 casillas. ¡3 premios iguales ganan!',
      'sc.resumed': 'Rasca pendiente reanudado',
      'sc.winBanner': '¡Premio! ¡3× {reward}!',
      'sc.missBanner': 'Sin premio — no hubo 3 iguales.',
      'sc.progress': 'Descubierto: {pct}%',
      'sc.emptyFilter': 'No hay rascas para esta moneda.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModScratchStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModScratchStyles';
    style.textContent = `
      .vsc-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 10px;
      }
      .vsc-tile {
        --s-acc: var(--v-accent);
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 11px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(24, 30, 46, 0.94), rgba(10, 14, 22, 0.97));
        border: 1.5px solid var(--v-border);
        border-top: 2.5px solid var(--s-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.15s var(--v-ease), border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .vsc-tile:hover { transform: translateY(-2px); border-color: var(--s-acc); }
      .vsc-tile.active { border-color: var(--s-acc); box-shadow: 0 0 0 1px var(--s-acc), 0 14px 28px -18px var(--s-acc); }
      .vsc-tile.is-locked { opacity: 0.56; }
      .vsc-tile-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 9px;
        overflow: hidden;
        background: #070a12;
      }

      /* Bilet zdrapki */
      .vsc-ticket {
        --s-acc: #fbbf24;
        width: min(460px, 100%);
        padding: 16px;
        border-radius: 18px;
        background:
          radial-gradient(circle at 50% 0%, rgba(255,255,255,0.06), transparent 62%),
          linear-gradient(165deg, #1d2436 0%, #0b0f18 100%);
        border: 2px solid var(--s-acc);
        box-shadow: 0 22px 44px -20px rgba(0,0,0,0.95);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vsc-ticket-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .vsc-scratch-box {
        position: relative;
        width: 100%;
        height: 210px;
        border-radius: 12px;
        overflow: hidden;
        background: #080b13;
        border: 1.5px solid rgba(255,255,255,0.14);
        user-select: none;
        -webkit-user-select: none;
      }
      .vsc-prize-grid {
        width: 100%;
        height: 100%;
        padding: 10px;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .vsc-cell {
        border-radius: 10px;
        background: rgba(18, 24, 38, 0.94);
        border: 1px solid var(--v-border-strong);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 6px;
        text-align: center;
      }
      .vsc-cell.is-match {
        background: radial-gradient(circle at 50% 35%, rgba(52, 211, 153, 0.25), rgba(10, 26, 22, 0.96));
        border-color: rgba(52, 211, 153, 0.8);
        box-shadow: inset 0 0 18px rgba(52, 211, 153, 0.22);
      }
      .vsc-foil-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 4;
        touch-action: none;
        cursor: crosshair;
        transition: opacity 0.28s ease;
      }
      .vsc-foil-canvas.is-done {
        opacity: 0;
        pointer-events: none;
      }

      .vsc-banner {
        width: min(460px, 100%);
        padding: 11px 14px;
        border-radius: 10px;
        font-size: 0.86rem;
        font-weight: 700;
        text-align: center;
      }
      .vsc-banner.is-win { background: rgba(52, 211, 153, 0.13); border: 1px solid rgba(52, 211, 153, 0.45); color: var(--v-ok); }
      .vsc-banner.is-lose { background: rgba(148, 163, 184, 0.1); border: 1px solid rgba(148, 163, 184, 0.3); color: var(--v-text-secondary); }
      .vsc-banner.is-info { background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.42); color: var(--v-warn); }

      @media (max-width: 640px) {
        .vsc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .vsc-scratch-box { height: 186px; }
      }
    `;
    document.head.appendChild(style);
  }

  function createScratchModule() {
    let V = null;
    let rootEl = null;

    const CURRENCY_FILTERS = ['all', 'MC', 'SH', 'CR', 'NV', 'ST'];

    let currencyFilter = 'all';
    let selectedId = null;
    let activeSession = null;
    let resumedNotice = false;
    let lastReveal = null;

    let isDrawing = false;
    let scratchPct = 0;
    let foilCanvas = null;
    let foilCtx = null;
    let checkCounter = 0;
    let revealing = false;

    let unsubs = [];

    function getFilteredList() {
      return V.Catalog.SCRATCH_CARDS.filter((sc) => currencyFilter === 'all' || sc.currency === currencyFilter);
    }

    function getSelectedDef() {
      const id = activeSession ? activeSession.scratchId : selectedId;
      const sc = id ? V.Catalog.getScratch(id) : null;
      if (sc) return sc;
      const list = getFilteredList();
      return list[0] || V.Catalog.SCRATCH_CARDS[0] || null;
    }

    function shouldRequireHold(scDef) {
      if (!scDef) return false;
      const mcVal = V.Economy.toMcValue(scDef.currency, scDef.price);
      const bal = V.Economy.getBalance(scDef.currency);
      return mcVal >= 1200 || (bal > 0 && scDef.price >= bal * 0.45);
    }

    function paintFoil(scDef) {
      if (!foilCanvas) return;
      const rect = foilCanvas.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || 400));
      const h = Math.max(150, Math.round(rect.height || 200));
      foilCanvas.width = w;
      foilCanvas.height = h;
      foilCtx = foilCanvas.getContext('2d', { willReadFrequently: true });
      if (!foilCtx) return;

      foilCanvas.classList.remove('is-done');
      const acc = (scDef && scDef.accent) || '#cbd5e1';
      const dark = (scDef && scDef.foilColor) || '#475569';

      const grad = foilCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, dark);
      grad.addColorStop(0.32, acc);
      grad.addColorStop(0.55, '#e2e8f0');
      grad.addColorStop(0.78, acc);
      grad.addColorStop(1, dark);

      foilCtx.globalCompositeOperation = 'source-over';
      foilCtx.fillStyle = grad;
      foilCtx.fillRect(0, 0, w, h);

      // Subtelny wzór ukośnych linii na folii
      foilCtx.strokeStyle = 'rgba(255,255,255,0.2)';
      foilCtx.lineWidth = 2;
      for (let x = -h; x < w + h; x += 22) {
        foilCtx.beginPath();
        foilCtx.moveTo(x, 0);
        foilCtx.lineTo(x + h, h);
        foilCtx.stroke();
      }

      foilCtx.fillStyle = 'rgba(7, 10, 18, 0.72)';
      foilCtx.font = '800 18px Inter, system-ui, sans-serif';
      foilCtx.textAlign = 'center';
      foilCtx.textBaseline = 'middle';
      foilCtx.fillText('MECEPY VAULT', w / 2, h / 2);

      scratchPct = 0;
      updatePctText();
    }

    function updatePctText() {
      const el = rootEl && rootEl.querySelector('#vscPctLbl');
      if (el) el.textContent = V.t('sc.progress', { pct: Math.min(100, Math.round(scratchPct)) });
    }

    function eraseAt(clientX, clientY) {
      if (!foilCanvas || !foilCtx || !activeSession || revealing) return;
      const rect = foilCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = ((clientX - rect.left) / rect.width) * foilCanvas.width;
      const y = ((clientY - rect.top) / rect.height) * foilCanvas.height;

      foilCtx.globalCompositeOperation = 'destination-out';
      foilCtx.beginPath();
      foilCtx.arc(x, y, 26, 0, Math.PI * 2);
      foilCtx.fill();

      checkCounter++;
      if (checkCounter % 5 === 0) {
        measureScratched();
      }
    }

    function measureScratched() {
      if (!foilCanvas || !foilCtx || revealing) return;
      try {
        const w = foilCanvas.width;
        const h = foilCanvas.height;
        if (!w || !h) return;
        const img = foilCtx.getImageData(0, 0, w, h).data;
        let transparent = 0;
        let total = 0;
        const step = 16; // próbkowanie co 4 piksel (kanał alpha)
        for (let i = 3; i < img.length; i += step) {
          total++;
          if (img[i] < 128) transparent++;
        }
        scratchPct = total ? (transparent / total) * 100 : 0;
        updatePctText();
        if (scratchPct >= 55) {
          completeReveal();
        }
      } catch (e) {}
    }

    function buyTicket(instant = false) {
      if (activeSession || V.State.isTabLocked()) return;
      const sc = getSelectedDef();
      if (!sc) return;

      const res = V.buyScratch(sc.id, { instant });
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      resumedNotice = Boolean(res.resumed);

      if (res.instant) {
        activeSession = null;
        lastReveal = {
          scratchDef: res.scratchDef || sc,
          won: res.won,
          outcome: res.outcome,
          visualGrid: res.visualGrid
        };
        scratchPct = 100;
        renderStage();
        playRevealFeedback(lastReveal);
        return;
      }

      activeSession = res.session;
      lastReveal = null;
      if (V.Audio) V.Audio.playClick();
      renderStage();
    }

    function completeReveal() {
      if (!activeSession || revealing) return;
      revealing = true;
      const sess = activeSession;
      const scDef = V.Catalog.getScratch(sess.scratchId) || getSelectedDef();

      const res = V.revealScratch(sess.sessionId);
      revealing = false;
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      if (foilCanvas) foilCanvas.classList.add('is-done');
      activeSession = null;
      resumedNotice = false;
      lastReveal = {
        scratchDef: scDef,
        won: res.won,
        outcome: res.outcome,
        visualGrid: res.visualGrid
      };
      scratchPct = 100;
      renderStage();
      playRevealFeedback(lastReveal);
    }

    function playRevealFeedback(rev) {
      if (!rev) return;
      const ticket = rootEl && rootEl.querySelector('#vscTicket');
      if (rev.won && rev.outcome && rev.outcome.amount > 0) {
        const tier = rev.outcome.tier || 'common';
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop(tier, 'standard');
        if (V.Fx && V.Fx.celebrateRarity && (tier === 'rare' || tier === 'epic' || tier === 'legendary' || tier === 'mythic')) {
          V.Fx.celebrateRarity(tier, 'standard', ticket);
        } else if (V.Fx && V.Fx.burst) {
          V.Fx.burst({ origin: ticket, count: 20, colors: ['#34d399', '#fbbf24', '#ffffff'], shape: 'diamond' });
        }
      } else if (V.Audio && V.Audio.playError) {
        V.Audio.playError();
      }
    }

    function renderGrid() {
      const grid = rootEl && rootEl.querySelector('#vscGrid');
      if (!grid) return;

      const list = getFilteredList();
      if (!list.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('sc.emptyFilter'))}</div>`;
        return;
      }

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const sel = getSelectedDef();

      grid.innerHTML = list.map((sc) => {
        const active = sel && sel.id === sc.id;
        const locked = lvl < (sc.minLevel || 1);
        const svg = V.Art ? V.Art.renderContainerArt('scratch', sc) : '';
        return `
          <button type="button" class="vsc-tile ${active ? 'active' : ''} ${locked ? 'is-locked' : ''}"
            data-vsc-id="${V.escapeHtml(sc.id)}" style="--s-acc:${V.escapeHtml(sc.accent || '#fbbf24')};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              ${sc.seasonal
                ? `<span class="v-tag" style="color:var(--v-ok);border-color:rgba(52,211,153,0.45);font-size:0.62rem;">${V.escapeHtml(V.t('sc.seasonal'))}</span>`
                : (locked ? `<span class="v-tag" style="color:var(--v-danger);font-size:0.62rem;">${V.escapeHtml(V.t('sc.lvlReq', { lvl: sc.minLevel }))}</span>` : `<span></span>`)
              }
            </div>
            <div class="vsc-tile-art">${svg}</div>
            <div style="font-size:0.84rem;font-weight:800;line-height:1.22;">${V.escapeHtml(V.pick(sc.name))}</div>
            <div style="margin-top:auto;font-size:0.8rem;font-weight:800;">${V.UI.formatCurrencyInline(sc.currency, sc.price)}</div>
          </button>
        `;
      }).join('');
    }

    function renderStage() {
      const stage = rootEl && rootEl.querySelector('#vscStage');
      if (!stage) return;
      const sc = getSelectedDef();
      if (!sc) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const locked = lvl < (sc.minLevel || 1);
      const canBuy = !activeSession && !locked && V.Economy.canAfford(sc.currency, sc.price) && !V.State.isTabLocked();
      const reqHold = canBuy && shouldRequireHold(sc);
      const priceStr = `${V.formatNumber(sc.price)} ${V.t(`currency.${sc.currency}.short`)}`;

      const cellsSource = activeSession
        ? activeSession.visualGrid
        : (lastReveal ? lastReveal.visualGrid : null);

      const cellsHtml = cellsSource
        ? cellsSource.map((cell) => {
            const cCol = (V.Catalog.CURRENCIES[cell.currency] && V.Catalog.CURRENCIES[cell.currency].color) || '#fbbf24';
            const isWinMatch = !activeSession && lastReveal && lastReveal.won && cell.match;
            return `
              <div class="vsc-cell ${isWinMatch ? 'is-match' : ''}">
                <strong style="font-size:0.9rem;color:${cCol};font-variant-numeric:tabular-nums;">${V.escapeHtml(V.pick(cell.label))}</strong>
                <span style="font-size:0.65rem;color:var(--v-text-muted);">${V.escapeHtml(V.t(`rarity.${cell.tier || 'common'}`))}</span>
              </div>
            `;
          }).join('')
        : Array.from({ length: 6 }).map(() => `
            <div class="vsc-cell">
              <strong style="font-size:1.25rem;color:var(--v-text-muted);">?</strong>
            </div>
          `).join('');

      let bannerHtml = '';
      if (activeSession && resumedNotice) {
        bannerHtml = `<div class="vsc-banner is-info">${V.escapeHtml(V.t('sc.resumed'))}</div>`;
      } else if (!activeSession && lastReveal) {
        if (lastReveal.won && lastReveal.outcome && lastReveal.outcome.amount > 0) {
          const rewStr = `${V.formatNumber(lastReveal.outcome.amount)} ${V.t(`currency.${lastReveal.outcome.currency}.short`)}`;
          bannerHtml = `<div class="vsc-banner is-win">${V.escapeHtml(V.t('sc.winBanner', { reward: rewStr }))}</div>`;
        } else {
          bannerHtml = `<div class="vsc-banner is-lose">${V.escapeHtml(V.t('sc.missBanner'))}</div>`;
        }
      }

      stage.innerHTML = `
        <div class="vsc-ticket" id="vscTicket" style="--s-acc:${V.escapeHtml(sc.accent || '#fbbf24')};">
          <div class="vsc-ticket-head">
            <div>
              <strong style="font-size:1rem;">${V.escapeHtml(V.pick(sc.name))}</strong>
              <div style="font-size:0.72rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('sc.ruleHint'))}</div>
            </div>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vscOddsBtn">% ${V.escapeHtml(V.t('action.odds'))}</button>
          </div>

          <div class="vsc-scratch-box">
            <div class="vsc-prize-grid">${cellsHtml}</div>
            ${activeSession ? `<canvas class="vsc-foil-canvas" id="vscFoilCanvas"></canvas>` : ''}
          </div>

          ${activeSession ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span id="vscPctLbl" style="font-size:0.76rem;color:var(--v-text-secondary);font-variant-numeric:tabular-nums;">${V.escapeHtml(V.t('sc.progress', { pct: Math.round(scratchPct) }))}</span>
              <button type="button" class="v-btn v-btn-ok v-btn-sm" id="vscRevealAllBtn">${V.escapeHtml(V.t('sc.btnRevealAll'))}</button>
            </div>
          ` : `
            <div class="v-btn-row" style="justify-content:center;">
              <button type="button"
                class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
                id="vscBuyBtn"
                ${reqHold ? 'data-hold-ms="800"' : ''}
                ${canBuy ? '' : 'disabled'}>
                <span>${V.escapeHtml(locked
                  ? V.t('sc.lvlReq', { lvl: sc.minLevel })
                  : V.t(reqHold ? 'sc.btnBuyHold' : 'sc.btnBuy', { price: priceStr }))}</span>
              </button>
              <button type="button"
                class="v-btn v-btn-secondary ${reqHold ? 'v-hold-btn' : ''}"
                id="vscInstantBtn"
                ${reqHold ? 'data-hold-ms="800"' : ''}
                ${canBuy ? '' : 'disabled'}>
                <span>${V.escapeHtml(V.t('sc.btnInstant'))}</span>
              </button>
            </div>
          `}
        </div>
        ${bannerHtml}
      `;

      foilCanvas = stage.querySelector('#vscFoilCanvas');
      if (activeSession && foilCanvas) {
        paintFoil(sc);
        bindFoilEvents();
      }
    }

    function bindFoilEvents() {
      if (!foilCanvas) return;
      foilCanvas.addEventListener('pointerdown', (e) => {
        if (!activeSession) return;
        e.preventDefault();
        isDrawing = true;
        if (foilCanvas.setPointerCapture) {
          try { foilCanvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        eraseAt(e.clientX, e.clientY);
        if (V.Audio && typeof V.Audio.playScratch === 'function') V.Audio.playScratch();
      });
      foilCanvas.addEventListener('pointermove', (e) => {
        if (!isDrawing || !activeSession) return;
        e.preventDefault();
        eraseAt(e.clientX, e.clientY);
      });
      const stopDraw = () => {
        if (!isDrawing) return;
        isDrawing = false;
        measureScratched();
      };
      foilCanvas.addEventListener('pointerup', stopDraw);
      foilCanvas.addEventListener('pointercancel', stopDraw);
    }

    function renderLayout() {
      if (!rootEl) return;

      const curChips = CURRENCY_FILTERS.map((code) => {
        const active = currencyFilter === code;
        const cDef = code !== 'all' ? V.Catalog.CURRENCIES[code] : null;
        return `<button type="button" class="v-chip ${active ? 'active' : ''}" data-vsc-cur="${code}" style="${!active && cDef ? `color:${cDef.color};border-color:${cDef.color}55;` : ''}">${V.escapeHtml(code === 'all' ? V.t('sc.filterAll') : V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('games.scratch'))}</span>
            <div class="v-filter-chips" id="vscCurChips">${curChips}</div>
          </div>
          <div class="vsc-grid" id="vscGrid"></div>
        </div>

        <div class="v-stage" id="vscStage" style="gap:14px;"></div>
      `;

      renderGrid();
      renderStage();
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const chips = rootEl.querySelector('#vscCurChips');
      if (chips) {
        chips.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vsc-cur]');
          if (!b || activeSession) return;
          currencyFilter = b.dataset.vscCur;
          chips.querySelectorAll('[data-vsc-cur]').forEach((el) => el.classList.toggle('active', el.dataset.vscCur === currencyFilter));
          const list = getFilteredList();
          if (list.length && !list.some((sc) => sc.id === selectedId)) {
            selectedId = list[0].id;
            lastReveal = null;
          }
          if (V.Audio) V.Audio.playClick();
          renderGrid();
          renderStage();
        });
      }

      const grid = rootEl.querySelector('#vscGrid');
      if (grid) {
        grid.addEventListener('click', (e) => {
          const tile = e.target.closest('[data-vsc-id]');
          if (!tile) return;
          if (activeSession) {
            V.toast(V.t('sc.resumed'), 'warn');
            return;
          }
          selectedId = tile.dataset.vscId;
          lastReveal = null;
          if (V.Audio) V.Audio.playClick();
          renderGrid();
          renderStage();
        });
      }

      const stage = rootEl.querySelector('#vscStage');
      if (stage) {
        stage.addEventListener('click', (e) => {
          if (e.target.closest('#vscOddsBtn')) {
            const sc = getSelectedDef();
            if (sc) V.UI.openOddsModal('scratch', sc.id);
            return;
          }
          if (e.target.closest('#vscRevealAllBtn')) {
            completeReveal();
            return;
          }
          const bBtn = e.target.closest('#vscBuyBtn');
          if (bBtn && !bBtn.disabled && !bBtn.hasAttribute('data-hold-ms')) {
            buyTicket(false);
            return;
          }
          const iBtn = e.target.closest('#vscInstantBtn');
          if (iBtn && !iBtn.disabled && !iBtn.hasAttribute('data-hold-ms')) {
            buyTicket(true);
          }
        });
        stage.addEventListener('vault:holdconfirm', (e) => {
          if (e.target.closest('#vscBuyBtn')) buyTicket(false);
          else if (e.target.closest('#vscInstantBtn')) buyTicket(true);
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      const existing = V.getActiveSession('scratch');
      if (existing && Array.isArray(existing.visualGrid)) {
        activeSession = existing;
        selectedId = existing.scratchId;
        resumedNotice = true;
        lastReveal = null;
      } else {
        activeSession = null;
        resumedNotice = false;
        lastReveal = null;
        if (!selectedId && V.Catalog.SCRATCH_CARDS.length) selectedId = V.Catalog.SCRATCH_CARDS[0].id;
      }

      renderLayout();
      unsubs.push(V.on('economy:balance', () => {
        if (!activeSession) renderStage();
      }));
    }

    function unmount() {
      isDrawing = false;
      foilCanvas = null;
      foilCtx = null;
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      renderLayout();
    }

    return {
      id: 'scratch',
      category: 'shop',
      order: 30,
      icon: '▤',
      titleKey: 'games.scratch',
      descKey: 'ui.moduleDesc.scratch',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(SCRATCH_DICT).forEach((lang) => vault.I18n.registerDict(lang, SCRATCH_DICT[lang]));
    vault.registerGame(createScratchModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
