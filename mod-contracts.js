/* ==========================================================================
   MECEPY VAULT — Etap 4 (2/2): Moduł Kontraktów Trade-Up (5 -> 1 poziom wyżej)
   Rejestracja: window.MecepyVault.registerGame({ id: 'contracts', category: 'games' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const CONTRACTS_DICT = {
    pl: {
      'ctr.chooseTier': 'Wybierz próg kontraktu',
      'ctr.slotsTitle': 'Przedmioty w kontrakcie ({count} / {req})',
      'ctr.emptySlot': 'Slot #{num}',
      'ctr.autoFill': 'Auto 5 (najtańsze)',
      'ctr.clear': 'Wyczyść',
      'ctr.inputSum': 'Wartość wkładu',
      'ctr.avgFloat': 'Średni Float',
      'ctr.possibleOutcomes': 'Możliwe nagrody',
      'ctr.fillHint': 'Wybierz jeszcze {left} przedmiot(y) tej samej rzadkości, aby zobaczyć dokładne szanse.',
      'ctr.finishOdds': 'Szanse wykończenia',
      'ctr.holdBtn': 'Przytrzymaj, aby wykonać kontrakt ({from} → {to})',
      'ctr.fusing': 'Łączenie przedmiotów...',
      'ctr.resultTitle': 'Kontrakt zakończony!',
      'ctr.useNextTier': 'Przejdź do progu {rarity}',
      'ctr.yourItems': 'Dostępne przedmioty ({rarity})',
      'ctr.noItemsTier': 'Brak odblokowanych przedmiotów rzadkości {rarity}. Otwórz skrzynki lub zmień próg.',
      'ctr.slotsFull': 'Wszystkie 5 slotów jest już zajętych.',
      'ctr.notEnoughAuto': 'Potrzebujesz minimum 5 odblokowanych przedmiotów tej rzadkości.',
      'ctr.newTag': 'NOWE',
      'ctr.soldTag': 'Sprzedano',
      'ctr.salvagedTag': 'Rozłożono',
      'ctr.sortValueAsc': 'Najtańsze najpierw',
      'ctr.sortValueDesc': 'Najdroższe najpierw',
      'ctr.sortFloat': 'Najniższy Float',
      'ctr.sortNewest': 'Najnowsze'
    },
    en: {
      'ctr.chooseTier': 'Select contract tier',
      'ctr.slotsTitle': 'Contract items ({count} / {req})',
      'ctr.emptySlot': 'Slot #{num}',
      'ctr.autoFill': 'Auto 5 (cheapest)',
      'ctr.clear': 'Clear',
      'ctr.inputSum': 'Input value',
      'ctr.avgFloat': 'Average Float',
      'ctr.possibleOutcomes': 'Possible outcomes',
      'ctr.fillHint': 'Select {left} more item(s) of the same rarity to calculate exact drop odds.',
      'ctr.finishOdds': 'Finish chances',
      'ctr.holdBtn': 'Hold to execute contract ({from} → {to})',
      'ctr.fusing': 'Fusing items...',
      'ctr.resultTitle': 'Contract completed!',
      'ctr.useNextTier': 'Switch to {rarity} tier',
      'ctr.yourItems': 'Available items ({rarity})',
      'ctr.noItemsTier': 'No unlocked {rarity} items. Open cases or pick another tier.',
      'ctr.slotsFull': 'All 5 contract slots are already filled.',
      'ctr.notEnoughAuto': 'You need at least 5 unlocked items of this rarity.',
      'ctr.newTag': 'NEW',
      'ctr.soldTag': 'Sold',
      'ctr.salvagedTag': 'Salvaged',
      'ctr.sortValueAsc': 'Cheapest first',
      'ctr.sortValueDesc': 'Most valuable first',
      'ctr.sortFloat': 'Lowest Float',
      'ctr.sortNewest': 'Newest'
    },
    es: {
      'ctr.chooseTier': 'Elige el nivel de contrato',
      'ctr.slotsTitle': 'Objetos del contrato ({count} / {req})',
      'ctr.emptySlot': 'Ranura #{num}',
      'ctr.autoFill': 'Auto 5 (más baratos)',
      'ctr.clear': 'Limpiar',
      'ctr.inputSum': 'Valor total',
      'ctr.avgFloat': 'Float medio',
      'ctr.possibleOutcomes': 'Posibles recompensas',
      'ctr.fillHint': 'Selecciona {left} objeto(s) más de la misma rareza para ver las probabilidades exactas.',
      'ctr.finishOdds': 'Probabilidad de acabado',
      'ctr.holdBtn': 'Mantén para ejecutar ({from} → {to})',
      'ctr.fusing': 'Fusionando objetos...',
      'ctr.resultTitle': '¡Contrato completado!',
      'ctr.useNextTier': 'Ir al nivel {rarity}',
      'ctr.yourItems': 'Objetos disponibles ({rarity})',
      'ctr.noItemsTier': 'Sin objetos desbloqueados de rareza {rarity}. Abre cajas o cambia de nivel.',
      'ctr.slotsFull': 'Las 5 ranuras ya están ocupadas.',
      'ctr.notEnoughAuto': 'Necesitas al menos 5 objetos desbloqueados de esta rareza.',
      'ctr.newTag': 'NUEVO',
      'ctr.soldTag': 'Vendido',
      'ctr.salvagedTag': 'Desmontado',
      'ctr.sortValueAsc': 'Más baratos primero',
      'ctr.sortValueDesc': 'Más valiosos primero',
      'ctr.sortFloat': 'Menor Float',
      'ctr.sortNewest': 'Más recientes'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModContractsStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModContractsStyles';
    style.textContent = `
      .vct-tier-bar {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 8px;
      }
      .vct-tier-btn {
        --t-from: var(--r-common);
        --t-to: var(--r-uncommon);
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 10px 11px;
        border-radius: var(--v-radius-sm);
        background: rgba(255, 255, 255, 0.025);
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--t-from);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: border-color 0.18s ease, background 0.18s ease, transform 0.14s var(--v-ease);
      }
      .vct-tier-btn:hover {
        border-color: var(--t-from);
        background: rgba(255, 255, 255, 0.055);
      }
      .vct-tier-btn.active {
        border-color: var(--t-to);
        background: linear-gradient(155deg, rgba(255, 255, 255, 0.08), rgba(10, 13, 20, 0.94));
        box-shadow: 0 0 0 1px var(--t-to), 0 10px 24px -16px var(--t-to);
      }
      .vct-tier-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 0.72rem;
        font-weight: 700;
      }
      .vct-tier-flow {
        font-size: 0.74rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* 5 slotów kontraktu */
      .vct-slots-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
      }
      .vct-slot {
        --r-col: var(--r-common);
        position: relative;
        min-height: 122px;
        border-radius: 11px;
        padding: 10px 8px;
        background: rgba(8, 10, 16, 0.76);
        border: 1.5px dashed var(--v-border-strong);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        text-align: center;
        color: var(--v-text-muted);
        font-family: inherit;
        transition: transform 0.25s var(--v-ease), border-color 0.2s ease, opacity 0.25s ease, box-shadow 0.2s ease;
      }
      .vct-slot.is-filled {
        border-style: solid;
        border-color: var(--r-col);
        background: linear-gradient(170deg, rgba(255,255,255,0.06), rgba(9,12,18,0.96));
        color: var(--v-text);
        cursor: pointer;
        box-shadow: 0 10px 24px -16px var(--r-col);
      }
      .vct-slot.is-filled:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 26px -12px var(--r-col);
      }
      .vct-slot-rm {
        position: absolute;
        top: 5px;
        right: 6px;
        font-size: 0.7rem;
        color: var(--v-text-muted);
        line-height: 1;
      }
      .vct-slot-icon {
        font-size: 1.65rem;
        color: var(--r-col);
        text-shadow: 0 0 14px var(--r-col);
        line-height: 1;
      }
      .vct-slot-name {
        font-size: 0.73rem;
        font-weight: 700;
        line-height: 1.2;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .vct-slot-meta {
        font-size: 0.67rem;
        color: var(--v-text-secondary);
        font-variant-numeric: tabular-nums;
      }

      /* Animacja fuzji 5 slotów */
      .vct-slots-grid.is-fusing .vct-slot.is-filled {
        animation: vctFusePulse 0.95s var(--v-ease) forwards;
      }
      .vct-fuse-bar {
        width: min(360px, 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 10px 0;
      }
      .vct-fuse-track {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }
      .vct-fuse-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--v-accent), var(--v-warn), var(--v-ok));
        animation: vctFuseFill 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      /* Podgląd nagród i statystyk */
      .vct-meta-strip {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 13px;
        border-radius: var(--v-radius-sm);
        background: rgba(255, 255, 255, 0.025);
        border: 1px solid var(--v-border);
        font-size: 0.79rem;
      }
      .vct-outcomes-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 8px;
      }
      .vct-outcome-card {
        --r-col: var(--r-uncommon);
        padding: 10px;
        border-radius: var(--v-radius-sm);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        border-left: 3px solid var(--r-col);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .vct-outcome-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 0.76rem;
        font-weight: 700;
        color: var(--r-col);
      }

      /* Panel wyniku */
      .vct-result-box {
        width: 100%;
        padding: 16px;
        border-radius: var(--v-radius-md);
        background: rgba(52, 211, 153, 0.08);
        border: 1px solid rgba(52, 211, 153, 0.42);
        display: flex;
        flex-direction: column;
        gap: 12px;
        animation: vFadeUp 0.28s var(--v-ease) both;
      }
      .vct-reward-wrap {
        position: relative;
        width: min(230px, 100%);
        margin: 0 auto;
      }
      .vct-new-badge {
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
      }
      .vct-drop-status {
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

      /* Dolna siatka wyboru z ekwipunku */
      .vct-picker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
        gap: 8px;
        max-height: 360px;
        overflow-y: auto;
        padding-right: 2px;
      }
      .vct-pick-card {
        --r-col: var(--r-common);
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.025);
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--r-col);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: border-color 0.16s ease, background 0.16s ease, transform 0.14s var(--v-ease);
      }
      .vct-pick-card:hover {
        border-color: var(--r-col);
        background: rgba(255, 255, 255, 0.055);
      }
      .vct-pick-card.is-picked {
        border-color: var(--v-ok);
        background: rgba(52, 211, 153, 0.09);
        box-shadow: 0 0 0 1px rgba(52, 211, 153, 0.55);
      }
      .vct-pick-num {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: var(--v-ok);
        color: #06080d;
        font-size: 0.68rem;
        font-weight: 800;
        display: grid;
        place-items: center;
      }
      .vct-pick-icon {
        font-size: 1.45rem;
        color: var(--r-col);
        text-shadow: 0 0 12px var(--r-col);
        line-height: 1;
      }
      .vct-pick-name {
        font-size: 0.78rem;
        font-weight: 600;
        line-height: 1.2;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: 2.3em;
      }
      .vct-pick-meta {
        font-size: 0.69rem;
        color: var(--v-text-muted);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .vct-pick-val {
        font-size: 0.77rem;
        font-weight: 700;
        margin-top: auto;
      }

      @keyframes vctFusePulse {
        0% { transform: scale(1); filter: brightness(1); opacity: 1; }
        55% { transform: scale(0.92); filter: brightness(1.45); box-shadow: 0 0 28px var(--r-col); opacity: 1; }
        100% { transform: scale(0.74); filter: brightness(1.9); opacity: 0.2; }
      }
      @keyframes vctFuseFill {
        from { width: 0%; }
        to { width: 100%; }
      }

      @media (max-width: 820px) {
        .vct-tier-bar {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .vct-slots-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      @media (max-width: 600px) {
        .vct-tier-bar {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .vct-slots-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .vct-picker-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          max-height: 290px;
        }
        .vct-exec-btn {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createContractsModule() {
    let V = null;
    let rootEl = null;

    const TRADEABLE_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

    let activeRarity = 'common';
    let selectedUids = [];
    let searchQuery = '';
    let sortBy = 'value_asc';

    let isFusing = false;
    let fuseTimer = null;
    let lastResult = null;
    let lastResultAction = null; // null | 'sold' | 'salvaged'

    let unsubs = [];
    let searchDebounce = null;

    function getRequiredCount(rarity) {
      const def = V.Catalog.RARITIES[rarity];
      return def && def.contractInput > 0 ? def.contractInput : 5;
    }

    function getTargetRarity(rarity) {
      const def = V.Catalog.RARITIES[rarity];
      return def && def.next ? def.next : 'uncommon';
    }

    function getTierItems(rarity, opts = {}) {
      return V.Inventory.getItems({
        unlockedOnly: true,
        rarity,
        search: opts.ignoreSearch ? '' : searchQuery,
        sort: opts.sort || sortBy
      });
    }

    function pickInitialRarity() {
      // Wybierz najniższą rzadkość z min. 5 odblokowanymi przedmiotami, albo pierwszą z jakimkolwiek przedmiotem
      for (let i = 0; i < TRADEABLE_RARITIES.length; i++) {
        const r = TRADEABLE_RARITIES[i];
        if (getTierItems(r, { ignoreSearch: true }).length >= getRequiredCount(r)) {
          return r;
        }
      }
      for (let i = 0; i < TRADEABLE_RARITIES.length; i++) {
        const r = TRADEABLE_RARITIES[i];
        if (getTierItems(r, { ignoreSearch: true }).length > 0) {
          return r;
        }
      }
      return 'common';
    }

    function pruneSelection() {
      const s = V.State.getState();
      selectedUids = selectedUids.filter((uid) => {
        const it = V.Inventory.getItemByUid(uid);
        if (!it || it.rarity !== activeRarity) return false;
        return !V.Inventory.isItemProtected(it, s);
      });
    }

    function getSelectedEnriched() {
      pruneSelection();
      return selectedUids.map((uid) => V.Inventory.getEnrichedItem(uid)).filter(Boolean);
    }

    function computeFinishInheritance(items, reqCount) {
      const counts = { standard: 0, foil: 0, holo: 0, gold: 0 };
      items.forEach((it) => {
        const f = counts[it.finish] !== undefined ? it.finish : 'standard';
        counts[f] += 1;
      });
      const raw = V.Catalog.FINISHES.map((f) => {
        const inputShare = items.length ? (counts[f.id] || 0) / reqCount : 0;
        const baseShare = (f.weight || 0) / 100;
        return {
          id: f.id,
          color: f.badgeColor || '#94a3b8',
          weight: Math.max(0.001, inputShare * 70 + baseShare * 30)
        };
      });
      const total = raw.reduce((s, r) => s + r.weight, 0);
      return raw.map((r) => ({
        id: r.id,
        color: r.color,
        pct: Math.round((r.weight / total) * 1000) / 10
      }));
    }

    function clearFuseTimer() {
      if (fuseTimer !== null) {
        clearTimeout(fuseTimer);
        fuseTimer = null;
      }
    }

    // --- RENDEROWANIE CAŁEGO WIDOKU ---
    function renderLayout() {
      if (!rootEl) return;
      pruneSelection();
      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('ctr.chooseTier'))}</span>
            <label class="v-toggle-row" style="padding:5px 10px;gap:8px;">
              <span style="font-size:0.76rem;font-weight:600;color:var(--v-text-secondary);">${V.escapeHtml(V.t('action.openFast'))}</span>
              <span class="v-switch">
                <input type="checkbox" id="vctFastChk" ${fastOpen ? 'checked' : ''} />
                <span class="v-slider"></span>
              </span>
            </label>
          </div>
          <div class="vct-tier-bar" id="vctTierBar"></div>
        </div>

        <div class="v-stage" id="vctStage" style="padding:18px 16px;">
          <div class="v-box-head" style="width:100%;">
            <span class="v-box-label" id="vctSlotsLabel"></span>
            <div class="v-btn-row">
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vctAutoBtn">${V.escapeHtml(V.t('ctr.autoFill'))}</button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vctClearBtn">${V.escapeHtml(V.t('ctr.clear'))}</button>
            </div>
          </div>

          <div class="vct-slots-grid" id="vctSlotsGrid"></div>
          <div id="vctFuseBarHost" style="width:100%;display:flex;justify-content:center;"></div>
          <div id="vctPreviewArea" style="width:100%;display:flex;flex-direction:column;gap:10px;"></div>
          <div id="vctActionWrap" style="width:100%;display:flex;justify-content:center;"></div>
          <div id="vctResultArea" style="width:100%;"></div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label" id="vctPickerTitle"></span>
            <span style="font-size:0.75rem;color:var(--v-text-muted);font-variant-numeric:tabular-nums;" id="vctPickerCount">0</span>
          </div>
          <div class="v-toolbar">
            <input type="search" id="vctSearch" class="v-input" style="flex:1;min-width:160px;" value="${V.escapeHtml(searchQuery)}" placeholder="${V.escapeHtml(V.t('profile.searchPh'))}" />
            <select id="vctSort" class="v-select" style="width:auto;min-width:165px;">
              <option value="value_asc" ${sortBy === 'value_asc' ? 'selected' : ''}>${V.escapeHtml(V.t('ctr.sortValueAsc'))}</option>
              <option value="value_desc" ${sortBy === 'value_desc' ? 'selected' : ''}>${V.escapeHtml(V.t('ctr.sortValueDesc'))}</option>
              <option value="float" ${sortBy === 'float' ? 'selected' : ''}>${V.escapeHtml(V.t('ctr.sortFloat'))}</option>
              <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>${V.escapeHtml(V.t('ctr.sortNewest'))}</option>
            </select>
          </div>
          <div class="vct-picker-grid" id="vctPickerGrid"></div>
        </div>
      `;

      renderTierBar();
      renderContractStage();
      renderPicker();
      renderResultBox();
      bindEvents();
    }

    function renderTierBar() {
      const bar = rootEl && rootEl.querySelector('#vctTierBar');
      if (!bar) return;

      bar.innerHTML = TRADEABLE_RARITIES.map((r) => {
        const fromDef = V.Catalog.RARITIES[r];
        const toId = getTargetRarity(r);
        const toDef = V.Catalog.RARITIES[toId];
        const count = getTierItems(r, { ignoreSearch: true }).length;
        const req = getRequiredCount(r);
        const ready = count >= req;
        const isActive = r === activeRarity;

        return `
          <button type="button" class="vct-tier-btn ${isActive ? 'active' : ''}"
            data-vct-tier="${r}"
            style="--t-from:${fromDef.color};--t-to:${toDef.color};">
            <div class="vct-tier-top">
              <span style="color:${fromDef.color};">${V.escapeHtml(V.t(`rarity.${r}`))}</span>
              <span class="v-tag" style="${ready ? 'color:var(--v-ok);border-color:rgba(52,211,153,0.45);background:rgba(52,211,153,0.1);' : ''}">${count}</span>
            </div>
            <div class="vct-tier-flow">
              <span style="color:var(--v-text-muted);">→</span>
              <span style="color:${toDef.color};">${V.escapeHtml(V.t(`rarity.${toId}`))}</span>
            </div>
          </button>
        `;
      }).join('');
    }

    function renderContractStage() {
      const req = getRequiredCount(activeRarity);
      const selected = getSelectedEnriched();
      const targetRarity = getTargetRarity(activeRarity);
      const fromDef = V.Catalog.RARITIES[activeRarity];
      const toDef = V.Catalog.RARITIES[targetRarity];

      const labelEl = rootEl && rootEl.querySelector('#vctSlotsLabel');
      if (labelEl) {
        labelEl.textContent = V.t('ctr.slotsTitle', { count: selected.length, req });
      }

      const autoBtn = rootEl && rootEl.querySelector('#vctAutoBtn');
      const clearBtn = rootEl && rootEl.querySelector('#vctClearBtn');
      if (autoBtn) autoBtn.disabled = isFusing || getTierItems(activeRarity, { ignoreSearch: true }).length < req;
      if (clearBtn) clearBtn.disabled = isFusing || selected.length === 0;

      // 5 slotów
      const slotsGrid = rootEl && rootEl.querySelector('#vctSlotsGrid');
      if (slotsGrid) {
        slotsGrid.classList.toggle('is-fusing', isFusing);
        const html = [];
        for (let i = 0; i < req; i++) {
          const item = selected[i];
          if (!item) {
            html.push(`
              <div class="vct-slot" style="--r-col:${fromDef.color};">
                <span style="font-size:1.2rem;opacity:0.4;">+</span>
                <span style="font-size:0.73rem;">${V.escapeHtml(V.t('ctr.emptySlot', { num: i + 1 }))}</span>
              </div>
            `);
          } else {
            html.push(`
              <button type="button" class="vct-slot is-filled" data-vct-remove="${V.escapeHtml(item.uid)}" style="--r-col:${fromDef.color};" ${isFusing ? 'disabled' : ''}>
                <span class="vct-slot-rm" aria-hidden="true">✕</span>
                <span class="vct-slot-icon" aria-hidden="true">${V.escapeHtml(item.icon)}</span>
                <span class="vct-slot-name">${V.escapeHtml(item.name)}</span>
                <span class="vct-slot-meta">${item.finish !== 'standard' ? `${V.escapeHtml(V.t(`finish.${item.finish}`))} • ` : ''}${V.formatNumber(item.valueMc)} MC</span>
              </button>
            `);
          }
        }
        slotsGrid.innerHTML = html.join('');
      }

      // Pasek ładowania podczas fuzji
      const fuseHost = rootEl && rootEl.querySelector('#vctFuseBarHost');
      if (fuseHost) {
        fuseHost.innerHTML = isFusing
          ? `<div class="vct-fuse-bar">
               <span style="font-size:0.82rem;font-weight:700;color:${toDef.color};">${V.escapeHtml(V.t('ctr.fusing'))}</span>
               <div class="vct-fuse-track"><div class="vct-fuse-fill"></div></div>
             </div>`
          : '';
      }

      // Podgląd statystyk i możliwych nagród
      const prevArea = rootEl && rootEl.querySelector('#vctPreviewArea');
      const preview = selected.length === req ? V.Inventory.previewContract(selected.map((it) => it.uid)) : null;

      if (prevArea) {
        if (selected.length === 0) {
          prevArea.innerHTML = `
            <div class="vct-meta-strip" style="justify-content:center;color:var(--v-text-muted);">
              ${V.escapeHtml(V.t('ctr.fillHint', { left: req }))}
            </div>
          `;
        } else {
          const totalMc = selected.reduce((sum, it) => sum + (it.valueMc || 0), 0);
          const avgFloat = selected.reduce((sum, it) => sum + (Number(it.float) || 0.5), 0) / selected.length;
          const finishOdds = computeFinishInheritance(selected, req);
          const finStrip = finishOdds.map((f) => (
            `<span style="color:${f.color};font-weight:700;">${V.escapeHtml(V.t(`finish.${f.id}`))} ${f.pct}%</span>`
          )).join(' • ');

          let outcomesHtml = '';
          if (preview && preview.valid) {
            outcomesHtml = `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span class="v-box-label">${V.escapeHtml(V.t('ctr.possibleOutcomes'))}</span>
                <span style="font-size:0.74rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('ctr.finishOdds'))}: ${finStrip}</span>
              </div>
              <div class="vct-outcomes-grid">
                ${preview.outcomes.map((o) => `
                  <div class="vct-outcome-card" style="--r-col:${toDef.color};">
                    <div class="vct-outcome-top">
                      <span>${V.escapeHtml(o.def.icon || '◈')} ${V.escapeHtml(V.t(`rarity.${targetRarity}`))}</span>
                      <span style="font-variant-numeric:tabular-nums;">${o.chancePct.toFixed(1)}%</span>
                    </div>
                    <div style="font-size:0.81rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${V.escapeHtml(V.pick(o.def.name))}</div>
                    <div style="font-size:0.73rem;color:var(--v-text-muted);">${V.UI.formatCurrencyInline(o.def.sellCurrency || 'MC', o.def.baseValue)}</div>
                  </div>
                `).join('')}
              </div>
            `;
          } else if (preview && !preview.valid) {
            outcomesHtml = `
              <div class="vct-meta-strip" style="justify-content:center;color:var(--v-danger);">
                ${V.escapeHtml(V.errorMessage(preview.errorCode, preview))}
              </div>
            `;
          } else {
            outcomesHtml = `
              <div class="vct-meta-strip" style="justify-content:center;color:var(--v-text-muted);">
                ${V.escapeHtml(V.t('ctr.fillHint', { left: req - selected.length }))}
              </div>
            `;
          }

          prevArea.innerHTML = `
            <div class="vct-meta-strip">
              <span>${V.escapeHtml(V.t('ctr.inputSum'))}: <strong style="color:var(--c-mc);">${V.formatNumber(totalMc)} MC</strong></span>
              <span>${V.escapeHtml(V.t('ctr.avgFloat'))}: <strong style="font-family:ui-monospace,monospace;">${avgFloat.toFixed(4)}</strong></span>
              <span style="font-weight:700;color:${toDef.color};">${V.escapeHtml(V.t(`rarity.${activeRarity}`))} → ${V.escapeHtml(V.t(`rarity.${targetRarity}`))}</span>
            </div>
            ${outcomesHtml}
          `;
        }
      }

      // Przycisk wykonania kontraktu (zawsze Hold-to-Confirm dla bezpieczeństwa)
      const actWrap = rootEl && rootEl.querySelector('#vctActionWrap');
      if (actWrap) {
        const canExec = Boolean(!isFusing && preview && preview.valid && !V.State.isTabLocked());
        const holdMs = (activeRarity === 'epic' || activeRarity === 'legendary') ? 1350 : 1000;
        const btnText = isFusing
          ? V.t('ctr.fusing')
          : V.t('ctr.holdBtn', {
              from: V.t(`rarity.${activeRarity}`),
              to: V.t(`rarity.${targetRarity}`)
            });

        actWrap.innerHTML = `
          <button type="button"
            class="v-btn v-btn-accent v-hold-btn vct-exec-btn"
            id="vctExecBtn"
            data-hold-ms="${holdMs}"
            ${canExec ? '' : 'disabled'}>
            <span>${V.escapeHtml(btnText)}</span>
          </button>
        `;
      }
    }

    function renderPicker() {
      const grid = rootEl && rootEl.querySelector('#vctPickerGrid');
      const titleEl = rootEl && rootEl.querySelector('#vctPickerTitle');
      const countEl = rootEl && rootEl.querySelector('#vctPickerCount');
      if (!grid) return;

      const rarityName = V.t(`rarity.${activeRarity}`);
      if (titleEl) titleEl.textContent = V.t('ctr.yourItems', { rarity: rarityName });

      const items = getTierItems(activeRarity);
      if (countEl) countEl.textContent = String(items.length);

      if (!items.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('ctr.noItemsTier', { rarity: rarityName }))}</div>`;
        return;
      }

      const rCol = V.Catalog.RARITIES[activeRarity].color;
      grid.innerHTML = items.slice(0, 120).map((it) => {
        const idx = selectedUids.indexOf(it.uid);
        const picked = idx !== -1;
        return `
          <button type="button" class="vct-pick-card ${picked ? 'is-picked' : ''}" data-vct-pick="${V.escapeHtml(it.uid)}" style="--r-col:${rCol};" ${isFusing ? 'disabled' : ''}>
            ${picked ? `<span class="vct-pick-num">${idx + 1}</span>` : ''}
            <span class="vct-pick-icon" aria-hidden="true">${V.escapeHtml(it.icon)}</span>
            <span class="vct-pick-name">${V.escapeHtml(it.name)}</span>
            <span class="vct-pick-meta">${V.escapeHtml(V.t(`finish.${it.finish}`))} • F:${it.float.toFixed(3)}</span>
            <span class="vct-pick-val">${V.UI.formatCurrencyInline(it.sellCurrency, it.value)}</span>
          </button>
        `;
      }).join('');
    }

    function renderResultBox() {
      const area = rootEl && rootEl.querySelector('#vctResultArea');
      if (!area) return;

      if (!lastResult || !lastResult.reward) {
        area.innerHTML = '';
        return;
      }

      const orig = lastResult.reward;
      const liveItem = lastResultAction ? null : V.Inventory.getEnrichedItem(orig.uid);
      const displayItem = liveItem || orig;
      const canChainNext = Boolean(liveItem && !liveItem.locked && TRADEABLE_RARITIES.includes(liveItem.rarity));

      let overlay = '';
      if (lastResultAction === 'sold') {
        overlay = `<div class="vct-drop-status">${V.escapeHtml(V.t('ctr.soldTag'))}</div>`;
      } else if (lastResultAction === 'salvaged') {
        overlay = `<div class="vct-drop-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('ctr.salvagedTag'))}</div>`;
      } else if (!liveItem) {
        overlay = `<div class="vct-drop-status">${V.escapeHtml(V.t('ctr.soldTag'))}</div>`;
      }

      area.innerHTML = `
        <div class="vct-result-box">
          <div class="v-box-head">
            <strong style="color:var(--v-ok);font-size:0.98rem;">${V.escapeHtml(V.t('ctr.resultTitle'))}</strong>
            <span class="v-tag" style="color:${orig.rarityDef.color};border-color:${orig.rarityDef.color};">${V.escapeHtml(V.t(`rarity.${orig.rarity}`))}</span>
          </div>

          <div class="vct-reward-wrap">
            ${lastResult.newlyDiscovered ? `<span class="vct-new-badge">${V.escapeHtml(V.t('ctr.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(displayItem, {
              showActions: Boolean(liveItem),
              showLock: Boolean(liveItem),
              clickableDetail: Boolean(liveItem)
            })}
            ${overlay}
          </div>

          ${canChainNext ? `
            <div class="v-btn-row" style="justify-content:center;">
              <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vctJumpNextTier" data-next-rarity="${V.escapeHtml(liveItem.rarity)}" data-next-uid="${V.escapeHtml(liveItem.uid)}">
                ⬢ ${V.escapeHtml(V.t('ctr.useNextTier', { rarity: V.t(`rarity.${liveItem.rarity}`) }))}
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }

    // --- AKCJE KONTRAKTU ---
    function toggleItemInContract(uid) {
      if (isFusing) return;
      const idx = selectedUids.indexOf(uid);
      if (idx !== -1) {
        selectedUids.splice(idx, 1);
        V.Audio.playClick();
      } else {
        const req = getRequiredCount(activeRarity);
        if (selectedUids.length >= req) {
          V.toast(V.t('ctr.slotsFull'), 'warn');
          V.Audio.playError();
          return;
        }
        selectedUids.push(uid);
        V.Audio.playClick();
      }
      renderContractStage();
      renderPicker();
    }

    function autoFillCheapest() {
      if (isFusing) return;
      const req = getRequiredCount(activeRarity);
      const pool = getTierItems(activeRarity, { ignoreSearch: true, sort: 'value_asc' });
      if (pool.length < req) {
        V.toast(V.t('ctr.notEnoughAuto'), 'warn');
        return;
      }

      // Preferuj warianty Standard na początku, żeby nie przepalić Holo/Gold jeśli są zwykłe tańsze kopie
      const finishRank = { standard: 0, foil: 1, holo: 2, gold: 3 };
      const sorted = pool.slice().sort((a, b) => {
        const valDiff = (a.valueMc || 0) - (b.valueMc || 0);
        if (valDiff !== 0) return valDiff;
        return (finishRank[a.finish] || 0) - (finishRank[b.finish] || 0);
      });

      selectedUids = sorted.slice(0, req).map((it) => it.uid);
      V.Audio.playClick();
      renderContractStage();
      renderPicker();
    }

    function executeContractFlow() {
      if (isFusing || V.isBusy()) return;
      pruneSelection();
      const req = getRequiredCount(activeRarity);
      if (selectedUids.length !== req) return;

      // Atomowe wykonanie (Commit-Before-Animate) — 5 przedmiotów usunięte, 1 nagroda dodana przed animacją
      const res = V.Inventory.executeContract(selectedUids.slice());
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      lastResult = null;
      lastResultAction = null;

      const s = V.State.getState();
      const animLevel = V.Fx.getAnimLevel();
      const instant = animLevel === 'off' || Boolean(s && s.settings && s.settings.fastOpen);

      if (instant) {
        selectedUids = [];
        finalizeContractReveal(res);
        return;
      }

      if (!V.acquireLock('contracts', 5000)) {
        selectedUids = [];
        finalizeContractReveal(res);
        return;
      }

      isFusing = true;
      renderContractStage();
      renderPicker();
      renderResultBox();

      V.Audio.playForgeCharge();
      const stageEl = rootEl && rootEl.querySelector('#vctStage');
      const targetCol = res.reward && res.reward.rarityDef ? res.reward.rarityDef.color : '#38bdf8';
      V.Fx.burst({
        origin: stageEl,
        count: animLevel === 'full' ? 28 : 0,
        colors: [targetCol, '#ffffff'],
        shape: 'spark',
        speedMin: 1.4,
        speedMax: 4.5
      });

      const dur = animLevel === 'medium' ? 620 : 980;
      clearFuseTimer();
      fuseTimer = setTimeout(() => {
        fuseTimer = null;
        isFusing = false;
        selectedUids = [];
        V.releaseLock('contracts');
        finalizeContractReveal(res);
      }, dur);
    }

    function finalizeContractReveal(res) {
      lastResult = res;
      const stageEl = rootEl && rootEl.querySelector('#vctStage');
      if (res.reward) {
        V.Audio.playRarityDrop(res.reward.rarity, res.reward.finish);
        V.Fx.celebrateRarity(res.reward.rarity, res.reward.finish, stageEl);
      }
      renderTierBar();
      renderContractStage();
      renderPicker();
      renderResultBox();
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;

      const tierBar = rootEl.querySelector('#vctTierBar');
      if (tierBar) {
        tierBar.addEventListener('click', (e) => {
          if (isFusing) return;
          const btn = e.target.closest('[data-vct-tier]');
          if (!btn) return;
          const next = btn.dataset.vctTier;
          if (next === activeRarity) return;
          activeRarity = next;
          selectedUids = [];
          V.Audio.playTab();
          renderTierBar();
          renderContractStage();
          renderPicker();
        });
      }

      const fastChk = rootEl.querySelector('#vctFastChk');
      if (fastChk) {
        fastChk.addEventListener('change', () => {
          V.State.updateSettings({ fastOpen: fastChk.checked });
          V.Audio.playToggle(fastChk.checked);
        });
      }

      const autoBtn = rootEl.querySelector('#vctAutoBtn');
      if (autoBtn) autoBtn.addEventListener('click', autoFillCheapest);

      const clearBtn = rootEl.querySelector('#vctClearBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          if (isFusing || !selectedUids.length) return;
          selectedUids = [];
          V.Audio.playClick();
          renderContractStage();
          renderPicker();
        });
      }

      const slotsGrid = rootEl.querySelector('#vctSlotsGrid');
      if (slotsGrid) {
        slotsGrid.addEventListener('click', (e) => {
          if (isFusing) return;
          const btn = e.target.closest('[data-vct-remove]');
          if (!btn) return;
          toggleItemInContract(btn.dataset.vctRemove);
        });
      }

      const actWrap = rootEl.querySelector('#vctActionWrap');
      if (actWrap) {
        actWrap.addEventListener('vault:holdconfirm', (e) => {
          const btn = e.target.closest('#vctExecBtn');
          if (btn && !btn.disabled) {
            executeContractFlow();
          }
        });
      }

      const pickerGrid = rootEl.querySelector('#vctPickerGrid');
      if (pickerGrid) {
        pickerGrid.addEventListener('click', (e) => {
          if (isFusing) return;
          const btn = e.target.closest('[data-vct-pick]');
          if (!btn) return;
          toggleItemInContract(btn.dataset.vctPick);
        });
      }

      const searchEl = rootEl.querySelector('#vctSearch');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          searchQuery = e.target.value;
          clearTimeout(searchDebounce);
          searchDebounce = setTimeout(renderPicker, 130);
        });
      }

      const sortEl = rootEl.querySelector('#vctSort');
      if (sortEl) {
        sortEl.addEventListener('change', (e) => {
          sortBy = e.target.value;
          V.Audio.playClick();
          renderPicker();
        });
      }

      // Akcje na karcie wyniku
      const resArea = rootEl.querySelector('#vctResultArea');
      if (resArea) {
        resArea.addEventListener('click', (e) => {
          const jumpBtn = e.target.closest('#vctJumpNextTier');
          if (jumpBtn && !isFusing) {
            const nextRarity = jumpBtn.dataset.nextRarity;
            const nextUid = jumpBtn.dataset.nextUid;
            if (TRADEABLE_RARITIES.includes(nextRarity)) {
              activeRarity = nextRarity;
              selectedUids = nextUid && V.Inventory.getItemByUid(nextUid) ? [nextUid] : [];
              lastResult = null;
              lastResultAction = null;
              V.Audio.playTab();
              renderTierBar();
              renderContractStage();
              renderPicker();
              renderResultBox();
            }
            return;
          }

          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const r = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (r.ok) {
              V.Audio.playLock(r.locked);
              renderResultBox();
              renderTierBar();
              renderPicker();
            }
            return;
          }

          const sellBtn = e.target.closest('[data-item-sell]');
          if (sellBtn) {
            e.stopPropagation();
            if (sellBtn.disabled) return;
            const r = V.Inventory.sellItem(sellBtn.dataset.itemSell);
            if (r.ok) {
              lastResultAction = 'sold';
              V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(r.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResultBox();
              renderTierBar();
              renderPicker();
            } else {
              V.toast(V.errorMessage(r.errorCode, r), 'error');
            }
            return;
          }

          const salvBtn = e.target.closest('[data-item-salvage]');
          if (salvBtn) {
            e.stopPropagation();
            if (salvBtn.disabled) return;
            const r = V.Inventory.salvageItem(salvBtn.dataset.itemSalvage);
            if (r.ok) {
              lastResultAction = 'salvaged';
              V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(r.shards) }), 'ok');
              renderResultBox();
              renderTierBar();
              renderPicker();
            } else {
              V.toast(V.errorMessage(r.errorCode, r), 'error');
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

    // --- CYKL ŻYCIA MODUŁU ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      activeRarity = pickInitialRarity();
      selectedUids = [];
      lastResult = null;
      lastResultAction = null;

      renderLayout();

      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastResult && lastResult.reward && Array.isArray(soldItems)) {
          if (soldItems.some((it) => it.uid === lastResult.reward.uid)) {
            lastResultAction = 'sold';
          }
        }
        if (!isFusing) {
          pruneSelection();
          renderTierBar();
          renderContractStage();
          renderPicker();
          renderResultBox();
        }
      }));

      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastResult && lastResult.reward && Array.isArray(salvagedItems)) {
          if (salvagedItems.some((it) => it.uid === lastResult.reward.uid)) {
            lastResultAction = 'salvaged';
          }
        }
        if (!isFusing) {
          pruneSelection();
          renderTierBar();
          renderContractStage();
          renderPicker();
          renderResultBox();
        }
      }));

      unsubs.push(V.on('inventory:locked', () => {
        if (!isFusing) {
          pruneSelection();
          renderTierBar();
          renderContractStage();
          renderPicker();
          renderResultBox();
        }
      }));

      unsubs.push(V.on('state:change', ({ reason }) => {
        if (reason === 'settings' && rootEl) {
          const chk = rootEl.querySelector('#vctFastChk');
          const s = V.State.getState();
          if (chk && s && s.settings) chk.checked = Boolean(s.settings.fastOpen);
        }
      }));
    }

    function unmount() {
      clearFuseTimer();
      clearTimeout(searchDebounce);
      if (isFusing) {
        isFusing = false;
        V.releaseLock('contracts');
      }
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || isFusing) return;
      renderLayout();
    }

    function onThemeChange() {
      if (!rootEl || isFusing) return;
      renderTierBar();
    }

    return {
      id: 'contracts',
      category: 'games',
      order: 20,
      icon: '⬢',
      titleKey: 'games.contracts',
      descKey: 'ui.moduleDesc.contracts',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(CONTRACTS_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, CONTRACTS_DICT[lang]);
    });
    vault.registerGame(createContractsModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
