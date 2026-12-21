/* ==========================================================================
   MECEPY VAULT v2 — Moduł Upgradera (SVG, Rudy/Karty/MEGA, Exact RNG Wheel)
   Rejestracja: window.MecepyVault.registerGame({ id: 'upgrader', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const UPGRADER_DICT = {
    pl: {
      'up.inputTitle': '1. Wybierz wkład',
      'up.modeItem': 'Z plecaka (Ruda / Karta / MEGA)',
      'up.modeCurrency': 'Waluta',
      'up.currencyLabel': 'Waluta stawki',
      'up.amountLabel': 'Kwota wkładu',
      'up.noItems': 'Brak odblokowanych obiektów w plecaku.',
      'up.pickTargetTitle': '2. Wybierz cel ulepszenia',
      'up.searchPh': 'Szukaj celu...',
      'up.filterAll': 'Wszystko',
      'up.filterItem': 'Rudy',
      'up.filterCard': 'Karty',
      'up.filterMega': 'MEGA',
      'up.finishLabel': 'Wykończenie celu',
      'up.noTargets': 'Brak celów w zakresie szansy 1%–80% dla tego wkładu i filtrów.',
      'up.chanceLabel': 'Szansa',
      'up.multLabel': 'Mnożnik',
      'up.failReturn': 'Zwrot przy porażce',
      'up.stabilizerLabel': 'Stabilizator (+5% szansy) — koszt: {cost} SH',
      'up.stabilizerLack': 'Brakuje Odłamków (wymagane {cost} SH)',
      'up.btnRoll': 'Ulepsz ({pct}%)',
      'up.btnRollHold': 'Przytrzymaj, aby zaryzykować ({pct}%)',
      'up.rolling': 'Losowanie na kole...',
      'up.winBanner': 'SUKCES! Wylosowano {roll} (próg < {chance}%) — zdobyto {name}!',
      'up.loseBanner': 'Pudło! Wylosowano {roll} (próg < {chance}%) — odzyskano +{sh} SH.',
      'up.megaWarn': 'Uwaga: stawiasz unikalny okaz MEGA. W razie porażki zostanie utracony!',
      'up.pickBothHint': 'Wybierz wkład (obiekt lub walutę) oraz cel z zakresu 1%–80%.',
      'up.recentTitle': 'Ostatnie rzuty (weryfikacja RNG)',
      'up.noRecent': 'Brak rzutów w tej sesji.',
      'up.newTag': 'NOWE',
      'up.soldTag': 'Sprzedano',
      'up.salvagedTag': 'Rozłożono',
      'up.useAgain': 'Użyj jako nowy wkład',
      'up.selectedTag': 'WYBRANO',
      'up.targetCount': 'Dostępne cele: {n}'
    },
    en: {
      'up.inputTitle': '1. Choose stake',
      'up.modeItem': 'Backpack (Ore / Card / MEGA)',
      'up.modeCurrency': 'Currency',
      'up.currencyLabel': 'Stake currency',
      'up.amountLabel': 'Stake amount',
      'up.noItems': 'No unlocked assets available in backpack.',
      'up.pickTargetTitle': '2. Choose target asset',
      'up.searchPh': 'Search target...',
      'up.filterAll': 'All',
      'up.filterItem': 'Ores',
      'up.filterCard': 'Cards',
      'up.filterMega': 'MEGA',
      'up.finishLabel': 'Target finish',
      'up.noTargets': 'No targets within the 1%–80% odds range for this stake and filters.',
      'up.chanceLabel': 'Chance',
      'up.multLabel': 'Multiplier',
      'up.failReturn': 'Refund on miss',
      'up.stabilizerLabel': 'Stabilizer (+5% chance) — cost: {cost} SH',
      'up.stabilizerLack': 'Not enough Shards (requires {cost} SH)',
      'up.btnRoll': 'Upgrade ({pct}%)',
      'up.btnRollHold': 'Hold to risk ({pct}%)',
      'up.rolling': 'Spinning wheel...',
      'up.winBanner': 'SUCCESS! Rolled {roll} (need < {chance}%) — won {name}!',
      'up.loseBanner': 'Missed! Rolled {roll} (need < {chance}%) — recovered +{sh} SH.',
      'up.megaWarn': 'Warning: you are staking a unique MEGA asset. A miss will destroy it!',
      'up.pickBothHint': 'Select a stake and a target within the 1%–80% chance range.',
      'up.recentTitle': 'Recent rolls (RNG verification)',
      'up.noRecent': 'No rolls in this session yet.',
      'up.newTag': 'NEW',
      'up.soldTag': 'Sold',
      'up.salvagedTag': 'Salvaged',
      'up.useAgain': 'Use as next stake',
      'up.selectedTag': 'SELECTED',
      'up.targetCount': 'Eligible targets: {n}'
    },
    es: {
      'up.inputTitle': '1. Elige apuesta',
      'up.modeItem': 'Mochila (Mineral / Carta / MEGA)',
      'up.modeCurrency': 'Moneda',
      'up.currencyLabel': 'Moneda de apuesta',
      'up.amountLabel': 'Cantidad',
      'up.noItems': 'No hay objetos desbloqueados en la mochila.',
      'up.pickTargetTitle': '2. Elige objetivo',
      'up.searchPh': 'Buscar objetivo...',
      'up.filterAll': 'Todo',
      'up.filterItem': 'Minerales',
      'up.filterCard': 'Cartas',
      'up.filterMega': 'MEGA',
      'up.finishLabel': 'Acabado objetivo',
      'up.noTargets': 'No hay objetivos en el rango 1%–80% para esta apuesta.',
      'up.chanceLabel': 'Probabilidad',
      'up.multLabel': 'Multiplicador',
      'up.failReturn': 'Reembolso si falla',
      'up.stabilizerLabel': 'Estabilizador (+5%) — coste: {cost} SH',
      'up.stabilizerLack': 'Faltan Fragmentos (requiere {cost} SH)',
      'up.btnRoll': 'Mejorar ({pct}%)',
      'up.btnRollHold': 'Mantén para arriesgar ({pct}%)',
      'up.rolling': 'Girando rueda...',
      'up.winBanner': '¡ÉXITO! Salió {roll} (< {chance}%) — ¡ganaste {name}!',
      'up.loseBanner': 'Fallo: salió {roll} (< {chance}%) — recuperaste +{sh} SH.',
      'up.megaWarn': 'Aviso: estás apostando una pieza MEGA única.',
      'up.pickBothHint': 'Elige una apuesta y un objetivo entre 1% y 80%.',
      'up.recentTitle': 'Tiradas recientes (verificación RNG)',
      'up.noRecent': 'Sin tiradas en esta sesión.',
      'up.newTag': 'NUEVO',
      'up.soldTag': 'Vendido',
      'up.salvagedTag': 'Desmontado',
      'up.useAgain': 'Usar como siguiente apuesta',
      'up.selectedTag': 'ELEGIDO',
      'up.targetCount': 'Objetivos válidos: {n}'
    }
  };

  const UPGRADER_RTP = 0.92;
  const MIN_CHANCE = 1.0;
  const MAX_CHANCE = 80.0;

  function injectModuleStyles() {
    if (document.getElementById('vaultModUpgraderStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModUpgraderStyles';
    style.textContent = `
      .vup-arena {
        width: 100%;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 256px minmax(0, 1fr);
        gap: 16px;
        align-items: center;
      }
      .vup-slot {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 14px;
        min-height: 242px;
        border-radius: var(--v-radius-md);
        background: rgba(9, 13, 21, 0.9);
        border: 1.5px dashed var(--v-border-strong);
        text-align: center;
      }
      .vup-slot.is-filled {
        border-style: solid;
        border-color: var(--slot-col, var(--v-accent));
        background:
          radial-gradient(circle at 50% 18%, rgba(255,255,255,0.05), transparent 65%),
          rgba(14, 19, 30, 0.95);
      }
      .vup-slot-art {
        width: 138px;
        aspect-ratio: 120 / 96;
        border-radius: 11px;
        overflow: hidden;
        background: #070a12;
        box-shadow: 0 10px 24px -14px rgba(0, 0, 0, 0.95);
      }

      /* Koło szansy */
      .vup-wheel-box {
        position: relative;
        width: 244px;
        height: 244px;
        margin: 0 auto;
        display: grid;
        place-items: center;
      }
      .vup-wheel-svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .vup-pointer-rotor {
        position: absolute;
        inset: 0;
        pointer-events: none;
        will-change: transform;
      }
      .vup-pointer-tip {
        position: absolute;
        top: 1px;
        left: 50%;
        width: 0;
        height: 0;
        transform: translateX(-50%);
        border-left: 8px solid transparent;
        border-right: 8px solid transparent;
        border-top: 18px solid #fde047;
        filter: drop-shadow(0 0 8px rgba(253, 224, 71, 0.9));
      }
      .vup-wheel-center {
        position: absolute;
        width: 146px;
        height: 146px;
        border-radius: 50%;
        background: radial-gradient(circle at 50% 35%, #192132, #090c14);
        border: 2px solid var(--v-border-strong);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        text-align: center;
        padding: 10px;
        box-shadow: inset 0 0 22px rgba(0, 0, 0, 0.8);
      }
      .vup-chance-big {
        font-size: 1.58rem;
        font-weight: 800;
        line-height: 1.05;
        font-variant-numeric: tabular-nums;
        color: var(--v-text);
      }
      .vup-mult-tag {
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--v-accent);
        font-variant-numeric: tabular-nums;
      }
      .vup-roll-tag {
        font-size: 0.72rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: var(--v-text-muted);
      }

      /* Wybór wkładu i celu */
      .vup-picker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
        gap: 8px;
        max-height: 310px;
        overflow-y: auto;
        padding-right: 3px;
      }
      .vup-pick {
        --r-col: #94a3b8;
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 7px;
        border-radius: 10px;
        background: linear-gradient(170deg, #192030, #0c111b);
        border: 1.5px solid var(--v-border);
        border-top: 2.5px solid var(--r-col);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.14s var(--v-ease), border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .vup-pick:hover { transform: translateY(-2px); border-color: var(--r-col); }
      .vup-pick.active {
        border-color: #fde047;
        box-shadow: 0 0 0 1px #fde047, 0 10px 20px -12px rgba(253, 224, 71, 0.5);
      }
      .vup-pick-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 6px;
        overflow: hidden;
        background: #070a12;
      }
      .vup-pick-name {
        font-size: 0.67rem;
        font-weight: 700;
        line-height: 1.15;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .vup-pick-foot {
        margin-top: auto;
        display: flex;
        justify-content: space-between;
        gap: 4px;
        font-size: 0.65rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .vup-banner {
        width: 100%;
        padding: 11px 14px;
        border-radius: 10px;
        font-size: 0.85rem;
        font-weight: 700;
        text-align: center;
      }
      .vup-banner.is-win { background: rgba(52, 211, 153, 0.13); border: 1px solid rgba(52, 211, 153, 0.45); color: var(--v-ok); }
      .vup-banner.is-lose { background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: var(--v-danger); }
      .vup-banner.is-warn { background: rgba(251, 191, 36, 0.12); border: 1px solid rgba(251, 191, 36, 0.42); color: var(--v-warn); }

      .vup-reward-wrap {
        position: relative;
        width: min(228px, 100%);
        margin: 0 auto;
      }
      .vup-new-badge {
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
      .vup-overlay-status {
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

      .vup-recent-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .vup-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vup-pill.is-win { color: var(--v-ok); background: rgba(52, 211, 153, 0.11); border-color: rgba(52, 211, 153, 0.36); }
      .vup-pill.is-lose { color: var(--v-danger); background: rgba(248, 113, 113, 0.09); border-color: rgba(248, 113, 113, 0.32); }

      @media (max-width: 900px) {
        .vup-arena {
          grid-template-columns: minmax(0, 1fr);
        }
        .vup-slot {
          min-height: 150px;
        }
        .vup-slot-art {
          width: 112px;
        }
        .vup-wheel-box {
          width: 222px;
          height: 222px;
        }
        .vup-wheel-center {
          width: 132px;
          height: 132px;
        }
      }
      @media (max-width: 600px) {
        .vup-picker-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          max-height: 260px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createUpgraderModule() {
    let V = null;
    let rootEl = null;

    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_CUR_AMOUNT = { MC: 20, CR: 1, NV: 1 };

    let inputMode = 'item'; // 'item' | 'currency'
    let inputUid = null;
    let inputCurrency = 'MC';
    let inputAmount = 100;

    let targetItemId = null;
    let targetFinish = 'standard';
    let targetKindFilter = 'all'; // 'all' | 'item' | 'card' | 'mega'
    let targetRarityFilter = 'all';
    let targetSearch = '';
    let useStabilizer = false;

    let isSpinning = false;
    let spinTimer = null;
    let searchTimer = null;
    let lastResult = null;
    let lastResultAction = null; // null | 'sold' | 'salvaged'
    let recentRolls = [];

    let unsubs = [];

    function clearSpinTimer() {
      if (spinTimer !== null) {
        clearTimeout(spinTimer);
        spinTimer = null;
      }
    }

    function getInputMc() {
      if (inputMode === 'item') {
        const it = inputUid ? V.Inventory.getEnrichedItem(inputUid) : null;
        return it && !it.locked ? it.valueMc : 0;
      }
      return V.Economy.toMcValue(inputCurrency, Math.max(0, Math.floor(Number(inputAmount) || 0)));
    }

    function estimateTargetMc(def, finishId) {
      const finDef = V.Catalog.FINISHES.find((f) => f.id === finishId) || V.Catalog.FINISHES[0];
      const qual = V.Catalog.getFloatQuality(0.35);
      const rawMc = def.baseMc || V.Economy.toMcValue(def.sellCurrency || 'MC', def.baseValue || 1);
      return Math.max(1, Math.round(rawMc * finDef.mult * qual.valueMult));
    }

    function getEligibleTargets() {
      const inMc = getInputMc();
      const q = targetSearch.trim().toLowerCase();

      const list = [];
      const items = V.Catalog.ITEMS;
      for (let i = 0; i < items.length; i++) {
        const def = items[i];
        if (targetKindFilter === 'mega' && !def.isMega) continue;
        if (targetKindFilter === 'item' && (def.kind !== 'item' || def.isMega)) continue;
        if (targetKindFilter === 'card' && (def.kind !== 'card' || def.isMega)) continue;
        if (targetRarityFilter !== 'all' && def.rarity !== targetRarityFilter) continue;

        if (q) {
          const names = def.name ? Object.values(def.name).join(' ').toLowerCase() : def.id.toLowerCase();
          const lineNames = def.lineName ? Object.values(def.lineName).join(' ').toLowerCase() : '';
          if (!names.includes(q) && !lineNames.includes(q)) continue;
        }

        const tMc = estimateTargetMc(def, targetFinish);
        if (inMc > 0) {
          if (tMc <= inMc) continue;
          const baseCh = (inMc / tMc) * (UPGRADER_RTP * 100);
          if (baseCh < MIN_CHANCE || baseCh > MAX_CHANCE) continue;
          list.push({ def, targetMc: tMc, baseChancePct: baseCh });
        } else {
          list.push({ def, targetMc: tMc, baseChancePct: 0 });
        }
      }

      if (inMc > 0) {
        list.sort((a, b) => b.baseChancePct - a.baseChancePct || a.targetMc - b.targetMc);
      } else {
        list.sort((a, b) => a.targetMc - b.targetMc);
      }
      return list;
    }

    function ensureValidSelections() {
      if (inputMode === 'item') {
        const it = inputUid ? V.Inventory.getEnrichedItem(inputUid) : null;
        if (!it || it.locked) {
          const unlocked = V.Inventory.getItems({ unlockedOnly: true, sort: 'value_desc' });
          inputUid = unlocked.length ? unlocked[0].uid : null;
        }
      }

      const eligible = getEligibleTargets();
      if (!targetItemId || !eligible.some((e) => e.def.id === targetItemId)) {
        targetItemId = eligible.length ? eligible[0].def.id : null;
      }
    }

    function getPreview() {
      if (!targetItemId) return { valid: false, errorCode: 'INVALID_TARGET' };
      const opts = {
        targetItemId,
        targetFinish,
        useStabilizer
      };
      if (inputMode === 'item') {
        if (!inputUid) return { valid: false, errorCode: 'ITEM_NOT_FOUND' };
        opts.inputUid = inputUid;
      } else {
        opts.inputCurrency = inputCurrency;
        opts.inputAmount = Math.max(0, Math.floor(Number(inputAmount) || 0));
      }
      return V.Inventory.previewUpgrade(opts);
    }

    function shouldRequireHold(preview) {
      if (!preview || !preview.valid) return false;
      if (preview.inputItem && (preview.inputItem.isMega || preview.inputItem.finish === 'gold' || preview.inputItem.finish === 'holo')) {
        return true;
      }
      if (preview.inputMc >= 1200 || preview.targetMc >= 6000) return true;
      if (preview.inputMode === 'currency') {
        const bal = V.Economy.getBalance(preview.inputCurrency);
        if (bal > 0 && preview.inputAmount >= bal * 0.45) return true;
      }
      return false;
    }

    // Buduje SVG łuk koła wygranej od góry (0°) zgodnie z ruchem wskazówek zegara
    function buildWheelArcPath(pct) {
      const clamped = Math.max(0, Math.min(99.99, Number(pct) || 0));
      if (clamped <= 0) return '';
      const r = 102;
      const cx = 122;
      const cy = 122;
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + (clamped / 100) * Math.PI * 2;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = clamped > 50 ? 1 : 0;
      return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
    }

    function renderArena() {
      const arena = rootEl && rootEl.querySelector('#vupArena');
      const ctrlBar = rootEl && rootEl.querySelector('#vupRollBar');
      const warnBox = rootEl && rootEl.querySelector('#vupWarnHost');
      if (!arena || !ctrlBar) return;

      const prev = getPreview();
      const valid = Boolean(prev && prev.valid);
      const displayPct = valid ? prev.chancePct : 0;

      // Lewy slot (wkład)
      let leftHtml = '';
      if (inputMode === 'item' && inputUid) {
        const it = V.Inventory.getEnrichedItem(inputUid);
        if (it) {
          const rCol = it.rarityDef ? it.rarityDef.color : '#94a3b8';
          leftHtml = `
            <div class="vup-slot is-filled" style="--slot-col:${rCol};">
              <div class="v-card-badges" style="justify-content:center;">
                ${it.isMega ? `<span class="v-tag v-tag-mega">MEGA</span>` : `<span class="v-tag" style="color:${rCol};border-color:${rCol};">${V.escapeHtml(V.t(`rarity.${it.rarity}`))}</span>`}
                ${it.finish !== 'standard' ? `<span class="v-tag v-tag-finish-${it.finish}">${V.escapeHtml(V.t(`finish.${it.finish}`))}</span>` : ''}
              </div>
              <div class="vup-slot-art">${V.Art ? V.Art.renderItemArt(it, { rarityColor: rCol, finish: it.finish }) : ''}</div>
              <strong style="font-size:0.86rem;line-height:1.2;">${V.escapeHtml(it.name)}</strong>
              <span style="font-size:0.78rem;color:var(--c-mc);font-weight:800;">≈ ${V.formatNumber(it.valueMc)} MC</span>
            </div>
          `;
        }
      } else if (inputMode === 'currency') {
        const amt = Math.max(0, Math.floor(Number(inputAmount) || 0));
        const cDef = V.Catalog.CURRENCIES[inputCurrency];
        const col = cDef ? cDef.color : '#fbbf24';
        leftHtml = `
          <div class="vup-slot is-filled" style="--slot-col:${col};">
            <div style="width:68px;height:68px;border-radius:50%;border:2.5px solid ${col};background:rgba(7,10,16,0.85);display:grid;place-items:center;font-size:1.8rem;color:${col};">${V.escapeHtml(cDef ? cDef.icon : '●')}</div>
            <strong style="font-size:1.22rem;color:${col};font-variant-numeric:tabular-nums;">${V.formatNumber(amt)} ${V.escapeHtml(V.t(`currency.${inputCurrency}.short`))}</strong>
            <span style="font-size:0.76rem;color:var(--v-text-muted);">≈ ${V.formatNumber(V.Economy.toMcValue(inputCurrency, amt))} MC</span>
          </div>
        `;
      }
      if (!leftHtml) {
        leftHtml = `<div class="vup-slot"><span style="font-size:0.82rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('up.pickBothHint'))}</span></div>`;
      }

      // Prawy slot (cel)
      let rightHtml = '';
      if (targetItemId) {
        const def = V.Catalog.getItem(targetItemId);
        if (def) {
          const rCol = (V.Catalog.RARITIES[def.rarity] && V.Catalog.RARITIES[def.rarity].color) || '#38bdf8';
          const estMc = estimateTargetMc(def, targetFinish);
          rightHtml = `
            <div class="vup-slot is-filled" style="--slot-col:${rCol};">
              <div class="v-card-badges" style="justify-content:center;">
                ${def.isMega ? `<span class="v-tag v-tag-mega">MEGA</span>` : `<span class="v-tag" style="color:${rCol};border-color:${rCol};">${V.escapeHtml(V.t(`rarity.${def.rarity}`))}</span>`}
                ${targetFinish !== 'standard' ? `<span class="v-tag v-tag-finish-${targetFinish}">${V.escapeHtml(V.t(`finish.${targetFinish}`))}</span>` : ''}
              </div>
              <div class="vup-slot-art">${V.Art ? V.Art.renderItemArt(def, { rarityColor: rCol, finish: targetFinish }) : ''}</div>
              <strong style="font-size:0.86rem;line-height:1.2;">${V.escapeHtml(V.pick(def.name))}</strong>
              <span style="font-size:0.78rem;color:var(--c-mc);font-weight:800;">≈ ${V.formatNumber(estMc)} MC</span>
            </div>
          `;
        }
      }
      if (!rightHtml) {
        rightHtml = `<div class="vup-slot"><span style="font-size:0.82rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('up.noTargets'))}</span></div>`;
      }

      const arcPath = buildWheelArcPath(displayPct);
      const centerColor = !valid ? 'var(--v-text-muted)' : (displayPct >= 50 ? 'var(--v-ok)' : (displayPct >= 25 ? 'var(--v-warn)' : 'var(--v-danger)'));

      const initialAngle = lastResult && !isSpinning ? ((lastResult.roll / 100) * 360) : 0;
      const rollLabel = lastResult && !isSpinning ? `roll: ${lastResult.roll.toFixed(2)}` : '0.00 – 99.99';

      arena.innerHTML = `
        ${leftHtml}
        <div class="vup-wheel-box">
          <svg class="vup-wheel-svg" viewBox="0 0 244 244" aria-hidden="true">
            <circle cx="122" cy="122" r="102" fill="none" stroke="rgba(248,113,113,0.22)" stroke-width="20" />
            ${arcPath ? `<path d="${arcPath}" fill="none" stroke="#34d399" stroke-width="20" stroke-linecap="butt" />` : ''}
            <circle cx="122" cy="122" r="91" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
            <circle cx="122" cy="122" r="113" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1" />
          </svg>
          <div class="vup-pointer-rotor" id="vupRotor" style="transform:rotate(${initialAngle.toFixed(2)}deg);">
            <div class="vup-pointer-tip"></div>
          </div>
          <div class="vup-wheel-center">
            <span style="font-size:0.62rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--v-text-muted);">${V.escapeHtml(V.t('up.chanceLabel'))}</span>
            <div class="vup-chance-big" style="color:${centerColor};">${valid ? `${displayPct.toFixed(2)}%` : '—'}</div>
            <div class="vup-mult-tag">${valid ? `${prev.multiplier.toFixed(2)}×` : ''}</div>
            <div class="vup-roll-tag" id="vupRollReadout">${V.escapeHtml(rollLabel)}</div>
          </div>
        </div>
        ${rightHtml}
      `;

      // Ostrzeżenie dla MEGA
      if (warnBox) {
        if (valid && prev.inputItem && prev.inputItem.isMega) {
          warnBox.innerHTML = `<div class="vup-banner is-warn">${V.escapeHtml(V.t('up.megaWarn'))}</div>`;
        } else {
          warnBox.innerHTML = '';
        }
      }

      // Pasek stabilizatora i przycisk losowania
      const canRoll = valid && prev.affordable && !isSpinning && !V.State.isTabLocked();
      const reqHold = canRoll && shouldRequireHold(prev);
      const stabCost = valid ? prev.stabilizerCostSh : 0;
      const canStab = valid && V.Economy.canAfford('SH', stabCost);

      ctrlBar.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;width:100%;">
          ${valid ? `
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.8rem;color:${canStab ? 'var(--c-sh)' : 'var(--v-text-muted)'};cursor:${canStab ? 'pointer' : 'not-allowed'};padding:7px 12px;border-radius:9px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.3);">
              <input type="checkbox" id="vupStabChk" ${useStabilizer ? 'checked' : ''} ${isSpinning ? 'disabled' : ''} style="accent-color:var(--c-sh);" />
              <span>${V.escapeHtml(canStab ? V.t('up.stabilizerLabel', { cost: V.formatNumber(stabCost) }) : V.t('up.stabilizerLack', { cost: V.formatNumber(stabCost) }))}</span>
            </label>
            <span class="v-tag" style="color:var(--c-sh);">${V.escapeHtml(V.t('up.failReturn'))}: +${V.formatNumber(prev.failShards)} SH</span>
          ` : ''}
        </div>
        <button type="button"
          class="v-btn ${reqHold ? 'v-btn-danger v-hold-btn' : 'v-btn-accent'}"
          id="vupRollBtn"
          style="min-width:240px;padding:13px 22px;font-size:0.95rem;"
          ${reqHold ? 'data-hold-ms="950"' : ''}
          ${canRoll ? '' : 'disabled'}>
          <span>${V.escapeHtml(isSpinning ? V.t('up.rolling') : (valid ? V.t(reqHold ? 'up.btnRollHold' : 'up.btnRoll', { pct: displayPct.toFixed(2) }) : V.t('up.pickBothHint')))}</span>
        </button>
      `;
    }

    function renderResultArea() {
      const host = rootEl && rootEl.querySelector('#vupResultHost');
      if (!host) return;
      if (isSpinning || !lastResult) {
        host.innerHTML = '';
        return;
      }

      if (!lastResult.won) {
        host.innerHTML = `
          <div class="vup-banner is-lose">
            ${V.escapeHtml(V.t('up.loseBanner', {
              roll: lastResult.roll.toFixed(2),
              chance: lastResult.chancePct.toFixed(2),
              sh: V.formatNumber(lastResult.shardsRecovered)
            }))}
          </div>
        `;
        return;
      }

      const orig = lastResult.reward;
      const live = lastResultAction ? null : V.Inventory.getEnrichedItem(orig.uid);
      const display = live || orig;
      let overlay = '';
      if (lastResultAction === 'sold') overlay = `<div class="vup-overlay-status">${V.escapeHtml(V.t('up.soldTag'))}</div>`;
      else if (lastResultAction === 'salvaged') overlay = `<div class="vup-overlay-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('up.salvagedTag'))}</div>`;
      else if (!live) overlay = `<div class="vup-overlay-status">${V.escapeHtml(V.t('up.soldTag'))}</div>`;

      host.innerHTML = `
        <div class="vup-banner is-win" style="margin-bottom:10px;">
          ${V.escapeHtml(V.t('up.winBanner', {
            roll: lastResult.roll.toFixed(2),
            chance: lastResult.chancePct.toFixed(2),
            name: orig.name
          }))}
        </div>
        <div class="vup-reward-wrap">
          ${lastResult.newlyDiscovered ? `<span class="vup-new-badge">${V.escapeHtml(V.t('up.newTag'))}</span>` : ''}
          ${V.UI.renderItemCard(display, {
            showActions: Boolean(live),
            showLock: Boolean(live),
            clickableDetail: Boolean(live)
          })}
          ${overlay}
        </div>
        ${live && !live.locked ? `
          <div class="v-btn-row" style="justify-content:center;margin-top:10px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vupUseAgainBtn">
              ▲ ${V.escapeHtml(V.t('up.useAgain'))}
            </button>
          </div>
        ` : ''}
      `;
    }

    function renderInputPicker() {
      const box = rootEl && rootEl.querySelector('#vupInputPane');
      if (!box) return;

      const modeSeg = `
        <div class="v-seg" style="width:100%;">
          <button type="button" class="v-seg-btn ${inputMode === 'item' ? 'active' : ''}" data-vup-mode="item" style="flex:1;" ${isSpinning ? 'disabled' : ''}>${V.escapeHtml(V.t('up.modeItem'))}</button>
          <button type="button" class="v-seg-btn ${inputMode === 'currency' ? 'active' : ''}" data-vup-mode="currency" style="flex:1;" ${isSpinning ? 'disabled' : ''}>${V.escapeHtml(V.t('up.modeCurrency'))}</button>
        </div>
      `;

      let bodyHtml = '';
      if (inputMode === 'item') {
        const unlocked = V.Inventory.getItems({ unlockedOnly: true, sort: 'value_desc' });
        if (!unlocked.length) {
          bodyHtml = `<div class="v-empty">${V.escapeHtml(V.t('up.noItems'))}</div>`;
        } else {
          bodyHtml = `
            <div class="vup-picker-grid">
              ${unlocked.slice(0, 80).map((it) => {
                const rCol = it.rarityDef ? it.rarityDef.color : '#94a3b8';
                const active = it.uid === inputUid;
                const svg = V.Art ? V.Art.renderItemArt(it, { rarityColor: rCol, finish: it.finish }) : '';
                return `
                  <button type="button" class="vup-pick ${active ? 'active' : ''}" data-vup-inuid="${V.escapeHtml(it.uid)}" style="--r-col:${rCol};" ${isSpinning ? 'disabled' : ''}>
                    <div class="vup-pick-art">${svg}</div>
                    <div class="vup-pick-name" title="${V.escapeHtml(it.name)}">${V.escapeHtml(it.name)}</div>
                    <div class="vup-pick-foot">
                      <span style="color:${it.isMega ? '#fde047' : rCol};">${it.isMega ? 'MEGA' : `F:${it.float.toFixed(2)}`}</span>
                      <span style="color:var(--c-mc);">${V.formatCompact(it.valueMc)} MC</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          `;
        }
      } else {
        const bal = V.Economy.getBalance(inputCurrency);
        const minA = MIN_CUR_AMOUNT[inputCurrency] || 1;
        const curBtns = ALLOWED_CURRENCIES.map((code) => {
          const active = code === inputCurrency;
          const cDef = V.Catalog.CURRENCIES[code];
          return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vup-incur="${code}" style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${isSpinning ? 'disabled' : ''}>${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
        }).join('');

        bodyHtml = `
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--v-text-muted);">
              <span>${V.escapeHtml(V.t('up.currencyLabel'))}</span>
              <span>${V.formatNumber(bal)} ${V.escapeHtml(V.t(`currency.${inputCurrency}.short`))}</span>
            </div>
            <div class="v-seg" style="width:100%;">${curBtns}</div>
            <input type="number" id="vupAmountInp" class="v-input" min="${minA}" step="1" value="${inputAmount}" ${isSpinning ? 'disabled' : ''} />
            <div class="v-btn-row" style="gap:5px;">
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vup-amtmod="half" style="flex:1;" ${isSpinning ? 'disabled' : ''}>½</button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vup-amtmod="double" style="flex:1;" ${isSpinning ? 'disabled' : ''}>2×</button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vup-amtmod="q25" style="flex:1;" ${isSpinning ? 'disabled' : ''}>25%</button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vup-amtmod="max" style="flex:1;" ${isSpinning ? 'disabled' : ''}>MAX</button>
            </div>
          </div>
        `;
      }

      box.innerHTML = `
        <div class="v-box-head">
          <span class="v-box-label">${V.escapeHtml(V.t('up.inputTitle'))}</span>
        </div>
        ${modeSeg}
        ${bodyHtml}
      `;
    }

    function renderTargetPicker() {
      const grid = rootEl && rootEl.querySelector('#vupTargetGrid');
      const cntEl = rootEl && rootEl.querySelector('#vupTargetCount');
      const rarEl = rootEl && rootEl.querySelector('#vupTargetRarityChips');
      if (!grid) return;

      if (rarEl) {
        const rarList = ['all', ...V.Catalog.ALL_RARITY_ORDER];
        rarEl.innerHTML = rarList.map((r) => {
          const col = r !== 'all' && V.Catalog.RARITIES[r] ? V.Catalog.RARITIES[r].color : null;
          const active = targetRarityFilter === r;
          return `<button type="button" class="v-chip ${active ? 'active' : ''}" data-vup-trar="${r}" style="${!active && col ? `color:${col};border-color:${col}44;` : ''}">${V.escapeHtml(r === 'all' ? V.t('up.filterAll') : V.t(`rarity.${r}`))}</button>`;
        }).join('');
      }

      const eligible = getEligibleTargets();
      if (cntEl) cntEl.textContent = V.t('up.targetCount', { n: eligible.length });

      if (!eligible.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('up.noTargets'))}</div>`;
        return;
      }

      grid.innerHTML = eligible.slice(0, 72).map(({ def, targetMc, baseChancePct }) => {
        const rCol = (V.Catalog.RARITIES[def.rarity] && V.Catalog.RARITIES[def.rarity].color) || '#94a3b8';
        const active = def.id === targetItemId;
        const svg = V.Art ? V.Art.renderItemArt(def, { rarityColor: rCol, finish: targetFinish }) : '';
        return `
          <button type="button" class="vup-pick ${active ? 'active' : ''}" data-vup-tid="${V.escapeHtml(def.id)}" style="--r-col:${rCol};" ${isSpinning ? 'disabled' : ''}>
            <div class="vup-pick-art">${svg}</div>
            <div class="vup-pick-name" title="${V.escapeHtml(V.pick(def.name))}">${V.escapeHtml(V.pick(def.name))}</div>
            <div class="vup-pick-foot">
              <span style="color:${baseChancePct >= 50 ? 'var(--v-ok)' : (baseChancePct >= 20 ? 'var(--v-warn)' : 'var(--v-danger)')};">${baseChancePct > 0 ? `${baseChancePct.toFixed(1)}%` : '—'}</span>
              <span style="color:var(--c-mc);">${V.formatCompact(targetMc)} MC</span>
            </div>
          </button>
        `;
      }).join('');
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vupRecentList');
      if (!list) return;
      if (!recentRolls.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('up.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentRolls.map((r) => (
        `<span class="vup-pill ${r.won ? 'is-win' : 'is-lose'}">${r.won ? 'WIN' : 'MISS'} ${r.roll.toFixed(2)} / ${r.chancePct.toFixed(1)}%</span>`
      )).join('');
    }

    function executeRoll() {
      if (isSpinning || V.isBusy()) return;
      const prev = getPreview();
      if (!prev.valid || !prev.affordable) {
        V.toast(V.errorMessage(prev.errorCode || 'INVALID_TARGET', prev), 'error');
        return;
      }

      const opts = {
        targetItemId,
        targetFinish,
        useStabilizer
      };
      if (inputMode === 'item') opts.inputUid = inputUid;
      else {
        opts.inputCurrency = inputCurrency;
        opts.inputAmount = Math.max(0, Math.floor(Number(inputAmount) || 0));
      }

      const res = V.Inventory.executeUpgrade(opts);
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      recentRolls.unshift({ won: res.won, roll: res.roll, chancePct: res.chancePct });
      if (recentRolls.length > 14) recentRolls.pop();

      lastResultAction = null;
      const animLevel = V.Fx && V.Fx.getAnimLevel ? V.Fx.getAnimLevel() : 'full';

      if (animLevel === 'off') {
        lastResult = res;
        ensureValidSelections();
        renderArena();
        renderResultArea();
        renderInputPicker();
        renderTargetPicker();
        renderRecent();
        playOutcomeFeedback(res);
        return;
      }

      if (!V.acquireLock('upgrader', 5000)) {
        lastResult = res;
        ensureValidSelections();
        renderAll();
        playOutcomeFeedback(res);
        return;
      }

      isSpinning = true;
      lastResult = null;
      renderResultArea();

      const btn = rootEl && rootEl.querySelector('#vupRollBtn');
      if (btn) {
        btn.disabled = true;
        const sp = btn.querySelector('span');
        if (sp) sp.textContent = V.t('up.rolling');
      }

      const rotor = rootEl && rootEl.querySelector('#vupRotor');
      const readout = rootEl && rootEl.querySelector('#vupRollReadout');
      if (readout) readout.textContent = '...';

      const durationMs = animLevel === 'medium' ? 1400 : 2800;
      const extraSpins = animLevel === 'medium' ? 2 : 5;
      const targetAngle = extraSpins * 360 + (res.roll / 100) * 360;

      if (rotor) {
        rotor.style.transition = 'none';
        rotor.style.transform = 'rotate(0deg)';
        // Wymuszenie reflow przed startem płynnego obrotu
        void rotor.offsetWidth;
        rotor.style.transition = `transform ${durationMs}ms cubic-bezier(0.12, 0.85, 0.16, 1)`;
        rotor.style.transform = `rotate(${targetAngle.toFixed(2)}deg)`;
      }

      if (V.Audio && typeof V.Audio.playReelTick === 'function') V.Audio.playReelTick();
      else if (V.Audio) V.Audio.playClick();

      clearSpinTimer();
      spinTimer = setTimeout(() => {
        spinTimer = null;
        isSpinning = false;
        V.releaseLock('upgrader');
        lastResult = res;
        ensureValidSelections();
        renderArena();
        renderResultArea();
        renderInputPicker();
        renderTargetPicker();
        renderRecent();
        playOutcomeFeedback(res);
      }, durationMs + 100);
    }

    function playOutcomeFeedback(res) {
      const stage = rootEl && rootEl.querySelector('#vupStage');
      if (res.won && res.reward) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop(res.reward.rarity, res.reward.finish);
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity(res.reward.rarity, res.reward.finish, stage);
      } else {
        if (V.Audio && V.Audio.playError) V.Audio.playError();
        if (V.Fx && V.Fx.shake) V.Fx.shake(stage, 'soft');
      }
    }

    function renderAll() {
      ensureValidSelections();
      renderArena();
      renderResultArea();
      renderInputPicker();
      renderTargetPicker();
      renderRecent();
    }

    function renderLayout() {
      if (!rootEl) return;

      const finishOpts = V.Catalog.FINISHES.map((f) => (
        `<option value="${f.id}" ${targetFinish === f.id ? 'selected' : ''}>${V.escapeHtml(V.t(`finish.${f.id}`))} (${f.mult}×)</option>`
      )).join('');

      rootEl.innerHTML = `
        <div class="v-stage" id="vupStage" style="align-items:stretch;gap:14px;">
          <div class="vup-arena" id="vupArena"></div>
          <div id="vupWarnHost"></div>
          <div id="vupRollBar" style="display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;"></div>
          <div id="vupResultHost" style="width:100%;"></div>
        </div>

        <div class="v-grid-2">
          <div class="v-box" id="vupInputPane"></div>

          <div class="v-box">
            <div class="v-box-head">
              <span class="v-box-label">${V.escapeHtml(V.t('up.pickTargetTitle'))}</span>
              <span id="vupTargetCount" style="font-size:0.72rem;color:var(--v-text-muted);font-variant-numeric:tabular-nums;"></span>
            </div>
            <div class="v-toolbar">
              <div class="v-seg" id="vupTargetKindSeg">
                <button type="button" class="v-seg-btn ${targetKindFilter === 'all' ? 'active' : ''}" data-vup-tkind="all">${V.escapeHtml(V.t('up.filterAll'))}</button>
                <button type="button" class="v-seg-btn ${targetKindFilter === 'item' ? 'active' : ''}" data-vup-tkind="item">${V.escapeHtml(V.t('up.filterItem'))}</button>
                <button type="button" class="v-seg-btn ${targetKindFilter === 'card' ? 'active' : ''}" data-vup-tkind="card">${V.escapeHtml(V.t('up.filterCard'))}</button>
                <button type="button" class="v-seg-btn ${targetKindFilter === 'mega' ? 'active' : ''}" data-vup-tkind="mega">${V.escapeHtml(V.t('up.filterMega'))}</button>
              </div>
              <select id="vupFinishSel" class="v-select" style="width:auto;min-width:145px;" aria-label="${V.escapeHtml(V.t('up.finishLabel'))}">${finishOpts}</select>
            </div>
            <input type="search" id="vupTargetSearch" class="v-input" placeholder="${V.escapeHtml(V.t('up.searchPh'))}" value="${V.escapeHtml(targetSearch)}" />
            <div class="v-filter-chips" id="vupTargetRarityChips"></div>
            <div class="vup-picker-grid" id="vupTargetGrid"></div>
          </div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('up.recentTitle'))}</span>
          </div>
          <div class="vup-recent-list" id="vupRecentList"></div>
        </div>
      `;

      renderAll();
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const stage = rootEl.querySelector('#vupStage');
      if (stage) {
        stage.addEventListener('click', (e) => {
          const rBtn = e.target.closest('#vupRollBtn');
          if (rBtn && !rBtn.disabled && !rBtn.hasAttribute('data-hold-ms')) {
            executeRoll();
            return;
          }
          if (e.target.closest('#vupUseAgainBtn') && lastResult && lastResult.reward) {
            inputMode = 'item';
            inputUid = lastResult.reward.uid;
            lastResult = null;
            lastResultAction = null;
            if (V.Audio) V.Audio.playClick();
            renderAll();
            return;
          }
          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const r = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (r.ok) { if (V.Audio) V.Audio.playLock(r.locked); renderResultArea(); renderInputPicker(); }
            return;
          }
          const sellBtn = e.target.closest('[data-item-sell]');
          if (sellBtn && !sellBtn.disabled) {
            e.stopPropagation();
            const r = V.Inventory.sellItem(sellBtn.dataset.itemSell);
            if (r.ok) {
              lastResultAction = 'sold';
              if (V.Audio) V.Audio.playSell();
              V.toast(V.t('profile.sold', { amount: V.UI.formatCurrencyMapPlain(r.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
              renderResultArea();
              renderInputPicker();
            } else { V.toast(V.errorMessage(r.errorCode, r), 'error'); }
            return;
          }
          const salvBtn = e.target.closest('[data-item-salvage]');
          if (salvBtn && !salvBtn.disabled) {
            e.stopPropagation();
            const r = V.Inventory.salvageItem(salvBtn.dataset.itemSalvage);
            if (r.ok) {
              lastResultAction = 'salvaged';
              if (V.Audio) V.Audio.playSalvage();
              V.toast(V.t('profile.salvaged', { amount: V.formatNumber(r.shards) }), 'ok');
              renderResultArea();
              renderInputPicker();
            } else { V.toast(V.errorMessage(r.errorCode, r), 'error'); }
            return;
          }
          const card = e.target.closest('[data-item-detail]');
          if (card) V.UI.openItemDetailModal(card.dataset.itemDetail);
        });

        stage.addEventListener('vault:holdconfirm', (e) => {
          const rBtn = e.target.closest('#vupRollBtn');
          if (rBtn && !rBtn.disabled) executeRoll();
        });

        stage.addEventListener('change', (e) => {
          if (e.target && e.target.id === 'vupStabChk') {
            useStabilizer = e.target.checked;
            if (V.Audio && V.Audio.playToggle) V.Audio.playToggle(useStabilizer);
            renderArena();
          }
        });
      }

      const inpPane = rootEl.querySelector('#vupInputPane');
      if (inpPane) {
        inpPane.addEventListener('click', (e) => {
          if (isSpinning) return;
          const mBtn = e.target.closest('[data-vup-mode]');
          if (mBtn) {
            inputMode = mBtn.dataset.vupMode;
            if (V.Audio) V.Audio.playTab();
            renderAll();
            return;
          }
          const uidBtn = e.target.closest('[data-vup-inuid]');
          if (uidBtn) {
            inputUid = uidBtn.dataset.vupInuid;
            if (V.Audio) V.Audio.playClick();
            ensureValidSelections();
            renderArena();
            renderInputPicker();
            renderTargetPicker();
            return;
          }
          const cBtn = e.target.closest('[data-vup-incur]');
          if (cBtn) {
            inputCurrency = cBtn.dataset.vupIncur;
            const minA = MIN_CUR_AMOUNT[inputCurrency] || 1;
            const bal = V.Economy.getBalance(inputCurrency);
            inputAmount = Math.max(minA, Math.min(bal || minA, inputCurrency === 'MC' ? 100 : 1));
            if (V.Audio) V.Audio.playClick();
            renderAll();
            return;
          }
          const modBtn = e.target.closest('[data-vup-amtmod]');
          if (modBtn) {
            const bal = V.Economy.getBalance(inputCurrency);
            const minA = MIN_CUR_AMOUNT[inputCurrency] || 1;
            const act = modBtn.dataset.vupAmtmod;
            if (act === 'half') inputAmount = Math.max(minA, Math.floor(inputAmount / 2));
            else if (act === 'double') inputAmount = Math.max(minA, Math.min(bal || minA, inputAmount * 2));
            else if (act === 'q25') inputAmount = Math.max(minA, Math.floor(bal * 0.25));
            else if (act === 'max') inputAmount = Math.max(minA, bal);
            if (V.Audio) V.Audio.playClick();
            renderAll();
          }
        });

        inpPane.addEventListener('input', (e) => {
          if (isSpinning || !e.target || e.target.id !== 'vupAmountInp') return;
          inputAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
          ensureValidSelections();
          renderArena();
          renderTargetPicker();
        });
      }

      const tkSeg = rootEl.querySelector('#vupTargetKindSeg');
      if (tkSeg) {
        tkSeg.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vup-tkind]');
          if (!b || isSpinning) return;
          targetKindFilter = b.dataset.vupTkind;
          tkSeg.querySelectorAll('[data-vup-tkind]').forEach((el) => el.classList.toggle('active', el.dataset.vupTkind === targetKindFilter));
          if (V.Audio) V.Audio.playClick();
          ensureValidSelections();
          renderArena();
          renderTargetPicker();
        });
      }

      const finSel = rootEl.querySelector('#vupFinishSel');
      if (finSel) {
        finSel.addEventListener('change', () => {
          if (isSpinning) return;
          targetFinish = finSel.value;
          if (V.Audio) V.Audio.playClick();
          ensureValidSelections();
          renderArena();
          renderTargetPicker();
        });
      }

      const srch = rootEl.querySelector('#vupTargetSearch');
      if (srch) {
        srch.addEventListener('input', () => {
          targetSearch = srch.value;
          clearTimeout(searchTimer);
          searchTimer = setTimeout(() => {
            if (!isSpinning) renderTargetPicker();
          }, 120);
        });
      }

      const rarChips = rootEl.querySelector('#vupTargetRarityChips');
      if (rarChips) {
        rarChips.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vup-trar]');
          if (!b || isSpinning) return;
          targetRarityFilter = b.dataset.vupTrar;
          if (V.Audio) V.Audio.playClick();
          ensureValidSelections();
          renderArena();
          renderTargetPicker();
        });
      }

      const tGrid = rootEl.querySelector('#vupTargetGrid');
      if (tGrid) {
        tGrid.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vup-tid]');
          if (!b || isSpinning) return;
          targetItemId = b.dataset.vupTid;
          if (V.Audio) V.Audio.playClick();
          renderArena();
          renderTargetPicker();
        });
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();
      lastResult = null;
      lastResultAction = null;
      renderLayout();

      const refreshSafe = () => {
        if (isSpinning) return;
        ensureValidSelections();
        renderArena();
        renderInputPicker();
        renderTargetPicker();
      };
      unsubs.push(V.on('economy:balance', () => {
        if (!isSpinning) renderArena();
      }));
      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastResult && lastResult.reward && Array.isArray(soldItems)) {
          if (soldItems.some((it) => it.uid === lastResult.reward.uid)) lastResultAction = 'sold';
          renderResultArea();
        }
        refreshSafe();
      }));
      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastResult && lastResult.reward && Array.isArray(salvagedItems)) {
          if (salvagedItems.some((it) => it.uid === lastResult.reward.uid)) lastResultAction = 'salvaged';
          renderResultArea();
        }
        refreshSafe();
      }));
      unsubs.push(V.on('inventory:locked', refreshSafe));
    }

    function unmount() {
      clearSpinTimer();
      clearTimeout(searchTimer);
      if (isSpinning) {
        isSpinning = false;
        V.releaseLock('upgrader');
      }
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || isSpinning) return;
      renderLayout();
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
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(UPGRADER_DICT).forEach((lang) => vault.I18n.registerDict(lang, UPGRADER_DICT[lang]));
    vault.registerGame(createUpgraderModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
