/* ==========================================================================
   MECEPY VAULT v2 — Rozbudowany Przewodnik, Kompendium i Asystent Kryzysowy
   Eksport globalny: window.VaultGuide
   Zależności: wyłącznie window.MecepyVault (brak edycji innych plików JS)
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'mecepy_vault_guide_v2';
  const DEFAULT_DISMISS_MS = 10 * 60 * 1000;

  const GUIDE_DICT = {
    pl: {
      'gd.fabLabel': 'Przewodnik',
      'gd.menuTitle': 'Centrum Pomocy v2',
      'gd.btnStartTut': 'Uruchom tutorial (6 kroków)',
      'gd.btnCurGuide': 'Instrukcja 5 walut',
      'gd.btnCompendium': 'Kompendium i porady (25+)',
      'gd.btnDiag': 'Diagnostyka konta',
      'gd.autoTipsLabel': 'Automatyczne podpowiedzi kryzysowe',
      'gd.stepOf': 'Krok {cur} z {total}',
      'gd.prev': 'Wstecz',
      'gd.next': 'Dalej',
      'gd.skip': 'Pomiń',
      'gd.finish': 'Zaczynamy!',
      'gd.dismiss': 'Zamknij',
      'gd.tipBadge': 'Porada',
      'gd.crisisBadge': 'Kryzys',
      'gd.warnBadge': 'Uwaga',
      'gd.tabTut': 'Tutorial',
      'gd.tabComp': 'Kompendium',
      'gd.tabAlerts': 'Sytuacje',
      'gd.tabDiag': 'Diagnostyka',
      'gd.searchPh': 'Szukaj: float, kantor, mega, f5, txt, crash...',
      'gd.noResults': 'Brak wpisów pasujących do zapytania.',
      'gd.noAlerts': 'Brak aktywnych alertów — konto jest w dobrej formie.',
      'gd.unmuteAll': 'Odblokuj wyciszone podpowiedzi',
      'gd.openMod': 'Otwórz: {name}',
      'gd.goView': 'Przejdź: {name}',
      'gd.resumeGame': 'Wznów rundę ({game})',

      // 6 kroków tutorialu
      'gd.s1.title': 'Witaj w MECEPY VAULT v2!',
      'gd.s1.body': 'To symulator ekonomii, rud, nieruchomości i minigierek. Zbieraj surowce z czystością Float, kompletuj linie na fuzje MEGA i zarządzaj 5 walutami bez ryzyka utraty prawdziwych pieniędzy.',
      'gd.s2.title': '1. Sklep: Rudy, Karty i Zdrapki',
      'gd.s2.body': 'Skrzynki dają rudy i stopy (4 stopnie obróbki + Float), Paczki dają karty nieruchomości z czynszem i prestiżem, a Zdrapki dają szybkie wypłaty. Zawsze sprawdzaj „% Szanse”.',
      'gd.s3.title': '2. Gry, Crafting i Fuzja MEGA',
      'gd.s3.body': 'Mines, Crash, Plinko, Wieża, Kości i Sejf mają ochronę sesji po F5. W Craftingu łączysz 5 obiektów w Kontrakcie lub komplet linii w Fuzji MEGA, a w Upgraderze ryzykujesz awans.',
      'gd.s4.title': '3. Kuźnia Walut (Kantor i Transmutacja)',
      'gd.s4.body': 'Kantor wymienia waluty 100% pewnie (świetny przy braku MC, gdy masz CR lub NV). Transmutacja daje lepszy kurs z ryzykiem i zwrotem części Odłamków (SH).',
      'gd.s5.title': '4. Bank, Bonusy i Deska Ratunku',
      'gd.s5.body': 'Seria dzienna rośnie bez limitu powyżej 7 dni (kamienie milowe 14/21/30+). Gdy płynny majątek spadnie poniżej 60 MC, odblokowuje się Zasiłek i Aim-Clicker.',
      'gd.s6.title': '5. Profil, Plecak i Kopia .TXT',
      'gd.s6.body': 'Filtruj plecak po typie, linii, sektorze i Float. Blokuj najlepsze okazy kłódką 🔒 (chroni przed sprzedażą i fuzją) oraz eksportuj zaszyfrowany zapis .TXT.',

      // Reguły kryzysowe i kontekstowe
      'gd.r.tabLock.t': 'Sesja zablokowana w innej karcie',
      'gd.r.tabLock.b': 'Vault może działać aktywnie tylko w jednej karcie, aby nie nadpisać zapisu. Przejmij sesję lub zamknij drugą kartę.',
      'gd.r.clock.t': 'Zablokowane bonusy (cofnięty zegar)',
      'gd.r.clock.b': 'Wykryto cofnięcie zegara systemowego. Włącz automatyczną datę i czas, aby odblokować bonusy 1h/24h oraz Aim-Clicker.',
      'gd.r.session.t': 'Masz otwartą rundę po odświeżeniu',
      'gd.r.session.b': 'W systemie zapisana jest aktywna sesja gry ({game}). Wróć do niej, aby dokończyć rozgrywkę i odblokować inne akcje.',
      'gd.r.rescue.t': 'Kryzys płynności — odblokowano Ratunek',
      'gd.r.rescue.b': 'Twój płynny majątek to {liq} MC (poniżej {max} MC). Resztki SH/ST nie blokują już konta. Zagraj w Aim-Clicker lub odbierz Zasiłek.',
      'gd.r.exchange.t': 'Masz CR/NV, ale brakuje Ci MC',
      'gd.r.exchange.b': 'Saldo MC jest niskie ({mc} MC), lecz masz {cr} CR i {nv} NV. W Kantorze (100%) zamienisz je bez ryzyka na MC.',
      'gd.r.sellInv.t': 'Niskie MC — zapas czeka w Plecaku',
      'gd.r.sellInv.b': 'Masz {cnt} odblokowanych obiektów w Plecaku. Sprzedaj duplikaty albo rozłóż słabsze sztuki na SH.',
      'gd.r.bonusLow.t': 'Darmowy bonus czeka w Banku',
      'gd.r.bonusLow.b': 'Przy niskim saldzie MC warto najpierw odebrać gotowy bonus godzinowy lub dzienny zamiast ryzykować.',
      'gd.r.lossStreak.t': 'Seria niepowodzeń ({n}×)',
      'gd.r.lossStreak.b': 'Ostatnie próby w grach lub Upgraderze nie weszły. Rozważ mniejszą stawkę, Stabilizator (+5% SH) albo zmianę trybu.',
      'gd.r.invFull.t': 'Plecak bliski limitu ({pct}%)',
      'gd.r.invFull.b': 'Zajęte {cur}/{max} slotów. Sprzedaj lub rozłóż duplikaty, aby uniknąć automatycznej sprzedaży nadmiaru.',
      'gd.r.megaReady.t': 'Gotowa Fuzja MEGA ({n})',
      'gd.r.megaReady.b': 'Masz komplet odblokowanych elementów dla {n} linii. Połącz je w Megaprzedmiot lub Megakartę.',
      'gd.r.contractReady.t': 'Możliwy Kontrakt Trade-Up (5→1)',
      'gd.r.contractReady.b': 'W Plecaku masz co najmniej 5 odblokowanych obiektów tej samej rzadkości (bez MEGA) — możesz je awansować.',
      'gd.r.shardRich.t': 'Duży zapas Odłamków ({sh} SH)',
      'gd.r.shardRich.b': 'Odłamki przydają się do Stabilizatorów w Upgraderze, Skrzyni Odłamkowej lub kucia walut w Kuźni.',
      'gd.r.cashRich.t': 'Wysokie saldo MC ({mc})',
      'gd.r.cashRich.b': 'Masz sporo płynnych MC. Możesz celować w wyższe skrzynki, paczki nieruchomości lub bezpiecznie wymienić część na CR.',
      'gd.r.seasonSt.t': 'Aktywny event + Tokeny ST ({st})',
      'gd.r.seasonSt.b': 'Masz Tokeny Sezonowe (ST). Sprawdź limitowane skrzynki, paczki i zdrapki w Sklepie.',
      'gd.r.noBackup.t': 'Brak kopii .TXT przy wysokim majątku',
      'gd.r.noBackup.b': 'Twój majątek to już ≈ {nw} MC. Pobierz zaszyfrowany plik .TXT w zakładce Profil → .TXT.',
      'gd.r.newbie.t': 'Pierwsze kroki w Vault',
      'gd.r.newbie.b': 'Nie przeszedłeś jeszcze krótkiego tutorialu. Zajmie minutę i pokaże wszystkie mechaniki.',

      // Diagnostyka
      'gd.d.liquid': 'Płynny majątek (ratunek)',
      'gd.d.total': 'Pełna wartość konta',
      'gd.d.inv': 'Ekwipunek',
      'gd.d.session': 'Aktywna sesja',
      'gd.d.clock': 'Stan zegara',
      'gd.d.clockOk': 'OK',
      'gd.d.clockBad': 'Cofnięty',
      'gd.d.season': 'Wydarzenie sezonowe',
      'gd.d.muted': 'Wyciszone reguły',
      'gd.d.none': 'brak'
    },
    en: {
      'gd.fabLabel': 'Guide',
      'gd.menuTitle': 'Help Center v2',
      'gd.btnStartTut': 'Start tutorial (6 steps)',
      'gd.btnCurGuide': '5 Currencies guide',
      'gd.btnCompendium': 'Compendium & tips (25+)',
      'gd.btnDiag': 'Account diagnostics',
      'gd.autoTipsLabel': 'Automatic crisis hints',
      'gd.stepOf': 'Step {cur} of {total}',
      'gd.prev': 'Back',
      'gd.next': 'Next',
      'gd.skip': 'Skip',
      'gd.finish': 'Let’s go!',
      'gd.dismiss': 'Close',
      'gd.tipBadge': 'Tip',
      'gd.crisisBadge': 'Crisis',
      'gd.warnBadge': 'Notice',
      'gd.tabTut': 'Tutorial',
      'gd.tabComp': 'Compendium',
      'gd.tabAlerts': 'Situations',
      'gd.tabDiag': 'Diagnostics',
      'gd.searchPh': 'Search: float, exchange, mega, f5, txt, crash...',
      'gd.noResults': 'No entries match your query.',
      'gd.noAlerts': 'No active alerts — your account looks healthy.',
      'gd.unmuteAll': 'Unmute dismissed hints',
      'gd.openMod': 'Open: {name}',
      'gd.goView': 'Go to: {name}',
      'gd.resumeGame': 'Resume round ({game})',

      'gd.s1.title': 'Welcome to MECEPY VAULT v2!',
      'gd.s1.body': 'A virtual economy, ore, real-estate, and minigame simulator. Collect ores with Float purity, complete lines for MEGA fusions, and manage 5 currencies.',
      'gd.s2.title': '1. Shop: Ores, Cards & Scratchers',
      'gd.s2.body': 'Cases drop ores & alloys (4 stages + Float), Packs drop property cards (rent & prestige), and Scratch Cards give instant payouts. Always check "% Odds".',
      'gd.s3.title': '2. Games, Crafting & MEGA Fusion',
      'gd.s3.body': 'Mines, Crash, Plinko, Tower, Dice, and Safe have F5 session protection. Craft 5→1 Contracts, fuse full lines into MEGA, or risk an Upgrader spin.',
      'gd.s4.title': '3. Forge (Exchange & Transmutation)',
      'gd.s4.body': 'Exchange converts currencies at 100% certainty. Transmutation offers sharper ratios with failure risk and partial Shard (SH) recovery.',
      'gd.s5.title': '4. Bank, Rewards & Rescue Mode',
      'gd.s5.body': 'Daily streak scales past 7 days (Day 14/21/30+ milestones). Below 60 MC liquid worth, Bailout and Aim-Clicker unlock automatically.',
      'gd.s6.title': '5. Profile, Backpack & .TXT Backup',
      'gd.s6.body': 'Filter by kind, line, sector, or Float. Lock favorites with 🔒 (protects from sell/fusion) and export encrypted .TXT backups.',

      'gd.r.tabLock.t': 'Session locked in another tab',
      'gd.r.tabLock.b': 'Vault can only stay active in one tab to prevent save conflicts. Take over here or close the other tab.',
      'gd.r.clock.t': 'Rewards locked (clock rollback)',
      'gd.r.clock.b': 'System clock rollback detected. Enable automatic date & time to unlock 1h/24h bonuses and Rescue.',
      'gd.r.session.t': 'Active round found after reload',
      'gd.r.session.b': 'An active {game} session is saved. Resume it to finish the round and unlock other actions.',
      'gd.r.rescue.t': 'Liquidity crisis — Rescue unlocked',
      'gd.r.rescue.b': 'Liquid worth is {liq} MC (under {max} MC). Leftover SH/ST no longer block rescue. Play Aim-Clicker or claim Bailout.',
      'gd.r.exchange.t': 'Low MC, but you hold CR/NV',
      'gd.r.exchange.b': 'MC is low ({mc} MC), but you have {cr} CR and {nv} NV. Use 100% Exchange in Forge.',
      'gd.r.sellInv.t': 'Low MC — stock in Backpack',
      'gd.r.sellInv.b': 'You have {cnt} unlocked items in Backpack. Sell duplicates or salvage weaker ones for SH.',
      'gd.r.bonusLow.t': 'Free bonus ready in Bank',
      'gd.r.bonusLow.b': 'With low MC, claim your ready hourly or daily bonus before taking risks.',
      'gd.r.lossStreak.t': 'Losing streak ({n}×)',
      'gd.r.lossStreak.b': 'Recent game or Upgrader rolls missed. Lower your stake, use a +5% SH Stabilizer, or switch modes.',
      'gd.r.invFull.t': 'Backpack near capacity ({pct}%)',
      'gd.r.invFull.b': '{cur}/{max} slots used. Sell or salvage duplicates to avoid auto-selling overflow.',
      'gd.r.megaReady.t': 'MEGA Fusion ready ({n})',
      'gd.r.megaReady.b': 'You have all unlocked pieces for {n} line(s). Fuse them into a MEGA item or card.',
      'gd.r.contractReady.t': 'Trade-Up Contract available (5→1)',
      'gd.r.contractReady.b': 'You own at least 5 unlocked non-MEGA items of the same rarity.',
      'gd.r.shardRich.t': 'High Shard balance ({sh} SH)',
      'gd.r.shardRich.b': 'Spend SH on Upgrader Stabilizers, Shard Cases, or Forge recipes.',
      'gd.r.cashRich.t': 'High MC balance ({mc})',
      'gd.r.cashRich.b': 'Consider higher-tier cases, property packs, or converting part into CR.',
      'gd.r.seasonSt.t': 'Seasonal ST available ({st})',
      'gd.r.seasonSt.b': 'Check limited seasonal cases, packs, and scratch cards in the Shop.',
      'gd.r.noBackup.t': 'No .TXT backup at high worth',
      'gd.r.noBackup.b': 'Your net worth is ≈ {nw} MC. Export an encrypted .TXT backup under Profile → .TXT.',
      'gd.r.newbie.t': 'First steps in Vault',
      'gd.r.newbie.b': 'You have not completed the short tutorial yet.',

      'gd.d.liquid': 'Liquid worth (rescue)',
      'gd.d.total': 'Total net worth',
      'gd.d.inv': 'Backpack',
      'gd.d.session': 'Active session',
      'gd.d.clock': 'Clock status',
      'gd.d.clockOk': 'OK',
      'gd.d.clockBad': 'Rollback',
      'gd.d.season': 'Seasonal event',
      'gd.d.muted': 'Muted rules',
      'gd.d.none': 'none'
    },
    es: {
      'gd.fabLabel': 'Guía',
      'gd.menuTitle': 'Centro de Ayuda v2',
      'gd.btnStartTut': 'Iniciar tutorial (6 pasos)',
      'gd.btnCurGuide': 'Guía de 5 monedas',
      'gd.btnCompendium': 'Compendio y consejos (25+)',
      'gd.btnDiag': 'Diagnóstico de cuenta',
      'gd.autoTipsLabel': 'Avisos automáticos de crisis',
      'gd.stepOf': 'Paso {cur} de {total}',
      'gd.prev': 'Atrás',
      'gd.next': 'Siguiente',
      'gd.skip': 'Omitir',
      'gd.finish': '¡Empezar!',
      'gd.dismiss': 'Cerrar',
      'gd.tipBadge': 'Consejo',
      'gd.crisisBadge': 'Crisis',
      'gd.warnBadge': 'Aviso',
      'gd.tabTut': 'Tutorial',
      'gd.tabComp': 'Compendio',
      'gd.tabAlerts': 'Situaciones',
      'gd.tabDiag': 'Diagnóstico',
      'gd.searchPh': 'Buscar: float, cambio, mega, f5, txt, crash...',
      'gd.noResults': 'Sin resultados.',
      'gd.noAlerts': 'Sin alertas activas.',
      'gd.unmuteAll': 'Reactivar avisos silenciados',
      'gd.openMod': 'Abrir: {name}',
      'gd.goView': 'Ir a: {name}',
      'gd.resumeGame': 'Reanudar ({game})',

      'gd.s1.title': '¡Bienvenido a MECEPY VAULT v2!',
      'gd.s1.body': 'Simulador de economía, minerales, propiedades y minijuegos con 5 monedas virtuales.',
      'gd.s2.title': '1. Tienda: Minerales, Cartas y Rascas',
      'gd.s2.body': 'Cajas con pureza Float, sobres de propiedades y rascas. Revisa "% Probabilidad" antes de comprar.',
      'gd.s3.title': '2. Juegos, Artesanía y Fusión MEGA',
      'gd.s3.body': 'Mines, Crash, Plinko, Torre, Dados y Caja Fuerte con protección F5. Contratos 5→1, Fusión MEGA y Upgrader.',
      'gd.s4.title': '3. Forja (Cambio y Transmutación)',
      'gd.s4.body': 'Cambio 100% seguro o Transmutación con riesgo y recuperación parcial en Fragmentos (SH).',
      'gd.s5.title': '4. Banco, Bonos y Rescate',
      'gd.s5.body': 'Racha diaria infinita (>7 días). Por debajo de 60 MC líquidos se desbloquean Ayuda y Aim-Clicker.',
      'gd.s6.title': '5. Perfil, Mochila y Copia .TXT',
      'gd.s6.body': 'Filtra por tipo, línea o Float, bloquea con 🔒 y exporta copias cifradas en .TXT.',

      'gd.r.tabLock.t': 'Sesión bloqueada en otra pestaña',
      'gd.r.tabLock.b': 'Vault solo puede estar activo en una pestaña para evitar conflictos.',
      'gd.r.clock.t': 'Bonos bloqueados (reloj)',
      'gd.r.clock.b': 'Activa la hora automática del sistema para desbloquear bonos y rescate.',
      'gd.r.session.t': 'Ronda activa tras recargar',
      'gd.r.session.b': 'Hay una sesión activa de {game}. Termínala para desbloquear otras acciones.',
      'gd.r.rescue.t': 'Crisis de liquidez — Rescate listo',
      'gd.r.rescue.b': 'Saldo líquido: {liq} MC (< {max} MC). Los restos de SH/ST ya no bloquean.',
      'gd.r.exchange.t': 'Pocos MC, pero tienes CR/NV',
      'gd.r.exchange.b': 'MC bajo ({mc} MC), pero tienes {cr} CR y {nv} NV. Usa Cambio 100% en la Forja.',
      'gd.r.sellInv.t': 'Pocos MC — reserva en Mochila',
      'gd.r.sellInv.b': 'Tienes {cnt} objetos desbloqueados. Vende duplicados o desmonta en SH.',
      'gd.r.bonusLow.t': 'Bono gratis listo en el Banco',
      'gd.r.bonusLow.b': 'Reclama tu bono por hora o diario antes de arriesgar.',
      'gd.r.lossStreak.t': 'Racha de fallos ({n}×)',
      'gd.r.lossStreak.b': 'Reduce la apuesta, usa Estabilizador (+5% SH) o cambia de juego.',
      'gd.r.invFull.t': 'Mochila casi llena ({pct}%)',
      'gd.r.invFull.b': '{cur}/{max} espacios usados. Libera duplicados.',
      'gd.r.megaReady.t': 'Fusión MEGA lista ({n})',
      'gd.r.megaReady.b': 'Completaste {n} línea(s). Fusiónala en MEGA.',
      'gd.r.contractReady.t': 'Contrato 5→1 disponible',
      'gd.r.contractReady.b': 'Tienes 5+ objetos desbloqueados (no MEGA) de la misma rareza.',
      'gd.r.shardRich.t': 'Muchos Fragmentos ({sh} SH)',
      'gd.r.shardRich.b': 'Úsalos en estabilizadores, cajas de fragmentos o forja.',
      'gd.r.cashRich.t': 'Saldo MC alto ({mc})',
      'gd.r.cashRich.b': 'Buen momento para cajas superiores, sobres o convertir parte a CR.',
      'gd.r.seasonSt.t': 'Fichas ST disponibles ({st})',
      'gd.r.seasonSt.b': 'Revisa las ofertas de temporada en la Tienda.',
      'gd.r.noBackup.t': 'Sin copia .TXT con saldo alto',
      'gd.r.noBackup.b': 'Valor ≈ {nw} MC. Exporta una copia .TXT en Perfil → .TXT.',
      'gd.r.newbie.t': 'Primeros pasos',
      'gd.r.newbie.b': 'Aún no completaste el tutorial rápido.',

      'gd.d.liquid': 'Saldo líquido (rescate)',
      'gd.d.total': 'Valor total',
      'gd.d.inv': 'Mochila',
      'gd.d.session': 'Sesión activa',
      'gd.d.clock': 'Reloj',
      'gd.d.clockOk': 'OK',
      'gd.d.clockBad': 'Retroceso',
      'gd.d.season': 'Evento',
      'gd.d.muted': 'Reglas silenciadas',
      'gd.d.none': 'ninguna'
    }
  };

  const COMPENDIUM = [
    { cat: 'MC', pl: { t: 'MC — Mecepy Coins', b: 'Waluta główna do skrzynek, paczek, zdrapek i stawek. Odbudujesz ją bonusami, sprzedażą oraz Aim-Clickerem przy niskim płynnym majątku.' }, en: { t: 'MC — Mecepy Coins', b: 'Main currency for cases, packs, scratchers, and bets.' }, es: { t: 'MC — Mecepy Coins', b: 'Moneda principal para compras y apuestas.' }, action: { view: 'shop' } },
    { cat: 'SH', pl: { t: 'SH — Odłamki', b: 'Waluta wspierająca z rozkładania i nieudanych prób. Daje Stabilizator +5% w Upgraderze, skrzynię SH i przepisy w Kuźni. Resztki < 50 SH nie blokują ratunku.' }, en: { t: 'SH — Shards', b: 'Support currency from salvaging and failed upgrades. Powers +5% Stabilizers.' }, es: { t: 'SH — Fragmentos', b: 'Moneda de apoyo para estabilizadores +5% y forja.' }, action: { view: 'forge' } },
    { cat: 'CR', pl: { t: 'CR — Kredyty', b: 'Waluta średniego szczebla (≈ 250 MC). Wymienialna w Kantorze 100% na MC lub używana w droższych skrzynkach, paczkach i grach.' }, en: { t: 'CR — Credits', b: 'Mid-tier currency (≈ 250 MC). Convertible in Exchange.' }, es: { t: 'CR — Créditos', b: 'Moneda intermedia (≈ 250 MC).' }, action: { view: 'forge' } },
    { cat: 'NV', pl: { t: 'NV — Rdzenie Nova', b: 'Waluta elitarna (≈ 5 000 MC) na mityczne skrzynki, holdingi i wysokie progi.' }, en: { t: 'NV — Nova Cores', b: 'Elite currency (≈ 5,000 MC) for mythic containers.' }, es: { t: 'NV — Núcleos Nova', b: 'Moneda élite (≈ 5,000 MC).' }, action: { view: 'forge' } },
    { cat: 'ST', pl: { t: 'ST — Tokeny Sezonowe', b: 'Zdobywane podczas aktywnych wydarzeń sezonowych na limitowane skrzynki, paczki i zdrapki. Resztki < 2 ST nie blokują ratunku.' }, en: { t: 'ST — Seasonal Tokens', b: 'Earned during seasonal events for limited items.' }, es: { t: 'ST — Fichas de Temporada', b: 'Obtenidas en eventos de temporada.' }, action: { module: 'cases' } },
    { cat: 'FLOAT', pl: { t: 'Float i czystość rud', b: 'Zakres 0.0001–0.9999. Im niższy Float, tym wyższa czystość (Próba 999) i wyższa wartość rynkowa; wysoki Float oznacza więcej domieszek.' }, en: { t: 'Float & ore purity', b: 'Range 0.0001–0.9999. Lower Float means higher purity and value.' }, es: { t: 'Float y pureza', b: 'Menor Float = mayor pureza y valor.' }, action: { view: 'profile' } },
    { cat: 'RUDY', pl: { t: 'Stopnie obróbki rud', b: '14 linii surowców przechodzi przez 4 etapy: Surowa ruda → Sztaba → Stop hutniczy → Kryształ. Komplet 4 etapów otwiera Fuzję MEGA.' }, en: { t: 'Ore processing stages', b: '14 lines across 4 stages: Raw → Ingot → Alloy → Crystal.' }, es: { t: 'Etapas de minerales', b: '14 líneas en 4 etapas hasta Fusión MEGA.' }, action: { module: 'cases' } },
    { cat: 'KARTY', pl: { t: 'Karty nieruchomości i firm', b: '10 linii (kioski, warsztaty, kamienice, hotele, biurowce, fabryki, banki, tech, holdingi, metropolia) z czynszem, prestiżem i sektorem.' }, en: { t: 'Property & company cards', b: '10 lines with rent, prestige, and sector tags.' }, es: { t: 'Cartas de propiedades', b: '10 líneas con alquiler, prestigio y sector.' }, action: { module: 'packs' } },
    { cat: 'MEGA', pl: { t: 'Fuzja MEGA', b: 'Zużywa po 1 najtańszej odblokowanej sztuce z kompletu linii (chroniąc Holo/Gold i kłódki 🔒). Wynik można też wrzucić do Upgradera.' }, en: { t: 'MEGA Fusion', b: 'Consumes cheapest unlocked copies in a line to forge a MEGA asset.' }, es: { t: 'Fusión MEGA', b: 'Fusiona una línea completa en un activo MEGA.' }, action: { module: 'fusion' } },
    { cat: 'UPGRADER', pl: { t: 'Upgrader + Stabilizator', b: 'Koło szansy 1%–80% (92% RTP). Opcjonalny Stabilizator za SH dodaje +5% szansy. Zawsze sprawdź ostrzeżenie przy stawianiu MEGA.' }, en: { t: 'Upgrader & Stabilizer', b: '1%–80% wheel (92% RTP). Optional SH Stabilizer adds +5%.' }, es: { t: 'Upgrader y Estabilizador', b: 'Rueda 1%–80%; estabilizador SH añade +5%.' }, action: { module: 'upgrader' } },
    { cat: 'KONTRAKTY', pl: { t: 'Kontrakty Trade-Up (5→1)', b: 'Łączysz 5 odblokowanych obiektów tej samej rzadkości (bez MEGA) w 1 gwarantowany poziom wyżej.' }, en: { t: 'Trade-Up Contracts', b: 'Combine 5 unlocked non-MEGA items into 1 higher rarity.' }, es: { t: 'Contratos 5→1', b: 'Combina 5 objetos no MEGA en 1 nivel superior.' }, action: { module: 'contracts' } },
    { cat: 'MINES', pl: { t: 'Mines (Saper 5×5)', b: 'Wybierz 1–24 min. Wypłacaj po bezpiecznych ruchach; klawisz R losuje pole. Sesja wraca po F5.' }, en: { t: 'Mines (5×5)', b: '1–24 mines. R picks a random tile. Resumes after F5.' }, es: { t: 'Minas (5×5)', b: '1–24 minas; R elige al azar; se reanuda tras F5.' }, action: { module: 'mines' } },
    { cat: 'CRASH', pl: { t: 'Crash (Rakieta)', b: 'Ustaw Auto-Wypłatę albo klikaj WYPŁAĆ / Spację w locie. Po F5 gra bezpiecznie rozlicza lub wznawia lot.' }, en: { t: 'Crash', b: 'Use Auto-Cashout or Space mid-flight. Safe reload handling.' }, es: { t: 'Crash', b: 'Usa Auto-Retiro o Espacio en vuelo.' }, action: { module: 'crash' } },
    { cat: 'PLINKO', pl: { t: 'Plinko', b: '8, 12 lub 16 rzędów i 3 poziomy ryzyka. Każdy rzut rozlicza się atomowo przed animacją.' }, en: { t: 'Plinko', b: '8, 12, or 16 rows with 3 risk levels.' }, es: { t: 'Plinko', b: '8, 12 o 16 filas con 3 riesgos.' }, action: { module: 'plinko' } },
    { cat: 'TOWER', pl: { t: 'Wieża Ryzyka', b: '4 poziomy trudności i wspinaczka piętro po piętrze. Wypłać przed pułapką; klawisz R losuje pole.' }, en: { t: 'Risk Tower', b: '4 difficulties, climb floor by floor, F5 protected.' }, es: { t: 'Torre de Riesgo', b: '4 dificultades, protegida tras F5.' }, action: { module: 'tower' } },
    { cat: 'DICE', pl: { t: 'Kości (2%–95%)', b: 'Suwak szansy 0.00–99.99, tryb Poniżej/Powyżej i skrót Spacja.' }, en: { t: 'Dice (2%–95%)', b: 'Adjust win chance, Under/Over, Space to roll.' }, es: { t: 'Dados (2%–95%)', b: 'Ajusta probabilidad, Menor/Mayor.' }, action: { module: 'dice' } },
    { cat: 'SAFE', pl: { t: 'Sejf (3 z 9)', b: 'Skarbiec 3×3 z alarmami. Wypłać przed alarmem; wyczyszczenie całego sejfu daje premię SH.' }, en: { t: 'Vault Safe (3 of 9)', b: '3×3 vault with alarms. Clearing grants bonus SH.' }, es: { t: 'Caja Fuerte (3 de 9)', b: 'Bóveda 3×3 con alarmas y bono SH.' }, action: { module: 'safe' } },
    { cat: 'RESCUE', pl: { t: 'Aim-Clicker (Ratunek)', b: 'Dostępny przy płynnym majątku < 60 MC. Cel: +1 MC, Mały: +4 MC, Mikro: szansa na CR/SH/NV. Limit 150 MC / 10 min.' }, en: { t: 'Aim-Clicker (Rescue)', b: 'Unlocks under 60 MC liquid worth. Standard +1, Small +4, Micro CR/SH/NV.' }, es: { t: 'Aim-Clicker (Rescate)', b: 'Disponible bajo 60 MC líquidos.' }, action: { module: 'rescue' } },
    { cat: 'BANK', pl: { t: 'Seria dzienna > 7 dni', b: 'Po 7. dniu seria nie resetuje się do zera — wchodzi w kolejne cykle z mnożnikiem i kamieniami milowymi 14/21/30+.' }, en: { t: 'Endless daily streak', b: 'Scales past Day 7 with cycles and Day 14/21/30+ milestones.' }, es: { t: 'Racha diaria infinita', b: 'Escala más allá del día 7 con hitos 14/21/30+.' }, action: { view: 'bank' } },
    { cat: 'TXT', pl: { t: 'Zapis .TXT i ochrona pętli', b: 'Plik AES-256-GCM z ExportID. Ponowny import tego samego pliku jest blokowany, a timery nie cofają się po wyczyszczeniu cache.' }, en: { t: '.TXT backup & anti-loop', b: 'AES-256-GCM export with ExportID; replay and timer rollbacks are blocked.' }, es: { t: 'Respaldo .TXT', b: 'Exportación AES-256-GCM con bloqueo de repetición.' }, action: { view: 'profile' } },
    { cat: 'TAB', pl: { t: 'Blokada wielu kart', b: 'Trzymaj Vault otwarty w jednej karcie, aby uniknąć nadpisania postępu.' }, en: { t: 'Multi-tab lock', b: 'Keep Vault active in one tab to prevent conflicts.' }, es: { t: 'Bloqueo multipestaña', b: 'Usa una sola pestaña activa.' }, action: { view: 'settings' } },
    { cat: 'ANIM', pl: { t: 'Poziomy animacji', b: 'Wyłączone: natychmiastowe wyniki. Średnie: lżejsze efekty i statyczne tło. Wszystkie: pełne 3D Tilt, gwiazdy i refleksy.' }, en: { t: 'Animation levels', b: 'Off: instant. Medium: lighter effects. Full: 3D Tilt, stars & glare.' }, es: { t: 'Niveles de animación', b: 'Desactivadas, medias o todas.' }, action: { view: 'settings' } }
  ];

  let V = null;
  let prefs = loadPrefs();
  let tutStep = 0;
  let tutOpen = false;
  let centerOpen = false;
  let centerTab = 'alerts';
  let searchQuery = '';
  let activeAlertId = null;
  let lossStreak = 0;
  let lastStatsSnapshot = null;
  let evalTimer = null;
  let periodicTimer = null;

  function loadPrefs() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          tutorialDone: Boolean(p.tutorialDone),
          autoTips: p.autoTips !== false,
          hasExportedBackup: Boolean(p.hasExportedBackup),
          dismissed: p.dismissed && typeof p.dismissed === 'object' ? p.dismissed : {}
        };
      }
    } catch (e) {}
    return { tutorialDone: false, autoTips: true, hasExportedBackup: false, dismissed: {} };
  }

  function savePrefs() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function isMuted(id, cooldownMs = DEFAULT_DISMISS_MS) {
    const ts = prefs.dismissed[id] || 0;
    return ts > 0 && (Date.now() - ts) < cooldownMs;
  }

  function muteAlert(id) {
    if (!id) return;
    prefs.dismissed[id] = Date.now();
    savePrefs();
    if (activeAlertId === id) {
      activeAlertId = null;
      const host = document.getElementById('vgTipHost');
      if (host) host.innerHTML = '';
    }
    if (centerOpen && centerTab === 'alerts') renderCenterModal();
  }

  function unmuteAll() {
    prefs.dismissed = {};
    savePrefs();
    activeAlertId = null;
    evaluateAlerts(true);
    if (centerOpen) renderCenterModal();
  }

  function runAction(act) {
    if (!act || !V || !V.UI) return;
    if (act.module) {
      V.UI.openModule(act.module);
    } else if (act.view) {
      V.UI.switchView(act.view);
      if (act.profileTab) {
        setTimeout(() => {
          const b = document.querySelector(`[data-profile-tab="${act.profileTab}"]`);
          if (b) b.click();
        }, 40);
      }
    } else if (act.currencyGuide && V.UI.openCurrencyGuideModal) {
      V.UI.openCurrencyGuideModal();
    } else if (act.tutorial) {
      openTutorial(0);
    }
  }

  function injectStyles() {
    if (document.getElementById('vaultGuideStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultGuideStyles';
    style.textContent = `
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
        background: rgba(16, 22, 35, 0.95);
        border: 1.5px solid rgba(56, 189, 248, 0.55);
        color: var(--v-text);
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 12px 28px -10px rgba(0, 0, 0, 0.95);
        backdrop-filter: blur(10px);
        transition: transform 0.15s var(--v-ease), border-color 0.16s ease;
      }
      .vg-fab:hover { transform: translateY(-2px); border-color: var(--v-accent); }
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
      .vg-fab.has-crisis { border-color: rgba(251, 191, 36, 0.85); }
      .vg-fab.has-crisis .vg-fab-dot { background: #fbbf24; color: #140e02; }

      .vg-menu {
        width: 274px;
        padding: 13px;
        border-radius: 14px;
        background: rgba(15, 20, 32, 0.98);
        border: 1px solid var(--v-border-strong);
        box-shadow: 0 22px 48px -16px rgba(0, 0, 0, 0.96);
        display: none;
        flex-direction: column;
        gap: 8px;
        animation: vFadeUp 0.18s var(--v-ease) both;
      }
      .vg-menu.open { display: flex; }

      .vg-tip-host {
        position: fixed;
        left: 16px;
        bottom: 68px;
        z-index: 410;
        max-width: min(375px, calc(100vw - 32px));
      }
      .vg-tip-card {
        padding: 13px 14px;
        border-radius: 14px;
        background: linear-gradient(165deg, rgba(22, 29, 44, 0.98), rgba(10, 14, 22, 0.99));
        border: 1.5px solid rgba(56, 189, 248, 0.58);
        box-shadow: 0 20px 44px -16px rgba(0, 0, 0, 0.96);
        display: flex;
        flex-direction: column;
        gap: 8px;
        animation: vFadeUp 0.24s var(--v-ease) both;
      }
      .vg-tip-card.is-crisis {
        border-color: rgba(251, 191, 36, 0.78);
        background: linear-gradient(165deg, rgba(38, 29, 16, 0.98), rgba(12, 14, 22, 0.99));
      }
      .vg-tip-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .vg-tip-close {
        width: 24px; height: 24px; border-radius: 7px;
        border: 1px solid var(--v-border); background: rgba(255,255,255,0.05);
        color: var(--v-text-secondary); cursor: pointer; display: grid; place-items: center;
      }

      .vg-comp-list { display: flex; flex-direction: column; gap: 8px; max-height: 54vh; overflow-y: auto; padding-right: 2px; }
      .vg-comp-item {
        padding: 11px 12px;
        border-radius: 11px;
        background: rgba(8, 11, 18, 0.85);
        border: 1px solid var(--v-border);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .vg-comp-item.is-crisis { border-color: rgba(251, 191, 36, 0.55); }

      .vg-tut-dots { display: flex; align-items: center; justify-content: center; gap: 6px; }
      .vg-tut-dot { width: 8px; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.16); transition: width 0.2s ease, background 0.2s ease; }
      .vg-tut-dot.active { width: 22px; background: var(--v-accent); }

      @media (max-width: 1020px) {
        .vg-fab-wrap { left: 12px; bottom: 76px; }
        .vg-tip-host { left: 12px; bottom: 126px; }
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
      const m = document.createElement('div');
      m.id = 'vgTutModal';
      m.className = 'v-modal-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.innerHTML = `<div class="v-modal-box" id="vgTutBox"></div>`;
      document.body.appendChild(m);
    }
    if (!document.getElementById('vgCenterModal')) {
      const m = document.createElement('div');
      m.id = 'vgCenterModal';
      m.className = 'v-modal-backdrop';
      m.setAttribute('role', 'dialog', 'true');
      m.setAttribute('aria-modal', 'true');
      m.innerHTML = `<div class="v-modal-box" style="width:min(640px,100%);" id="vgCenterBox"></div>`;
      document.body.appendChild(m);
    }
  }

  function trackLossStreak(s) {
    if (!s || !s.stats) return;
    const st = s.stats;
    const snap = {
      won: st.upgradesWon || 0,
      lost: st.upgradesLost || 0,
      games: st.gamesPlayed || 0,
      earned: st.totalEarnedMc || 0,
      spent: st.totalSpentMc || 0
    };
    if (!lastStatsSnapshot) {
      lastStatsSnapshot = snap;
      return;
    }
    if (snap.lost > lastStatsSnapshot.lost) {
      lossStreak += (snap.lost - lastStatsSnapshot.lost);
    } else if (snap.won > lastStatsSnapshot.won) {
      lossStreak = 0;
    } else if (snap.games > lastStatsSnapshot.games) {
      const net = snap.earned - snap.spent;
      if (net < 0) lossStreak += 1;
      else if (net > 0) lossStreak = 0;
    }
    lastStatsSnapshot = snap;
  }

  // --- SILNIK REGUŁ KONTEKSTOWYCH I KRYZYSOWYCH (16+ SCENARIUSZY) ---
  function evaluateAllAlerts() {
    const s = V && V.State ? V.State.getState() : null;
    if (!s) return [];

    const alerts = [];
    const bonus = V.Economy.getBonusStatus ? V.Economy.getBonusStatus() : {};
    const rescue = V.Economy.getRescueStatus ? V.Economy.getRescueStatus() : { eligible: false, maxNetWorthMc: 60 };
    const mc = V.Economy.getBalance('MC');
    const sh = V.Economy.getBalance('SH');
    const cr = V.Economy.getBalance('CR');
    const nv = V.Economy.getBalance('NV');
    const stCur = V.Economy.getBalance('ST');
    const liq = V.Economy.getLiquidWorthMc ? V.Economy.getLiquidWorthMc(s) : (V.Economy.getNetWorthMc(s) || 0);
    const nw = V.Economy.getNetWorthMc ? V.Economy.getNetWorthMc(s) : liq;

    if (V.State.isTabLocked()) {
      alerts.push({ id: 'tabLock', prio: 100, crisis: true, title: V.t('gd.r.tabLock.t'), body: V.t('gd.r.tabLock.b'), actions: [] });
    }
    if (bonus.clockTamper) {
      alerts.push({ id: 'clock', prio: 95, crisis: true, title: V.t('gd.r.clock.t'), body: V.t('gd.r.clock.b'), actions: [] });
    }
    if (s.activeSession && s.activeSession.game) {
      const gName = s.activeSession.game;
      const gMod = V.getGame ? V.getGame(gName) : null;
      const label = gMod ? V.t(gMod.titleKey) : gName;
      alerts.push({
        id: `sess_${gName}`,
        prio: 90,
        crisis: true,
        title: V.t('gd.r.session.t'),
        body: V.t('gd.r.session.b', { game: label }),
        actions: [{ label: V.t('gd.resumeGame', { game: label }), primary: true, run: () => runAction({ module: gName }) }]
      });
    }
    if (rescue.eligible) {
      alerts.push({
        id: 'rescue',
        prio: 88,
        crisis: true,
        title: V.t('gd.r.rescue.t'),
        body: V.t('gd.r.rescue.b', { liq: V.formatNumber(liq), max: rescue.maxNetWorthMc }),
        actions: [
          { label: V.t('gd.openMod', { name: V.t('games.rescue') }), primary: true, run: () => runAction({ module: 'rescue' }) },
          { label: V.t('gd.goView', { name: V.t('nav.bank') }), primary: false, run: () => runAction({ view: 'bank' }) }
        ]
      });
    }
    if (mc < 30 && (cr >= 1 || nv >= 1)) {
      alerts.push({
        id: 'exchange',
        prio: 82,
        crisis: true,
        title: V.t('gd.r.exchange.t'),
        body: V.t('gd.r.exchange.b', { mc: V.formatNumber(mc), cr: V.formatNumber(cr), nv: V.formatNumber(nv) }),
        actions: [{ label: V.t('gd.goView', { name: V.t('nav.forge') }), primary: true, run: () => runAction({ view: 'forge' }) }]
      });
    }
    if (mc < 30) {
      const unlocked = V.Inventory.getItems({ unlockedOnly: true });
      if (unlocked.length > 0) {
        alerts.push({
          id: 'sellInv',
          prio: 78,
          crisis: true,
          title: V.t('gd.r.sellInv.t'),
          body: V.t('gd.r.sellInv.b', { cnt: unlocked.length }),
          actions: [{ label: V.t('gd.goView', { name: V.t('nav.inventory') }), primary: true, run: () => runAction({ view: 'profile', profileTab: 'inventory' }) }]
        });
      }
    }
    if (mc < 100 && bonus.anyReady) {
      alerts.push({
        id: 'bonusLow',
        prio: 74,
        crisis: false,
        title: V.t('gd.r.bonusLow.t'),
        body: V.t('gd.r.bonusLow.b'),
        actions: [{ label: V.t('gd.goView', { name: V.t('nav.bank') }), primary: true, run: () => runAction({ view: 'bank' }) }]
      });
    }
    if (lossStreak >= 3) {
      alerts.push({
        id: 'lossStreak',
        prio: 70,
        crisis: true,
        title: V.t('gd.r.lossStreak.t', { n: lossStreak }),
        body: V.t('gd.r.lossStreak.b'),
        actions: [{ label: V.t('gd.openMod', { name: V.t('games.upgrader') }), primary: false, run: () => runAction({ module: 'upgrader' }) }]
      });
    }

    const cap = V.State.MAX_INVENTORY || 4000;
    const invLen = Array.isArray(s.inventory) ? s.inventory.length : 0;
    if (invLen >= cap * 0.9) {
      alerts.push({
        id: 'invFull',
        prio: 66,
        crisis: true,
        title: V.t('gd.r.invFull.t', { pct: Math.round((invLen / cap) * 100) }),
        body: V.t('gd.r.invFull.b', { cur: invLen, max: cap }),
        actions: [{ label: V.t('gd.goView', { name: V.t('nav.inventory') }), primary: true, run: () => runAction({ view: 'profile', profileTab: 'inventory' }) }]
      });
    }

    const readyMegas = V.Inventory.getAllFusionsStatus('all').filter((f) => f.canFuse).length;
    if (readyMegas > 0) {
      alerts.push({
        id: 'megaReady',
        prio: 60,
        crisis: false,
        title: V.t('gd.r.megaReady.t', { n: readyMegas }),
        body: V.t('gd.r.megaReady.b', { n: readyMegas }),
        actions: [{ label: V.t('gd.openMod', { name: V.t('games.fusion') }), primary: true, run: () => runAction({ module: 'fusion' }) }]
      });
    }

    const hasContract = ['common', 'uncommon', 'rare', 'epic', 'legendary'].some(
      (r) => V.Inventory.getItems({ unlockedOnly: true, excludeMega: true, rarity: r }).length >= 5
    );
    if (hasContract) {
      alerts.push({
        id: 'contractReady',
        prio: 45,
        crisis: false,
        title: V.t('gd.r.contractReady.t'),
        body: V.t('gd.r.contractReady.b'),
        actions: [{ label: V.t('gd.openMod', { name: V.t('games.contracts') }), primary: false, run: () => runAction({ module: 'contracts' }) }]
      });
    }

    if (sh >= 300) {
      alerts.push({
        id: 'shardRich',
        prio: 36,
        crisis: false,
        title: V.t('gd.r.shardRich.t', { sh: V.formatNumber(sh) }),
        body: V.t('gd.r.shardRich.b'),
        actions: [{ label: V.t('gd.goView', { name: V.t('nav.forge') }), primary: false, run: () => runAction({ view: 'forge' }) }]
      });
    }
    if (stCur >= 2) {
      alerts.push({
        id: 'seasonSt',
        prio: 34,
        crisis: false,
        title: V.t('gd.r.seasonSt.t', { st: V.formatNumber(stCur) }),
        body: V.t('gd.r.seasonSt.b'),
        actions: [{ label: V.t('gd.openMod', { name: V.t('games.cases') }), primary: false, run: () => runAction({ module: 'cases' }) }]
      });
    }
    if (nw >= 25000 && !prefs.hasExportedBackup) {
      alerts.push({
        id: 'noBackup',
        prio: 30,
        crisis: false,
        title: V.t('gd.r.noBackup.t'),
        body: V.t('gd.r.noBackup.b', { nw: V.formatCompact(nw) }),
        actions: [{ label: V.t('gd.goView', { name: '.TXT' }), primary: false, run: () => runAction({ view: 'profile', profileTab: 'save' }) }]
      });
    }
    if (mc >= 15000) {
      alerts.push({
        id: 'cashRich',
        prio: 20,
        crisis: false,
        title: V.t('gd.r.cashRich.t', { mc: V.formatCompact(mc) }),
        body: V.t('gd.r.cashRich.b'),
        actions: [{ label: V.t('gd.openMod', { name: V.t('games.packs') }), primary: false, run: () => runAction({ module: 'packs' }) }]
      });
    }
    if (s.settings && s.settings.welcomeAccepted && !prefs.tutorialDone) {
      alerts.push({
        id: 'newbie',
        prio: 15,
        crisis: false,
        title: V.t('gd.r.newbie.t'),
        body: V.t('gd.r.newbie.b'),
        actions: [{ label: V.t('gd.btnStartTut'), primary: false, run: () => openTutorial(0) }]
      });
    }

    alerts.sort((a, b) => b.prio - a.prio);
    return alerts;
  }

  function renderFab() {
    const fab = document.getElementById('vgFabBtn');
    const txt = document.getElementById('vgFabTxt');
    const alerts = evaluateAllAlerts();
    const hasCrisis = alerts.some((a) => a.crisis && !isMuted(a.id));
    if (fab) fab.classList.toggle('has-crisis', hasCrisis);
    if (txt) {
      const activeCnt = alerts.filter((a) => !isMuted(a.id)).length;
      txt.textContent = activeCnt > 0 ? `${V.t('gd.fabLabel')} (${activeCnt})` : V.t('gd.fabLabel');
    }
  }

  function renderMenu() {
    const menu = document.getElementById('vgMenu');
    if (!menu) return;
    menu.classList.toggle('open', centerOpen === false && menu.dataset.open === '1');
    menu.innerHTML = `
      <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--v-text-muted);">${V.escapeHtml(V.t('gd.menuTitle'))}</div>
      <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vgMnuTut">${V.escapeHtml(V.t('gd.btnStartTut'))}</button>
      <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgMnuComp">${V.escapeHtml(V.t('gd.btnCompendium'))}</button>
      <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgMnuAlerts">${V.escapeHtml(V.t('gd.tabAlerts'))}</button>
      <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgMnuDiag">${V.escapeHtml(V.t('gd.btnDiag'))}</button>
      <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgMnuCur">${V.escapeHtml(V.t('gd.btnCurGuide'))}</button>
      <label class="v-toggle-row" style="padding:7px 9px;" for="vgAutoTipsChk">
        <span style="font-size:0.73rem;font-weight:600;">${V.escapeHtml(V.t('gd.autoTipsLabel'))}</span>
        <span class="v-switch"><input type="checkbox" id="vgAutoTipsChk" ${prefs.autoTips ? 'checked' : ''} /><span class="v-slider"></span></span>
      </label>
    `;
  }

  function openCenter(tab = 'alerts') {
    centerTab = tab;
    centerOpen = true;
    const menu = document.getElementById('vgMenu');
    if (menu) { menu.dataset.open = '0'; menu.classList.remove('open'); }
    renderCenterModal();
  }

  function renderCenterModal() {
    const modal = document.getElementById('vgCenterModal');
    const box = document.getElementById('vgCenterBox');
    if (!modal || !box) return;

    const lang = V.I18n.getLang ? V.I18n.getLang() : 'pl';
    const alerts = evaluateAllAlerts();

    let bodyHtml = '';
    if (centerTab === 'alerts') {
      const mutedCnt = Object.keys(prefs.dismissed).filter((id) => isMuted(id)).length;
      const listHtml = alerts.length
        ? alerts.map((a) => {
            const m = isMuted(a.id);
            const btns = (a.actions || []).map((act, i) => `<button type="button" class="v-btn ${act.primary ? 'v-btn-accent' : 'v-btn-secondary'} v-btn-sm" data-vg-ralert="${V.escapeHtml(a.id)}" data-vg-ridx="${i}">${V.escapeHtml(act.label)}</button>`).join('');
            return `
              <div class="vg-comp-item ${a.crisis ? 'is-crisis' : ''}">
                <div class="vg-tip-head">
                  <span class="v-modal-badge ${a.crisis ? 'is-warn' : ''}">${V.escapeHtml(V.t(a.crisis ? 'gd.crisisBadge' : 'gd.tipBadge'))}</span>
                  ${m ? `<span class="v-tag">muted</span>` : `<button type="button" class="vg-tip-close" data-vg-mute="${V.escapeHtml(a.id)}">×</button>`}
                </div>
                <strong style="font-size:0.88rem;">${V.escapeHtml(a.title)}</strong>
                <div style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(a.body)}</div>
                ${btns ? `<div class="v-btn-row">${btns}</div>` : ''}
              </div>
            `;
          }).join('')
        : `<div class="v-empty">${V.escapeHtml(V.t('gd.noAlerts'))}</div>`;

      bodyHtml = `
        <div class="vg-comp-list">${listHtml}</div>
        ${mutedCnt > 0 ? `<button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgUnmuteBtn">${V.escapeHtml(V.t('gd.unmuteAll'))} (${mutedCnt})</button>` : ''}
      `;
    } else if (centerTab === 'comp') {
      const q = searchQuery.trim().toLowerCase();
      const filtered = COMPENDIUM.filter((entry) => {
        const loc = entry[lang] || entry.pl;
        if (!q) return true;
        return entry.cat.toLowerCase().includes(q) || loc.t.toLowerCase().includes(q) || loc.b.toLowerCase().includes(q);
      });
      const rows = filtered.length
        ? filtered.map((entry, idx) => {
            const loc = entry[lang] || entry.pl;
            return `
              <div class="vg-comp-item">
                <div class="vg-tip-head"><span class="v-tag">${V.escapeHtml(entry.cat)}</span></div>
                <strong style="font-size:0.88rem;">${V.escapeHtml(loc.t)}</strong>
                <div style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(loc.b)}</div>
                ${entry.action ? `<div class="v-btn-row"><button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vg-cact="${idx}">${V.escapeHtml(V.t('gd.goView', { name: entry.cat }))}</button></div>` : ''}
              </div>
            `;
          }).join('')
        : `<div class="v-empty">${V.escapeHtml(V.t('gd.noResults'))}</div>`;

      bodyHtml = `
        <input type="search" id="vgCompSearch" class="v-input" placeholder="${V.escapeHtml(V.t('gd.searchPh'))}" value="${V.escapeHtml(searchQuery)}" />
        <div class="vg-comp-list">${rows}</div>
      `;
    } else {
      const s = V.State.getState() || {};
      const bonus = V.Economy.getBonusStatus ? V.Economy.getBonusStatus() : {};
      const liq = V.Economy.getLiquidWorthMc ? V.Economy.getLiquidWorthMc(s) : 0;
      const nw = V.Economy.getNetWorthMc ? V.Economy.getNetWorthMc(s) : 0;
      const mutedIds = Object.keys(prefs.dismissed).filter((id) => isMuted(id));
      const diagRows = [
        [V.t('gd.d.liquid'), `${V.formatNumber(liq)} MC`],
        [V.t('gd.d.total'), `${V.formatNumber(nw)} MC`],
        [V.t('gd.d.inv'), `${(s.inventory || []).length} / ${V.State.MAX_INVENTORY || 4000}`],
        [V.t('gd.d.session'), s.activeSession ? s.activeSession.game : V.t('gd.d.none')],
        [V.t('gd.d.clock'), bonus.clockTamper ? V.t('gd.d.clockBad') : V.t('gd.d.clockOk')],
        [V.t('gd.d.season'), bonus.seasonal && bonus.seasonal.active ? V.pick(bonus.seasonal.name) : V.t('gd.d.none')],
        [V.t('gd.d.muted'), mutedIds.length ? mutedIds.join(', ') : V.t('gd.d.none')]
      ];
      bodyHtml = `
        <div class="v-card-specs" style="padding:12px;font-size:0.82rem;gap:7px;">
          ${diagRows.map(([k, v]) => `<div class="v-spec-row"><span>${V.escapeHtml(k)}</span><strong>${V.escapeHtml(String(v))}</strong></div>`).join('')}
        </div>
        <div class="v-btn-row">
          <button type="button" class="v-btn v-btn-accent v-btn-sm" id="vgDiagTut">${V.escapeHtml(V.t('gd.btnStartTut'))}</button>
          ${mutedIds.length ? `<button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgUnmuteBtn">${V.escapeHtml(V.t('gd.unmuteAll'))}</button>` : ''}
        </div>
      `;
    }

    box.innerHTML = `
      <div class="v-modal-head">
        <strong style="font-size:1.05rem;">${V.escapeHtml(V.t('gd.menuTitle'))}</strong>
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgCenterClose">${V.escapeHtml(V.t('gd.dismiss'))}</button>
      </div>
      <div class="v-seg" style="width:100%;">
        <button type="button" class="v-seg-btn ${centerTab === 'alerts' ? 'active' : ''}" data-vg-ctab="alerts" style="flex:1;">${V.escapeHtml(V.t('gd.tabAlerts'))} (${alerts.length})</button>
        <button type="button" class="v-seg-btn ${centerTab === 'comp' ? 'active' : ''}" data-vg-ctab="comp" style="flex:1;">${V.escapeHtml(V.t('gd.tabComp'))}</button>
        <button type="button" class="v-seg-btn ${centerTab === 'diag' ? 'active' : ''}" data-vg-ctab="diag" style="flex:1;">${V.escapeHtml(V.t('gd.tabDiag'))}</button>
      </div>
      ${bodyHtml}
    `;

    modal.classList.add('open');

    const srch = box.querySelector('#vgCompSearch');
    if (srch) {
      srch.addEventListener('input', () => {
        searchQuery = srch.value;
        renderCenterModal();
        const nextInp = document.getElementById('vgCompSearch');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(searchQuery.length, searchQuery.length); }
      });
    }
  }

  function openTutorial(startIdx = 0) {
    tutStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, startIdx));
    tutOpen = true;
    centerOpen = false;
    const cModal = document.getElementById('vgCenterModal');
    if (cModal) cModal.classList.remove('open');
    const menu = document.getElementById('vgMenu');
    if (menu) { menu.dataset.open = '0'; menu.classList.remove('open'); }
    renderTutorialStep();
  }

  function closeTutorial() {
    tutOpen = false;
    prefs.tutorialDone = true;
    savePrefs();
    const modal = document.getElementById('vgTutModal');
    if (modal) modal.classList.remove('open');
    evaluateAlerts(true);
  }

  function renderTutorialStep() {
    const modal = document.getElementById('vgTutModal');
    const box = document.getElementById('vgTutBox');
    if (!modal || !box) return;

    const step = TUTORIAL_STEPS[tutStep];
    if (step.view && V.UI && V.UI.switchView) V.UI.switchView(step.view);

    const isFirst = tutStep === 0;
    const isLast = tutStep === TUTORIAL_STEPS.length - 1;
    const dots = TUTORIAL_STEPS.map((_, i) => `<span class="vg-tut-dot ${i === tutStep ? 'active' : ''}"></span>`).join('');

    box.innerHTML = `
      <div class="v-modal-head">
        <span class="v-modal-badge">${V.escapeHtml(V.t('gd.stepOf', { cur: tutStep + 1, total: TUTORIAL_STEPS.length }))}</span>
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgTutSkip">${V.escapeHtml(V.t('gd.skip'))}</button>
      </div>
      <h2 class="v-modal-title">${V.escapeHtml(V.t(`gd.${step.key}.title`))}</h2>
      <p class="v-modal-text">${V.escapeHtml(V.t(`gd.${step.key}.body`))}</p>
      <div class="vg-tut-dots">${dots}</div>
      <div class="v-modal-actions" style="justify-content:space-between;">
        <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vgTutPrev" ${isFirst ? 'disabled' : ''}>← ${V.escapeHtml(V.t('gd.prev'))}</button>
        <button type="button" class="v-btn v-btn-accent" id="vgTutNext">${V.escapeHtml(isLast ? V.t('gd.finish') : V.t('gd.next') + ' →')}</button>
      </div>
    `;
    modal.classList.add('open');
  }

  function renderFloatingAlert(tip) {
    const host = document.getElementById('vgTipHost');
    if (!host) return;
    if (!tip) {
      activeAlertId = null;
      host.innerHTML = '';
      return;
    }
    activeAlertId = tip.id;
    const btns = (tip.actions || []).map((a, idx) => `<button type="button" class="v-btn ${a.primary ? 'v-btn-accent' : 'v-btn-secondary'} v-btn-sm" data-vg-fidx="${idx}">${V.escapeHtml(a.label)}</button>`).join('');
    host.innerHTML = `
      <div class="vg-tip-card ${tip.crisis ? 'is-crisis' : ''}">
        <div class="vg-tip-head">
          <span class="v-modal-badge ${tip.crisis ? 'is-warn' : ''}">${V.escapeHtml(V.t(tip.crisis ? 'gd.crisisBadge' : 'gd.tipBadge'))}</span>
          <button type="button" class="vg-tip-close" id="vgFloatClose" aria-label="Zamknij">×</button>
        </div>
        <strong style="font-size:0.88rem;">${V.escapeHtml(tip.title)}</strong>
        <div style="font-size:0.77rem;color:var(--v-text-secondary);line-height:1.45;">${V.escapeHtml(tip.body)}</div>
        ${btns ? `<div class="v-btn-row">${btns}</div>` : ''}
      </div>
    `;
    const closeBtn = host.querySelector('#vgFloatClose');
    if (closeBtn) closeBtn.onclick = () => muteAlert(tip.id);
    (tip.actions || []).forEach((a, idx) => {
      const b = host.querySelector(`[data-vg-fidx="${idx}"]`);
      if (b) b.onclick = () => { muteAlert(tip.id); if (typeof a.run === 'function') a.run(); };
    });
  }

  function evaluateAlerts(force = false) {
    if (!V || !V.State) return;
    const s = V.State.getState();
    trackLossStreak(s);
    renderFab();

    if (!prefs.autoTips || tutOpen || centerOpen || V.State.isTabLocked() || document.querySelector('.v-modal-backdrop.open')) {
      renderFloatingAlert(null);
      return;
    }
    if (!s || !s.settings || !s.settings.welcomeAccepted) return;

    const alerts = evaluateAllAlerts().filter((a) => !isMuted(a.id));
    const best = alerts[0] || null;
    if (!best) {
      renderFloatingAlert(null);
      return;
    }
    if (force || best.id !== activeAlertId) {
      renderFloatingAlert(best);
    }
  }

  function scheduleEval(delayMs = 450) {
    clearTimeout(evalTimer);
    evalTimer = setTimeout(() => evaluateAlerts(false), delayMs);
  }

  function bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('#vgFabBtn')) {
        const menu = document.getElementById('vgMenu');
        const nextOpen = !(menu && menu.dataset.open === '1');
        if (menu) {
          menu.dataset.open = nextOpen ? '1' : '0';
          menu.classList.toggle('open', nextOpen);
        }
        return;
      }
      if (e.target.closest('#vgMnuTut') || e.target.closest('#vgDiagTut')) { openTutorial(0); return; }
      if (e.target.closest('#vgMnuComp')) { openCenter('comp'); return; }
      if (e.target.closest('#vgMnuAlerts')) { openCenter('alerts'); return; }
      if (e.target.closest('#vgMnuDiag')) { openCenter('diag'); return; }
      if (e.target.closest('#vgMnuCur')) {
        const menu = document.getElementById('vgMenu');
        if (menu) { menu.dataset.open = '0'; menu.classList.remove('open'); }
        if (V.UI && V.UI.openCurrencyGuideModal) V.UI.openCurrencyGuideModal();
        return;
      }
      if (e.target.closest('#vgCenterClose')) {
        centerOpen = false;
        const m = document.getElementById('vgCenterModal');
        if (m) m.classList.remove('open');
        evaluateAlerts(true);
        return;
      }
      const cTab = e.target.closest('[data-vg-ctab]');
      if (cTab) { centerTab = cTab.dataset.vgCtab; renderCenterModal(); return; }

      const muteBtn = e.target.closest('[data-vg-mute]');
      if (muteBtn) { muteAlert(muteBtn.dataset.vgMute); return; }

      if (e.target.closest('#vgUnmuteBtn')) { unmuteAll(); return; }

      const rAlertBtn = e.target.closest('[data-vg-ralert]');
      if (rAlertBtn) {
        const id = rAlertBtn.dataset.vgRalert;
        const idx = Number(rAlertBtn.dataset.vgRidx) || 0;
        const found = evaluateAllAlerts().find((x) => x.id === id);
        centerOpen = false;
        const m = document.getElementById('vgCenterModal');
        if (m) m.classList.remove('open');
        muteAlert(id);
        if (found && found.actions && found.actions[idx] && typeof found.actions[idx].run === 'function') {
          found.actions[idx].run();
        }
        return;
      }

      const cActBtn = e.target.closest('[data-vg-cact]');
      if (cActBtn) {
        const idx = Number(cActBtn.dataset.vgCact) || 0;
        const entry = COMPENDIUM[idx];
        centerOpen = false;
        const m = document.getElementById('vgCenterModal');
        if (m) m.classList.remove('open');
        if (entry && entry.action) runAction(entry.action);
        return;
      }

      if (e.target.closest('#btnSaveExportTxt') || e.target.closest('#btnSaveCopyCode')) {
        prefs.hasExportedBackup = true;
        savePrefs();
      }
      if (e.target.closest('#btnWelcomeAccept') && !prefs.tutorialDone) {
        setTimeout(() => { if (!prefs.tutorialDone) openTutorial(0); }, 320);
      }

      if (e.target.closest('#vgTutSkip')) { closeTutorial(); return; }
      if (e.target.closest('#vgTutPrev') && tutStep > 0) { tutStep--; renderTutorialStep(); return; }
      if (e.target.closest('#vgTutNext')) {
        if (tutStep < TUTORIAL_STEPS.length - 1) { tutStep++; renderTutorialStep(); }
        else closeTutorial();
        return;
      }

      const menu = document.getElementById('vgMenu');
      if (menu && menu.dataset.open === '1' && !e.target.closest('#vgFabWrap')) {
        menu.dataset.open = '0';
        menu.classList.remove('open');
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'vgAutoTipsChk') {
        prefs.autoTips = e.target.checked;
        savePrefs();
        evaluateAlerts(true);
      }
    });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === '?' || e.key === 'F1') {
        e.preventDefault();
        openCenter(centerOpen ? 'comp' : 'alerts');
      }
    });
  }

  function boot(vault) {
    if (!vault || !vault.I18n) return;
    V = vault;
    Object.keys(GUIDE_DICT).forEach((lang) => V.I18n.registerDict(lang, GUIDE_DICT[lang]));
    injectStyles();
    ensureDom();
    renderMenu();
    renderFab();
    bindEvents();

    V.on('state:change', () => scheduleEval(500));
    V.on('economy:balance', () => scheduleEval(500));
    V.I18n.onChange(() => {
      renderMenu();
      renderFab();
      if (tutOpen) renderTutorialStep();
      if (centerOpen) renderCenterModal();
      if (activeAlertId) evaluateAlerts(true);
    });

    periodicTimer = setInterval(() => {
      if (!document.hidden) evaluateAlerts(false);
    }, 8000);

    const s = V.State.getState();
    if (s && s.settings && s.settings.welcomeAccepted && !prefs.tutorialDone) {
      setTimeout(() => {
        if (!prefs.tutorialDone && !document.querySelector('.v-modal-backdrop.open')) openTutorial(0);
      }, 650);
    } else {
      scheduleEval(1000);
    }
  }

  if (window.MecepyVault && window.MecepyVault.State && window.MecepyVault.State.getState()) {
    boot(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:ready', (e) => boot(e.detail), { once: true });
  }

  window.VaultGuide = Object.freeze({
    openTutorial,
    openCenter,
    refreshAlerts: () => evaluateAlerts(true)
  });
})();
