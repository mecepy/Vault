/* ==========================================================================
   MECEPY VAULT v2 — Moduł Skrzynek z Rudami i Surowcami (SVG + Ruletka 1–5×)
   Rejestracja: window.MecepyVault.registerGame({ id: 'cases', category: 'shop' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const CASES_DICT = {
    pl: {
      'cs.filterAll': 'Wszystkie',
      'cs.seasonal': 'Sezon',
      'cs.lvlReq': 'Poz. {lvl}',
      'cs.qtyLabel': 'Liczba skrzynek',
      'cs.fastLabel': 'Szybkie otwarcie',
      'cs.btnOpen': 'Otwórz ({price})',
      'cs.btnOpenHold': 'Przytrzymaj, aby otworzyć ({price})',
      'cs.rolling': 'Losowanie rud...',
      'cs.resultTitle': 'Wynik otwarcia ({n}×)',
      'cs.totalVal': 'Łączna wartość: {val}',
      'cs.overflowMsg': 'Plecak pełny — nadmiar sprzedano za {val}.',
      'cs.contentsTitle': 'Zawartość tej skrzynki',
      'cs.sellAllDrops': 'Sprzedaj drop',
      'cs.salvageAllDrops': 'Rozłóż drop',
      'cs.newTag': 'NOWE',
      'cs.soldTag': 'Sprzedano',
      'cs.salvagedTag': 'Rozłożono',
      'cs.emptyFilter': 'Brak skrzynek dla wybranej waluty.',
      'cs.itemsCount': '{n} pozycji'
    },
    en: {
      'cs.filterAll': 'All',
      'cs.seasonal': 'Season',
      'cs.lvlReq': 'Lvl {lvl}',
      'cs.qtyLabel': 'Quantity',
      'cs.fastLabel': 'Fast open',
      'cs.btnOpen': 'Open ({price})',
      'cs.btnOpenHold': 'Hold to open ({price})',
      'cs.rolling': 'Rolling ores...',
      'cs.resultTitle': 'Opening results ({n}×)',
      'cs.totalVal': 'Total value: {val}',
      'cs.overflowMsg': 'Backpack full — excess sold for {val}.',
      'cs.contentsTitle': 'Possible drops',
      'cs.sellAllDrops': 'Sell drops',
      'cs.salvageAllDrops': 'Salvage drops',
      'cs.newTag': 'NEW',
      'cs.soldTag': 'Sold',
      'cs.salvagedTag': 'Salvaged',
      'cs.emptyFilter': 'No cases for the selected currency.',
      'cs.itemsCount': '{n} items'
    },
    es: {
      'cs.filterAll': 'Todas',
      'cs.seasonal': 'Temp.',
      'cs.lvlReq': 'Niv. {lvl}',
      'cs.qtyLabel': 'Cantidad',
      'cs.fastLabel': 'Apertura rápida',
      'cs.btnOpen': 'Abrir ({price})',
      'cs.btnOpenHold': 'Mantén para abrir ({price})',
      'cs.rolling': 'Girando minerales...',
      'cs.resultTitle': 'Resultados ({n}×)',
      'cs.totalVal': 'Valor total: {val}',
      'cs.overflowMsg': 'Mochila llena — exceso vendido por {val}.',
      'cs.contentsTitle': 'Contenido posible',
      'cs.sellAllDrops': 'Vender botín',
      'cs.salvageAllDrops': 'Desmontar botín',
      'cs.newTag': 'NUEVO',
      'cs.soldTag': 'Vendido',
      'cs.salvagedTag': 'Desmontado',
      'cs.emptyFilter': 'No hay cajas para esta moneda.',
      'cs.itemsCount': '{n} objetos'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModCasesStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModCasesStyles';
    style.textContent = `
      .vcs-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
        gap: 10px;
      }
      .vcs-tile {
        --c-acc: var(--v-accent);
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 11px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(24, 30, 46, 0.94), rgba(10, 14, 22, 0.97));
        border: 1.5px solid var(--v-border);
        border-top: 2.5px solid var(--c-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.15s var(--v-ease), border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .vcs-tile:hover {
        transform: translateY(-2px);
        border-color: var(--c-acc);
      }
      .vcs-tile.active {
        border-color: var(--c-acc);
        box-shadow: 0 0 0 1px var(--c-acc), 0 14px 28px -18px var(--c-acc);
      }
      .vcs-tile.is-locked { opacity: 0.56; }
      .vcs-tile-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 9px;
        overflow: hidden;
        background: #070a12;
      }
      .vcs-tile-name {
        font-size: 0.85rem;
        font-weight: 800;
        line-height: 1.22;
      }
      .vcs-tile-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-top: auto;
        font-size: 0.8rem;
        font-weight: 800;
      }

      /* Panel aktywnej skrzynki */
      .vcs-active-head {
        width: 100%;
        display: grid;
        grid-template-columns: 126px minmax(0, 1fr);
        gap: 16px;
        align-items: center;
      }
      .vcs-hero-art {
        width: 126px;
        aspect-ratio: 120 / 96;
        border-radius: 12px;
        overflow: hidden;
        background: #070a12;
        box-shadow: 0 12px 26px -14px rgba(0,0,0,0.95);
      }

      /* Ruletka pozioma */
      .vcs-reels {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .vcs-reel-wrap {
        position: relative;
        width: 100%;
        height: 126px;
        overflow: hidden;
        border-radius: 13px;
        background: #070a12;
        border: 1.5px solid var(--v-border-strong);
        box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.9);
      }
      .vcs-reel-wrap::before,
      .vcs-reel-wrap::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        width: 56px;
        z-index: 4;
        pointer-events: none;
      }
      .vcs-reel-wrap::before { left: 0; background: linear-gradient(90deg, #070a12, transparent); }
      .vcs-reel-wrap::after  { right: 0; background: linear-gradient(270deg, #070a12, transparent); }
      .vcs-needle {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 2.5px;
        transform: translateX(-50%);
        background: #fde047;
        box-shadow: 0 0 12px rgba(253, 224, 71, 0.9);
        z-index: 5;
        pointer-events: none;
      }
      .vcs-reel-strip {
        display: flex;
        align-items: center;
        height: 100%;
        gap: 8px;
        padding: 0 8px;
        will-change: transform;
      }
      .vcs-reel-slot {
        --r-col: #94a3b8;
        flex: 0 0 112px;
        height: 108px;
        padding: 6px;
        border-radius: 10px;
        background: linear-gradient(170deg, #1b2234, #0d121d);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-bottom: 3px solid var(--r-col);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .vcs-reel-slot-art {
        width: 100%;
        height: 68px;
        border-radius: 6px;
        overflow: hidden;
      }
      .vcs-reel-slot-name {
        font-size: 0.65rem;
        font-weight: 700;
        line-height: 1.12;
        color: var(--v-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
      }

      /* Wyniki i podgląd zawartości */
      .vcs-drops-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
        gap: 10px;
      }
      .vcs-drop-wrap {
        position: relative;
      }
      .vcs-new-badge {
        position: absolute;
        top: -7px;
        left: 10px;
        z-index: 8;
        padding: 2px 8px;
        border-radius: 999px;
        background: #fde047;
        color: #07090e;
        font-size: 0.63rem;
        font-weight: 800;
      }
      .vcs-sold-overlay {
        position: absolute;
        inset: 0;
        z-index: 9;
        border-radius: 14px;
        background: rgba(7, 9, 14, 0.78);
        backdrop-filter: blur(2px);
        display: grid;
        place-items: center;
        font-size: 0.85rem;
        font-weight: 800;
        color: var(--v-ok);
        pointer-events: none;
      }

      .vcs-preview-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
        gap: 8px;
      }
      .vcs-preview-tile {
        --r-col: #94a3b8;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 7px;
        border-radius: 10px;
        background: rgba(8, 11, 18, 0.85);
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--r-col);
      }
      .vcs-preview-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 7px;
        overflow: hidden;
      }

      @media (max-width: 680px) {
        .vcs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .vcs-active-head { grid-template-columns: 88px minmax(0, 1fr); gap: 11px; }
        .vcs-hero-art { width: 88px; }
        .vcs-drops-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .vcs-preview-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
      }
    `;
    document.head.appendChild(style);
  }

  function createCasesModule() {
    let V = null;
    let rootEl = null;

    const CURRENCY_FILTERS = ['all', 'MC', 'CR', 'NV', 'SH', 'ST'];
    const SLOT_STEP = 120; // 112px slot + 8px gap
    const WIN_INDEX = 32;
    const STRIP_LEN = 42;

    let currencyFilter = 'all';
    let selectedCaseId = null;
    let openQty = 1;
    let isRolling = false;
    let rollTimer = null;

    let lastResult = null;
    let actionMap = new Map(); // uid -> 'sold' | 'salvaged'
    let unsubs = [];

    function clearRollTimer() {
      if (rollTimer !== null) {
        clearTimeout(rollTimer);
        rollTimer = null;
      }
    }

    function getFilteredCases() {
      return V.Catalog.CASES.filter((c) => currencyFilter === 'all' || c.currency === currencyFilter);
    }

    function getSelectedCase() {
      const c = selectedCaseId ? V.Catalog.getCase(selectedCaseId) : null;
      if (c) return c;
      const list = getFilteredCases();
      return list[0] || V.Catalog.CASES[0] || null;
    }

    function shouldRequireHold(caseDef, qty) {
      if (!caseDef) return false;
      const total = caseDef.price * qty;
      const mcVal = V.Economy.toMcValue(caseDef.currency, total);
      const bal = V.Economy.getBalance(caseDef.currency);
      return mcVal >= 1200 || (bal > 0 && total >= bal * 0.45);
    }

    function renderGrid() {
      const grid = rootEl && rootEl.querySelector('#vcsGrid');
      if (!grid) return;

      const list = getFilteredCases();
      if (!list.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('cs.emptyFilter'))}</div>`;
        return;
      }

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const sel = getSelectedCase();

      grid.innerHTML = list.map((c) => {
        const active = sel && sel.id === c.id;
        const locked = lvl < (c.minLevel || 1);
        const svg = V.Art ? V.Art.renderContainerArt('case', c) : '';
        return `
          <button type="button" class="vcs-tile ${active ? 'active' : ''} ${locked ? 'is-locked' : ''}"
            data-vcs-case="${V.escapeHtml(c.id)}" style="--c-acc:${V.escapeHtml(c.accent || '#38bdf8')};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span class="v-tag" style="font-size:0.62rem;">${V.escapeHtml(V.t('cs.itemsCount', { n: c.pool.length }))}</span>
              ${c.seasonal
                ? `<span class="v-tag" style="color:var(--v-ok);border-color:rgba(52,211,153,0.45);font-size:0.62rem;">${V.escapeHtml(V.t('cs.seasonal'))}</span>`
                : (locked ? `<span class="v-tag" style="color:var(--v-danger);font-size:0.62rem;">${V.escapeHtml(V.t('cs.lvlReq', { lvl: c.minLevel }))}</span>` : '')
              }
            </div>
            <div class="vcs-tile-art">${svg}</div>
            <div class="vcs-tile-name">${V.escapeHtml(V.pick(c.name))}</div>
            <div class="vcs-tile-foot">
              <span>${V.UI.formatCurrencyInline(c.currency, c.price)}</span>
            </div>
          </button>
        `;
      }).join('');
    }

    function renderStageHeader() {
      const box = rootEl && rootEl.querySelector('#vcsStageHead');
      if (!box) return;
      const c = getSelectedCase();
      if (!c) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);
      const total = c.price * openQty;
      const locked = lvl < (c.minLevel || 1);
      const canOpen = !isRolling && !locked && V.Economy.canAfford(c.currency, total) && !V.State.isTabLocked();
      const reqHold = canOpen && shouldRequireHold(c, openQty);
      const priceStr = `${V.formatNumber(total)} ${V.t(`currency.${c.currency}.short`)}`;
      const svg = V.Art ? V.Art.renderContainerArt('case', c) : '';

      const qtyBtns = [1, 2, 3, 4, 5].map((q) => (
        `<button type="button" class="v-seg-btn ${openQty === q ? 'active' : ''}" data-vcs-qty="${q}" ${isRolling ? 'disabled' : ''}>${q}×</button>`
      )).join('');

      box.innerHTML = `
        <div class="vcs-active-head">
          <div class="vcs-hero-art">${svg}</div>
          <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:1.12rem;">${V.escapeHtml(V.pick(c.name))}</strong>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vcsOddsBtn">
                % ${V.escapeHtml(V.t('action.odds'))}
              </button>
            </div>

            <div class="v-toolbar">
              <div class="v-seg" aria-label="${V.escapeHtml(V.t('cs.qtyLabel'))}">${qtyBtns}</div>
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.78rem;color:var(--v-text-secondary);cursor:pointer;">
                <input type="checkbox" id="vcsFastChk" ${fastOpen ? 'checked' : ''} style="accent-color:var(--v-accent);" />
                <span>${V.escapeHtml(V.t('cs.fastLabel'))}</span>
              </label>
            </div>

            <div class="v-btn-row">
              <button type="button"
                class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
                id="vcsOpenBtn"
                ${reqHold ? 'data-hold-ms="800"' : ''}
                ${canOpen ? '' : 'disabled'}>
                <span>${V.escapeHtml(locked
                  ? V.t('cs.lvlReq', { lvl: c.minLevel })
                  : V.t(reqHold ? 'cs.btnOpenHold' : 'cs.btnOpen', { price: priceStr }))}</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function renderResults() {
      const host = rootEl && rootEl.querySelector('#vcsResultHost');
      if (!host || isRolling) return;

      if (!lastResult || !lastResult.drops || !lastResult.drops.length) {
        host.innerHTML = '';
        return;
      }

      const newSet = new Set(lastResult.newlyDiscoveredIds || []);
      let hasUnlockedLive = false;

      const cardsHtml = lastResult.drops.map((orig) => {
        const mark = actionMap.get(orig.uid);
        const live = mark ? null : V.Inventory.getEnrichedItem(orig.uid);
        const display = live || orig;
        if (live && !live.locked) hasUnlockedLive = true;

        let overlay = '';
        if (mark === 'sold') overlay = `<div class="vcs-sold-overlay">${V.escapeHtml(V.t('cs.soldTag'))}</div>`;
        else if (mark === 'salvaged') overlay = `<div class="vcs-sold-overlay" style="color:var(--c-sh);">${V.escapeHtml(V.t('cs.salvagedTag'))}</div>`;
        else if (!live) overlay = `<div class="vcs-sold-overlay">${V.escapeHtml(V.t('cs.soldTag'))}</div>`;

        return `
          <div class="vcs-drop-wrap">
            ${newSet.has(orig.itemId) ? `<span class="vcs-new-badge">${V.escapeHtml(V.t('cs.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(display, {
              showActions: Boolean(live),
              showLock: Boolean(live),
              clickableDetail: Boolean(live)
            })}
            ${overlay}
          </div>
        `;
      }).join('');

      const overflowHtml = lastResult.overflowSold && Object.keys(lastResult.overflowSold).length
        ? `<div style="font-size:0.78rem;color:var(--v-warn);">${V.escapeHtml(V.t('cs.overflowMsg', { val: V.UI.formatCurrencyMapPlain(lastResult.overflowSold) }))}</div>`
        : '';

      host.innerHTML = `
        <div class="v-box" style="width:100%;background:rgba(14,19,30,0.94);">
          <div class="v-box-head">
            <div>
              <strong style="font-size:0.95rem;">${V.escapeHtml(V.t('cs.resultTitle', { n: lastResult.drops.length }))}</strong>
              <span style="margin-left:10px;font-size:0.8rem;color:var(--c-mc);font-weight:700;">
                ${V.escapeHtml(V.t('cs.totalVal', { val: `${V.formatNumber(lastResult.totalValueMc)} MC` }))}
              </span>
            </div>
            ${hasUnlockedLive ? `
              <div class="v-btn-row">
                <button type="button" class="v-btn v-btn-ok v-btn-sm" id="vcsSellAllBtn">${V.escapeHtml(V.t('cs.sellAllDrops'))}</button>
                <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vcsSalvageAllBtn">${V.escapeHtml(V.t('cs.salvageAllDrops'))}</button>
              </div>
            ` : ''}
          </div>
          ${overflowHtml}
          <div class="vcs-drops-grid">${cardsHtml}</div>
        </div>
      `;
    }

    function renderPreview() {
      const wrap = rootEl && rootEl.querySelector('#vcsPreviewGrid');
      if (!wrap) return;
      const c = getSelectedCase();
      if (!c) { wrap.innerHTML = ''; return; }

      const odds = V.getContainerOdds('case', c.id);
      wrap.innerHTML = odds.map((o) => {
        const col = o.rarityDef ? o.rarityDef.color : '#94a3b8';
        const svg = V.Art && o.item ? V.Art.renderItemArt(o.item, { rarityColor: col }) : '';
        return `
          <div class="vcs-preview-tile" style="--r-col:${col};">
            <div class="vcs-preview-art">${svg}</div>
            <div style="font-size:0.68rem;font-weight:700;line-height:1.15;color:var(--v-text);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${V.escapeHtml(o.name)}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.66rem;margin-top:auto;">
              <span style="color:${col};font-weight:700;">${o.percent.toFixed(1)}%</span>
              <span style="color:var(--v-text-muted);">${V.formatCompact(o.baseValue)} ${V.escapeHtml(V.t(`currency.${o.sellCurrency}.short`))}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    function buildStripHtml(caseDef, winItem) {
      const slots = [];
      for (let i = 0; i < STRIP_LEN; i++) {
        let def = null;
        let finish = 'standard';
        if (i === WIN_INDEX && winItem) {
          def = V.Catalog.getItem(winItem.itemId);
          finish = winItem.finish || 'standard';
        } else {
          const picked = V.Rng.pickWeighted(caseDef.pool, (e) => e.weight);
          def = picked ? V.Catalog.getItem(picked.itemId) : null;
        }
        if (!def) continue;
        const rCol = (V.Catalog.RARITIES[def.rarity] && V.Catalog.RARITIES[def.rarity].color) || '#94a3b8';
        const svg = V.Art ? V.Art.renderItemArt(def, { rarityColor: rCol, finish }) : '';
        const name = V.pick(def.name);
        slots.push(`
          <div class="vcs-reel-slot" style="--r-col:${rCol};">
            <div class="vcs-reel-slot-art">${svg}</div>
            <div class="vcs-reel-slot-name" title="${V.escapeHtml(name)}">${V.escapeHtml(name)}</div>
          </div>
        `);
      }
      return slots.join('');
    }

    function handleOpenCase() {
      if (isRolling || V.isBusy()) return;
      const c = getSelectedCase();
      if (!c) return;

      const res = V.openCase(c.id, openQty);
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      lastResult = null;
      actionMap.clear();

      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);
      const animLevel = V.Fx && V.Fx.getAnimLevel ? V.Fx.getAnimLevel() : 'full';
      const reelsHost = rootEl && rootEl.querySelector('#vcsReelsHost');

      if (fastOpen || animLevel === 'off' || !reelsHost) {
        if (reelsHost) reelsHost.innerHTML = '';
        finalizeDrops(res);
        return;
      }

      if (!V.acquireLock('cases', 5500)) {
        finalizeDrops(res);
        return;
      }

      isRolling = true;
      renderStageHeader();
      renderResults();

      const durationMs = animLevel === 'medium' ? 1450 : 2800;
      reelsHost.innerHTML = `<div class="vcs-reels">${res.drops.map((d, idx) => `
        <div class="vcs-reel-wrap" data-reel-idx="${idx}">
          <div class="vcs-needle"></div>
          <div class="vcs-reel-strip">${buildStripHtml(res.caseDef, d)}</div>
        </div>
      `).join('')}</div>`;

      // Uruchomienie animacji po ułożeniu DOM
      requestAnimationFrame(() => {
        if (!rootEl) return;
        const wraps = reelsHost.querySelectorAll('.vcs-reel-wrap');
        wraps.forEach((wrap) => {
          const strip = wrap.querySelector('.vcs-reel-strip');
          if (!strip) return;
          const half = wrap.clientWidth / 2;
          const jitter = V.Rng.randomInt(-28, 28);
          const targetX = -(8 + WIN_INDEX * SLOT_STEP + 56 - half + jitter);
          strip.style.transition = `transform ${durationMs}ms cubic-bezier(0.12, 0.85, 0.18, 1)`;
          strip.style.transform = `translate3d(${targetX}px, 0, 0)`;
        });
      });

      if (V.Audio && typeof V.Audio.playReelTick === 'function') {
        V.Audio.playReelTick();
      } else if (V.Audio) {
        V.Audio.playClick();
      }

      clearRollTimer();
      rollTimer = setTimeout(() => {
        rollTimer = null;
        isRolling = false;
        V.releaseLock('cases');
        finalizeDrops(res);
      }, durationMs + 140);
    }

    function finalizeDrops(res) {
      lastResult = res;
      renderStageHeader();
      renderResults();

      // Dźwięk i efekt pod najwyższą trafioną rzadkość
      let best = res.drops[0];
      res.drops.forEach((d) => {
        if (d.rarityDef.order > best.rarityDef.order || (d.rarityDef.order === best.rarityDef.order && d.valueMc > best.valueMc)) {
          best = d;
        }
      });

      if (best) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop(best.rarity, best.finish);
        const host = rootEl && rootEl.querySelector('#vcsResultHost');
        if (V.Fx && V.Fx.celebrateRarity && best.rarityDef.order >= 2) {
          V.Fx.celebrateRarity(best.rarity, best.finish, host);
        }
      }
    }

    function renderLayout() {
      if (!rootEl) return;

      const curChips = CURRENCY_FILTERS.map((code) => {
        const active = currencyFilter === code;
        const cDef = code !== 'all' ? V.Catalog.CURRENCIES[code] : null;
        return `<button type="button" class="v-chip ${active ? 'active' : ''}" data-vcs-cur="${code}" style="${!active && cDef ? `color:${cDef.color};border-color:${cDef.color}55;` : ''}">${V.escapeHtml(code === 'all' ? V.t('cs.filterAll') : V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('games.cases'))}</span>
            <div class="v-filter-chips" id="vcsCurChips">${curChips}</div>
          </div>
          <div class="vcs-grid" id="vcsGrid"></div>
        </div>

        <div class="v-stage" style="align-items:stretch;gap:14px;">
          <div id="vcsStageHead"></div>
          <div id="vcsReelsHost"></div>
          <div id="vcsResultHost"></div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('cs.contentsTitle'))}</span>
          </div>
          <div class="vcs-preview-grid" id="vcsPreviewGrid"></div>
        </div>
      `;

      renderGrid();
      renderStageHeader();
      renderResults();
      renderPreview();
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const chips = rootEl.querySelector('#vcsCurChips');
      if (chips) {
        chips.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vcs-cur]');
          if (!b || isRolling) return;
          currencyFilter = b.dataset.vcsCur;
          chips.querySelectorAll('[data-vcs-cur]').forEach((el) => el.classList.toggle('active', el.dataset.vcsCur === currencyFilter));
          const list = getFilteredCases();
          if (list.length && !list.some((c) => c.id === selectedCaseId)) {
            selectedCaseId = list[0].id;
            lastResult = null;
            actionMap.clear();
            const rh = rootEl.querySelector('#vcsReelsHost');
            if (rh) rh.innerHTML = '';
          }
          if (V.Audio) V.Audio.playClick();
          renderGrid();
          renderStageHeader();
          renderResults();
          renderPreview();
        });
      }

      const grid = rootEl.querySelector('#vcsGrid');
      if (grid) {
        grid.addEventListener('click', (e) => {
          const tile = e.target.closest('[data-vcs-case]');
          if (!tile || isRolling) return;
          selectedCaseId = tile.dataset.vcsCase;
          lastResult = null;
          actionMap.clear();
          const rh = rootEl.querySelector('#vcsReelsHost');
          if (rh) rh.innerHTML = '';
          if (V.Audio) V.Audio.playClick();
          renderGrid();
          renderStageHeader();
          renderResults();
          renderPreview();
        });
      }

      const head = rootEl.querySelector('#vcsStageHead');
      if (head) {
        head.addEventListener('click', (e) => {
          const qBtn = e.target.closest('[data-vcs-qty]');
          if (qBtn && !isRolling) {
            openQty = Number(qBtn.dataset.vcsQty) || 1;
            if (V.Audio) V.Audio.playClick();
            renderStageHeader();
            return;
          }
          if (e.target.closest('#vcsOddsBtn')) {
            const c = getSelectedCase();
            if (c) V.UI.openOddsModal('case', c.id);
            return;
          }
          const oBtn = e.target.closest('#vcsOpenBtn');
          if (oBtn && !oBtn.disabled && !oBtn.hasAttribute('data-hold-ms')) {
            handleOpenCase();
          }
        });

        head.addEventListener('vault:holdconfirm', (e) => {
          const oBtn = e.target.closest('#vcsOpenBtn');
          if (oBtn && !oBtn.disabled) handleOpenCase();
        });

        head.addEventListener('change', (e) => {
          if (e.target && e.target.id === 'vcsFastChk') {
            V.State.updateSettings({ fastOpen: e.target.checked });
            if (V.Audio && V.Audio.playToggle) V.Audio.playToggle(e.target.checked);
          }
        });
      }

      const resHost = rootEl.querySelector('#vcsResultHost');
      if (resHost) {
        resHost.addEventListener('click', (e) => {
          if (e.target.closest('#vcsSellAllBtn') && lastResult) {
            const uids = lastResult.drops.filter((d) => !actionMap.has(d.uid)).map((d) => d.uid);
            const r = V.Inventory.sellMany(uids, { reason: 'sell_case_drops', skipMega: true });
            if (r.ok) {
              r.soldItems.forEach((it) => actionMap.set(it.uid, 'sold'));
              if (V.Audio) V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(r.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResults();
            } else {
              V.toast(V.errorMessage(r.errorCode, r), 'warn');
            }
            return;
          }
          if (e.target.closest('#vcsSalvageAllBtn') && lastResult) {
            const uids = lastResult.drops.filter((d) => !actionMap.has(d.uid)).map((d) => d.uid);
            const r = V.Inventory.salvageMany(uids, { reason: 'salvage_case_drops', skipMega: true });
            if (r.ok) {
              r.salvagedItems.forEach((it) => actionMap.set(it.uid, 'salvaged'));
              if (V.Audio) V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(r.shards) }), 'ok');
              renderResults();
            } else {
              V.toast(V.errorMessage(r.errorCode, r), 'warn');
            }
            return;
          }
          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const r = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (r.ok) { if (V.Audio) V.Audio.playLock(r.locked); renderResults(); }
            return;
          }
          const sellBtn = e.target.closest('[data-item-sell]');
          if (sellBtn && !sellBtn.disabled) {
            e.stopPropagation();
            const r = V.Inventory.sellItem(sellBtn.dataset.itemSell);
            if (r.ok) {
              actionMap.set(sellBtn.dataset.itemSell, 'sold');
              if (V.Audio) V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(r.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResults();
            } else { V.toast(V.errorMessage(r.errorCode, r), 'error'); }
            return;
          }
          const salvBtn = e.target.closest('[data-item-salvage]');
          if (salvBtn && !salvBtn.disabled) {
            e.stopPropagation();
            const r = V.Inventory.salvageItem(salvBtn.dataset.itemSalvage);
            if (r.ok) {
              actionMap.set(salvBtn.dataset.itemSalvage, 'salvaged');
              if (V.Audio) V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(r.shards) }), 'ok');
              renderResults();
            } else { V.toast(V.errorMessage(r.errorCode, r), 'error'); }
            return;
          }
          const card = e.target.closest('[data-item-detail]');
          if (card) V.UI.openItemDetailModal(card.dataset.itemDetail);
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();
      if (!selectedCaseId && V.Catalog.CASES.length) selectedCaseId = V.Catalog.CASES[0].id;
      lastResult = null;
      actionMap.clear();
      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (!isRolling) renderStageHeader();
      }));
      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastResult && Array.isArray(soldItems)) {
          soldItems.forEach((it) => {
            if (lastResult.drops.some((d) => d.uid === it.uid)) actionMap.set(it.uid, 'sold');
          });
          if (!isRolling) renderResults();
        }
      }));
      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastResult && Array.isArray(salvagedItems)) {
          salvagedItems.forEach((it) => {
            if (lastResult.drops.some((d) => d.uid === it.uid)) actionMap.set(it.uid, 'salvaged');
          });
          if (!isRolling) renderResults();
        }
      }));
      unsubs.push(V.on('inventory:locked', () => {
        if (!isRolling) renderResults();
      }));
    }

    function unmount() {
      clearRollTimer();
      if (isRolling) {
        isRolling = false;
        V.releaseLock('cases');
      }
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || isRolling) return;
      renderLayout();
    }

    return {
      id: 'cases',
      category: 'shop',
      order: 10,
      icon: '◆',
      titleKey: 'games.cases',
      descKey: 'ui.moduleDesc.cases',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(CASES_DICT).forEach((lang) => vault.I18n.registerDict(lang, CASES_DICT[lang]));
    vault.registerGame(createCasesModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
