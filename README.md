# MECEPY VAULT v2

Rozbudowany, działający w pełni po stronie przeglądarki symulator wirtualnej ekonomii, kolekcjonowania rud i kart nieruchomości, craftingu oraz minigierek — bez prawdziwych pieniędzy i bez zewnętrznego serwera.

**Wersja online:** [https://mecepy.github.io/Vault/](https://mecepy.github.io/Vault/)

> **Informacja:** MECEPY VAULT to wyłącznie gra symulacyjna z wirtualnymi walutami (`MC`, `SH`, `CR`, `NV`, `ST`). Nie zawiera żadnych płatności ani możliwości wygrania prawdziwych pieniędzy.

---

## Główne funkcje

### Ekonomia 5 walut i Kuźnia
* **MC (Mecepy Coins)** — główna waluta do skrzynek, paczek, zdrapek i stawek.
* **SH (Odłamki)** — waluta wspierająca z rozkładania przedmiotów i nieudanych prób; zasila Stabilizatory `+5%` w Upgraderze, Skrzynię Odłamkową i Kuźnię.
* **CR (Kredyty)** i **NV (Rdzenie Nova)** — waluty wyższych poziomów wymienialne w Kantorze lub służące do otwierania elitarnych pojemników.
* **ST (Tokeny Sezonowe)** — waluta wydarzeń sezonowych na limitowane skrzynki, paczki i zdrapki.
* **Kuźnia Walut:** tryb **Kantor (100% pewne)** oraz **Transmutacja (Ryzyko)** z mnożnikami `1× / 5× / 10×` i częściowym zwrotem w Odłamkach.

### Sklep i kolekcja
* **Skrzynki z rudami:** 14 linii surowców w 4 stopniach obróbki (*Surowa ruda → Sztaba → Stop hutniczy → Kryształ*) z losowaną czystością **Float** (`0.0001–0.9999`) oraz wykończeniami (`Standard`, `Foil`, `Holo`, `Gold`).
* **Paczki kart nieruchomości i firm:** 10 linii z sektorami, czynszem i prestiżem.
* **Zdrapki:** interaktywne zdrapywanie z podglądem szans procentowych (`% Szanse`) przed zakupem.
* **Profil, Plecak i Kolekcja:** filtrowanie po rzadkości, wykończeniu, linii i sektorze, blokowanie ulubionych obiektów kłódką, masowa sprzedaż lub rozkładanie duplikatów (z zabezpieczeniem *Hold-to-Confirm*).

### Gry i Crafting
* **Minigry:** `Mines` (Saper 5×5), `Crash` (rakieta z wykresem na żywo i Auto-Wypłatą), `Plinko` (8 / 12 / 16 rzędów, 3 poziomy ryzyka), `Tower` (Wieża Ryzyka), `Dice` (Kości 2%–95%) oraz `Safe` (Sejf 3 z 9).
* **Crafting:** `Upgrader` (koło szansy ze Stabilizatorem `+5% SH`), `Kontrakty Trade-Up (5→1)` oraz **Fuzja MEGA** (łączenie kompletu danej linii w unikalny Megaprzedmiot lub Megakartę).
* **Ochrona sesji po `F5`:** aktywne rundy (`Mines`, `Crash`, `Tower`, `Safe`, `Scratch`) zapisują się natychmiast i są bezpiecznie wznawiane lub rozliczane po przeładowaniu strony.

### Bank, Bonusy, Ratunek i Przewodnik
* **Bonus godzinowy i nielimitowana seria dzienna (`> 7 dni`):** po 7. dniu seria przechodzi w kolejne cykle z mnożnikiem oraz kamieniami milowymi (`14 / 21 / 30+`).
* **Deska ratunku (zero softlocka):** **Zasiłek awaryjny** (`< 35 MC`) oraz gra zręcznościowa **Aim-Clicker** (`< 60 MC`) sprawdzają wyłącznie *płynny majątek* konta — niewydawalne resztki `SH < 50` oraz `ST < 2` nie blokują dostępu do ratunku.
* **Centrum Pomocy (`vault-guide.js`):** 6-krokowy tutorial dla początkujących, przeszukiwalne kompendium (`25+` wpisów), diagnostyka konta oraz automatyczny asystent kryzysowy reagujący na żywo na stan konta (skrót klawiszowy `?` / `F1`).

### Bezpieczeństwo, personalizacja i oprawa
* **Zaszyfrowany zapis `.TXT` (AES-256-GCM):** opcjonalne hasło szyfrowania, ochrona przed ponownym wgraniem tego samego pliku (`ExportID`), blokada wielu kart (`Multi-Tab`) oraz wykrywanie cofnięcia zegara systemowego.
* **Wielojęzyczność:** pełne wsparcie dla **PL / EN / ES**.
* **Warstwa wizualna i dźwięk:** generator wektorowych grafik SVG (`vault-art.js`), efekt 3D Tilt i tło gwiezdne (`vault-polish.js`), 3 poziomy animacji (*Wyłączone / Średnie / Wszystkie*), dźwięki Web Audio API oraz synchronizacja motywów z `../motywy.js`.

---

## Struktura plików

```text
Vault/
├── index.html          # Główny układ aplikacji, HUD, modale i mostek motywy.js
├── style.css           # Arkusz stylów, paleta rzadkości, RWD (desktop + mobile)
├── vault-i18n.js       # Słowniki i formatowanie liczb/czasu (PL / EN / ES)
├── vault-crypto.js     # Szyfrowanie AES-256-GCM i podpisywanie zapisów .TXT
├── vault-rng.js        # Generator losowy (Web Crypto) i wzory matematyczne gier
├── vault-art.js        # Proceduralny generator ilustracji SVG dla rud, kart i skrzynek
├── vault-catalog.js    # Katalog walut, rud, kart, skrzynek, paczek, zdrapek i nagród
├── vault-state.js      # Zarządzanie stanem, localStorage, Multi-Tab i ochrona timerów
├── vault-economy.js    # Atomowe transakcje, płynny majątek, bonusy, Kuźnia i Ratunek
├── vault-inventory.js  # Logika Plecaka, Kolekcji, blokad i Fuzji MEGA
├── vault-audio.js      # Syntezator dźwięków UI i efektów gier (Web Audio API)
├── vault-fx.js         # Efekty wizualne, konfetti, wibracje i poziomy animacji
├── vault-ui.js         # Renderowanie widoków głównych, modali i przycisków Hold-to-Confirm
├── vault-core.js       # Główna fasada API (window.MecepyVault) i rejestr modułów
├── vault-polish.js     # Tło gwiezdne Canvas i efekt 3D Tilt na kartach
├── vault-guide.js      # Niezależny tutorial, kompendium, diagnostyka i asystent kryzysowy
├── mod-cases.js        # Moduł Skrzynek z rudami
├── mod-packs.js        # Moduł Paczek Kart
├── mod-scratch.js      # Moduł Zdrapek
├── mod-upgrader.js     # Moduł Upgradera ze Stabilizatorem SH
├── mod-contracts.js    # Moduł Kontraktów Trade-Up (5→1)
├── mod-fusion.js       # Moduł Fuzji MEGA
├── mod-mines.js        # Moduł Mines (Saper 5×5)
├── mod-crash.js        # Moduł Crash (Rakieta na żywo)
├── mod-plinko.js       # Moduł Plinko (8 / 12 / 16 rzędów)
├── mod-tower.js        # Moduł Wieży Ryzyka
├── mod-dice.js         # Moduł Kości
├── mod-safe.js         # Moduł Sejfu (3 z 9)
├── mod-rescue.js       # Moduł Aim-Clicker (Ratunek)
└── README.md           # Dokumentacja projektu
```
