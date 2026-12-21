/* ==========================================================================
   MECEPY VAULT v2 — Silnik Wielojęzyczności (PL / EN / ES)
   Eksport globalny: window.VaultI18n
   ========================================================================== */
(function () {
  'use strict';

  const SUPPORTED_LANGS = ['pl', 'en', 'es'];
  const LANG_STORAGE_KEY = 'mecepy_lang';
  const listeners = new Set();

  const DICTS = {
    pl: {
      'app.title': 'MECEPY VAULT',
      'app.backHome': 'Wróć na stronę główną',
      'app.netWorth': 'Wartość konta',
      'app.lvlShort': 'Poz. {lvl}',
      'app.levelFull': 'Poziom {lvl}',

      'nav.shop': 'Sklep',
      'nav.games': 'Gry',
      'nav.forge': 'Kuźnia',
      'nav.bank': 'Bank i Bonusy',
      'nav.profile': 'Profil',
      'nav.inventory': 'Plecak',
      'nav.collection': 'Kolekcja',
      'nav.settings': 'Ustawienia',

      'currency.MC.name': 'Mecepy Coins',
      'currency.MC.short': 'MC',
      'currency.SH.name': 'Odłamki',
      'currency.SH.short': 'SH',
      'currency.CR.name': 'Kredyty',
      'currency.CR.short': 'CR',
      'currency.NV.name': 'Rdzenie Nova',
      'currency.NV.short': 'NV',
      'currency.ST.name': 'Tokeny Sezonowe',
      'currency.ST.short': 'ST',

      'currencyGuide.btn': 'Waluty (?)',
      'currencyGuide.title': 'Jak działają waluty w MECEPY VAULT?',
      'currencyGuide.intro': 'Każda z 5 walut ma inną rolę w ekonomii. Kliknij i przytrzymaj dowolną walutę na górnym pasku, aby szybko sprawdzić jej opis.',
      'currencyGuide.earnLabel': 'Skąd zdobyć',
      'currencyGuide.useLabel': 'Do czego służy',
      'currencyGuide.MC.earn': 'Bonusy 1h/24h, sprzedaż rud i kart, wygrane w minigrach, Zdrapki oraz awaryjny Aim-Clicker przy pustym koncie.',
      'currencyGuide.MC.use': 'Podstawowa waluta obiegowa — skrzynki z rudami, paczki nieruchomości, zdrapki i stawki w większości gier.',
      'currencyGuide.SH.earn': 'Rozkładanie przedmiotów i kart (Rozłóż) oraz częściowy zwrot przy nieudanych próbach w Upgraderze i Transmutacji.',
      'currencyGuide.SH.use': 'Waluta wspierająca (nie da się jej zwykłym farmieniem wymienić w drugą stronę). Kupujesz nią Stabilizatory (+5% szansy w Upgraderze) oraz przepisy w Kuźni.',
      'currencyGuide.CR.earn': 'Kuźnia (Kantor lub Transmutacja z MC/SH), wyższe progi serii dziennej (powyżej 7 dni), Sejf oraz rzadkie dropy.',
      'currencyGuide.CR.use': 'Waluta średniego szczebla — droższe skrzynki z rzadkimi stopami, luksusowe paczki nieruchomości i wyższe stawki w grach.',
      'currencyGuide.NV.earn': 'Kuźnia z Kredytów, kamienie milowe serii (14/21/30 dzień), mikro-cele w Aim-Clickerze oraz sprzedaż najlepszych okazów.',
      'currencyGuide.NV.use': 'Waluta elitarna — skrzynki klasy Mitycznej, korporacyjne paczki holdingów, najlepsze zdrapki i fuzje premium.',
      'currencyGuide.ST.earn': 'Aktywne wydarzenia sezonowe (motywy strony), bonusy w trakcie eventów oraz dedykowane zadania czasowe.',
      'currencyGuide.ST.use': 'Limitowane skrzynki, paczki i zdrapki sezonowe. Pozostają na koncie również po zakończeniu wydarzenia.',

      'rarity.common': 'Pospolity',
      'rarity.uncommon': 'Niezwykły',
      'rarity.rare': 'Rzadki',
      'rarity.epic': 'Epicki',
      'rarity.legendary': 'Legendarny',
      'rarity.mythic': 'Mityczny',
      'rarity.mega': 'MEGA',

      'finish.standard': 'Standard',
      'finish.foil': 'Foil',
      'finish.holo': 'Holo',
      'finish.gold': 'Złoty',

      'kind.item': 'Ruda / Surowiec',
      'kind.card': 'Karta Nieruchomości',

      'stage.raw': 'Surowa ruda',
      'stage.ingot': 'Sztaba',
      'stage.alloy': 'Stop hutniczy',
      'stage.crystal': 'Kryształ',
      'stage.mega_ore': 'Megardzeń',

      'quality.pristine': 'Próba 999 (Krystaliczna)',
      'quality.pure': 'Wysoka czystość',
      'quality.refined': 'Oczyszczona',
      'quality.impure': 'Domieszki przemysłowe',
      'quality.contaminated': 'Zanieczyszczona',

      'cardSector.retail': 'Handel detaliczny',
      'cardSector.craft': 'Rzemiosło i warsztaty',
      'cardSector.housing': 'Mieszkaniówka',
      'cardSector.hospitality': 'Hotelarstwo',
      'cardSector.industry': 'Przemysł ciężki',
      'cardSector.finance': 'Bankowość',
      'cardSector.tech': 'Technologie',
      'cardSector.holding': 'Holdingi',
      'cardSector.mega_estate': 'Megakompleks',

      'itemStat.purity': 'Czystość',
      'itemStat.contamination': 'Zanieczyszczenie',
      'itemStat.grade': 'Klasa jakości',
      'itemStat.stage': 'Stopień obróbki',
      'itemStat.float': 'Float',
      'itemStat.line': 'Linia surowca',

      'cardStat.rent': 'Czynsz / cykl',
      'cardStat.prestige': 'Prestiż',
      'cardStat.sector': 'Sektor',
      'cardStat.condition': 'Stan budynku',
      'cardStat.line': 'Seria inwestycji',

      'action.open': 'Otwórz',
      'action.openFast': 'Szybkie otwarcie',
      'action.back': 'Wróć',
      'action.claim': 'Odbierz',
      'action.odds': 'Szanse',
      'action.sell': 'Sprzedaj',
      'action.salvage': 'Rozłóż',
      'action.lock': 'Zablokuj',
      'action.unlock': 'Odblokuj',
      'action.sellDupes': 'Sprzedaj duplikaty',
      'action.salvageDupes': 'Rozłóż duplikaty',
      'action.sellAll': 'Sprzedaj wszystko',
      'action.close': 'Zamknij',
      'action.fuse': 'Połącz w MEGA',
      'action.resetFilters': 'Wyczyść filtry',
      'action.currencyGuide': 'Instrukcja walut',

      'games.cases': 'Skrzynki z Rudami',
      'games.packs': 'Paczki Nieruchomości',
      'games.scratch': 'Zdrapki',
      'games.upgrader': 'Upgrader',
      'games.contracts': 'Kontrakty Trade-Up',
      'games.fusion': 'Fuzja MEGA',
      'games.mines': 'Mines (Saper)',
      'games.crash': 'Crash (Rakieta)',
      'games.plinko': 'Plinko',
      'games.safe': 'Sejf (3 z 9)',
      'games.tower': 'Wieża Ryzyka',
      'games.dice': 'Kości (2%–95%)',
      'games.rescue': 'Aim-Clicker (Ratunek)',

      'ui.moduleDesc.cases': 'Otwieraj skrzynki z rudami i surowcami o różnym stopniu obróbki oraz czystości Float.',
      'ui.moduleDesc.packs': 'Rozrywaj paczki i odkrywaj w 3D karty nieruchomości, budynków oraz fikcyjnych firm.',
      'ui.moduleDesc.scratch': 'Fizyczne zdrapki z metaliczną folią i natychmiastowymi nagrodami w walutach.',
      'ui.moduleDesc.upgrader': 'Postaw rudę, kartę, Mega-okaz lub walutę, aby zawalczyć o cenniejszy cel na kole szansy.',
      'ui.moduleDesc.contracts': 'Połącz 5 odblokowanych obiektów tej samej rzadkości w 1 gwarantowany poziom wyżej.',
      'ui.moduleDesc.fusion': 'Zbierz cały komplet linii rud lub budynków i połącz je w unikalny Megaprzedmiot lub Megakartę.',
      'ui.moduleDesc.mines': 'Plansza 5×5 z rosnącym mnożnikiem. Wypłać zanim trafisz minę (ochrona po F5).',
      'ui.moduleDesc.crash': 'Rakieta z rosnącym mnożnikiem na żywo i opcją Auto-Wypłaty przed eksplozją.',
      'ui.moduleDesc.plinko': 'Zrzucaj kulki przez piny przy 3 poziomach ryzyka i 8–16 rzędach koszyków.',
      'ui.moduleDesc.safe': 'Otwieraj skrytki w skarbcu 3×3 (3 alarmy). Zgarniaj łupy i wyjdź zanim włączy się alarm.',
      'ui.moduleDesc.tower': 'Wspinaj się po piętrach wieży omijając pułapki. Im wyżej, tym większy mnożnik.',
      'ui.moduleDesc.dice': 'Ustaw własną szansę wygranej (2%–95%) i rzuć kryptograficzną kostką.',
      'ui.moduleDesc.rescue': 'Awaryjna gra na refleks przy pustym koncie — trafiaj ruchome cele czasowe, aby odbić się od zera.',
      'ui.hubActiveSession': 'Aktywna runda',
      'ui.rescueNeeded': 'Puste konto? Użyj gry ratunkowej!',

      'forge.title': 'Kuźnia Walut',
      'forge.tabTransmute': 'Transmutacja (Ryzyko)',
      'forge.tabExchange': 'Kantor (100% pewne)',
      'forge.chance': 'Szansa powodzenia: {pct}%',
      'forge.failReturn': 'Przy niepowodzeniu zwrot: +{sh} SH',
      'forge.btnCraft': 'Wykonaj ({mult}×)',
      'forge.btnHold': 'Przytrzymaj ({mult}×)',
      'forge.success': 'Kuźnia: udano {wins}/{tries} — otrzymano {received}.',
      'forge.fail': 'Kuźnia: nieudana próba — odzyskano +{sh} SH.',
      'forge.exchanged': 'Wymieniono na {received}.',

      'bank.title': 'Bank i Bonusy',
      'bank.hourly': 'Bonus godzinowy',
      'bank.daily': 'Bonus dzienny (Seria bez limitu)',
      'bank.bailout': 'Zasiłek awaryjny',
      'bank.ready': 'Gotowy do odbioru!',
      'bank.claimed': 'Odebrano: {reward}',
      'bank.clockTamper': 'Wykryto cofnięcie zegara systemowego. Bonusy zostały tymczasowo zablokowane do wyrównania czasu.',
      'bank.importQuarantine': 'Konto pochodzi ze świeżego importu — bonusy wymagają realnego upływu czasu od ostatniego odbioru.',
      'bank.bailoutDesc': 'Dostępny tylko przy niemal pustym koncie (< 35 MC łącznie). Alternatywnie zagraj w Aim-Clicker w zakładce Gry.',
      'bank.bailoutUnavailable': 'Masz wystarczające środki — zasiłek nie jest potrzebny.',
      'bank.hourlyDesc': 'Odnawia się co 60 minut. Rośnie wraz z Twoim poziomem konta.',
      'bank.streakDay': 'Dzień {day}',
      'bank.streakCycle': 'Cykl {cycle} • Dzień {day} (Mnożnik {mult}×)',
      'bank.nextMilestone': 'Następny kamień milowy: Dzień {day} ({reward})',
      'bank.seasonActive': 'Aktywny event sezonowy: {name} — zdobywasz dodatkowe Tokeny Sezonowe (ST)!',

      'profile.title': 'Profil gracza',
      'profile.wallets': 'Portfel walut',
      'profile.stats': 'Statystyki',
      'profile.searchPh': 'Szukaj po nazwie, linii lub sektorze...',
      'profile.filterAll': 'Wszystkie',
      'profile.filterKindAll': 'Wszystko',
      'profile.filterKindItem': 'Tylko rudy',
      'profile.filterKindCard': 'Tylko karty',
      'profile.filterMegaOnly': 'Tylko MEGA',
      'profile.filterLineAll': 'Wszystkie linie / kategorie',
      'profile.sortNewest': 'Najnowsze',
      'profile.sortValueDesc': 'Wartość: od najwyższej',
      'profile.sortValueAsc': 'Wartość: od najniższej',
      'profile.sortFloatAsc': 'Czystość: najwyższa (Float ↑)',
      'profile.sortFloatDesc': 'Czystość: najniższa (Float ↓)',
      'profile.sortRarity': 'Rzadkość: najwyższa',
      'profile.emptyInv': 'Brak obiektów pasujących do wybranych filtrów.',
      'profile.sold': 'Sprzedano za {amount} {currency}.',
      'profile.salvaged': 'Rozłożono na +{amount} SH.',
      'profile.statOpened': 'Otwarte skrzynki i paczki',
      'profile.statGames': 'Rozegrane minigry',
      'profile.statUpgrades': 'Udane ulepszenia',
      'profile.statContracts': 'Wykonane kontrakty',
      'profile.statMegas': 'Wytworzone MEGA',
      'profile.statCollection': 'Odkryta kolekcja',
      'profile.statStreak': 'Seria dzienna',
      'profile.statBestDrop': 'Najcenniejszy okaz',
      'profile.shownCount': 'Widoczne: {shown} z {total}',

      'save.title': 'Kopia zapasowa i zapis (.txt)',
      'save.passPh': 'Opcjonalne hasło szyfrowania (zalecane)',
      'save.exportBtn': 'Pobierz pełny zapis (.txt)',
      'save.importBtn': 'Wczytaj plik (.txt)',
      'save.copyBtn': 'Kopiuj zaszyfrowany kod',
      'save.applyBtn': 'Przytrzymaj, aby wczytać z pola',
      'save.resetBtn': 'Przytrzymaj, aby zresetować konto',
      'save.codePh': 'Wklej tutaj zawartość pliku mecepy-vault-save.txt...',
      'save.exported': 'Wygenerowano zaszyfrowany plik zapisu (.txt).',
      'save.copied': 'Skopiowano zaszyfrowany zapis do schowka.',
      'save.imported': 'Wczytano zapis konta! (Cooldowny zostały zachowane).',
      'save.resetDone': 'Konto zostało zresetowane. Strażnik czasu pozostał aktywny.',
      'save.multiTabTitle': 'Wykryto aktywną sesję w innej karcie',
      'save.multiTabDesc': 'Aby uniknąć nadpisania zapisu lub błędów salda, Vault może działać aktywnie tylko w jednej karcie naraz.',
      'save.multiTabTakeover': 'Przejmij sesję tutaj',

      'settings.title': 'Ustawienia',
      'settings.animTitle': 'Poziom animacji',
      'settings.animOff': 'Wyłączone',
      'settings.animMedium': 'Średnie',
      'settings.animFull': 'Wszystkie',
      'settings.themeSync': 'Integracja z motywami strony',
      'settings.soundMaster': 'Głośność główna',
      'settings.soundUi': 'Dźwięki interfejsu',
      'settings.soundGames': 'Dźwięki gier i dropów',
      'settings.language': 'Język',

      'welcome.badge': 'Informacja startowa',
      'welcome.title': 'Witaj w MECEPY VAULT',
      'welcome.p1': 'MECEPY VAULT to darmowy symulator ekonomii, kolekcji rud i nieruchomości oraz minigierek. Wszystkie waluty (MC, SH, CR, NV, ST) są w 100% wirtualne i nie mają żadnej wartości pieniężnej.',
      'welcome.p2': 'Postęp zapisuje się lokalnie w zaszyfrowanej pamięci przeglądarki. W zakładce Profil → .TXT możesz w dowolnym momencie wygenerować kopię zapasową.',
      'welcome.p3': 'System posiada wielowarstwową ochronę przed cofaniem czasu i duplikowaniem zapisów — graj uczciwie i rozwijaj swoją kolekcję aż do fuzji MEGA!',
      'welcome.decline': 'Wróć na stronę główną',
      'welcome.accept': 'Rozumiem — wejdź do Vault',

      'help.section.shop': 'Sklep dzieli się na Skrzynki z rudami/surowcami (stopnie obróbki i czystość Float), Paczki Kart (nieruchomości, budynki i firmy) oraz Zdrapki.',
      'help.section.games': 'Minigry ryzyka (Mines, Crash, Plinko, Sejf, Wieża, Kości), Crafting (Upgrader, Kontrakty, Fuzja MEGA) oraz gra ratunkowa Aim-Clicker przy pustym koncie.',
      'help.section.forge': 'Kuźnia pozwala zamieniać waluty w Kantorze (100% pewności) albo ryzykować w Transmutacji z lepszym kursem i częściowym zwrotem Odłamków (SH).',
      'help.section.bank': 'Odbieraj bonus godzinowy i serię dzienną bez limitu 7 dni (kamienie milowe 14, 21, 30 dzień i rosnące cykle).',
      'help.section.profile': 'Przeglądaj statystyki, zarządzaj plecakiem z zaawansowanymi filtrami (po liniach rud, sektorach, czystości Float), oglądaj Kolekcję i eksportuj zaszyfrowany zapis .TXT.',
      'help.section.save': 'Jeden zaszyfrowany plik AES-256-GCM z podpisem i unikalnym identyfikatorem ExportID. Ponowny import tego samego pliku nie resetuje cooldownów bonusów.',
      'help.setting.anim': 'Wyłączone: natychmiastowe wyniki bez efektów. Średnie: kluczowe ruchy bez ciężkich cząsteczek. Wszystkie: pełne efekty 3D, refleksy i cząsteczki.',
      'help.currency.MC': 'Mecepy Coins (MC) — główna waluta do skrzynek, paczek, zdrapek i gier.',
      'help.currency.SH': 'Odłamki (SH) — zdobywane z rozkładania przedmiotów/kart i nieudanych prób. Służą do Stabilizatorów (+5% w Upgraderze) i przepisów Kuźni.',
      'help.currency.CR': 'Kredyty (CR) — waluta średniego szczebla na lepsze skrzynki, luksusowe nieruchomości i wyższe stawki.',
      'help.currency.NV': 'Rdzenie Nova (NV) — waluta elitarna na najrzadsze kolekcje i wysokie progi.',
      'help.currency.ST': 'Tokeny Sezonowe (ST) — zdobywane podczas aktywnych motywów sezonowych na limitowane oferty.',

      'err.INSUFFICIENT_FUNDS': 'Brak wystarczających środków ({currency}).',
      'err.LEVEL_REQUIRED': 'Wymagany poziom konta: {lvl}.',
      'err.ITEM_LOCKED': 'Ten obiekt jest zablokowany kłódką.',
      'err.ITEM_NOT_FOUND': 'Nie znaleziono obiektu w plecaku.',
      'err.INVENTORY_FULL': 'Plecak jest pełny.',
      'err.ACTIVE_SESSION': 'Masz już otwartą aktywną rundę w innej grze — dokończ ją najpierw.',
      'err.TAB_LOCKED': 'Sesja jest aktywna w innej karcie przeglądarki.',
      'err.BUSY': 'Poczekaj na zakończenie obecnej akcji.',
      'err.COOLDOWN': 'Poczekaj jeszcze {time}.',
      'err.CLOCK_TAMPER': 'Wykryto cofnięcie zegara systemowego — akcja zablokowana.',
      'err.IMPORT_QUARANTINE': 'Nie można odebrać bonusu bezpośrednio po imporcie — odczekaj wymagany czas.',
      'err.REPLAY_EXPORT': 'Ten plik zapisu (.txt) został już wcześniej zaimportowany (ochrona przed duplikacją).',
      'err.OLDER_REVISION': 'Ten plik zawiera starszą wersję konta niż bieżący stan w przeglądarce.',
      'err.INVALID_FORMAT': 'Nieprawidłowy format pliku zapisu.',
      'err.CHECKSUM_MISMATCH': 'Plik zapisu został zmodyfikowany lub uszkodzony (błąd podpisu).',
      'err.WRONG_PASSWORD': 'Nieprawidłowe hasło szyfrowania.',
      'err.PASSWORD_REQUIRED': 'Ten plik wymaga podania hasła szyfrowania.',
      'err.CORRUPTED_DATA': 'Dane zapisu są uszkodzone i nie mogą zostać odczytane.',
      'err.LEGACY_SAVE_UNSUPPORTED': 'Wykryto przestarzały zapis V1 — wymagany jest aktualny format V2.',
      'err.INVALID_TARGET': 'Wybrany cel jest poza dozwolonym zakresem szansy (1%–80%).',
      'err.CONTRACT_INVALID': 'Kontrakt wymaga 5 odblokowanych obiektów tej samej rzadkości (bez MEGA).',
      'err.FUSION_INCOMPLETE': 'Nie posiadasz wszystkich wymaganych elementów tej kategorii do fuzji MEGA.',
      'err.RESCUE_NOT_ELIGIBLE': 'Gra ratunkowa jest dostępna tylko przy niskim saldzie (poniżej {max} MC).',
      'err.RESCUE_LIMIT': 'Osiągnięto limit gry ratunkowej — odczekaj chwilę lub wykorzystaj zebrane środki.',
      'err.UNKNOWN': 'Wystąpił nieoczekiwany błąd.'
    },

    en: {
      'app.title': 'MECEPY VAULT',
      'app.backHome': 'Back to homepage',
      'app.netWorth': 'Account value',
      'app.lvlShort': 'Lvl {lvl}',
      'app.levelFull': 'Level {lvl}',

      'nav.shop': 'Shop',
      'nav.games': 'Games',
      'nav.forge': 'Forge',
      'nav.bank': 'Bank & Rewards',
      'nav.profile': 'Profile',
      'nav.inventory': 'Backpack',
      'nav.collection': 'Collection',
      'nav.settings': 'Settings',

      'currency.MC.name': 'Mecepy Coins',
      'currency.MC.short': 'MC',
      'currency.SH.name': 'Shards',
      'currency.SH.short': 'SH',
      'currency.CR.name': 'Credits',
      'currency.CR.short': 'CR',
      'currency.NV.name': 'Nova Cores',
      'currency.NV.short': 'NV',
      'currency.ST.name': 'Seasonal Tokens',
      'currency.ST.short': 'ST',

      'currencyGuide.btn': 'Currencies (?)',
      'currencyGuide.title': 'How currencies work in MECEPY VAULT',
      'currencyGuide.intro': 'Each of the 5 currencies has a specific role. Press and hold any currency pill in the top bar for a quick tooltip.',
      'currencyGuide.earnLabel': 'How to earn',
      'currencyGuide.useLabel': 'Used for',
      'currencyGuide.MC.earn': '1h/24h bonuses, selling ores and cards, minigame wins, Scratch Cards, and the Aim-Clicker rescue game when broke.',
      'currencyGuide.MC.use': 'Main currency — ore cases, real-estate card packs, scratch cards, and standard game stakes.',
      'currencyGuide.SH.earn': 'Salvaging ores/cards and partial recovery on failed Upgrader or Transmutation attempts.',
      'currencyGuide.SH.use': 'Support currency used for Upgrader Stabilizers (+5% win chance) and Forge recipes.',
      'currencyGuide.CR.earn': 'Forge (Exchange or Transmutation), higher daily streak milestones (>7 days), Safe Vault, and rare drops.',
      'currencyGuide.CR.use': 'Mid-tier currency for refined alloy cases, luxury property packs, and higher-stakes games.',
      'currencyGuide.NV.earn': 'Forging from Credits, major streak milestones (Day 14/21/30), micro-targets in Aim-Clicker, and elite sales.',
      'currencyGuide.NV.use': 'Elite currency for Mythic ore cases, corporate holding packs, top scratch cards, and premium crafting.',
      'currencyGuide.ST.earn': 'Active seasonal site events, event bonuses, and limited seasonal drops.',
      'currencyGuide.ST.use': 'Limited seasonal cases, packs, and scratch cards. Kept permanently in your wallet.',

      'rarity.common': 'Common',
      'rarity.uncommon': 'Uncommon',
      'rarity.rare': 'Rare',
      'rarity.epic': 'Epic',
      'rarity.legendary': 'Legendary',
      'rarity.mythic': 'Mythic',
      'rarity.mega': 'MEGA',

      'finish.standard': 'Standard',
      'finish.foil': 'Foil',
      'finish.holo': 'Holo',
      'finish.gold': 'Gold',

      'kind.item': 'Ore / Material',
      'kind.card': 'Property Card',

      'stage.raw': 'Raw Ore',
      'stage.ingot': 'Ingot',
      'stage.alloy': 'Smelted Alloy',
      'stage.crystal': 'Crystal',
      'stage.mega_ore': 'Mega Core',

      'quality.pristine': '999 Fine (Pristine)',
      'quality.pure': 'High Purity',
      'quality.refined': 'Refined',
      'quality.impure': 'Industrial Grade',
      'quality.contaminated': 'Contaminated',

      'cardSector.retail': 'Retail',
      'cardSector.craft': 'Workshops',
      'cardSector.housing': 'Residential',
      'cardSector.hospitality': 'Hospitality',
      'cardSector.industry': 'Heavy Industry',
      'cardSector.finance': 'Banking',
      'cardSector.tech': 'Technology',
      'cardSector.holding': 'Holdings',
      'cardSector.mega_estate': 'Mega Complex',

      'itemStat.purity': 'Purity',
      'itemStat.contamination': 'Impurities',
      'itemStat.grade': 'Quality grade',
      'itemStat.stage': 'Processing stage',
      'itemStat.float': 'Float',
      'itemStat.line': 'Material line',

      'cardStat.rent': 'Rent / cycle',
      'cardStat.prestige': 'Prestige',
      'cardStat.sector': 'Sector',
      'cardStat.condition': 'Condition',
      'cardStat.line': 'Asset series',

      'action.open': 'Open',
      'action.openFast': 'Fast open',
      'action.back': 'Back',
      'action.claim': 'Claim',
      'action.odds': 'Odds',
      'action.sell': 'Sell',
      'action.salvage': 'Salvage',
      'action.lock': 'Lock',
      'action.unlock': 'Unlock',
      'action.sellDupes': 'Sell duplicates',
      'action.salvageDupes': 'Salvage duplicates',
      'action.sellAll': 'Sell all',
      'action.close': 'Close',
      'action.fuse': 'Fuse into MEGA',
      'action.resetFilters': 'Reset filters',
      'action.currencyGuide': 'Currency guide',

      'games.cases': 'Ore Cases',
      'games.packs': 'Property Packs',
      'games.scratch': 'Scratch Cards',
      'games.upgrader': 'Upgrader',
      'games.contracts': 'Trade-Up Contracts',
      'games.fusion': 'MEGA Fusion',
      'games.mines': 'Mines',
      'games.crash': 'Crash',
      'games.plinko': 'Plinko',
      'games.safe': 'Vault Safe (3 of 9)',
      'games.tower': 'Risk Tower',
      'games.dice': 'Dice (2%–95%)',
      'games.rescue': 'Aim-Clicker (Rescue)',

      'ui.moduleDesc.cases': 'Open ore & mineral cases with processing stages and CS-style purity Float.',
      'ui.moduleDesc.packs': 'Tear open 3D packs of real estate, buildings, and fictional corporations.',
      'ui.moduleDesc.scratch': 'Physical metallic-foil scratch cards with instant currency payouts.',
      'ui.moduleDesc.upgrader': 'Stake any ore, card, Mega asset, or currency on the probability wheel.',
      'ui.moduleDesc.contracts': 'Combine 5 unlocked items of the same rarity into 1 guaranteed higher tier.',
      'ui.moduleDesc.fusion': 'Collect an entire ore or building line and fuse it into a unique MEGA item or card.',
      'ui.moduleDesc.mines': '5×5 grid with growing multipliers and full F5 session protection.',
      'ui.moduleDesc.crash': 'Live rocket multiplier graph with manual or Auto Cashout before explosion.',
      'ui.moduleDesc.plinko': 'Drop balls across 8–16 pin rows with 3 selectable risk levels.',
      'ui.moduleDesc.safe': 'Crack a 3×3 vault (3 alarms). Cash out loot anytime before triggering an alarm.',
      'ui.moduleDesc.tower': 'Climb floor by floor avoiding traps. Higher floors multiply your payout.',
      'ui.moduleDesc.dice': 'Set your exact win probability (2%–95%) and roll cryptographic dice.',
      'ui.moduleDesc.rescue': 'Emergency reflex game for empty accounts — hit timed targets to rebuild from zero.',
      'ui.hubActiveSession': 'Active round',
      'ui.rescueNeeded': 'Empty account? Play Rescue Aim-Clicker!',

      'forge.title': 'Currency Forge',
      'forge.tabTransmute': 'Transmutation (Risk)',
      'forge.tabExchange': 'Exchange (100% Safe)',
      'forge.chance': 'Success chance: {pct}%',
      'forge.failReturn': 'On failure recover: +{sh} SH',
      'forge.btnCraft': 'Craft ({mult}×)',
      'forge.btnHold': 'Hold ({mult}×)',
      'forge.success': 'Forge: {wins}/{tries} succeeded — received {received}.',
      'forge.fail': 'Forge: attempt failed — recovered +{sh} SH.',
      'forge.exchanged': 'Exchanged for {received}.',

      'bank.title': 'Bank & Rewards',
      'bank.hourly': 'Hourly Bonus',
      'bank.daily': 'Daily Bonus (Endless Streak)',
      'bank.bailout': 'Emergency Bailout',
      'bank.ready': 'Ready to claim!',
      'bank.claimed': 'Claimed: {reward}',
      'bank.clockTamper': 'System clock rollback detected. Rewards are locked until time catches up.',
      'bank.importQuarantine': 'Account was recently imported — cooldowns require real elapsed time.',
      'bank.bailoutDesc': 'Available only when nearly broke (< 35 MC total). You can also use Aim-Clicker in Games.',
      'bank.bailoutUnavailable': 'You have enough funds — bailout is not needed.',
      'bank.hourlyDesc': 'Refreshes every 60 minutes. Scales with your account level.',
      'bank.streakDay': 'Day {day}',
      'bank.streakCycle': 'Cycle {cycle} • Day {day} ({mult}× Mult)',
      'bank.nextMilestone': 'Next milestone: Day {day} ({reward})',
      'bank.seasonActive': 'Seasonal event active: {name} — earn bonus Seasonal Tokens (ST)!',

      'profile.title': 'Player Profile',
      'profile.wallets': 'Currency Wallets',
      'profile.stats': 'Statistics',
      'profile.searchPh': 'Search by name, line, or sector...',
      'profile.filterAll': 'All',
      'profile.filterKindAll': 'Everything',
      'profile.filterKindItem': 'Ores only',
      'profile.filterKindCard': 'Cards only',
      'profile.filterMegaOnly': 'MEGA only',
      'profile.filterLineAll': 'All lines / categories',
      'profile.sortNewest': 'Newest',
      'profile.sortValueDesc': 'Value: high to low',
      'profile.sortValueAsc': 'Value: low to high',
      'profile.sortFloatAsc': 'Purity: highest (Float ↑)',
      'profile.sortFloatDesc': 'Purity: lowest (Float ↓)',
      'profile.sortRarity': 'Rarity: highest',
      'profile.emptyInv': 'No items match the selected filters.',
      'profile.sold': 'Sold for {amount} {currency}.',
      'profile.salvaged': 'Salvaged for +{amount} SH.',
      'profile.statOpened': 'Cases & packs opened',
      'profile.statGames': 'Minigames played',
      'profile.statUpgrades': 'Upgrades won',
      'profile.statContracts': 'Contracts completed',
      'profile.statMegas': 'MEGA forged',
      'profile.statCollection': 'Collection discovered',
      'profile.statStreak': 'Daily streak',
      'profile.statBestDrop': 'Best asset',
      'profile.shownCount': 'Showing: {shown} of {total}',

      'save.title': 'Backup & Save (.txt)',
      'save.passPh': 'Optional encryption password (recommended)',
      'save.exportBtn': 'Download full save (.txt)',
      'save.importBtn': 'Load save file (.txt)',
      'save.copyBtn': 'Copy encrypted code',
      'save.applyBtn': 'Hold to load from text box',
      'save.resetBtn': 'Hold to reset entire account',
      'save.codePh': 'Paste the contents of mecepy-vault-save.txt here...',
      'save.exported': 'Encrypted save file (.txt) generated.',
      'save.copied': 'Encrypted save copied to clipboard.',
      'save.imported': 'Account loaded! (Reward cooldowns preserved).',
      'save.resetDone': 'Account reset. Time guard remains active.',
      'save.multiTabTitle': 'Active session detected in another tab',
      'save.multiTabDesc': 'To prevent save conflicts, Vault can only stay active in one tab at a time.',
      'save.multiTabTakeover': 'Take over session here',

      'settings.title': 'Settings',
      'settings.animTitle': 'Animation level',
      'settings.animOff': 'Off',
      'settings.animMedium': 'Medium',
      'settings.animFull': 'Full',
      'settings.themeSync': 'Sync with site themes',
      'settings.soundMaster': 'Master volume',
      'settings.soundUi': 'UI sounds',
      'settings.soundGames': 'Game & drop sounds',
      'settings.language': 'Language',

      'welcome.badge': 'Starter Notice',
      'welcome.title': 'Welcome to MECEPY VAULT',
      'welcome.p1': 'MECEPY VAULT is a free virtual economy, ore & real-estate collector, and minigame simulator. All currencies (MC, SH, CR, NV, ST) have zero real-world monetary value.',
      'welcome.p2': 'Progress is stored locally in encrypted browser storage. You can export a backup .txt file anytime under Profile → .TXT.',
      'welcome.p3': 'Multi-layer anti-tamper protection guards timers and saves — play fair and build your collection all the way to MEGA fusions!',
      'welcome.decline': 'Back to homepage',
      'welcome.accept': 'Understood — enter Vault',

      'help.section.shop': 'Shop features Ore Cases (processing stages & purity Float), Property Card Packs (buildings & companies), and Scratch Cards.',
      'help.section.games': 'Risk minigames (Mines, Crash, Plinko, Safe, Tower, Dice), Crafting (Upgrader, Contracts, MEGA Fusion), and Aim-Clicker rescue.',
      'help.section.forge': 'Use the Forge to convert currencies safely (100% Exchange) or gamble for better ratios in Transmutation.',
      'help.section.bank': 'Claim hourly rewards and an endless daily streak with Day 14, 21, and 30 milestones plus scaling cycles.',
      'help.section.profile': 'Track stats, sort and filter your backpack by ore line, sector, value, or purity, browse Collection, and manage .TXT backups.',
      'help.section.save': 'Encrypted AES-256-GCM backup with unique ExportID signature. Re-importing cannot reset reward timers.',
      'help.setting.anim': 'Off: instant results. Medium: core motion without heavy particles. Full: 3D tilt, reflections, and particles.',
      'help.currency.MC': 'Mecepy Coins (MC) — main currency for cases, packs, scratch cards, and games.',
      'help.currency.SH': 'Shards (SH) — earned from salvaging and failed upgrades. Used for +5% Stabilizers and Forge recipes.',
      'help.currency.CR': 'Credits (CR) — mid-tier currency for rare alloy cases, luxury properties, and higher bets.',
      'help.currency.NV': 'Nova Cores (NV) — elite currency for Mythic collections and high-tier crafting.',
      'help.currency.ST': 'Seasonal Tokens (ST) — earned during seasonal site themes for limited containers.',

      'err.INSUFFICIENT_FUNDS': 'Insufficient funds ({currency}).',
      'err.LEVEL_REQUIRED': 'Account level {lvl} required.',
      'err.ITEM_LOCKED': 'This asset is locked.',
      'err.ITEM_NOT_FOUND': 'Asset not found in backpack.',
      'err.INVENTORY_FULL': 'Backpack is full.',
      'err.ACTIVE_SESSION': 'You already have an active round in another game — finish it first.',
      'err.TAB_LOCKED': 'Session is active in another browser tab.',
      'err.BUSY': 'Please wait for the current action to finish.',
      'err.COOLDOWN': 'Please wait {time}.',
      'err.CLOCK_TAMPER': 'System clock rollback detected — action blocked.',
      'err.IMPORT_QUARANTINE': 'Rewards cannot be claimed right after import — wait for real cooldown time.',
      'err.REPLAY_EXPORT': 'This save file (.txt) has already been imported before (anti-duplication).',
      'err.OLDER_REVISION': 'This save file is older than the current account state.',
      'err.INVALID_FORMAT': 'Invalid save file format.',
      'err.CHECKSUM_MISMATCH': 'Save file was modified or corrupted (signature mismatch).',
      'err.WRONG_PASSWORD': 'Incorrect encryption password.',
      'err.PASSWORD_REQUIRED': 'This save file requires a password.',
      'err.CORRUPTED_DATA': 'Save data is corrupted and cannot be loaded.',
      'err.LEGACY_SAVE_UNSUPPORTED': 'Legacy V1 save detected — V2 format is required.',
      'err.INVALID_TARGET': 'Target is outside valid odds range (1%–80%).',
      'err.CONTRACT_INVALID': 'Contracts require 5 unlocked non-MEGA items of the same rarity.',
      'err.FUSION_INCOMPLETE': 'You do not own all required items in this category for MEGA fusion.',
      'err.RESCUE_NOT_ELIGIBLE': 'Rescue Aim-Clicker is only available with low balance (under {max} MC).',
      'err.RESCUE_LIMIT': 'Rescue session limit reached — wait a moment or spend your earned coins.',
      'err.UNKNOWN': 'An unexpected error occurred.'
    },

    es: {
      'app.title': 'MECEPY VAULT',
      'app.backHome': 'Volver al inicio',
      'app.netWorth': 'Valor de cuenta',
      'app.lvlShort': 'Niv. {lvl}',
      'app.levelFull': 'Nivel {lvl}',

      'nav.shop': 'Tienda',
      'nav.games': 'Juegos',
      'nav.forge': 'Forja',
      'nav.bank': 'Banco y Bonos',
      'nav.profile': 'Perfil',
      'nav.inventory': 'Mochila',
      'nav.collection': 'Colección',
      'nav.settings': 'Ajustes',

      'currency.MC.name': 'Mecepy Coins',
      'currency.MC.short': 'MC',
      'currency.SH.name': 'Fragmentos',
      'currency.SH.short': 'SH',
      'currency.CR.name': 'Créditos',
      'currency.CR.short': 'CR',
      'currency.NV.name': 'Núcleos Nova',
      'currency.NV.short': 'NV',
      'currency.ST.name': 'Fichas de Temporada',
      'currency.ST.short': 'ST',

      'currencyGuide.btn': 'Monedas (?)',
      'currencyGuide.title': '¿Cómo funcionan las monedas en MECEPY VAULT?',
      'currencyGuide.intro': 'Cada una de las 5 monedas cumple una función distinta. Mantén pulsada cualquier moneda arriba para ver su resumen.',
      'currencyGuide.earnLabel': 'Cómo conseguir',
      'currencyGuide.useLabel': 'Para qué sirve',
      'currencyGuide.MC.earn': 'Bonos 1h/24h, venta de minerales y cartas, premios de minijuegos, Rascas y Aim-Clicker de rescate.',
      'currencyGuide.MC.use': 'Moneda principal para cajas de minerales, sobres de propiedades, rascas y apuestas base.',
      'currencyGuide.SH.earn': 'Desmontar minerales/cartas y devolución parcial en mejoras o transmutaciones fallidas.',
      'currencyGuide.SH.use': 'Moneda de apoyo para Estabilizadores (+5% en Mejorador) y recetas de Forja.',
      'currencyGuide.CR.earn': 'Forja (Cambio o Transmutación), rachas diarias largas (>7 días), Caja Fuerte y botines raros.',
      'currencyGuide.CR.use': 'Moneda intermedia para cajas de aleaciones, propiedades de lujo y apuestas más altas.',
      'currencyGuide.NV.earn': 'Forjar desde Créditos, hitos de racha (Día 14/21/30), micro-objetivos de Aim-Clicker y ventas top.',
      'currencyGuide.NV.use': 'Moneda élite para cajas Míticas, sobres de holdings corporativos y artesanía avanzada.',
      'currencyGuide.ST.earn': 'Eventos de temporada activos en la web y recompensas temporales.',
      'currencyGuide.ST.use': 'Cajas, sobres y rascas limitados de temporada. Permanecen en tu cuenta.',

      'rarity.common': 'Común',
      'rarity.uncommon': 'Poco común',
      'rarity.rare': 'Raro',
      'rarity.epic': 'Épico',
      'rarity.legendary': 'Legendario',
      'rarity.mythic': 'Mítico',
      'rarity.mega': 'MEGA',

      'finish.standard': 'Estándar',
      'finish.foil': 'Foil',
      'finish.holo': 'Holo',
      'finish.gold': 'Oro',

      'kind.item': 'Mineral / Material',
      'kind.card': 'Carta de Propiedad',

      'stage.raw': 'Mineral bruto',
      'stage.ingot': 'Lingote',
      'stage.alloy': 'Aleación',
      'stage.crystal': 'Cristal',
      'stage.mega_ore': 'Meganúcleo',

      'quality.pristine': 'Ley 999 (Puro)',
      'quality.pure': 'Alta pureza',
      'quality.refined': 'Refinado',
      'quality.impure': 'Grado industrial',
      'quality.contaminated': 'Contaminado',

      'cardSector.retail': 'Comercio',
      'cardSector.craft': 'Talleres',
      'cardSector.housing': 'Residencial',
      'cardSector.hospitality': 'Hotelería',
      'cardSector.industry': 'Industria pesada',
      'cardSector.finance': 'Banca',
      'cardSector.tech': 'Tecnología',
      'cardSector.holding': 'Holdings',
      'cardSector.mega_estate': 'Megacomplejo',

      'itemStat.purity': 'Pureza',
      'itemStat.contamination': 'Impurezas',
      'itemStat.grade': 'Calidad',
      'itemStat.stage': 'Proceso',
      'itemStat.float': 'Float',
      'itemStat.line': 'Línea mineral',

      'cardStat.rent': 'Alquiler / ciclo',
      'cardStat.prestige': 'Prestigio',
      'cardStat.sector': 'Sector',
      'cardStat.condition': 'Estado',
      'cardStat.line': 'Serie',

      'action.open': 'Abrir',
      'action.openFast': 'Apertura rápida',
      'action.back': 'Volver',
      'action.claim': 'Reclamar',
      'action.odds': 'Probabilidad',
      'action.sell': 'Vender',
      'action.salvage': 'Desmontar',
      'action.lock': 'Bloquear',
      'action.unlock': 'Desbloquear',
      'action.sellDupes': 'Vender duplicados',
      'action.salvageDupes': 'Desmontar duplicados',
      'action.sellAll': 'Vender todo',
      'action.close': 'Cerrar',
      'action.fuse': 'Fusionar a MEGA',
      'action.resetFilters': 'Limpiar filtros',
      'action.currencyGuide': 'Guía de monedas',

      'games.cases': 'Cajas de Minerales',
      'games.packs': 'Sobres de Propiedades',
      'games.scratch': 'Rascas',
      'games.upgrader': 'Mejorador',
      'games.contracts': 'Contratos Trade-Up',
      'games.fusion': 'Fusión MEGA',
      'games.mines': 'Minas',
      'games.crash': 'Crash',
      'games.plinko': 'Plinko',
      'games.safe': 'Caja Fuerte (3 de 9)',
      'games.tower': 'Torre de Riesgo',
      'games.dice': 'Dados (2%–95%)',
      'games.rescue': 'Aim-Clicker (Rescate)',

      'ui.moduleDesc.cases': 'Abre cajas de minerales y metales con etapas de proceso y pureza Float.',
      'ui.moduleDesc.packs': 'Abre sobres 3D de inmuebles, edificios y empresas ficticias.',
      'ui.moduleDesc.scratch': 'Boletos físicos de lámina metálica con premios instantáneos.',
      'ui.moduleDesc.upgrader': 'Apuesta minerales, cartas, MEGA o monedas en la rueda de probabilidad.',
      'ui.moduleDesc.contracts': 'Combina 5 objetos desbloqueados de la misma rareza en 1 nivel superior.',
      'ui.moduleDesc.fusion': 'Completa una categoría entera y fusiónala en un objeto o carta MEGA único.',
      'ui.moduleDesc.mines': 'Tablero 5×5 con multiplicador creciente y protección tras F5.',
      'ui.moduleDesc.crash': 'Gráfico en vivo con retiro manual o automático antes de explotar.',
      'ui.moduleDesc.plinko': 'Suelta bolas en 8–16 filas con 3 niveles de riesgo.',
      'ui.moduleDesc.safe': 'Abre cajas de una bóveda 3×3 (3 alarmas) y retira antes de fallar.',
      'ui.moduleDesc.tower': 'Sube pisos evitando trampas para multiplicar tu premio.',
      'ui.moduleDesc.dice': 'Elige tu probabilidad (2%–95%) y lanza el dado criptográfico.',
      'ui.moduleDesc.rescue': 'Juego de reflejos para cuentas vacías — acierta objetivos temporales.',
      'ui.hubActiveSession': 'Ronda activa',
      'ui.rescueNeeded': '¿Sin monedas? Usa Aim-Clicker de rescate',

      'forge.title': 'Forja de Monedas',
      'forge.tabTransmute': 'Transmutación (Riesgo)',
      'forge.tabExchange': 'Cambio (100% seguro)',
      'forge.chance': 'Probabilidad: {pct}%',
      'forge.failReturn': 'Si falla devuelve: +{sh} SH',
      'forge.btnCraft': 'Forjar ({mult}×)',
      'forge.btnHold': 'Mantén ({mult}×)',
      'forge.success': 'Forja: {wins}/{tries} éxito — recibido {received}.',
      'forge.fail': 'Forja: intento fallido — recuperados +{sh} SH.',
      'forge.exchanged': 'Cambiado por {received}.',

      'bank.title': 'Banco y Bonos',
      'bank.hourly': 'Bono por hora',
      'bank.daily': 'Bono diario (Racha infinita)',
      'bank.bailout': 'Ayuda de emergencia',
      'bank.ready': '¡Listo para reclamar!',
      'bank.claimed': 'Reclamado: {reward}',
      'bank.clockTamper': 'Se detectó retroceso del reloj. Bonos bloqueados hasta sincronizar el tiempo.',
      'bank.importQuarantine': 'Cuenta recién importada — espera el tiempo real de enfriamiento.',
      'bank.bailoutDesc': 'Solo disponible con saldo muy bajo (< 35 MC). También puedes usar Aim-Clicker.',
      'bank.bailoutUnavailable': 'Tienes fondos suficientes.',
      'bank.hourlyDesc': 'Disponible cada 60 minutos. Escala con tu nivel.',
      'bank.streakDay': 'Día {day}',
      'bank.streakCycle': 'Ciclo {cycle} • Día {day} (Mult {mult}×)',
      'bank.nextMilestone': 'Próximo hito: Día {day} ({reward})',
      'bank.seasonActive': 'Evento activo: {name} — ¡gana Fichas de Temporada (ST)!',

      'profile.title': 'Perfil del jugador',
      'profile.wallets': 'Cartera de monedas',
      'profile.stats': 'Estadísticas',
      'profile.searchPh': 'Buscar por nombre, línea o sector...',
      'profile.filterAll': 'Todos',
      'profile.filterKindAll': 'Todo',
      'profile.filterKindItem': 'Solo minerales',
      'profile.filterKindCard': 'Solo cartas',
      'profile.filterMegaOnly': 'Solo MEGA',
      'profile.filterLineAll': 'Todas las líneas / categorías',
      'profile.sortNewest': 'Más recientes',
      'profile.sortValueDesc': 'Valor: mayor a menor',
      'profile.sortValueAsc': 'Valor: menor a mayor',
      'profile.sortFloatAsc': 'Pureza: mayor (Float ↑)',
      'profile.sortFloatDesc': 'Pureza: menor (Float ↓)',
      'profile.sortRarity': 'Rareza: mayor',
      'profile.emptyInv': 'No hay elementos que coincidan con los filtros.',
      'profile.sold': 'Vendido por {amount} {currency}.',
      'profile.salvaged': 'Desmontado en +{amount} SH.',
      'profile.statOpened': 'Cajas y sobres abiertos',
      'profile.statGames': 'Minijuegos jugados',
      'profile.statUpgrades': 'Mejoras ganadas',
      'profile.statContracts': 'Contratos completados',
      'profile.statMegas': 'MEGA creados',
      'profile.statCollection': 'Colección descubierta',
      'profile.statStreak': 'Racha diaria',
      'profile.statBestDrop': 'Mejor activo',
      'profile.shownCount': 'Mostrando: {shown} de {total}',

      'save.title': 'Copia de seguridad (.txt)',
      'save.passPh': 'Contraseña opcional de cifrado',
      'save.exportBtn': 'Descargar guardado (.txt)',
      'save.importBtn': 'Cargar archivo (.txt)',
      'save.copyBtn': 'Copiar código cifrado',
      'save.applyBtn': 'Mantén para cargar del texto',
      'save.resetBtn': 'Mantén para reiniciar la cuenta',
      'save.codePh': 'Pega aquí el contenido de mecepy-vault-save.txt...',
      'save.exported': 'Archivo cifrado (.txt) generado.',
      'save.copied': 'Código cifrado copiado.',
      'save.imported': '¡Guardado cargado! (Temporizadores conservados).',
      'save.resetDone': 'Cuenta reiniciada. El protector de tiempo sigue activo.',
      'save.multiTabTitle': 'Sesión activa en otra pestaña',
      'save.multiTabDesc': 'Para proteger el guardado, Vault solo puede funcionar en una pestaña a la vez.',
      'save.multiTabTakeover': 'Tomar control aquí',

      'settings.title': 'Ajustes',
      'settings.animTitle': 'Nivel de animaciones',
      'settings.animOff': 'Desactivadas',
      'settings.animMedium': 'Medias',
      'settings.animFull': 'Todas',
      'settings.themeSync': 'Sincronizar con temas del sitio',
      'settings.soundMaster': 'Volumen general',
      'settings.soundUi': 'Sonidos de interfaz',
      'settings.soundGames': 'Sonidos de juegos y botines',
      'settings.language': 'Idioma',

      'welcome.badge': 'Aviso inicial',
      'welcome.title': 'Bienvenido a MECEPY VAULT',
      'welcome.p1': 'MECEPY VAULT es un simulador gratuito de economía, minerales, propiedades y minijuegos. Todas las monedas son 100% virtuales.',
      'welcome.p2': 'El progreso se guarda localmente cifrado. Puedes descargar una copia .txt desde Perfil → .TXT.',
      'welcome.p3': 'Incluye protección multicapa contra duplicaciones y cambios de reloj — ¡juega limpio y completa tus fusiones MEGA!',
      'welcome.decline': 'Volver al inicio',
      'welcome.accept': 'Entendido — entrar a Vault',

      'help.section.shop': 'Cajas de minerales, sobres de propiedades 3D y rascas físicos.',
      'help.section.games': 'Minijuegos de riesgo, artesanía (Mejorador, Contratos, Fusión MEGA) y Aim-Clicker de rescate.',
      'help.section.forge': 'Cambia monedas al 100% o arriesga en Transmutación para mejores tasas.',
      'help.section.bank': 'Reclama bonos cada hora y racha diaria infinita con hitos en días 14, 21 y 30.',
      'help.section.profile': 'Consulta estadísticas, filtra tu mochila por línea, sector o pureza y exporta .TXT.',
      'help.section.save': 'Respaldo AES-256-GCM con ExportID único. Reimportar no reinicia los bonos.',
      'help.setting.anim': 'Desactivadas: instantáneo. Medias: fluido ligero. Todas: 3D, brillos y partículas.',
      'help.currency.MC': 'Mecepy Coins (MC) — moneda principal para compras y apuestas.',
      'help.currency.SH': 'Fragmentos (SH) — obtenidos al desmontar. Usados para estabilizadores +5% y Forja.',
      'help.currency.CR': 'Créditos (CR) — moneda intermedia para cajas raras y propiedades de lujo.',
      'help.currency.NV': 'Núcleos Nova (NV) — moneda élite para colecciones Míticas.',
      'help.currency.ST': 'Fichas de Temporada (ST) — obtenidas en eventos activos.',

      'err.INSUFFICIENT_FUNDS': 'Fondos insuficientes ({currency}).',
      'err.LEVEL_REQUIRED': 'Requiere nivel {lvl}.',
      'err.ITEM_LOCKED': 'Este activo está bloqueado.',
      'err.ITEM_NOT_FOUND': 'Activo no encontrado.',
      'err.INVENTORY_FULL': 'Mochila llena.',
      'err.ACTIVE_SESSION': 'Ya tienes una ronda activa en otro juego.',
      'err.TAB_LOCKED': 'Sesión activa en otra pestaña.',
      'err.BUSY': 'Espera a que termine la acción actual.',
      'err.COOLDOWN': 'Espera {time}.',
      'err.CLOCK_TAMPER': 'Retroceso de reloj detectado — acción bloqueada.',
      'err.IMPORT_QUARANTINE': 'Espera el tiempo real de enfriamiento tras importar.',
      'err.REPLAY_EXPORT': 'Este archivo .txt ya fue importado anteriormente.',
      'err.OLDER_REVISION': 'Este guardado es más antiguo que tu progreso actual.',
      'err.INVALID_FORMAT': 'Formato de guardado no válido.',
      'err.CHECKSUM_MISMATCH': 'Archivo modificado o dañado (firma inválida).',
      'err.WRONG_PASSWORD': 'Contraseña incorrecta.',
      'err.PASSWORD_REQUIRED': 'Este archivo requiere contraseña.',
      'err.CORRUPTED_DATA': 'Datos dañados.',
      'err.LEGACY_SAVE_UNSUPPORTED': 'Guardado V1 obsoleto — se requiere formato V2.',
      'err.INVALID_TARGET': 'Objetivo fuera del rango válido (1%–80%).',
      'err.CONTRACT_INVALID': 'Requiere 5 objetos desbloqueados (no MEGA) de la misma rareza.',
      'err.FUSION_INCOMPLETE': 'Te faltan elementos de esta categoría para la fusión MEGA.',
      'err.RESCUE_NOT_ELIGIBLE': 'El rescate solo está disponible con saldo bajo (< {max} MC).',
      'err.RESCUE_LIMIT': 'Límite temporal de rescate alcanzado.',
      'err.UNKNOWN': 'Error inesperado.'
    }
  };

  let currentLang = detectInitialLang();

  function detectInitialLang() {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (e) {}
    const docLang = (document.documentElement.lang || 'pl').toLowerCase().slice(0, 2);
    return SUPPORTED_LANGS.includes(docLang) ? docLang : 'pl';
  }

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    const clean = String(lang || 'pl').toLowerCase().slice(0, 2);
    if (!SUPPORTED_LANGS.includes(clean)) return currentLang;
    currentLang = clean;
    document.documentElement.lang = clean;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, clean);
    } catch (e) {}
    applyDom(document);
    listeners.forEach((fn) => {
      try { fn(clean); } catch (e) {}
    });
    return clean;
  }

  function registerDict(lang, entries) {
    if (!SUPPORTED_LANGS.includes(lang) || !entries || typeof entries !== 'object') return;
    Object.assign(DICTS[lang], entries);
  }

  function interpolate(str, params) {
    if (!params || typeof params !== 'object') return str;
    return String(str).replace(/\{(\w+)\}/g, (match, key) => {
      return params[key] !== undefined && params[key] !== null ? String(params[key]) : match;
    });
  }

  function t(key, params) {
    const dict = DICTS[currentLang] || DICTS.pl;
    const raw = (dict && dict[key] !== undefined)
      ? dict[key]
      : (DICTS.pl[key] !== undefined ? DICTS.pl[key] : (DICTS.en[key] !== undefined ? DICTS.en[key] : key));
    return interpolate(raw, params);
  }

  function pick(val) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string' || typeof val === 'number') return String(val);
    if (typeof val === 'object') {
      if (val[currentLang] !== undefined) return String(val[currentLang]);
      if (val.pl !== undefined) return String(val.pl);
      if (val.en !== undefined) return String(val.en);
      const firstKey = Object.keys(val)[0];
      return firstKey ? String(val[firstKey]) : '';
    }
    return '';
  }

  function applyDom(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') return;

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    root.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const key = el.getAttribute('data-i18n-ph');
      if (key) el.setAttribute('placeholder', t(key));
    });

    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });

    root.querySelectorAll('[data-pl]').forEach((el) => {
      const attr = el.getAttribute(`data-${currentLang}`) || el.getAttribute('data-pl');
      if (attr) el.textContent = attr;
    });

    root.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
  }

  function formatNumber(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '0';
    const locale = currentLang === 'pl' ? 'pl-PL' : (currentLang === 'es' ? 'es-ES' : 'en-US');
    return Math.round(n).toLocaleString(locale);
  }

  function formatCompact(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '0';
    const abs = Math.abs(n);
    if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
    if (abs >= 1e4) return `${(n / 1e3).toFixed(1)}k`;
    return formatNumber(n);
  }

  function formatDuration(ms) {
    const sec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (x) => String(x).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function errorMessage(code, ctx = {}) {
    const key = `err.${code || 'UNKNOWN'}`;
    const dict = DICTS[currentLang] || DICTS.pl;
    if (dict[key] || DICTS.pl[key]) {
      return t(key, ctx);
    }
    return t('err.UNKNOWN');
  }

  function onChange(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  window.VaultI18n = Object.freeze({
    SUPPORTED_LANGS,
    getLang,
    setLang,
    registerDict,
    t,
    pick,
    applyDom,
    formatNumber,
    formatCompact,
    formatDuration,
    escapeHtml,
    errorMessage,
    onChange
  });
})();
