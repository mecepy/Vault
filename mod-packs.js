/* ==========================================================================
   MECEPY VAULT v2 — Moduł Paczek Kart Nieruchomości i Firm (3D Flip + SVG)
   Rejestracja: window.MecepyVault.registerGame({ id: 'packs', category: 'shop' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const PACKS_DICT = {
    pl: {
      'pk.filterAll': 'Wszystkie',
      'pk.seasonal': 'Sezon',
      'pk.lvlReq': 'Poz. {lvl}',
      'pk.cardsCount': '{n} kart',
      'pk.fastLabel': 'Odkryj od razu',
      'pk.btnOpen': 'Rozerwij paczkę ({price})',
      'pk.btnOpenHold': 'Przytrzymaj ({price})',
      'pk.revealAll': 'Odkryj wszystkie karty',
      'pk.clickToFlip': 'Kliknij, aby odkryć',
      'pk.resultTitle': 'Otwarta paczka — {name}',
      'pk.totalVal': 'Łączna wartość: {val}',
      'pk.overflowMsg': 'Plecak pełny — nadmiar sprzedano za {val}.',
      'pk.contentsTitle': 'Karty możliwe do trafienia',
      'pk.sellAllCards': 'Sprzedaj karty',
      'pk.salvageAllCards': 'Rozłóż karty',
      'pk.newTag': 'NOWE',
      'pk.soldTag': 'Sprzedano',
      'pk.salvagedTag': 'Rozłożono',
      'pk.emptyFilter': 'Brak paczek dla wybranej waluty.'
    },
    en: {
      'pk.filterAll': 'All',
      'pk.seasonal': 'Season',
      'pk.lvlReq': 'Lvl {lvl}',
      'pk.cardsCount': '{n} cards',
      'pk.fastLabel': 'Auto-flip cards',
      'pk.btnOpen': 'Rip pack ({price})',
      'pk.btnOpenHold': 'Hold to rip ({price})',
      'pk.revealAll': 'Flip all cards',
      'pk.clickToFlip': 'Tap to reveal',
      'pk.resultTitle': 'Opened pack — {name}',
      'pk.totalVal': 'Total value: {val}',
      'pk.overflowMsg': 'Backpack full — excess sold for {val}.',
      'pk.contentsTitle': 'Cards in this pack',
      'pk.sellAllCards': 'Sell cards',
      'pk.salvageAllCards': 'Salvage cards',
      'pk.newTag': 'NEW',
      'pk.soldTag': 'Sold',
      'pk.salvagedTag': 'Salvaged',
      'pk.emptyFilter': 'No packs for the selected currency.'
    },
    es: {
      'pk.filterAll': 'Todas',
      'pk.seasonal': 'Temp.',
      'pk.lvlReq': 'Niv. {lvl}',
      'pk.cardsCount': '{n} cartas',
      'pk.fastLabel': 'Voltear al instante',
      'pk.btnOpen': 'Abrir sobre ({price})',
      'pk.btnOpenHold': 'Mantén ({price})',
      'pk.revealAll': 'Revelar todas',
      'pk.clickToFlip': 'Pulsa para revelar',
      'pk.resultTitle': 'Sobre abierto — {name}',
      'pk.totalVal': 'Valor total: {val}',
      'pk.overflowMsg': 'Mochila llena — exceso vendido por {val}.',
      'pk.contentsTitle': 'Cartas posibles',
      'pk.sellAllCards': 'Vender cartas',
      'pk.salvageAllCards': 'Desmontar cartas',
      'pk.newTag': 'NUEVO',
      'pk.soldTag': 'Vendido',
      'pk.salvagedTag': 'Desmontado',
      'pk.emptyFilter': 'No hay sobres para esta moneda.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModPacksStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModPacksStyles';
    style.textContent = `
      .vpk-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
        gap: 10px;
      }
      .vpk-tile {
        --p-acc: var(--v-accent);
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 11px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(24, 30, 48, 0.94), rgba(10, 14, 22, 0.97));
        border: 1.5px solid var(--v-border);
        border-top: 2.5px solid var(--p-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.15s var(--v-ease), border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .vpk-tile:hover { transform: translateY(-2px); border-color: var(--p-acc); }
      .vpk-tile.active { border-color: var(--p-acc); box-shadow: 0 0 0 1px var(--p-acc), 0 14px 28px -18px var(--p-acc); }
      .vpk-tile.is-locked { opacity: 0.56; }
      .vpk-tile-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 9px;
        overflow: hidden;
        background: #070a12;
      }

      .vpk-active-head {
        width: 100%;
        display: grid;
        grid-template-columns: 126px minmax(0, 1fr);
        gap: 16px;
        align-items: center;
      }
      .vpk-hero-art {
        width: 126px;
        aspect-ratio: 120 / 96;
        border-radius: 12px;
        overflow: hidden;
        background: #070a12;
        box-shadow: 0 12px 26px -14px rgba(0, 0, 0, 0.95);
      }

      /* 3D Flip siatka odkrytych kart */
      .vpk-reveal-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(192px, 1fr));
        gap: 12px;
        perspective: 1100px;
      }
      .vpk-flip-slot {
        position: relative;
        min-height: 295px;
      }
      .vpk-card-back {
        --r-col: var(--v-accent);
        width: 100%;
        height: 100%;
        min-height: 295px;
        border-radius: 16px;
        background:
          radial-gradient(circle at 50% 35%, rgba(255,255,255,0.08), transparent 62%),
          linear-gradient(155deg, #1a2338 0%, #090d16 100%);
        border: 2px solid var(--r-col);
        box-shadow: 0 16px 32px -18px var(--r-col), inset 0 0 26px rgba(0, 0, 0, 0.72);
        color: var(--v-text);
        font-family: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 16px;
        transition: transform 0.18s var(--v-ease), box-shadow 0.2s ease;
      }
      .vpk-card-back:hover {
        transform: translateY(-4px) scale(1.015);
        box-shadow: 0 22px 38px -16px var(--r-col);
      }
      .vpk-back-emblem {
        width: 58px;
        height: 58px;
        border-radius: 14px;
        border: 2px solid var(--r-col);
        background: rgba(7, 10, 16, 0.78);
        display: grid;
        place-items: center;
        font-size: 1.65rem;
        color: var(--r-col);
      }
      .vpk-revealed-anim {
        animation: vpkFlipIn 0.34s var(--v-ease) both;
      }
      @keyframes vpkFlipIn {
        from { opacity: 0.2; transform: rotateY(75deg) scale(0.95); }
        to { opacity: 1; transform: rotateY(0deg) scale(1); }
      }

      .vpk-new-badge {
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
      .vpk-sold-overlay {
        position: absolute;
        inset: 0;
        z-index: 9;
        border-radius: 16px;
        background: rgba(7, 9, 14, 0.78);
        backdrop-filter: blur(2px);
        display: grid;
        place-items: center;
        font-size: 0.85rem;
        font-weight: 800;
        color: var(--v-ok);
        pointer-events: none;
      }

      .vpk-preview-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
        gap: 8px;
      }
      .vpk-preview-tile {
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
      .vpk-preview-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 7px;
        overflow: hidden;
      }

      @media (max-width: 680px) {
        .vpk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .vpk-active-head { grid-template-columns: 88px minmax(0, 1fr); gap: 11px; }
        .vpk-hero-art { width: 88px; }
        .vpk-reveal-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .vpk-flip-slot, .vpk-card-back { min-height: 245px; }
        .vpk-preview-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
      }
    `;
    document.head.appendChild(style);
  }

  function createPacksModule() {
    let V = null;
    let rootEl = null;

    const CURRENCY_FILTERS = ['all', 'MC', 'CR', 'NV', 'SH', 'ST'];

    let currencyFilter = 'all';
    let selectedPackId = null;
    let lastResult = null;
    let flippedSet = new Set();
    let actionMap = new Map();
    let unsubs = [];

    function getFilteredPacks() {
      return V.Catalog.PACKS.filter((p) => currencyFilter === 'all' || p.currency === currencyFilter);
    }

    function getSelectedPack() {
      const p = selectedPackId ? V.Catalog.getPack(selectedPackId) : null;
      if (p) return p;
      const list = getFilteredPacks();
      return list[0] || V.Catalog.PACKS[0] || null;
    }

    function shouldRequireHold(packDef) {
      if (!packDef) return false;
      const mcVal = V.Economy.toMcValue(packDef.currency, packDef.price);
      const bal = V.Economy.getBalance(packDef.currency);
      return mcVal >= 1200 || (bal > 0 && packDef.price >= bal * 0.45);
    }

    function renderGrid() {
      const grid = rootEl && rootEl.querySelector('#vpkGrid');
      if (!grid) return;

      const list = getFilteredPacks();
      if (!list.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('pk.emptyFilter'))}</div>`;
        return;
      }

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const sel = getSelectedPack();

      grid.innerHTML = list.map((p) => {
        const active = sel && sel.id === p.id;
        const locked = lvl < (p.minLevel || 1);
        const svg = V.Art ? V.Art.renderContainerArt('pack', p) : '';
        return `
          <button type="button" class="vpk-tile ${active ? 'active' : ''} ${locked ? 'is-locked' : ''}"
            data-vpk-pack="${V.escapeHtml(p.id)}" style="--p-acc:${V.escapeHtml(p.accent || '#38bdf8')};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span class="v-tag" style="font-size:0.62rem;">${V.escapeHtml(V.t('pk.cardsCount', { n: p.cardsPerPack || 3 }))}</span>
              ${p.seasonal
                ? `<span class="v-tag" style="color:var(--v-ok);border-color:rgba(52,211,153,0.45);font-size:0.62rem;">${V.escapeHtml(V.t('pk.seasonal'))}</span>`
                : (locked ? `<span class="v-tag" style="color:var(--v-danger);font-size:0.62rem;">${V.escapeHtml(V.t('pk.lvlReq', { lvl: p.minLevel }))}</span>` : '')
              }
            </div>
            <div class="vpk-tile-art">${svg}</div>
            <div style="font-size:0.85rem;font-weight:800;line-height:1.22;">${V.escapeHtml(V.pick(p.name))}</div>
            <div style="margin-top:auto;font-size:0.8rem;font-weight:800;">${V.UI.formatCurrencyInline(p.currency, p.price)}</div>
          </button>
        `;
      }).join('');
    }

    function renderStageHeader() {
      const box = rootEl && rootEl.querySelector('#vpkStageHead');
      if (!box) return;
      const p = getSelectedPack();
      if (!p) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);
      const locked = lvl < (p.minLevel || 1);
      const canOpen = !locked && V.Economy.canAfford(p.currency, p.price) && !V.State.isTabLocked();
      const reqHold = canOpen && shouldRequireHold(p);
      const priceStr = `${V.formatNumber(p.price)} ${V.t(`currency.${p.currency}.short`)}`;
      const svg = V.Art ? V.Art.renderContainerArt('pack', p) : '';

      box.innerHTML = `
        <div class="vpk-active-head">
          <div class="vpk-hero-art">${svg}</div>
          <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div>
                <strong style="font-size:1.12rem;">${V.escapeHtml(V.pick(p.name))}</strong>
                <div style="font-size:0.76rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('pk.cardsCount', { n: p.cardsPerPack || 3 }))}</div>
              </div>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vpkOddsBtn">% ${V.escapeHtml(V.t('action.odds'))}</button>
            </div>

            <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.78rem;color:var(--v-text-secondary);cursor:pointer;width:fit-content;">
              <input type="checkbox" id="vpkFastChk" ${fastOpen ? 'checked' : ''} style="accent-color:var(--v-accent);" />
              <span>${V.escapeHtml(V.t('pk.fastLabel'))}</span>
            </label>

            <div class="v-btn-row">
              <button type="button"
                class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
                id="vpkOpenBtn"
                ${reqHold ? 'data-hold-ms="800"' : ''}
                ${canOpen ? '' : 'disabled'}>
                <span>${V.escapeHtml(locked
                  ? V.t('pk.lvlReq', { lvl: p.minLevel })
                  : V.t(reqHold ? 'pk.btnOpenHold' : 'pk.btnOpen', { price: priceStr }))}</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function renderReveal() {
      const host = rootEl && rootEl.querySelector('#vpkRevealHost');
      if (!host) return;
      if (!lastResult || !lastResult.cards || !lastResult.cards.length) {
        host.innerHTML = '';
        return;
      }

      const newSet = new Set(lastResult.newlyDiscoveredIds || []);
      const unflippedCount = lastResult.cards.filter((c) => !flippedSet.has(c.uid)).length;
      const revealedLiveUnlocked = lastResult.cards.filter((c) => flippedSet.has(c.uid) && !actionMap.has(c.uid)).some((c) => {
        const live = V.Inventory.getEnrichedItem(c.uid);
        return live && !live.locked;
      });

      const cardsHtml = lastResult.cards.map((orig) => {
        const isFlipped = flippedSet.has(orig.uid);
        const rCol = orig.rarityDef ? orig.rarityDef.color : '#38bdf8';

        if (!isFlipped) {
          return `
            <div class="vpk-flip-slot">
              <button type="button" class="vpk-card-back" data-vpk-flip="${V.escapeHtml(orig.uid)}" style="--r-col:${rCol};">
                <div class="vpk-back-emblem">♠</div>
                <strong style="color:${rCol};font-size:0.78rem;letter-spacing:0.08em;text-transform:uppercase;">${V.escapeHtml(V.t(`rarity.${orig.rarity}`))}</strong>
                <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('pk.clickToFlip'))}</span>
              </button>
            </div>
          `;
        }

        const mark = actionMap.get(orig.uid);
        const live = mark ? null : V.Inventory.getEnrichedItem(orig.uid);
        const display = live || orig;
        let overlay = '';
        if (mark === 'sold') overlay = `<div class="vpk-sold-overlay">${V.escapeHtml(V.t('pk.soldTag'))}</div>`;
        else if (mark === 'salvaged') overlay = `<div class="vpk-sold-overlay" style="color:var(--c-sh);">${V.escapeHtml(V.t('pk.salvagedTag'))}</div>`;
        else if (!live) overlay = `<div class="vpk-sold-overlay">${V.escapeHtml(V.t('pk.soldTag'))}</div>`;

        return `
          <div class="vpk-flip-slot vpk-revealed-anim">
            ${newSet.has(orig.itemId) ? `<span class="vpk-new-badge">${V.escapeHtml(V.t('pk.newTag'))}</span>` : ''}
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
        ? `<div style="font-size:0.78rem;color:var(--v-warn);">${V.escapeHtml(V.t('pk.overflowMsg', { val: V.UI.formatCurrencyMapPlain(lastResult.overflowSold) }))}</div>`
        : '';

      host.innerHTML = `
        <div class="v-box" style="width:100%;background:rgba(14,19,30,0.94);">
          <div class="v-box-head">
            <div>
              <strong style="font-size:0.95rem;">${V.escapeHtml(V.t('pk.resultTitle', { name: V.pick(lastResult.packDef.name) }))}</strong>
              ${unflippedCount === 0
                ? `<span style="margin-left:10px;font-size:0.8rem;color:var(--c-mc);font-weight:700;">${V.escapeHtml(V.t('pk.totalVal', { val: `${V.formatNumber(lastResult.totalValueMc)} MC` }))}</span>`
                : ''}
            </div>
            <div class="v-btn-row">
              ${unflippedCount > 0 ? `<button type="button" class="v-btn v-btn-accent v-btn-sm" id="vpkRevealAllBtn">${V.escapeHtml(V.t('pk.revealAll'))} (${unflippedCount})</button>` : ''}
              ${revealedLiveUnlocked ? `
                <button type="button" class="v-btn v-btn-ok v-btn-sm" id="vpkSellAllBtn">${V.escapeHtml(V.t('pk.sellAllCards'))}</button>
                <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vpkSalvageAllBtn">${V.escapeHtml(V.t('pk.salvageAllCards'))}</button>
              ` : ''}
            </div>
          </div>
          ${overflowHtml}
          <div class="vpk-reveal-grid">${cardsHtml}</div>
        </div>
      `;
    }

    function renderPreview() {
      const wrap = rootEl && rootEl.querySelector('#vpkPreviewGrid');
      if (!wrap) return;
      const p = getSelectedPack();
      if (!p) { wrap.innerHTML = ''; return; }

      const odds = V.getContainerOdds('pack', p.id);
      wrap.innerHTML = odds.map((o) => {
        const col = o.rarityDef ? o.rarityDef.color : '#94a3b8';
        const svg = V.Art && o.item ? V.Art.renderItemArt(o.item, { rarityColor: col }) : '';
        return `
          <div class="vpk-preview-tile" style="--r-col:${col};">
            <div class="vpk-preview-art">${svg}</div>
            <div style="font-size:0.68rem;font-weight:700;line-height:1.15;color:var(--v-text);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${V.escapeHtml(o.name)}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.66rem;margin-top:auto;">
              <span style="color:${col};font-weight:700;">${o.percent.toFixed(1)}%</span>
              <span style="color:var(--v-text-muted);">${V.formatCompact(o.baseValue)} ${V.escapeHtml(V.t(`currency.${o.sellCurrency}.short`))}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    function handleOpenPack() {
      const p = getSelectedPack();
      if (!p) return;
      const res = V.openPack(p.id);
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      lastResult = res;
      actionMap.clear();
      flippedSet.clear();

      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);
      const animOff = V.Fx && V.Fx.getAnimLevel && V.Fx.getAnimLevel() === 'off';

      if (fastOpen || animOff) {
        res.cards.forEach((c) => flippedSet.add(c.uid));
        celebrateBestCard(res.cards);
      } else {
        if (V.Audio && typeof V.Audio.playPackRip === 'function') V.Audio.playPackRip();
        else if (V.Audio) V.Audio.playClick();
      }

      renderStageHeader();
      renderReveal();
    }

    function celebrateBestCard(cards) {
      if (!cards || !cards.length) return;
      let best = cards[0];
      cards.forEach((c) => {
        if (c.rarityDef.order > best.rarityDef.order) best = c;
      });
      if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop(best.rarity, best.finish);
      if (V.Fx && V.Fx.celebrateRarity && best.rarityDef.order >= 2) {
        V.Fx.celebrateRarity(best.rarity, best.finish, rootEl && rootEl.querySelector('#vpkRevealHost'));
      }
    }

    function renderLayout() {
      if (!rootEl) return;

      const curChips = CURRENCY_FILTERS.map((code) => {
        const active = currencyFilter === code;
        const cDef = code !== 'all' ? V.Catalog.CURRENCIES[code] : null;
        return `<button type="button" class="v-chip ${active ? 'active' : ''}" data-vpk-cur="${code}" style="${!active && cDef ? `color:${cDef.color};border-color:${cDef.color}55;` : ''}">${V.escapeHtml(code === 'all' ? V.t('pk.filterAll') : V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('games.packs'))}</span>
            <div class="v-filter-chips" id="vpkCurChips">${curChips}</div>
          </div>
          <div class="vpk-grid" id="vpkGrid"></div>
        </div>

        <div class="v-stage" style="align-items:stretch;gap:14px;">
          <div id="vpkStageHead"></div>
          <div id="vpkRevealHost"></div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('pk.contentsTitle'))}</span>
          </div>
          <div class="vpk-preview-grid" id="vpkPreviewGrid"></div>
        </div>
      `;

      renderGrid();
      renderStageHeader();
      renderReveal();
      renderPreview();
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const chips = rootEl.querySelector('#vpkCurChips');
      if (chips) {
        chips.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vpk-cur]');
          if (!b) return;
          currencyFilter = b.dataset.vpkCur;
          chips.querySelectorAll('[data-vpk-cur]').forEach((el) => el.classList.toggle('active', el.dataset.vpkCur === currencyFilter));
          const list = getFilteredPacks();
          if (list.length && !list.some((p) => p.id === selectedPackId)) {
            selectedPackId = list[0].id;
            lastResult = null;
            flippedSet.clear();
            actionMap.clear();
          }
          if (V.Audio) V.Audio.playClick();
          renderGrid();
          renderStageHeader();
          renderReveal();
          renderPreview();
        });
      }

      const grid = rootEl.querySelector('#vpkGrid');
      if (grid) {
        grid.addEventListener('click', (e) => {
          const tile = e.target.closest('[data-vpk-pack]');
          if (!tile) return;
          selectedPackId = tile.dataset.vpkPack;
          lastResult = null;
          flippedSet.clear();
          actionMap.clear();
          if (V.Audio) V.Audio.playClick();
          renderGrid();
          renderStageHeader();
          renderReveal();
          renderPreview();
        });
      }

      const head = rootEl.querySelector('#vpkStageHead');
      if (head) {
        head.addEventListener('click', (e) => {
          if (e.target.closest('#vpkOddsBtn')) {
            const p = getSelectedPack();
            if (p) V.UI.openOddsModal('pack', p.id);
            return;
          }
          const oBtn = e.target.closest('#vpkOpenBtn');
          if (oBtn && !oBtn.disabled && !oBtn.hasAttribute('data-hold-ms')) {
            handleOpenPack();
          }
        });
        head.addEventListener('vault:holdconfirm', (e) => {
          const oBtn = e.target.closest('#vpkOpenBtn');
          if (oBtn && !oBtn.disabled) handleOpenPack();
        });
        head.addEventListener('change', (e) => {
          if (e.target && e.target.id === 'vpkFastChk') {
            V.State.updateSettings({ fastOpen: e.target.checked });
            if (V.Audio && V.Audio.playToggle) V.Audio.playToggle(e.target.checked);
          }
        });
      }

      const revHost = rootEl.querySelector('#vpkRevealHost');
      if (revHost) {
        revHost.addEventListener('click', (e) => {
          const flipBtn = e.target.closest('[data-vpk-flip]');
          if (flipBtn && lastResult) {
            const uid = flipBtn.dataset.vpkFlip;
            flippedSet.add(uid);
            const card = lastResult.cards.find((c) => c.uid === uid);
            if (card) {
              if (V.Audio && typeof V.Audio.playCardFlip === 'function') V.Audio.playCardFlip(card.rarity);
              else if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop(card.rarity, card.finish);
              if (V.Fx && V.Fx.celebrateRarity && card.rarityDef.order >= 3) {
                V.Fx.celebrateRarity(card.rarity, card.finish, flipBtn);
              }
            }
            renderReveal();
            return;
          }
          if (e.target.closest('#vpkRevealAllBtn') && lastResult) {
            lastResult.cards.forEach((c) => flippedSet.add(c.uid));
            celebrateBestCard(lastResult.cards);
            renderReveal();
            return;
          }
          if (e.target.closest('#vpkSellAllBtn') && lastResult) {
            const uids = lastResult.cards.filter((c) => flippedSet.has(c.uid) && !actionMap.has(c.uid)).map((c) => c.uid);
            const r = V.Inventory.sellMany(uids, { reason: 'sell_pack_cards', skipMega: true });
            if (r.ok) {
              r.soldItems.forEach((it) => actionMap.set(it.uid, 'sold'));
              if (V.Audio) V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(r.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderReveal();
            } else { V.toast(V.errorMessage(r.errorCode, r), 'warn'); }
            return;
          }
          if (e.target.closest('#vpkSalvageAllBtn') && lastResult) {
            const uids = lastResult.cards.filter((c) => flippedSet.has(c.uid) && !actionMap.has(c.uid)).map((c) => c.uid);
            const r = V.Inventory.salvageMany(uids, { reason: 'salvage_pack_cards', skipMega: true });
            if (r.ok) {
              r.salvagedItems.forEach((it) => actionMap.set(it.uid, 'salvaged'));
              if (V.Audio) V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(r.shards) }), 'ok');
              renderReveal();
            } else { V.toast(V.errorMessage(r.errorCode, r), 'warn'); }
            return;
          }
          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const r = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (r.ok) { if (V.Audio) V.Audio.playLock(r.locked); renderReveal(); }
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
              renderReveal();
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
              renderReveal();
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
      if (!selectedPackId && V.Catalog.PACKS.length) selectedPackId = V.Catalog.PACKS[0].id;
      lastResult = null;
      flippedSet.clear();
      actionMap.clear();
      renderLayout();

      unsubs.push(V.on('economy:balance', () => renderStageHeader()));
      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastResult && Array.isArray(soldItems)) {
          soldItems.forEach((it) => {
            if (lastResult.cards.some((c) => c.uid === it.uid)) actionMap.set(it.uid, 'sold');
          });
          renderReveal();
        }
      }));
      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastResult && Array.isArray(salvagedItems)) {
          salvagedItems.forEach((it) => {
            if (lastResult.cards.some((c) => c.uid === it.uid)) actionMap.set(it.uid, 'salvaged');
          });
          renderReveal();
        }
      }));
      unsubs.push(V.on('inventory:locked', () => renderReveal()));
    }

    function unmount() {
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      renderLayout();
    }

    return {
      id: 'packs',
      category: 'shop',
      order: 20,
      icon: '♠',
      titleKey: 'games.packs',
      descKey: 'ui.moduleDesc.packs',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(PACKS_DICT).forEach((lang) => vault.I18n.registerDict(lang, PACKS_DICT[lang]));
    vault.registerGame(createPacksModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
