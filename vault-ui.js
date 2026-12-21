/* ==========================================================================
   MECEPY VAULT v2 — Warstwa Interfejsu (Karty SVG, Filtry, Profil, Waluty)
   Eksport globalny: window.VaultUI
   ========================================================================== */
(function () {
  'use strict';

  let V = null;
  let currentView = 'shop';
  let activeModule = { shop: null, games: null };
  let forgeTab = 'transmute';
  let forgeMult = 1;
  let profileTab = 'overview';

  // Stan zaawansowanych filtrów plecaka i kolekcji
  const invFilters = {
    kind: 'all',      // 'all' | 'item' | 'card'
    line: 'all',      // 'all' | lineId
    rarity: 'all',    // 'all' | rarityId
    finish: 'all',    // 'all' | finishId
    megaOnly: false,
    sort: 'newest',
    search: ''
  };
  let colKindFilter = 'all';
  let colRarityFilter = 'all';

  let bankInterval = null;
  let toastHost = null;
  let searchTimer = null;

  // --- FORMATOWANIE WALUT ---
  function formatCurrencyInline(currency, amount) {
    const Cat = V.Catalog;
    const cDef = Cat && Cat.CURRENCIES[currency];
    const col = cDef ? cDef.color : '#fbbf24';
    const short = V.t(`currency.${currency}.short`);
    return `<span style="color:${col};font-variant-numeric:tabular-nums;">${V.formatNumber(amount)} ${V.escapeHtml(short)}</span>`;
  }

  function formatCurrencyMapPlain(map, prefix = '') {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map)
      .filter((k) => Number(map[k]) > 0)
      .map((k) => `${prefix}${V.formatNumber(map[k])} ${V.t(`currency.${k}.short`)}`)
      .join(', ');
  }

  function formatCurrencyMapHtml(map, prefix = '') {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map)
      .filter((k) => Number(map[k]) > 0)
      .map((k) => {
        const cDef = V.Catalog.CURRENCIES[k];
        const col = cDef ? cDef.color : '#fbbf24';
        return `<span style="color:${col};font-variant-numeric:tabular-nums;">${prefix}${V.formatNumber(map[k])} ${V.escapeHtml(V.t(`currency.${k}.short`))}</span>`;
      })
      .join(' ');
  }

  // --- POWIADOMIENIA TOAST ---
  function ensureToastHost() {
    if (toastHost && document.body.contains(toastHost)) return toastHost;
    toastHost = document.createElement('div');
    toastHost.className = 'v-toast-host';
    toastHost.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastHost);
    return toastHost;
  }

  function toast(message, type = 'info', durationMs = 3200) {
    if (!message) return;
    const host = ensureToastHost();
    const el = document.createElement('div');
    el.className = `v-toast ${type === 'ok' ? 'is-ok' : (type === 'warn' ? 'is-warn' : (type === 'error' ? 'is-error' : ''))}`;
    el.textContent = String(message);
    host.appendChild(el);

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, Math.max(1200, Number(durationMs) || 3200));
  }

  // --- GLOBALNY SYSTEM HOLD-TO-CONFIRM ---
  function bindHoldToConfirm() {
    let activeHold = null;

    function cancelHold() {
      if (!activeHold) return;
      cancelAnimationFrame(activeHold.raf);
      activeHold.btn.style.setProperty('--hold-pct', '0%');
      activeHold = null;
    }

    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.v-hold-btn[data-hold-ms]');
      if (!btn || btn.disabled) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

      const ms = Math.max(350, Number(btn.dataset.holdMs) || 950);
      const start = performance.now();
      cancelHold();

      const step = (now) => {
        if (!activeHold || activeHold.btn !== btn) return;
        const pct = Math.min(100, ((now - start) / ms) * 100);
        btn.style.setProperty('--hold-pct', `${pct.toFixed(1)}%`);
        if (pct >= 100) {
          const target = btn;
          cancelHold();
          if (V && V.Audio) V.Audio.playClick();
          target.dispatchEvent(new CustomEvent('vault:holdconfirm', { bubbles: true }));
          return;
        }
        activeHold.raf = requestAnimationFrame(step);
      };

      activeHold = { btn, raf: requestAnimationFrame(step) };
    });

    ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach((ev) => {
      window.addEventListener(ev, cancelHold, { passive: true });
    });
  }

  // --- GLOBALNY SYSTEM POMOCY (? I LONG-PRESS NA WALUTACH) ---
  function bindHelpAndLongPress() {
    let pressTimer = null;

    document.addEventListener('click', (e) => {
      const helpBtn = e.target.closest('[data-help-trigger]');
      if (helpBtn) {
        e.stopPropagation();
        const title = V.t(helpBtn.dataset.helpTitleKey || 'app.title');
        const body = V.t(helpBtn.dataset.helpKey || '');
        openSimpleModal(title, `<p class="v-modal-text">${V.escapeHtml(body)}</p>`);
        return;
      }

      if (e.target.closest('[data-open-currency-guide]')) {
        openCurrencyGuideModal();
      }
    });

    document.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('[data-help-key]:not([data-help-trigger])');
      if (!el) return;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        const key = el.dataset.helpKey;
        const titleKey = el.dataset.helpTitleKey || 'app.title';
        if (key) {
          toast(`${V.t(titleKey)}: ${V.t(key)}`, 'info', 4600);
        }
      }, 480);
    });

    ['pointerup', 'pointercancel', 'pointermove'].forEach((ev) => {
      document.addEventListener(ev, () => { clearTimeout(pressTimer); }, { passive: true });
    });
  }

  // --- RENDERER KART NIERUCHOMOŚCI I PRZEDMIOTÓW (RUDY) Z ILUSTRACJAMI SVG ---
  function renderItemCard(item, opts = {}) {
    if (!item) return '';
    const isCard = item.kind === 'card';
    const isMega = Boolean(item.isMega || item.rarity === 'mega');
    const rCol = item.rarityDef ? item.rarityDef.color : '#94a3b8';
    const artSvg = V.Art ? V.Art.renderItemArt(item, { rarityColor: rCol, finish: item.finish }) : '';

    const showActions = Boolean(opts.showActions);
    const showLock = Boolean(opts.showLock);
    const clickable = Boolean(opts.clickableDetail && item.uid);

    const kindBadge = isMega
      ? `<span class="v-tag v-tag-mega">MEGA</span>`
      : `<span class="v-tag" style="color:${rCol};border-color:${rCol};">${V.escapeHtml(V.t(`rarity.${item.rarity}`))}</span>`;

    const finishBadge = item.finish && item.finish !== 'standard'
      ? `<span class="v-tag v-tag-finish-${V.escapeHtml(item.finish)}">${V.escapeHtml(V.t(`finish.${item.finish}`))}</span>`
      : '';

    const subHeaderLeft = isCard
      ? (item.sector ? V.t(`cardSector.${item.sector}`) : V.t('kind.card'))
      : (item.stage ? V.t(`stage.${item.stage}`) : V.t('kind.item'));

    const floatVal = Number.isFinite(Number(item.float)) ? Number(item.float) : 0.5;
    const qual = item.quality || V.Catalog.getFloatQuality(floatVal);
    const pinLeft = Math.max(2, Math.min(98, floatVal * 100));

    let specsHtml = '';
    if (isCard) {
      const rent = item.cardStats ? item.cardStats.rent : 0;
      const prestige = item.cardStats ? item.cardStats.prestige : 0;
      specsHtml = `
        <div class="v-card-specs">
          <div class="v-spec-row">
            <span>${V.escapeHtml(V.t('cardStat.rent'))}</span>
            <strong style="color:var(--c-mc);">+${V.formatNumber(rent)} MC</strong>
          </div>
          <div class="v-spec-row">
            <span>${V.escapeHtml(V.t('cardStat.prestige'))}</span>
            <strong style="color:var(--c-cr);">${V.formatNumber(prestige)} ★</strong>
          </div>
          <div class="v-spec-row">
            <span>${V.escapeHtml(V.t('cardStat.condition'))}</span>
            <strong style="color:${qual.color};">${qual.purityPct.toFixed(1)}%</strong>
          </div>
        </div>
      `;
    } else {
      specsHtml = `
        <div class="v-card-specs">
          <div class="v-spec-row">
            <span>${V.escapeHtml(V.t('itemStat.purity'))}</span>
            <strong style="color:${qual.color};">${qual.purityPct.toFixed(2)}%</strong>
          </div>
          <div class="v-spec-row">
            <span>${V.escapeHtml(V.t('itemStat.contamination'))}</span>
            <span>${qual.contaminationPct.toFixed(2)}%</span>
          </div>
          <div class="v-float-bar" title="Float ${floatVal.toFixed(4)}">
            <span class="v-float-pin" style="left:${pinLeft.toFixed(1)}%;"></span>
          </div>
        </div>
      `;
    }

    const actionsHtml = showActions && item.uid
      ? `
        <div class="v-card-actions">
          <button type="button" class="v-card-act-btn" data-item-sell="${V.escapeHtml(item.uid)}" ${item.locked ? 'disabled' : ''}>
            ${V.escapeHtml(V.t('action.sell'))}
          </button>
          <button type="button" class="v-card-act-btn" data-item-salvage="${V.escapeHtml(item.uid)}" ${item.locked ? 'disabled' : ''}>
            +${V.formatCompact(item.salvageValue)} SH
          </button>
        </div>
      `
      : '';

    return `
      <article class="v-item-card ${isCard ? 'is-card' : 'is-ore'} ${isMega ? 'is-mega' : ''} ${clickable ? 'is-clickable' : ''}"
        style="--r-col:${rCol};"
        ${clickable ? `data-item-detail="${V.escapeHtml(item.uid)}"` : ''}>
        <div class="v-card-head">
          <div class="v-card-badges">${kindBadge}${finishBadge}</div>
          ${showLock && item.uid ? `
            <button type="button" class="v-card-lock ${item.locked ? 'is-locked' : ''}" data-item-lock="${V.escapeHtml(item.uid)}"
              title="${V.escapeHtml(V.t(item.locked ? 'action.unlock' : 'action.lock'))}" aria-label="Lock">
              ${item.locked ? '🔒' : '🔓'}
            </button>
          ` : ''}
        </div>

        <div class="v-card-art">${artSvg}</div>

        <div class="v-card-kind-bar">
          <span>${V.escapeHtml(subHeaderLeft)}</span>
          <span style="color:${qual.color};">F: ${floatVal.toFixed(3)}</span>
        </div>

        <div class="v-card-title" title="${V.escapeHtml(item.name)}">${V.escapeHtml(item.name)}</div>

        ${specsHtml}

        <div class="v-card-price-row">
          <span>${formatCurrencyInline(item.sellCurrency, item.value)}</span>
          <span style="font-size:0.7rem;color:var(--v-text-muted);">≈ ${V.formatCompact(item.valueMc)} MC</span>
        </div>

        ${actionsHtml}
      </article>
    `;
  }

  // --- MODALE: SZCZEGÓŁY, SZANSE %, PRZEWODNIK WALUT ---
  function openSimpleModal(title, htmlBody) {
    const modal = document.getElementById('detailModal');
    const titleEl = document.getElementById('detailModalTitle');
    const bodyEl = document.getElementById('detailModalBody');
    if (!modal || !bodyEl) return;
    if (titleEl) titleEl.textContent = title || '';
    bodyEl.innerHTML = htmlBody || '';
    modal.classList.add('open');
  }

  function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    if (modal) modal.classList.remove('open');
  }

  function openItemDetailModal(uid) {
    const item = V.Inventory.getEnrichedItem(uid);
    if (!item) return;

    const isCard = item.kind === 'card';
    const rCol = item.rarityDef ? item.rarityDef.color : '#94a3b8';
    const qual = item.quality;
    const artSvg = V.Art ? V.Art.renderItemArt(item, { rarityColor: rCol, finish: item.finish }) : '';

    const rows = isCard
      ? `
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('cardStat.line'))}</span><strong>${V.escapeHtml(item.lineName)}</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('cardStat.sector'))}</span><strong>${V.escapeHtml(V.t(`cardSector.${item.sector || 'housing'}`))}</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('cardStat.rent'))}</span><strong style="color:var(--c-mc);">+${V.formatNumber(item.cardStats ? item.cardStats.rent : 0)} MC</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('cardStat.prestige'))}</span><strong style="color:var(--c-cr);">${V.formatNumber(item.cardStats ? item.cardStats.prestige : 0)} ★</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('cardStat.condition'))}</span><strong style="color:${qual.color};">${qual.purityPct.toFixed(2)}% (Float ${item.float.toFixed(4)})</strong></div>
      `
      : `
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('itemStat.line'))}</span><strong>${V.escapeHtml(item.lineName)}</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('itemStat.stage'))}</span><strong>${V.escapeHtml(V.t(`stage.${item.stage || 'raw'}`))}</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('itemStat.grade'))}</span><strong style="color:${qual.color};">${V.escapeHtml(V.t(qual.gradeKey))}</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('itemStat.purity'))}</span><strong style="color:${qual.color};">${qual.purityPct.toFixed(2)}%</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('itemStat.contamination'))}</span><strong>${qual.contaminationPct.toFixed(2)}%</strong></div>
        <div class="v-spec-row"><span>${V.escapeHtml(V.t('itemStat.float'))}</span><strong style="font-family:ui-monospace,monospace;">${item.float.toFixed(4)}</strong></div>
      `;

    const body = `
      <div style="width:min(240px,100%);margin:0 auto;border-radius:12px;overflow:hidden;">${artSvg}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
        <span class="v-tag" style="color:${rCol};border-color:${rCol};">${V.escapeHtml(V.t(`rarity.${item.rarity}`))}</span>
        <span class="v-tag">${V.escapeHtml(V.t(`finish.${item.finish}`))}</span>
        <span class="v-tag">${V.escapeHtml(V.t(`kind.${item.kind}`))}</span>
      </div>
      <p class="v-modal-text" style="text-align:center;">${V.escapeHtml(item.desc)}</p>
      <div class="v-card-specs" style="padding:11px 12px;font-size:0.8rem;gap:6px;">
        ${rows}
        <div class="v-spec-row" style="padding-top:6px;border-top:1px solid var(--v-border);">
          <span>${V.escapeHtml(V.t('action.sell'))}</span>
          <strong>${formatCurrencyInline(item.sellCurrency, item.value)} (≈ ${V.formatNumber(item.valueMc)} MC)</strong>
        </div>
        <div class="v-spec-row">
          <span>${V.escapeHtml(V.t('action.salvage'))}</span>
          <strong style="color:var(--c-sh);">+${V.formatNumber(item.salvageValue)} SH</strong>
        </div>
      </div>
      <div class="v-btn-row" style="justify-content:center;">
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="modalLockBtn">
          ${item.locked ? '🔓 ' + V.escapeHtml(V.t('action.unlock')) : '🔒 ' + V.escapeHtml(V.t('action.lock'))}
        </button>
        <button type="button" class="v-btn v-btn-ok v-btn-sm" id="modalSellBtn" ${item.locked ? 'disabled' : ''}>
          ${V.escapeHtml(V.t('action.sell'))} (${V.formatNumber(item.value)} ${V.escapeHtml(V.t(`currency.${item.sellCurrency}.short`))})
        </button>
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="modalSalvageBtn" ${item.locked ? 'disabled' : ''}>
          ${V.escapeHtml(V.t('action.salvage'))} (+${V.formatNumber(item.salvageValue)} SH)
        </button>
      </div>
    `;

    openSimpleModal(item.name, body);

    const lockBtn = document.getElementById('modalLockBtn');
    const sellBtn = document.getElementById('modalSellBtn');
    const salvBtn = document.getElementById('modalSalvageBtn');

    if (lockBtn) {
      lockBtn.onclick = () => {
        const res = V.Inventory.toggleLock(uid);
        if (res.ok) {
          V.Audio.playLock(res.locked);
          openItemDetailModal(uid);
        }
      };
    }
    if (sellBtn) {
      sellBtn.onclick = () => {
        const res = V.Inventory.sellItem(uid);
        if (res.ok) {
          V.Audio.playSell();
          toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
          closeDetailModal();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'error');
        }
      };
    }
    if (salvBtn) {
      salvBtn.onclick = () => {
        const res = V.Inventory.salvageItem(uid);
        if (res.ok) {
          V.Audio.playSalvage();
          toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
          closeDetailModal();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'error');
        }
      };
    }
  }

  function openOddsModal(type, id) {
    const odds = V.getContainerOdds(type, id);
    let containerName = '';
    if (type === 'case') containerName = V.pick(V.Catalog.getCase(id)?.name);
    else if (type === 'pack') containerName = V.pick(V.Catalog.getPack(id)?.name);
    else if (type === 'scratch') containerName = V.pick(V.Catalog.getScratch(id)?.name);

    const rowsHtml = odds.map((o) => {
      const col = o.rarityDef ? o.rarityDef.color : (V.Catalog.RARITIES[o.tier]?.color || '#94a3b8');
      const label = o.name || o.label || '';
      const sub = o.item
        ? `${V.t(`rarity.${o.rarity}`)} • ${V.formatNumber(o.baseValue)} ${V.t(`currency.${o.sellCurrency}.short`)}`
        : (o.amount > 0 ? V.t(`rarity.${o.tier}`) : '');
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:9px;background:rgba(7,10,16,0.82);border:1px solid var(--v-border);border-left:3px solid ${col};">
          <div style="min-width:0;">
            <div style="font-size:0.83rem;font-weight:700;color:var(--v-text);">${V.escapeHtml(label)}</div>
            ${sub ? `<div style="font-size:0.7rem;color:var(--v-text-muted);">${V.escapeHtml(sub)}</div>` : ''}
          </div>
          <strong style="font-size:0.86rem;color:${col};font-variant-numeric:tabular-nums;flex-shrink:0;">${o.percent.toFixed(2)}%</strong>
        </div>
      `;
    }).join('');

    openSimpleModal(`${V.t('action.odds')} % — ${containerName}`, rowsHtml);
  }

  function openCurrencyGuideModal() {
    const codes = ['MC', 'SH', 'CR', 'NV', 'ST'];
    const cards = codes.map((code) => {
      const cDef = V.Catalog.CURRENCIES[code];
      const bal = V.Economy.getBalance(code);
      return `
        <div class="v-guide-card" style="--cur-col:${cDef.color};">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="color:${cDef.color};font-size:0.94rem;">${V.escapeHtml(V.t(`currency.${code}.name`))} (${code})</strong>
            <span class="v-tag" style="color:${cDef.color};border-color:${cDef.color};">${V.formatNumber(bal)} ${code}</span>
          </div>
          <div style="font-size:0.78rem;color:var(--v-text-secondary);line-height:1.48;">
            <strong style="color:var(--v-text);">${V.escapeHtml(V.t('currencyGuide.earnLabel'))}:</strong>
            ${V.escapeHtml(V.t(`currencyGuide.${code}.earn`))}
          </div>
          <div style="font-size:0.78rem;color:var(--v-text-secondary);line-height:1.48;">
            <strong style="color:var(--v-text);">${V.escapeHtml(V.t('currencyGuide.useLabel'))}:</strong>
            ${V.escapeHtml(V.t(`currencyGuide.${code}.use`))}
          </div>
        </div>
      `;
    }).join('');

    openSimpleModal(
      V.t('currencyGuide.title'),
      `<p class="v-modal-text">${V.escapeHtml(V.t('currencyGuide.intro'))}</p>${cards}`
    );
  }

  // --- HUD I NAWIGACJA ---
  function injectHudCurrencyGuideButton() {
    const bar = document.getElementById('hudWallets');
    if (!bar || bar.querySelector('[data-open-currency-guide]')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v-cur-guide-pill';
    btn.setAttribute('data-open-currency-guide', '1');
    btn.setAttribute('title', V.t('currencyGuide.title'));
    btn.setAttribute('aria-label', V.t('currencyGuide.title'));
    btn.textContent = '?';
    bar.appendChild(btn);
  }

  function renderHud() {
    const s = V.State.getState();
    if (!s) return;

    const lvlEl = document.getElementById('hudLevel');
    const xpFill = document.getElementById('hudXpFill');
    const reqXp = V.Economy.xpRequiredForLevel(s.level);
    const xpPct = Math.min(100, Math.round((s.xp / reqXp) * 100));

    if (lvlEl) lvlEl.textContent = V.t('app.lvlShort', { lvl: s.level });
    if (xpFill) xpFill.style.width = `${xpPct}%`;

    const balances = V.Economy.getAllBalances();
    const seasonOn = V.Economy.isSeasonalEventActive();

    ['MC', 'SH', 'CR', 'NV', 'ST'].forEach((code) => {
      const valEl = document.getElementById(`hudBal${code}`);
      if (valEl) valEl.textContent = V.formatCompact(balances[code] || 0);
      if (code === 'ST') {
        const pill = document.querySelector('.v-cur-pill[data-currency="ST"]');
        if (pill) pill.classList.toggle('is-hidden', !seasonOn && (balances.ST || 0) <= 0);
      }
    });

    const invPill = document.getElementById('navInvPill');
    if (invPill) invPill.textContent = String((s.inventory || []).length);

    // Sezon w sidebarze
    const season = V.Economy.getSeasonalEventInfo();
    const chip = document.getElementById('sidebarSeasonChip');
    const chipName = document.getElementById('sidebarSeasonName');
    if (chip) chip.classList.toggle('is-active', Boolean(season.active));
    if (chipName && season.active) chipName.textContent = V.pick(season.name);

    // Kropki powiadomień o gotowych bonusach
    const bonus = V.Economy.getBonusStatus();
    const hudBonusBtn = document.getElementById('btnHudBonus');
    const bnavBank = document.getElementById('bnavBankBtn');
    const navBankPill = document.getElementById('navBankPill');
    if (hudBonusBtn) hudBonusBtn.classList.toggle('has-alert', Boolean(bonus.anyReady));
    if (bnavBank) bnavBank.classList.toggle('has-alert', Boolean(bonus.anyReady));
    if (navBankPill) navBankPill.style.display = bonus.anyReady ? 'inline-flex' : 'none';
  }

  function switchView(viewName) {
    if (!viewName) return;
    currentView = viewName;

    document.querySelectorAll('.v-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    document.querySelectorAll('.v-nav-btn[data-view], .v-bnav-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    if (viewName === 'shop') renderHub('shop');
    else if (viewName === 'games') renderHub('games');
    else if (viewName === 'forge') renderForge();
    else if (viewName === 'bank') renderBank();
    else if (viewName === 'profile') renderProfile();
    else if (viewName === 'settings') renderSettings();
  }

  // --- HUBY MODUŁÓW (SKLEP I GRY) ---
  function renderHub(category) {
    const grid = document.getElementById(`${category}HubGrid`);
    const mountEl = document.getElementById(`${category}GameMount`);
    const barEl = document.getElementById(`${category}ModuleBar`);
    if (!grid || !mountEl) return;

    if (activeModule[category]) {
      grid.style.display = 'none';
      mountEl.style.display = 'flex';
      if (barEl) barEl.style.display = 'flex';
      return;
    }

    grid.style.display = 'grid';
    mountEl.style.display = 'none';
    if (barEl) barEl.style.display = 'none';

    const modules = V.getGames(category);
    const activeSess = V.getActiveSession();
    const rescueSt = V.Economy.getRescueStatus();

    grid.innerHTML = modules.map((mod) => {
      const hasSess = Boolean(activeSess && activeSess.game === mod.id);
      const isRescueHighlight = mod.id === 'rescue' && rescueSt.eligible;

      let badge = '';
      if (hasSess) {
        badge = `<span class="v-tag" style="color:var(--v-warn);border-color:rgba(251,191,36,0.5);background:rgba(251,191,36,0.12);">${V.escapeHtml(V.t('ui.hubActiveSession'))}</span>`;
      } else if (isRescueHighlight) {
        badge = `<span class="v-tag" style="color:var(--v-ok);border-color:rgba(52,211,153,0.55);background:rgba(52,211,153,0.15);">${V.escapeHtml(V.t('ui.rescueNeeded'))}</span>`;
      } else if (mod.id === 'fusion') {
        const readyCount = V.Inventory.getAllFusionsStatus().filter((f) => f.canFuse).length;
        if (readyCount > 0) {
          badge = `<span class="v-tag v-tag-mega">${readyCount} READY</span>`;
        }
      }

      return `
        <button type="button" class="v-hub-card ${isRescueHighlight ? 'is-highlight' : ''}" data-open-module="${V.escapeHtml(mod.id)}">
          <div class="v-hub-top">
            <span class="v-hub-icon" aria-hidden="true">${V.escapeHtml(mod.icon || '◈')}</span>
            ${badge}
          </div>
          <div class="v-hub-title">${V.escapeHtml(V.t(mod.titleKey))}</div>
          <div class="v-hub-desc">${V.escapeHtml(V.t(mod.descKey))}</div>
        </button>
      `;
    }).join('');
  }

  function openModule(gameId) {
    const mod = V.getGame(gameId);
    if (!mod) return;

    const cat = mod.category === 'shop' ? 'shop' : 'games';
    if (currentView !== cat) switchView(cat);

    if (activeModule[cat] && activeModule[cat].id !== mod.id) {
      closeModule(cat);
    }

    const mountEl = document.getElementById(`${cat}GameMount`);
    const grid = document.getElementById(`${cat}HubGrid`);
    const barEl = document.getElementById(`${cat}ModuleBar`);
    if (!mountEl) return;

    if (activeModule[cat] && activeModule[cat].id === mod.id) return;

    activeModule[cat] = mod;
    if (grid) grid.style.display = 'none';
    if (barEl) barEl.style.display = 'flex';
    mountEl.style.display = 'flex';
    mountEl.innerHTML = '';

    V.Audio.playTab();
    if (typeof mod.mount === 'function') {
      mod.mount(mountEl, V);
    }
  }

  function closeModule(category) {
    const mod = activeModule[category];
    if (mod && typeof mod.unmount === 'function') {
      try { mod.unmount(); } catch (e) {}
    }
    activeModule[category] = null;
    const mountEl = document.getElementById(`${category}GameMount`);
    if (mountEl) {
      mountEl.innerHTML = '';
      mountEl.style.display = 'none';
    }
    renderHub(category);
  }

  // --- KUŹNIA WALUT ---
  function renderForge() {
    const grid = document.getElementById('forgeRecipesGrid');
    if (!grid) return;

    const s = V.State.getState();
    const lvl = s ? (s.level || 1) : 1;
    const recipes = V.Catalog.FORGE_RECIPES.filter((r) => r.mode === forgeTab);

    grid.innerHTML = recipes.map((r) => {
      const totalCost = {};
      const totalReward = {};
      Object.keys(r.cost).forEach((k) => { totalCost[k] = r.cost[k] * forgeMult; });
      Object.keys(r.reward).forEach((k) => { totalReward[k] = r.reward[k] * forgeMult; });

      const levelLocked = lvl < (r.minLevel || 1);
      const affordable = !levelLocked && V.Economy.canAfford(totalCost) && !V.State.isTabLocked();
      const requireHold = affordable && forgeMult >= 5;

      return `
        <div class="v-forge-card">
          <div class="v-box-head">
            <strong style="font-size:0.94rem;">${V.escapeHtml(V.pick(r.name))}</strong>
            ${levelLocked
              ? `<span class="v-tag" style="color:var(--v-danger);border-color:rgba(248,113,113,0.45);">${V.escapeHtml(V.t('app.lvlShort', { lvl: r.minLevel }))}</span>`
              : `<span class="v-tag" style="color:${r.chancePct >= 100 ? 'var(--v-ok)' : 'var(--v-warn)'};">${r.chancePct}%</span>`
            }
          </div>

          <div class="v-forge-flow">
            <span>${formatCurrencyMapHtml(totalCost)}</span>
            <span style="color:var(--v-text-muted);">→</span>
            <span>${formatCurrencyMapHtml(totalReward, '+')}</span>
          </div>

          ${r.mode === 'transmute' ? `
            <div style="font-size:0.75rem;color:var(--v-text-muted);">
              ${V.escapeHtml(V.t('forge.chance', { pct: r.chancePct }))} • ${V.escapeHtml(V.t('forge.failReturn', { sh: V.formatNumber(r.failShards) }))}
            </div>
          ` : ''}

          <button type="button"
            class="v-btn ${r.mode === 'exchange' ? 'v-btn-ok' : 'v-btn-accent'} ${requireHold ? 'v-hold-btn' : ''}"
            data-forge-exec="${V.escapeHtml(r.id)}"
            ${requireHold ? 'data-hold-ms="800"' : ''}
            ${affordable ? '' : 'disabled'}>
            <span>${V.escapeHtml(V.t(requireHold ? 'forge.btnHold' : 'forge.btnCraft', { mult: forgeMult }))}</span>
          </button>
        </div>
      `;
    }).join('');
  }

  function handleForgeExecute(recipeId) {
    const res = V.Economy.executeForge(recipeId, forgeMult);
    if (!res.ok) {
      toast(V.errorMessage(res.errorCode, res), 'error');
      return;
    }

    if (res.recipe.mode === 'exchange') {
      V.Audio.playSell();
      toast(V.t('forge.exchanged', { received: formatCurrencyMapPlain(res.received, '+') }), 'ok');
    } else if (res.wins > 0) {
      V.Audio.playRarityDrop('rare', 'standard');
      toast(V.t('forge.success', { wins: res.wins, tries: res.tries, received: formatCurrencyMapPlain(res.received, '+') }), 'ok');
    } else {
      V.Audio.playError();
      toast(V.t('forge.fail', { sh: V.formatNumber(res.failShards) }), 'warn');
    }

    renderForge();
    renderHud();
  }

  // --- BANK I BONUSY (CYKLE > 7 DNI + SKRÓT DO AIM-CLICKERA) ---
  function renderBank() {
    const st = V.Economy.getBonusStatus();
    if (!st || !st.hourly) return;

    const warnEl = document.getElementById('bankClockWarn');
    if (warnEl) warnEl.style.display = st.clockTamper ? 'flex' : 'none';

    const seasonBanner = document.getElementById('bankSeasonBanner');
    const seasonText = document.getElementById('bankSeasonText');
    if (seasonBanner) seasonBanner.style.display = st.seasonal.active ? 'flex' : 'none';
    if (seasonText && st.seasonal.active) {
      seasonText.textContent = V.t('bank.seasonActive', { name: V.pick(st.seasonal.name) });
    }

    // Bonus godzinowy
    const cardH = document.getElementById('cardHourly');
    const hTimer = document.getElementById('hourlyTimer');
    const hRew = document.getElementById('hourlyReward');
    const hNote = document.getElementById('hourlyNote');
    const hBtn = document.getElementById('btnClaimHourly');
    if (cardH) cardH.classList.toggle('is-ready', st.hourly.ready);
    if (hTimer) hTimer.textContent = st.hourly.ready ? V.t('bank.ready') : V.formatDuration(st.hourly.remainingMs);
    if (hRew) hRew.innerHTML = formatCurrencyMapHtml(st.hourly.rewards, '+');
    if (hNote) hNote.textContent = V.t('bank.hourlyDesc');
    if (hBtn) hBtn.disabled = !st.hourly.ready || V.State.isTabLocked();

    // Zasiłek awaryjny + skrót do Aim-Clickera
    const cardB = document.getElementById('cardBailout');
    const bTimer = document.getElementById('bailoutTimer');
    const bRew = document.getElementById('bailoutReward');
    const bNote = document.getElementById('bailoutNote');
    const bBtn = document.getElementById('btnClaimBailout');
    if (cardB) cardB.classList.toggle('is-ready', st.bailout.ready);
    if (bTimer) {
      bTimer.textContent = !st.bailout.eligible
        ? '—'
        : (st.bailout.ready ? V.t('bank.ready') : V.formatDuration(st.bailout.remainingMs));
    }
    if (bRew) bRew.innerHTML = formatCurrencyMapHtml(st.bailout.rewards, '+');
    if (bNote) {
      bNote.innerHTML = `${V.escapeHtml(st.bailout.eligible ? V.t('bank.bailoutDesc') : V.t('bank.bailoutUnavailable'))}`;
    }
    if (bBtn) bBtn.disabled = !st.bailout.ready || V.State.isTabLocked();

    // Bonus dzienny (nieograniczona seria > 7 dni + kamienie milowe)
    const d = st.daily;
    const cardD = document.getElementById('cardDaily');
    const dBadge = document.getElementById('dailyStreakBadge');
    const dTimer = document.getElementById('dailyTimer');
    const dRew = document.getElementById('dailyReward');
    const dTrack = document.getElementById('dailyStreakTrack');
    const dBtn = document.getElementById('btnClaimDaily');

    if (cardD) cardD.classList.toggle('is-ready', d.ready);
    if (dBadge) {
      dBadge.textContent = V.t('bank.streakCycle', {
        cycle: d.cycle,
        day: d.nextDay,
        mult: d.cycleMult.toFixed(2)
      });
    }
    if (dTimer) dTimer.textContent = d.ready ? V.t('bank.ready') : V.formatDuration(d.remainingMs);
    if (dRew) {
      const ms = d.nextMilestone;
      const msHtml = ms
        ? `<div style="font-size:0.75rem;color:var(--v-warn);width:100%;font-weight:600;">★ ${V.escapeHtml(V.t('bank.nextMilestone', { day: ms.day, reward: formatCurrencyMapPlain(ms.bonus, '+') }))}</div>`
        : '';
      dRew.innerHTML = `${formatCurrencyMapHtml(d.rewards, '+')}${msHtml}`;
    }
    if (dTrack) {
      dTrack.innerHTML = d.weekPreview.map((dayItem) => {
        const cls = `v-streak-day ${dayItem.claimed ? 'is-claimed' : ''} ${dayItem.current ? 'is-current' : ''} ${dayItem.isMilestone ? 'is-milestone' : ''}`;
        return `
          <div class="${cls}">
            <strong>${V.escapeHtml(V.t('bank.streakDay', { day: dayItem.day }))}${dayItem.isMilestone ? ' ★' : ''}</strong>
            <span style="color:var(--v-text-secondary);font-size:0.66rem;">${V.escapeHtml(formatCurrencyMapPlain(dayItem.rewards, '+'))}</span>
          </div>
        `;
      }).join('');
    }
    if (dBtn) dBtn.disabled = !d.ready || V.State.isTabLocked();
  }

  // --- PROFIL: PRZEGLĄD, ZAAWANSOWANY PLECAK, KOLEKCJA, .TXT ---
  function renderProfile() {
    document.querySelectorAll('[data-profile-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.profileTab === profileTab);
    });

    const panes = {
      overview: document.getElementById('profPaneOverview'),
      inventory: document.getElementById('profPaneInventory'),
      collection: document.getElementById('profPaneCollection'),
      save: document.getElementById('profPaneSave')
    };
    Object.keys(panes).forEach((k) => {
      if (panes[k]) panes[k].style.display = k === profileTab ? 'flex' : 'none';
    });

    if (profileTab === 'overview') renderProfileOverview();
    else if (profileTab === 'inventory') renderInventoryPane();
    else if (profileTab === 'collection') renderCollectionPane();
  }

  function renderProfileOverview() {
    const s = V.State.getState();
    if (!s) return;

    const reqXp = V.Economy.xpRequiredForLevel(s.level);
    const pct = Math.min(100, Math.round((s.xp / reqXp) * 100));
    const netWorth = V.Economy.getNetWorthMc(s);

    const lvlVal = document.getElementById('profLevelVal');
    const xpTxt = document.getElementById('profXpText');
    const xpFill = document.getElementById('profXpFill');
    const nwEl = document.getElementById('profNetWorth');

    if (lvlVal) lvlVal.textContent = V.t('app.levelFull', { lvl: s.level });
    if (xpTxt) xpTxt.textContent = `${V.formatNumber(s.xp)} / ${V.formatNumber(reqXp)} XP`;
    if (xpFill) xpFill.style.width = `${pct}%`;
    if (nwEl) nwEl.textContent = `${V.formatNumber(netWorth)} MC`;

    // Portfel 5 walut + przycisk instrukcji walut
    const wGrid = document.getElementById('profWalletsGrid');
    if (wGrid) {
      const bal = V.Economy.getAllBalances();
      const tiles = ['MC', 'SH', 'CR', 'NV', 'ST'].map((code) => {
        const cDef = V.Catalog.CURRENCIES[code];
        return `
          <div class="v-wallet-tile" style="--cur-col:${cDef.color};">
            <span style="font-size:0.72rem;color:var(--v-text-muted);">${V.escapeHtml(V.t(`currency.${code}.name`))}</span>
            <strong style="font-size:1.1rem;color:${cDef.color};font-variant-numeric:tabular-nums;">${V.formatNumber(bal[code] || 0)} ${code}</strong>
            <span style="font-size:0.69rem;color:var(--v-text-secondary);line-height:1.35;">${V.escapeHtml(V.t(`help.currency.${code}`))}</span>
          </div>
        `;
      }).join('');
      wGrid.innerHTML = `${tiles}
        <button type="button" class="v-wallet-tile" data-open-currency-guide="1" style="--cur-col:var(--v-accent);cursor:pointer;justify-content:center;align-items:center;text-align:center;">
          <strong style="color:var(--v-accent);font-size:0.9rem;">? ${V.escapeHtml(V.t('action.currencyGuide'))}</strong>
          <span style="font-size:0.72rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('currencyGuide.title'))}</span>
        </button>`;
    }

    // Statystyki konta
    const stGrid = document.getElementById('profStatsGrid');
    if (stGrid) {
      const colStats = V.Inventory.getCollectionStats();
      const bestDef = s.stats.bestDropId ? V.Catalog.getItem(s.stats.bestDropId) : null;
      const statsList = [
        { label: V.t('profile.statOpened'), val: V.formatNumber((s.stats.casesOpened || 0) + (s.stats.packsOpened || 0)) },
        { label: V.t('profile.statGames'), val: V.formatNumber(s.stats.gamesPlayed || 0) },
        { label: V.t('profile.statUpgrades'), val: V.formatNumber(s.stats.upgradesWon || 0) },
        { label: V.t('profile.statContracts'), val: V.formatNumber(s.stats.contractsDone || 0) },
        { label: V.t('profile.statMegas'), val: V.formatNumber(s.stats.megasCrafted || 0) },
        { label: V.t('profile.statCollection'), val: `${colStats.discovered} / ${colStats.total} (${colStats.pct}%)` },
        { label: V.t('profile.statStreak'), val: V.t('bank.streakDay', { day: s.timers.dailyStreak || 0 }) },
        { label: V.t('profile.statBestDrop'), val: bestDef ? `${V.pick(bestDef.name)} (${V.formatCompact(s.stats.bestDropMc)} MC)` : '—' }
      ];
      stGrid.innerHTML = statsList.map((row) => `
        <div class="v-stat-tile">
          <span>${V.escapeHtml(row.label)}</span>
          <strong>${V.escapeHtml(row.val)}</strong>
        </div>
      `).join('');
    }
  }

  // Wstrzykuje zaawansowany pasek filtrów plecaka (Typ, Linia/Kategoria, Sortowanie po czystości)
  function ensureAdvancedInventoryControls() {
    const pane = document.getElementById('profPaneInventory');
    if (!pane) return;

    const sortSel = document.getElementById('invSort');
    if (sortSel && !sortSel.dataset.v2Upgraded) {
      sortSel.dataset.v2Upgraded = '1';
      sortSel.innerHTML = `
        <option value="newest">${V.escapeHtml(V.t('profile.sortNewest'))}</option>
        <option value="value_desc">${V.escapeHtml(V.t('profile.sortValueDesc'))}</option>
        <option value="value_asc">${V.escapeHtml(V.t('profile.sortValueAsc'))}</option>
        <option value="float_asc">${V.escapeHtml(V.t('profile.sortFloatAsc'))}</option>
        <option value="float_desc">${V.escapeHtml(V.t('profile.sortFloatDesc'))}</option>
        <option value="rarity">${V.escapeHtml(V.t('profile.sortRarity'))}</option>
      `;
      sortSel.value = invFilters.sort;
    }

    const firstBox = pane.querySelector('.v-box');
    if (!firstBox || firstBox.querySelector('#invAdvancedBar')) return;

    const adv = document.createElement('div');
    adv.id = 'invAdvancedBar';
    adv.className = 'v-toolbar';
    adv.innerHTML = `
      <div class="v-seg" id="invKindSeg">
        <button type="button" class="v-seg-btn active" data-inv-kind="all">${V.escapeHtml(V.t('profile.filterKindAll'))}</button>
        <button type="button" class="v-seg-btn" data-inv-kind="item">${V.escapeHtml(V.t('profile.filterKindItem'))}</button>
        <button type="button" class="v-seg-btn" data-inv-kind="card">${V.escapeHtml(V.t('profile.filterKindCard'))}</button>
        <button type="button" class="v-seg-btn" data-inv-kind="mega">${V.escapeHtml(V.t('profile.filterMegaOnly'))}</button>
      </div>
      <select id="invLineFilter" class="v-select" style="width:auto;min-width:190px;" aria-label="Linia / Kategoria"></select>
      <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="btnInvResetFilters">${V.escapeHtml(V.t('action.resetFilters'))}</button>
      <span id="invShownCount" style="font-size:0.75rem;color:var(--v-text-muted);margin-left:auto;font-variant-numeric:tabular-nums;"></span>
    `;

    const chips = firstBox.querySelector('#invRarityChips');
    if (chips) firstBox.insertBefore(adv, chips);
    else firstBox.appendChild(adv);

    // Zdarzenia nowych filtrów
    adv.addEventListener('click', (e) => {
      const kBtn = e.target.closest('[data-inv-kind]');
      if (kBtn) {
        const val = kBtn.dataset.invKind;
        if (val === 'mega') {
          invFilters.kind = 'all';
          invFilters.megaOnly = true;
        } else {
          invFilters.kind = val;
          invFilters.megaOnly = false;
        }
        invFilters.line = 'all';
        V.Audio.playClick();
        renderInventoryPane();
        return;
      }

      if (e.target.closest('#btnInvResetFilters')) {
        invFilters.kind = 'all';
        invFilters.line = 'all';
        invFilters.rarity = 'all';
        invFilters.finish = 'all';
        invFilters.megaOnly = false;
        invFilters.sort = 'newest';
        invFilters.search = '';
        const sr = document.getElementById('invSearch');
        const fin = document.getElementById('invFinishFilter');
        const srt = document.getElementById('invSort');
        if (sr) sr.value = '';
        if (fin) fin.value = 'all';
        if (srt) srt.value = 'newest';
        V.Audio.playClick();
        renderInventoryPane();
      }
    });

    const lineSel = adv.querySelector('#invLineFilter');
    if (lineSel) {
      lineSel.addEventListener('change', () => {
        invFilters.line = lineSel.value;
        V.Audio.playClick();
        renderInventoryPane();
      });
    }
  }

  function renderInventoryPane() {
    ensureAdvancedInventoryControls();

    const s = V.State.getState();
    const grid = document.getElementById('invGrid');
    const chipsEl = document.getElementById('invRarityChips');
    const capEl = document.getElementById('invCapacityText');
    const shownEl = document.getElementById('invShownCount');
    const lineSel = document.getElementById('invLineFilter');
    const kindSeg = document.getElementById('invKindSeg');

    if (kindSeg) {
      const activeKey = invFilters.megaOnly ? 'mega' : invFilters.kind;
      kindSeg.querySelectorAll('[data-inv-kind]').forEach((b) => {
        b.classList.toggle('active', b.dataset.invKind === activeKey);
      });
    }

    if (lineSel) {
      const lines = V.Catalog.getLines(invFilters.kind);
      const opts = [`<option value="all">${V.escapeHtml(V.t('profile.filterLineAll'))}</option>`];
      lines.forEach((l) => {
        const prefix = l.kind === 'card' ? '♠ ' : '◆ ';
        opts.push(`<option value="${V.escapeHtml(l.id)}" ${invFilters.line === l.id ? 'selected' : ''}>${prefix}${V.escapeHtml(V.pick(l.name))}</option>`);
      });
      lineSel.innerHTML = opts.join('');
    }

    if (chipsEl) {
      const rarities = ['all', ...V.Catalog.ALL_RARITY_ORDER];
      chipsEl.innerHTML = rarities.map((r) => {
        const col = r !== 'all' && V.Catalog.RARITIES[r] ? V.Catalog.RARITIES[r].color : null;
        const active = invFilters.rarity === r;
        return `
          <button type="button" class="v-chip ${active ? 'active' : ''}" data-inv-rarity="${r}"
            style="${!active && col ? `color:${col};border-color:${col}44;` : ''}">
            ${V.escapeHtml(r === 'all' ? V.t('profile.filterAll') : V.t(`rarity.${r}`))}
          </button>
        `;
      }).join('');
    }

    const totalInv = s && Array.isArray(s.inventory) ? s.inventory.length : 0;
    if (capEl) capEl.textContent = `${totalInv} / ${V.State.MAX_INVENTORY}`;

    const items = V.Inventory.getItems(invFilters);
    if (shownEl) shownEl.textContent = V.t('profile.shownCount', { shown: items.length, total: totalInv });

    if (!grid) return;
    if (!items.length) {
      grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t('profile.emptyInv'))}</div>`;
      return;
    }

    grid.innerHTML = items.slice(0, 160).map((it) => renderItemCard(it, {
      showActions: true,
      showLock: true,
      clickableDetail: true
    })).join('');
  }

  function renderCollectionPane() {
    const s = V.State.getState();
    const grid = document.getElementById('colGrid');
    const progTxt = document.getElementById('colProgressText');
    const progFill = document.getElementById('colProgressFill');
    const chipsEl = document.getElementById('colRarityChips');
    if (!s || !grid) return;

    const stats = V.Inventory.getCollectionStats();
    if (progTxt) progTxt.textContent = `${stats.discovered} / ${stats.total} (${stats.pct}%)`;
    if (progFill) progFill.style.width = `${stats.pct}%`;

    if (chipsEl) {
      const kindBtns = ['all', 'item', 'card'].map((k) => {
        const key = k === 'all' ? 'profile.filterKindAll' : (k === 'item' ? 'profile.filterKindItem' : 'profile.filterKindCard');
        return `<button type="button" class="v-chip ${colKindFilter === k ? 'active' : ''}" data-col-kind="${k}">${V.escapeHtml(V.t(key))}</button>`;
      }).join('');

      const rarBtns = ['all', ...V.Catalog.ALL_RARITY_ORDER].map((r) => {
        const col = r !== 'all' && V.Catalog.RARITIES[r] ? V.Catalog.RARITIES[r].color : null;
        const active = colRarityFilter === r;
        return `<button type="button" class="v-chip ${active ? 'active' : ''}" data-col-rarity="${r}" style="${!active && col ? `color:${col};border-color:${col}44;` : ''}">${V.escapeHtml(r === 'all' ? V.t('profile.filterAll') : V.t(`rarity.${r}`))}</button>`;
      }).join('');

      chipsEl.innerHTML = `${kindBtns}<span style="width:1px;height:18px;background:var(--v-border);margin:0 4px;"></span>${rarBtns}`;
    }

    const discSet = new Set(s.collection || []);
    const list = V.Catalog.ITEMS.filter((def) => {
      if (colKindFilter !== 'all' && def.kind !== colKindFilter) return false;
      if (colRarityFilter !== 'all' && def.rarity !== colRarityFilter) return false;
      return true;
    });

    grid.innerHTML = list.map((def) => {
      const discovered = discSet.has(def.id);
      const mockEnr = V.Inventory.enrichItem({
        uid: '',
        itemId: def.id,
        finish: 'standard',
        float: 0.25,
        locked: false
      });
      if (!mockEnr) return '';
      const html = renderItemCard(mockEnr, { showActions: false, showLock: false, clickableDetail: false });
      return discovered ? html : html.replace('class="v-item-card ', 'class="v-item-card is-undiscovered ');
    }).join('');
  }

  // --- USTAWIENIA ---
  function renderSettings() {
    const s = V.State.getState();
    if (!s || !s.settings) return;
    const set = s.settings;

    document.querySelectorAll('[data-anim-opt]').forEach((b) => {
      b.classList.toggle('active', b.dataset.animOpt === set.animLevel);
    });

    const themeSync = document.getElementById('setThemeSync');
    const fastOpen = document.getElementById('setFastOpen');
    const sMaster = document.getElementById('setSoundMaster');
    const sMasterVal = document.getElementById('setSoundMasterVal');
    const sUi = document.getElementById('setSoundUi');
    const sGames = document.getElementById('setSoundGames');

    if (themeSync) themeSync.checked = Boolean(set.themeSync);
    if (fastOpen) fastOpen.checked = Boolean(set.fastOpen);
    if (sMaster) sMaster.value = String(Math.round((set.soundMaster || 0) * 100));
    if (sMasterVal) sMasterVal.textContent = `${Math.round((set.soundMaster || 0) * 100)}%`;
    if (sUi) sUi.checked = Boolean(set.soundUi);
    if (sGames) sGames.checked = Boolean(set.soundGames);
  }

  // --- PODPIĘCIE ZDARZEŃ DOM ---
  function bindGlobalUiEvents() {
    // Nawigacja (sidebar, mobile bottom-nav, przyciski HUD)
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-view]');
      if (navBtn) {
        V.Audio.playTab();
        switchView(navBtn.dataset.view);
        return;
      }

      const jumpBtn = e.target.closest('[data-jump-view]');
      if (jumpBtn) {
        V.Audio.playTab();
        switchView(jumpBtn.dataset.jumpView);
        return;
      }

      const langBtn = e.target.closest('.lang-btn[data-lang]');
      if (langBtn) {
        V.Audio.playClick();
        V.I18n.setLang(langBtn.dataset.lang);
        return;
      }

      const openModBtn = e.target.closest('[data-open-module]');
      if (openModBtn) {
        openModule(openModBtn.dataset.openModule);
        return;
      }

      // Zakładki Kuźni i Profilu
      const fTab = e.target.closest('[data-forge-tab]');
      if (fTab) {
        forgeTab = fTab.dataset.forgeTab;
        document.querySelectorAll('[data-forge-tab]').forEach((b) => b.classList.toggle('active', b.dataset.forgeTab === forgeTab));
        V.Audio.playTab();
        renderForge();
        return;
      }

      const fMult = e.target.closest('[data-forge-mult]');
      if (fMult) {
        forgeMult = Number(fMult.dataset.forgeMult) || 1;
        document.querySelectorAll('[data-forge-mult]').forEach((b) => b.classList.toggle('active', Number(b.dataset.forgeMult) === forgeMult));
        V.Audio.playClick();
        renderForge();
        return;
      }

      const fExec = e.target.closest('[data-forge-exec]');
      if (fExec && !fExec.disabled && !fExec.hasAttribute('data-hold-ms')) {
        handleForgeExecute(fExec.dataset.forgeExec);
        return;
      }

      const pTab = e.target.closest('[data-profile-tab]');
      if (pTab) {
        profileTab = pTab.dataset.profileTab;
        V.Audio.playTab();
        renderProfile();
        return;
      }

      // Filtry rzadkości plecaka i kolekcji
      const invRar = e.target.closest('[data-inv-rarity]');
      if (invRar) {
        invFilters.rarity = invRar.dataset.invRarity;
        V.Audio.playClick();
        renderInventoryPane();
        return;
      }

      const colK = e.target.closest('[data-col-kind]');
      if (colK) {
        colKindFilter = colK.dataset.colKind;
        V.Audio.playClick();
        renderCollectionPane();
        return;
      }

      const colR = e.target.closest('[data-col-rarity]');
      if (colR) {
        colRarityFilter = colR.dataset.colRarity;
        V.Audio.playClick();
        renderCollectionPane();
        return;
      }

      // Animacje w ustawieniach
      const animBtn = e.target.closest('[data-anim-opt]');
      if (animBtn) {
        const lvl = animBtn.dataset.animOpt;
        V.State.updateSettings({ animLevel: lvl });
        if (V.Fx) V.Fx.setAnimLevel(lvl);
        V.Audio.playClick();
        renderSettings();
      }
    });

    // Hold-to-confirm dla Kuźni i akcji zbiorczych
    document.addEventListener('vault:holdconfirm', async (e) => {
      const fExec = e.target.closest('[data-forge-exec]');
      if (fExec && !fExec.disabled) {
        handleForgeExecute(fExec.dataset.forgeExec);
        return;
      }

      if (e.target.closest('#btnInvSellDupes')) {
        const res = V.Inventory.sellDuplicates();
        if (res.ok) {
          V.Audio.playSell();
          toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
          renderInventoryPane();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'warn');
        }
        return;
      }

      if (e.target.closest('#btnInvSalvageDupes')) {
        const res = V.Inventory.salvageDuplicates();
        if (res.ok) {
          V.Audio.playSalvage();
          toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
          renderInventoryPane();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'warn');
        }
        return;
      }

      if (e.target.closest('#btnInvSellAll')) {
        const res = V.Inventory.sellAllUnlocked();
        if (res.ok) {
          V.Audio.playSell();
          toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
          renderInventoryPane();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'warn');
        }
        return;
      }

      if (e.target.closest('#btnSaveApplyCode')) {
        const area = document.getElementById('saveCodeArea');
        const pass = document.getElementById('savePassInput');
        const res = await V.State.importFromTxt(area ? area.value : '', pass ? pass.value : '');
        if (res.ok) {
          V.Audio.playRarityDrop('epic', 'standard');
          toast(V.t('save.imported'), 'ok', 4200);
          refreshAllViews();
        } else {
          V.Audio.playError();
          toast(V.errorMessage(res.errorCode, res), 'error', 4200);
        }
        return;
      }

      if (e.target.closest('#btnResetAccount')) {
        const res = await V.State.resetAccount();
        if (res.ok) {
          V.Audio.playError();
          toast(V.t('save.resetDone'), 'warn', 4200);
          refreshAllViews();
        }
      }
    });

    // Powrót z aktywnego modułu
    const btnShopBack = document.getElementById('btnShopBack');
    if (btnShopBack) btnShopBack.addEventListener('click', () => { V.Audio.playClick(); closeModule('shop'); });
    const btnGamesBack = document.getElementById('btnGamesBack');
    if (btnGamesBack) btnGamesBack.addEventListener('click', () => { V.Audio.playClick(); closeModule('games'); });

    // Akcje w plecaku (delegacja)
    const invGrid = document.getElementById('invGrid');
    if (invGrid) {
      invGrid.addEventListener('click', (e) => {
        const lockBtn = e.target.closest('[data-item-lock]');
        if (lockBtn) {
          e.stopPropagation();
          const res = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
          if (res.ok) { V.Audio.playLock(res.locked); renderInventoryPane(); }
          return;
        }
        const sellBtn = e.target.closest('[data-item-sell]');
        if (sellBtn && !sellBtn.disabled) {
          e.stopPropagation();
          const res = V.Inventory.sellItem(sellBtn.dataset.itemSell);
          if (res.ok) {
            V.Audio.playSell();
            toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
            renderInventoryPane();
          } else {
            toast(V.errorMessage(res.errorCode, res), 'error');
          }
          return;
        }
        const salvBtn = e.target.closest('[data-item-salvage]');
        if (salvBtn && !salvBtn.disabled) {
          e.stopPropagation();
          const res = V.Inventory.salvageItem(salvBtn.dataset.itemSalvage);
          if (res.ok) {
            V.Audio.playSalvage();
            toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
            renderInventoryPane();
          } else {
            toast(V.errorMessage(res.errorCode, res), 'error');
          }
          return;
        }
        const card = e.target.closest('[data-item-detail]');
        if (card) openItemDetailModal(card.dataset.itemDetail);
      });
    }

    // Inputy plecaka
    const invSearch = document.getElementById('invSearch');
    if (invSearch) {
      invSearch.addEventListener('input', () => {
        invFilters.search = invSearch.value;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(renderInventoryPane, 130);
      });
    }
    const invSort = document.getElementById('invSort');
    if (invSort) {
      invSort.addEventListener('change', () => {
        invFilters.sort = invSort.value;
        V.Audio.playClick();
        renderInventoryPane();
      });
    }
    const invFin = document.getElementById('invFinishFilter');
    if (invFin) {
      invFin.addEventListener('change', () => {
        invFilters.finish = invFin.value;
        V.Audio.playClick();
        renderInventoryPane();
      });
    }

    // Bank: odbiór bonusów
    const btnH = document.getElementById('btnClaimHourly');
    if (btnH) {
      btnH.addEventListener('click', () => {
        const res = V.Economy.claimHourly();
        if (res.ok) {
          V.Audio.playRarityDrop('uncommon', 'standard');
          toast(V.t('bank.claimed', { reward: formatCurrencyMapPlain(res.rewards, '+') }), 'ok');
          renderBank();
          renderHud();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'error');
        }
      });
    }

    const btnD = document.getElementById('btnClaimDaily');
    if (btnD) {
      btnD.addEventListener('click', () => {
        const res = V.Economy.claimDaily();
        if (res.ok) {
          V.Audio.playRarityDrop(res.isMilestone ? 'legendary' : 'rare', res.isMilestone ? 'gold' : 'standard');
          if (res.isMilestone && V.Fx) V.Fx.celebrateRarity('legendary', 'gold', btnD);
          toast(V.t('bank.claimed', { reward: formatCurrencyMapPlain(res.rewards, '+') }), 'ok');
          renderBank();
          renderHud();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'error');
        }
      });
    }

    const btnB = document.getElementById('btnClaimBailout');
    if (btnB) {
      btnB.addEventListener('click', () => {
        const res = V.Economy.claimBailout();
        if (res.ok) {
          V.Audio.playSell();
          toast(V.t('bank.claimed', { reward: formatCurrencyMapPlain(res.rewards, '+') }), 'ok');
          renderBank();
          renderHud();
        } else {
          toast(V.errorMessage(res.errorCode, res), 'error');
        }
      });
    }

    // Centrum zapisu .TXT
    const btnExp = document.getElementById('btnSaveExportTxt');
    const btnImp = document.getElementById('btnSaveImportTxt');
    const btnCopy = document.getElementById('btnSaveCopyCode');
    const fileInp = document.getElementById('saveFileInput');
    const passInp = document.getElementById('savePassInput');
    const codeArea = document.getElementById('saveCodeArea');

    if (btnExp) {
      btnExp.addEventListener('click', async () => {
        const res = await V.State.exportToTxt(passInp ? passInp.value : '');
        if (!res.ok) {
          toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        if (codeArea) codeArea.value = res.text;
        const blob = new Blob([res.text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mecepy-vault-save-rev${res.meta.rev}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        V.Audio.playClick();
        toast(V.t('save.exported'), 'ok');
      });
    }

    if (btnCopy) {
      btnCopy.addEventListener('click', async () => {
        const res = await V.State.exportToTxt(passInp ? passInp.value : '');
        if (!res.ok) {
          toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        if (codeArea) codeArea.value = res.text;
        try {
          await navigator.clipboard.writeText(res.text);
          toast(V.t('save.copied'), 'ok');
        } catch (err) {
          toast(V.t('save.exported'), 'info');
        }
      });
    }

    if (btnImp && fileInp) {
      btnImp.addEventListener('click', () => fileInp.click());
      fileInp.addEventListener('change', async () => {
        const file = fileInp.files && fileInp.files[0];
        fileInp.value = '';
        if (!file) return;
        const text = await file.text();
        if (codeArea) codeArea.value = text;
        const res = await V.State.importFromTxt(text, passInp ? passInp.value : '');
        if (res.ok) {
          V.Audio.playRarityDrop('epic', 'standard');
          toast(V.t('save.imported'), 'ok', 4200);
          refreshAllViews();
        } else {
          V.Audio.playError();
          toast(V.errorMessage(res.errorCode, res), 'error', 4200);
        }
      });
    }

    // Ustawienia
    const setThemeSync = document.getElementById('setThemeSync');
    if (setThemeSync) {
      setThemeSync.addEventListener('change', () => {
        V.State.updateSettings({ themeSync: setThemeSync.checked });
        V.Audio.playToggle(setThemeSync.checked);
      });
    }
    const setFastOpen = document.getElementById('setFastOpen');
    if (setFastOpen) {
      setFastOpen.addEventListener('change', () => {
        V.State.updateSettings({ fastOpen: setFastOpen.checked });
        V.Audio.playToggle(setFastOpen.checked);
      });
    }
    const setSoundMaster = document.getElementById('setSoundMaster');
    if (setSoundMaster) {
      setSoundMaster.addEventListener('input', () => {
        const v = Math.max(0, Math.min(100, Number(setSoundMaster.value) || 0));
        const lbl = document.getElementById('setSoundMasterVal');
        if (lbl) lbl.textContent = `${v}%`;
        V.State.updateSettings({ soundMaster: v / 100 });
        if (V.Audio && V.Audio.applySettings) V.Audio.applySettings(V.State.getState().settings);
      });
    }
    const setSoundUi = document.getElementById('setSoundUi');
    if (setSoundUi) {
      setSoundUi.addEventListener('change', () => {
        V.State.updateSettings({ soundUi: setSoundUi.checked });
        if (V.Audio && V.Audio.applySettings) V.Audio.applySettings(V.State.getState().settings);
      });
    }
    const setSoundGames = document.getElementById('setSoundGames');
    if (setSoundGames) {
      setSoundGames.addEventListener('change', () => {
        V.State.updateSettings({ soundGames: setSoundGames.checked });
        if (V.Audio && V.Audio.applySettings) V.Audio.applySettings(V.State.getState().settings);
      });
    }

    // Modale
    const btnCloseDetail = document.getElementById('btnCloseDetailModal');
    const detailModal = document.getElementById('detailModal');
    if (btnCloseDetail) btnCloseDetail.addEventListener('click', closeDetailModal);
    if (detailModal) {
      detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) closeDetailModal();
      });
    }

    const btnWelcomeAccept = document.getElementById('btnWelcomeAccept');
    if (btnWelcomeAccept) {
      btnWelcomeAccept.addEventListener('click', () => {
        V.State.updateSettings({ welcomeAccepted: true });
        const m = document.getElementById('welcomeModal');
        if (m) m.classList.remove('open');
        V.Audio.playClick();
      });
    }

    const btnTakeOver = document.getElementById('btnTakeOverTab');
    if (btnTakeOver) {
      btnTakeOver.addEventListener('click', async () => {
        await V.State.takeOverTab();
        const m = document.getElementById('multiTabModal');
        if (m) m.classList.remove('open');
        refreshAllViews();
      });
    }
  }

  function refreshAllViews() {
    renderHud();
    if (currentView === 'shop') renderHub('shop');
    else if (currentView === 'games') renderHub('games');
    else if (currentView === 'forge') renderForge();
    else if (currentView === 'bank') renderBank();
    else if (currentView === 'profile') renderProfile();
    else if (currentView === 'settings') renderSettings();
  }

  function init(vaultApi) {
    V = vaultApi;

    injectHudCurrencyGuideButton();
    bindHoldToConfirm();
    bindHelpAndLongPress();
    bindGlobalUiEvents();

    // Ekran powitalny (tylko przy pierwszym wejściu)
    const s = V.State.getState();
    if (s && s.settings && !s.settings.welcomeAccepted) {
      const wm = document.getElementById('welcomeModal');
      if (wm) wm.classList.add('open');
    }

    V.on('state:change', () => {
      renderHud();
      if (currentView === 'profile') renderProfile();
      else if (currentView === 'bank') renderBank();
      else if (currentView === 'forge') renderForge();
    });

    V.on('economy:balance', () => {
      renderHud();
      if (currentView === 'forge') renderForge();
    });

    V.on('economy:levelup', ({ level, rewardMc }) => {
      V.Audio.playRarityDrop('epic', 'gold');
      toast(`${V.t('app.levelFull', { lvl: level })} (+${V.formatNumber(rewardMc)} MC)`, 'ok', 4200);
    });

    V.on('tab:locked', () => {
      const m = document.getElementById('multiTabModal');
      if (m) m.classList.add('open');
    });

    V.on('game:registered', (mod) => {
      if (mod && mod.category === currentView && !activeModule[currentView]) {
        renderHub(currentView);
      }
    });

    V.I18n.onChange(() => {
      // Odświeżenie etykiet sortowania w plecaku po zmianie języka
      const sortSel = document.getElementById('invSort');
      if (sortSel) delete sortSel.dataset.v2Upgraded;
      const adv = document.getElementById('invAdvancedBar');
      if (adv) adv.remove();

      refreshAllViews();
      ['shop', 'games'].forEach((cat) => {
        if (activeModule[cat] && typeof activeModule[cat].onLangChange === 'function') {
          activeModule[cat].onLangChange();
        }
      });
    });

    // Odświeżanie timerów w Banku i kropki HUD co 1 s
    clearInterval(bankInterval);
    bankInterval = setInterval(() => {
      if (document.hidden) return;
      renderHud();
      if (currentView === 'bank') renderBank();
    }, 1000);

    refreshAllViews();
  }

  window.VaultUI = Object.freeze({
    init,
    toast,
    switchView,
    openModule,
    closeModule,
    renderItemCard,
    openItemDetailModal,
    openOddsModal,
    openCurrencyGuideModal,
    formatCurrencyInline,
    formatCurrencyMapPlain,
    formatCurrencyMapHtml
  });
})();
