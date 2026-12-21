/* ==========================================================================
   MECEPY VAULT — Etap 4 (1/2): Moduł Upgradera (Item / Currency Upgrader)
   Rejestracja: window.MecepyVault.registerGame({ id: 'upgrader', category: 'games' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const UPGRADER_DICT = {
    pl: {
      'upg.inputTitle': 'Twój wkład',
      'upg.targetTitle': 'Cel ulepszenia',
      'upg.modeItem': 'Ekwipunek',
      'upg.modeCurrency': 'Waluta',
      'upg.selectInputHint': 'Wybierz przedmiot poniżej lub przełącz na walutę',
      'upg.selectTargetHint': 'Wybierz docelowy przedmiot z katalogu poniżej',
      'upg.amountLabel': 'Kwota stawki',
      'upg.valueMc': 'Wartość',
      'upg.chance': 'Szansa',
      'upg.multiplier': 'Mnożnik',
      'upg.targetFinish': 'Wykończenie celu',
      'upg.stabilizer': 'Stabilizator (+{bonus}% za {cost} SH)',
      'upg.failReturn': 'Przy porażce odzyskasz +{sh} SH',
      'upg.btnSpin': 'Ulepsz ({pct}%)',
      'upg.btnSpinHold': 'Przytrzymaj, aby ulepszyć ({pct}%)',
      'upg.spinning': 'Ulepszanie...',
      'upg.skip': 'Pomiń',
      'upg.winTitle': 'Ulepszenie udane!',
      'upg.loseTitle': 'Ulepszenie nieudane',
      'upg.rollMeta': 'Wylosowano {roll}% (wymagane < {chance}%)',
      'upg.recoveredSh': 'Odzyskano +{sh} Odłamków',
      'upg.upgradeAgain': 'Ulepsz dalej',
      'upg.yourItems': 'Twoje przedmioty (odblokowane)',
      'upg.catalogTargets': 'Dostępne cele',
      'upg.noUnlockedInv': 'Brak odblokowanych przedmiotów. Przełącz wkład na Walutę lub otwórz skrzynkę.',
      'upg.noMatchingTargets': 'Brak celów w tym zakresie szansy (1%–80%). Zmień wkład lub wykończenie.',
      'upg.filterAll': 'Wszystkie',
      'upg.newTag': 'NOWE',
      'upg.soldTag': 'Sprzedano',
      'upg.salvagedTag': 'Rozłożono',
      'upg.spaceHint': 'Spacja: ulepsz / pomiń'
    },
    en: {
      'upg.inputTitle': 'Your Stake',
      'upg.targetTitle': 'Target Item',
      'upg.modeItem': 'Inventory',
      'upg.modeCurrency': 'Currency',
      'upg.selectInputHint': 'Pick an item below or switch to currency',
      'upg.selectTargetHint': 'Pick a target item from the catalog below',
      'upg.amountLabel': 'Stake amount',
      'upg.valueMc': 'Value',
      'upg.chance': 'Chance',
      'upg.multiplier': 'Multiplier',
      'upg.targetFinish': 'Target finish',
      'upg.stabilizer': 'Stabilizer (+{bonus}% for {cost} SH)',
      'upg.failReturn': 'On failure you recover +{sh} SH',
      'upg.btnSpin': 'Upgrade ({pct}%)',
      'upg.btnSpinHold': 'Hold to upgrade ({pct}%)',
      'upg.spinning': 'Upgrading...',
      'upg.skip': 'Skip',
      'upg.winTitle': 'Upgrade successful!',
      'upg.loseTitle': 'Upgrade failed',
      'upg.rollMeta': 'Rolled {roll}% (needed < {chance}%)',
      'upg.recoveredSh': 'Recovered +{sh} Shards',
      'upg.upgradeAgain': 'Upgrade again',
      'upg.yourItems': 'Your items (unlocked)',
      'upg.catalogTargets': 'Available targets',
      'upg.noUnlockedInv': 'No unlocked items. Switch input to Currency or open a case.',
      'upg.noMatchingTargets': 'No targets within valid odds (1%–80%). Adjust your stake or finish.',
      'upg.filterAll': 'All',
      'upg.newTag': 'NEW',
      'upg.soldTag': 'Sold',
      'upg.salvagedTag': 'Salvaged',
      'upg.spaceHint': 'Space: upgrade / skip'
    },
    es: {
      'upg.inputTitle': 'Tu apuesta',
      'upg.targetTitle': 'Objetivo',
      'upg.modeItem': 'Inventario',
      'upg.modeCurrency': 'Moneda',
      'upg.selectInputHint': 'Elige un objeto abajo o cambia a moneda',
      'upg.selectTargetHint': 'Elige un objetivo del catálogo abajo',
      'upg.amountLabel': 'Cantidad',
      'upg.valueMc': 'Valor',
      'upg.chance': 'Probabilidad',
      'upg.multiplier': 'Multiplicador',
      'upg.targetFinish': 'Acabado objetivo',
      'upg.stabilizer': 'Estabilizador (+{bonus}% por {cost} SH)',
      'upg.failReturn': 'Si falla recuperas +{sh} SH',
      'upg.btnSpin': 'Mejorar ({pct}%)',
      'upg.btnSpinHold': 'Mantén para mejorar ({pct}%)',
      'upg.spinning': 'Mejorando...',
      'upg.skip': 'Saltar',
      'upg.winTitle': '¡Mejora conseguida!',
      'upg.loseTitle': 'Mejora fallida',
      'upg.rollMeta': 'Resultado {roll}% (necesario < {chance}%)',
      'upg.recoveredSh': 'Recuperados +{sh} Fragmentos',
      'upg.upgradeAgain': 'Seguir mejorando',
      'upg.yourItems': 'Tus objetos (desbloqueados)',
      'upg.catalogTargets': 'Objetivos disponibles',
      'upg.noUnlockedInv': 'Sin objetos desbloqueados. Cambia a Moneda o abre una caja.',
      'upg.noMatchingTargets': 'Sin objetivos en rango válido (1%–80%). Cambia la apuesta o el acabado.',
      'upg.filterAll': 'Todos',
      'upg.newTag': 'NUEVO',
      'upg.soldTag': 'Vendido',
      'upg.salvagedTag': 'Desmontado',
      'upg.spaceHint': 'Espacio: mejorar / saltar'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModUpgraderStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModUpgraderStyles';
    style.textContent = `
      .vu-arena {
        width: 100%;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 276px minmax(0, 1fr);
        gap: 16px;
        align-items: stretch;
      }
      .vu-slot-card {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 15px;
        border-radius: var(--v-radius-md);
        background: rgba(10, 13, 20, 0.92);
        border: 1px solid var(--v-border);
        min-width: 0;
      }
      .vu-preview-box {
        --r-col: var(--v-border-strong);
        flex: 1;
        min-height: 146px;
        border-radius: 11px;
        padding: 14px 12px;
        background: radial-gradient(circle at 50% 25%, rgba(255,255,255,0.06), rgba(6,8,13,0.94));
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--r-col);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 7px;
        text-align: center;
      }
      .vu-preview-icon {
        font-size: 2.3rem;
        line-height: 1;
        color: var(--r-col);
        text-shadow: 0 0 18px var(--r-col);
      }
      .vu-preview-name {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--v-text);
        line-height: 1.25;
      }
      .vu-preview-meta {
        font-size: 0.74rem;
        color: var(--v-text-secondary);
        font-variant-numeric: tabular-nums;
      }

      /* Środkowe koło SVG */
      .vu-wheel-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 8px 4px;
      }
      .vu-wheel-wrap {
        position: relative;
        width: 244px;
        height: 244px;
        display: grid;
        place-items: center;
        user-select: none;
      }
      .vu-wheel-svg {
        width: 100%;
        height: 100%;
        overflow: visible;
        filter: drop-shadow(0 12px 28px rgba(0, 0, 0, 0.65));
      }
      .vu-wheel-center {
        position: absolute;
        inset: 38px;
        border-radius: 50%;
        background: radial-gradient(circle at 50% 30%, rgba(26, 32, 46, 0.96), rgba(8, 10, 16, 0.99));
        border: 1px solid var(--v-border-strong);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        text-align: center;
        padding: 10px;
        pointer-events: none;
      }
      .vu-chance-num {
        font-size: 1.72rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--v-text);
        font-variant-numeric: tabular-nums;
        line-height: 1.05;
      }
      .vu-chance-sub {
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--v-accent);
        font-variant-numeric: tabular-nums;
      }
      .vu-roll-readout {
        font-size: 0.69rem;
        color: var(--v-text-muted);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        min-height: 1.1em;
      }
      .vu-wheel-wrap.is-win .vu-wheel-center {
        border-color: rgba(52, 211, 153, 0.65);
        box-shadow: 0 0 28px -8px rgba(52, 211, 153, 0.65);
      }
      .vu-wheel-wrap.is-lose .vu-wheel-center {
        border-color: rgba(248, 113, 113, 0.65);
        box-shadow: 0 0 28px -8px rgba(248, 113, 113, 0.65);
      }

      /* Panel akcji i wyniku */
      .vu-controls-bar {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-top: 8px;
        border-top: 1px solid var(--v-border);
      }
      .vu-result-box {
        width: 100%;
        padding: 14px 16px;
        border-radius: var(--v-radius-md);
        display: flex;
        flex-direction: column;
        gap: 12px;
        animation: vFadeUp 0.26s var(--v-ease) both;
      }
      .vu-result-box.is-win {
        background: rgba(52, 211, 153, 0.08);
        border: 1px solid rgba(52, 211, 153, 0.42);
      }
      .vu-result-box.is-lose {
        background: rgba(248, 113, 113, 0.08);
        border: 1px solid rgba(248, 113, 113, 0.36);
      }
      .vu-win-card-wrap {
        position: relative;
        width: min(230px, 100%);
        margin: 0 auto;
      }
      .vu-new-badge {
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
      .vu-drop-status {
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

      /* Dolne listy wyboru: Ekwipunek | Cele */
      .vu-pickers {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        align-items: start;
      }
      .vu-mini-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
        gap: 8px;
        max-height: 360px;
        overflow-y: auto;
        padding-right: 2px;
      }
      .vu-mini-card {
        --r-col: var(--r-common);
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 9px;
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
      .vu-mini-card:hover {
        border-color: var(--r-col);
        background: rgba(255, 255, 255, 0.055);
      }
      .vu-mini-card.active {
        border-color: var(--r-col);
        box-shadow: 0 0 0 1px var(--r-col), inset 0 0 16px rgba(255, 255, 255, 0.06);
        background: rgba(255, 255, 255, 0.08);
      }
      .vu-mini-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        font-size: 0.68rem;
        font-weight: 700;
        color: var(--r-col);
      }
      .vu-mini-icon {
        font-size: 1.35rem;
        line-height: 1;
        color: var(--r-col);
        text-shadow: 0 0 12px var(--r-col);
      }
      .vu-mini-name {
        font-size: 0.77rem;
        font-weight: 600;
        line-height: 1.2;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: 2.3em;
      }
      .vu-mini-val {
        font-size: 0.75rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        margin-top: auto;
      }

      @media (max-width: 980px) {
        .vu-arena {
          grid-template-columns: minmax(0, 1fr);
        }
        .vu-wheel-col {
          order: -1;
        }
        .vu-pickers {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @media (max-width: 600px) {
        .vu-wheel-wrap {
          width: 214px;
          height: 214px;
        }
        .vu-wheel-center {
          inset: 33px;
        }
        .vu-chance-num {
          font-size: 1.48rem;
        }
        .vu-mini-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          max-height: 290px;
        }
        .vu-spin-btn {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createUpgraderModule() {
    let V = null;
    let rootEl = null;

    const WHEEL_R = 104;
    const WHEEL_C = 2 * Math.PI * WHEEL_R;
    const STAKE_CURRENCIES = ['MC', 'CR', 'NV', 'ST'];

    // Stan modułu
    let inputMode = 'item'; // 'item' | 'currency'
    let inputUid = null;
    let inputCurrency = 'MC';
    let inputAmount = 150;

    let targetItemId = null;
    let targetFinish = 'standard';
    let useStabilizer = false;

    let invSearch = '';
    let targetSearch = '';
    let targetRarity = 'all';
    let targetMultFilter = 'all'; // 'all' | '1.5' | '2' | '5' | '10'

    let isSpinning = false;
    let rafId = null;
    let activeSpin = null;
    let lastOutcome = null;
    let lastOutcomeAction = null; // null | 'sold' | 'salvaged'
    let currentNeedleDeg = 0;

    let unsubs = [];
    let keydownHandler = null;
    let searchTimer = null;

    function getUnlockedInventory() {
      return V.Inventory.getItems({ unlockedOnly: true, sort: 'value_desc' });
    }

    function ensureSensibleDefaults() {
      const unlocked = getUnlockedInventory();
      if (inputMode === 'item') {
        const stillExists = inputUid && unlocked.some((it) => it.uid === inputUid);
        if (!stillExists) {
          if (unlocked.length > 0) {
            inputUid = unlocked[0].uid;
          } else {
            inputMode = 'currency';
            inputUid = null;
            const mcBal = V.Economy.getBalance('MC');
            inputCurrency = 'MC';
            inputAmount = Math.max(10, Math.min(250, Math.floor(mcBal * 0.25) || 100));
          }
        }
      }

      // Jeśli brak wybranego celu lub obecny cel nie jest już poprawny dla wkładu -> wybierz najbliższy ~2x
      const currentPreview = getCurrentPreview();
      if (!targetItemId || !currentPreview || !currentPreview.valid) {
        const candidates = computeAvailableTargets();
        if (candidates.length > 0) {
          const ideal = candidates.slice().sort((a, b) => Math.abs(a.preview.multiplier - 2) - Math.abs(b.preview.multiplier - 2))[0];
          targetItemId = ideal.def.id;
        } else if (V.Catalog.ITEMS.length > 0) {
          targetItemId = V.Catalog.ITEMS[V.Catalog.ITEMS.length - 1].id;
        }
      }
    }

    function buildUpgradeOptions(overrideTargetId) {
      const opts = {
        targetItemId: overrideTargetId || targetItemId,
        targetFinish,
        useStabilizer
      };
      if (inputMode === 'item') {
        opts.inputUid = inputUid;
      } else {
        opts.inputCurrency = inputCurrency;
        opts.inputAmount = Math.max(1, Math.floor(Number(inputAmount) || 0));
      }
      return opts;
    }

    function getCurrentPreview() {
      if (!targetItemId) return null;
      return V.Inventory.previewUpgrade(buildUpgradeOptions());
    }

    function computeAvailableTargets() {
      const out = [];
      const items = V.Catalog.ITEMS || [];
      for (let i = 0; i < items.length; i++) {
        const def = items[i];
        const prev = V.Inventory.previewUpgrade(buildUpgradeOptions(def.id));
        if (prev && prev.valid) {
          out.push({ def, preview: prev });
        }
      }
      out.sort((a, b) => a.preview.targetMc - b.preview.targetMc);
      return out;
    }

    function shouldRequireHold(preview) {
      if (!preview || !preview.valid) return false;
      if (preview.inputMc >= 1000) return true;
      if (preview.inputMode === 'item' && preview.inputItem) {
        const r = preview.inputItem.rarity;
        if (r === 'epic' || r === 'legendary' || r === 'mythic') return true;
      }
      if (preview.inputMode === 'currency') {
        const bal = V.Economy.getBalance(preview.inputCurrency);
        if (bal > 0 && preview.inputAmount >= bal * 0.4) return true;
      }
      return false;
    }

    function clearAnimation() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function getTargetColor(def) {
      if (!def) return '#38bdf8';
      const r = V.Catalog.RARITIES[def.rarity];
      return r ? r.color : '#38bdf8';
    }

    // --- RENDEROWANIE CAŁEGO WIDOKU ---
    function renderLayout() {
      if (!rootEl) return;
      ensureSensibleDefaults();
      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);

      rootEl.innerHTML = `
        <div class="v-stage" id="vuStage" style="padding:16px;">
          <div class="vu-arena">
            <!-- LEWY SLOT: WKŁAD -->
            <div class="vu-slot-card">
              <div class="v-box-head">
                <span class="v-box-label">${V.escapeHtml(V.t('upg.inputTitle'))}</span>
                <div class="v-seg">
                  <button type="button" class="v-seg-btn ${inputMode === 'item' ? 'active' : ''}" data-vu-mode="item">${V.escapeHtml(V.t('upg.modeItem'))}</button>
                  <button type="button" class="v-seg-btn ${inputMode === 'currency' ? 'active' : ''}" data-vu-mode="currency">${V.escapeHtml(V.t('upg.modeCurrency'))}</button>
                </div>
              </div>
              <div id="vuInputPreviewHost" style="display:flex;flex-direction:column;gap:10px;flex:1;"></div>
            </div>

            <!-- ŚRODEK: KOŁO SZANSY SVG -->
            <div class="vu-wheel-col">
              <div class="vu-wheel-wrap" id="vuWheelWrap">
                <svg class="vu-wheel-svg" viewBox="0 0 260 260" aria-hidden="true">
                  <!-- Podstawa koła -->
                  <circle cx="130" cy="130" r="${WHEEL_R}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="18" />
                  <!-- Subtelna podziałka co 10% -->
                  <circle cx="130" cy="130" r="${WHEEL_R}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="18"
                    stroke-dasharray="2 ${(WHEEL_C / 10 - 2).toFixed(2)}" transform="rotate(-90 130 130)" />
                  <!-- Aktywny łuk szansy wygranej -->
                  <circle id="vuChanceArc" cx="130" cy="130" r="${WHEEL_R}" fill="none" stroke="var(--v-accent)" stroke-width="18"
                    stroke-linecap="butt" stroke-dasharray="0 ${WHEEL_C.toFixed(2)}" transform="rotate(-90 130 130)"
                    style="transition:stroke-dasharray 0.28s var(--v-ease), stroke 0.24s ease;" />
                  <!-- Wskazówka -->
                  <g id="vuNeedle" transform="rotate(${currentNeedleDeg.toFixed(2)} 130 130)">
                    <polygon points="130,6 121,24 139,24" fill="#ffffff" stroke="#07090e" stroke-width="1.5" />
                    <line x1="130" y1="22" x2="130" y2="39" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
                  </g>
                </svg>

                <div class="vu-wheel-center">
                  <div class="vu-chance-num" id="vuChanceNum">0%</div>
                  <div class="vu-chance-sub" id="vuMultText">—</div>
                  <div class="vu-roll-readout" id="vuRollText"></div>
                </div>
              </div>

              <div id="vuFailHint" style="font-size:0.74rem;color:var(--v-text-muted);text-align:center;"></div>
            </div>

            <!-- PRAWY SLOT: CEL -->
            <div class="vu-slot-card">
              <div class="v-box-head">
                <span class="v-box-label">${V.escapeHtml(V.t('upg.targetTitle'))}</span>
                <span style="font-size:0.72rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('upg.targetFinish'))}</span>
              </div>
              <div class="v-seg" style="width:100%;justify-content:space-between;">
                ${['standard', 'foil', 'holo', 'gold'].map((f) => `
                  <button type="button" class="v-seg-btn ${targetFinish === f ? 'active' : ''}" data-vu-finish="${f}" style="flex:1;padding:5px 6px;font-size:0.73rem;">
                    ${V.escapeHtml(V.t(`finish.${f}`))}
                  </button>
                `).join('')}
              </div>
              <div id="vuTargetPreviewHost" style="display:flex;flex-direction:column;gap:10px;flex:1;"></div>
            </div>
          </div>

          <!-- PASEK STEROWANIA -->
          <div class="vu-controls-bar">
            <div class="v-btn-row">
              <label class="v-toggle-row" style="padding:6px 10px;gap:8px;" id="vuStabLabel">
                <span style="font-size:0.76rem;font-weight:600;color:var(--v-text-secondary);" id="vuStabText"></span>
                <span class="v-switch">
                  <input type="checkbox" id="vuStabChk" ${useStabilizer ? 'checked' : ''} />
                  <span class="v-slider"></span>
                </span>
              </label>

              <label class="v-toggle-row" style="padding:6px 10px;gap:8px;">
                <span style="font-size:0.76rem;font-weight:600;color:var(--v-text-secondary);">${V.escapeHtml(V.t('action.openFast'))}</span>
                <span class="v-switch">
                  <input type="checkbox" id="vuFastChk" ${fastOpen ? 'checked' : ''} />
                  <span class="v-slider"></span>
                </span>
              </label>
            </div>

            <div class="v-btn-row" id="vuActionButtons"></div>
          </div>

          <div id="vuResultArea" style="width:100%;"></div>
        </div>

        <!-- DOLNE PANELE WYBORU -->
        <div class="vu-pickers">
          <!-- LEWY PANEL: EKWIPUNEK -->
          <div class="v-box">
            <div class="v-box-head">
              <span class="v-box-label">${V.escapeHtml(V.t('upg.yourItems'))}</span>
              <span style="font-size:0.74rem;color:var(--v-text-muted);" id="vuInvCount">0</span>
            </div>
            <input type="search" id="vuInvSearch" class="v-input" value="${V.escapeHtml(invSearch)}" placeholder="${V.escapeHtml(V.t('profile.searchPh'))}" />
            <div class="vu-mini-grid" id="vuInvPickerGrid"></div>
          </div>

          <!-- PRAWY PANEL: CELE Z KATALOGU -->
          <div class="v-box">
            <div class="v-box-head">
              <span class="v-box-label">${V.escapeHtml(V.t('upg.catalogTargets'))}</span>
              <div class="v-filter-chips" id="vuMultChips">
                ${['all', '1.5', '2', '5', '10'].map((m) => `
                  <button type="button" class="v-chip ${targetMultFilter === m ? 'active' : ''}" data-vu-mult="${m}" style="padding:3px 8px;font-size:0.7rem;">
                    ${m === 'all' ? V.escapeHtml(V.t('upg.filterAll')) : `~${m}×`}
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="v-toolbar">
              <input type="search" id="vuTargetSearch" class="v-input" style="flex:1;min-width:130px;" value="${V.escapeHtml(targetSearch)}" placeholder="${V.escapeHtml(V.t('profile.searchPh'))}" />
              <select id="vuTargetRarity" class="v-select" style="width:auto;min-width:120px;">
                <option value="all" ${targetRarity === 'all' ? 'selected' : ''}>${V.escapeHtml(V.t('upg.filterAll'))}</option>
                ${V.Catalog.RARITY_ORDER.map((r) => `
                  <option value="${r}" ${targetRarity === r ? 'selected' : ''}>${V.escapeHtml(V.t(`rarity.${r}`))}</option>
                `).join('')}
              </select>
            </div>
            <div class="vu-mini-grid" id="vuTargetPickerGrid"></div>
          </div>
        </div>
      `;

      renderArenaState();
      renderInvPicker();
      renderTargetPicker();
      renderResultBox();
      bindEvents();
    }

    function renderInputPreview() {
      const host = rootEl && rootEl.querySelector('#vuInputPreviewHost');
      if (!host) return;

      if (inputMode === 'item') {
        const item = inputUid ? V.Inventory.getEnrichedItem(inputUid) : null;
        if (!item || item.locked) {
          host.innerHTML = `<div class="vu-preview-box"><span style="font-size:0.8rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('upg.selectInputHint'))}</span></div>`;
          return;
        }
        const col = item.rarityDef ? item.rarityDef.color : '#94a3b8';
        host.innerHTML = `
          <div class="vu-preview-box" style="--r-col:${col};">
            <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
              <span class="v-tag" style="color:${col};">${V.escapeHtml(V.t(`rarity.${item.rarity}`))}</span>
              ${item.finish !== 'standard' ? `<span class="v-tag v-tag-finish-${V.escapeHtml(item.finish)}">${V.escapeHtml(V.t(`finish.${item.finish}`))}</span>` : ''}
            </div>
            <div class="vu-preview-icon" aria-hidden="true">${V.escapeHtml(item.icon)}</div>
            <div class="vu-preview-name">${V.escapeHtml(item.name)}</div>
            <div class="vu-preview-meta">F: ${item.float.toFixed(4)} • ${V.UI.formatCurrencyInline(item.sellCurrency, item.value)}</div>
            <div style="font-size:0.74rem;color:var(--v-text-muted);">≈ ${V.formatNumber(item.valueMc)} MC</div>
          </div>
        `;
        return;
      }

      // Tryb Waluty
      const bal = V.Economy.getBalance(inputCurrency);
      const curMc = V.Economy.toMcValue(inputCurrency, inputAmount);
      const curBtns = STAKE_CURRENCIES.map((code) => {
        const active = code === inputCurrency;
        const cObj = V.Catalog.CURRENCIES[code];
        return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vu-cur="${code}" style="${active && cObj ? `color:${cObj.color};` : ''}">${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      host.innerHTML = `
        <div class="v-seg" style="width:100%;justify-content:space-between;">${curBtns}</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--v-text-muted);">
            <span>${V.escapeHtml(V.t('upg.amountLabel'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(V.t(`currency.${inputCurrency}.short`))}</span>
          </div>
          <input type="number" id="vuAmountInput" class="v-input" min="1" step="1" value="${Math.max(1, Math.floor(Number(inputAmount) || 0))}" />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vu-pct="0.1" style="flex:1;padding:5px;">10%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vu-pct="0.25" style="flex:1;padding:5px;">25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vu-pct="0.5" style="flex:1;padding:5px;">50%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vu-pct="1" style="flex:1;padding:5px;">MAX</button>
          </div>
        </div>
        <div style="font-size:0.78rem;color:var(--v-text-secondary);text-align:center;margin-top:auto;">
          ${V.escapeHtml(V.t('upg.valueMc'))}: <strong style="color:var(--c-mc);">${V.formatNumber(curMc)} MC</strong>
        </div>
      `;
    }

    function renderTargetPreview(preview) {
      const host = rootEl && rootEl.querySelector('#vuTargetPreviewHost');
      if (!host) return;

      const def = targetItemId ? V.Catalog.getItem(targetItemId) : null;
      if (!def) {
        host.innerHTML = `<div class="vu-preview-box"><span style="font-size:0.8rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('upg.selectTargetHint'))}</span></div>`;
        return;
      }

      const col = getTargetColor(def);
      const finDef = V.Catalog.FINISHES.find((f) => f.id === targetFinish) || V.Catalog.FINISHES[0];
      const baseVal = Math.max(1, Math.round((def.baseValue || 1) * (finDef.mult || 1)));
      const targetMc = V.Economy.toMcValue(def.sellCurrency || 'MC', baseVal);

      host.innerHTML = `
        <div class="vu-preview-box" style="--r-col:${col};">
          <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
            <span class="v-tag" style="color:${col};">${V.escapeHtml(V.t(`rarity.${def.rarity}`))}</span>
            ${targetFinish !== 'standard' ? `<span class="v-tag v-tag-finish-${V.escapeHtml(targetFinish)}">${V.escapeHtml(V.t(`finish.${targetFinish}`))}</span>` : ''}
          </div>
          <div class="vu-preview-icon" aria-hidden="true">${V.escapeHtml(def.icon || '◈')}</div>
          <div class="vu-preview-name">${V.escapeHtml(V.pick(def.name))}</div>
          <div class="vu-preview-meta">${V.UI.formatCurrencyInline(def.sellCurrency || 'MC', baseVal)}</div>
          <div style="font-size:0.74rem;color:var(--v-text-muted);">≈ ${V.formatNumber(targetMc)} MC ${preview && preview.valid ? `• ${preview.multiplier}×` : ''}</div>
        </div>
      `;
    }

    function renderArenaState() {
      const preview = getCurrentPreview();
      renderInputPreview();
      renderTargetPreview(preview);

      // Aktualizacja koła SVG
      const arcEl = rootEl && rootEl.querySelector('#vuChanceArc');
      const numEl = rootEl && rootEl.querySelector('#vuChanceNum');
      const multEl = rootEl && rootEl.querySelector('#vuMultText');
      const failEl = rootEl && rootEl.querySelector('#vuFailHint');
      const stabText = rootEl && rootEl.querySelector('#vuStabText');
      const stabChk = rootEl && rootEl.querySelector('#vuStabChk');
      const actionWrap = rootEl && rootEl.querySelector('#vuActionButtons');

      const def = targetItemId ? V.Catalog.getItem(targetItemId) : null;
      const targetCol = getTargetColor(def);

      if (preview && preview.valid) {
        const arcLen = (preview.chancePct / 100) * WHEEL_C;
        if (arcEl) {
          arcEl.setAttribute('stroke-dasharray', `${arcLen.toFixed(2)} ${WHEEL_C.toFixed(2)}`);
          arcEl.setAttribute('stroke', targetCol);
        }
        if (numEl) numEl.textContent = `${preview.chancePct.toFixed(1)}%`;
        if (multEl) multEl.textContent = `${preview.multiplier.toFixed(2)}×`;
        if (failEl) failEl.textContent = V.t('upg.failReturn', { sh: V.formatNumber(preview.failShards) });
        if (stabText) {
          const shBal = V.Economy.getBalance('SH');
          const enoughSh = shBal >= preview.stabilizerCostSh;
          stabText.innerHTML = `<span style="${!enoughSh && useStabilizer ? 'color:var(--v-danger);' : ''}">${V.escapeHtml(V.t('upg.stabilizer', { bonus: preview.stabilizerBonusPct, cost: V.formatNumber(preview.stabilizerCostSh) }))}</span>`;
        }
        if (stabChk) stabChk.disabled = isSpinning;
      } else {
        if (arcEl) arcEl.setAttribute('stroke-dasharray', `0 ${WHEEL_C.toFixed(2)}`);
        if (numEl) numEl.textContent = '—';
        if (multEl) multEl.textContent = preview ? V.errorMessage(preview.errorCode, preview) : '';
        if (failEl) failEl.textContent = '';
        if (stabText) stabText.textContent = V.t('upg.stabilizer', { bonus: 5, cost: '—' });
      }

      if (actionWrap) {
        if (isSpinning) {
          actionWrap.innerHTML = `
            <button type="button" class="v-btn v-btn-secondary" id="vuSkipBtn">${V.escapeHtml(V.t('upg.skip'))}</button>
            <button type="button" class="v-btn v-btn-accent vu-spin-btn" disabled>${V.escapeHtml(V.t('upg.spinning'))}</button>
          `;
        } else {
          const canSpin = Boolean(preview && preview.valid && preview.affordable && !V.State.isTabLocked());
          const requireHold = canSpin && shouldRequireHold(preview);
          const pctStr = preview && preview.valid ? preview.chancePct.toFixed(1) : '0';
          const label = requireHold
            ? V.t('upg.btnSpinHold', { pct: pctStr })
            : V.t('upg.btnSpin', { pct: pctStr });

          actionWrap.innerHTML = `
            <button type="button"
              class="v-btn v-btn-accent vu-spin-btn ${requireHold ? 'v-hold-btn' : ''}"
              id="vuSpinBtn"
              ${requireHold ? 'data-hold-ms="950"' : ''}
              ${canSpin ? '' : 'disabled'}>
              <span>${V.escapeHtml(label)}</span>
            </button>
          `;
        }
      }
    }

    function renderInvPicker() {
      const grid = rootEl && rootEl.querySelector('#vuInvPickerGrid');
      const countEl = rootEl && rootEl.querySelector('#vuInvCount');
      if (!grid) return;

      const list = V.Inventory.getItems({
        unlockedOnly: true,
        search: invSearch,
        sort: 'value_desc'
      });

      if (countEl) countEl.textContent = String(list.length);

      if (!list.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('upg.noUnlockedInv'))}</div>`;
        return;
      }

      grid.innerHTML = list.slice(0, 90).map((it) => {
        const active = inputMode === 'item' && inputUid === it.uid;
        const col = it.rarityDef ? it.rarityDef.color : '#94a3b8';
        return `
          <button type="button" class="vu-mini-card ${active ? 'active' : ''}" data-vu-pick-inv="${V.escapeHtml(it.uid)}" style="--r-col:${col};">
            <div class="vu-mini-top">
              <span>${V.escapeHtml(V.t(`finish.${it.finish}`))}</span>
              <span>F:${it.float.toFixed(2)}</span>
            </div>
            <div class="vu-mini-icon" aria-hidden="true">${V.escapeHtml(it.icon)}</div>
            <div class="vu-mini-name">${V.escapeHtml(it.name)}</div>
            <div class="vu-mini-val">${V.UI.formatCurrencyInline(it.sellCurrency, it.value)}</div>
          </button>
        `;
      }).join('');
    }

    function renderTargetPicker() {
      const grid = rootEl && rootEl.querySelector('#vuTargetPickerGrid');
      if (!grid) return;

      let targets = computeAvailableTargets();
      const q = targetSearch.trim().toLowerCase();

      if (targetRarity !== 'all') {
        targets = targets.filter((t) => t.def.rarity === targetRarity);
      }

      if (targetMultFilter !== 'all') {
        const m = Number(targetMultFilter);
        if (m === 1.5) targets = targets.filter((t) => t.preview.multiplier >= 1.15 && t.preview.multiplier <= 1.9);
        else if (m === 2) targets = targets.filter((t) => t.preview.multiplier > 1.8 && t.preview.multiplier <= 3.5);
        else if (m === 5) targets = targets.filter((t) => t.preview.multiplier > 3.5 && t.preview.multiplier <= 8.0);
        else if (m === 10) targets = targets.filter((t) => t.preview.multiplier > 8.0);
      }

      if (q) {
        targets = targets.filter((t) => {
          const allNames = Object.values(t.def.name || {}).join(' ').toLowerCase();
          return allNames.includes(q);
        });
      }

      if (!targets.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('upg.noMatchingTargets'))}</div>`;
        return;
      }

      grid.innerHTML = targets.map(({ def, preview }) => {
        const active = def.id === targetItemId;
        const col = getTargetColor(def);
        return `
          <button type="button" class="vu-mini-card ${active ? 'active' : ''}" data-vu-pick-target="${V.escapeHtml(def.id)}" style="--r-col:${col};">
            <div class="vu-mini-top">
              <span>${preview.chancePct.toFixed(1)}%</span>
              <span>${preview.multiplier.toFixed(2)}×</span>
            </div>
            <div class="vu-mini-icon" aria-hidden="true">${V.escapeHtml(def.icon || '◈')}</div>
            <div class="vu-mini-name">${V.escapeHtml(V.pick(def.name))}</div>
            <div class="vu-mini-val">${V.UI.formatCurrencyInline(def.sellCurrency || 'MC', preview.targetBaseValue)}</div>
          </button>
        `;
      }).join('');
    }

    function renderResultBox() {
      const area = rootEl && rootEl.querySelector('#vuResultArea');
      if (!area) return;
      if (!lastOutcome) {
        area.innerHTML = '';
        return;
      }

      const rollMeta = V.t('upg.rollMeta', {
        roll: lastOutcome.roll.toFixed(2),
        chance: lastOutcome.chancePct.toFixed(2)
      });

      if (!lastOutcome.won) {
        area.innerHTML = `
          <div class="vu-result-box is-lose">
            <div class="v-box-head">
              <strong style="color:var(--v-danger);font-size:0.96rem;">${V.escapeHtml(V.t('upg.loseTitle'))}</strong>
              <span style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(rollMeta)}</span>
            </div>
            <div style="font-size:0.84rem;color:var(--c-sh);font-weight:600;">
              ${V.escapeHtml(V.t('upg.recoveredSh', { sh: V.formatNumber(lastOutcome.shardsRecovered) }))}
            </div>
          </div>
        `;
        return;
      }

      const orig = lastOutcome.reward;
      const liveItem = lastOutcomeAction ? null : V.Inventory.getEnrichedItem(orig.uid);
      const displayItem = liveItem || orig;

      let overlay = '';
      if (lastOutcomeAction === 'sold') {
        overlay = `<div class="vu-drop-status">${V.escapeHtml(V.t('upg.soldTag'))}</div>`;
      } else if (lastOutcomeAction === 'salvaged') {
        overlay = `<div class="vu-drop-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('upg.salvagedTag'))}</div>`;
      } else if (!liveItem) {
        overlay = `<div class="vu-drop-status">${V.escapeHtml(V.t('upg.soldTag'))}</div>`;
      }

      area.innerHTML = `
        <div class="vu-result-box is-win">
          <div class="v-box-head">
            <strong style="color:var(--v-ok);font-size:0.98rem;">${V.escapeHtml(V.t('upg.winTitle'))}</strong>
            <span style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(rollMeta)}</span>
          </div>

          <div class="vu-win-card-wrap">
            ${lastOutcome.newlyDiscovered ? `<span class="vu-new-badge">${V.escapeHtml(V.t('upg.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(displayItem, {
              showActions: Boolean(liveItem),
              showLock: Boolean(liveItem),
              clickableDetail: Boolean(liveItem)
            })}
            ${overlay}
          </div>

          ${liveItem && !liveItem.locked ? `
            <div class="v-btn-row" style="justify-content:center;">
              <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vuChainBtn" data-chain-uid="${V.escapeHtml(liveItem.uid)}">
                ▲ ${V.escapeHtml(V.t('upg.upgradeAgain'))}
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }

    // --- URUCHOMIENIE ULEPSZENIA (COMMIT-BEFORE-ANIMATE) ---
    function startUpgrade() {
      if (isSpinning || V.isBusy()) return;

      const res = V.Inventory.executeUpgrade(buildUpgradeOptions());
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      lastOutcome = null;
      lastOutcomeAction = null;

      // Wyliczenie docelowego kąta z lekkim marginesem wizualnym na samej granicy
      let visualRoll = res.roll;
      if (res.won && res.chancePct - visualRoll < 0.25) {
        visualRoll = Math.max(0.15, res.chancePct - 0.35);
      } else if (!res.won && visualRoll - res.chancePct < 0.25) {
        visualRoll = Math.min(99.85, res.chancePct + 0.35);
      }
      const finalAngle = (visualRoll / 100) * 360;

      const s = V.State.getState();
      const animLevel = V.Fx.getAnimLevel();
      const instant = animLevel === 'off' || Boolean(s && s.settings && s.settings.fastOpen);

      const wheelWrap = rootEl && rootEl.querySelector('#vuWheelWrap');
      const rollText = rootEl && rootEl.querySelector('#vuRollText');
      if (wheelWrap) wheelWrap.classList.remove('is-win', 'is-lose');

      if (instant) {
        currentNeedleDeg = finalAngle;
        const needle = rootEl && rootEl.querySelector('#vuNeedle');
        if (needle) needle.setAttribute('transform', `rotate(${finalAngle.toFixed(2)} 130 130)`);
        if (rollText) rollText.textContent = `${res.roll.toFixed(2)}%`;
        finalizeOutcome(res);
        return;
      }

      if (!V.acquireLock('upgrader', 9000)) return;
      isSpinning = true;
      renderArenaState();
      const resArea = rootEl && rootEl.querySelector('#vuResultArea');
      if (resArea) resArea.innerHTML = '';

      const startDeg = currentNeedleDeg % 360;
      const turns = animLevel === 'medium' ? 3 : 5;
      const deltaToFinal = ((finalAngle - startDeg) % 360 + 360) % 360;
      const totalDelta = turns * 360 + deltaToFinal;
      const duration = animLevel === 'medium' ? 2100 : 3500;
      const startTime = performance.now();

      let lastTickStep = -1;
      activeSpin = { res, finalAngle };

      function frame(now) {
        if (!activeSpin || !rootEl) return;
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 4.2);
        const deg = startDeg + totalDelta * eased;
        currentNeedleDeg = deg % 360;

        const needle = rootEl.querySelector('#vuNeedle');
        if (needle) needle.setAttribute('transform', `rotate(${currentNeedleDeg.toFixed(2)} 130 130)`);

        if (rollText) {
          const livePct = ((currentNeedleDeg / 360) * 100) % 100;
          rollText.textContent = `${livePct.toFixed(1)}%`;
        }

        const step = Math.floor(deg / 15);
        if (step !== lastTickStep && t < 0.992) {
          lastTickStep = step;
          V.Audio.playUpgraderTick(t);
        }

        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          currentNeedleDeg = finalAngle;
          if (needle) needle.setAttribute('transform', `rotate(${finalAngle.toFixed(2)} 130 130)`);
          if (rollText) rollText.textContent = `${res.roll.toFixed(2)}%`;
          finishSpin(res);
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    function skipSpin() {
      if (!isSpinning || !activeSpin) return;
      const { res, finalAngle } = activeSpin;
      clearAnimation();
      currentNeedleDeg = finalAngle;
      const needle = rootEl && rootEl.querySelector('#vuNeedle');
      const rollText = rootEl && rootEl.querySelector('#vuRollText');
      if (needle) needle.setAttribute('transform', `rotate(${finalAngle.toFixed(2)} 130 130)`);
      if (rollText) rollText.textContent = `${res.roll.toFixed(2)}%`;
      finishSpin(res);
    }

    function finishSpin(res) {
      activeSpin = null;
      isSpinning = false;
      V.releaseLock('upgrader');
      finalizeOutcome(res);
    }

    function finalizeOutcome(res) {
      lastOutcome = res;
      const wheelWrap = rootEl && rootEl.querySelector('#vuWheelWrap');
      if (wheelWrap) {
        wheelWrap.classList.toggle('is-win', Boolean(res.won));
        wheelWrap.classList.toggle('is-lose', !res.won);
      }

      const stageEl = rootEl && rootEl.querySelector('#vuStage');
      if (res.won && res.reward) {
        V.Audio.playRarityDrop(res.reward.rarity, res.reward.finish);
        V.Fx.celebrateRarity(res.reward.rarity, res.reward.finish, stageEl);
      } else {
        V.Audio.playUpgraderResult(false);
        V.Fx.shake(stageEl, 'light');
      }

      // Jeśli wejściowy przedmiot został zużyty -> odświeżamy wkład
      if (inputMode === 'item') {
        const stillThere = inputUid && V.Inventory.getItemByUid(inputUid);
        if (!stillThere) {
          const unlocked = getUnlockedInventory();
          inputUid = unlocked.length ? unlocked[0].uid : null;
        }
      }

      renderArenaState();
      renderInvPicker();
      renderTargetPicker();
      renderResultBox();
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;

      // Przełącznik trybu wkładu: Ekwipunek / Waluta
      rootEl.querySelectorAll('[data-vu-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (isSpinning) return;
          const next = btn.dataset.vuMode;
          if (next === inputMode) return;
          inputMode = next;
          if (inputMode === 'item' && !inputUid) {
            const unlocked = getUnlockedInventory();
            if (unlocked.length) inputUid = unlocked[0].uid;
          }
          V.Audio.playTab();
          rootEl.querySelectorAll('[data-vu-mode]').forEach((b) => {
            b.classList.toggle('active', b.dataset.vuMode === inputMode);
          });
          renderArenaState();
          renderInvPicker();
          renderTargetPicker();
        });
      });

      // Delegacja na lewym slocie (waluty i kwoty)
      const inHost = rootEl.querySelector('#vuInputPreviewHost');
      if (inHost) {
        inHost.addEventListener('click', (e) => {
          if (isSpinning) return;
          const curBtn = e.target.closest('[data-vu-cur]');
          if (curBtn) {
            inputCurrency = curBtn.dataset.vuCur;
            const bal = V.Economy.getBalance(inputCurrency);
            inputAmount = Math.max(1, Math.min(bal || 1, inputCurrency === 'MC' ? 150 : 1));
            V.Audio.playClick();
            renderArenaState();
            renderTargetPicker();
            return;
          }

          const pctBtn = e.target.closest('[data-vu-pct]');
          if (pctBtn) {
            const bal = V.Economy.getBalance(inputCurrency);
            const pct = Number(pctBtn.dataset.vuPct) || 0.25;
            inputAmount = Math.max(1, Math.floor(bal * pct));
            V.Audio.playClick();
            renderArenaState();
            renderTargetPicker();
          }
        });

        inHost.addEventListener('input', (e) => {
          if (e.target && e.target.id === 'vuAmountInput') {
            inputAmount = Math.max(1, Math.floor(Number(e.target.value) || 0));
            const preview = getCurrentPreview();
            // Aktualizujemy koło i cele bez nadpisywania aktywnego pola input
            renderTargetPreview(preview);
            const arcEl = rootEl.querySelector('#vuChanceArc');
            const numEl = rootEl.querySelector('#vuChanceNum');
            const multEl = rootEl.querySelector('#vuMultText');
            const failEl = rootEl.querySelector('#vuFailHint');
            if (preview && preview.valid) {
              const arcLen = (preview.chancePct / 100) * WHEEL_C;
              if (arcEl) arcEl.setAttribute('stroke-dasharray', `${arcLen.toFixed(2)} ${WHEEL_C.toFixed(2)}`);
              if (numEl) numEl.textContent = `${preview.chancePct.toFixed(1)}%`;
              if (multEl) multEl.textContent = `${preview.multiplier.toFixed(2)}×`;
              if (failEl) failEl.textContent = V.t('upg.failReturn', { sh: V.formatNumber(preview.failShards) });
            } else {
              if (arcEl) arcEl.setAttribute('stroke-dasharray', `0 ${WHEEL_C.toFixed(2)}`);
              if (numEl) numEl.textContent = '—';
              if (multEl) multEl.textContent = preview ? V.errorMessage(preview.errorCode, preview) : '';
            }
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
              renderArenaState();
              renderTargetPicker();
            }, 220);
          }
        });
      }

      // Wybór wykończenia celu
      rootEl.querySelectorAll('[data-vu-finish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (isSpinning) return;
          targetFinish = btn.dataset.vuFinish;
          V.Audio.playClick();
          rootEl.querySelectorAll('[data-vu-finish]').forEach((b) => {
            b.classList.toggle('active', b.dataset.vuFinish === targetFinish);
          });
          renderArenaState();
          renderTargetPicker();
        });
      });

      // Stabilizator i szybkie otwarcie
      const stabChk = rootEl.querySelector('#vuStabChk');
      if (stabChk) {
        stabChk.addEventListener('change', () => {
          if (isSpinning) return;
          useStabilizer = stabChk.checked;
          V.Audio.playToggle(useStabilizer);
          renderArenaState();
          renderTargetPicker();
        });
      }

      const fastChk = rootEl.querySelector('#vuFastChk');
      if (fastChk) {
        fastChk.addEventListener('change', () => {
          V.State.updateSettings({ fastOpen: fastChk.checked });
          V.Audio.playToggle(fastChk.checked);
        });
      }

      // Przycisk Ulepsz (zwykły klik lub Hold-to-Confirm) + Pomiń
      const actWrap = rootEl.querySelector('#vuActionButtons');
      if (actWrap) {
        actWrap.addEventListener('click', (e) => {
          if (e.target.closest('#vuSkipBtn')) {
            skipSpin();
            return;
          }
          const spinBtn = e.target.closest('#vuSpinBtn');
          if (spinBtn && !spinBtn.disabled && !spinBtn.hasAttribute('data-hold-ms')) {
            startUpgrade();
          }
        });

        actWrap.addEventListener('vault:holdconfirm', (e) => {
          const spinBtn = e.target.closest('#vuSpinBtn');
          if (spinBtn && !spinBtn.disabled) {
            startUpgrade();
          }
        });
      }

      // Dolny picker ekwipunku
      const invGrid = rootEl.querySelector('#vuInvPickerGrid');
      if (invGrid) {
        invGrid.addEventListener('click', (e) => {
          if (isSpinning) return;
          const btn = e.target.closest('[data-vu-pick-inv]');
          if (!btn) return;
          inputMode = 'item';
          inputUid = btn.dataset.vuPickInv;
          V.Audio.playClick();
          rootEl.querySelectorAll('[data-vu-mode]').forEach((b) => {
            b.classList.toggle('active', b.dataset.vuMode === 'item');
          });
          renderArenaState();
          renderInvPicker();
          renderTargetPicker();
        });
      }

      const invSearchEl = rootEl.querySelector('#vuInvSearch');
      if (invSearchEl) {
        invSearchEl.addEventListener('input', (e) => {
          invSearch = e.target.value;
          clearTimeout(searchTimer);
          searchTimer = setTimeout(renderInvPicker, 130);
        });
      }

      // Dolny picker celów
      const targetGrid = rootEl.querySelector('#vuTargetPickerGrid');
      if (targetGrid) {
        targetGrid.addEventListener('click', (e) => {
          if (isSpinning) return;
          const btn = e.target.closest('[data-vu-pick-target]');
          if (!btn) return;
          targetItemId = btn.dataset.vuPickTarget;
          V.Audio.playClick();
          renderArenaState();
          renderTargetPicker();
        });
      }

      const targetSearchEl = rootEl.querySelector('#vuTargetSearch');
      if (targetSearchEl) {
        targetSearchEl.addEventListener('input', (e) => {
          targetSearch = e.target.value;
          clearTimeout(searchTimer);
          searchTimer = setTimeout(renderTargetPicker, 130);
        });
      }

      const raritySel = rootEl.querySelector('#vuTargetRarity');
      if (raritySel) {
        raritySel.addEventListener('change', (e) => {
          targetRarity = e.target.value;
          V.Audio.playClick();
          renderTargetPicker();
        });
      }

      const multChips = rootEl.querySelector('#vuMultChips');
      if (multChips) {
        multChips.addEventListener('click', (e) => {
          const chip = e.target.closest('[data-vu-mult]');
          if (!chip) return;
          targetMultFilter = chip.dataset.vuMult;
          V.Audio.playClick();
          multChips.querySelectorAll('[data-vu-mult]').forEach((c) => {
            c.classList.toggle('active', c.dataset.vuMult === targetMultFilter);
          });
          renderTargetPicker();
        });
      }

      // Akcje na wyniku wygranej (Ulepsz dalej, Kłódka, Sprzedaj, Rozłóż, Szczegóły)
      const resArea = rootEl.querySelector('#vuResultArea');
      if (resArea) {
        resArea.addEventListener('click', (e) => {
          const chainBtn = e.target.closest('#vuChainBtn');
          if (chainBtn && !isSpinning) {
            const uid = chainBtn.dataset.chainUid;
            if (uid && V.Inventory.getItemByUid(uid)) {
              inputMode = 'item';
              inputUid = uid;
              lastOutcome = null;
              lastOutcomeAction = null;
              ensureSensibleDefaults();
              V.Audio.playClick();
              rootEl.querySelectorAll('[data-vu-mode]').forEach((b) => {
                b.classList.toggle('active', b.dataset.vuMode === 'item');
              });
              renderArenaState();
              renderInvPicker();
              renderTargetPicker();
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
              renderInvPicker();
            }
            return;
          }

          const sellBtn = e.target.closest('[data-item-sell]');
          if (sellBtn) {
            e.stopPropagation();
            if (sellBtn.disabled) return;
            const r = V.Inventory.sellItem(sellBtn.dataset.itemSell);
            if (r.ok) {
              lastOutcomeAction = 'sold';
              V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(r.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResultBox();
              renderInvPicker();
              renderArenaState();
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
              lastOutcomeAction = 'salvaged';
              V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(r.shards) }), 'ok');
              renderResultBox();
              renderInvPicker();
              renderArenaState();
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

      lastOutcome = null;
      lastOutcomeAction = null;
      currentNeedleDeg = 0;

      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (!isSpinning) {
          renderArenaState();
        }
      }));

      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastOutcome && lastOutcome.reward && Array.isArray(soldItems)) {
          if (soldItems.some((it) => it.uid === lastOutcome.reward.uid)) {
            lastOutcomeAction = 'sold';
          }
        }
        if (!isSpinning) {
          renderInvPicker();
          renderResultBox();
          renderArenaState();
        }
      }));

      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastOutcome && lastOutcome.reward && Array.isArray(salvagedItems)) {
          if (salvagedItems.some((it) => it.uid === lastOutcome.reward.uid)) {
            lastOutcomeAction = 'salvaged';
          }
        }
        if (!isSpinning) {
          renderInvPicker();
          renderResultBox();
          renderArenaState();
        }
      }));

      unsubs.push(V.on('inventory:locked', () => {
        if (!isSpinning) {
          renderInvPicker();
          renderResultBox();
          renderArenaState();
        }
      }));

      unsubs.push(V.on('state:change', ({ reason }) => {
        if (reason === 'settings' && rootEl) {
          const chk = rootEl.querySelector('#vuFastChk');
          const s = V.State.getState();
          if (chk && s && s.settings) chk.checked = Boolean(s.settings.fastOpen);
        }
      }));

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (isSpinning) {
          e.preventDefault();
          skipSpin();
        } else {
          const preview = getCurrentPreview();
          if (preview && preview.valid && preview.affordable && !shouldRequireHold(preview)) {
            e.preventDefault();
            startUpgrade();
          }
        }
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      clearAnimation();
      clearTimeout(searchTimer);
      if (isSpinning) {
        isSpinning = false;
        activeSpin = null;
        V.releaseLock('upgrader');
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
      if (!rootEl || isSpinning) return;
      renderLayout();
    }

    function onThemeChange() {
      if (!rootEl || isSpinning) return;
      renderArenaState();
    }

    return {
      id: 'upgrader',
      category: 'games',
      order: 10,
      icon: '▲',
      titleKey: 'games.upgrader',
      descKey: 'ui.moduleDesc.upgrader',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(UPGRADER_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, UPGRADER_DICT[lang]);
    });
    vault.registerGame(createUpgraderModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
