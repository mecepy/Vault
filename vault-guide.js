/* ==========================================================================
   MECEPY VAULT v2 — Niezależny Przewodnik, Tutorial i Asystent Kryzysowy
   Eksport globalny: window.VaultGuide
   Zależności: wyłącznie window.MecepyVault (brak edycji innych plików JS)
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'mecepy_vault_guide_v1';
  const DISMISS_COOLDOWN_MS = 10 * 60 * 1000; // 10 min wyciszenia po zamknięciu danej podpowiedzi

  const GUIDE_DICT = {
    pl: {
      'gd.fabLabel': 'Przewodnik',
      'gd.menuTitle': 'Centrum Pomocy',
      'gd.btnStartTut': 'Uruchom tutorial (6 kroków)',
      'gd.btnCurGuide': 'Instrukcja 5 walut',
      'gd.autoTipsLabel': 'Automatyczne podpowiedzi kryzysowe',
      'gd.stepOf': 'Krok {cur} z {total}',
      'gd.prev': 'Wstecz',
      'gd.next': 'Dalej',
      'gd.skip': 'Pomiń',
      'gd.finish': 'Zaczynamy!',
      'gd.dismiss': 'Zamknij',
      'gd.tipBadge': 'Podpowiedź',
      'gd.crisisBadge': 'Pomoc kryzysowa',

      // 6 kroków tutorialu początkowego
      'gd.s1.title': 'Witaj w MECEPY VAULT!',
      'gd.s1.body': 'To krótki przewodnik po najważniejszych funkcjach. Zbieraj rudy i karty nieruchomości, ulepszaj je, graj w minigry i rozwijaj konto aż do unikalnych okazów MEGA.',
      'gd.s2.title': '1. Sklep: Rudy, Karty i Zdrapki',
      'gd.s2.body': 'W Sklepie otwierasz Skrzynki z rudami (mają stopnie obróbki i czystość Float), Paczki Kart (nieruchomości i firmy) oraz fizyczne Zdrapki. Przed zakupem kliknij „% Szanse”, aby sprawdzić dropy.',
      'gd.s3.title': '2. Gry, Crafting i Fuzja MEGA',
      'gd.s3.body': 'W zakładce Gry znajdziesz minigry ryzyka (Mines, Crash, Plinko, Sejf, Wieża, Kości) oraz Crafting: Upgrader, Kontrakty (5→1) i Fuzję MEGA (łączenie kompletnej linii w jeden potężny okaz).',
      'gd.s4.title': '3. Kuźnia Walut (Kantor i Transmutacja)',
      'gd.s4.body': 'Jeśli zabraknie Ci MC, ale masz Kredyty (CR) lub Rdzenie Nova (NV), wymień je tutaj w Kantorze (100% pewne). Odłamki (SH) służą do Stabilizatorów (+5% w Upgraderze) i kucia walut.',
      'gd.s5.title': '4. Bank, Bonusy i Deska Ratunku',
      'gd.s5.body': 'Odbieraj bonus godzinowy i serię dzienną (rośnie bez limitu powyżej 7 dni!). Gdy konto spadnie poniżej 60 MC, odblokuje się Zasiłek oraz gra ratunkowa Aim-Clicker — nigdy nie utkniesz na zerze.',
      'gd.s6.title': '5. Profil, Plecak i Kopia .TXT',
      'gd.s6.body': 'W Profilu filtrujesz plecak po liniach rud, sektorach i czystości Float. Zablokuj najcenniejsze okazy kłódką 🔒 i regularnie pobieraj zaszyfrowaną kopię zapasową w zakładce .TXT.',

      // Automatyczne podpowiedzi kryzysowe i kontekstowe
      'gd.c.clock.title': 'Zablokowane bonusy (zegar)',
      'gd.c.clock.body': 'Wykryto cofnięcie zegara na urządzeniu. Włącz automatyczną datę i czas w ustawieniach systemu, aby odblokować bonusy.',
      'gd.c.rescue.title': 'Puste konto? Masz deskę ratunku!',
      'gd.c.rescue.body': 'Twój płynny majątek spadł poniżej {max} MC. Uruchom Aim-Clicker (trafianie ruchomych celów) lub odbierz darmowy Zasiłek w Banku.',
      'gd.c.rescue.act1': 'Otwórz Aim-Clicker',
      'gd.c.rescue.act2': 'Idź do Banku',

      'gd.c.exchange.title': 'Mało MC, ale masz CR lub NV',
      'gd.c.exchange.body': 'Brakuje Ci podstawowych MC, ale posiadasz Kredyty (CR) lub Rdzenie Nova (NV). Zamień je bez ryzyka w Kuźni (Kantor 100%).',
      'gd.c.exchange.act1': 'Otwórz Kuźnię',

      'gd.c.sellInv.title': 'Brakuje MC — masz zapas w Plecaku',
      'gd.c.sellInv.body': 'Masz w Plecaku odblokowane rudy lub karty. Możesz sprzedać duplikaty lub rozłożyć je na Odłamki (SH), aby grać dalej.',
      'gd.c.sellInv.act1': 'Otwórz Plecak',

      'gd.c.bonusLow.title': 'Darmowy bonus czeka w Banku!',
      'gd.c.bonusLow.body': 'Masz niskie saldo MC, a w Banku jest gotowy do odbioru bonus godzinowy lub dzienny.',
      'gd.c.bonusLow.act1': 'Odbierz w Banku',

      'gd.c.megaReady.title': 'Gotowa Fuzja MEGA ({n})!',
      'gd.c.megaReady.body': 'Uzbierałeś komplet wszystkich elementów przynajmniej jednej kategorii. Połącz je w unikalny Megaprzedmiot lub Megakartę!',
      'gd.c.megaReady.act1': 'Otwórz Fuzję MEGA',

      'gd.c.invFull.title': 'Plecak jest prawie pełny ({pct}%)',
      'gd.c.invFull.body': 'Zbliżasz się do limitu pojemności. Sprzedaj lub rozłóż duplikaty w Plecaku, aby zrobić miejsce na nowe dropy.',
      'gd.c.invFull.act1': 'Zarządzaj Plecakiem'
    },
    en: {
      'gd.fabLabel': 'Guide',
      'gd.menuTitle': 'Help Center',
      'gd.btnStartTut': 'Start tutorial (6 steps)',
      'gd.btnCurGuide': '5 Currencies guide',
      'gd.autoTipsLabel': 'Automatic crisis hints',
      'gd.stepOf': 'Step {cur} of {total}',
      'gd.prev': 'Back',
      'gd.next': 'Next',
      'gd.skip': 'Skip',
      'gd.finish': 'Let’s go!',
      'gd.dismiss': 'Close',
      'gd.tipBadge': 'Smart Tip',
      'gd.crisisBadge': 'Crisis Help',

      'gd.s1.title': 'Welcome to MECEPY VAULT!',
      'gd.s1.body': 'Here is a quick tour of the essentials. Collect ores and property cards, upgrade them, play minigames, and forge unique MEGA assets.',
      'gd.s2.title': '1. Shop: Ores, Cards & Scratchers',
      'gd.s2.body': 'Open Ore Cases (with processing stages and Float purity), Property Card Packs, and Scratch Cards. Tap "% Odds" before buying to inspect drops.',
      'gd.s3.title': '2. Games, Crafting & MEGA Fusion',
      'gd.s3.body': 'Play risk minigames (Mines, Crash, Plinko, Safe, Tower, Dice) or craft via Upgrader, Trade-Up Contracts (5→1), and MEGA Fusion.',
      'gd.s4.title': '3. Currency Forge (Exchange & Transmute)',
      'gd.s4.body': 'Short on MC but holding Credits (CR) or Nova Cores (NV)? Convert them safely at 100% in the Exchange tab. Use Shards (SH) for +5% Upgrader Stabilizers.',
      'gd.s5.title': '4. Bank, Rewards & Rescue Mode',
      'gd.s5.body': 'Claim hourly bonuses and an endless daily streak (>7 days). If your liquid balance drops below 60 MC, Emergency Bailout and Aim-Clicker unlock automatically.',
      'gd.s6.title': '5. Profile, Backpack & .TXT Backup',
      'gd.s6.body': 'Filter your backpack by ore line, sector, or Float purity. Lock favorites with 🔒 and download encrypted .TXT backups regularly.',

      'gd.c.clock.title': 'Rewards locked (system clock)',
      'gd.c.clock.body': 'A system clock rollback was detected. Enable automatic date & time on your device to unlock bonuses.',
      'gd.c.rescue.title': 'Out of coins? Use Rescue Mode!',
      'gd.c.rescue.body': 'Your liquid balance is below {max} MC. Play Aim-Clicker (hit timed targets) or claim the Emergency Bailout in Bank.',
      'gd.c.rescue.act1': 'Open Aim-Clicker',
      'gd.c.rescue.act2': 'Go to Bank',

      'gd.c.exchange.title': 'Low MC, but you hold CR or NV',
      'gd.c.exchange.body': 'You are low on MC, but you have Credits (CR) or Nova Cores (NV). Convert them risk-free in the Forge Exchange.',
      'gd.c.exchange.act1': 'Open Forge',

      'gd.c.sellInv.title': 'Low MC — check your Backpack',
      'gd.c.sellInv.body': 'You have unlocked ores or cards in your Backpack. Sell duplicates or salvage them for Shards (SH) to keep playing.',
      'gd.c.sellInv.act1': 'Open Backpack',

      'gd.c.bonusLow.title': 'Free bonus waiting in Bank!',
      'gd.c.bonusLow.body': 'Your MC balance is low and an hourly or daily reward is ready to claim.',
      'gd.c.bonusLow.act1': 'Claim in Bank',

      'gd.c.megaReady.title': 'MEGA Fusion ready ({n})!',
      'gd.c.megaReady.body': 'You collected an entire category! Fuse it into a unique MEGA item or card.',
      'gd.c.megaReady.act1': 'Open MEGA Fusion',

      'gd.c.invFull.title': 'Backpack almost full ({pct}%)',
      'gd.c.invFull.body': 'You are nearing capacity. Sell or salvage duplicates in your Backpack to free up space.',
      'gd.c.invFull.act1': 'Manage Backpack'
    },
    es: {
      'gd.fabLabel': 'Guía',
      'gd.menuTitle': 'Centro de Ayuda',
      'gd.btnStartTut': 'Iniciar tutorial (6 pasos)',
      'gd.btnCurGuide': 'Guía de 5 monedas',
      'gd.autoTipsLabel': 'Avisos automáticos de crisis',
      'gd.stepOf': 'Paso {cur} de {total}',
      'gd.prev': 'Atrás',
      'gd.next': 'Siguiente',
      'gd.skip': 'Omitir',
      'gd.finish': '¡Empezar!',
      'gd.dismiss': 'Cerrar',
      'gd.tipBadge': 'Consejo',
      'gd.crisisBadge': 'Ayuda de crisis',

      'gd.s1.title': '¡Bienvenido a MECEPY VAULT!',
      'gd.s1.body': 'Aquí tienes una guía rápida. Colecciona minerales y cartas de propiedades, mejóralas, juega minijuegos y crea piezas MEGA.',
      'gd.s2.title': '1. Tienda: Minerales, Cartas y Rascas',
      'gd.s2.body': 'Abre Cajas de minerales (con pureza Float), Sobres de propiedades y Rascas. Pulsa "% Probabilidad" para ver los premios.',
      'gd.s3.title': '2. Juegos, Artesanía y Fusión MEGA',
      'gd.s3.body': 'Juega minijuegos de riesgo (Minas, Crash, Plinko, Caja Fuerte, Torre, Dados) o usa Mejorador, Contratos y Fusión MEGA.',
      'gd.s4.title': '3. Forja de Monedas',
      'gd.s4.body': 'Si te faltan MC pero tienes Créditos (CR) o Nova (NV), cámbialos al 100% en Cambio. Usa Fragmentos (SH) para estabilizadores.',
      'gd.s5.title': '4. Banco, Bonos y Rescate',
      'gd.s5.body': 'Reclama bonos cada hora y racha diaria infinita. Si bajas de 60 MC, se desbloquean la Ayuda y Aim-Clicker.',
      'gd.s6.title': '5. Perfil, Mochila y Copia .TXT',
      'gd.s6.body': 'Filtra tu mochila por línea, sector o pureza. Bloquea tus favoritos con 🔒 y guarda copias cifradas en .TXT.',

      'gd.c.clock.title': 'Bonos bloqueados (reloj)',
      'gd.c.clock.body': 'Se detectó un retroceso del reloj. Activa la hora automática en tu dispositivo.',
      'gd.c.rescue.title': '¿Sin monedas? ¡Usa el Rescate!',
      'gd.c.rescue.body': 'Tu saldo líquido está por debajo de {max} MC. Juega Aim-Clicker o reclama la ayuda en el Banco.',
      'gd.c.rescue.act1': 'Abrir Aim-Clicker',
      'gd.c.rescue.act2': 'Ir al Banco',

      'gd.c.exchange.title': 'Pocos MC, pero tienes CR o NV',
      'gd.c.exchange.body': 'Cambia tus Créditos (CR) o Nova (NV) por MC al 100% sin riesgo en la Forja.',
      'gd.c.exchange.act1': 'Abrir Forja',

      'gd.c.sellInv.title': 'Pocos MC — revisa tu Mochila',
      'gd.c.sellInv.body': 'Tienes minerales o cartas desbloqueados. Vende duplicados para recuperar MC.',
      'gd.c.sellInv.act1': 'Abrir Mochila',

      'gd.c.bonusLow.title': '¡Bono gratis disponible!',
      'gd.c.bonusLow.body': 'Tienes pocos MC y hay un bono listo en el Banco.',
      'gd.c.bonusLow.act1': 'Reclamar en Banco',

      'gd.c.megaReady.title': '¡Fusión MEGA lista ({n})!',
      'gd.c.megaReady.body': 'Completaste una categoría entera. Fusiónala en una pieza MEGA única.',
      'gd.c.megaReady.act1': 'Abrir Fusión MEGA',

      'gd.c.invFull.title': 'Mochila casi llena ({pct}%)',
      'gd.c.invFull.body': 'Vende o desmonta duplicados para liberar espacio.',
      'gd.c.invFull.act1': 'Ir a la Mochila'
    }
  };

  const TUTORIAL_STEPS = [
    { key: 's1', view: null },
    { key: 's2', view: 'shop' },
    { key: 's3', view: 'games' },
    { key: 's4', view: 'forge' },
    { key: 's5', view: 'bank' },
    { key: 's6', view: 'profile' }
  ];

  let V = null;
  let prefs = loadPrefs();
  let tutStep = 0;
  let tutOpen = false;
  let menuOpen = false;
  let activeTipId = null;
  let evalTimer = null;

  function loadPrefs() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          tutorialDone: Boolean(parsed.tutorialDone),
          autoTips: parsed.autoTips !== false,
          dismissed: parsed.dismissed && typeof parsed.dismissed === 'object' ? parsed.dismissed : {}
        };
      }
    } catch (e) {}
    return { tutorialDone: false, autoTips: true, dismissed: {} };
  }

  function savePrefs() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  function isDismissed(tipId) {
    const ts = prefs.dismissed[tipId] || 0;
    return ts > 0 && (Date.now() - ts) < DISMISS_COOLDOWN_MS;
  }

  function dismissTip(tipId) {
    if (!tipId) return;
    prefs.dismissed[tipId] = Date.now();
    savePrefs();
    activeTipId = null;
    const host = document.getElementById('vgTipHost');
    if (host) host.innerHTML = '';
  }

  function injectStyles() {
    if (document.getElementById('vaultGuideStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultGuideStyles';
    style.textContent = `
      /* Pływający przycisk Przewodnika */
      .vg-fab-wrap {
        position: fixed;
        left: 16px;
        bottom: 18px;
        z-index: 420;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }
      .vg-fab {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 13px;
        border-radius: 999px;
        background: rgba(16, 22, 35, 0.94);
        border: 1.5px solid rgba(56, 189, 248, 0.5);
        color: var(--v-text);
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 12px 28px -10px rgba(0, 0, 0, 0.95);
        backdrop-filter: blur(10px);
        transition: transform 0.15s var(--v-ease), border-color 0.16s ease, background 0.16s ease;
      }
      .vg-fab:hover {
        transform: translateY(-2px);
        border-color: var(--v-accent);
        background: rgba(22, 30, 48, 0.98);
      }
      .vg-fab-dot {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: var(--v-accent);
        color: var(--v-accent-contrast);
        display: grid;
        place-items: center;
        font-size: 0.76rem;
        font-weight: 800;
      }

      /* Menu podręczne Przewodnika */
      .vg-menu {
        width: 255px;
        padding: 13px;
        border-radius: 14px;
        background: rgba(15, 20, 32, 0.97);
        border: 1px solid var(--v-border-strong);
        box-shadow: 0 22px 48px -16px rgba(0, 0, 0, 0.96);
        display: none;
        flex-direction: column;
        gap: 9px;
        animation: vFadeUp 0.18s var(--v-ease) both;
      }
      .vg-menu.open { display: flex; }

      /* Automatyczna karta podpowiedzi kryzysowej */
      .vg-tip-host {
        position: fixed;
        left: 16px;
        bottom: 68px;
        z-index: 410;
        max-width: min(355px, calc(100vw - 32px));
      }
      .vg-tip-card {
        padding: 13px 14px;
        border-radius: 14px;
        background: linear-gradient(165deg, rgba(22, 29, 44, 0.97), rgba(10, 14, 22, 0.98));
        border: 1.5px solid rgba(56, 189, 248, 0.55);
        box-shadow: 0 20px 44px -16px rgba(0, 0, 0, 0.96);
        display: flex;
        flex-direction: column;
        gap: 8px;
        animation: vFadeUp 0.24s var(--v-ease) both;
      }
      .vg-tip-card.is-crisis {
        border-color: rgba(251, 191, 36, 0.72);
        background: linear-gradient(165deg, rgba(36, 28, 16, 0.97), rgba(12, 14, 22, 0.98));
      }
      .vg-tip-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .vg-tip-close {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        border: 1px solid var(--v-border);
        background: rgba(255, 255, 255, 0.05);
        color: var(--v-text-secondary);
        font-family: inherit;
        font-size: 0.85rem;
        cursor: pointer;
        display: grid;
        place-items: center;
      }
      .vg-tip-close:hover { color: var(--v-text); border-color: var(--v-border-hover); }

      /* Modal tutorialu */
      .vg-tut-dots {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      .vg-tut-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        transition: width 0.2s ease, background 0.2s ease;
      }
      .vg-tut-dot.active {
        width: 22px;
        background: var(--v-accent);
      }

      @media (max-width: 1020px) {
        .vg-fab-wrap {
          left: 12px;
          bottom: 76px;
        }
        .vg-tip-host {
          left: 12px;
          bottom: 126px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureDom() {
    if (!document.getElementById('vgTipHost')) {
      const tipHost = document.createElement('div');
      tipHost.id = 'vgTipHost';
      tipHost.className = 'vg-tip-host';
      tipHost.setAttribute('aria-live', 'polite');
      document.body.appendChild(tipHost);
    }

    if (!document.getElementById('vgFabWrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'vgFabWrap';
      wrap.className = 'vg-fab-wrap';
      wrap.innerHTML = `
        <div class="vg-menu" id="vgMenu"></div>
        <button type="button" class="vg-fab" id="vgFabBtn" aria-label="Przewodnik">
          <span class="vg-fab-dot">?</span>
          <span id="vgFabTxt"></span>
        </button>
      `;
      document.body.appendChild(wrap);
    }

    if (!document.getElementById('vgTutModal')) {
      const modal = document.createElement('div');
      modal.id = 'vgTutModal';
      modal.className = 'v-modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `<div class="v-modal-box" id="vgTutBox"></div>`;
      document.body.appendChild(modal);
    }
  }

  function renderFabAndMenu() {
    const fabTxt = document.getElementById('vgFabTxt');
    if (fabTxt) fabTxt.textContent = V.t('gd.fabLabel');

    const menu = document.getElementById('vgMenu');
    if (!menu) return;
    menu.classList.toggle('open', menuOpen);
    menu.innerHTML = `
      <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--v-text-muted);">
        ${V.escapeHtml(V.t('gd.menuTitle'))}
      </div>
      <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vgMenuTutBtn" style="width:100%;">
        ${V.escapeHtml(V.t('gd.btnStartTut'))}
      </button>
      <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgMenuCurBtn" style="width:100%;">
        ${V.escapeHtml(V.t('gd.btnCurGuide'))}
      </button>
      <label class="v-toggle-row" style="padding:7px 9px;" for="vgAutoTipsChk">
        <span style="font-size:0.74rem;font-weight:600;">${V.escapeHtml(V.t('gd.autoTipsLabel'))}</span>
        <span class="v-switch">
          <input type="checkbox" id="vgAutoTipsChk" ${prefs.autoTips ? 'checked' : ''} />
          <span class="v-slider"></span>
        </span>
      </label>
    `;
  }

  // --- INTERAKTYWNY TUTORIAL POCZĄTKOWY (6 KROKÓW) ---
  function openTutorial(startIndex = 0) {
    tutStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, startIndex));
    tutOpen = true;
    menuOpen = false;
    renderFabAndMenu();
    renderTutorialStep();
  }

  function closeTutorial(markDone = true) {
    tutOpen = false;
    if (markDone) {
      prefs.tutorialDone = true;
      savePrefs();
    }
    const modal = document.getElementById('vgTutModal');
    if (modal) modal.classList.remove('open');
    scheduleEvaluate(400);
  }

  function renderTutorialStep() {
    const modal = document.getElementById('vgTutModal');
    const box = document.getElementById('vgTutBox');
    if (!modal || !box) return;

    const step = TUTORIAL_STEPS[tutStep];
    if (step.view && V.UI && typeof V.UI.switchView === 'function') {
      V.UI.switchView(step.view);
    }

    const isFirst = tutStep === 0;
    const isLast = tutStep === TUTORIAL_STEPS.length - 1;
    const dots = TUTORIAL_STEPS.map((_, idx) => (
      `<span class="vg-tut-dot ${idx === tutStep ? 'active' : ''}"></span>`
    )).join('');

    box.innerHTML = `
      <div class="v-modal-head">
        <span class="v-modal-badge">${V.escapeHtml(V.t('gd.stepOf', { cur: tutStep + 1, total: TUTORIAL_STEPS.length }))}</span>
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgTutSkip">${V.escapeHtml(V.t('gd.skip'))}</button>
      </div>
      <h2 class="v-modal-title">${V.escapeHtml(V.t(`gd.${step.key}.title`))}</h2>
      <p class="v-modal-text">${V.escapeHtml(V.t(`gd.${step.key}.body`))}</p>
      <div class="vg-tut-dots">${dots}</div>
      <div class="v-modal-actions" style="justify-content:space-between;">
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgTutPrev" ${isFirst ? 'disabled' : ''}>
          ← ${V.escapeHtml(V.t('gd.prev'))}
        </button>
        <button type="button" class="v-btn v-btn-accent" id="vgTutNext">
          ${V.escapeHtml(isLast ? V.t('gd.finish') : V.t('gd.next') + ' →')}
        </button>
      </div>
    `;

    modal.classList.add('open');
  }

  // --- AUTOMATYCZNY ASYSTENT KRYZYSOWY I PODPOWIEDZI KONTEKSTOWE ---
  function pickBestTip() {
    if (!prefs.autoTips || tutOpen || V.State.isTabLocked()) return null;

    // Nie przeszkadzamy, gdy otwarty jest modal powitalny lub inny modal
    if (document.querySelector('.v-modal-backdrop.open')) return null;

    const s = V.State.getState();
    if (!s || !s.settings || !s.settings.welcomeAccepted) return null;

    const bonus = V.Economy.getBonusStatus();
    const rescue = V.Economy.getRescueStatus();
    const mc = V.Economy.getBalance('MC');
    const cr = V.Economy.getBalance('CR');
    const nv = V.Economy.getBalance('NV');

    // 1. Cofnięty zegar systemowy
    if (bonus && bonus.clockTamper && !isDismissed('clock')) {
      return {
        id: 'clock',
        crisis: true,
        title: V.t('gd.c.clock.title'),
        body: V.t('gd.c.clock.body'),
        actions: []
      };
    }

    // 2. Puste / bardzo niskie konto (< 60 MC płynnie) -> Aim-Clicker lub Zasiłek
    if (rescue && rescue.eligible && !isDismissed('rescue')) {
      return {
        id: 'rescue',
        crisis: true,
        title: V.t('gd.c.rescue.title'),
        body: V.t('gd.c.rescue.body', { max: rescue.maxNetWorthMc }),
        actions: [
          { label: V.t('gd.c.rescue.act1'), primary: true, run: () => V.UI.openModule('rescue') },
          { label: V.t('gd.c.rescue.act2'), primary: false, run: () => V.UI.switchView('bank') }
        ]
      };
    }

    // 3. Mało MC (< 30), ale gracz ma CR lub NV do wymiany w Kantorze 100%
    if (mc < 30 && (cr >= 1 || nv >= 1) && !isDismissed('exchange')) {
      return {
        id: 'exchange',
        crisis: true,
        title: V.t('gd.c.exchange.title'),
        body: V.t('gd.c.exchange.body'),
        actions: [
          { label: V.t('gd.c.exchange.act1'), primary: true, run: () => V.UI.switchView('forge') }
        ]
      };
    }

    // 4. Mało MC (< 30), ale w Plecaku leżą odblokowane rudy lub karty
    if (mc < 30 && !isDismissed('sellInv')) {
      const unlocked = V.Inventory.getItems({ unlockedOnly: true });
      if (unlocked.length > 0) {
        return {
          id: 'sellInv',
          crisis: true,
          title: V.t('gd.c.sellInv.title'),
          body: V.t('gd.c.sellInv.body'),
          actions: [
            {
              label: V.t('gd.c.sellInv.act1'),
              primary: true,
              run: () => {
                V.UI.switchView('profile');
                const invTab = document.querySelector('[data-profile-tab="inventory"]');
                if (invTab) invTab.click();
              }
            }
          ]
        };
      }
    }

    // 5. Niskie MC (< 100) + gotowy darmowy bonus w Banku
    if (mc < 100 && bonus && bonus.anyReady && !isDismissed('bonusLow')) {
      return {
        id: 'bonusLow',
        crisis: false,
        title: V.t('gd.c.bonusLow.title'),
        body: V.t('gd.c.bonusLow.body'),
        actions: [
          { label: V.t('gd.c.bonusLow.act1'), primary: true, run: () => V.UI.switchView('bank') }
        ]
      };
    }

    // 6. Gotowa Fuzja MEGA
    if (!isDismissed('megaReady')) {
      const readyMegas = V.Inventory.getAllFusionsStatus('all').filter((f) => f.canFuse).length;
      if (readyMegas > 0) {
        return {
          id: 'megaReady',
          crisis: false,
          title: V.t('gd.c.megaReady.title', { n: readyMegas }),
          body: V.t('gd.c.megaReady.body'),
          actions: [
            { label: V.t('gd.c.megaReady.act1'), primary: true, run: () => V.UI.openModule('fusion') }
          ]
        };
      }
    }

    // 7. Plecak prawie pełny (>= 90% pojemności)
    const cap = V.State.MAX_INVENTORY || 4000;
    const invCount = Array.isArray(s.inventory) ? s.inventory.length : 0;
    if (invCount >= cap * 0.9 && !isDismissed('invFull')) {
      return {
        id: 'invFull',
        crisis: true,
        title: V.t('gd.c.invFull.title', { pct: Math.round((invCount / cap) * 100) }),
        body: V.t('gd.c.invFull.body'),
        actions: [
          {
            label: V.t('gd.c.invFull.act1'),
            primary: true,
            run: () => {
              V.UI.switchView('profile');
              const invTab = document.querySelector('[data-profile-tab="inventory"]');
              if (invTab) invTab.click();
            }
          }
        ]
      };
    }

    return null;
  }

  function renderTip(tip) {
    const host = document.getElementById('vgTipHost');
    if (!host) return;

    if (!tip) {
      activeTipId = null;
      host.innerHTML = '';
      return;
    }

    activeTipId = tip.id;
    const btnsHtml = (tip.actions || []).map((act, idx) => (
      `<button type="button" class="v-btn ${act.primary ? 'v-btn-accent' : 'v-btn-secondary'} v-btn-sm" data-vg-act="${idx}">${V.escapeHtml(act.label)}</button>`
    )).join('');

    host.innerHTML = `
      <div class="vg-tip-card ${tip.crisis ? 'is-crisis' : ''}">
        <div class="vg-tip-head">
          <span class="v-modal-badge ${tip.crisis ? 'is-warn' : ''}">${V.escapeHtml(V.t(tip.crisis ? 'gd.crisisBadge' : 'gd.tipBadge'))}</span>
          <button type="button" class="vg-tip-close" id="vgTipClose" title="${V.escapeHtml(V.t('gd.dismiss'))}" aria-label="Zamknij">×</button>
        </div>
        <strong style="font-size:0.88rem;line-height:1.25;">${V.escapeHtml(tip.title)}</strong>
        <div style="font-size:0.77rem;line-height:1.45;color:var(--v-text-secondary);">${V.escapeHtml(tip.body)}</div>
        ${btnsHtml ? `<div class="v-btn-row" style="margin-top:2px;">${btnsHtml}</div>` : ''}
      </div>
    `;

    const closeBtn = host.querySelector('#vgTipClose');
    if (closeBtn) {
      closeBtn.onclick = () => {
        if (V.Audio) V.Audio.playClick();
        dismissTip(tip.id);
      };
    }

    (tip.actions || []).forEach((act, idx) => {
      const btn = host.querySelector(`[data-vg-act="${idx}"]`);
      if (btn) {
        btn.onclick = () => {
          if (V.Audio) V.Audio.playClick();
          dismissTip(tip.id);
          if (typeof act.run === 'function') act.run();
        };
      }
    });
  }

  function evaluateNow() {
    if (!V) return;
    const tip = pickBestTip();
    renderTip(tip);
  }

  function scheduleEvaluate(delayMs = 550) {
    clearTimeout(evalTimer);
    evalTimer = setTimeout(evaluateNow, delayMs);
  }

  function bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('#vgFabBtn')) {
        menuOpen = !menuOpen;
        if (V.Audio) V.Audio.playClick();
        renderFabAndMenu();
        return;
      }

      if (e.target.closest('#vgMenuTutBtn')) {
        if (V.Audio) V.Audio.playClick();
        openTutorial(0);
        return;
      }

      if (e.target.closest('#vgMenuCurBtn')) {
        menuOpen = false;
        renderFabAndMenu();
        if (V.Audio) V.Audio.playClick();
        if (V.UI && V.UI.openCurrencyGuideModal) V.UI.openCurrencyGuideModal();
        return;
      }

      // Zamykanie menu po kliknięciu poza nim
      if (menuOpen && !e.target.closest('#vgFabWrap')) {
        menuOpen = false;
        renderFabAndMenu();
      }

      // Sterowanie tutorialem
      if (e.target.closest('#vgTutSkip')) {
        if (V.Audio) V.Audio.playClick();
        closeTutorial(true);
        return;
      }
      if (e.target.closest('#vgTutPrev') && tutStep > 0) {
        tutStep--;
        if (V.Audio) V.Audio.playClick();
        renderTutorialStep();
        return;
      }
      if (e.target.closest('#vgTutNext')) {
        if (V.Audio) V.Audio.playClick();
        if (tutStep < TUTORIAL_STEPS.length - 1) {
          tutStep++;
          renderTutorialStep();
        } else {
          closeTutorial(true);
        }
        return;
      }

      // Automatyczny start tutorialu tuż po zaakceptowaniu ekranu powitalnego
      if (e.target.closest('#btnWelcomeAccept') && !prefs.tutorialDone) {
        setTimeout(() => {
          if (!prefs.tutorialDone) openTutorial(0);
        }, 320);
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'vgAutoTipsChk') {
        prefs.autoTips = e.target.checked;
        savePrefs();
        if (V.Audio && V.Audio.playToggle) V.Audio.playToggle(prefs.autoTips);
        if (!prefs.autoTips) renderTip(null);
        else scheduleEvaluate(200);
      }
    });
  }

  function boot(vault) {
    if (!vault || !vault.I18n) return;
    V = vault;

    Object.keys(GUIDE_DICT).forEach((lang) => {
      V.I18n.registerDict(lang, GUIDE_DICT[lang]);
    });

    injectStyles();
    ensureDom();
    renderFabAndMenu();
    bindEvents();

    V.on('state:change', () => scheduleEvaluate(650));
    V.on('economy:balance', () => scheduleEvaluate(650));
    V.I18n.onChange(() => {
      renderFabAndMenu();
      if (tutOpen) renderTutorialStep();
      if (activeTipId) evaluateNow();
    });

    // Jeśli gracz już wcześniej zaakceptował ekran powitalny, ale nie przeszedł jeszcze tutorialu
    const s = V.State.getState();
    if (s && s.settings && s.settings.welcomeAccepted && !prefs.tutorialDone) {
      setTimeout(() => {
        if (!prefs.tutorialDone && !document.querySelector('.v-modal-backdrop.open')) {
          openTutorial(0);
        }
      }, 650);
    } else {
      scheduleEvaluate(1200);
    }
  }

  if (window.MecepyVault && window.MecepyVault.State && window.MecepyVault.State.getState()) {
    boot(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:ready', (e) => boot(e.detail), { once: true });
  }

  window.VaultGuide = Object.freeze({
    openTutorial,
    refreshTips: evaluateNow
  });
})();
