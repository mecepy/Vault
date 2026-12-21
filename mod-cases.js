/* ==========================================================================
   MECEPY VAULT — Etap 3 (1/3): Moduł Skrzynek (CS-Style Case Opener)
   Rejestracja: window.MecepyVault.registerGame({ id: 'cases', category: 'shop' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const CASES_DICT = {
    pl: {
      'cases.choose': 'Wybierz skrzynkę',
      'cases.count': 'Ilość',
      'cases.openBtn': 'Otwórz za {price}',
      'cases.openAgain': 'Otwórz ponownie ({price})',
      'cases.skip': 'Pomiń animację',
      'cases.rolling': 'Losowanie...',
      'cases.contents': 'Zawartość skrzynki',
      'cases.resultTitle': 'Wylosowane przedmioty',
      'cases.totalVal': 'Łączna wartość',
      'cases.newTag': 'NOWE',
      'cases.soldTag': 'Sprzedano',
      'cases.salvagedTag': 'Rozłożono',
      'cases.sellDropAll': 'Sprzedaj drop ({val})',
      'cases.salvageDropAll': 'Rozłóż drop (+{sh} SH)',
      'cases.keepInInv': 'Zachowane w ekwipunku',
      'cases.lockedLevel': 'Wymagany poz. {lvl}',
      'cases.seasonalTag': 'Sezonowa',
      'cases.overflowNotice': 'Ekwipunek pełny — nadwyżka została automatycznie sprzedana: {val}.',
      'cases.spaceHint': 'Spacja: otwórz / pomiń'
    },
    en: {
      'cases.choose': 'Select a case',
      'cases.count': 'Count',
      'cases.openBtn': 'Open for {price}',
      'cases.openAgain': 'Open again ({price})',
      'cases.skip': 'Skip animation',
      'cases.rolling': 'Rolling...',
      'cases.contents': 'Case contents',
      'cases.resultTitle': 'Dropped items',
      'cases.totalVal': 'Total value',
      'cases.newTag': 'NEW',
      'cases.soldTag': 'Sold',
      'cases.salvagedTag': 'Salvaged',
      'cases.sellDropAll': 'Sell drop ({val})',
      'cases.salvageDropAll': 'Salvage drop (+{sh} SH)',
      'cases.keepInInv': 'Saved in inventory',
      'cases.lockedLevel': 'Lvl {lvl} required',
      'cases.seasonalTag': 'Seasonal',
      'cases.overflowNotice': 'Inventory full — overflow auto-sold for: {val}.',
      'cases.spaceHint': 'Space: open / skip'
    },
    es: {
      'cases.choose': 'Elige una caja',
      'cases.count': 'Cantidad',
      'cases.openBtn': 'Abrir por {price}',
      'cases.openAgain': 'Abrir de nuevo ({price})',
      'cases.skip': 'Saltar animación',
      'cases.rolling': 'Girando...',
      'cases.contents': 'Contenido de la caja',
      'cases.resultTitle': 'Objetos obtenidos',
      'cases.totalVal': 'Valor total',
      'cases.newTag': 'NUEVO',
      'cases.soldTag': 'Vendido',
      'cases.salvagedTag': 'Desmontado',
      'cases.sellDropAll': 'Vender premio ({val})',
      'cases.salvageDropAll': 'Desmontar (+{sh} SH)',
      'cases.keepInInv': 'Guardado en inventario',
      'cases.lockedLevel': 'Requiere niv. {lvl}',
      'cases.seasonalTag': 'Temporada',
      'cases.overflowNotice': 'Inventario lleno — excedente vendido automáticamente: {val}.',
      'cases.spaceHint': 'Espacio: abrir / saltar'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModCasesStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModCasesStyles';
    style.textContent = `
      .vc-selector-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 10px;
      }
      .vc-case-tile {
        --case-acc: var(--v-accent);
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 13px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(255,255,255,0.04), rgba(8,10,16,0.92));
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--case-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.16s var(--v-ease), border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .vc-case-tile:hover {
        transform: translateY(-2px);
        border-color: var(--case-acc);
      }
      .vc-case-tile.active {
        border-color: var(--case-acc);
        box-shadow: 0 0 0 1px var(--case-acc), 0 12px 28px -16px var(--case-acc);
        background: linear-gradient(165deg, rgba(255,255,255,0.08), rgba(10,13,20,0.95));
      }
      .vc-case-tile.is-locked {
        opacity: 0.56;
      }
      .vc-case-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .vc-case-icon {
        width: 36px;
        height: 36px;
        border-radius: 9px;
        background: rgba(255,255,255,0.05);
        border: 1px solid var(--v-border);
        display: grid;
        place-items: center;
        font-size: 1.25rem;
        color: var(--case-acc);
        text-shadow: 0 0 14px var(--case-acc);
      }
      .vc-case-name {
        font-size: 0.88rem;
        font-weight: 700;
        line-height: 1.25;
      }
      .vc-case-price {
        font-size: 0.84rem;
        font-weight: 700;
        margin-top: auto;
      }

      /* Scena bębnów CS */
      .vc-reels-wrap {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .vc-reel {
        position: relative;
        width: 100%;
        height: 152px;
        overflow: hidden;
        contain: layout paint;
        border-radius: var(--v-radius-md);
        background: rgba(6, 8, 13, 0.96);
        border: 1px solid var(--v-border-strong);
        box-shadow: inset 0 0 36px rgba(0, 0, 0, 0.86);
      }
      .vc-reel::before,
      .vc-reel::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        width: 72px;
        z-index: 4;
        pointer-events: none;
      }
      .vc-reel::before {
        left: 0;
        background: linear-gradient(90deg, rgba(6, 8, 13, 0.96), transparent);
      }
      .vc-reel::after {
        right: 0;
        background: linear-gradient(270deg, rgba(6, 8, 13, 0.96), transparent);
      }
      .vc-reel-pointer {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 2px;
        transform: translateX(-50%);
        background: var(--v-accent);
        box-shadow: 0 0 14px var(--v-accent);
        z-index: 6;
        pointer-events: none;
        transition: transform 0.08s ease;
      }
      .vc-reel-pointer::before,
      .vc-reel-pointer::after {
        content: '';
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 7px solid transparent;
        border-right: 7px solid transparent;
      }
      .vc-reel-pointer::before {
        top: 0;
        border-top: 9px solid var(--v-accent);
      }
      .vc-reel-pointer::after {
        bottom: 0;
        border-bottom: 9px solid var(--v-accent);
      }
      .vc-reel-pointer.tick {
        transform: translateX(-50%) scaleY(1.03);
        filter: brightness(1.35);
      }
      .vc-reel-track {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        gap: 8px;
        padding: 12px 0;
        will-change: transform;
      }
      .vc-tile {
        --r-col: var(--r-common);
        position: relative;
        width: 124px;
        height: 124px;
        flex: 0 0 124px;
        border-radius: 10px;
        background: linear-gradient(175deg, rgba(255,255,255,0.055), rgba(10,12,18,0.96));
        border: 1px solid rgba(255,255,255,0.08);
        border-bottom: 3px solid var(--r-col);
        padding: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        text-align: center;
        overflow: hidden;
        user-select: none;
      }
      .vc-tile.is-winner {
        border-color: var(--r-col);
        box-shadow: 0 0 24px -6px var(--r-col), inset 0 0 18px rgba(255,255,255,0.08);
      }
      .vc-tile-finish {
        position: absolute;
        top: 5px;
        right: 5px;
        font-size: 0.58rem;
        font-weight: 800;
        text-transform: uppercase;
        padding: 1px 5px;
        border-radius: 999px;
        background: rgba(0,0,0,0.55);
        border: 1px solid currentColor;
      }
      .vc-tile-icon {
        font-size: 2.05rem;
        line-height: 1;
        margin-top: 10px;
        color: var(--r-col);
        text-shadow: 0 0 16px var(--r-col);
      }
      .vc-tile-name {
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--v-text);
        line-height: 1.2;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      /* Panel sterowania otwieraniem */
      .vc-controls {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .vc-open-btn {
        min-width: 210px;
        padding: 11px 22px;
        font-size: 0.92rem;
      }

      /* Panel wyników */
      .vc-result-box {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 16px;
        border-radius: var(--v-radius-md);
        background: rgba(12, 15, 22, 0.9);
        border: 1px solid var(--v-border-strong);
        animation: vFadeUp 0.28s var(--v-ease) both;
      }
      .vc-result-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(175px, 230px));
        justify-content: center;
        gap: 12px;
      }
      .vc-drop-wrap {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vc-new-badge {
        position: absolute;
        top: -8px;
        left: 10px;
        z-index: 6;
        padding: 2px 8px;
        border-radius: 999px;
        background: #fbbf24;
        color: #07090e;
        font-size: 0.64rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        box-shadow: 0 4px 12px rgba(251, 191, 36, 0.5);
      }
      .vc-drop-status {
        position: absolute;
        inset: 0;
        z-index: 7;
        border-radius: var(--v-radius-md);
        background: rgba(7, 9, 14, 0.78);
        backdrop-filter: blur(3px);
        display: grid;
        place-items: center;
        font-size: 0.84rem;
        font-weight: 700;
        color: var(--v-ok);
        pointer-events: none;
      }

      /* Podgląd zawartości skrzynki */
      .vc-pool-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
        gap: 8px;
      }
      .vc-pool-item {
        --r-col: var(--r-common);
        padding: 10px;
        border-radius: var(--v-radius-sm);
        background: rgba(255,255,255,0.025);
        border: 1px solid var(--v-border);
        border-left: 3px solid var(--r-col);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .vc-pool-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 0.72rem;
        color: var(--r-col);
        font-weight: 700;
      }
      .vc-pool-name {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--v-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .vc-pool-val {
        font-size: 0.72rem;
        color: var(--v-text-muted);
      }

      @media (max-width: 600px) {
        .vc-selector-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .vc-reel {
          height: 132px;
        }
        .vc-tile {
          width: 104px;
          height: 104px;
          flex: 0 0 104px;
        }
        .vc-tile-icon {
          font-size: 1.7rem;
          margin-top: 6px;
        }
        .vc-open-btn {
          width: 100%;
          min-width: 0;
        }
        .vc-result-cards {
          grid-template-columns: repeat(auto-fit, minmax(148px, 1fr));
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createCasesModule() {
    let V = null;
    let rootEl = null;

    // Stan widoku
    let selectedCaseId = null;
    let openCount = 1;
    let isRolling = false;
    let rafIds = [];
    let finishTimers = [];
    let unsubs = [];
    let keydownHandler = null;

    // Aktualne aktywne rolki (do Skip)
    let activeRollCtx = null;

    // Ostatni wynik otwarcia
    let lastResult = null;
    const processedDrops = new Map(); // uid -> 'sold' | 'salvaged'

    const TOTAL_TILES = 52;
    const WIN_INDEX = 41;

    function getSelectedCase() {
      const cases = V.Catalog.CASES || [];
      if (!cases.length) return null;
      return V.Catalog.getCase(selectedCaseId) || cases[0];
    }

    function getTileMetrics() {
      const mobile = window.innerWidth <= 600;
      return {
        tileW: mobile ? 104 : 124,
        gap: 8,
        step: (mobile ? 104 : 124) + 8
      };
    }

    function clearAnimations() {
      rafIds.forEach((id) => cancelAnimationFrame(id));
      rafIds = [];
      finishTimers.forEach((id) => clearTimeout(id));
      finishTimers = [];
    }

    function buildReelTileHtml(item, rarityColor, finish, isWinner) {
      const fin = finish && finish !== 'standard' ? finish : '';
      const finColor = fin === 'gold' ? '#fbbf24' : (fin === 'holo' ? '#e879f9' : '#38bdf8');
      const finBadge = fin
        ? `<span class="vc-tile-finish" style="color:${finColor};">${V.escapeHtml(V.t(`finish.${fin}`))}</span>`
        : '';

      return `
        <div class="vc-tile ${isWinner ? 'vc-win-slot' : ''}" style="--r-col:${rarityColor};">
          ${finBadge}
          <div class="vc-tile-icon" aria-hidden="true">${V.escapeHtml(item.icon || '◈')}</div>
          <div class="vc-tile-name">${V.escapeHtml(V.pick(item.name))}</div>
        </div>
      `;
    }

    function generateStripItems(caseDef, winnerDrop, animLevel) {
      const resolved = V.Catalog.resolvePoolWithItems(caseDef.pool);
      const highTierPool = resolved.filter((p) => {
        const r = p.item && p.item.rarity;
        return r === 'epic' || r === 'legendary' || r === 'mythic';
      });

      const tiles = [];
      for (let i = 0; i < TOTAL_TILES; i++) {
        if (i === WIN_INDEX) {
          tiles.push({
            item: winnerDrop.def || { icon: winnerDrop.icon, name: { pl: winnerDrop.name, en: winnerDrop.name, es: winnerDrop.name }, rarity: winnerDrop.rarity },
            rarity: winnerDrop.rarity,
            finish: winnerDrop.finish,
            isWinner: true
          });
          continue;
        }

        // Subtelny wizualny near-miss obok wygranego w trybie Full (nie zmienia wyniku z silnika)
        let pickedItem = null;
        if (animLevel === 'full' && (i === WIN_INDEX - 1 || i === WIN_INDEX + 1) && highTierPool.length && V.Rng.rollChance(0.28)) {
          pickedItem = V.Rng.pickOne(highTierPool).item;
        } else {
          const picked = V.Rng.pickWeighted(resolved, (p) => p.weight);
          pickedItem = picked && picked.entry ? picked.entry.item : resolved[0].item;
        }

        // Dekoracyjny wariant wykończenia dla kafelków przelatujących
        const fakeFinish = V.Rng.rollChance(0.12) ? V.Rng.pickOne(['foil', 'holo', 'gold']) : 'standard';
        tiles.push({
          item: pickedItem,
          rarity: pickedItem.rarity,
          finish: fakeFinish,
          isWinner: false
        });
      }
      return tiles;
    }

    // --- RENDEROWANIE CAŁEGO WIDOKU MODUŁU ---
    function renderLayout() {
      if (!rootEl) return;
      const caseDef = getSelectedCase();
      if (!caseDef) return;
      selectedCaseId = caseDef.id;

      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('cases.choose'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('cases.spaceHint'))}</span>
          </div>
          <div class="vc-selector-grid" id="vcSelectorGrid"></div>
        </div>

        <div class="v-stage" id="vcStage">
          <div class="vc-reels-wrap" id="vcReelsWrap"></div>

          <div class="vc-controls">
            <div class="v-btn-row">
              <div class="v-seg" role="group" aria-label="${V.escapeHtml(V.t('cases.count'))}">
                <button type="button" class="v-seg-btn ${openCount === 1 ? 'active' : ''}" data-vc-count="1">1×</button>
                <button type="button" class="v-seg-btn ${openCount === 2 ? 'active' : ''}" data-vc-count="2">2×</button>
                <button type="button" class="v-seg-btn ${openCount === 3 ? 'active' : ''}" data-vc-count="3">3×</button>
              </div>

              <label class="v-toggle-row" style="padding:6px 10px;gap:8px;">
                <span style="font-size:0.77rem;font-weight:600;color:var(--v-text-secondary);">${V.escapeHtml(V.t('action.openFast'))}</span>
                <span class="v-switch">
                  <input type="checkbox" id="vcFastOpenChk" ${fastOpen ? 'checked' : ''} />
                  <span class="v-slider"></span>
                </span>
              </label>
            </div>

            <div class="v-btn-row">
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vcOddsBtn">${V.escapeHtml(V.t('action.odds'))} %</button>
              <button type="button" class="v-btn v-btn-secondary" id="vcSkipBtn" style="display:none;">${V.escapeHtml(V.t('cases.skip'))}</button>
              <button type="button" class="v-btn v-btn-accent vc-open-btn" id="vcOpenBtn"></button>
            </div>
          </div>

          <div id="vcResultArea" style="width:100%;"></div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('cases.contents'))}</span>
            <strong style="font-size:0.82rem;color:var(--v-text-secondary);" id="vcContentsTitle"></strong>
          </div>
          <div class="vc-pool-grid" id="vcPoolGrid"></div>
        </div>
      `;

      renderCaseSelector();
      renderIdleReels();
      updateOpenButton();
      renderCaseContents();
      if (lastResult) renderResultBox();
      bindEvents();
    }

    function renderCaseSelector() {
      const grid = rootEl && rootEl.querySelector('#vcSelectorGrid');
      if (!grid) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const seasonalOn = V.Economy.isSeasonalEventActive();

      grid.innerHTML = V.Catalog.CASES.map((c) => {
        const isActive = c.id === selectedCaseId;
        const levelLocked = lvl < (c.minLevel || 1);
        const seasonLocked = Boolean(c.seasonal && !seasonalOn && V.Economy.getBalance(c.currency) < c.price);
        const isLocked = levelLocked || seasonLocked;

        let badge = '';
        if (levelLocked) {
          badge = `<span class="v-tag" style="color:var(--v-danger);border-color:rgba(248,113,113,0.4);">${V.escapeHtml(V.t('cases.lockedLevel', { lvl: c.minLevel }))}</span>`;
        } else if (c.seasonal) {
          badge = `<span class="v-tag" style="color:var(--c-st);border-color:rgba(52,211,153,0.45);background:rgba(52,211,153,0.12);">${V.escapeHtml(V.t('cases.seasonalTag'))}</span>`;
        }

        return `
          <button type="button" class="vc-case-tile ${isActive ? 'active' : ''} ${isLocked ? 'is-locked' : ''}"
            data-vc-select="${V.escapeHtml(c.id)}"
            style="--case-acc:${V.escapeHtml(c.accent || '#38bdf8')};">
            <div class="vc-case-head">
              <span class="vc-case-icon" aria-hidden="true">${V.escapeHtml(c.icon || '▣')}</span>
              ${badge}
            </div>
            <div class="vc-case-name">${V.escapeHtml(V.pick(c.name))}</div>
            <div class="vc-case-price">${V.UI.formatCurrencyInline(c.currency, c.price)}</div>
          </button>
        `;
      }).join('');
    }

    function renderIdleReels() {
      const wrap = rootEl && rootEl.querySelector('#vcReelsWrap');
      const caseDef = getSelectedCase();
      if (!wrap || !caseDef) return;

      const resolved = V.Catalog.resolvePoolWithItems(caseDef.pool);
      if (!resolved.length) return;

      const reelsHtml = [];
      for (let r = 0; r < openCount; r++) {
        const previewTiles = [];
        for (let i = 0; i < 16; i++) {
          const entry = resolved[(i + r * 3) % resolved.length];
          const rCol = (V.Catalog.RARITIES[entry.item.rarity] || V.Catalog.RARITIES.common).color;
          previewTiles.push(buildReelTileHtml(entry.item, rCol, 'standard', false));
        }
        reelsHtml.push(`
          <div class="vc-reel" data-reel-idx="${r}">
            <div class="vc-reel-pointer"></div>
            <div class="vc-reel-track" style="transform:translate3d(-24px, 0, 0);">
              ${previewTiles.join('')}
            </div>
          </div>
        `);
      }
      wrap.innerHTML = reelsHtml.join('');
    }

    function updateOpenButton() {
      const btn = rootEl && rootEl.querySelector('#vcOpenBtn');
      const skipBtn = rootEl && rootEl.querySelector('#vcSkipBtn');
      const caseDef = getSelectedCase();
      if (!btn || !caseDef) return;

      if (skipBtn) {
        skipBtn.style.display = isRolling ? 'inline-flex' : 'none';
      }

      if (isRolling) {
        btn.disabled = true;
        btn.textContent = V.t('cases.rolling');
        return;
      }

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const totalCost = caseDef.price * openCount;
      const priceStr = `${V.formatNumber(totalCost)} ${V.t(`currency.${caseDef.currency}.short`)}`;
      const levelLocked = lvl < (caseDef.minLevel || 1);
      const seasonalLocked = Boolean(caseDef.seasonal && !V.Economy.isSeasonalEventActive() && V.Economy.getBalance(caseDef.currency) < totalCost);
      const affordable = V.Economy.canAfford(caseDef.currency, totalCost);

      btn.disabled = levelLocked || seasonalLocked || !affordable || V.State.isTabLocked();
      btn.textContent = levelLocked
        ? V.t('cases.lockedLevel', { lvl: caseDef.minLevel })
        : V.t('cases.openBtn', { price: priceStr });
    }

    function renderCaseContents() {
      const grid = rootEl && rootEl.querySelector('#vcPoolGrid');
      const titleEl = rootEl && rootEl.querySelector('#vcContentsTitle');
      const caseDef = getSelectedCase();
      if (!grid || !caseDef) return;

      if (titleEl) titleEl.textContent = V.pick(caseDef.name);
      const odds = V.getContainerOdds('case', caseDef.id);

      grid.innerHTML = odds.map((o) => {
        const col = o.rarityDef ? o.rarityDef.color : '#94a3b8';
        return `
          <div class="vc-pool-item" style="--r-col:${col};">
            <div class="vc-pool-top">
              <span>${V.escapeHtml(o.icon)} ${V.escapeHtml(V.t(`rarity.${o.rarity}`))}</span>
              <span style="font-variant-numeric:tabular-nums;">${o.percent.toFixed(2)}%</span>
            </div>
            <div class="vc-pool-name" title="${V.escapeHtml(o.name)}">${V.escapeHtml(o.name)}</div>
            <div class="vc-pool-val">${V.UI.formatCurrencyInline(o.sellCurrency, o.baseValue)}</div>
          </div>
        `;
      }).join('');
    }

    // --- ROZPOCZĘCIE OTWIERANIA (COMMIT-BEFORE-ANIMATE) ---
    function startOpen() {
      if (isRolling || V.isBusy()) return;
      const caseDef = getSelectedCase();
      if (!caseDef) return;

      const res = V.openCase(caseDef.id, { count: openCount });
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      processedDrops.clear();
      lastResult = res;

      const s = V.State.getState();
      const animLevel = V.Fx.getAnimLevel();
      const instant = animLevel === 'off' || Boolean(s && s.settings && s.settings.fastOpen);

      if (instant) {
        renderInstantLanding(res);
        finalizeReveal(res);
        return;
      }

      if (!V.acquireLock('cases', 12000)) return;
      isRolling = true;
      updateOpenButton();

      const resArea = rootEl && rootEl.querySelector('#vcResultArea');
      if (resArea) resArea.innerHTML = '';

      runReelAnimations(res, animLevel);
    }

    function renderInstantLanding(res) {
      const wrap = rootEl && rootEl.querySelector('#vcReelsWrap');
      if (!wrap) return;
      const { tileW, step } = getTileMetrics();

      const reelsHtml = res.drops.map((drop, r) => {
        const tiles = generateStripItems(res.caseDef, drop, 'off');
        const tilesHtml = tiles.map((t) => {
          const rCol = (V.Catalog.RARITIES[t.rarity] || V.Catalog.RARITIES.common).color;
          return buildReelTileHtml(t.item, rCol, t.finish, t.isWinner);
        }).join('');
        return `
          <div class="vc-reel" data-reel-idx="${r}">
            <div class="vc-reel-pointer"></div>
            <div class="vc-reel-track">${tilesHtml}</div>
          </div>
        `;
      }).join('');

      wrap.innerHTML = reelsHtml;

      wrap.querySelectorAll('.vc-reel').forEach((reelEl) => {
        const track = reelEl.querySelector('.vc-reel-track');
        const vpW = reelEl.clientWidth || 600;
        const centerTarget = WIN_INDEX * step + tileW / 2 - vpW / 2;
        if (track) track.style.transform = `translate3d(${-Math.round(centerTarget)}px, 0, 0)`;
        const winSlot = reelEl.querySelector('.vc-win-slot');
        if (winSlot) winSlot.classList.add('is-winner');
      });
    }

    function runReelAnimations(res, animLevel) {
      const wrap = rootEl && rootEl.querySelector('#vcReelsWrap');
      if (!wrap) {
        finishRollCleanup(res);
        return;
      }

      clearAnimations();
      const { tileW, step } = getTileMetrics();
      const baseDuration = animLevel === 'medium' ? 2500 : 4100;

      // Budujemy paski dla każdego otwieranego slotu (1–3)
      const reelsData = res.drops.map((drop, r) => {
        const tiles = generateStripItems(res.caseDef, drop, animLevel);
        const tilesHtml = tiles.map((t) => {
          const rCol = (V.Catalog.RARITIES[t.rarity] || V.Catalog.RARITIES.common).color;
          return buildReelTileHtml(t.item, rCol, t.finish, t.isWinner);
        }).join('');
        return { r, drop, tilesHtml };
      });

      wrap.innerHTML = reelsData.map((rd) => `
        <div class="vc-reel" data-reel-idx="${rd.r}">
          <div class="vc-reel-pointer"></div>
          <div class="vc-reel-track">${rd.tilesHtml}</div>
        </div>
      `).join('');

      const reelEls = Array.from(wrap.querySelectorAll('.vc-reel'));
      const animTracks = reelEls.map((reelEl, idx) => {
        const track = reelEl.querySelector('.vc-reel-track');
        const pointer = reelEl.querySelector('.vc-reel-pointer');
        const vpW = reelEl.clientWidth || 600;
        // Losowe przesunięcie wewnątrz zwycięskiego kafelka (±34% szerokości -> efekt napięcia)
        const jitter = (V.Rng.randomFloat() - 0.5) * tileW * 0.68;
        const targetX = WIN_INDEX * step + tileW / 2 + jitter - vpW / 2;
        const duration = baseDuration + idx * 320;
        return {
          reelEl,
          track,
          pointer,
          vpW,
          targetX,
          duration,
          lastTileIdx: -1,
          done: false
        };
      });

      const startTime = performance.now();
      activeRollCtx = { res, animTracks };

      function frame(now) {
        if (!activeRollCtx || !rootEl) return;
        const elapsed = now - startTime;
        let allDone = true;

        for (let i = 0; i < animTracks.length; i++) {
          const tr = animTracks[i];
          const progress = Math.min(1, elapsed / tr.duration);
          // Płynne hamowanie CS (szybki start, długie dramatyczne zwalnianie)
          const eased = 1 - Math.pow(1 - progress, 4.5);
          const x = tr.targetX * eased;

          if (tr.track) {
            tr.track.style.transform = `translate3d(${-x.toFixed(2)}px, 0, 0)`;
          }

          // Wykrycie kafelka przechodzącego przez linię środka -> dźwięk tykania + puls wskazówki
          const centerOffset = x + tr.vpW / 2;
          const tileIdx = Math.floor(centerOffset / step);
          if (tileIdx !== tr.lastTileIdx && progress < 0.995) {
            tr.lastTileIdx = tileIdx;
            if (i === 0 || animTracks.length === 1 || progress > 0.72) {
              V.Audio.playTick(1 - progress * 0.65, 'case');
            }
            if (tr.pointer) {
              tr.pointer.classList.add('tick');
              setTimeout(() => tr.pointer && tr.pointer.classList.remove('tick'), 55);
            }
          }

          if (progress < 1) {
            allDone = false;
          } else if (!tr.done) {
            tr.done = true;
            const winSlot = tr.reelEl.querySelector('.vc-win-slot');
            if (winSlot) winSlot.classList.add('is-winner');
          }
        }

        if (!allDone) {
          rafIds.push(requestAnimationFrame(frame));
        } else {
          finishRollCleanup(res);
        }
      }

      rafIds.push(requestAnimationFrame(frame));
    }

    function skipAnimation() {
      if (!isRolling || !activeRollCtx) return;
      const { res, animTracks } = activeRollCtx;
      clearAnimations();

      animTracks.forEach((tr) => {
        if (tr.track) {
          tr.track.style.transform = `translate3d(${-Math.round(tr.targetX)}px, 0, 0)`;
        }
        const winSlot = tr.reelEl.querySelector('.vc-win-slot');
        if (winSlot) winSlot.classList.add('is-winner');
      });

      finishRollCleanup(res);
    }

    function finishRollCleanup(res) {
      activeRollCtx = null;
      isRolling = false;
      V.releaseLock('cases');
      updateOpenButton();
      finalizeReveal(res);
    }

    function finalizeReveal(res) {
      // Dźwięk i cząsteczki dopasowane do najwyższej trafionej rzadkości
      const bestDrop = res.drops.slice().sort((a, b) => (b.rarityDef.order - a.rarityDef.order) || (b.valueMc - a.valueMc))[0];
      const bestRarity = bestDrop ? bestDrop.rarity : res.highestRarity;
      const bestFinish = bestDrop ? bestDrop.finish : 'standard';

      V.Audio.playRarityDrop(bestRarity, bestFinish);
      const stageEl = rootEl && rootEl.querySelector('#vcStage');
      V.Fx.celebrateRarity(bestRarity, bestFinish, stageEl);

      if (res.overflowSold && Object.keys(res.overflowSold).length > 0) {
        V.toast(V.t('cases.overflowNotice', { val: V.UI.formatCurrencyMapPlain(res.overflowSold, '+') }), 'warn', 4000);
      }

      renderResultBox();
      renderCaseSelector();
      updateOpenButton();
    }

    // --- PANEL WYNIKÓW PO OTWARCIU ---
    function getRemainingActionableDrops() {
      if (!lastResult || !Array.isArray(lastResult.drops)) return [];
      return lastResult.drops.filter((d) => {
        if (!d || !d.uid || processedDrops.has(d.uid)) return false;
        const live = V.Inventory.getItemByUid(d.uid);
        return Boolean(live && !live.locked);
      });
    }

    function renderResultBox() {
      const area = rootEl && rootEl.querySelector('#vcResultArea');
      if (!area || !lastResult) return;

      const newSet = new Set(lastResult.newlyDiscoveredIds || []);
      const actionable = getRemainingActionableDrops();

      // Obliczenie sumy sprzedaży i rozkładu dla pozostałych odblokowanych dropów
      const sellMap = {};
      let salvageTotal = 0;
      actionable.forEach((d) => {
        const cur = d.sellCurrency || 'MC';
        sellMap[cur] = (sellMap[cur] || 0) + (d.value || 0);
        salvageTotal += (d.salvageValue || 0);
      });

      const cardsHtml = lastResult.drops.map((origDrop) => {
        const status = processedDrops.get(origDrop.uid);
        const liveItem = status ? null : V.Inventory.getEnrichedItem(origDrop.uid);
        const displayItem = liveItem || origDrop;
        const isNew = newSet.has(origDrop.itemId);

        let overlay = '';
        if (status === 'sold') {
          overlay = `<div class="vc-drop-status">${V.escapeHtml(V.t('cases.soldTag'))}</div>`;
        } else if (status === 'salvaged') {
          overlay = `<div class="vc-drop-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('cases.salvagedTag'))}</div>`;
        } else if (!liveItem) {
          // Został sprzedany z zewnątrz (np. w modalu szczegółów) albo przez overflow
          overlay = `<div class="vc-drop-status">${V.escapeHtml(V.t('cases.soldTag'))}</div>`;
        }

        return `
          <div class="vc-drop-wrap">
            ${isNew ? `<span class="vc-new-badge">${V.escapeHtml(V.t('cases.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(displayItem, {
              showActions: Boolean(liveItem),
              showLock: Boolean(liveItem),
              clickableDetail: Boolean(liveItem)
            })}
            ${overlay}
          </div>
        `;
      }).join('');

      const caseDef = getSelectedCase();
      const totalCost = caseDef ? caseDef.price * openCount : 0;
      const canReopen = Boolean(caseDef && V.Economy.canAfford(caseDef.currency, totalCost) && !isRolling);
      const reopenPrice = caseDef ? `${V.formatNumber(totalCost)} ${V.t(`currency.${caseDef.currency}.short`)}` : '';

      area.innerHTML = `
        <div class="vc-result-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('cases.resultTitle'))}</span>
            <span style="font-size:0.84rem;color:var(--v-text-secondary);">
              ${V.escapeHtml(V.t('cases.totalVal'))}:
              <strong style="color:var(--c-mc);">${V.formatNumber(lastResult.totalValueMc)} MC</strong>
            </span>
          </div>

          <div class="vc-result-cards">${cardsHtml}</div>

          <div class="v-btn-row" style="justify-content:center;">
            ${actionable.length > 0 ? `
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vcSellAllDropBtn">
                ${V.escapeHtml(V.t('cases.sellDropAll', { val: V.UI.formatCurrencyMapPlain(sellMap, '+') }))}
              </button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vcSalvageAllDropBtn">
                ${V.escapeHtml(V.t('cases.salvageDropAll', { sh: V.formatNumber(salvageTotal) }))}
              </button>
            ` : `
              <span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('cases.keepInInv'))}</span>
            `}
            <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vcReopenBtn" ${canReopen ? '' : 'disabled'}>
              ${V.escapeHtml(V.t('cases.openAgain', { price: reopenPrice }))}
            </button>
          </div>
        </div>
      `;
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;

      const selGrid = rootEl.querySelector('#vcSelectorGrid');
      if (selGrid) {
        selGrid.addEventListener('click', (e) => {
          if (isRolling) return;
          const btn = e.target.closest('[data-vc-select]');
          if (!btn) return;
          const nextId = btn.dataset.vcSelect;
          if (nextId === selectedCaseId) return;
          selectedCaseId = nextId;
          lastResult = null;
          processedDrops.clear();
          V.Audio.playClick();
          renderCaseSelector();
          renderIdleReels();
          updateOpenButton();
          renderCaseContents();
          const area = rootEl.querySelector('#vcResultArea');
          if (area) area.innerHTML = '';
        });
      }

      rootEl.querySelectorAll('[data-vc-count]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (isRolling) return;
          const next = Number(btn.dataset.vcCount) || 1;
          if (next === openCount) return;
          openCount = next;
          V.Audio.playClick();
          rootEl.querySelectorAll('[data-vc-count]').forEach((b) => {
            b.classList.toggle('active', Number(b.dataset.vcCount) === openCount);
          });
          renderIdleReels();
          updateOpenButton();
        });
      });

      const fastChk = rootEl.querySelector('#vcFastOpenChk');
      if (fastChk) {
        fastChk.addEventListener('change', () => {
          V.State.updateSettings({ fastOpen: fastChk.checked });
          V.Audio.playToggle(fastChk.checked);
        });
      }

      const oddsBtn = rootEl.querySelector('#vcOddsBtn');
      if (oddsBtn) {
        oddsBtn.addEventListener('click', () => {
          const c = getSelectedCase();
          if (c) V.UI.openOddsModal('case', c.id);
        });
      }

      const openBtn = rootEl.querySelector('#vcOpenBtn');
      if (openBtn) openBtn.addEventListener('click', startOpen);

      const skipBtn = rootEl.querySelector('#vcSkipBtn');
      if (skipBtn) skipBtn.addEventListener('click', skipAnimation);

      // Delegacja akcji na panelu wyników
      const resArea = rootEl.querySelector('#vcResultArea');
      if (resArea) {
        resArea.addEventListener('click', (e) => {
          if (e.target.closest('#vcReopenBtn')) {
            startOpen();
            return;
          }

          if (e.target.closest('#vcSellAllDropBtn')) {
            const uids = getRemainingActionableDrops().map((d) => d.uid);
            if (!uids.length) return;
            const res = V.Inventory.sellMany(uids, { reason: 'case_quick_sell' });
            if (res.ok) {
              uids.forEach((u) => processedDrops.set(u, 'sold'));
              V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResultBox();
              updateOpenButton();
            } else {
              V.toast(V.errorMessage(res.errorCode, res), 'error');
            }
            return;
          }

          if (e.target.closest('#vcSalvageAllDropBtn')) {
            const uids = getRemainingActionableDrops().map((d) => d.uid);
            if (!uids.length) return;
            const res = V.Inventory.salvageMany(uids, { reason: 'case_quick_salvage' });
            if (res.ok) {
              uids.forEach((u) => processedDrops.set(u, 'salvaged'));
              V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
              renderResultBox();
              updateOpenButton();
            } else {
              V.toast(V.errorMessage(res.errorCode, res), 'error');
            }
            return;
          }

          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const res = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (res.ok) {
              V.Audio.playLock(res.locked);
              renderResultBox();
            }
            return;
          }

          const sellBtn = e.target.closest('[data-item-sell]');
          if (sellBtn) {
            e.stopPropagation();
            if (sellBtn.disabled) return;
            const uid = sellBtn.dataset.itemSell;
            const res = V.Inventory.sellItem(uid);
            if (res.ok) {
              processedDrops.set(uid, 'sold');
              V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResultBox();
              updateOpenButton();
            } else {
              V.toast(V.errorMessage(res.errorCode, res), 'error');
            }
            return;
          }

          const salvageBtn = e.target.closest('[data-item-salvage]');
          if (salvageBtn) {
            e.stopPropagation();
            if (salvageBtn.disabled) return;
            const uid = salvageBtn.dataset.itemSalvage;
            const res = V.Inventory.salvageItem(uid);
            if (res.ok) {
              processedDrops.set(uid, 'salvaged');
              V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
              renderResultBox();
              updateOpenButton();
            } else {
              V.toast(V.errorMessage(res.errorCode, res), 'error');
            }
            return;
          }

          const card = e.target.closest('[data-item-detail]');
          if (card) {
            V.UI.openItemDetailModal(card.dataset.itemDetail);
          }
        });
      }
    }

    // --- CYKL ŻYCIA MODUŁU (MOUNT / UNMOUNT) ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      if (!selectedCaseId && V.Catalog.CASES.length) {
        selectedCaseId = V.Catalog.CASES[0].id;
      }

      renderLayout();

      // Nasłuch na zewnętrzne zmiany (np. sprzedaż w modalu szczegółów lub zmiana salda)
      unsubs.push(V.on('economy:balance', () => {
        if (!isRolling) {
          renderCaseSelector();
          updateOpenButton();
          if (lastResult) renderResultBox();
        }
      }));

      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastResult && Array.isArray(soldItems)) {
          soldItems.forEach((it) => processedDrops.set(it.uid, 'sold'));
          if (!isRolling) renderResultBox();
        }
      }));

      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastResult && Array.isArray(salvagedItems)) {
          salvagedItems.forEach((it) => processedDrops.set(it.uid, 'salvaged'));
          if (!isRolling) renderResultBox();
        }
      }));

      unsubs.push(V.on('inventory:locked', () => {
        if (lastResult && !isRolling) renderResultBox();
      }));

      unsubs.push(V.on('state:change', ({ reason }) => {
        if (reason === 'settings' && rootEl) {
          const chk = rootEl.querySelector('#vcFastOpenChk');
          const s = V.State.getState();
          if (chk && s && s.settings) chk.checked = Boolean(s.settings.fastOpen);
        }
      }));

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        e.preventDefault();
        if (isRolling) skipAnimation();
        else startOpen();
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      clearAnimations();
      if (isRolling) {
        isRolling = false;
        activeRollCtx = null;
        V.releaseLock('cases');
      }
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (keydownHandler) {
        document.removeEventListener('keydown', keydownHandler);
        keydownHandler = null;
      }
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || isRolling) return;
      renderLayout();
    }

    function onThemeChange() {
      if (!rootEl || isRolling) return;
      renderCaseSelector();
      updateOpenButton();
    }

    return {
      id: 'cases',
      category: 'shop',
      order: 10,
      icon: '▣',
      titleKey: 'games.cases',
      descKey: 'ui.moduleDesc.cases',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(CASES_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, CASES_DICT[lang]);
    });
    vault.registerGame(createCasesModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
