/* ==========================================================================
   MECEPY VAULT — Etap 2 (3/3): Warstwa interfejsu, nawigacja, HUD,
   Bank/Bonusy, Kuźnia Walut, Profil/Ekwipunek/Kolekcja/Zapis .txt i Ustawienia
   Eksport pomocniczy: window.MecepyVault.UI
   Zależności: window.MecepyVault (vault-core.js + moduły 1–9)
   ========================================================================== */
(function () {
  'use strict';

  // Dodatkowe etykiety UI dla 3 języków (PL / EN / ES)
  const UI_EXTRA_DICT = {
    pl: {
      'ui.hubComingSoon': 'Dostępne w kolejnym etapie',
      'ui.hubStage': 'Etap {stage}',
      'ui.hubOpenModule': 'Otwórz moduł',
      'ui.hubActiveSession': 'Aktywna runda',
      'ui.moduleDesc.cases': 'Skrzynki z paskiem losowania CS, podglądem szans % i otwieraniem 1×–3×.',
      'ui.moduleDesc.packs': 'Paczki 3–5 kart kolekcjonerskich 3D z wykończeniami Foil, Holo i Gold.',
      'ui.moduleDesc.scratch': 'Fizyczne zdrapki na Canvas dla walut MC, CR i sezonowych ST.',
      'ui.moduleDesc.upgrader': 'Ryzykowne ulepszanie posiadanej karty lub waluty na droższy cel.',
      'ui.moduleDesc.contracts': 'Kontrakty Trade-Up: wymień 5 przedmiotów na 1 o wyższej rzadkości.',
      'ui.moduleDesc.mines': 'Saper 5×5 z dynamicznym mnożnikiem i wypłatą w dowolnym momencie.',
      'ui.moduleDesc.crash': 'Mnożnik rakiety w czasie rzeczywistym — wypłać przed eksplozją.',
      'ui.moduleDesc.plinko': 'Fizyka kulek odbijających się od pinów do koszyków mnożników.',
      'ui.moduleDesc.safe': 'Otwieraj 3 z 9 skrytek sejfu i unikaj alarmu, by zgarnąć łup.',
      'ui.hourlyBonusNote': 'Premia za poziom: +{pct}%',
      'ui.bailoutUsage': 'Użyto dzisiaj: {used}/{max} • Majątek: {worth} MC',
      'ui.bailoutAvailable': 'Dostępne — kliknij, aby odebrać awaryjne wsparcie.',
      'ui.forgeUseStab': 'Stabilizator (+{bonus}% za {cost} SH)',
      'ui.forgeHoldLabel': 'Przytrzymaj ({mult}×)',
      'ui.forgeWinLoss': 'Kuźnia (sukces / błąd)',
      'ui.noBestDrop': 'Brak',
      'ui.discoveredCount': 'Trafiono: {count}×',
      'ui.undiscovered': 'Nieodkryte',
      'ui.itemKind.item': 'Przedmiot',
      'ui.itemKind.card': 'Karta',
      'ui.itemKind.collectible': 'Kolekcjonerski',
      'ui.floatTier.pristine': 'Perfekcyjny (+50%)',
      'ui.floatTier.mint': 'Idealny (+25%)',
      'ui.floatTier.clean': 'Czysty (+10%)',
      'ui.floatTier.standard': 'Standardowy',
      'ui.floatTier.worn': 'Zużyty (-8%)',
      'ui.importConfirmTitle': 'Potwierdź wczytanie zapisu (.txt)',
      'ui.importConfirmDesc': 'Wczytanie pliku nadpisze obecny stan konta w tej przeglądarce (poprzedni zapis trafi do kopii bezpieczeństwa).',
      'ui.importMetaDate': 'Data eksportu',
      'ui.importMetaMode': 'Szyfrowanie',
      'ui.importModePass': 'Chroniony hasłem użytkownika',
      'ui.importModeAuto': 'Automatyczny klucz AES-256-GCM',
      'ui.importHoldBtn': 'Przytrzymaj, aby wczytać zapis',
      'ui.oddsTitle': 'Szanse trafienia (%)',
      'ui.oddsBaseVal': 'Wartość bazowa',
      'ui.emptyFiltered': 'Brak przedmiotów pasujących do wybranych filtrów.',
      'ui.hudBonusReady': 'Odbierz!',
      'ui.passNeedNotice': 'Plik wymaga hasła — wpisz je poniżej i przytrzymaj przycisk wczytania.'
    },
    en: {
      'ui.hubComingSoon': 'Available in next stage',
      'ui.hubStage': 'Stage {stage}',
      'ui.hubOpenModule': 'Open module',
      'ui.hubActiveSession': 'Active round',
      'ui.moduleDesc.cases': 'CS-style roll cases with exact % odds preview and 1×–3× opening.',
      'ui.moduleDesc.packs': '3D collectible card packs (3–5 cards) with Foil, Holo & Gold finishes.',
      'ui.moduleDesc.scratch': 'Interactive Canvas scratch cards for MC, CR, and seasonal ST.',
      'ui.moduleDesc.upgrader': 'Upgrade an owned item or currency into a higher-tier target.',
      'ui.moduleDesc.contracts': 'Trade-Up Contracts: exchange 5 items for 1 higher rarity item.',
      'ui.moduleDesc.mines': '5×5 Mines board with rising multipliers and instant cashout.',
      'ui.moduleDesc.crash': 'Live rocket multiplier — cash out before the explosion.',
      'ui.moduleDesc.plinko': 'Pin-bouncing ball physics dropping into multiplier buckets.',
      'ui.moduleDesc.safe': 'Crack 3 of 9 vault compartments while avoiding the alarm.',
      'ui.hourlyBonusNote': 'Level bonus: +{pct}%',
      'ui.bailoutUsage': 'Used today: {used}/{max} • Net worth: {worth} MC',
      'ui.bailoutAvailable': 'Eligible — click to claim emergency grant.',
      'ui.forgeUseStab': 'Stabilizer (+{bonus}% for {cost} SH)',
      'ui.forgeHoldLabel': 'Hold ({mult}×)',
      'ui.forgeWinLoss': 'Forge (win / fail)',
      'ui.noBestDrop': 'None',
      'ui.discoveredCount': 'Found: {count}×',
      'ui.undiscovered': 'Undiscovered',
      'ui.itemKind.item': 'Item',
      'ui.itemKind.card': 'Card',
      'ui.itemKind.collectible': 'Collectible',
      'ui.floatTier.pristine': 'Pristine (+50%)',
      'ui.floatTier.mint': 'Mint (+25%)',
      'ui.floatTier.clean': 'Clean (+10%)',
      'ui.floatTier.standard': 'Standard',
      'ui.floatTier.worn': 'Worn (-8%)',
      'ui.importConfirmTitle': 'Confirm save import (.txt)',
      'ui.importConfirmDesc': 'Loading this file will replace your current browser save (a safety backup is created automatically).',
      'ui.importMetaDate': 'Exported at',
      'ui.importMetaMode': 'Encryption',
      'ui.importModePass': 'User passphrase protected',
      'ui.importModeAuto': 'Automatic AES-256-GCM key',
      'ui.importHoldBtn': 'Hold to restore save',
      'ui.oddsTitle': 'Drop Odds (%)',
      'ui.oddsBaseVal': 'Base value',
      'ui.emptyFiltered': 'No items match the current filters.',
      'ui.hudBonusReady': 'Claim!',
      'ui.passNeedNotice': 'Passphrase required — enter it below and hold to restore.'
    },
    es: {
      'ui.hubComingSoon': 'Disponible en la siguiente etapa',
      'ui.hubStage': 'Etapa {stage}',
      'ui.hubOpenModule': 'Abrir módulo',
      'ui.hubActiveSession': 'Partida activa',
      'ui.moduleDesc.cases': 'Cajas con tira estilo CS, probabilidades exactas y apertura 1×–3×.',
      'ui.moduleDesc.packs': 'Sobres de 3–5 cartas 3D con acabados Foil, Holo y Oro.',
      'ui.moduleDesc.scratch': 'Rascas interactivos en Canvas para MC, CR y fichas ST.',
      'ui.moduleDesc.upgrader': 'Mejora un objeto o moneda hacia un objetivo de mayor valor.',
      'ui.moduleDesc.contracts': 'Contratos Trade-Up: cambia 5 objetos por 1 de mayor rareza.',
      'ui.moduleDesc.mines': 'Tablero Minas 5×5 con multiplicador creciente y retiro libre.',
      'ui.moduleDesc.crash': 'Multiplicador de cohete en vivo — retira antes de explotar.',
      'ui.moduleDesc.plinko': 'Física de bolas rebotando hacia casillas multiplicadoras.',
      'ui.moduleDesc.safe': 'Abre 3 de 9 compartimentos de la bóveda evitando la alarma.',
      'ui.hourlyBonusNote': 'Bono por nivel: +{pct}%',
      'ui.bailoutUsage': 'Usado hoy: {used}/{max} • Patrimonio: {worth} MC',
      'ui.bailoutAvailable': 'Disponible — pulsa para reclamar ayuda.',
      'ui.forgeUseStab': 'Estabilizador (+{bonus}% por {cost} SH)',
      'ui.forgeHoldLabel': 'Mantén ({mult}×)',
      'ui.forgeWinLoss': 'Forja (éxito / fallo)',
      'ui.noBestDrop': 'Ninguno',
      'ui.discoveredCount': 'Obtenido: {count}×',
      'ui.undiscovered': 'Sin descubrir',
      'ui.itemKind.item': 'Objeto',
      'ui.itemKind.card': 'Carta',
      'ui.itemKind.collectible': 'Coleccionable',
      'ui.floatTier.pristine': 'Impecable (+50%)',
      'ui.floatTier.mint': 'Excelente (+25%)',
      'ui.floatTier.clean': 'Limpio (+10%)',
      'ui.floatTier.standard': 'Estándar',
      'ui.floatTier.worn': 'Gastado (-8%)',
      'ui.importConfirmTitle': 'Confirmar carga (.txt)',
      'ui.importConfirmDesc': 'Cargar este archivo reemplazará tu progreso actual en este navegador (se creará una copia de seguridad automática).',
      'ui.importMetaDate': 'Fecha de exportación',
      'ui.importMetaMode': 'Cifrado',
      'ui.importModePass': 'Protegido con contraseña',
      'ui.importModeAuto': 'Clave automática AES-256-GCM',
      'ui.importHoldBtn': 'Mantén para restaurar',
      'ui.oddsTitle': 'Probabilidades (%)',
      'ui.oddsBaseVal': 'Valor base',
      'ui.emptyFiltered': 'No hay objetos que coincidan con los filtros.',
      'ui.hudBonusReady': '¡Reclamar!',
      'ui.passNeedNotice': 'Requiere contraseña — escríbela abajo y mantén pulsado para cargar.'
    }
  };

  // Planowane karty Hubów (aktywują się automatycznie, gdy dany plik mod-*.js wywoła Vault.registerGame)
  const PLANNED_MODULES = {
    shop: [
      { id: 'cases',   icon: '▣', stage: 3, titleKey: 'games.cases',   descKey: 'ui.moduleDesc.cases' },
      { id: 'packs',   icon: '♠', stage: 3, titleKey: 'games.packs',   descKey: 'ui.moduleDesc.packs' },
      { id: 'scratch', icon: '✦', stage: 3, titleKey: 'games.scratch', descKey: 'ui.moduleDesc.scratch' }
    ],
    games: [
      { id: 'upgrader',  icon: '▲', stage: 4, titleKey: 'games.upgrader',  descKey: 'ui.moduleDesc.upgrader' },
      { id: 'contracts', icon: '⬢', stage: 4, titleKey: 'games.contracts', descKey: 'ui.moduleDesc.contracts' },
      { id: 'mines',     icon: '◈', stage: 5, titleKey: 'games.mines',     descKey: 'ui.moduleDesc.mines' },
      { id: 'crash',     icon: '⚡', stage: 5, titleKey: 'games.crash',     descKey: 'ui.moduleDesc.crash' },
      { id: 'plinko',    icon: '◉', stage: 5, titleKey: 'games.plinko',    descKey: 'ui.moduleDesc.plinko' },
      { id: 'safe',      icon: '⬡', stage: 5, titleKey: 'games.safe',      descKey: 'ui.moduleDesc.safe' }
    ]
  };

  const VALID_VIEWS = ['shop', 'games', 'forge', 'bank', 'profile', 'settings'];

  // Stan lokalny UI
  const uiState = {
    view: 'shop',
    profileTab: 'overview',
    forgeTab: 'transmute',
    forgeMult: 1,
    forgeStabilizers: Object.create(null),
    invSearch: '',
    invSort: 'newest',
    invRarity: 'all',
    invFinish: 'all',
    colRarity: 'all',
    activeModule: { shop: null, games: null },
    prevBalances: { MC: 0, SH: 0, CR: 0, NV: 0, ST: 0 },
    searchDebounce: null
  };

  let V = null; // Referencja do window.MecepyVault

  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // 1. TŁO KOSMOSU (#spaceCanvas) — LEKKIE I RESPEKTUJĄCE POZIOM ANIMACJI
  // =========================================================================
  function initSpaceBackground() {
    const canvas = $('spaceCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stars = [];
    let rafId = null;

    function buildStars() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth || 800;
      const h = window.innerHeight || 600;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const level = V && V.Fx ? V.Fx.getAnimLevel() : 'full';
      const baseCount = w < 640 ? 48 : 88;
      const count = level === 'off' ? 35 : (level === 'medium' ? Math.round(baseCount * 0.65) : baseCount);

      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.45 + Math.random() * 1.25,
        a: 0.18 + Math.random() * 0.55,
        vy: 0.04 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2
      }));
    }

    function drawStatic() {
      const w = window.innerWidth || 800;
      const h = window.innerHeight || 600;
      ctx.clearRect(0, 0, w, h);
      const isLight = document.documentElement.getAttribute('data-vault-theme-sync') === 'on' &&
        ['dzien-bieli', 'dzien-google'].includes(document.documentElement.getAttribute('data-season') || '');
      const col = isLight ? '15, 23, 42' : '255, 255, 255';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.fillStyle = `rgba(${col}, ${(s.a * (isLight ? 0.16 : 0.7)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(now) {
      const level = V && V.Fx ? V.Fx.getAnimLevel() : 'full';
      if (document.hidden || level === 'off') {
        rafId = null;
        if (level === 'off') drawStatic();
        return;
      }

      const w = window.innerWidth || 800;
      const h = window.innerHeight || 600;
      ctx.clearRect(0, 0, w, h);

      const isLight = document.documentElement.getAttribute('data-vault-theme-sync') === 'on' &&
        ['dzien-bieli', 'dzien-google'].includes(document.documentElement.getAttribute('data-season') || '');
      const col = isLight ? '15, 23, 42' : '255, 255, 255';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y -= s.vy;
        if (s.y < -4) {
          s.y = h + 4;
          s.x = Math.random() * w;
        }
        const twinkle = level === 'full' ? (0.65 + 0.35 * Math.sin(now * 0.0014 + s.phase)) : 0.85;
        const alpha = s.a * twinkle * (isLight ? 0.16 : 0.85);
        ctx.fillStyle = `rgba(${col}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(loop);
    }

    function restart() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      buildStars();
      const level = V && V.Fx ? V.Fx.getAnimLevel() : 'full';
      if (level === 'off') {
        drawStatic();
      } else if (!document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    }

    window.addEventListener('resize', restart, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && rafId === null) restart();
    });

    if (V) {
      V.on('state:change', ({ reason }) => {
        if (reason === 'settings' || reason === 'init') restart();
      });
      V.on('theme:change', () => {
        if (V.Fx.getAnimLevel() === 'off') drawStatic();
      });
    }

    restart();
  }

  // =========================================================================
  // 2. POMOCNIKI FORMATOWANIA I WSPÓLNE KOMPONENTY (EKSPORTOWANE W Vault.UI)
  // =========================================================================
  function getCurrencyColor(code) {
    const c = V.Catalog.CURRENCIES[code];
    return c ? c.color : '#f3f4f6';
  }

  function formatCurrencyInline(code, amount) {
    const col = getCurrencyColor(code);
    const short = V.t(`currency.${code}.short`);
    return `<span style="color:${col};font-variant-numeric:tabular-nums;">${V.formatNumber(amount)} ${V.escapeHtml(short)}</span>`;
  }

  function formatCurrencyMap(map, prefix = '+') {
    const parts = [];
    V.Catalog.CURRENCY_ORDER.forEach((code) => {
      const val = Number(map && map[code]) || 0;
      if (val > 0) {
        parts.push(`<span style="color:${getCurrencyColor(code)};">${prefix}${V.formatNumber(val)} ${V.escapeHtml(V.t(`currency.${code}.short`))}</span>`);
      }
    });
    return parts.join(' <span style="color:var(--v-text-muted);">•</span> ');
  }

  function formatCurrencyMapPlain(map, prefix = '+') {
    const parts = [];
    V.Catalog.CURRENCY_ORDER.forEach((code) => {
      const val = Number(map && map[code]) || 0;
      if (val > 0) {
        parts.push(`${prefix}${V.formatNumber(val)} ${V.t(`currency.${code}.short`)}`);
      }
    });
    return parts.join(' • ');
  }

  // Uniwersalny generator karty przedmiotu / karty kolekcjonerskiej (używany też w Etapie 3–5)
  function renderItemCard(item, opts = {}) {
    const rarity = item.rarity || 'common';
    const finish = item.finish || 'standard';
    const showActions = Boolean(opts.showActions);
    const showLock = Boolean(opts.showLock);
    const selectable = Boolean(opts.selectable);
    const selected = Boolean(opts.selected);
    const clickableDetail = opts.clickableDetail !== false;
    const isCard = item.kind === 'card' && item.stats;

    const floatVal = typeof item.float === 'number' ? item.float : 0.5;
    const floatPct = Math.min(98, Math.max(2, floatVal * 100)).toFixed(1);
    const finishTag = finish !== 'standard'
      ? `<span class="v-tag v-tag-finish-${V.escapeHtml(finish)}">${V.escapeHtml(V.t(`finish.${finish}`))}</span>`
      : `<span class="v-tag" style="color:${item.rarityDef ? item.rarityDef.color : '#94a3b8'};">${V.escapeHtml(V.t(`rarity.${rarity}`))}</span>`;

    const lockBtn = showLock
      ? `<button type="button" class="v-lock-btn ${item.locked ? 'is-locked' : ''}" data-item-lock="${V.escapeHtml(item.uid)}" title="${V.escapeHtml(V.t(item.locked ? 'action.unlock' : 'action.lock'))}" aria-label="Lock">${item.locked ? '🔒' : '🔓'}</button>`
      : '';

    const statsHtml = isCard
      ? `<div class="v-card-stats">
           <span class="v-card-stat">ATK ${item.stats.atk}</span>
           <span class="v-card-stat">DEF ${item.stats.def}</span>
           <span class="v-card-stat">LCK ${item.stats.luck}</span>
         </div>`
      : '';

    const actionsHtml = showActions
      ? `<div class="v-item-actions">
           <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-item-sell="${V.escapeHtml(item.uid)}" ${item.locked ? 'disabled' : ''}>${V.escapeHtml(V.t('action.sell'))}</button>
           <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-item-salvage="${V.escapeHtml(item.uid)}" ${item.locked ? 'disabled' : ''}>+${V.formatNumber(item.salvageValue)} SH</button>
         </div>`
      : '';

    return `
      <article class="v-item-card rarity-${V.escapeHtml(rarity)} finish-${V.escapeHtml(finish)} ${selected ? 'is-selected' : ''}"
        data-tilt
        ${item.uid ? `data-item-uid="${V.escapeHtml(item.uid)}"` : ''}
        ${clickableDetail && item.uid ? `data-item-detail="${V.escapeHtml(item.uid)}"` : ''}
        ${selectable && item.uid ? `data-item-select="${V.escapeHtml(item.uid)}"` : ''}
        style="${clickableDetail || selectable ? 'cursor:pointer;' : ''}">
        <div class="v-item-top">
          ${finishTag}
          ${lockBtn}
        </div>
        <div class="v-item-art" aria-hidden="true">${V.escapeHtml(item.icon || '◈')}</div>
        <div class="v-item-name">${V.escapeHtml(item.name || item.itemId)}</div>
        <div class="v-item-meta">
          <span>F: ${floatVal.toFixed(4)}</span>
          <span>#${V.escapeHtml((item.serial || '').slice(-4))}</span>
        </div>
        <div class="v-float-bar" aria-hidden="true"><span class="v-float-pin" style="left:${floatPct}%;"></span></div>
        ${statsHtml}
        <div class="v-item-price">
          <span>${formatCurrencyInline(item.sellCurrency || 'MC', item.value || 0)}</span>
        </div>
        ${actionsHtml}
      </article>
    `;
  }

  // =========================================================================
  // 3. MODALE (POWITALNY, BLOKADA 2. KARTY, SZCZEGÓŁY / SZANSE)
  // =========================================================================
  function syncModalBodyLock() {
    const anyOpen = Boolean(document.querySelector('.v-modal-backdrop.open'));
    document.body.classList.toggle('v-modal-open', anyOpen);
  }

  function openDetailModal(title, bodyHtml, onBind) {
    const modal = $('detailModal');
    const titleEl = $('detailModalTitle');
    const bodyEl = $('detailModalBody');
    if (!modal || !titleEl || !bodyEl) return;

    titleEl.textContent = String(title || '');
    bodyEl.innerHTML = bodyHtml || '';
    modal.classList.add('open');
    syncModalBodyLock();
    V.Audio.playModal(true);

    if (typeof onBind === 'function') {
      try { onBind(bodyEl); } catch (e) {}
    }
  }

  function closeDetailModal() {
    const modal = $('detailModal');
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    syncModalBodyLock();
    V.Audio.playModal(false);
  }

  function openItemDetailModal(uid) {
    const item = V.Inventory.getEnrichedItem(uid);
    if (!item) return;

    const kindLabel = V.t(`ui.itemKind.${item.kind || 'item'}`);
    const tierLabel = V.t(`ui.floatTier.${item.floatTier || 'standard'}`);
    const rarityLabel = V.t(`rarity.${item.rarity}`);
    const finishLabel = V.t(`finish.${item.finish}`);
    const floatPct = Math.min(98, Math.max(2, (item.float || 0.5) * 100)).toFixed(1);

    const statsBlock = item.stats
      ? `<div class="v-card-stats" style="font-size:0.78rem;">
           <span class="v-card-stat">ATK ${item.stats.atk}</span>
           <span class="v-card-stat">DEF ${item.stats.def}</span>
           <span class="v-card-stat">LCK ${item.stats.luck}</span>
         </div>`
      : '';

    const html = `
      <div class="v-item-card rarity-${V.escapeHtml(item.rarity)} finish-${V.escapeHtml(item.finish)}" style="pointer-events:none;">
        <div class="v-item-top">
          <span class="v-tag" style="color:${item.rarityDef.color};">${V.escapeHtml(rarityLabel)}</span>
          <span class="v-tag v-tag-finish-${V.escapeHtml(item.finish)}">${V.escapeHtml(finishLabel)}</span>
        </div>
        <div class="v-item-art" style="height:92px;font-size:2.6rem;">${V.escapeHtml(item.icon)}</div>
        ${statsBlock}
      </div>

      <div class="v-stat-grid">
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(V.t('profile.value'))}</span>
          <span class="v-stat-val">${formatCurrencyInline(item.sellCurrency, item.value)}</span>
        </div>
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(V.t('action.salvage'))}</span>
          <span class="v-stat-val">${formatCurrencyInline('SH', item.salvageValue)}</span>
        </div>
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(V.t('profile.float'))}</span>
          <span class="v-stat-val" style="font-size:0.86rem;">${item.float.toFixed(4)} <small style="color:var(--v-text-muted);font-weight:500;">(${V.escapeHtml(tierLabel)})</small></span>
        </div>
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(V.t('profile.serial'))}</span>
          <span class="v-stat-val" style="font-size:0.84rem;font-family:ui-monospace,monospace;">${V.escapeHtml(item.serial)}</span>
        </div>
      </div>

      <div class="v-float-bar"><span class="v-float-pin" style="left:${floatPct}%;"></span></div>
      <div style="font-size:0.75rem;color:var(--v-text-muted);display:flex;justify-content:space-between;">
        <span>${V.escapeHtml(kindLabel)}</span>
        <span>${item.locked ? '🔒 ' + V.escapeHtml(V.t('profile.lockedNote')) : ''}</span>
      </div>

      <div class="v-btn-row" style="justify-content:flex-end;">
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="btnModalLockItem">${item.locked ? '🔓 ' + V.escapeHtml(V.t('action.unlock')) : '🔒 ' + V.escapeHtml(V.t('action.lock'))}</button>
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="btnModalSalvageItem" ${item.locked ? 'disabled' : ''}>${V.escapeHtml(V.t('action.salvage'))} (+${V.formatNumber(item.salvageValue)} SH)</button>
        <button type="button" class="v-btn v-btn-primary v-btn-sm" id="btnModalSellItem" ${item.locked ? 'disabled' : ''}>${V.escapeHtml(V.t('action.sell'))} (+${V.formatNumber(item.value)} ${V.escapeHtml(V.t(`currency.${item.sellCurrency}.short`))})</button>
      </div>
    `;

    openDetailModal(item.name, html, (body) => {
      body.querySelector('#btnModalLockItem').addEventListener('click', () => {
        const res = V.Inventory.toggleLock(item.uid);
        if (res.ok) {
          V.Audio.playLock(res.locked);
          openItemDetailModal(item.uid);
        }
      });

      body.querySelector('#btnModalSellItem').addEventListener('click', () => {
        const res = V.Inventory.sellItem(item.uid);
        if (res.ok) {
          V.Audio.playSell();
          V.toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
          closeDetailModal();
        } else {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
        }
      });

      body.querySelector('#btnModalSalvageItem').addEventListener('click', () => {
        const res = V.Inventory.salvageItem(item.uid);
        if (res.ok) {
          V.Audio.playSalvage();
          V.toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
          closeDetailModal();
        } else {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
        }
      });
    });
  }

  // Podgląd szans % dla dowolnej skrzynki, paczki kart lub zdrapki (gotowe dla Etapu 3)
  function openOddsModal(type, id) {
    const odds = V.getContainerOdds(type, id);
    if (!odds.length) return;

    let def = null;
    if (type === 'case') def = V.Catalog.getCase(id);
    else if (type === 'pack') def = V.Catalog.getPack(id);
    else if (type === 'scratch') def = V.Catalog.getScratch(id);

    const title = def ? `${V.pick(def.name)} — ${V.t('ui.oddsTitle')}` : V.t('ui.oddsTitle');

    const rowsHtml = odds.map((o) => {
      if (type === 'scratch') {
        const rDef = V.Catalog.RARITIES[o.tier];
        const col = rDef ? rDef.color : 'var(--v-text-muted)';
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid var(--v-border);border-left:3px solid ${col};">
            <span style="font-size:0.84rem;font-weight:600;color:${o.amount > 0 ? 'var(--v-text)' : 'var(--v-text-muted)'};">${V.escapeHtml(o.label)}</span>
            <strong style="font-size:0.82rem;font-variant-numeric:tabular-nums;color:${col};">${o.percent.toFixed(2)}%</strong>
          </div>
        `;
      }

      const col = o.rarityDef ? o.rarityDef.color : '#94a3b8';
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid var(--v-border);border-left:3px solid ${col};">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span style="color:${col};font-size:1.05rem;">${V.escapeHtml(o.icon)}</span>
            <div style="min-width:0;">
              <div style="font-size:0.84rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${V.escapeHtml(o.name)}</div>
              <div style="font-size:0.72rem;color:var(--v-text-muted);">${V.escapeHtml(V.t(`rarity.${o.rarity}`))} • ${V.escapeHtml(V.t('ui.oddsBaseVal'))}: ${formatCurrencyInline(o.sellCurrency, o.baseValue)}</div>
            </div>
          </div>
          <strong style="font-size:0.82rem;font-variant-numeric:tabular-nums;color:${col};flex-shrink:0;">${o.percent.toFixed(2)}%</strong>
        </div>
      `;
    }).join('');

    openDetailModal(title, `<div style="display:flex;flex-direction:column;gap:6px;">${rowsHtml}</div>`);
  }

  function showWelcomeIfNeeded() {
    const s = V.State.getState();
    const modal = $('welcomeModal');
    if (!modal || !s) return;
    if (!s.welcomeAccepted) {
      modal.classList.add('open');
      syncModalBodyLock();
    }
  }

  function syncMultiTabModal(locked) {
    const modal = $('multiTabModal');
    if (!modal) return;
    modal.classList.toggle('open', Boolean(locked));
    syncModalBodyLock();
  }

  // =========================================================================
  // 4. HUD, POZIOM / XP, WALUTY I MOTYW SEZONOWY
  // =========================================================================
  function renderHud(options = {}) {
    const animate = options.animate !== false;
    const balances = V.Economy.getAllBalances();
    const prog = V.Economy.getLevelProgress();
    const s = V.State.getState();
    const rewards = V.Economy.getRewardsSummary();

    // Poziom i pasek XP
    const lvlEl = $('hudLevel');
    const xpFill = $('hudXpFill');
    if (lvlEl) lvlEl.textContent = `${V.t('app.lvlShort')} ${prog.level}`;
    if (xpFill) xpFill.style.width = `${prog.percent}%`;

    // 5 walut z płynnym licznikiem
    const showSt = balances.ST > 0 || V.Economy.isSeasonalEventActive();
    V.Catalog.CURRENCY_ORDER.forEach((code) => {
      const valEl = $(`hudBal${code}`);
      const pill = document.querySelector(`.v-cur-pill[data-currency="${code}"]`);
      if (pill && code === 'ST') {
        pill.classList.toggle('is-hidden', !showSt);
      }
      if (!valEl) return;

      const prev = uiState.prevBalances[code];
      const next = balances[code];
      if (animate && prev !== next) {
        V.Fx.animateNumber(valEl, prev, next, { compact: next >= 100000, sound: Math.abs(next - prev) >= 10 });
      } else {
        valEl.textContent = next >= 100000 ? V.formatCompact(next) : V.formatNumber(next);
      }
      uiState.prevBalances[code] = next;
    });

    // Wskaźnik gotowego bonusu w HUD, Sidebarze i dolnym pasku
    const bonusBtn = $('btnHudBonus');
    const bonusText = $('hudBonusText');
    const navBankPill = $('navBankPill');
    const bnavBankBtn = $('bnavBankBtn');

    if (bonusBtn) bonusBtn.classList.toggle('has-alert', rewards.anyReady);
    if (bonusText) bonusText.textContent = rewards.anyReady ? V.t('ui.hudBonusReady') : V.t('nav.bank');
    if (navBankPill) {
      navBankPill.style.display = rewards.anyReady ? 'inline-flex' : 'none';
      navBankPill.classList.toggle('is-ok', rewards.anyReady);
    }
    if (bnavBankBtn) bnavBankBtn.classList.toggle('has-alert', rewards.anyReady);

    // Licznik przedmiotów w ekwipunku na sidebarze
    const navInvPill = $('navInvPill');
    if (navInvPill && s) {
      navInvPill.textContent = V.formatCompact(s.inventory.length);
    }

    renderSeasonBadge();
  }

  function renderSeasonBadge() {
    const chip = $('sidebarSeasonChip');
    const nameEl = $('sidebarSeasonName');
    if (!chip || !nameEl) return;

    const info = V.getThemeInfo();
    if (info.synced && info.profile) {
      nameEl.textContent = V.pick(info.profile.name);
      chip.classList.add('show');
    } else {
      chip.classList.remove('show');
    }
  }

  // =========================================================================
  // 5. NAWIGACJA I HUBY MODUŁÓW (SKLEP + GRY)
  // =========================================================================
  function switchView(viewId, subTab) {
    const target = VALID_VIEWS.includes(viewId) ? viewId : 'shop';
    const prevView = uiState.view;

    if (prevView !== target) {
      // Odpinamy aktywną grę przy wyjściu ze Sklepu lub Gier
      if (prevView === 'shop' && uiState.activeModule.shop) closeGame('shop', true);
      if (prevView === 'games' && uiState.activeModule.games) closeGame('games', true);
      V.Audio.playTab();
    }

    uiState.view = target;

    document.querySelectorAll('.v-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${target}`);
    });

    document.querySelectorAll('.v-nav-btn[data-view], .v-bnav-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === target);
    });

    if (target === 'profile' && subTab) {
      switchProfileTab(subTab, true);
    }

    renderActiveView();
    if (window.innerWidth <= 840) {
      window.scrollTo({ top: 0, behavior: V.Fx.getAnimLevel() === 'off' ? 'auto' : 'smooth' });
    }
  }

  function renderHub(category) {
    const grid = $(category === 'shop' ? 'shopHubGrid' : 'gamesHubGrid');
    const mount = $(category === 'shop' ? 'shopGameMount' : 'gamesGameMount');
    const bar = $(category === 'shop' ? 'shopModuleBar' : 'gamesModuleBar');
    if (!grid || !mount || !bar) return;

    const activeId = uiState.activeModule[category];
    if (activeId) {
      grid.style.display = 'none';
      mount.style.display = 'flex';
      bar.style.display = 'flex';
      return;
    }

    grid.style.display = 'grid';
    mount.style.display = 'none';
    bar.style.display = 'none';

    const registered = V.getGames(category);
    const regMap = new Map();
    registered.forEach((g) => regMap.set(g.id, g));

    const planned = PLANNED_MODULES[category] || [];
    const merged = [];
    const seen = new Set();

    // Najpierw zaplanowane w ustalonej kolejności (aktywne jeśli zarejestrowane)
    planned.forEach((p) => {
      seen.add(p.id);
      const reg = regMap.get(p.id);
      merged.push(reg ? { ...p, ...reg, ready: true } : { ...p, ready: false });
    });

    // Dodatkowe przyszłe moduły spoza listy startowej
    registered.forEach((g) => {
      if (!seen.has(g.id)) {
        merged.push({ ...g, ready: true });
      }
    });

    const activeSess = V.getActiveSession();

    grid.innerHTML = merged.map((mod) => {
      const hasSession = activeSess && activeSess.game === mod.id;
      const badgeHtml = mod.ready
        ? (hasSession
            ? `<span class="v-tag" style="color:var(--v-warn);border-color:rgba(251,191,36,0.45);background:rgba(251,191,36,0.12);">${V.escapeHtml(V.t('ui.hubActiveSession'))}</span>`
            : `<span class="v-tag" style="color:var(--v-ok);border-color:rgba(52,211,153,0.38);background:rgba(52,211,153,0.1);">${V.escapeHtml(V.t('ui.hubOpenModule'))}</span>`)
        : `<span class="v-tag">${V.escapeHtml(V.t('ui.hubStage', { stage: mod.stage || 3 }))}</span>`;

      const title = V.t(mod.titleKey || `games.${mod.id}`);
      const desc = mod.descKey ? V.t(mod.descKey) : '';

      return `
        <button type="button" class="v-module-card"
          data-open-module="${V.escapeHtml(mod.id)}"
          data-module-cat="${V.escapeHtml(category)}"
          ${mod.ready ? '' : 'disabled style="opacity:0.62;cursor:default;"'}>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;">
            <span class="v-module-icon" aria-hidden="true">${V.escapeHtml(mod.icon || '◈')}</span>
            ${badgeHtml}
          </div>
          <div class="v-module-title">${V.escapeHtml(title)}</div>
          <div class="v-module-sub">${V.escapeHtml(desc)}</div>
        </button>
      `;
    }).join('');
  }

  function openGame(category, gameId) {
    const mount = $(category === 'shop' ? 'shopGameMount' : 'gamesGameMount');
    if (!mount || !V.getGame(gameId)) return false;

    uiState.activeModule[category] = gameId;
    renderHub(category);
    const ok = V.mountGame(gameId, mount);
    if (!ok) {
      uiState.activeModule[category] = null;
      renderHub(category);
      return false;
    }
    V.Audio.playClick();
    return true;
  }

  function closeGame(category, silent = false) {
    if (!uiState.activeModule[category]) return;
    V.unmountActiveGame();
    uiState.activeModule[category] = null;
    const mount = $(category === 'shop' ? 'shopGameMount' : 'gamesGameMount');
    if (mount) mount.innerHTML = '';
    renderHub(category);
    if (!silent) V.Audio.playClick();
  }

  // =========================================================================
  // 6. KUŹNIA WALUT (TRANSMUTACJA + KANTOR 100%)
  // =========================================================================
  function renderForge() {
    const grid = $('forgeRecipesGrid');
    if (!grid) return;

    const recipes = V.Economy.getForgeRecipes();
    const isTransmute = uiState.forgeTab === 'transmute';
    const mult = uiState.forgeMult;

    document.querySelectorAll('[data-forge-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.forgeTab === uiState.forgeTab);
    });
    document.querySelectorAll('[data-forge-mult]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.forgeMult) === mult);
    });

    if (isTransmute) {
      grid.innerHTML = recipes.transmute.map((rec) => {
        const useStab = Boolean(uiState.forgeStabilizers[rec.id]);
        const prev = V.Economy.previewTransmute(rec.id, { multiplier: mult, useStabilizer: useStab });
        if (!prev) return '';

        const bal = V.Economy.getBalance(prev.fromCurrency);
        // Akcje drogie (>40% obecnego salda tej waluty lub mnożnik >= 5) wymagają przytrzymania (Hold-to-Confirm)
        const requireHold = prev.affordable && (mult >= 5 || (bal > 0 && prev.fromAmount >= bal * 0.4));
        const btnLabel = requireHold
          ? `${V.t('forge.btnTransmute')} — ${V.t('ui.forgeHoldLabel', { mult })}`
          : V.t('forge.btnTransmute');

        return `
          <div class="v-forge-card">
            <div class="v-forge-flow">
              <span>${formatCurrencyInline(prev.fromCurrency, prev.fromAmount)}</span>
              <span class="v-forge-arrow">→</span>
              <span>${formatCurrencyInline(prev.toCurrency, prev.toAmount)}</span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.82rem;">
              <span style="color:var(--v-text-secondary);">${V.escapeHtml(V.t('forge.chance'))}</span>
              <strong style="color:${prev.chancePct >= 60 ? 'var(--v-ok)' : 'var(--v-warn)'};font-variant-numeric:tabular-nums;">${prev.chancePct}%</strong>
            </div>
            <div class="v-chance-bar"><div class="v-chance-fill" style="width:${prev.chancePct}%;"></div></div>

            <label class="v-toggle-row" style="padding:9px 11px;">
              <span style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('ui.forgeUseStab', { bonus: prev.stabilizerBonusPct, cost: V.formatNumber(rec.stabilizerCostSh * mult) }))}</span>
              <span class="v-switch">
                <input type="checkbox" data-forge-stab="${V.escapeHtml(rec.id)}" ${useStab ? 'checked' : ''} />
                <span class="v-slider"></span>
              </span>
            </label>

            <div style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('forge.failReturn', { amount: V.formatNumber(prev.failShards) }))}</div>

            <button type="button"
              class="v-btn v-btn-accent ${requireHold ? 'v-hold-btn' : ''}"
              data-forge-exec="transmute"
              data-recipe-id="${V.escapeHtml(rec.id)}"
              ${requireHold ? 'data-hold-ms="950"' : ''}
              ${prev.affordable ? '' : 'disabled'}>
              <span>${V.escapeHtml(btnLabel)}</span>
            </button>
          </div>
        `;
      }).join('');
    } else {
      grid.innerHTML = recipes.exchange.map((rec) => {
        const prev = V.Economy.previewExchange(rec.id, { multiplier: mult });
        if (!prev) return '';

        const bal = V.Economy.getBalance(prev.fromCurrency);
        const requireHold = prev.affordable && (mult >= 10 || (bal > 0 && prev.fromAmount >= bal * 0.5));

        return `
          <div class="v-forge-card">
            <div class="v-forge-flow">
              <span>${formatCurrencyInline(prev.fromCurrency, prev.fromAmount)}</span>
              <span class="v-forge-arrow">→</span>
              <span>${formatCurrencyInline(prev.toCurrency, prev.toAmount)}</span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.82rem;">
              <span style="color:var(--v-text-secondary);">${V.escapeHtml(V.t('forge.chance'))}</span>
              <strong style="color:var(--v-ok);">100%</strong>
            </div>
            <div class="v-chance-bar"><div class="v-chance-fill" style="width:100%;"></div></div>

            <button type="button"
              class="v-btn v-btn-primary ${requireHold ? 'v-hold-btn' : ''}"
              data-forge-exec="exchange"
              data-recipe-id="${V.escapeHtml(rec.id)}"
              ${requireHold ? 'data-hold-ms="850"' : ''}
              ${prev.affordable ? '' : 'disabled'}>
              <span>${V.escapeHtml(V.t('forge.btnExchange'))}${requireHold ? ` (${mult}×)` : ''}</span>
            </button>
          </div>
        `;
      }).join('');
    }
  }

  function handleForgeAction(btn) {
    const mode = btn.dataset.forgeExec;
    const recipeId = btn.dataset.recipeId;
    if (!mode || !recipeId) return;

    if (mode === 'transmute') {
      const useStabilizer = Boolean(uiState.forgeStabilizers[recipeId]);
      const res = V.Economy.transmute(recipeId, { multiplier: uiState.forgeMult, useStabilizer });
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }
      V.Audio.playForgeResult(res.won);
      if (res.won) {
        V.Fx.burst({ origin: btn, count: 44, colors: [getCurrencyColor(res.toCurrency), '#ffffff', '#fbbf24'], shape: 'diamond' });
        V.toast(V.t('forge.success', { amount: V.formatNumber(res.toAmount), currency: V.t(`currency.${res.toCurrency}.short`) }), 'ok');
      } else {
        V.Fx.shake(btn.closest('.v-forge-card'), 'light');
        V.toast(V.t('forge.fail', { shards: V.formatNumber(res.shardsRecovered) }), 'warn');
      }
      renderForge();
      return;
    }

    if (mode === 'exchange') {
      const res = V.Economy.exchange(recipeId, { multiplier: uiState.forgeMult });
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }
      V.Audio.playCoin();
      V.Fx.burst({ origin: btn, count: 22, colors: [getCurrencyColor(res.toCurrency), '#ffffff'], shape: 'spark' });
      V.toast(V.t('forge.exchanged', { amount: V.formatNumber(res.toAmount), currency: V.t(`currency.${res.toCurrency}.short`) }), 'ok');
      renderForge();
    }
  }

  // =========================================================================
  // 7. BANK I BONUSY (1H / 24H + STREAK / ZASIŁEK AWARYJNY)
  // =========================================================================
  function renderBank(rewardsOverride) {
    const summary = rewardsOverride || V.Economy.getRewardsSummary();

    const clockWarn = $('bankClockWarn');
    if (clockWarn) clockWarn.style.display = summary.hourly.clockTampered ? 'flex' : 'none';

    const seasonBanner = $('bankSeasonBanner');
    const seasonText = $('bankSeasonText');
    if (seasonBanner && seasonText) {
      if (summary.seasonal && summary.seasonal.profile) {
        seasonBanner.style.display = 'flex';
        seasonText.textContent = V.t('bank.seasonalActive', { name: V.pick(summary.seasonal.profile.name) });
      } else {
        seasonBanner.style.display = 'none';
      }
    }

    // 1. Bonus godzinowy
    const h = summary.hourly;
    const cardH = $('cardHourly');
    if (cardH) cardH.classList.toggle('is-ready', h.ready);
    if ($('hourlyTimer')) {
      $('hourlyTimer').textContent = h.ready ? V.t('bank.ready') : V.t('bank.nextIn', { time: V.formatDuration(h.remainingMs) });
    }
    if ($('hourlyReward')) $('hourlyReward').innerHTML = formatCurrencyMap(h.reward);
    if ($('hourlyNote')) {
      $('hourlyNote').textContent = h.levelBonusPct > 0 ? V.t('ui.hourlyBonusNote', { pct: h.levelBonusPct }) : '';
    }
    if ($('btnClaimHourly')) $('btnClaimHourly').disabled = !h.ready;

    // 2. Zasiłek awaryjny
    const b = summary.bailout;
    const cardB = $('cardBailout');
    if (cardB) cardB.classList.toggle('is-ready', b.ready);
    if ($('bailoutTimer')) {
      if (b.ready) $('bailoutTimer').textContent = V.t('bank.ready');
      else if (b.remainingMs > 0) $('bailoutTimer').textContent = V.t('bank.nextIn', { time: V.formatDuration(b.remainingMs) });
      else $('bailoutTimer').textContent = `${V.formatNumber(b.netWorthMc)} / ${V.formatNumber(b.maxNetWorthMc)} MC`;
    }
    if ($('bailoutReward')) $('bailoutReward').innerHTML = formatCurrencyMap(b.reward);
    if ($('bailoutNote')) {
      $('bailoutNote').textContent = b.ready
        ? V.t('ui.bailoutAvailable')
        : (b.blockReason === 'NET_WORTH_TOO_HIGH'
            ? V.t('bank.bailoutBlocked', { limit: V.formatNumber(b.maxNetWorthMc) })
            : V.t('ui.bailoutUsage', { used: b.usedToday, max: b.maxPerDay, worth: V.formatNumber(b.netWorthMc) }));
    }
    if ($('btnClaimBailout')) $('btnClaimBailout').disabled = !b.ready;

    // 3. Bonus dzienny + 7-dniowy Streak
    const d = summary.daily;
    const cardD = $('cardDaily');
    if (cardD) cardD.classList.toggle('is-ready', d.ready);
    if ($('dailyStreakBadge')) {
      $('dailyStreakBadge').textContent = `${V.t('bank.streak')}: ${d.currentStreak}`;
    }
    if ($('dailyTimer')) {
      $('dailyTimer').textContent = d.ready ? V.t('bank.ready') : V.t('bank.nextIn', { time: V.formatDuration(d.remainingMs) });
    }
    if ($('dailyReward')) $('dailyReward').innerHTML = formatCurrencyMap(d.reward);
    if ($('btnClaimDaily')) $('btnClaimDaily').disabled = !d.ready;

    const track = $('dailyStreakTrack');
    if (track && Array.isArray(d.allDays)) {
      const completedInCycle = d.currentStreak > 0 && d.nextDay === 1 && !d.ready
        ? d.allDays.length
        : (d.nextDay - 1);

      track.innerHTML = d.allDays.map((tier) => {
        const isDone = tier.day <= completedInCycle;
        const isNext = tier.day === d.nextDay;
        const extras = [];
        if (tier.CR > 0) extras.push(`+${tier.CR} CR`);
        if (d.seasonalActive && tier.ST > 0) extras.push(`+${tier.ST} ST`);
        return `
          <div class="v-streak-day ${isDone ? 'is-done' : ''} ${isNext ? 'is-next' : ''}">
            <span>${V.escapeHtml(V.t('bank.streakDay', { day: tier.day }))}</span>
            <strong>+${V.formatCompact(tier.MC)} MC</strong>
            ${extras.length ? `<span style="color:var(--c-cr);">${V.escapeHtml(extras.join(' '))}</span>` : ''}
          </div>
        `;
      }).join('');
    }
  }

  // =========================================================================
  // 8. PROFIL (PRZEGLĄD / EKWIPUNEK / KOLEKCJA / CENTRUM ZAPISU .TXT)
  // =========================================================================
  function switchProfileTab(tabName, silent = false) {
    const valid = ['overview', 'inventory', 'collection', 'save'];
    const target = valid.includes(tabName) ? tabName : 'overview';
    if (!silent && uiState.profileTab !== target) V.Audio.playTab();
    uiState.profileTab = target;

    document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.profileTab === target);
    });

    const panes = {
      overview: $('profPaneOverview'),
      inventory: $('profPaneInventory'),
      collection: $('profPaneCollection'),
      save: $('profPaneSave')
    };
    Object.keys(panes).forEach((k) => {
      if (panes[k]) panes[k].style.display = k === target ? 'flex' : 'none';
    });

    renderProfileActivePane();
  }

  function renderProfileActivePane() {
    if (uiState.profileTab === 'overview') renderProfileOverview();
    else if (uiState.profileTab === 'inventory') renderInventory();
    else if (uiState.profileTab === 'collection') renderCollection();
  }

  function renderProfileOverview() {
    const s = V.State.getState();
    const prog = V.Economy.getLevelProgress();
    const balances = V.Economy.getAllBalances();
    const netWorth = V.Economy.getNetWorthMc();
    const colProg = V.Inventory.getCollectionProgress();

    if ($('profLevelVal')) $('profLevelVal').textContent = `${V.t('app.level')} ${prog.level}`;
    if ($('profXpText')) $('profXpText').textContent = `${V.formatNumber(prog.xp)} / ${V.formatNumber(prog.xpRequired)} ${V.t('app.xp')} (${prog.percent}%)`;
    if ($('profXpFill')) $('profXpFill').style.width = `${prog.percent}%`;
    if ($('profNetWorth')) $('profNetWorth').textContent = `${V.formatNumber(netWorth)} MC`;

    const wGrid = $('profWalletsGrid');
    if (wGrid) {
      wGrid.innerHTML = V.Catalog.CURRENCY_ORDER.map((code) => {
        const col = getCurrencyColor(code);
        return `
          <div class="v-wallet-card" style="--cur-col:${col};" data-help-key="help.currency.${code}" data-help-title-key="currency.${code}.name">
            <span class="v-wallet-name">${V.escapeHtml(V.t(`currency.${code}.name`))} (${V.escapeHtml(V.t(`currency.${code}.short`))})</span>
            <span class="v-wallet-val">${V.formatNumber(balances[code])}</span>
          </div>
        `;
      }).join('');
    }

    const stGrid = $('profStatsGrid');
    if (stGrid && s) {
      const bd = s.stats.bestDrop;
      let bestDropText = V.t('ui.noBestDrop');
      if (bd) {
        const def = V.Catalog.getItem(bd.itemId);
        const name = def ? V.pick(def.name) : bd.itemId;
        bestDropText = `${name} (${V.formatNumber(bd.value)} ${V.t(`currency.${bd.sellCurrency || 'MC'}.short`)})`;
      }

      const cards = [
        { label: V.t('profile.statOpened'), val: V.formatNumber(s.stats.openedTotal) },
        { label: V.t('profile.statGames'), val: V.formatNumber(s.stats.gamesPlayed) },
        { label: V.t('profile.statCollection'), val: `${colProg.discovered} / ${colProg.total} (${colProg.percent}%)` },
        { label: V.t('profile.statBestDrop'), val: bestDropText },
        { label: V.t('profile.statEarned'), val: `${V.formatNumber(s.stats.totalEarnedMc)} MC` },
        { label: V.t('profile.statSpent'), val: `${V.formatNumber(s.stats.totalSpentMc)} MC` },
        { label: V.t('ui.forgeWinLoss'), val: `${V.formatNumber(s.stats.forgeSuccess)} / ${V.formatNumber(s.stats.forgeFail)}` }
      ];

      stGrid.innerHTML = cards.map((c) => `
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(c.label)}</span>
          <span class="v-stat-val" style="font-size:0.92rem;">${V.escapeHtml(c.val)}</span>
        </div>
      `).join('');
    }
  }

  function renderRarityFilterChips(containerId, activeRarity, attrName) {
    const el = $(containerId);
    if (!el) return;

    const chips = [
      `<button type="button" class="v-chip ${activeRarity === 'all' ? 'active' : ''}" ${attrName}="all">${V.escapeHtml(V.t('profile.filterAll'))}</button>`
    ];

    V.Catalog.RARITY_ORDER.forEach((r) => {
      const col = V.Catalog.RARITIES[r].color;
      const isActive = activeRarity === r;
      chips.push(
        `<button type="button" class="v-chip ${isActive ? 'active' : ''}" ${attrName}="${r}" style="${isActive ? '' : `border-color:${col}44;color:${col};`}">${V.escapeHtml(V.t(`rarity.${r}`))}</button>`
      );
    });

    el.innerHTML = chips.join('');
  }

  function renderInventory() {
    renderRarityFilterChips('invRarityChips', uiState.invRarity, 'data-inv-rarity');

    const cap = V.Inventory.getCapacityInfo();
    if ($('invCapacityText')) $('invCapacityText').textContent = `${V.formatNumber(cap.used)} / ${V.formatNumber(cap.max)}`;

    const dupes = V.Inventory.getDuplicateCandidates();
    const unlocked = V.Inventory.getUnlockedSummary();

    const btnSellDupes = $('btnInvSellDupes');
    const btnSalvageDupes = $('btnInvSalvageDupes');
    const btnSellAll = $('btnInvSellAll');

    if (btnSellDupes) {
      btnSellDupes.disabled = dupes.count === 0;
      btnSellDupes.innerHTML = `<span>${V.escapeHtml(V.t('action.sellDupes'))}${dupes.count ? ` (${dupes.count})` : ''}</span>`;
    }
    if (btnSalvageDupes) {
      btnSalvageDupes.disabled = dupes.count === 0;
      btnSalvageDupes.innerHTML = `<span>${V.escapeHtml(V.t('action.salvageDupes'))}${dupes.count ? ` (+${V.formatNumber(dupes.salvageShards)} SH)` : ''}</span>`;
    }
    if (btnSellAll) {
      btnSellAll.disabled = unlocked.count === 0;
      btnSellAll.innerHTML = `<span>${V.escapeHtml(V.t('action.sellAll'))}${unlocked.count ? ` (${unlocked.count})` : ''}</span>`;
    }

    const items = V.Inventory.getItems({
      search: uiState.invSearch,
      sort: uiState.invSort,
      rarity: uiState.invRarity,
      finish: uiState.invFinish
    });

    const grid = $('invGrid');
    if (!grid) return;

    if (!items.length) {
      const emptyKey = cap.used === 0 ? 'profile.inventoryEmpty' : 'ui.emptyFiltered';
      grid.innerHTML = `<div class="v-empty" style="grid-column:1/-1;">${V.escapeHtml(V.t(emptyKey))}</div>`;
      return;
    }

    // Bezpieczny limit renderu naraz dla maksymalnej płynności na telefonie
    const visible = items.slice(0, 180);
    grid.innerHTML = visible.map((it) => renderItemCard(it, { showActions: true, showLock: true, clickableDetail: true })).join('');
  }

  function renderCollection() {
    renderRarityFilterChips('colRarityChips', uiState.colRarity, 'data-col-rarity');

    const totalProg = V.Inventory.getCollectionProgress();
    if ($('colProgressText')) {
      $('colProgressText').textContent = `${totalProg.discovered} / ${totalProg.total} (${totalProg.percent}%)`;
    }
    if ($('colProgressFill')) {
      $('colProgressFill').style.width = `${totalProg.percent}%`;
    }

    const filtered = V.Inventory.getCollectionProgress({ rarity: uiState.colRarity });
    const grid = $('colGrid');
    if (!grid) return;

    grid.innerHTML = filtered.entries.map((entry) => {
      const rCol = entry.rarityDef.color;
      const finBadges = entry.finishes.length
        ? entry.finishes.map((f) => `<span class="v-tag v-tag-finish-${V.escapeHtml(f)}" style="font-size:0.6rem;padding:1px 5px;">${V.escapeHtml(V.t(`finish.${f}`))}</span>`).join('')
        : '';

      return `
        <article class="v-item-card rarity-${V.escapeHtml(entry.rarity)} ${entry.discovered ? '' : 'is-undiscovered'}" ${entry.discovered ? 'data-tilt' : ''}>
          <div class="v-item-top">
            <span class="v-tag" style="color:${rCol};">${V.escapeHtml(V.t(`rarity.${entry.rarity}`))}</span>
            <span style="font-size:0.68rem;color:var(--v-text-muted);">${entry.discovered ? V.escapeHtml(V.t('ui.discoveredCount', { count: entry.count })) : '???'}</span>
          </div>
          <div class="v-item-art" aria-hidden="true">${entry.discovered ? V.escapeHtml(entry.icon) : '?'}</div>
          <div class="v-item-name">${entry.discovered ? V.escapeHtml(entry.name) : V.escapeHtml(V.t('ui.undiscovered'))}</div>
          <div class="v-item-meta">
            <span>${entry.discovered && entry.bestFloat != null ? `Best F: ${entry.bestFloat.toFixed(4)}` : '—'}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;min-height:18px;position:relative;z-index:2;">${finBadges}</div>
          <div class="v-item-price">
            <span>${formatCurrencyInline(entry.sellCurrency, entry.baseValue)}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- CENTRUM ZAPISU (.TXT) ---
  async function handleExportTxt() {
    try {
      const pass = ($('savePassInput') && $('savePassInput').value) || '';
      const file = await V.State.exportToTxt({ passphrase: pass });
      V.Crypto.downloadTxtFile(file.text, file.filename);
      V.Audio.playCoin();
      V.toast(V.t('save.exported'), 'ok');
    } catch (e) {
      V.toast(V.errorMessage('GENERIC'), 'error');
    }
  }

  async function handleCopySaveCode() {
    try {
      const pass = ($('savePassInput') && $('savePassInput').value) || '';
      const file = await V.State.exportToTxt({ passphrase: pass });
      if ($('saveCodeArea')) $('saveCodeArea').value = file.text;
      const copied = await V.copyText(file.text);
      if (copied) {
        V.Audio.playClick();
        V.toast(V.t('save.copied'), 'ok');
      }
    } catch (e) {
      V.toast(V.errorMessage('GENERIC'), 'error');
    }
  }

  async function executeImportRaw(rawText, passphrase) {
    const res = await V.State.importFromTxt(rawText, { passphrase });
    if (!res.ok) {
      V.toast(V.errorMessage(res.errorCode, res), 'error');
      return false;
    }

    if ($('saveCodeArea')) $('saveCodeArea').value = '';
    if ($('savePassInput')) $('savePassInput').value = '';

    // Synchronizuj poprzednie salda, aby uniknąć fałszywego naliczania po pełnym wczytaniu
    uiState.prevBalances = V.Economy.getAllBalances();
    V.Audio.playBonus();
    V.Fx.celebrateSeason();
    V.toast(V.t('save.imported'), 'ok', 3200);
    renderAll();
    return true;
  }

  function openImportConfirmModal(rawText) {
    const header = V.Crypto.inspectSaveHeader(rawText);
    if (!header.valid) {
      V.toast(V.t('save.invalid'), 'error');
      return;
    }

    const currentPass = ($('savePassInput') && $('savePassInput').value) || '';
    const dateStr = header.exportedAt ? new Date(header.exportedAt).toLocaleString() : '—';
    const modeLabel = header.protectedWithPass ? V.t('ui.importModePass') : V.t('ui.importModeAuto');

    const html = `
      <p class="v-modal-text">${V.escapeHtml(V.t('ui.importConfirmDesc'))}</p>
      <div class="v-stat-grid">
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(V.t('ui.importMetaDate'))}</span>
          <span class="v-stat-val" style="font-size:0.84rem;">${V.escapeHtml(dateStr)}</span>
        </div>
        <div class="v-stat-card">
          <span class="v-stat-label">${V.escapeHtml(V.t('ui.importMetaMode'))}</span>
          <span class="v-stat-val" style="font-size:0.84rem;">${V.escapeHtml(modeLabel)}</span>
        </div>
      </div>
      ${header.protectedWithPass
        ? `<input type="password" id="modalImportPass" class="v-input" value="${V.escapeHtml(currentPass)}" placeholder="${V.escapeHtml(V.t('save.passPh'))}" autocomplete="off" />`
        : ''}
      <div class="v-btn-row" style="justify-content:flex-end;">
        <button type="button" class="v-btn v-btn-secondary" id="btnCancelImportModal">${V.escapeHtml(V.t('action.cancel'))}</button>
        <button type="button" class="v-btn v-btn-accent v-hold-btn" id="btnConfirmImportModal" data-hold-ms="1100">
          <span>${V.escapeHtml(V.t('ui.importHoldBtn'))}</span>
        </button>
      </div>
    `;

    openDetailModal(V.t('ui.importConfirmTitle'), html, (body) => {
      body.querySelector('#btnCancelImportModal').addEventListener('click', closeDetailModal);
      const holdBtn = body.querySelector('#btnConfirmImportModal');
      V.Fx.attachHoldButton(holdBtn, async () => {
        const passInput = body.querySelector('#modalImportPass');
        const pass = passInput ? passInput.value : currentPass;
        const ok = await executeImportRaw(rawText, pass);
        if (ok) closeDetailModal();
      }, { durationMs: 1100 });
    });
  }

  // =========================================================================
  // 9. USTAWIENIA (3 TRYBY ANIMACJI, DŹWIĘK, JĘZYK, MOTYWY)
  // =========================================================================
  function renderSettings() {
    const s = V.State.getState();
    if (!s || !s.settings) return;
    const cfg = s.settings;

    document.querySelectorAll('[data-anim-opt]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.animOpt === cfg.animLevel);
    });

    const volPct = Math.round((cfg.soundMaster || 0) * 100);
    if ($('setSoundMaster')) $('setSoundMaster').value = String(volPct);
    if ($('setSoundMasterVal')) $('setSoundMasterVal').textContent = `${volPct}%`;
    if ($('setSoundUi')) $('setSoundUi').checked = Boolean(cfg.soundUi);
    if ($('setSoundGames')) $('setSoundGames').checked = Boolean(cfg.soundGames);
    if ($('setThemeSync')) $('setThemeSync').checked = Boolean(cfg.themeSync);
    if ($('setFastOpen')) $('setFastOpen').checked = Boolean(cfg.fastOpen);
  }

  // =========================================================================
  // 10. RENDEROWANIE AKTYWNEGO WIDOKU I PODPIĘCIE ZDARZEŃ
  // =========================================================================
  function renderActiveView() {
    if (uiState.view === 'shop') renderHub('shop');
    else if (uiState.view === 'games') renderHub('games');
    else if (uiState.view === 'forge') renderForge();
    else if (uiState.view === 'bank') renderBank();
    else if (uiState.view === 'profile') renderProfileActivePane();
    else if (uiState.view === 'settings') renderSettings();
  }

  function renderAll() {
    renderHud({ animate: false });
    renderActiveView();
  }

  function bindDomEvents() {
    // Nawigacja główna (Sidebar + dolny pasek + skróty w HUD)
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.querySelectorAll('[data-jump-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.jumpView));
    });

    // Kliknięcie waluty w HUD (krótkie: przejście do Kuźni / Banku; długie: Long-Press Popover z vault-fx.js)
    document.querySelectorAll('.v-cur-pill[data-currency]').forEach((pill) => {
      pill.addEventListener('click', () => {
        V.Audio.playClick();
        const cur = pill.dataset.currency;
        if (cur === 'MC' || cur === 'ST') switchView('bank');
        else switchView('forge');
      });
    });

    // Języki (PL / EN / ES)
    document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V.Audio.playClick();
        V.I18n.setLang(btn.dataset.lang);
      });
    });

    // Huby Sklepu i Gier (delegowane)
    ['shopHubGrid', 'gamesHubGrid'].forEach((gridId) => {
      const el = $(gridId);
      if (!el) return;
      el.addEventListener('click', (e) => {
        const card = e.target.closest('[data-open-module]');
        if (!card || card.disabled) return;
        openGame(card.dataset.moduleCat, card.dataset.openModule);
      });
    });

    if ($('btnShopBack')) $('btnShopBack').addEventListener('click', () => closeGame('shop'));
    if ($('btnGamesBack')) $('btnGamesBack').addEventListener('click', () => closeGame('games'));

    // Kuźnia Walut
    document.querySelectorAll('[data-forge-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.forgeTab = btn.dataset.forgeTab;
        V.Audio.playTab();
        renderForge();
      });
    });

    document.querySelectorAll('[data-forge-mult]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.forgeMult = Number(btn.dataset.forgeMult) || 1;
        V.Audio.playClick();
        renderForge();
      });
    });

    const forgeGrid = $('forgeRecipesGrid');
    if (forgeGrid) {
      forgeGrid.addEventListener('change', (e) => {
        const chk = e.target.closest('[data-forge-stab]');
        if (!chk) return;
        uiState.forgeStabilizers[chk.dataset.forgeStab] = chk.checked;
        V.Audio.playToggle(chk.checked);
        renderForge();
      });

      // Zwykłe kliknięcie dla przycisków BEZ data-hold-ms
      forgeGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-forge-exec]');
        if (!btn || btn.disabled || btn.hasAttribute('data-hold-ms')) return;
        handleForgeAction(btn);
      });

      // Potwierdzenie przytrzymaniem dla drogich transmutacji / wymian
      forgeGrid.addEventListener('vault:holdconfirm', (e) => {
        const btn = e.target.closest('[data-forge-exec]');
        if (!btn || btn.disabled) return;
        handleForgeAction(btn);
      });
    }

    // Bank i Bonusy
    if ($('btnClaimHourly')) {
      $('btnClaimHourly').addEventListener('click', (e) => {
        const res = V.Economy.claimHourly();
        if (!res.ok) {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        V.Audio.playBonus();
        V.Fx.burst({ origin: e.currentTarget, count: 34, colors: ['#fbbf24', '#34d399', '#ffffff'] });
        V.toast(V.t('bank.claimed', { amount: formatCurrencyMapPlain(res.reward, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
        renderBank();
      });
    }

    if ($('btnClaimDaily')) {
      $('btnClaimDaily').addEventListener('click', (e) => {
        const res = V.Economy.claimDaily();
        if (!res.ok) {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        V.Audio.playBonus();
        V.Fx.celebrateSeason(e.currentTarget);
        V.toast(V.t('bank.claimed', { amount: formatCurrencyMapPlain(res.reward, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
        renderBank();
      });
    }

    if ($('btnClaimBailout')) {
      $('btnClaimBailout').addEventListener('click', (e) => {
        const res = V.Economy.claimBailout();
        if (!res.ok) {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        V.Audio.playCoin();
        V.Fx.burst({ origin: e.currentTarget, count: 24, colors: ['#fbbf24', '#ffffff'] });
        V.toast(V.t('bank.claimed', { amount: formatCurrencyMapPlain(res.reward, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
        renderBank();
      });
    }

    // Profil — podzakładki
    document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchProfileTab(btn.dataset.profileTab));
    });

    // Ekwipunek — wyszukiwanie, sortowanie, filtry
    if ($('invSearch')) {
      $('invSearch').addEventListener('input', (e) => {
        uiState.invSearch = e.target.value;
        clearTimeout(uiState.searchDebounce);
        uiState.searchDebounce = setTimeout(renderInventory, 140);
      });
    }
    if ($('invSort')) {
      $('invSort').addEventListener('change', (e) => {
        uiState.invSort = e.target.value;
        V.Audio.playClick();
        renderInventory();
      });
    }
    if ($('invFinishFilter')) {
      $('invFinishFilter').addEventListener('change', (e) => {
        uiState.invFinish = e.target.value;
        V.Audio.playClick();
        renderInventory();
      });
    }
    if ($('invRarityChips')) {
      $('invRarityChips').addEventListener('click', (e) => {
        const chip = e.target.closest('[data-inv-rarity]');
        if (!chip) return;
        uiState.invRarity = chip.dataset.invRarity;
        V.Audio.playClick();
        renderInventory();
      });
    }
    if ($('colRarityChips')) {
      $('colRarityChips').addEventListener('click', (e) => {
        const chip = e.target.closest('[data-col-rarity]');
        if (!chip) return;
        uiState.colRarity = chip.dataset.colRarity;
        V.Audio.playClick();
        renderCollection();
      });
    }

    // Ekwipunek — zbiorcze akcje Hold-to-Confirm
    if ($('btnInvSellDupes')) {
      V.Fx.attachHoldButton($('btnInvSellDupes'), () => {
        const res = V.Inventory.sellDuplicates();
        if (!res.ok) {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        V.Audio.playSell();
        V.toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
        renderInventory();
      }, { durationMs: 950 });
    }

    if ($('btnInvSalvageDupes')) {
      V.Fx.attachHoldButton($('btnInvSalvageDupes'), () => {
        const res = V.Inventory.salvageDuplicates();
        if (!res.ok) {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        V.Audio.playSalvage();
        V.toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
        renderInventory();
      }, { durationMs: 950 });
    }

    if ($('btnInvSellAll')) {
      V.Fx.attachHoldButton($('btnInvSellAll'), () => {
        const res = V.Inventory.sellAllUnlocked();
        if (!res.ok) {
          V.toast(V.errorMessage(res.errorCode, res), 'error');
          return;
        }
        V.Audio.playSell();
        V.toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
        renderInventory();
      }, { durationMs: 1350 });
    }

    // Ekwipunek — delegacja akcji na kartach (kłódka, sprzedaż, salvage, podgląd szczegółów)
    const invGrid = $('invGrid');
    if (invGrid) {
      invGrid.addEventListener('click', (e) => {
        const lockBtn = e.target.closest('[data-item-lock]');
        if (lockBtn) {
          e.stopPropagation();
          const res = V.Inventory.toggleLock(lockBtn.dataset.itemLock);
          if (res.ok) V.Audio.playLock(res.locked);
          return;
        }

        const sellBtn = e.target.closest('[data-item-sell]');
        if (sellBtn) {
          e.stopPropagation();
          if (sellBtn.disabled) return;
          const res = V.Inventory.sellItem(sellBtn.dataset.itemSell);
          if (res.ok) {
            V.Audio.playSell();
            V.toast(V.t('profile.sold', { amount: formatCurrencyMapPlain(res.received, ''), currency: '' }).replace(/\s+\.$/, '.'), 'ok');
          } else {
            V.toast(V.errorMessage(res.errorCode, res), 'error');
          }
          return;
        }

        const salvageBtn = e.target.closest('[data-item-salvage]');
        if (salvageBtn) {
          e.stopPropagation();
          if (salvageBtn.disabled) return;
          const res = V.Inventory.salvageItem(salvageBtn.dataset.itemSalvage);
          if (res.ok) {
            V.Audio.playSalvage();
            V.toast(V.t('profile.salvaged', { amount: V.formatNumber(res.shards) }), 'ok');
          } else {
            V.toast(V.errorMessage(res.errorCode, res), 'error');
          }
          return;
        }

        const detailCard = e.target.closest('[data-item-detail]');
        if (detailCard) {
          openItemDetailModal(detailCard.dataset.itemDetail);
        }
      });
    }

    // Centrum Zapisu (.txt)
    if ($('btnSaveExportTxt')) $('btnSaveExportTxt').addEventListener('click', handleExportTxt);
    if ($('btnSaveCopyCode')) $('btnSaveCopyCode').addEventListener('click', handleCopySaveCode);

    if ($('btnSaveImportTxt') && $('saveFileInput')) {
      $('btnSaveImportTxt').addEventListener('click', () => {
        V.Audio.playClick();
        $('saveFileInput').value = '';
        $('saveFileInput').click();
      });

      $('saveFileInput').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const text = String(reader.result || '');
          if ($('saveCodeArea')) $('saveCodeArea').value = text;
          openImportConfirmModal(text);
        };
        reader.readAsText(file, 'utf-8');
      });
    }

    if ($('btnSaveApplyCode')) {
      V.Fx.attachHoldButton($('btnSaveApplyCode'), async () => {
        const raw = ($('saveCodeArea') && $('saveCodeArea').value) || '';
        const pass = ($('savePassInput') && $('savePassInput').value) || '';
        const header = V.Crypto.inspectSaveHeader(raw);
        if (!header.valid) {
          V.toast(V.t('save.invalid'), 'error');
          return;
        }
        if (header.protectedWithPass && !pass.trim()) {
          V.toast(V.t('ui.passNeedNotice'), 'warn');
          if ($('savePassInput')) $('savePassInput').focus();
          return;
        }
        await executeImportRaw(raw, pass);
      }, { durationMs: 1100 });
    }

    if ($('btnResetAccount')) {
      V.Fx.attachHoldButton($('btnResetAccount'), async () => {
        const res = await V.State.resetAccount(true);
        if (res.ok) {
          uiState.prevBalances = V.Economy.getAllBalances();
          V.Audio.playForgeResult(false);
          V.toast(V.t('save.resetDone'), 'warn');
          renderAll();
        }
      }, { durationMs: 1800 });
    }

    // Ustawienia
    document.querySelectorAll('[data-anim-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V.State.updateSettings({ animLevel: btn.dataset.animOpt });
        V.Audio.playToggle(btn.dataset.animOpt !== 'off');
        renderSettings();
      });
    });

    if ($('setSoundMaster')) {
      $('setSoundMaster').addEventListener('input', (e) => {
        const pct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        if ($('setSoundMasterVal')) $('setSoundMasterVal').textContent = `${pct}%`;
        V.State.updateSettings({ soundMaster: pct / 100 });
      });
      $('setSoundMaster').addEventListener('change', () => {
        V.Audio.playCoin();
      });
    }

    if ($('setSoundUi')) {
      $('setSoundUi').addEventListener('change', (e) => {
        V.State.updateSettings({ soundUi: e.target.checked });
        if (e.target.checked) V.Audio.playToggle(true);
      });
    }

    if ($('setSoundGames')) {
      $('setSoundGames').addEventListener('change', (e) => {
        V.State.updateSettings({ soundGames: e.target.checked });
        if (e.target.checked) V.Audio.playCoin();
      });
    }

    if ($('setThemeSync')) {
      $('setThemeSync').addEventListener('change', (e) => {
        V.State.updateSettings({ themeSync: e.target.checked });
        V.Audio.playToggle(e.target.checked);
      });
    }

    if ($('setFastOpen')) {
      $('setFastOpen').addEventListener('change', (e) => {
        V.State.updateSettings({ fastOpen: e.target.checked });
        V.Audio.playToggle(e.target.checked);
      });
    }

    // Modale
    if ($('btnWelcomeAccept')) {
      $('btnWelcomeAccept').addEventListener('click', () => {
        V.Audio.unlock();
        V.Audio.playBonus();
        V.State.markWelcomeAccepted();
        const modal = $('welcomeModal');
        if (modal) modal.classList.remove('open');
        syncModalBodyLock();
      });
    }

    if ($('btnTakeOverTab')) {
      $('btnTakeOverTab').addEventListener('click', async () => {
        await V.State.takeOverSession();
        uiState.prevBalances = V.Economy.getAllBalances();
        syncMultiTabModal(false);
        V.Audio.playClick();
        renderAll();
      });
    }

    if ($('btnCloseDetailModal')) {
      $('btnCloseDetailModal').addEventListener('click', closeDetailModal);
    }

    if ($('detailModal')) {
      $('detailModal').addEventListener('click', (e) => {
        if (e.target === $('detailModal')) closeDetailModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDetailModal();
    });
  }

  function bindEngineEvents() {
    V.on('economy:balance', ({ deltas }) => {
      renderHud({ animate: true });
      // Unoszące się delty nad pigułkami walut w HUD
      Object.keys(deltas || {}).forEach((code) => {
        const diff = deltas[code];
        if (!diff) return;
        const pill = document.querySelector(`.v-cur-pill[data-currency="${code}"]`);
        if (pill && !pill.classList.contains('is-hidden')) {
          const sign = diff > 0 ? '+' : '';
          const col = diff > 0 ? '#34d399' : '#f87171';
          V.Fx.spawnFloatingDelta(pill, `${sign}${V.formatNumber(diff)} ${V.t(`currency.${code}.short`)}`, col);
        }
      });

      if (uiState.view === 'forge') renderForge();
      if (uiState.view === 'profile' && uiState.profileTab === 'overview') renderProfileOverview();
    });

    V.on('state:change', ({ reason }) => {
      if (reason === 'inventory_lock' || reason === 'inventory_sell' || reason === 'inventory_salvage' || reason === 'inventory_add') {
        renderHud({ animate: false });
        if (uiState.view === 'profile') renderProfileActivePane();
      } else if (reason === 'settings') {
        renderSettings();
        renderSeasonBadge();
      } else if (reason === 'session') {
        if (uiState.view === 'shop' && !uiState.activeModule.shop) renderHub('shop');
        if (uiState.view === 'games' && !uiState.activeModule.games) renderHub('games');
      }
    });

    V.on('timer:tick', ({ rewards }) => {
      const bonusBtn = $('btnHudBonus');
      const bonusText = $('hudBonusText');
      const navBankPill = $('navBankPill');
      const bnavBankBtn = $('bnavBankBtn');

      if (bonusBtn) bonusBtn.classList.toggle('has-alert', rewards.anyReady);
      if (bonusText) bonusText.textContent = rewards.anyReady ? V.t('ui.hudBonusReady') : V.t('nav.bank');
      if (navBankPill) {
        navBankPill.style.display = rewards.anyReady ? 'inline-flex' : 'none';
        navBankPill.classList.toggle('is-ok', rewards.anyReady);
      }
      if (bnavBankBtn) bnavBankBtn.classList.toggle('has-alert', rewards.anyReady);

      if (uiState.view === 'bank') {
        renderBank(rewards);
      }
    });

    V.on('lang:change', () => {
      renderAll();
    });

    V.on('theme:change', () => {
      renderHud({ animate: false });
      if (uiState.view === 'bank') renderBank();
    });

    V.on('tab:lock', ({ locked }) => {
      syncMultiTabModal(locked);
    });

    V.on('game:registered', ({ game }) => {
      if (game && game.category && !uiState.activeModule[game.category]) {
        renderHub(game.category);
      }
    });
  }

  // =========================================================================
  // 11. BOOTSTRAP INTERFEJSU
  // =========================================================================
  async function boot() {
    V = window.MecepyVault;
    if (!V) return;

    // Rejestracja słownika UI przed inicjalizacją
    Object.keys(UI_EXTRA_DICT).forEach((lang) => {
      V.I18n.registerDict(lang, UI_EXTRA_DICT[lang]);
    });

    // Publiczne API UI dla modułów gier (Etap 3–5)
    V.UI = {
      renderItemCard,
      formatCurrencyInline,
      formatCurrencyMap,
      formatCurrencyMapPlain,
      openDetailModal,
      closeDetailModal,
      openItemDetailModal,
      openOddsModal,
      switchView,
      openGame,
      closeGame,
      renderAll
    };

    try {
      await V.init();
    } catch (e) {
      return;
    }

    uiState.prevBalances = V.Economy.getAllBalances();
    initSpaceBackground();
    bindDomEvents();
    bindEngineEvents();

    V.I18n.applyDOM(document);
    renderAll();
    showWelcomeIfNeeded();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
