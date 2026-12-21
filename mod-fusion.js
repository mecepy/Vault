/* ==========================================================================
   MECEPY VAULT v2 — Moduł Fuzji MEGA (Komplet linii -> Megaprzedmiot / Megakarta)
   Rejestracja: window.MecepyVault.registerGame({ id: 'fusion', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const FUSION_DICT = {
    pl: {
      'fus.title': 'Warsztat Fuzji MEGA',
      'fus.subtitle': 'Zbierz komplet wszystkich elementów danej kategorii i połącz je w unikalny Megaprzedmiot lub Megakartę.',
      'fus.filterAll': 'Wszystkie',
      'fus.filterItem': 'Rudy (Megardzenie)',
      'fus.filterCard': 'Karty (Megakompleksy)',
      'fus.filterReady': 'Gotowe do fuzji',
      'fus.statCrafted': 'Wytworzone MEGA',
      'fus.statReady': 'Gotowe zestawy',
      'fus.statTotal': 'Wszystkie linie',
      'fus.progress': 'Postęp: {owned} / {total} (odblokowane: {ready})',
      'fus.outputValue': 'Wartość MEGA (bazowa)',
      'fus.alreadyCrafted': 'Odkryto',
      'fus.statusReady': 'Gotowe',
      'fus.statusLocked': 'Zablokowane',
      'fus.statusMissing': 'Brakuje',
      'fus.btnHoldFuse': 'Przytrzymaj, aby połączyć w MEGA',
      'fus.btnIncomplete': 'Brakuje {left} składnik(ów)',
      'fus.btnUnlockHint': 'Odblokuj brakujące sztuki w Plecaku',
      'fus.fusing': 'Trwa fuzja zestawu...',
      'fus.resultTitle': 'Fuzja MEGA zakończona!',
      'fus.goUpgrader': 'Ulepsz w Upgraderze',
      'fus.emptyReady': 'Brak gotowych zestawów do fuzji. Zbierz brakujące rudy lub karty w Sklepie.',
      'fus.newTag': 'NOWE',
      'fus.soldTag': 'Sprzedano',
      'fus.salvagedTag': 'Rozłożono',
      'fus.lockedTip': '{name}: masz {n} szt., ale wszystkie są zablokowane kłódką.',
      'fus.missingTip': '{name}: brakuje w plecaku — znajdziesz w Sklepie lub Kontraktach.',
      'fus.ruleHint': 'Fuzja zużywa po 1 najtańszej odblokowanej sztuce każdego wymaganego elementu (chroniąc cenniejsze warianty Holo/Gold).'
    },
    en: {
      'fus.title': 'MEGA Fusion Workshop',
      'fus.subtitle': 'Collect every item in a category and fuse the complete set into a unique MEGA specimen or card.',
      'fus.filterAll': 'All',
      'fus.filterItem': 'Ores (Mega Cores)',
      'fus.filterCard': 'Cards (Mega Estates)',
      'fus.filterReady': 'Ready to fuse',
      'fus.statCrafted': 'MEGA crafted',
      'fus.statReady': 'Ready sets',
      'fus.statTotal': 'Total lines',
      'fus.progress': 'Progress: {owned} / {total} (unlocked: {ready})',
      'fus.outputValue': 'MEGA base value',
      'fus.alreadyCrafted': 'Forged before',
      'fus.statusReady': 'Ready',
      'fus.statusLocked': 'Locked',
      'fus.statusMissing': 'Missing',
      'fus.btnHoldFuse': 'Hold to fuse into MEGA',
      'fus.btnIncomplete': 'Missing {left} ingredient(s)',
      'fus.btnUnlockHint': 'Unlock required items in Backpack',
      'fus.fusing': 'Fusing complete set...',
      'fus.resultTitle': 'MEGA fusion completed!',
      'fus.goUpgrader': 'Upgrade in Upgrader',
      'fus.emptyReady': 'No complete sets ready yet. Collect missing ores or cards in the Shop.',
      'fus.newTag': 'NEW',
      'fus.soldTag': 'Sold',
      'fus.salvagedTag': 'Salvaged',
      'fus.lockedTip': '{name}: owned {n}x, but all copies are locked.',
      'fus.missingTip': '{name}: missing from backpack — find it in Shop or Contracts.',
      'fus.ruleHint': 'Fusion consumes 1 cheapest unlocked copy of each required asset (protecting valuable Holo/Gold finishes).'
    },
    es: {
      'fus.title': 'Taller de Fusión MEGA',
      'fus.subtitle': 'Reúne todos los elementos de una categoría y fusiónalos en un objeto o carta MEGA único.',
      'fus.filterAll': 'Todas',
      'fus.filterItem': 'Minerales (Meganúcleos)',
      'fus.filterCard': 'Cartas (Megacomplejos)',
      'fus.filterReady': 'Listas para fusionar',
      'fus.statCrafted': 'MEGA creados',
      'fus.statReady': 'Sets listos',
      'fus.statTotal': 'Líneas totales',
      'fus.progress': 'Progreso: {owned} / {total} (desbloqueados: {ready})',
      'fus.outputValue': 'Valor base MEGA',
      'fus.alreadyCrafted': 'Creado',
      'fus.statusReady': 'Listo',
      'fus.statusLocked': 'Bloqueado',
      'fus.statusMissing': 'Falta',
      'fus.btnHoldFuse': 'Mantén para fusionar en MEGA',
      'fus.btnIncomplete': 'Faltan {left} pieza(s)',
      'fus.btnUnlockHint': 'Desbloquea las piezas en la Mochila',
      'fus.fusing': 'Fusionando el set...',
      'fus.resultTitle': '¡Fusión MEGA completada!',
      'fus.goUpgrader': 'Mejorar en Upgrader',
      'fus.emptyReady': 'No hay sets completos listos todavía.',
      'fus.newTag': 'NUEVO',
      'fus.soldTag': 'Vendido',
      'fus.salvagedTag': 'Desmontado',
      'fus.lockedTip': '{name}: tienes {n}, pero todas están bloqueadas.',
      'fus.missingTip': '{name}: falta en la mochila — consíguela en Tienda o Contratos.',
      'fus.ruleHint': 'La fusión consume la copia desbloqueada más barata de cada elemento requerido.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModFusionStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModFusionStyles';
    style.textContent = `
      .vfus-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .vfus-stat {
        padding: 10px 12px;
        border-radius: var(--v-radius-sm);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .vfus-stat span {
        font-size: 0.67rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vfus-stat strong {
        font-size: 1.04rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      .vfus-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
        gap: 12px;
      }
      .vfus-card {
        --f-acc: #fde047;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 14px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(24, 29, 44, 0.94), rgba(10, 13, 22, 0.97));
        border: 1.5px solid var(--v-border-strong);
        border-top: 3px solid var(--f-acc);
        box-shadow: 0 14px 28px -18px rgba(0, 0, 0, 0.95);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .vfus-card.is-ready {
        border-color: rgba(253, 224, 71, 0.85);
        background:
          radial-gradient(circle at 50% 0%, rgba(253, 224, 71, 0.14), transparent 62%),
          linear-gradient(165deg, #242014 0%, #0d1018 100%);
        box-shadow: 0 16px 34px -16px rgba(251, 191, 36, 0.42);
      }
      .vfus-head {
        display: grid;
        grid-template-columns: 88px minmax(0, 1fr);
        gap: 12px;
        align-items: center;
      }
      .vfus-output-art {
        width: 88px;
        aspect-ratio: 120 / 96;
        border-radius: 10px;
        overflow: hidden;
        background: #070a12;
        box-shadow: 0 8px 18px -10px rgba(0, 0, 0, 0.95);
      }
      .vfus-head-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .vfus-name {
        font-size: 0.96rem;
        font-weight: 800;
        color: var(--v-text);
        line-height: 1.22;
      }
      .vfus-line-label {
        font-size: 0.72rem;
        color: var(--v-text-secondary);
      }

      /* Siatka wymaganych składników */
      .vfus-reqs {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
        gap: 6px;
      }
      .vfus-req {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        padding: 5px;
        border-radius: 9px;
        background: rgba(7, 10, 16, 0.85);
        border: 1px solid var(--v-border);
        color: var(--v-text-secondary);
        font-family: inherit;
        cursor: pointer;
        text-align: center;
        transition: transform 0.14s var(--v-ease), border-color 0.15s ease;
      }
      .vfus-req:hover {
        transform: translateY(-1px);
        border-color: var(--v-border-hover);
      }
      .vfus-req-art {
        width: 100%;
        aspect-ratio: 120 / 96;
        border-radius: 6px;
        overflow: hidden;
      }
      .vfus-req.is-missing .vfus-req-art {
        opacity: 0.3;
        filter: grayscale(1);
      }
      .vfus-req.is-ready {
        border-color: rgba(52, 211, 153, 0.62);
        background: rgba(52, 211, 153, 0.08);
      }
      .vfus-req.is-locked {
        border-color: rgba(251, 191, 36, 0.58);
        background: rgba(251, 191, 36, 0.08);
      }
      .vfus-req-badge {
        position: absolute;
        top: 3px;
        right: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 0.62rem;
        font-weight: 800;
        background: #0f172a;
        border: 1px solid var(--v-border-strong);
      }
      .vfus-req.is-ready .vfus-req-badge {
        background: var(--v-ok);
        border-color: var(--v-ok);
        color: #05130d;
      }
      .vfus-req.is-locked .vfus-req-badge {
        background: var(--v-warn);
        border-color: var(--v-warn);
        color: #140f02;
      }
      .vfus-req-name {
        font-size: 0.62rem;
        font-weight: 600;
        line-height: 1.15;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      /* Wynik fuzji */
      .vfus-result {
        width: 100%;
        padding: 16px;
        border-radius: var(--v-radius-md);
        background:
          radial-gradient(circle at 50% 20%, rgba(253, 224, 71, 0.16), transparent 65%),
          rgba(18, 22, 32, 0.96);
        border: 2px solid #fde047;
        box-shadow: 0 20px 44px -18px rgba(251, 191, 36, 0.45);
        display: flex;
        flex-direction: column;
        gap: 12px;
        animation: vFadeUp 0.28s var(--v-ease) both;
      }
      .vfus-reward-wrap {
        position: relative;
        width: min(240px, 100%);
        margin: 0 auto;
      }
      .vfus-new-badge {
        position: absolute;
        top: -8px;
        left: 10px;
        z-index: 8;
        padding: 2px 9px;
        border-radius: 999px;
        background: #fde047;
        color: #07090e;
        font-size: 0.65rem;
        font-weight: 800;
        letter-spacing: 0.06em;
      }
      .vfus-overlay-status {
        position: absolute;
        inset: 0;
        z-index: 9;
        border-radius: 14px;
        background: rgba(7, 9, 14, 0.78);
        backdrop-filter: blur(3px);
        display: grid;
        place-items: center;
        font-size: 0.88rem;
        font-weight: 800;
        color: var(--v-ok);
        pointer-events: none;
      }

      .vfus-fusing-bar {
        width: 100%;
        padding: 14px;
        border-radius: var(--v-radius-md);
        background: rgba(253, 224, 71, 0.08);
        border: 1px solid rgba(253, 224, 71, 0.48);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .vfus-fusing-track {
        width: min(360px, 100%);
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      .vfus-fusing-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #38bdf8, #fde047, #f43f5e);
        animation: vfusFill 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes vfusFill {
        from { width: 0%; }
        to { width: 100%; }
      }

      @media (max-width: 680px) {
        .vfus-list {
          grid-template-columns: minmax(0, 1fr);
        }
        .vfus-head {
          grid-template-columns: 74px minmax(0, 1fr);
        }
        .vfus-output-art {
          width: 74px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createFusionModule() {
    let V = null;
    let rootEl = null;

    let filterMode = 'all'; // 'all' | 'item' | 'card' | 'ready'
    let isFusing = false;
    let fuseTimer = null;
    let lastResult = null;
    let lastResultAction = null; // null | 'sold' | 'salvaged'
    let unsubs = [];

    function clearFuseTimer() {
      if (fuseTimer !== null) {
        clearTimeout(fuseTimer);
        fuseTimer = null;
      }
    }

    function getFilteredFusions() {
      if (filterMode === 'ready') {
        return V.Inventory.getAllFusionsStatus('all').filter((f) => f.canFuse);
      }
      return V.Inventory.getAllFusionsStatus(filterMode);
    }

    function renderStats() {
      const box = rootEl && rootEl.querySelector('#vfusStats');
      if (!box) return;
      const all = V.Inventory.getAllFusionsStatus('all');
      const readyCount = all.filter((f) => f.canFuse).length;
      const s = V.State.getState();
      const craftedDistinct = s && Array.isArray(s.craftedMegas) ? s.craftedMegas.length : 0;

      box.innerHTML = `
        <div class="vfus-stat">
          <span>${V.escapeHtml(V.t('fus.statCrafted'))}</span>
          <strong style="color:#fde047;">${craftedDistinct} / ${all.length}</strong>
        </div>
        <div class="vfus-stat">
          <span>${V.escapeHtml(V.t('fus.statReady'))}</span>
          <strong style="color:${readyCount > 0 ? 'var(--v-ok)' : 'var(--v-text-secondary)'};">${readyCount}</strong>
        </div>
        <div class="vfus-stat">
          <span>${V.escapeHtml(V.t('fus.statTotal'))}</span>
          <strong>${all.length}</strong>
        </div>
      `;
    }

    function renderResultArea() {
      const host = rootEl && rootEl.querySelector('#vfusResultHost');
      if (!host) return;

      if (isFusing) {
        host.innerHTML = `
          <div class="vfus-fusing-bar">
            <strong style="color:#fde047;font-size:0.9rem;">${V.escapeHtml(V.t('fus.fusing'))}</strong>
            <div class="vfus-fusing-track"><div class="vfus-fusing-fill"></div></div>
          </div>
        `;
        return;
      }

      if (!lastResult || !lastResult.reward) {
        host.innerHTML = '';
        return;
      }

      const orig = lastResult.reward;
      const liveItem = lastResultAction ? null : V.Inventory.getEnrichedItem(orig.uid);
      const displayItem = liveItem || orig;

      let overlay = '';
      if (lastResultAction === 'sold') {
        overlay = `<div class="vfus-overlay-status">${V.escapeHtml(V.t('fus.soldTag'))}</div>`;
      } else if (lastResultAction === 'salvaged') {
        overlay = `<div class="vfus-overlay-status" style="color:var(--c-sh);">${V.escapeHtml(V.t('fus.salvagedTag'))}</div>`;
      } else if (!liveItem) {
        overlay = `<div class="vfus-overlay-status">${V.escapeHtml(V.t('fus.soldTag'))}</div>`;
      }

      host.innerHTML = `
        <div class="vfus-result">
          <div class="v-box-head">
            <strong style="color:#fde047;font-size:1rem;">★ ${V.escapeHtml(V.t('fus.resultTitle'))}</strong>
            <span class="v-tag v-tag-mega">MEGA</span>
          </div>
          <div class="vfus-reward-wrap">
            ${lastResult.newlyDiscovered ? `<span class="vfus-new-badge">${V.escapeHtml(V.t('fus.newTag'))}</span>` : ''}
            ${V.UI.renderItemCard(displayItem, {
              showActions: Boolean(liveItem),
              showLock: Boolean(liveItem),
              clickableDetail: Boolean(liveItem)
            })}
            ${overlay}
          </div>
          ${liveItem && !liveItem.locked ? `
            <div class="v-btn-row" style="justify-content:center;">
              <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vfusGoUpgrader">
                ▲ ${V.escapeHtml(V.t('fus.goUpgrader'))}
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }

    function renderList() {
      const listEl = rootEl && rootEl.querySelector('#vfusList');
      if (!listEl) return;

      const list = getFilteredFusions();
      if (!list.length) {
        listEl.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('fus.emptyReady'))}</div>`;
        return;
      }

      listEl.innerHTML = list.map((info) => {
        const { recipe, outputDef, requirements, ownedDistinct, readyDistinct, totalReq, canFuse, alreadyCrafted } = info;
        const acc = (recipe.palette && recipe.palette[0]) || '#fde047';
        const pct = Math.min(100, Math.round((ownedDistinct / Math.max(1, totalReq)) * 100));
        const outSvg = V.Art ? V.Art.renderItemArt(outputDef, { rarityColor: '#fde047', finish: 'standard' }) : '';

        const hasLockedBlock = !canFuse && ownedDistinct === totalReq && readyDistinct < totalReq;
        const missingCount = totalReq - readyDistinct;

        const reqHtml = requirements.map((r) => {
          const stCls = r.unlockedCount > 0 ? 'is-ready' : (r.lockedOnly ? 'is-locked' : 'is-missing');
          const badge = r.unlockedCount > 0 ? '✓' : (r.lockedOnly ? '🔒' : '×');
          const svg = V.Art && r.def ? V.Art.renderItemArt(r.def, { rarityColor: r.unlockedCount > 0 ? '#34d399' : (V.Catalog.RARITIES[r.def.rarity]?.color || '#64748b') }) : '';
          const shortName = r.def ? V.pick(r.def.name) : r.itemId;
          return `
            <button type="button" class="vfus-req ${stCls}"
              data-vfus-req-name="${V.escapeHtml(shortName)}"
              data-vfus-req-status="${r.unlockedCount > 0 ? 'ready' : (r.lockedOnly ? 'locked' : 'missing')}"
              data-vfus-req-count="${r.ownedCount}"
              ${r.picked ? `data-vfus-req-uid="${V.escapeHtml(r.picked.uid)}"` : ''}
              title="${V.escapeHtml(shortName)}">
              <span class="vfus-req-badge">${badge}</span>
              <div class="vfus-req-art">${svg}</div>
              <span class="vfus-req-name">${V.escapeHtml(shortName)}</span>
            </button>
          `;
        }).join('');

        const btnLabel = canFuse
          ? V.t('fus.btnHoldFuse')
          : (hasLockedBlock ? V.t('fus.btnUnlockHint') : V.t('fus.btnIncomplete', { left: missingCount }));

        return `
          <div class="vfus-card ${canFuse ? 'is-ready' : ''}" style="--f-acc:${canFuse ? '#fde047' : V.escapeHtml(acc)};">
            <div class="vfus-head">
              <div class="vfus-output-art">${outSvg}</div>
              <div class="vfus-head-info">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="v-tag v-tag-mega">MEGA</span>
                  <span class="v-tag">${V.escapeHtml(V.t(`kind.${recipe.kind}`))}</span>
                  ${alreadyCrafted ? `<span class="v-tag" style="color:var(--v-ok);border-color:rgba(52,211,153,0.45);">✓ ${V.escapeHtml(V.t('fus.alreadyCrafted'))}</span>` : ''}
                </div>
                <div class="vfus-name">${V.escapeHtml(V.pick(recipe.name))}</div>
                <div class="vfus-line-label">${V.escapeHtml(V.pick(recipe.lineName))}</div>
                <div style="font-size:0.78rem;font-weight:700;">
                  ${V.escapeHtml(V.t('fus.outputValue'))}: ${V.UI.formatCurrencyInline(outputDef.sellCurrency, outputDef.baseValue)}
                  <span style="font-size:0.69rem;color:var(--v-text-muted);"> (≈ ${V.formatCompact(outputDef.baseMc)} MC)</span>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:5px;">
              <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--v-text-secondary);">
                <span>${V.escapeHtml(V.t('fus.progress', { owned: ownedDistinct, total: totalReq, ready: readyDistinct }))}</span>
                <strong style="color:${canFuse ? '#fde047' : 'var(--v-text)'};">${pct}%</strong>
              </div>
              <div class="v-chance-bar">
                <div class="v-chance-fill" style="width:${pct}%;${canFuse ? 'background:linear-gradient(90deg,#fbbf24,#fde047);' : ''}"></div>
              </div>
            </div>

            <div class="vfus-reqs">${reqHtml}</div>

            <button type="button"
              class="v-btn ${canFuse ? 'v-btn-accent v-hold-btn' : 'v-btn-secondary'}"
              data-vfus-exec="${V.escapeHtml(recipe.id)}"
              ${canFuse ? 'data-hold-ms="1150"' : ''}
              ${canFuse && !isFusing && !V.State.isTabLocked() ? '' : 'disabled'}>
              <span>${V.escapeHtml(btnLabel)}</span>
            </button>
          </div>
        `;
      }).join('');
    }

    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <div>
              <div style="font-size:1rem;font-weight:800;">${V.escapeHtml(V.t('fus.title'))}</div>
              <div style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('fus.subtitle'))}</div>
            </div>
          </div>
          <div class="vfus-stats" id="vfusStats"></div>
          <div class="v-box-head">
            <div class="v-seg" id="vfusFilterSeg" style="flex-wrap:wrap;">
              <button type="button" class="v-seg-btn ${filterMode === 'all' ? 'active' : ''}" data-vfus-filter="all">${V.escapeHtml(V.t('fus.filterAll'))}</button>
              <button type="button" class="v-seg-btn ${filterMode === 'item' ? 'active' : ''}" data-vfus-filter="item">${V.escapeHtml(V.t('fus.filterItem'))}</button>
              <button type="button" class="v-seg-btn ${filterMode === 'card' ? 'active' : ''}" data-vfus-filter="card">${V.escapeHtml(V.t('fus.filterCard'))}</button>
              <button type="button" class="v-seg-btn ${filterMode === 'ready' ? 'active' : ''}" data-vfus-filter="ready">${V.escapeHtml(V.t('fus.filterReady'))}</button>
            </div>
            <span style="font-size:0.72rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('fus.ruleHint'))}</span>
          </div>
        </div>

        <div id="vfusResultHost"></div>
        <div class="vfus-list" id="vfusList"></div>
      `;

      renderStats();
      renderResultArea();
      renderList();
      bindEvents();
    }

    function executeFusion(fusionId) {
      if (isFusing || V.isBusy()) return;
      if (V.State.isTabLocked()) {
        V.toast(V.errorMessage('TAB_LOCKED'), 'error');
        return;
      }

      const res = V.Inventory.executeMegaFusion(fusionId);
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      lastResult = null;
      lastResultAction = null;
      const animLevel = V.Fx && V.Fx.getAnimLevel ? V.Fx.getAnimLevel() : 'full';

      if (animLevel === 'off') {
        finalizeReveal(res);
        return;
      }

      if (!V.acquireLock('fusion', 4500)) {
        finalizeReveal(res);
        return;
      }

      isFusing = true;
      renderResultArea();
      renderList();
      if (V.Audio && typeof V.Audio.playForgeCharge === 'function') V.Audio.playForgeCharge();
      else if (V.Audio) V.Audio.playClick();

      const host = rootEl && rootEl.querySelector('#vfusResultHost');
      if (host && host.scrollIntoView) {
        host.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      clearFuseTimer();
      fuseTimer = setTimeout(() => {
        fuseTimer = null;
        isFusing = false;
        V.releaseLock('fusion');
        finalizeReveal(res);
      }, animLevel === 'medium' ? 580 : 960);
    }

    function finalizeReveal(res) {
      lastResult = res;
      renderStats();
      renderResultArea();
      renderList();

      const host = rootEl && rootEl.querySelector('#vfusResultHost');
      if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('mythic', 'gold');
      if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity('mythic', 'gold', host);
    }

    function bindEvents() {
      if (!rootEl) return;

      const seg = rootEl.querySelector('#vfusFilterSeg');
      if (seg) {
        seg.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-vfus-filter]');
          if (!btn) return;
          filterMode = btn.dataset.vfusFilter;
          if (V.Audio) V.Audio.playTab();
          seg.querySelectorAll('[data-vfus-filter]').forEach((b) => {
            b.classList.toggle('active', b.dataset.vfusFilter === filterMode);
          });
          renderList();
        });
      }

      const listEl = rootEl.querySelector('#vfusList');
      if (listEl) {
        listEl.addEventListener('vault:holdconfirm', (e) => {
          const btn = e.target.closest('[data-vfus-exec]');
          if (btn && !btn.disabled) {
            executeFusion(btn.dataset.vfusExec);
          }
        });

        listEl.addEventListener('click', (e) => {
          const reqBtn = e.target.closest('[data-vfus-req-status]');
          if (!reqBtn) return;
          const st = reqBtn.dataset.vfusReqStatus;
          const name = reqBtn.dataset.vfusReqName || '';
          if (st === 'ready' && reqBtn.dataset.vfusReqUid) {
            V.UI.openItemDetailModal(reqBtn.dataset.vfusReqUid);
          } else if (st === 'locked') {
            V.toast(V.t('fus.lockedTip', { name, n: reqBtn.dataset.vfusReqCount || 1 }), 'warn');
          } else {
            V.toast(V.t('fus.missingTip', { name }), 'info');
          }
        });
      }

      const resHost = rootEl.querySelector('#vfusResultHost');
      if (resHost) {
        resHost.addEventListener('click', (e) => {
          if (e.target.closest('#vfusGoUpgrader')) {
            if (V.UI && V.UI.openModule) V.UI.openModule('upgrader');
            return;
          }
          const lockBtn = e.target.closest('[data-item-lock]');
          if (lockBtn) {
            e.stopPropagation();
            const r = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
            if (r.ok) {
              if (V.Audio) V.Audio.playLock(r.locked);
              renderResultArea();
              renderList();
            }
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
              renderList();
              renderStats();
            } else {
              V.toast(V.errorMessage(r.errorCode, r), 'error');
            }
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
              renderList();
              renderStats();
            } else {
              V.toast(V.errorMessage(r.errorCode, r), 'error');
            }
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

      lastResult = null;
      lastResultAction = null;
      renderLayout();

      const refresh = () => {
        if (!isFusing) {
          renderStats();
          renderResultArea();
          renderList();
        }
      };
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
      clearFuseTimer();
      if (isFusing) {
        isFusing = false;
        V.releaseLock('fusion');
      }
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl || isFusing) return;
      renderLayout();
    }

    return {
      id: 'fusion',
      category: 'games',
      order: 25,
      icon: '★',
      titleKey: 'games.fusion',
      descKey: 'ui.moduleDesc.fusion',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(FUSION_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, FUSION_DICT[lang]);
    });
    vault.registerGame(createFusionModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
