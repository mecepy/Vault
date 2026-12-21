/* ==========================================================================
   MECEPY VAULT v2 — Moduł Kontraktów Trade-Up (5 -> 1 poziom wyżej, SVG)
   Rejestracja: window.MecepyVault.registerGame({ id: 'contracts', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const CONTRACTS_DICT = {
    pl: {
      'ct.rarityLabel': 'Wybierz rzadkość wkładu (5 → 1 poziom wyżej)',
      'ct.slotsTitle': 'Sloty kontraktu ({n} / 5)',
      'ct.btnAutoFill': 'Auto-dobierz 5 najtańszych',
      'ct.btnClear': 'Wyczyść',
      'ct.emptySlot': 'Slot {i}',
      'ct.avgFloat': 'Średni Float wkładu: {val}',
      'ct.btnHoldSign': 'Przytrzymaj, aby podpisać kontrakt ({from} → {to})',
      'ct.btnNeedMore': 'Dodaj jeszcze {left} obiekt(ów)',
      'ct.signing': 'Trwa realizacja kontraktu...',
      'ct.resultTitle': 'Wynik kontraktu Trade-Up!',
      'ct.outcomesTitle': 'Możliwe wyniki ({to})',
      'ct.outcomesHint': 'Wybierz 5 odblokowanych obiektów (bez MEGA), aby zobaczyć dokładne szanse %.',
      'ct.pickerTitle': 'Dostępne obiekty ({n})',
      'ct.filterAll': 'Wszystkie',
      'ct.filterItem': 'Tylko rudy',
      'ct.filterCard': 'Tylko karty',
      'ct.sortCheapest': 'Od najtańszych',
      'ct.sortFloat': 'Od najczystszych (Float)',
      'ct.sortNewest': 'Najnowsze',
      'ct.emptyPicker': 'Brak wystarczających odblokowanych obiektów tej rzadkości (bez MEGA).',
      'ct.notEnoughAuto': 'Masz tylko {n} odblokowanych sztuk tej rzadkości — potrzeba 5.',
      'ct.newTag': 'NOWE',
      'ct.soldTag': 'Sprzedano',
      'ct.salvagedTag': 'Rozłożono'
    },
    en: {
      'ct.rarityLabel': 'Input rarity (5 → 1 tier higher)',
      'ct.slotsTitle': 'Contract slots ({n} / 5)',
      'ct.btnAutoFill': 'Auto-fill 5 cheapest',
      'ct.btnClear': 'Clear',
      'ct.emptySlot': 'Slot {i}',
      'ct.avgFloat': 'Avg input Float: {val}',
      'ct.btnHoldSign': 'Hold to sign contract ({from} → {to})',
      'ct.btnNeedMore': 'Add {left} more asset(s)',
      'ct.signing': 'Executing trade-up contract...',
      'ct.resultTitle': 'Trade-Up result!',
      'ct.outcomesTitle': 'Possible outcomes ({to})',
      'ct.outcomesHint': 'Select 5 unlocked non-MEGA assets to calculate exact % odds.',
      'ct.pickerTitle': 'Available assets ({n})',
      'ct.filterAll': 'All',
      'ct.filterItem': 'Ores only',
      'ct.filterCard': 'Cards only',
      'ct.sortCheapest': 'Cheapest first',
      'ct.sortFloat': 'Highest purity (Float)',
      'ct.sortNewest': 'Newest',
      'ct.emptyPicker': 'No unlocked non-MEGA assets of this rarity in your backpack.',
      'ct.notEnoughAuto': 'Only {n} unlocked items available for this rarity — 5 required.',
      'ct.newTag': 'NEW',
      'ct.soldTag': 'Sold',
      'ct.salvagedTag': 'Salvaged'
    },
    es: {
      'ct.rarityLabel': 'Rareza de entrada (5 → 1 nivel superior)',
      'ct.slotsTitle': 'Casillas del contrato ({n} / 5)',
      'ct.btnAutoFill': 'Auto-rellenar 5 más baratos',
      'ct.btnClear': 'Limpiar',
      'ct.emptySlot': 'Casilla {i}',
      'ct.avgFloat': 'Float medio: {val}',
      'ct.btnHoldSign': 'Mantén para firmar ({from} → {to})',
      'ct.btnNeedMore': 'Añade {left} objeto(s) más',
      'ct.signing': 'Ejecutando contrato...',
      'ct.resultTitle': '¡Resultado del contrato!',
      'ct.outcomesTitle': 'Resultados posibles ({to})',
      'ct.outcomesHint': 'Elige 5 objetos desbloqueados (no MEGA) para ver los % exactos.',
      'ct.pickerTitle': 'Objetos disponibles ({n})',
      'ct.filterAll': 'Todos',
      'ct.filterItem': 'Solo minerales',
      'ct.filterCard': 'Solo cartas',
      'ct.sortCheapest': 'Más baratos',
      'ct.sortFloat': 'Mayor pureza (Float)',
      'ct.sortNewest': 'Más recientes',
      'ct.emptyPicker': 'No hay objetos desbloqueados (no MEGA) de esta rareza.',
      'ct.notEnoughAuto': 'Solo tienes {n} desbloqueados — se necesitan 5.',
      'ct.newTag': 'NUEVO',
      'ct.soldTag': 'Vendido',
      'ct.salvagedTag': 'Desmontado'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModContractsStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModContractsStyles';
    style.textContent = `
      .vct-slots {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
      }
      .vct-slot {
        --r-col: #94a3b8;
        position: relative;
        min-height: 150px;
        padding: 8px;
        border-radius: 12px;
        background: rgba(8, 11, 18, 0.78);
        border: 1.5px dashed var(--v-border-strong);
        color: var(--v-text-muted);
        font-family: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        text-align: center;
        transition: border-color 0.16s ease, transform 0.14s var(--v-ease);
      }
      .vct-slot.is-filled {
        border-style: solid;
        border-color: var(--r-col);
        background: linear-gradient(170deg, #1b2234, #0d121d);
        color: var(--v-text);
      }
      .vct-slot.is-filled:hover {
        transform: translateY(-2px);
        border-color: var(--v-danger);
      }
      .vct-slot-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 7px;
        overflow: hidden;
      }
      .vct-slot-remove {
        position: absolute;
        top: 5px;
        right: 5px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: rgba(248, 113, 113, 0.22);
        border: 1px solid rgba(248, 113, 113, 0.5);
        color: #fecaca;
        font-size: 0.65rem;
        font-weight: 800;
        display: grid;
        place-items: center;
      }

      .vct-picker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(134px, 1fr));
        gap: 8px;
        max-height: 330px;
        overflow-y: auto;
        padding-right: 3px;
      }
      .vct-pick {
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
        transition: transform 0.14s var(--v-ease), border-color 0.15s ease;
      }
      .vct-pick:hover { transform: translateY(-2px); border-color: var(--r-col); }
      .vct-pick.is-picked {
        border-color: var(--v-ok);
        background: rgba(52, 211, 153, 0.11);
        box-shadow: 0 0 0 1px var(--v-ok);
      }
      .vct-pick-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 6px;
        overflow: hidden;
      }
      .vct-pick-check {
        position: absolute;
        top: 5px;
        right: 5px;
        width: 19px;
        height: 19px;
        border-radius: 50%;
        background: var(--v-ok);
        color: #05130d;
        font-size: 0.7rem;
        font-weight: 800;
        display: grid;
        place-items: center;
      }

      .vct-outcomes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
        gap: 8px;
      }
      .vct-out-card {
        --r-col: #38bdf8;
        padding: 8px;
        border-radius: 10px;
        background: rgba(8, 11, 18, 0.86);
        border: 1px solid var(--v-border);
        border-top: 2.5px solid var(--r-col);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .vct-signing {
        width: 100%;
        padding: 16px;
        border-radius: 12px;
        background: rgba(56, 189, 248, 0.08);
        border: 1px solid rgba(56, 189, 248, 0.42);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 9px;
      }
      .vct-sign-track {
        width: min(340px, 100%);
        height: 7px;
        border-radius: 999px;
        background: rgba(255,255,255,0.1);
        overflow: hidden;
      }
      .vct-sign-fill {
        height: 100%;
        background: linear-gradient(90deg, #38bdf8, #c084fc, #34d399);
        animation: vctFill 0.82s var(--v-ease) forwards;
      }
      @keyframes vctFill {
        from { width: 0%; }
        to { width: 100%; }
      }

      .vct-reward-wrap {
        position: relative;
        width: min(230px, 100%);
        margin: 0 auto;
      }
      .vct-new-badge {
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
      .vct-overlay-status {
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

      @media (max-width: 780px) {
        .vct-slots {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
        }
        .vct-slot { min-height: 120px; }
      }
      @media (max-width: 560px) {
        .vct-picker-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .vct-outcomes-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  function createContractsModule() {
    let V = null;
    let rootEl = null;

    const INPUT_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

    let selectedRarity = 'common';
    let selectedUids = [];
    let kindFilter = 'all'; // 'all' | 'item' | 'card'
    let pickerSort = 'value_asc';

    let isSigning = false;
    let signTimer = null;
    let lastResult = null;
    let lastResultAction = null;
    let unsubs = [];

    function clearSignTimer() {
      if (signTimer !== null) {
        clearTimeout(signTimer);
        signTimer = null;
      }
    }

    function getAvailablePool() {
      return V.Inventory.getItems({
        unlockedOnly: true,
        excludeMega: true,
        rarity: selectedRarity,
        kind: kindFilter,
        sort: pickerSort
      });
    }

    function pruneInvalidSelections() {
      const next = [];
      const seen = new Set();
      for (let i = 0; i < selectedUids.length; i++) {
        const uid = selectedUids[i];
        if (seen.has(uid)) continue;
        const it = V.Inventory.getEnrichedItem(uid);
        if (!it || it.locked || it.isMega || it.rarity !== selectedRarity) continue;
        seen.add(uid);
        next.push(uid);
      }
      selectedUids = next.slice(0, 5);
    }

    function getRarityCounts() {
      const counts = {};
      INPUT_RARITIES.forEach((r) => {
        counts[r] = V.Inventory.getItems({ unlockedOnly: true, excludeMega: true, rarity: r }).length;
      });
      return counts;
    }

    function autoFillCheapest() {
      if (isSigning) return;
      const all = V.Inventory.getItems({ unlockedOnly: true, excludeMega: true, rarity: selectedRarity, sort: 'value_asc' });
      const filtered = kindFilter === 'all' ? all : all.filter((it) => it.kind === kindFilter);

      let chosen = [];
      if (filtered.length >= 5) {
        chosen = filtered.slice(0, 5);
      } else {
        // Preferuje jednorodny typ jeśli dostępnych >= 5
        const ores = all.filter((it) => it.kind === 'item');
        const cards = all.filter((it) => it.kind === 'card');
        if (ores.length >= 5) chosen = ores.slice(0, 5);
        else if (cards.length >= 5) chosen = cards.slice(0, 5);
        else chosen = all.slice(0, 5);
      }

      if (chosen.length < 5) {
        V.toast(V.t('ct.notEnoughAuto', { n: chosen.length }), 'warn');
        selectedUids = chosen.map((it) => it.uid);
      } else {
        selectedUids = chosen.map((it) => it.uid);
        if (V.Audio) V.Audio.playClick();
      }
      renderAll();
    }

    function executeContract() {
      if (isSigning || V.isBusy()) return;
      if (selectedUids.length !== 5) return;

      const res = V.Inventory.executeContract(selectedUids.slice());
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      selectedUids = [];
      lastResult = null;
      lastResultAction = null;
      const animLevel = V.Fx && V.Fx.getAnimLevel ? V.Fx.getAnimLevel() : 'full';

      if (animLevel === 'off') {
        finalizeReveal(res);
        return;
      }

      if (!V.acquireLock('contracts', 4000)) {
        finalizeReveal(res);
        return;
      }

      isSigning = true;
      renderAll();
      if (V.Audio && typeof V.Audio.playForgeCharge === 'function') V.Audio.playForgeCharge();
      else if (V.Audio) V.Audio.playClick();

      clearSignTimer();
      signTimer = setTimeout(() => {
        signTimer = null;
        isSigning = false;
        V.releaseLock('contracts');
        finalizeReveal(res);
      }, animLevel === 'medium' ? 460 : 840);
    }

    function finalizeReveal(res) {
      lastResult = res;
      renderAll();
      const host = rootEl && rootEl.querySelector('#vctResultHost');
      if (res.reward) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop(res.reward.rarity, res.reward.finish);
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity(res.reward.rarity, res.reward.finish, host);
      }
    }

    function renderRarityBar() {
      const bar = rootEl && rootEl.querySelector('#vctRarityChips');
      if (!bar) return;
      const counts = getRarityCounts();
      bar.innerHTML = INPUT_RARITIES.map((r) => {
        const col = V.Catalog.RARITIES[r].color;
        const active = r === selectedRarity;
        return `
          <button type="button" class="v-chip ${active ? 'active' : ''}" data-vct-rar="${r}"
            style="${!active ? `color:${col};border-color:${col}55;` : ''}" ${isSigning ? 'disabled' : ''}>
            ${V.escapeHtml(V.t(`rarity.${r}`))} (${counts[r]})
          </button>
        `;
      }).join('');
    }

    function renderSlotsAndAction() {
      const host = rootEl && rootEl.querySelector('#vctSlotsWrap');
      const titleEl = rootEl && rootEl.querySelector('#vctSlotsTitle');
      if (!host) return;
      if (titleEl) titleEl.textContent = V.t('ct.slotsTitle', { n: selectedUids.length });

      const rDef = V.Catalog.RARITIES[selectedRarity];
      const nextRarity = rDef ? rDef.next : 'uncommon';

      let floatSum = 0;
      const slotHtml = [];
      for (let i = 0; i < 5; i++) {
        const uid = selectedUids[i];
        const it = uid ? V.Inventory.getEnrichedItem(uid) : null;
        if (!it) {
          slotHtml.push(`<div class="vct-slot">${V.escapeHtml(V.t('ct.emptySlot', { i: i + 1 }))}</div>`);
          continue;
        }
        floatSum += it.float;
        const col = it.rarityDef ? it.rarityDef.color : '#94a3b8';
        const svg = V.Art ? V.Art.renderItemArt(it, { rarityColor: col, finish: it.finish }) : '';
        slotHtml.push(`
          <button type="button" class="vct-slot is-filled" data-vct-rm="${V.escapeHtml(it.uid)}" style="--r-col:${col};" ${isSigning ? 'disabled' : ''}>
            <span class="vct-slot-remove" aria-hidden="true">×</span>
            <div class="vct-slot-art">${svg}</div>
            <div style="font-size:0.68rem;font-weight:700;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${V.escapeHtml(it.name)}</div>
            <div style="font-size:0.64rem;color:var(--v-text-muted);">F: ${it.float.toFixed(3)}</div>
          </button>
        `);
      }

      const avgTxt = selectedUids.length > 0
        ? V.t('ct.avgFloat', { val: (floatSum / selectedUids.length).toFixed(4) })
        : '';

      const ready = selectedUids.length === 5 && !isSigning && !V.State.isTabLocked();
      const left = Math.max(0, 5 - selectedUids.length);

      host.innerHTML = `
        <div class="vct-slots">${slotHtml.join('')}</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;width:100%;">
          <span style="font-size:0.76rem;color:var(--v-text-secondary);font-variant-numeric:tabular-nums;">${V.escapeHtml(avgTxt)}</span>
          <button type="button"
            class="v-btn ${ready ? 'v-btn-accent v-hold-btn' : 'v-btn-secondary'}"
            id="vctSignBtn"
            ${ready ? 'data-hold-ms="900"' : ''}
            ${ready ? '' : 'disabled'}>
            <span>${V.escapeHtml(ready
              ? V.t('ct.btnHoldSign', { from: V.t(`rarity.${selectedRarity}`), to: V.t(`rarity.${nextRarity}`) })
              : V.t('ct.btnNeedMore', { left }))}</span>
          </button>
        </div>
      `;
    }

    function renderResultArea() {
      const host = rootEl && rootEl.querySelector('#vctResultHost');
      if (!host) return;

      if (isSigning) {
        host.innerHTML = `
          <div class="vct-signing">
            <strong style="color:var(--v-accent);font-size:0.9rem;">${V.escapeHtml(V.t('ct.signing'))}</strong>
            <div class="vct-sign-track"><div class="vct-sign-fill"></div></div>
          </div>
        `;
        return;
      }

      if (!lastResult || !lastResult.reward) {
        host.innerHTML = '';
        return;
      }

      const orig = lastResult.reward;
      const live = lastResultAction ? null : V.Inventory.getEnrichedItem(orig.uid);
      const display = live || orig;
      let overlay = '';
      if (lastResultAction === 'sold') overlay = `<div class="vct-overlay-status">${V.escapeHtml(V.t('ct.soldTag'))}</div>`;
      else if (lastResultAction === 'salvaged') overlay = `<div class="vct-overlay-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('ct.salvagedTag'))}</div>`;
      else if (!live) overlay = `<div class="vct-overlay-status">${V.escapeHtml(V.t('ct.soldTag'))}</div>`;

      host.innerHTML = `
        <div class="v-box" style="width:100%;background:rgba(15,21,33,0.96);border-color:rgba(52,211,153,0.5);">
          <div class="v-box-head">
            <strong style="color:var(--v-ok);font-size:0.96rem;">${V.escapeHtml(V.t('ct.resultTitle'))}</strong>
          </div>
          <div class="vct-reward-wrap">
            ${lastResult.newlyDiscovered ? `<span class="vct-new-badge">${V.escapeHtml(V.t('ct.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(display, {
              showActions: Boolean(live),
              showLock: Boolean(live),
              clickableDetail: Boolean(live)
            })}
            ${overlay}
          </div>
        </div>
      `;
    }

    function renderOutcomes() {
      const box = rootEl && rootEl.querySelector('#vctOutcomesBox');
      if (!box) return;
      const rDef = V.Catalog.RARITIES[selectedRarity];
      const nextRarity = rDef ? rDef.next : 'uncommon';

      if (selectedUids.length !== 5) {
        box.innerHTML = `
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('ct.outcomesTitle', { to: V.t(`rarity.${nextRarity}`) }))}</span>
          </div>
          <div class="v-empty">${V.escapeHtml(V.t('ct.outcomesHint'))}</div>
        `;
        return;
      }

      const preview = V.Inventory.previewContract(selectedUids);
      if (!preview.valid) {
        box.innerHTML = `<div class="v-empty">${V.escapeHtml(V.t('ct.outcomesHint'))}</div>`;
        return;
      }

      const outHtml = preview.outcomes.slice(0, 18).map((o) => {
        const col = V.Catalog.RARITIES[o.def.rarity].color;
        const svg = V.Art ? V.Art.renderItemArt(o.def, { rarityColor: col }) : '';
        return `
          <div class="vct-out-card" style="--r-col:${col};">
            <div class="vct-slot-art">${svg}</div>
            <div style="font-size:0.68rem;font-weight:700;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${V.escapeHtml(V.pick(o.def.name))}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.68rem;margin-top:auto;">
              <strong style="color:${col};">${o.chancePct.toFixed(1)}%</strong>
              <span style="color:var(--v-text-muted);">${V.formatCompact(o.def.baseMc)} MC</span>
            </div>
          </div>
        `;
      }).join('');

      box.innerHTML = `
        <div class="v-box-head">
          <span class="v-box-label">${V.escapeHtml(V.t('ct.outcomesTitle', { to: V.t(`rarity.${preview.targetRarity}`) }))}</span>
        </div>
        <div class="vct-outcomes-grid">${outHtml}</div>
      `;
    }

    function renderPicker() {
      const grid = rootEl && rootEl.querySelector('#vctPickerGrid');
      const titleEl = rootEl && rootEl.querySelector('#vctPickerTitle');
      if (!grid) return;

      const pool = getAvailablePool();
      if (titleEl) titleEl.textContent = V.t('ct.pickerTitle', { n: pool.length });

      if (!pool.length) {
        grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('ct.emptyPicker'))}</div>`;
        return;
      }

      const selSet = new Set(selectedUids);
      grid.innerHTML = pool.slice(0, 120).map((it) => {
        const picked = selSet.has(it.uid);
        const col = it.rarityDef ? it.rarityDef.color : '#94a3b8';
        const svg = V.Art ? V.Art.renderItemArt(it, { rarityColor: col, finish: it.finish }) : '';
        return `
          <button type="button" class="vct-pick ${picked ? 'is-picked' : ''}" data-vct-pick="${V.escapeHtml(it.uid)}" style="--r-col:${col};" ${isSigning ? 'disabled' : ''}>
            ${picked ? `<span class="vct-pick-check">✓</span>` : ''}
            <div class="vct-pick-art">${svg}</div>
            <div style="font-size:0.68rem;font-weight:700;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${V.escapeHtml(it.name)}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.65rem;margin-top:auto;">
              <span style="color:${it.quality.color};">F:${it.float.toFixed(2)}</span>
              <span style="color:var(--c-mc);font-weight:700;">${V.formatCompact(it.valueMc)} MC</span>
            </div>
          </button>
        `;
      }).join('');
    }

    function renderAll() {
      pruneInvalidSelections();
      renderRarityBar();
      renderSlotsAndAction();
      renderResultArea();
      renderOutcomes();
      renderPicker();
    }

    function renderLayout() {
      if (!rootEl) return;

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('ct.rarityLabel'))}</span>
          </div>
          <div class="v-filter-chips" id="vctRarityChips"></div>
        </div>

        <div class="v-stage" style="align-items:stretch;gap:14px;">
          <div class="v-box-head">
            <span class="v-box-label" id="vctSlotsTitle"></span>
            <div class="v-btn-row">
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vctAutoFillBtn">${V.escapeHtml(V.t('ct.btnAutoFill'))}</button>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vctClearBtn">${V.escapeHtml(V.t('ct.btnClear'))}</button>
            </div>
          </div>
          <div id="vctSlotsWrap" style="display:flex;flex-direction:column;gap:12px;"></div>
          <div id="vctResultHost"></div>
        </div>

        <div class="v-box" id="vctOutcomesBox"></div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label" id="vctPickerTitle"></span>
            <div class="v-toolbar">
              <div class="v-seg" id="vctKindSeg">
                <button type="button" class="v-seg-btn ${kindFilter === 'all' ? 'active' : ''}" data-vct-kind="all">${V.escapeHtml(V.t('ct.filterAll'))}</button>
                <button type="button" class="v-seg-btn ${kindFilter === 'item' ? 'active' : ''}" data-vct-kind="item">${V.escapeHtml(V.t('ct.filterItem'))}</button>
                <button type="button" class="v-seg-btn ${kindFilter === 'card' ? 'active' : ''}" data-vct-kind="card">${V.escapeHtml(V.t('ct.filterCard'))}</button>
              </div>
              <select id="vctSortSel" class="v-select" style="width:auto;min-width:165px;">
                <option value="value_asc" ${pickerSort === 'value_asc' ? 'selected' : ''}>${V.escapeHtml(V.t('ct.sortCheapest'))}</option>
                <option value="float_asc" ${pickerSort === 'float_asc' ? 'selected' : ''}>${V.escapeHtml(V.t('ct.sortFloat'))}</option>
                <option value="newest" ${pickerSort === 'newest' ? 'selected' : ''}>${V.escapeHtml(V.t('ct.sortNewest'))}</option>
              </select>
            </div>
          </div>
          <div class="vct-picker-grid" id="vctPickerGrid"></div>
        </div>
      `;

      renderAll();
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const rBar = rootEl.querySelector('#vctRarityChips');
      if (rBar) {
        rBar.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vct-rar]');
          if (!b || isSigning) return;
          selectedRarity = b.dataset.vctRar;
          selectedUids = [];
          if (V.Audio) V.Audio.playClick();
          renderAll();
        });
      }

      const autoBtn = rootEl.querySelector('#vctAutoFillBtn');
      if (autoBtn) autoBtn.addEventListener('click', autoFillCheapest);
      const clrBtn = rootEl.querySelector('#vctClearBtn');
      if (clrBtn) {
        clrBtn.addEventListener('click', () => {
          if (isSigning) return;
          selectedUids = [];
          if (V.Audio) V.Audio.playClick();
          renderAll();
        });
      }

      const slotsWrap = rootEl.querySelector('#vctSlotsWrap');
      if (slotsWrap) {
        slotsWrap.addEventListener('click', (e) => {
          const rm = e.target.closest('[data-vct-rm]');
          if (rm && !isSigning) {
            selectedUids = selectedUids.filter((id) => id !== rm.dataset.vctRm);
            if (V.Audio) V.Audio.playClick();
            renderAll();
          }
        });
        slotsWrap.addEventListener('vault:holdconfirm', (e) => {
          const btn = e.target.closest('#vctSignBtn');
          if (btn && !btn.disabled) executeContract();
        });
      }

      const kSeg = rootEl.querySelector('#vctKindSeg');
      if (kSeg) {
        kSeg.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vct-kind]');
          if (!b || isSigning) return;
          kindFilter = b.dataset.vctKind;
          kSeg.querySelectorAll('[data-vct-kind]').forEach((el) => el.classList.toggle('active', el.dataset.vctKind === kindFilter));
          if (V.Audio) V.Audio.playClick();
          renderPicker();
        });
      }

      const srt = rootEl.querySelector('#vctSortSel');
      if (srt) {
        srt.addEventListener('change', () => {
          pickerSort = srt.value;
          if (V.Audio) V.Audio.playClick();
          renderPicker();
        });
      }

      const pGrid = rootEl.querySelector('#vctPickerGrid');
      if (pGrid) {
        pGrid.addEventListener('click', (e) => {
          const b = e.target.closest('[data-vct-pick]');
          if (!b || isSigning) return;
          const uid = b.dataset.vctPick;
          if (selectedUids.includes(uid)) {
            selectedUids = selectedUids.filter((id) => id !== uid);
          } else if (selectedUids.length < 5) {
            selectedUids.push(uid);
          }
          if (V.Audio) V.Audio.playClick();
          renderSlotsAndAction();
          renderOutcomes();
          renderPicker();
        });
      }

      const resHost = rootEl.querySelector('#vctResultHost');
      if (resHost) {
        resHost.addEventListener('click', (e) => {
          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const r = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (r.ok) { if (V.Audio) V.Audio.playLock(r.locked); renderAll(); }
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
              renderAll();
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
              renderAll();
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
      selectedUids = [];
      lastResult = null;
      lastResultAction = null;
      renderLayout();

      const refresh = () => { if (!isSigning) renderAll(); };
      unsubs.push(V.on('inventory:sold', ({ soldItems }) => {
        if (lastResult && lastResult.reward && Array.isArray(soldItems)) {
          if (soldItems.some((it) => it.uid === lastResult.reward.uid)) lastResultAction = 'sold';
        }
        refresh();
      }));
      unsubs.push(V.on('inventory:salvaged', ({ salvagedItems }) => {
        if (lastResult && lastResult.reward && Array.isArray(salvagedItems)) {
          if (salvagedItems.some((it) => it.uid === lastResult.reward.uid)) lastResultAction = 'salvaged';
        }
        refresh();
      }));
      unsubs.push(V.on('inventory:locked', refresh));
    }

    function unmount() {
      clearSignTimer();
      if (isSigning) {
        isSigning = false;
        V.releaseLock('contracts');
      }
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || isSigning) return;
      renderLayout();
    }

    return {
      id: 'contracts',
      category: 'games',
      order: 20,
      icon: '⇄',
      titleKey: 'games.contracts',
      descKey: 'ui.moduleDesc.contracts',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(CONTRACTS_DICT).forEach((lang) => vault.I18n.registerDict(lang, CONTRACTS_DICT[lang]));
    vault.registerGame(createContractsModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
