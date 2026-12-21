/* ==========================================================================
   MECEPY VAULT — Etap 3 (2/3): Moduł Paczek Kart 3D (Booster Packs)
   Rejestracja: window.MecepyVault.registerGame({ id: 'packs', category: 'shop' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const PACKS_DICT = {
    pl: {
      'packs.choose': 'Wybierz paczkę kart',
      'packs.cardsCount': '{count} karty',
      'packs.cardsCountMany': '{count} kart',
      'packs.openBtn': 'Otwórz paczkę ({price})',
      'packs.openAgain': 'Kolejna paczka ({price})',
      'packs.opening': 'Otwieranie...',
      'packs.tapToTear': 'Kliknij paczkę, aby rozerwać',
      'packs.tapToFlip': 'Kliknij kartę, aby odkryć',
      'packs.revealAll': 'Odkryj wszystkie ({left})',
      'packs.revealedProgress': 'Odkryto: {done} / {total}',
      'packs.resultTitle': 'Zawartość paczki',
      'packs.totalVal': 'Wartość paczki',
      'packs.contents': 'Karty w tej paczce',
      'packs.newTag': 'NOWE',
      'packs.soldTag': 'Sprzedano',
      'packs.salvagedTag': 'Rozłożono',
      'packs.sellPackAll': 'Sprzedaj wszystkie ({val})',
      'packs.salvagePackAll': 'Rozłóż wszystkie (+{sh} SH)',
      'packs.keepInInv': 'Zachowane w ekwipunku',
      'packs.lockedLevel': 'Wymagany poz. {lvl}',
      'packs.overflowNotice': 'Ekwipunek pełny — nadwyżka została automatycznie sprzedana: {val}.',
      'packs.spaceHint': 'Spacja: otwórz / odkryj wszystkie'
    },
    en: {
      'packs.choose': 'Select a card pack',
      'packs.cardsCount': '{count} cards',
      'packs.cardsCountMany': '{count} cards',
      'packs.openBtn': 'Open pack ({price})',
      'packs.openAgain': 'Open another ({price})',
      'packs.opening': 'Opening...',
      'packs.tapToTear': 'Click the pack to tear open',
      'packs.tapToFlip': 'Click a card to flip',
      'packs.revealAll': 'Reveal all ({left})',
      'packs.revealedProgress': 'Revealed: {done} / {total}',
      'packs.resultTitle': 'Pack contents',
      'packs.totalVal': 'Pack value',
      'packs.contents': 'Cards in this pack',
      'packs.newTag': 'NEW',
      'packs.soldTag': 'Sold',
      'packs.salvagedTag': 'Salvaged',
      'packs.sellPackAll': 'Sell all ({val})',
      'packs.salvagePackAll': 'Salvage all (+{sh} SH)',
      'packs.keepInInv': 'Saved in inventory',
      'packs.lockedLevel': 'Lvl {lvl} required',
      'packs.overflowNotice': 'Inventory full — overflow auto-sold for: {val}.',
      'packs.spaceHint': 'Space: open / reveal all'
    },
    es: {
      'packs.choose': 'Elige un sobre de cartas',
      'packs.cardsCount': '{count} cartas',
      'packs.cardsCountMany': '{count} cartas',
      'packs.openBtn': 'Abrir sobre ({price})',
      'packs.openAgain': 'Otro sobre ({price})',
      'packs.opening': 'Abriendo...',
      'packs.tapToTear': 'Pulsa el sobre para rasgarlo',
      'packs.tapToFlip': 'Pulsa una carta para voltearla',
      'packs.revealAll': 'Revelar todas ({left})',
      'packs.revealedProgress': 'Reveladas: {done} / {total}',
      'packs.resultTitle': 'Cartas obtenidas',
      'packs.totalVal': 'Valor del sobre',
      'packs.contents': 'Cartas en este sobre',
      'packs.newTag': 'NUEVO',
      'packs.soldTag': 'Vendido',
      'packs.salvagedTag': 'Desmontado',
      'packs.sellPackAll': 'Vender todas ({val})',
      'packs.salvagePackAll': 'Desmontar (+{sh} SH)',
      'packs.keepInInv': 'Guardado en inventario',
      'packs.lockedLevel': 'Requiere niv. {lvl}',
      'packs.overflowNotice': 'Inventario lleno — excedente vendido automáticamente: {val}.',
      'packs.spaceHint': 'Espacio: abrir / revelar todas'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModPacksStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModPacksStyles';
    style.textContent = `
      .vp-selector-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 10px;
      }
      .vp-pack-tile {
        --pack-acc: var(--v-accent);
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 14px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(255,255,255,0.045), rgba(8,10,16,0.94));
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--pack-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.16s var(--v-ease), border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .vp-pack-tile:hover {
        transform: translateY(-2px);
        border-color: var(--pack-acc);
      }
      .vp-pack-tile.active {
        border-color: var(--pack-acc);
        box-shadow: 0 0 0 1px var(--pack-acc), 0 12px 28px -16px var(--pack-acc);
        background: linear-gradient(165deg, rgba(255,255,255,0.085), rgba(10,13,20,0.96));
      }
      .vp-pack-tile.is-locked {
        opacity: 0.56;
      }
      .vp-pack-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .vp-pack-icon {
        width: 36px;
        height: 36px;
        border-radius: 9px;
        background: rgba(255,255,255,0.05);
        border: 1px solid var(--v-border);
        display: grid;
        place-items: center;
        font-size: 1.25rem;
        color: var(--pack-acc);
        text-shadow: 0 0 14px var(--pack-acc);
      }
      .vp-pack-name {
        font-size: 0.9rem;
        font-weight: 700;
        line-height: 1.25;
      }
      .vp-pack-price {
        font-size: 0.85rem;
        font-weight: 700;
        margin-top: auto;
      }

      /* Scena paczki foliowej (Booster Pack) */
      .vp-stage-body {
        width: 100%;
        min-height: 295px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
      }
      .vp-booster-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }
      .vp-booster {
        --pack-acc: var(--v-accent);
        position: relative;
        width: 184px;
        height: 256px;
        border-radius: 14px;
        background:
          radial-gradient(circle at 50% 28%, rgba(255,255,255,0.14), transparent 62%),
          linear-gradient(160deg, rgba(22, 28, 42, 0.98), rgba(7, 9, 14, 0.99));
        border: 2px solid var(--pack-acc);
        box-shadow: 0 22px 46px -18px var(--pack-acc), inset 0 0 32px rgba(255,255,255,0.05);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: 0;
        overflow: hidden;
        cursor: pointer;
        user-select: none;
        color: var(--v-text);
        font-family: inherit;
        transition: transform 0.22s var(--v-ease), box-shadow 0.22s ease;
      }
      .vp-booster:hover:not(:disabled) {
        transform: translateY(-4px) scale(1.02);
        box-shadow: 0 26px 54px -16px var(--pack-acc), inset 0 0 36px rgba(255,255,255,0.09);
      }
      .vp-booster:disabled {
        cursor: not-allowed;
        opacity: 0.65;
      }
      .vp-booster::after {
        content: '';
        position: absolute;
        inset: -40% -60%;
        background: linear-gradient(115deg, transparent 36%, rgba(255,255,255,0.22) 48%, rgba(255,255,255,0.05) 54%, transparent 66%);
        transform: translateX(-45%);
        pointer-events: none;
        animation: vpBoosterSheen 4.4s ease-in-out infinite;
      }
      .vp-booster-crimp {
        width: 100%;
        height: 22px;
        background: repeating-linear-gradient(
          90deg,
          rgba(255,255,255,0.14) 0px,
          rgba(255,255,255,0.14) 3px,
          rgba(0,0,0,0.45) 3px,
          rgba(0,0,0,0.45) 6px
        );
        border-bottom: 1px solid rgba(255,255,255,0.18);
        flex-shrink: 0;
        transition: transform 0.42s var(--v-ease), opacity 0.42s ease;
      }
      .vp-booster-crimp.bottom {
        border-bottom: none;
        border-top: 1px solid rgba(255,255,255,0.18);
      }
      .vp-booster-core {
        flex: 1;
        width: 100%;
        padding: 14px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        text-align: center;
        position: relative;
        z-index: 2;
      }
      .vp-booster-emblem {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255,255,255,0.12), rgba(0,0,0,0.42));
        border: 1px solid var(--pack-acc);
        box-shadow: 0 0 28px -6px var(--pack-acc);
        display: grid;
        place-items: center;
        font-size: 2.35rem;
        color: var(--pack-acc);
        text-shadow: 0 0 18px var(--pack-acc);
      }
      .vp-booster-title {
        font-size: 0.92rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        line-height: 1.2;
      }
      .vp-booster-sub {
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--pack-acc);
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(0,0,0,0.42);
        border: 1px solid rgba(255,255,255,0.12);
      }

      /* Animacja rozrywania paczki */
      .vp-booster.is-tearing {
        animation: vpPackShake 0.48s var(--v-ease) forwards;
      }
      .vp-booster.is-tearing .vp-booster-crimp.top {
        transform: translateY(-28px) rotate(-10deg);
        opacity: 0;
      }

      /* Siatka kart 3D do odkrywania */
      .vp-cards-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(168px, 198px));
        justify-content: center;
        gap: 14px;
      }
      .vp-card-slot {
        --r-col: var(--r-common);
        position: relative;
        perspective: 1000px;
        min-height: 294px;
        animation: vpDealIn 0.36s var(--v-ease) both;
      }
      .vp-flipper {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.56s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .vp-card-slot.is-flipped .vp-flipper {
        transform: rotateY(180deg);
      }
      .vp-card-slot.is-settled .vp-flipper {
        transform: none;
        transform-style: flat;
        transition: none;
      }
      .vp-face {
        width: 100%;
        height: 100%;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
      }
      .vp-face-back {
        position: absolute;
        inset: 0;
        border-radius: var(--v-radius-md);
        background:
          radial-gradient(circle at 50% 42%, rgba(255,255,255,0.08), transparent 62%),
          linear-gradient(160deg, #151a28 0%, #090b11 100%);
        border: 1.5px solid var(--v-border-strong);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 16px;
        cursor: pointer;
        user-select: none;
        box-shadow: 0 14px 32px -16px rgba(0, 0, 0, 0.9);
        transition: transform 0.18s var(--v-ease), border-color 0.2s ease, box-shadow 0.22s ease;
      }
      .vp-face-back:hover {
        transform: translateY(-4px);
        border-color: var(--r-col);
        box-shadow: 0 18px 36px -14px var(--r-col);
      }
      .vp-card-slot.is-high-hint .vp-face-back {
        border-color: var(--r-col);
        box-shadow: 0 0 26px -8px var(--r-col), inset 0 0 22px rgba(255,255,255,0.05);
        animation: vpAuraPulse 1.7s ease-in-out infinite;
      }
      .vp-card-slot.is-settled .vp-face-back {
        display: none;
      }
      .vp-back-pattern {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.16);
        background: rgba(255,255,255,0.035);
        display: grid;
        place-items: center;
        font-size: 1.8rem;
        color: var(--v-accent);
        box-shadow: inset 0 0 20px rgba(255,255,255,0.05);
      }
      .vp-card-slot.is-high-hint .vp-back-pattern {
        color: var(--r-col);
        border-color: var(--r-col);
        text-shadow: 0 0 16px var(--r-col);
      }
      .vp-back-brand {
        font-size: 0.68rem;
        font-weight: 800;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--v-text-muted);
      }
      .vp-back-cta {
        font-size: 0.72rem;
        color: var(--v-text-secondary);
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255,255,255,0.05);
        border: 1px solid var(--v-border);
      }

      .vp-face-front {
        transform: rotateY(180deg);
        position: relative;
        display: flex;
        flex-direction: column;
      }
      .vp-card-slot.is-settled .vp-face-front {
        transform: none;
      }
      .vp-face-front > .v-item-card {
        flex: 1;
      }

      .vp-new-badge {
        position: absolute;
        top: -8px;
        left: 10px;
        z-index: 8;
        padding: 2px 8px;
        border-radius: 999px;
        background: #fbbf24;
        color: #07090e;
        font-size: 0.64rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        box-shadow: 0 4px 12px rgba(251, 191, 36, 0.5);
        pointer-events: none;
      }
      .vp-card-status {
        position: absolute;
        inset: 0;
        z-index: 9;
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

      .vp-summary-bar {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 13px 15px;
        border-radius: var(--v-radius-md);
        background: rgba(12, 15, 22, 0.9);
        border: 1px solid var(--v-border-strong);
        animation: vFadeUp 0.25s var(--v-ease) both;
      }

      .vp-controls {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      /* Lista zawartości paczki */
      .vp-pool-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
        gap: 8px;
      }
      .vp-pool-item {
        --r-col: var(--r-common);
        padding: 10px;
        border-radius: var(--v-radius-sm);
        background: rgba(255,255,255,0.025);
        border: 1px solid var(--v-border);
        border-left: 3px solid var(--r-col);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .vp-pool-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 0.72rem;
        color: var(--r-col);
        font-weight: 700;
      }
      .vp-pool-name {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--v-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .vp-pool-stats {
        font-size: 0.67rem;
        color: var(--v-text-muted);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }

      html[data-anim="medium"] .vp-booster::after,
      html[data-anim="medium"] .vp-card-slot.is-high-hint .vp-face-back,
      html[data-anim="off"] .vp-booster::after,
      html[data-anim="off"] .vp-card-slot.is-high-hint .vp-face-back {
        animation: none !important;
      }

      @keyframes vpBoosterSheen {
        0%, 65% { transform: translateX(-55%); }
        100% { transform: translateX(65%); }
      }
      @keyframes vpPackShake {
        0% { transform: scale(1) rotate(0deg); opacity: 1; }
        25% { transform: scale(1.06) rotate(-3deg); opacity: 1; }
        55% { transform: scale(1.1) rotate(3deg); opacity: 1; }
        100% { transform: scale(0.86) translateY(24px); opacity: 0; }
      }
      @keyframes vpDealIn {
        from { opacity: 0; transform: translateY(18px) scale(0.94); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes vpAuraPulse {
        0%, 100% { box-shadow: 0 0 22px -8px var(--r-col); }
        50% { box-shadow: 0 0 34px -4px var(--r-col); }
      }

      @media (max-width: 600px) {
        .vp-selector-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .vp-cards-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        .vp-card-slot {
          min-height: 262px;
        }
        .vp-open-btn {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createPacksModule() {
    let V = null;
    let rootEl = null;

    let selectedPackId = null;
    let phase = 'idle'; // 'idle' | 'tearing' | 'dealt' | 'revealed'
    let currentResult = null;
    const revealedIdx = new Set();
    const settledIdx = new Set();
    const processedDrops = new Map(); // uid -> 'sold' | 'salvaged'

    let timers = [];
    let unsubs = [];
    let keydownHandler = null;

    function getSelectedPack() {
      const packs = V.Catalog.PACKS || [];
      if (!packs.length) return null;
      return V.Catalog.getPack(selectedPackId) || packs[0];
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function addTimer(fn, ms) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function formatCardsCount(n) {
      const key = n >= 5 ? 'packs.cardsCountMany' : 'packs.cardsCount';
      return V.t(key, { count: n });
    }

    function isHighRarity(r) {
      return r === 'epic' || r === 'legendary' || r === 'mythic';
    }

    function getRemainingActionableCards() {
      if (!currentResult || !Array.isArray(currentResult.cards)) return [];
      return currentResult.cards.filter((c) => {
        if (!c || !c.uid || processedDrops.has(c.uid)) return false;
        const live = V.Inventory.getItemByUid(c.uid);
        return Boolean(live && !live.locked);
      });
    }

    // --- RENDEROWANIE CAŁEGO WIDOKU ---
    function renderLayout() {
      if (!rootEl) return;
      const packDef = getSelectedPack();
      if (!packDef) return;
      selectedPackId = packDef.id;

      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('packs.choose'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('packs.spaceHint'))}</span>
          </div>
          <div class="vp-selector-grid" id="vpSelectorGrid"></div>
        </div>

        <div class="v-stage" id="vpStage">
          <div class="vp-stage-body" id="vpStageBody"></div>

          <div class="vp-controls">
            <div class="v-btn-row">
              <label class="v-toggle-row" style="padding:6px 10px;gap:8px;">
                <span style="font-size:0.77rem;font-weight:600;color:var(--v-text-secondary);">${V.escapeHtml(V.t('action.openFast'))}</span>
                <span class="v-switch">
                  <input type="checkbox" id="vpFastOpenChk" ${fastOpen ? 'checked' : ''} />
                  <span class="v-slider"></span>
                </span>
              </label>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vpOddsBtn">${V.escapeHtml(V.t('action.odds'))} %</button>
            </div>

            <div class="v-btn-row" id="vpActionButtons"></div>
          </div>

          <div id="vpSummaryArea" style="width:100%;"></div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('packs.contents'))}</span>
            <strong style="font-size:0.82rem;color:var(--v-text-secondary);" id="vpContentsTitle"></strong>
          </div>
          <div class="vp-pool-grid" id="vpPoolGrid"></div>
        </div>
      `;

      renderPackSelector();
      renderStage();
      renderActionButtons();
      renderSummaryBar();
      renderPackContents();
      bindEvents();
    }

    function renderPackSelector() {
      const grid = rootEl && rootEl.querySelector('#vpSelectorGrid');
      if (!grid) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;

      grid.innerHTML = V.Catalog.PACKS.map((p) => {
        const isActive = p.id === selectedPackId;
        const levelLocked = lvl < (p.minLevel || 1);
        const badge = levelLocked
          ? `<span class="v-tag" style="color:var(--v-danger);border-color:rgba(248,113,113,0.4);">${V.escapeHtml(V.t('packs.lockedLevel', { lvl: p.minLevel }))}</span>`
          : `<span class="v-tag">${V.escapeHtml(formatCardsCount(p.cardsPerPack))}</span>`;

        return `
          <button type="button" class="vp-pack-tile ${isActive ? 'active' : ''} ${levelLocked ? 'is-locked' : ''}"
            data-vp-select="${V.escapeHtml(p.id)}"
            style="--pack-acc:${V.escapeHtml(p.accent || '#60a5fa')};">
            <div class="vp-pack-head">
              <span class="vp-pack-icon" aria-hidden="true">${V.escapeHtml(p.icon || '♠')}</span>
              ${badge}
            </div>
            <div class="vp-pack-name">${V.escapeHtml(V.pick(p.name))}</div>
            <div class="vp-pack-price">${V.UI.formatCurrencyInline(p.currency, p.price)}</div>
          </button>
        `;
      }).join('');
    }

    function renderStage() {
      const body = rootEl && rootEl.querySelector('#vpStageBody');
      const packDef = getSelectedPack();
      if (!body || !packDef) return;

      if (phase === 'idle' || phase === 'tearing') {
        const s = V.State.getState();
        const lvl = s ? (s.level || 1) : 1;
        const canBuy = lvl >= (packDef.minLevel || 1) && V.Economy.canAfford(packDef.currency, packDef.price) && !V.State.isTabLocked();
        const priceStr = `${V.formatNumber(packDef.price)} ${V.t(`currency.${packDef.currency}.short`)}`;

        body.innerHTML = `
          <div class="vp-booster-wrap">
            <button type="button" class="vp-booster ${phase === 'tearing' ? 'is-tearing' : ''}"
              id="vpBoosterBtn"
              style="--pack-acc:${V.escapeHtml(packDef.accent || '#60a5fa')};"
              ${canBuy && phase === 'idle' ? '' : 'disabled'}>
              <span class="vp-booster-crimp top" aria-hidden="true"></span>
              <span class="vp-booster-core">
                <span class="vp-booster-emblem" aria-hidden="true">${V.escapeHtml(packDef.icon || '♠')}</span>
                <span class="vp-booster-title">${V.escapeHtml(V.pick(packDef.name))}</span>
                <span class="vp-booster-sub">${V.escapeHtml(formatCardsCount(packDef.cardsPerPack))} • ${V.escapeHtml(priceStr)}</span>
              </span>
              <span class="vp-booster-crimp bottom" aria-hidden="true"></span>
            </button>
            <div style="font-size:0.78rem;color:var(--v-text-muted);">
              ${V.escapeHtml(phase === 'tearing' ? V.t('packs.opening') : V.t('packs.tapToTear'))}
            </div>
          </div>
        `;
        return;
      }

      // Faza 'dealt' lub 'revealed' -> render siatki 3–5 kart 3D
      if (!currentResult || !Array.isArray(currentResult.cards)) return;

      const newSet = new Set(currentResult.newlyDiscoveredIds || []);
      const animLevel = V.Fx.getAnimLevel();

      const cardsHtml = currentResult.cards.map((origCard, idx) => {
        const isFlipped = revealedIdx.has(idx);
        const isSettled = settledIdx.has(idx);
        const status = processedDrops.get(origCard.uid);
        const liveItem = status ? null : V.Inventory.getEnrichedItem(origCard.uid);
        const displayItem = liveItem || origCard;
        const rCol = origCard.rarityDef ? origCard.rarityDef.color : '#94a3b8';
        const showHint = animLevel === 'full' && !isFlipped && (isHighRarity(origCard.rarity) || origCard.finish === 'gold');
        const isNew = newSet.has(origCard.itemId);

        let overlay = '';
        if (isFlipped) {
          if (status === 'sold') {
            overlay = `<div class="vp-card-status">${V.escapeHtml(V.t('packs.soldTag'))}</div>`;
          } else if (status === 'salvaged') {
            overlay = `<div class="vp-card-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('packs.salvagedTag'))}</div>`;
          } else if (!liveItem) {
            overlay = `<div class="vp-card-status">${V.escapeHtml(V.t('packs.soldTag'))}</div>`;
          }
        }

        const dealDelay = phase === 'dealt' && !isFlipped ? `animation-delay:${idx * 65}ms;` : 'animation:none;';

        return `
          <div class="vp-card-slot ${isFlipped ? 'is-flipped' : ''} ${isSettled ? 'is-settled' : ''} ${showHint ? 'is-high-hint' : ''}"
            data-vp-slot="${idx}"
            style="--r-col:${rCol};${dealDelay}">
            <div class="vp-flipper">
              <div class="vp-face vp-face-back" data-vp-flip="${idx}" role="button" tabindex="0" aria-label="${V.escapeHtml(V.t('packs.tapToFlip'))}">
                <div class="vp-back-pattern" aria-hidden="true">${V.escapeHtml(currentResult.packDef.icon || '♠')}</div>
                <div class="vp-back-brand">MECEPY VAULT</div>
                <span class="vp-back-cta">${V.escapeHtml(V.t('packs.tapToFlip'))}</span>
              </div>
              <div class="vp-face vp-face-front">
                ${isFlipped && isNew ? `<span class="vp-new-badge">${V.escapeHtml(V.t('packs.newTag'))}</span>` : ''}
                ${V.UI.renderItemCard(displayItem, {
                  showActions: Boolean(isFlipped && liveItem),
                  showLock: Boolean(isFlipped && liveItem),
                  clickableDetail: Boolean(isFlipped && liveItem)
                })}
                ${overlay}
              </div>
            </div>
          </div>
        `;
      }).join('');

      body.innerHTML = `<div class="vp-cards-grid">${cardsHtml}</div>`;
    }

    function renderActionButtons() {
      const wrap = rootEl && rootEl.querySelector('#vpActionButtons');
      const packDef = getSelectedPack();
      if (!wrap || !packDef) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const levelLocked = lvl < (packDef.minLevel || 1);
      const affordable = V.Economy.canAfford(packDef.currency, packDef.price);
      const priceStr = `${V.formatNumber(packDef.price)} ${V.t(`currency.${packDef.currency}.short`)}`;

      if (phase === 'tearing') {
        wrap.innerHTML = `<button type="button" class="v-btn v-btn-accent vp-open-btn" disabled>${V.escapeHtml(V.t('packs.opening'))}</button>`;
        return;
      }

      if (phase === 'dealt' && currentResult) {
        const left = Math.max(0, currentResult.cards.length - revealedIdx.size);
        wrap.innerHTML = `
          <span style="font-size:0.8rem;color:var(--v-text-secondary);font-variant-numeric:tabular-nums;">
            ${V.escapeHtml(V.t('packs.revealedProgress', { done: revealedIdx.size, total: currentResult.cards.length }))}
          </span>
          <button type="button" class="v-btn v-btn-accent vp-open-btn" id="vpRevealAllBtn">
            ${V.escapeHtml(V.t('packs.revealAll', { left }))}
          </button>
        `;
        return;
      }

      const disabled = levelLocked || !affordable || V.State.isTabLocked();
      const label = levelLocked
        ? V.t('packs.lockedLevel', { lvl: packDef.minLevel })
        : (phase === 'revealed'
            ? V.t('packs.openAgain', { price: priceStr })
            : V.t('packs.openBtn', { price: priceStr }));

      wrap.innerHTML = `
        <button type="button" class="v-btn v-btn-accent vp-open-btn" id="vpOpenBtn" ${disabled ? 'disabled' : ''}>
          ${V.escapeHtml(label)}
        </button>
      `;
    }

    function renderSummaryBar() {
      const area = rootEl && rootEl.querySelector('#vpSummaryArea');
      if (!area) return;

      if (phase !== 'revealed' || !currentResult) {
        area.innerHTML = '';
        return;
      }

      const actionable = getRemainingActionableCards();
      const sellMap = {};
      let salvageTotal = 0;
      actionable.forEach((c) => {
        const cur = c.sellCurrency || 'MC';
        sellMap[cur] = (sellMap[cur] || 0) + (c.value || 0);
        salvageTotal += (c.salvageValue || 0);
      });

      area.innerHTML = `
        <div class="vp-summary-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="v-box-label">${V.escapeHtml(V.t('packs.resultTitle'))}</span>
            <span style="font-size:0.86rem;color:var(--v-text-secondary);">
              ${V.escapeHtml(V.t('packs.totalVal'))}:
              <strong style="color:var(--c-mc);">${V.formatNumber(currentResult.totalValueMc)} MC</strong>
            </span>
          </div>
          <div class="v-btn-row">
            ${actionable.length > 0 ? `
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vpSellAllBtn">
                ${V.escapeHtml(V.t('packs.sellPackAll', { val: V.UI.formatCurrencyMapPlain(sellMap, '+') }))}
              </button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vpSalvageAllBtn">
                ${V.escapeHtml(V.t('packs.salvagePackAll', { sh: V.formatNumber(salvageTotal) }))}
              </button>
            ` : `
              <span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('packs.keepInInv'))}</span>
            `}
          </div>
        </div>
      `;
    }

    function renderPackContents() {
      const grid = rootEl && rootEl.querySelector('#vpPoolGrid');
      const titleEl = rootEl && rootEl.querySelector('#vpContentsTitle');
      const packDef = getSelectedPack();
      if (!grid || !packDef) return;

      if (titleEl) titleEl.textContent = V.pick(packDef.name);
      const odds = V.getContainerOdds('pack', packDef.id);

      grid.innerHTML = odds.map((o) => {
        const col = o.rarityDef ? o.rarityDef.color : '#94a3b8';
        const st = o.item && o.item.stats
          ? `ATK ${o.item.stats.atk} • DEF ${o.item.stats.def} • LCK ${o.item.stats.luck}`
          : '';
        return `
          <div class="vp-pool-item" style="--r-col:${col};">
            <div class="vp-pool-top">
              <span>${V.escapeHtml(o.icon)} ${V.escapeHtml(V.t(`rarity.${o.rarity}`))}</span>
              <span style="font-variant-numeric:tabular-nums;">${o.percent.toFixed(2)}%</span>
            </div>
            <div class="vp-pool-name" title="${V.escapeHtml(o.name)}">${V.escapeHtml(o.name)}</div>
            ${st ? `<div class="vp-pool-stats">${V.escapeHtml(st)}</div>` : ''}
            <div style="font-size:0.73rem;color:var(--v-text-muted);">${V.UI.formatCurrencyInline(o.sellCurrency, o.baseValue)}</div>
          </div>
        `;
      }).join('');
    }

    // --- OTWIERANIE PACZKI (COMMIT-BEFORE-ANIMATE) ---
    function startOpenPack() {
      if (phase === 'tearing' || V.isBusy()) return;
      const packDef = getSelectedPack();
      if (!packDef) return;

      const res = V.openPack(packDef.id);
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      clearTimers();
      processedDrops.clear();
      revealedIdx.clear();
      settledIdx.clear();
      currentResult = res;

      const s = V.State.getState();
      const animLevel = V.Fx.getAnimLevel();
      const instant = animLevel === 'off' || Boolean(s && s.settings && s.settings.fastOpen);

      if (res.overflowSold && Object.keys(res.overflowSold).length > 0) {
        V.toast(V.t('packs.overflowNotice', { val: V.UI.formatCurrencyMapPlain(res.overflowSold, '+') }), 'warn', 4000);
      }

      if (instant) {
        res.cards.forEach((_c, idx) => {
          revealedIdx.add(idx);
          settledIdx.add(idx);
        });
        phase = 'revealed';
        renderStage();
        renderActionButtons();
        renderSummaryBar();
        celebrateBestCard(res);
        return;
      }

      if (!V.acquireLock('packs', 4000)) return;
      phase = 'tearing';
      renderStage();
      renderActionButtons();
      renderSummaryBar();

      V.Audio.playPackTear();
      const boosterEl = rootEl && rootEl.querySelector('#vpBoosterBtn');
      V.Fx.burst({
        origin: boosterEl || rootEl.querySelector('#vpStage'),
        count: animLevel === 'full' ? 42 : 0,
        colors: [packDef.accent || '#60a5fa', '#ffffff', '#fbbf24'],
        shape: 'diamond'
      });

      const tearDur = animLevel === 'medium' ? 320 : 480;
      addTimer(() => {
        V.releaseLock('packs');
        phase = 'dealt';
        renderStage();
        renderActionButtons();
      }, tearDur);
    }

    // --- ODKRYWANIE POJEDYNCZEJ KARTY 3D ---
    function flipCard(idx, silentIfHigh = false) {
      if (!currentResult || !currentResult.cards[idx]) return;
      if (revealedIdx.has(idx)) return;

      const card = currentResult.cards[idx];
      revealedIdx.add(idx);

      const animLevel = V.Fx.getAnimLevel();
      const slotEl = rootEl && rootEl.querySelector(`.vp-card-slot[data-vp-slot="${idx}"]`);
      const isSpecial = isHighRarity(card.rarity) || card.rarity === 'rare' || card.finish !== 'standard';

      V.Audio.playCardFlip(isSpecial);
      if (!silentIfHigh && (isHighRarity(card.rarity) || card.finish === 'gold' || card.finish === 'holo')) {
        V.Audio.playRarityDrop(card.rarity, card.finish);
        V.Fx.celebrateRarity(card.rarity, card.finish, slotEl);
      } else if (!silentIfHigh && card.rarity === 'rare') {
        V.Fx.celebrateRarity('rare', card.finish, slotEl);
      }

      if (slotEl) {
        slotEl.classList.remove('is-high-hint');
        slotEl.classList.add('is-flipped');

        // Wypełniamy aktywny przód karty (z akcjami i znaczkiem NOWE)
        const front = slotEl.querySelector('.vp-face-front');
        if (front) {
          const newSet = new Set(currentResult.newlyDiscoveredIds || []);
          const liveItem = V.Inventory.getEnrichedItem(card.uid);
          const displayItem = liveItem || card;
          front.innerHTML = `
            ${newSet.has(card.itemId) ? `<span class="vp-new-badge">${V.escapeHtml(V.t('packs.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(displayItem, {
              showActions: Boolean(liveItem),
              showLock: Boolean(liveItem),
              clickableDetail: Boolean(liveItem)
            })}
          `;
        }

        // Po zakończeniu obrotu 3D wyłączamy warstwę transform-style, żeby 3D Tilt i kliki były w 100% płynne na iOS/PC
        const settleMs = animLevel === 'off' ? 0 : 540;
        addTimer(() => {
          settledIdx.add(idx);
          const el = rootEl && rootEl.querySelector(`.vp-card-slot[data-vp-slot="${idx}"]`);
          if (el) el.classList.add('is-settled');
        }, settleMs);
      } else {
        settledIdx.add(idx);
      }

      if (revealedIdx.size >= currentResult.cards.length) {
        phase = 'revealed';
        renderActionButtons();
        renderSummaryBar();
      } else {
        renderActionButtons();
      }
    }

    function revealAllCards() {
      if (!currentResult || phase !== 'dealt') return;
      const unflipped = [];
      for (let i = 0; i < currentResult.cards.length; i++) {
        if (!revealedIdx.has(i)) unflipped.push(i);
      }
      if (!unflipped.length) return;

      const animLevel = V.Fx.getAnimLevel();
      if (animLevel === 'off') {
        unflipped.forEach((idx) => {
          revealedIdx.add(idx);
          settledIdx.add(idx);
        });
        phase = 'revealed';
        renderStage();
        renderActionButtons();
        renderSummaryBar();
        celebrateBestCard(currentResult);
        return;
      }

      const stepMs = animLevel === 'medium' ? 80 : 125;
      unflipped.forEach((idx, order) => {
        addTimer(() => {
          // Przy kaskadzie wyciszamy pojedyncze fanfary, a na koniec gramy jedną czystą fanfarę najlepszej karty
          flipCard(idx, true);
          if (order === unflipped.length - 1) {
            celebrateBestCard(currentResult);
          }
        }, order * stepMs);
      });
    }

    function celebrateBestCard(res) {
      if (!res || !Array.isArray(res.cards) || !res.cards.length) return;
      const best = res.cards.slice().sort((a, b) => (b.rarityDef.order - a.rarityDef.order) || (b.valueMc - a.valueMc))[0];
      const stageEl = rootEl && rootEl.querySelector('#vpStage');
      if (best) {
        V.Audio.playRarityDrop(best.rarity, best.finish);
        V.Fx.celebrateRarity(best.rarity, best.finish, stageEl);
      }
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;

      const selGrid = rootEl.querySelector('#vpSelectorGrid');
      if (selGrid) {
        selGrid.addEventListener('click', (e) => {
          if (phase === 'tearing') return;
          const btn = e.target.closest('[data-vp-select]');
          if (!btn) return;
          const nextId = btn.dataset.vpSelect;
          if (nextId === selectedPackId) return;
          clearTimers();
          selectedPackId = nextId;
          phase = 'idle';
          currentResult = null;
          revealedIdx.clear();
          settledIdx.clear();
          processedDrops.clear();
          V.Audio.playClick();
          renderPackSelector();
          renderStage();
          renderActionButtons();
          renderSummaryBar();
          renderPackContents();
        });
      }

      const fastChk = rootEl.querySelector('#vpFastOpenChk');
      if (fastChk) {
        fastChk.addEventListener('change', () => {
          V.State.updateSettings({ fastOpen: fastChk.checked });
          V.Audio.playToggle(fastChk.checked);
        });
      }

      const oddsBtn = rootEl.querySelector('#vpOddsBtn');
      if (oddsBtn) {
        oddsBtn.addEventListener('click', () => {
          const p = getSelectedPack();
          if (p) V.UI.openOddsModal('pack', p.id);
        });
      }

      // Przyciski otwarcia i odkrycia wszystkich
      const actionWrap = rootEl.querySelector('#vpActionButtons');
      if (actionWrap) {
        actionWrap.addEventListener('click', (e) => {
          if (e.target.closest('#vpOpenBtn')) {
            startOpenPack();
          } else if (e.target.closest('#vpRevealAllBtn')) {
            revealAllCards();
          }
        });
      }

      // Scena: kliknięcie paczki, obrót kart i akcje na odkrytych kartach
      const stageBody = rootEl.querySelector('#vpStageBody');
      if (stageBody) {
        stageBody.addEventListener('click', (e) => {
          if (e.target.closest('#vpBoosterBtn')) {
            startOpenPack();
            return;
          }

          const flipEl = e.target.closest('[data-vp-flip]');
          if (flipEl) {
            flipCard(Number(flipEl.dataset.vpFlip), false);
            return;
          }

          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const res = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (res.ok) {
              V.Audio.playLock(res.locked);
              renderStage();
              renderSummaryBar();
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
              renderStage();
              renderSummaryBar();
              renderActionButtons();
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
              renderStage();
              renderSummaryBar();
              renderActionButtons();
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

        stageBody.addEventListener('keydown', (e) => {
          if (e.code !== 'Enter' && e.code !== 'Space') return;
          const flipEl = e.target.closest('[data-vp-flip]');
          if (flipEl) {
            e.preventDefault();
            flipCard(Number(flipEl.dataset.vpFlip), false);
          }
        });
      }

      // Akcje zbiorcze na pasku podsumowania
      const summaryArea = rootEl.querySelector('#vpSummaryArea');
      if (summaryArea) {
        summaryArea.addEventListener('click', (e) => {
          if (e.target.closest('#vpSellAllBtn')) {
            const uids = getRemainingActionableCards().map((c) => c.uid);
            if (!uids.length) return;
            const res = V.Inventory.sellMany(uids, { reason: 'pack_quick_sell' });
            if (res.ok) {
              uids.forEach((u) => processedDrops.set(u, 'sold'));
              V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderStage();
              renderSummaryBar();
              renderActionButtons();
            } else {
              V.toast(V.errorMessage(res.errorCode, res), 'error');
            }
            return;
          }

          if (e.target.closest('#vpSalvageAllBtn')) {
            const uids = getRemainingActionableCards().map((c) => c.uid);
            if (!uids.length) return;
            const res = V.Inventory.salvageMany(uids, { reason: 'pack_quick_salvage' });
            if (res.ok) {
              uids.forEach((u) => processedDrops.set(u, 'salvaged'));
              V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
              renderStage();
              renderSummaryBar();
              renderActionButtons();
            } else {
              V.toast(V.errorMessage(res.errorCode, res), 'error');
            }
          }
        });
      }
    }

    // --- CYKL ŻYCIA MODUŁU ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      if (!selectedPackId && V.Catalog.PACKS.length) {
        selectedPackId = V.Catalog.PACKS[0].id;
      }

      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (phase !== 'tearing') {
          renderPackSelector();
          renderActionButtons();
          if (phase === 'idle') renderStage();
        }
      }));

      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (currentResult && Array.isArray(soldItems)) {
          soldItems.forEach((it) => processedDrops.set(it.uid, 'sold'));
          if (phase === 'revealed' || phase === 'dealt') {
            renderStage();
            renderSummaryBar();
          }
        }
      }));

      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (currentResult && Array.isArray(salvagedItems)) {
          salvagedItems.forEach((it) => processedDrops.set(it.uid, 'salvaged'));
          if (phase === 'revealed' || phase === 'dealt') {
            renderStage();
            renderSummaryBar();
          }
        }
      }));

      unsubs.push(V.on('inventory:locked', () => {
        if (currentResult && (phase === 'revealed' || phase === 'dealt')) {
          renderStage();
          renderSummaryBar();
        }
      }));

      unsubs.push(V.on('state:change', ({ reason }) => {
        if (reason === 'settings' && rootEl) {
          const chk = rootEl.querySelector('#vpFastOpenChk');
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
        if (phase === 'dealt') revealAllCards();
        else if (phase === 'idle' || phase === 'revealed') startOpenPack();
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      clearTimers();
      if (phase === 'tearing') {
        V.releaseLock('packs');
      }
      phase = 'idle';
      currentResult = null;
      revealedIdx.clear();
      settledIdx.clear();
      processedDrops.clear();
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (keydownHandler) {
        document.removeEventListener('keydown', keydownHandler);
        keydownHandler = null;
      }
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || phase === 'tearing') return;
      renderLayout();
    }

    function onThemeChange() {
      if (!rootEl || phase === 'tearing') return;
      renderPackSelector();
      renderActionButtons();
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
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(PACKS_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, PACKS_DICT[lang]);
    });
    vault.registerGame(createPacksModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
