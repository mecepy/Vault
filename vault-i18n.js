/* ==========================================================================
   MECEPY VAULT — Moduł 1/10: System tłumaczeń i formatowania (PL / EN / ES)
   Eksport: window.VaultModules.I18n
   Zależności: brak (plik ładowany jako pierwszy)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const LANG_KEY = 'mecepy_lang';
  const SUPPORTED = ['pl', 'en', 'es'];
  const LOCALES = { pl: 'pl-PL', en: 'en-US', es: 'es-ES' };

  const DICT = {
    pl: {
      // Ogólne / Aplikacja
      'app.title': 'MECEPY VAULT',
      'app.subtitle': 'Symulator otwierania skrzynek, kart i ekonomii wirtualnej',
      'app.backHome': 'Strona główna',
      'app.loading': 'Ładowanie sejfu...',
      'app.ready': 'Gotowe',
      'app.level': 'Poziom',
      'app.lvlShort': 'Poz.',
      'app.xp': 'XP',
      'app.netWorth': 'Wartość konta',
      'app.offlineSafe': 'Zapis lokalny',

      // Nawigacja
      'nav.shop': 'Sklep',
      'nav.games': 'Gry',
      'nav.forge': 'Kuźnia',
      'nav.bank': 'Bank i Bonusy',
      'nav.profile': 'Profil',
      'nav.inventory': 'Ekwipunek',
      'nav.collection': 'Kolekcja',
      'nav.settings': 'Ustawienia',
      'nav.more': 'Więcej',

      // Jednorazowy ekran powitalny / regulamin
      'welcome.badge': 'Informacja startowa',
      'welcome.title': 'Witaj w MECEPY VAULT',
      'welcome.p1': 'To rozrywkowy symulator otwierania skrzynek, paczek kart, zdrapek oraz gier mnożnikowych. Wszystkie waluty (M-Coins, Odłamki, Kryształy, Rdzenie, Tokeny) i przedmioty są w 100% wirtualne i nie posiadają żadnej wartości pieniężnej.',
      'welcome.p2': 'Na stronie nie ma wpłat, wypłat ani realnych nagród. Postęp zapisuje się automatycznie i jest szyfrowany lokalnie w przeglądarce — w zakładce Profil możesz w każdej chwili pobrać pełną kopię zapasową w jednym pliku .txt.',
      'welcome.p3': 'Wskazówka: przytrzymaj dowolną sekcję, walutę lub przycisk z opisem, aby szybko sprawdzić, jak działa. Akcje krytyczne wymagają przytrzymania przycisku.',
      'welcome.accept': 'Rozumiem — wejdź do Vault',
      'welcome.decline': 'Wróć na stronę główną',

      // Waluty
      'currency.MC.name': 'M-Coins',
      'currency.MC.short': 'MC',
      'currency.SH.name': 'Odłamki',
      'currency.SH.short': 'SH',
      'currency.CR.name': 'Kryształy',
      'currency.CR.short': 'CR',
      'currency.NV.name': 'Rdzenie Nova',
      'currency.NV.short': 'NV',
      'currency.ST.name': 'Tokeny Sezonowe',
      'currency.ST.short': 'ST',

      // Rzadkości
      'rarity.common': 'Pospolity',
      'rarity.uncommon': 'Niezwykły',
      'rarity.rare': 'Rzadki',
      'rarity.epic': 'Epicki',
      'rarity.legendary': 'Legendarny',
      'rarity.mythic': 'Mityczny',

      // Wykończenia / Warianty kart i przedmiotów
      'finish.standard': 'Standard',
      'finish.foil': 'Foil',
      'finish.holo': 'Holo',
      'finish.gold': 'Gold',

      // Wspólne akcje
      'action.buy': 'Kup',
      'action.open': 'Otwórz',
      'action.openFast': 'Szybkie otwarcie',
      'action.sell': 'Sprzedaj',
      'action.sellAll': 'Sprzedaj wszystko',
      'action.sellDupes': 'Sprzedaj duplikaty',
      'action.salvage': 'Rozłóż na Odłamki',
      'action.salvageDupes': 'Rozłóż duplikaty',
      'action.lock': 'Zablokuj',
      'action.unlock': 'Odblokuj',
      'action.claim': 'Odbierz',
      'action.confirm': 'Potwierdź',
      'action.cancel': 'Anuluj',
      'action.close': 'Zamknij',
      'action.copy': 'Kopiuj',
      'action.apply': 'Zastosuj',
      'action.reset': 'Resetuj',
      'action.holdHint': 'Przytrzymaj, aby potwierdzić',
      'action.holding': 'Przytrzymaj...',
      'action.details': 'Szczegóły',
      'action.odds': 'Szanse',
      'action.play': 'Graj',
      'action.cashout': 'Wypłać',
      'action.back': 'Wróć',

      // Bank i Bonusy
      'bank.title': 'Bank i Bonusy',
      'bank.hourly': 'Bonus godzinowy',
      'bank.daily': 'Bonus dzienny',
      'bank.streak': 'Seria dni',
      'bank.streakDay': 'Dzień {day}',
      'bank.bailout': 'Zasiłek awaryjny',
      'bank.ready': 'Gotowy do odbioru',
      'bank.nextIn': 'Za {time}',
      'bank.claimed': 'Odebrano bonus: +{amount} {currency}.',
      'bank.bailoutBlocked': 'Dostępne tylko przy niskim majątku całkowitym (poniżej {limit} MC).',
      'bank.clockTamper': 'Wykryto cofnięcie zegara systemowego. Bonusy czasowe zostały tymczasowo wstrzymane.',
      'bank.seasonalActive': 'Aktywny event sezonowy: {name}',
      'bank.seasonalBonus': 'Bonus sezonowy',

      // Kuźnia Walut
      'forge.title': 'Kuźnia Walut',
      'forge.tabTransmute': 'Transmutacja (Ryzyko)',
      'forge.tabExchange': 'Kantor (100% pewne)',
      'forge.chance': 'Szansa powodzenia',
      'forge.stabilizer': 'Stabilizator (+{bonus}% za {cost} SH)',
      'forge.input': 'Koszt',
      'forge.output': 'Nagroda przy sukcesie',
      'forge.failReturn': 'Zwrot przy porażce: +{amount} SH',
      'forge.btnTransmute': 'Rozpocznij transmutację',
      'forge.btnExchange': 'Wymień bezpiecznie',
      'forge.success': 'Sukces! Otrzymano +{amount} {currency}.',
      'forge.fail': 'Transmutacja nie powiodła się. Odzyskano +{shards} Odłamków.',
      'forge.exchanged': 'Wymieniono na +{amount} {currency}.',

      // Profil, Ekwipunek, Kolekcja
      'profile.title': 'Profil gracza',
      'profile.wallets': 'Portfel walut',
      'profile.stats': 'Statystyki',
      'profile.statOpened': 'Otwarte pakiety',
      'profile.statGames': 'Rozegrane gry',
      'profile.statBestDrop': 'Najlepsze trafienie',
      'profile.statEarned': 'Łącznie zdobyte MC',
      'profile.statSpent': 'Łącznie wydane MC',
      'profile.statCollection': 'Odkryta kolekcja',
      'profile.inventoryEmpty': 'Twój ekwipunek jest pusty. Otwórz pierwszą skrzynkę lub paczkę kart.',
      'profile.filterAll': 'Wszystkie',
      'profile.searchPh': 'Szukaj przedmiotu...',
      'profile.sortValueDesc': 'Wartość: malejąco',
      'profile.sortValueAsc': 'Wartość: rosnąco',
      'profile.sortNewest': 'Najnowsze',
      'profile.sortRarity': 'Rzadkość',
      'profile.sortFloat': 'Najniższy Float',
      'profile.lockedNote': 'Zablokowane przedmioty są chronione przed sprzedażą.',
      'profile.sold': 'Sprzedano za +{amount} {currency}.',
      'profile.salvaged': 'Rozłożono na +{amount} Odłamków.',
      'profile.noUnlockedDupes': 'Brak odblokowanych duplikatów do przetworzenia.',
      'profile.serial': 'Nr seryjny',
      'profile.float': 'Jakość (Float)',
      'profile.value': 'Wartość',

      // Zapis i Szyfrowanie (.txt)
      'save.title': 'Kopia zapasowa i zapis (.txt)',
      'save.exportBtn': 'Pobierz pełny zapis (.txt)',
      'save.importBtn': 'Wczytaj plik (.txt)',
      'save.copyBtn': 'Kopiuj zaszyfrowany kod',
      'save.applyBtn': 'Wczytaj z pola tekstowego',
      'save.passPh': 'Opcjonalne hasło szyfrowania (zostaw puste dla automatycznego)',
      'save.codePh': 'Wklej tutaj zawartość pliku mecepy-vault-save.txt...',
      'save.exported': 'Pobrano zaszyfrowany plik zapisu.',
      'save.copied': 'Skopiowano zaszyfrowany zapis do schowka.',
      'save.imported': 'Zapis został poprawnie odszyfrowany i wczytany.',
      'save.invalid': 'Nieprawidłowy lub zmodyfikowany plik zapisu (błąd weryfikacji integralności).',
      'save.wrongPass': 'Błędne hasło lub uszkodzony zapis.',
      'save.resetBtn': 'Zresetuj całe konto',
      'save.resetDone': 'Konto zostało zresetowane do stanu początkowego.',
      'save.multiTabTitle': 'Wykryto aktywną sesję w innej karcie',
      'save.multiTabDesc': 'MECEPY VAULT został otwarty w drugiej karcie przeglądarki. Aby chronić Twój zapis i waluty przed konfliktem, ta karta została zablokowana.',
      'save.multiTabTakeover': 'Przejmij sesję tutaj',
      'save.recoveredBackup': 'Przywrócono zapis z automatycznej kopii bezpieczeństwa.',

      // Ustawienia
      'settings.title': 'Ustawienia',
      'settings.animTitle': 'Poziom animacji',
      'settings.animOff': 'Wyłączone',
      'settings.animMedium': 'Średnie',
      'settings.animFull': 'Wszystkie',
      'settings.soundMaster': 'Głośność główna',
      'settings.soundUi': 'Dźwięki interfejsu',
      'settings.soundGames': 'Dźwięki gier i dropów',
      'settings.language': 'Język',
      'settings.themeSync': 'Integracja z motywami strony',

      // Nazwy modułów gier
      'games.cases': 'Skrzynki',
      'games.packs': 'Paczki Kart',
      'games.scratch': 'Zdrapki',
      'games.safe': 'Sejf',
      'games.mines': 'Mines',
      'games.crash': 'Crash',
      'games.plinko': 'Plinko',
      'games.upgrader': 'Upgrader',
      'games.contracts': 'Kontrakty',

      // Błędy ekonomii
      'err.insufficientFunds': 'Niewystarczająca ilość waluty ({currency}).',
      'err.invalidAmount': 'Podaj poprawną kwotę.',
      'err.itemLocked': 'Ten przedmiot jest zablokowany kłódką.',
      'err.busy': 'Poczekaj na zakończenie obecnej akcji.',

      // Opisy kontekstowe (Long-Press / Hover)
      'help.currency.MC': 'M-Coins (MC) to podstawowa waluta zdobywana z bonusów czasowych, gier i sprzedaży przedmiotów. Służy do tanich i średnich skrzynek, zdrapek oraz zakładów.',
      'help.currency.SH': 'Odłamki (SH) powstają z rozkładania niepotrzebnych przedmiotów oraz jako zwrot z nieudanych transmutacji. Służą do podbijania szans w Kuźni i craftingu.',
      'help.currency.CR': 'Kryształy (CR) to rzadka waluta do paczek kart kolekcjonerskich, złotych zdrapek i skrzynek Premium. Zdobędziesz je w Kuźni Walut i z serii dziennych.',
      'help.currency.NV': 'Rdzenie Nova (NV) to legendarna waluta najwyższego poziomu. Odblokowuje ekskluzywne pakiety mityczne i najcenniejsze nagrody.',
      'help.currency.ST': 'Tokeny Sezonowe (ST) są aktywne podczas świąt i wydarzeń z kalendarza motywów. Pozwalają zdobyć limitowane edycje przedmiotów — niewydane tokeny zostają na koncie.',
      'help.section.shop': 'Kupuj i otwieraj skrzynki, paczki kart 3D oraz zdrapki. Przed zakupem możesz sprawdzić dokładne szanse procentowe każdego trafienia.',
      'help.section.games': 'Gry mnożnikowe i ryzyka: Mines, Crash, Plinko, Sejf, Upgrader oraz Kontrakty wymiany kart.',
      'help.section.forge': 'Kuźnia Walut pozwala ulepszać słabsze waluty na rzadsze. Wybierz ryzykowną Transmutację (z opcją stabilizatora za Odłamki) lub pewny Kantor 100%.',
      'help.section.bank': 'Odbieraj darmowe doładowania godzinowe, rosnące nagrody dzienne za serię logowań oraz zasiłek awaryjny, gdy skończą się środki.',
      'help.section.profile': 'Przeglądaj wszystkie swoje waluty, zarządzaj ekwipunkiem, sprawdzaj postęp kolekcji i pobieraj pełny zaszyfrowany zapis w jednym pliku .txt.',
      'help.section.save': 'Jeden zaszyfrowany plik .txt zawiera absolutnie wszystko: waluty, ekwipunek, kolekcję, poziomy i timery. Każda ręczna edycja pliku w notatniku unieważnia podpis i blokuje wczytanie.',
      'help.setting.anim': 'Wyłączone: natychmiastowe wyniki bez efektów. Średnie: płynne losowanie bez ciężkich cząsteczek. Wszystkie: pełne cząsteczki Canvas, efekty 3D Holo/Foil i wstrząsy przy rzadkich trafieniach.'
    },

    en: {
      'app.title': 'MECEPY VAULT',
      'app.subtitle': 'Virtual case opening, collectible cards & economy simulator',
      'app.backHome': 'Home',
      'app.loading': 'Loading vault...',
      'app.ready': 'Ready',
      'app.level': 'Level',
      'app.lvlShort': 'Lvl',
      'app.xp': 'XP',
      'app.netWorth': 'Net Worth',
      'app.offlineSafe': 'Local save',

      'nav.shop': 'Shop',
      'nav.games': 'Games',
      'nav.forge': 'Forge',
      'nav.bank': 'Bank & Rewards',
      'nav.profile': 'Profile',
      'nav.inventory': 'Inventory',
      'nav.collection': 'Collection',
      'nav.settings': 'Settings',
      'nav.more': 'More',

      'welcome.badge': 'Getting started',
      'welcome.title': 'Welcome to MECEPY VAULT',
      'welcome.p1': 'This is an entertainment simulator for opening cases, card packs, scratch cards, and multiplier mini-games. All currencies (M-Coins, Shards, Crystals, Nova Cores, Tokens) and items are 100% virtual with no real-world monetary value.',
      'welcome.p2': 'There are no deposits, withdrawals, or real prizes. Your progress is automatically encrypted and saved locally in your browser — you can export a full backup as a single .txt file anytime in your Profile.',
      'welcome.p3': 'Tip: press and hold any section, currency, or info badge to see how it works. Critical actions require holding the button to confirm.',
      'welcome.accept': 'Understood — enter Vault',
      'welcome.decline': 'Return to Home',

      'currency.MC.name': 'M-Coins',
      'currency.MC.short': 'MC',
      'currency.SH.name': 'Shards',
      'currency.SH.short': 'SH',
      'currency.CR.name': 'Crystals',
      'currency.CR.short': 'CR',
      'currency.NV.name': 'Nova Cores',
      'currency.NV.short': 'NV',
      'currency.ST.name': 'Seasonal Tokens',
      'currency.ST.short': 'ST',

      'rarity.common': 'Common',
      'rarity.uncommon': 'Uncommon',
      'rarity.rare': 'Rare',
      'rarity.epic': 'Epic',
      'rarity.legendary': 'Legendary',
      'rarity.mythic': 'Mythic',

      'finish.standard': 'Standard',
      'finish.foil': 'Foil',
      'finish.holo': 'Holo',
      'finish.gold': 'Gold',

      'action.buy': 'Buy',
      'action.open': 'Open',
      'action.openFast': 'Quick open',
      'action.sell': 'Sell',
      'action.sellAll': 'Sell all',
      'action.sellDupes': 'Sell duplicates',
      'action.salvage': 'Salvage to Shards',
      'action.salvageDupes': 'Salvage duplicates',
      'action.lock': 'Lock',
      'action.unlock': 'Unlock',
      'action.claim': 'Claim',
      'action.confirm': 'Confirm',
      'action.cancel': 'Cancel',
      'action.close': 'Close',
      'action.copy': 'Copy',
      'action.apply': 'Apply',
      'action.reset': 'Reset',
      'action.holdHint': 'Hold to confirm',
      'action.holding': 'Holding...',
      'action.details': 'Details',
      'action.odds': 'Odds',
      'action.play': 'Play',
      'action.cashout': 'Cash out',
      'action.back': 'Back',

      'bank.title': 'Bank & Rewards',
      'bank.hourly': 'Hourly bonus',
      'bank.daily': 'Daily bonus',
      'bank.streak': 'Daily streak',
      'bank.streakDay': 'Day {day}',
      'bank.bailout': 'Emergency grant',
      'bank.ready': 'Ready to claim',
      'bank.nextIn': 'In {time}',
      'bank.claimed': 'Bonus claimed: +{amount} {currency}.',
      'bank.bailoutBlocked': 'Available only when total net worth is below {limit} MC.',
      'bank.clockTamper': 'System clock rollback detected. Timed rewards are temporarily paused.',
      'bank.seasonalActive': 'Active seasonal event: {name}',
      'bank.seasonalBonus': 'Seasonal bonus',

      'forge.title': 'Currency Forge',
      'forge.tabTransmute': 'Transmute (Risk)',
      'forge.tabExchange': 'Exchange (100% safe)',
      'forge.chance': 'Success chance',
      'forge.stabilizer': 'Stabilizer (+{bonus}% for {cost} SH)',
      'forge.input': 'Cost',
      'forge.output': 'Reward on success',
      'forge.failReturn': 'Return on fail: +{amount} SH',
      'forge.btnTransmute': 'Start transmutation',
      'forge.btnExchange': 'Exchange safely',
      'forge.success': 'Success! Received +{amount} {currency}.',
      'forge.fail': 'Transmutation failed. Recovered +{shards} Shards.',
      'forge.exchanged': 'Exchanged for +{amount} {currency}.',

      'profile.title': 'Player Profile',
      'profile.wallets': 'Currency Wallets',
      'profile.stats': 'Statistics',
      'profile.statOpened': 'Packs opened',
      'profile.statGames': 'Games played',
      'profile.statBestDrop': 'Best drop',
      'profile.statEarned': 'Total MC earned',
      'profile.statSpent': 'Total MC spent',
      'profile.statCollection': 'Collection progress',
      'profile.inventoryEmpty': 'Your inventory is empty. Open your first case or card pack.',
      'profile.filterAll': 'All',
      'profile.searchPh': 'Search item...',
      'profile.sortValueDesc': 'Value: high to low',
      'profile.sortValueAsc': 'Value: low to high',
      'profile.sortNewest': 'Newest',
      'profile.sortRarity': 'Rarity',
      'profile.sortFloat': 'Lowest Float',
      'profile.lockedNote': 'Locked items are protected from selling or salvaging.',
      'profile.sold': 'Sold for +{amount} {currency}.',
      'profile.salvaged': 'Salvaged for +{amount} Shards.',
      'profile.noUnlockedDupes': 'No unlocked duplicates available.',
      'profile.serial': 'Serial',
      'profile.float': 'Quality (Float)',
      'profile.value': 'Value',

      'save.title': 'Backup & Save (.txt)',
      'save.exportBtn': 'Download full save (.txt)',
      'save.importBtn': 'Upload save (.txt)',
      'save.copyBtn': 'Copy encrypted code',
      'save.applyBtn': 'Load from text box',
      'save.passPh': 'Optional encryption passphrase (leave blank for automatic)',
      'save.codePh': 'Paste the contents of mecepy-vault-save.txt here...',
      'save.exported': 'Encrypted save file downloaded.',
      'save.copied': 'Encrypted save copied to clipboard.',
      'save.imported': 'Save decrypted and restored successfully.',
      'save.invalid': 'Invalid or tampered save file (integrity check failed).',
      'save.wrongPass': 'Incorrect passphrase or corrupted save.',
      'save.resetBtn': 'Reset entire account',
      'save.resetDone': 'Account has been reset to initial state.',
      'save.multiTabTitle': 'Active session detected in another tab',
      'save.multiTabDesc': 'MECEPY VAULT is open in another browser tab. To protect your save and balances from conflicts, this tab has been paused.',
      'save.multiTabTakeover': 'Resume session here',
      'save.recoveredBackup': 'Progress restored from automatic safety backup.',

      'settings.title': 'Settings',
      'settings.animTitle': 'Animation level',
      'settings.animOff': 'Off',
      'settings.animMedium': 'Medium',
      'settings.animFull': 'Full',
      'settings.soundMaster': 'Master volume',
      'settings.soundUi': 'UI sounds',
      'settings.soundGames': 'Game & drop sounds',
      'settings.language': 'Language',
      'settings.themeSync': 'Sync with site themes',

      'games.cases': 'Cases',
      'games.packs': 'Card Packs',
      'games.scratch': 'Scratch Cards',
      'games.safe': 'Vault Safe',
      'games.mines': 'Mines',
      'games.crash': 'Crash',
      'games.plinko': 'Plinko',
      'games.upgrader': 'Upgrader',
      'games.contracts': 'Contracts',

      'err.insufficientFunds': 'Insufficient funds ({currency}).',
      'err.invalidAmount': 'Enter a valid amount.',
      'err.itemLocked': 'This item is locked.',
      'err.busy': 'Wait for the current action to finish.',

      'help.currency.MC': 'M-Coins (MC) are the primary currency earned from timed bonuses, games, and selling items. Used for standard cases, scratch cards, and bets.',
      'help.currency.SH': 'Shards (SH) are obtained by salvaging unwanted items or from failed transmutations. Used for Forge stabilizers and crafting.',
      'help.currency.CR': 'Crystals (CR) are a rare currency for collectible card packs, gold scratch cards, and Premium cases. Earned via the Forge and daily streaks.',
      'help.currency.NV': 'Nova Cores (NV) are the top-tier legendary currency unlocking exclusive Mythic packs and top rewards.',
      'help.currency.ST': 'Seasonal Tokens (ST) appear during active calendar theme events for limited-edition drops. Unspent tokens stay safely in your wallet.',
      'help.section.shop': 'Buy and open cases, 3D card packs, and scratch cards. Inspect exact drop odds before every purchase.',
      'help.section.games': 'Risk & multiplier mini-games: Mines, Crash, Plinko, Vault Safe, Upgrader, and Trade-Up Contracts.',
      'help.section.forge': 'Upgrade lower currencies into rarer ones. Choose risky Transmutation (with optional Shard boosters) or the 100% safe Exchange.',
      'help.section.bank': 'Claim free hourly rewards, growing daily streak bonuses, and an emergency grant if you ever run dry.',
      'help.section.profile': 'View all wallets, manage your inventory, track your collection album, and export a single encrypted .txt save.',
      'help.section.save': 'One encrypted .txt file stores everything: currencies, inventory, collection, levels, and timers. Any manual edit breaks the cryptographic tag.',
      'help.setting.anim': 'Off: instant results with zero effects. Medium: smooth rolls without heavy particles. Full: Canvas particles, 3D Holo/Foil tilt, and rare drop shakes.'
    },

    es: {
      'app.title': 'MECEPY VAULT',
      'app.subtitle': 'Simulador de cajas, cartas coleccionables y economía virtual',
      'app.backHome': 'Inicio',
      'app.loading': 'Cargando bóveda...',
      'app.ready': 'Listo',
      'app.level': 'Nivel',
      'app.lvlShort': 'Niv.',
      'app.xp': 'XP',
      'app.netWorth': 'Patrimonio',
      'app.offlineSafe': 'Guardado local',

      'nav.shop': 'Tienda',
      'nav.games': 'Juegos',
      'nav.forge': 'Forja',
      'nav.bank': 'Banco y Bonos',
      'nav.profile': 'Perfil',
      'nav.inventory': 'Inventario',
      'nav.collection': 'Colección',
      'nav.settings': 'Ajustes',
      'nav.more': 'Más',

      'welcome.badge': 'Aviso inicial',
      'welcome.title': 'Bienvenido a MECEPY VAULT',
      'welcome.p1': 'Este es un simulador de entretenimiento para abrir cajas, sobres de cartas, rascas y minijuegos de multiplicadores. Todas las monedas (M-Coins, Fragmentos, Cristales, Núcleos Nova, Fichas) y objetos son 100% virtuales y sin valor monetario real.',
      'welcome.p2': 'No existen depósitos, retiros ni premios reales. Tu progreso se cifra y guarda automáticamente en tu navegador — puedes exportar una copia completa en un solo archivo .txt desde tu Perfil.',
      'welcome.p3': 'Consejo: mantén pulsada cualquier sección, moneda o insignia para ver cómo funciona. Las acciones críticas requieren mantener pulsado el botón.',
      'welcome.accept': 'Entendido — entrar al Vault',
      'welcome.decline': 'Volver al inicio',

      'currency.MC.name': 'M-Coins',
      'currency.MC.short': 'MC',
      'currency.SH.name': 'Fragmentos',
      'currency.SH.short': 'SH',
      'currency.CR.name': 'Cristales',
      'currency.CR.short': 'CR',
      'currency.NV.name': 'Núcleos Nova',
      'currency.NV.short': 'NV',
      'currency.ST.name': 'Fichas de Temporada',
      'currency.ST.short': 'ST',

      'rarity.common': 'Común',
      'rarity.uncommon': 'Poco común',
      'rarity.rare': 'Raro',
      'rarity.epic': 'Épico',
      'rarity.legendary': 'Legendario',
      'rarity.mythic': 'Mítico',

      'finish.standard': 'Estándar',
      'finish.foil': 'Foil',
      'finish.holo': 'Holo',
      'finish.gold': 'Oro',

      'action.buy': 'Comprar',
      'action.open': 'Abrir',
      'action.openFast': 'Apertura rápida',
      'action.sell': 'Vender',
      'action.sellAll': 'Vender todo',
      'action.sellDupes': 'Vender duplicados',
      'action.salvage': 'Desmontar en Fragmentos',
      'action.salvageDupes': 'Desmontar duplicados',
      'action.lock': 'Bloquear',
      'action.unlock': 'Desbloquear',
      'action.claim': 'Reclamar',
      'action.confirm': 'Confirmar',
      'action.cancel': 'Cancelar',
      'action.close': 'Cerrar',
      'action.copy': 'Copiar',
      'action.apply': 'Aplicar',
      'action.reset': 'Reiniciar',
      'action.holdHint': 'Mantén pulsado para confirmar',
      'action.holding': 'Manteniendo...',
      'action.details': 'Detalles',
      'action.odds': 'Probabilidades',
      'action.play': 'Jugar',
      'action.cashout': 'Retirar',
      'action.back': 'Volver',

      'bank.title': 'Banco y Bonos',
      'bank.hourly': 'Bono por hora',
      'bank.daily': 'Bono diario',
      'bank.streak': 'Racha diaria',
      'bank.streakDay': 'Día {day}',
      'bank.bailout': 'Ayuda de emergencia',
      'bank.ready': 'Listo para reclamar',
      'bank.nextIn': 'En {time}',
      'bank.claimed': 'Bono reclamado: +{amount} {currency}.',
      'bank.bailoutBlocked': 'Disponible solo con patrimonio total inferior a {limit} MC.',
      'bank.clockTamper': 'Se detectó un retroceso del reloj del sistema. Los bonos temporales están pausados.',
      'bank.seasonalActive': 'Evento de temporada activo: {name}',
      'bank.seasonalBonus': 'Bono de temporada',

      'forge.title': 'Forja de Monedas',
      'forge.tabTransmute': 'Transmutar (Riesgo)',
      'forge.tabExchange': 'Cambio (100% seguro)',
      'forge.chance': 'Probabilidad de éxito',
      'forge.stabilizer': 'Estabilizador (+{bonus}% por {cost} SH)',
      'forge.input': 'Coste',
      'forge.output': 'Recompensa si aciertas',
      'forge.failReturn': 'Retorno si falla: +{amount} SH',
      'forge.btnTransmute': 'Iniciar transmutación',
      'forge.btnExchange': 'Cambiar seguro',
      'forge.success': '¡Éxito! Has recibido +{amount} {currency}.',
      'forge.fail': 'Transmutación fallida. Recuperaste +{shards} Fragmentos.',
      'forge.exchanged': 'Cambiado por +{amount} {currency}.',

      'profile.title': 'Perfil del jugador',
      'profile.wallets': 'Monederos',
      'profile.stats': 'Estadísticas',
      'profile.statOpened': 'Paquetes abiertos',
      'profile.statGames': 'Partidas jugadas',
      'profile.statBestDrop': 'Mejor premio',
      'profile.statEarned': 'Total MC ganados',
      'profile.statSpent': 'Total MC gastados',
      'profile.statCollection': 'Progreso de colección',
      'profile.inventoryEmpty': 'Tu inventario está vacío. Abre tu primera caja o sobre de cartas.',
      'profile.filterAll': 'Todos',
      'profile.searchPh': 'Buscar objeto...',
      'profile.sortValueDesc': 'Valor: mayor a menor',
      'profile.sortValueAsc': 'Valor: menor a mayor',
      'profile.sortNewest': 'Más recientes',
      'profile.sortRarity': 'Rareza',
      'profile.sortFloat': 'Menor Float',
      'profile.lockedNote': 'Los objetos bloqueados están protegidos contra venta.',
      'profile.sold': 'Vendido por +{amount} {currency}.',
      'profile.salvaged': 'Desmontado en +{amount} Fragmentos.',
      'profile.noUnlockedDupes': 'No hay duplicados desbloqueados.',
      'profile.serial': 'N.º serie',
      'profile.float': 'Calidad (Float)',
      'profile.value': 'Valor',

      'save.title': 'Copia de seguridad (.txt)',
      'save.exportBtn': 'Descargar guardado (.txt)',
      'save.importBtn': 'Cargar archivo (.txt)',
      'save.copyBtn': 'Copiar código cifrado',
      'save.applyBtn': 'Cargar desde texto',
      'save.passPh': 'Contraseña opcional de cifrado (vacío = automática)',
      'save.codePh': 'Pega aquí el contenido de mecepy-vault-save.txt...',
      'save.exported': 'Archivo de guardado cifrado descargado.',
      'save.copied': 'Guardado cifrado copiado al portapapeles.',
      'save.imported': 'Guardado descifrado y restaurado correctamente.',
      'save.invalid': 'Archivo inválido o modificado (error de integridad).',
      'save.wrongPass': 'Contraseña incorrecta o archivo dañado.',
      'save.resetBtn': 'Reiniciar toda la cuenta',
      'save.resetDone': 'La cuenta se ha restablecido al estado inicial.',
      'save.multiTabTitle': 'Sesión activa detectada en otra pestaña',
      'save.multiTabDesc': 'MECEPY VAULT está abierto en otra pestaña. Para proteger tu guardado contra conflictos, esta pestaña se ha pausado.',
      'save.multiTabTakeover': 'Continuar sesión aquí',
      'save.recoveredBackup': 'Progreso recuperado desde la copia de seguridad automática.',

      'settings.title': 'Ajustes',
      'settings.animTitle': 'Nivel de animaciones',
      'settings.animOff': 'Desactivadas',
      'settings.animMedium': 'Medias',
      'settings.animFull': 'Todas',
      'settings.soundMaster': 'Volumen general',
      'settings.soundUi': 'Sonidos de interfaz',
      'settings.soundGames': 'Sonidos de juegos y premios',
      'settings.language': 'Idioma',
      'settings.themeSync': 'Sincronizar con temas del sitio',

      'games.cases': 'Cajas',
      'games.packs': 'Sobres de Cartas',
      'games.scratch': 'Rascas',
      'games.safe': 'Caja Fuerte',
      'games.mines': 'Minas',
      'games.crash': 'Crash',
      'games.plinko': 'Plinko',
      'games.upgrader': 'Mejorador',
      'games.contracts': 'Contratos',

      'err.insufficientFunds': 'Saldo insuficiente ({currency}).',
      'err.invalidAmount': 'Introduce una cantidad válida.',
      'err.itemLocked': 'Este objeto está bloqueado.',
      'err.busy': 'Espera a que termine la acción actual.',

      'help.currency.MC': 'M-Coins (MC) es la moneda principal obtenida con bonos, juegos y ventas. Sirve para cajas estándar, rascas y apuestas.',
      'help.currency.SH': 'Los Fragmentos (SH) se obtienen desmontando objetos o tras fallos en la Forja. Sirven para mejorar probabilidades y fabricar.',
      'help.currency.CR': 'Los Cristales (CR) son una moneda rara para sobres de cartas, rascas dorados y cajas Premium. Se consiguen en la Forja y rachas diarias.',
      'help.currency.NV': 'Los Núcleos Nova (NV) son la moneda legendaria de mayor rango para paquetes míticos exclusivos.',
      'help.currency.ST': 'Las Fichas de Temporada (ST) se activan durante eventos del calendario de temas para objetos limitados. No caducan al cambiar el tema.',
      'help.section.shop': 'Compra y abre cajas, sobres de cartas 3D y rascas. Puedes consultar las probabilidades exactas antes de comprar.',
      'help.section.games': 'Minijuegos de riesgo y multiplicadores: Minas, Crash, Plinko, Caja Fuerte, Mejorador y Contratos.',
      'help.section.forge': 'Mejora monedas comunes en otras más raras. Elige Transmutación con riesgo o el Cambio 100% seguro.',
      'help.section.bank': 'Reclama bonos gratuitos cada hora, recompensas crecientes por racha diaria y ayuda de emergencia si te quedas sin saldo.',
      'help.section.profile': 'Consulta todos tus monederos, gestiona tu inventario, revisa tu álbum y descarga tu guardado cifrado en un solo archivo .txt.',
      'help.section.save': 'Un solo archivo .txt cifrado contiene todo tu progreso. Cualquier edición manual rompe la firma criptográfica.',
      'help.setting.anim': 'Desactivadas: resultados instantáneos. Medias: giros fluidos sin partículas pesadas. Todas: partículas Canvas, brillo 3D Holo/Foil y efectos completos.'
    }
  };

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function normalizeLang(lang) {
    const clean = String(lang || '').toLowerCase().slice(0, 2);
    return SUPPORTED.includes(clean) ? clean : 'pl';
  }

  let currentLang = normalizeLang(safeGet(LANG_KEY) || document.documentElement.lang || 'pl');
  const listeners = new Set();

  function interpolate(template, params) {
    if (!params || typeof params !== 'object') return template;
    return String(template).replace(/\{(\w+)\}/g, (match, k) => (
      Object.prototype.hasOwnProperty.call(params, k) ? String(params[k]) : match
    ));
  }

  function t(key, params) {
    const langPack = DICT[currentLang] || DICT.pl;
    let raw = langPack[key];
    if (raw === undefined) raw = DICT.en[key];
    if (raw === undefined) raw = DICT.pl[key];
    if (raw === undefined) return key;
    return interpolate(raw, params);
  }

  function pick(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[currentLang] ?? obj.en ?? obj.pl ?? Object.values(obj)[0] ?? '';
  }

  function registerDict(lang, entries) {
    const code = normalizeLang(lang);
    if (!entries || typeof entries !== 'object') return;
    DICT[code] = Object.assign(DICT[code] || {}, entries);
  }

  function formatNumber(num, decimals = 0) {
    const n = Number(num);
    if (!Number.isFinite(n)) return '0';
    const locale = LOCALES[currentLang] || 'pl-PL';
    try {
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(n);
    } catch (e) {
      return n.toFixed(decimals);
    }
  }

  function formatCompact(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return '0';
    const abs = Math.abs(n);
    if (abs < 10000) return formatNumber(Math.floor(n));
    if (abs < 1000000) return (n / 1000).toFixed(abs < 100000 ? 1 : 0).replace(/\.0$/, '') + 'k';
    if (abs < 1000000000) return (n / 1000000).toFixed(2).replace(/\.?0+$/, '') + 'M';
    return (n / 1000000000).toFixed(2).replace(/\.?0+$/, '') + 'B';
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (v) => String(v).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function applyDOM(root = document) {
    if (!root || !root.querySelectorAll) return;

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    root.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const key = el.getAttribute('data-i18n-ph');
      if (key) el.placeholder = t(key);
    });

    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.title = t(key);
    });

    root.querySelectorAll('[data-pl][data-en]').forEach((el) => {
      if (el.hasAttribute('data-i18n')) return;
      const val = currentLang === 'es'
        ? (el.getAttribute('data-es') || el.getAttribute('data-en'))
        : (currentLang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-pl'));
      if (val !== null) el.textContent = val;
    });

    root.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function setLang(lang) {
    const next = normalizeLang(lang);
    currentLang = next;
    safeSet(LANG_KEY, next);
    document.documentElement.lang = next;
    applyDOM(document);
    listeners.forEach((cb) => {
      try { cb(next); } catch (e) {}
    });
    return next;
  }

  function onChange(cb) {
    if (typeof cb === 'function') listeners.add(cb);
    return () => listeners.delete(cb);
  }

  window.VaultModules.I18n = {
    SUPPORTED,
    getLang: () => currentLang,
    setLang,
    t,
    pick,
    registerDict,
    formatNumber,
    formatCompact,
    formatDuration,
    applyDOM,
    onChange
  };
})();
