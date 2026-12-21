/* ==========================================================================
   MECEPY VAULT — Moduł 4/10: Centralny katalog danych i konfiguracja ekonomii
   Eksport: window.VaultModules.Catalog
   Zależności: opcjonalnie VaultModules.Rng (dla funkcji auditAllRtp)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  // --- 1. WALUTY ---
  // rateMc: wartość referencyjna w M-Coins (używana do Net Worth i weryfikacji RTP).
  // SH ma rateMc = 0, bo to jednokierunkowy surowiec rzemieślniczy (blokuje pętle inflacyjne).
  const CURRENCIES = {
    MC: {
      id: 'MC',
      order: 0,
      symbol: 'MC',
      color: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.35)',
      rateMc: 1,
      tier: 'basic'
    },
    SH: {
      id: 'SH',
      order: 1,
      symbol: 'SH',
      color: '#94a3b8',
      glow: 'rgba(148, 163, 184, 0.3)',
      rateMc: 0,
      tier: 'craft'
    },
    CR: {
      id: 'CR',
      order: 2,
      symbol: 'CR',
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.38)',
      rateMc: 250,
      tier: 'rare'
    },
    NV: {
      id: 'NV',
      order: 3,
      symbol: 'NV',
      color: '#c084fc',
      glow: 'rgba(192, 132, 252, 0.42)',
      rateMc: 5000,
      tier: 'legendary'
    },
    ST: {
      id: 'ST',
      order: 4,
      symbol: 'ST',
      color: '#34d399',
      glow: 'rgba(52, 211, 153, 0.38)',
      rateMc: 100,
      tier: 'seasonal'
    }
  };

  const CURRENCY_ORDER = ['MC', 'SH', 'CR', 'NV', 'ST'];

  // --- 2. RZADKOŚCI (6 POZIOMÓW) ---
  const RARITIES = {
    common: {
      id: 'common',
      order: 0,
      color: '#94a3b8',
      bg: 'rgba(148, 163, 184, 0.12)',
      glow: 'rgba(148, 163, 184, 0.25)',
      xp: 8,
      next: 'uncommon',
      contractInput: 5
    },
    uncommon: {
      id: 'uncommon',
      order: 1,
      color: '#38bdf8',
      bg: 'rgba(56, 189, 248, 0.13)',
      glow: 'rgba(56, 189, 248, 0.34)',
      xp: 16,
      next: 'rare',
      contractInput: 5
    },
    rare: {
      id: 'rare',
      order: 2,
      color: '#818cf8',
      bg: 'rgba(129, 140, 248, 0.14)',
      glow: 'rgba(129, 140, 248, 0.40)',
      xp: 32,
      next: 'epic',
      contractInput: 5
    },
    epic: {
      id: 'epic',
      order: 3,
      color: '#e879f9',
      bg: 'rgba(232, 121, 249, 0.15)',
      glow: 'rgba(232, 121, 249, 0.46)',
      xp: 65,
      next: 'legendary',
      contractInput: 5
    },
    legendary: {
      id: 'legendary',
      order: 4,
      color: '#f87171',
      bg: 'rgba(248, 113, 113, 0.16)',
      glow: 'rgba(248, 113, 113, 0.52)',
      xp: 140,
      next: 'mythic',
      contractInput: 5
    },
    mythic: {
      id: 'mythic',
      order: 5,
      color: '#fbbf24',
      bg: 'rgba(251, 191, 36, 0.18)',
      glow: 'rgba(251, 191, 36, 0.62)',
      xp: 320,
      next: null,
      contractInput: 0
    }
  };

  const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

  // --- 3. WARIANTY WYKOŃCZENIA (spójne z vault-rng.js i vault-i18n.js) ---
  const FINISHES = [
    { id: 'standard', weight: 84.0, mult: 1.00, shardMult: 1.0, badgeColor: '#94a3b8' },
    { id: 'foil',     weight: 10.5, mult: 1.45, shardMult: 1.5, badgeColor: '#38bdf8' },
    { id: 'holo',     weight: 4.5,  mult: 2.10, shardMult: 2.2, badgeColor: '#e879f9' },
    { id: 'gold',     weight: 1.0,  mult: 3.50, shardMult: 3.8, badgeColor: '#fbbf24' }
  ];

  // --- 4. KONFIGURACJA EKONOMII I TIMERÓW ---
  const ECONOMY_CONFIG = {
    startBalances: { MC: 1500, SH: 0, CR: 2, NV: 0, ST: 0 },
    hourly: {
      cooldownMs: 60 * 60 * 1000, // 60 min
      reward: { MC: 250 },
      seasonalTokenBonus: 1,
      levelBonusPct: 2, // +2% MC za każdy poziom (maks. +60%)
      maxLevelBonusPct: 60
    },
    daily: {
      cooldownMs: 24 * 60 * 60 * 1000,   // 24h
      streakBreakMs: 48 * 60 * 60 * 1000, // po 48h seria wraca do Dnia 1
      rewards: [
        { day: 1, MC: 500,  CR: 0, ST: 1 },
        { day: 2, MC: 750,  CR: 0, ST: 1 },
        { day: 3, MC: 1000, CR: 1, ST: 1 },
        { day: 4, MC: 1300, CR: 1, ST: 2 },
        { day: 5, MC: 1650, CR: 2, ST: 2 },
        { day: 6, MC: 2000, CR: 2, ST: 2 },
        { day: 7, MC: 2600, CR: 4, ST: 3 }
      ]
    },
    bailout: {
      cooldownMs: 10 * 60 * 1000, // 10 min
      maxNetWorthMc: 100,         // łączny majątek (waluty + ekwipunek) musi być < 100 MC
      maxPerDay: 6,
      reward: { MC: 150 }
    },
    xpCurve: (level) => Math.round(120 * Math.pow(Math.max(1, level), 1.45)),
    maxClockRollbackMs: 2 * 60 * 1000 // tolerancja 2 min przy zmianie czasu systemowego
  };

  // --- 5. PRZEDMIOTY I KARTY KOLEKCJONERSKIE ---
  // Wszystkie wartości bazowe skalibrowane pod RTP 87%–91% z mnożnikiem Finish*Float (~1.1212).
  const ITEMS = [
    // === SERIA STARTER (skrzynka za 150 MC) ===
    { id: 'st_keycap',    kind: 'item', set: 'starter', rarity: 'common',    baseValue: 55,   sellCurrency: 'MC', serialPrefix: 'ST', icon: '⌘', name: { pl: 'Aluminiowy Keycap', en: 'Alloy Keycap', es: 'Tecla de Aleación' } },
    { id: 'st_cable',     kind: 'item', set: 'starter', rarity: 'common',    baseValue: 65,   sellCurrency: 'MC', serialPrefix: 'ST', icon: '⚡', name: { pl: 'Przewód Oplotowy', en: 'Braided Cable', es: 'Cable Trenzado' } },
    { id: 'st_chip',      kind: 'item', set: 'starter', rarity: 'uncommon',  baseValue: 105,  sellCurrency: 'MC', serialPrefix: 'ST', icon: '▣', name: { pl: 'Moduł Pamięci M1', en: 'M1 Memory Chip', es: 'Módulo de Memoria M1' } },
    { id: 'st_compass',   kind: 'item', set: 'starter', rarity: 'uncommon',  baseValue: 120,  sellCurrency: 'MC', serialPrefix: 'ST', icon: '◎', name: { pl: 'Kompas Orbitalny', en: 'Orbital Compass', es: 'Brújula Orbital' } },
    { id: 'st_visor',     kind: 'item', set: 'starter', rarity: 'rare',      baseValue: 210,  sellCurrency: 'MC', serialPrefix: 'ST', icon: '◈', name: { pl: 'Wizjer Taktyczny', en: 'Tactical Visor', es: 'Visor Táctico' } },
    { id: 'st_drone',     kind: 'item', set: 'starter', rarity: 'rare',      baseValue: 240,  sellCurrency: 'MC', serialPrefix: 'ST', icon: '✦', name: { pl: 'Mikrodron Zwiadowczy', en: 'Scout Micro-Drone', es: 'Microdrón Explorador' } },
    { id: 'st_core',      kind: 'item', set: 'starter', rarity: 'epic',      baseValue: 410,  sellCurrency: 'MC', serialPrefix: 'ST', icon: '⬢', name: { pl: 'Ogniwo Plazmowe', en: 'Plasma Cell', es: 'Celda de Plasma' } },
    { id: 'st_blade',     kind: 'item', set: 'starter', rarity: 'legendary', baseValue: 620,  sellCurrency: 'MC', serialPrefix: 'ST', icon: '⚔', name: { pl: 'Klinga Karbonowa', en: 'Carbon Blade', es: 'Hoja de Carbono' } },
    { id: 'st_crown',     kind: 'item', set: 'starter', rarity: 'mythic',    baseValue: 1350, sellCurrency: 'MC', serialPrefix: 'ST', icon: '★', name: { pl: 'Sygnet Założyciela', en: 'Founder Signet', es: 'Sello del Fundador' } },

    // === SERIA CYBER (skrzynka za 500 MC) ===
    { id: 'cy_relay',     kind: 'item', set: 'cyber', rarity: 'common',    baseValue: 175,  sellCurrency: 'MC', serialPrefix: 'CY', icon: '❖', name: { pl: 'Przekaźnik Sygnału', en: 'Signal Relay', es: 'Relé de Señal' } },
    { id: 'cy_deck',      kind: 'item', set: 'cyber', rarity: 'common',    baseValue: 205,  sellCurrency: 'MC', serialPrefix: 'CY', icon: '▤', name: { pl: 'Kieszonkowy Terminal', en: 'Pocket Deck', es: 'Terminal Portátil' } },
    { id: 'cy_optic',     kind: 'item', set: 'cyber', rarity: 'uncommon',  baseValue: 320,  sellCurrency: 'MC', serialPrefix: 'CY', icon: '◉', name: { pl: 'Soczewka Termiczna', en: 'Thermal Optic', es: 'Lente Térmica' } },
    { id: 'cy_glove',     kind: 'item', set: 'cyber', rarity: 'uncommon',  baseValue: 370,  sellCurrency: 'MC', serialPrefix: 'CY', icon: '✋', name: { pl: 'Rękawica Haptyczna', en: 'Haptic Glove', es: 'Guante Háptico' } },
    { id: 'cy_neural',    kind: 'item', set: 'cyber', rarity: 'rare',      baseValue: 620,  sellCurrency: 'MC', serialPrefix: 'CY', icon: '⬡', name: { pl: 'Interfejs Neuronowy', en: 'Neural Link', es: 'Enlace Neuronal' } },
    { id: 'cy_katana',    kind: 'item', set: 'cyber', rarity: 'rare',      baseValue: 720,  sellCurrency: 'MC', serialPrefix: 'CY', icon: '⚡', name: { pl: 'Ostrze Neonowe', en: 'Neon Edge', es: 'Filo de Neón' } },
    { id: 'cy_mainframe', kind: 'item', set: 'cyber', rarity: 'epic',      baseValue: 1050, sellCurrency: 'MC', serialPrefix: 'CY', icon: '⬢', name: { pl: 'Kwantowy Procesor', en: 'Quantum Core CPU', es: 'Procesador Cuántico' } },
    { id: 'cy_exo',       kind: 'item', set: 'cyber', rarity: 'legendary', baseValue: 1650, sellCurrency: 'MC', serialPrefix: 'CY', icon: '❖', name: { pl: 'Rdzeń Egzoszkieletu', en: 'Exosuit Rig', es: 'Núcleo Exoesqueleto' } },
    { id: 'cy_zero',      kind: 'item', set: 'cyber', rarity: 'mythic',    baseValue: 3400, sellCurrency: 'MC', serialPrefix: 'CY', icon: '★', name: { pl: 'Klucz Zero-Day', en: 'Zero-Day Masterkey', es: 'Llave Maestra Zero-Day' } },

    // === SERIA AETHER (skrzynka za 6 CR = 1500 MC) ===
    { id: 'ae_prism',     kind: 'item', set: 'aether', rarity: 'uncommon',  baseValue: 580,  sellCurrency: 'MC', serialPrefix: 'AE', icon: '◇', name: { pl: 'Pryzmat Eteru', en: 'Aether Prism', es: 'Prisma de Éter' } },
    { id: 'ae_lantern',   kind: 'item', set: 'aether', rarity: 'uncommon',  baseValue: 660,  sellCurrency: 'MC', serialPrefix: 'AE', icon: '◈', name: { pl: 'Latarnia Astralna', en: 'Astral Lantern', es: 'Linterna Astral' } },
    { id: 'ae_ring',      kind: 'item', set: 'aether', rarity: 'rare',      baseValue: 1050, sellCurrency: 'MC', serialPrefix: 'AE', icon: '◎', name: { pl: 'Pierścień Rezonansu', en: 'Resonance Ring', es: 'Anillo de Resonancia' } },
    { id: 'ae_scepter',   kind: 'item', set: 'aether', rarity: 'rare',      baseValue: 1200, sellCurrency: 'MC', serialPrefix: 'AE', icon: '✦', name: { pl: 'Berło Kryształowe', en: 'Crystal Scepter', es: 'Cetro de Cristal' } },
    { id: 'ae_astrolabe', kind: 'item', set: 'aether', rarity: 'epic',      baseValue: 1900, sellCurrency: 'MC', serialPrefix: 'AE', icon: '❂', name: { pl: 'Astrolabium Czasu', en: 'Chrono Astrolabe', es: 'Astrolabio Temporal' } },
    { id: 'ae_mirror',    kind: 'item', set: 'aether', rarity: 'epic',      baseValue: 2200, sellCurrency: 'MC', serialPrefix: 'AE', icon: '❖', name: { pl: 'Zwierciadło Pustki', en: 'Void Mirror', es: 'Espejo del Vacío' } },
    { id: 'ae_heart',     kind: 'item', set: 'aether', rarity: 'legendary', baseValue: 3200, sellCurrency: 'MC', serialPrefix: 'AE', icon: '♦', name: { pl: 'Serce Mgławicy', en: 'Nebula Heart', es: 'Corazón de Nebulosa' } },
    { id: 'ae_monolith',  kind: 'item', set: 'aether', rarity: 'mythic',    baseValue: 5800, sellCurrency: 'MC', serialPrefix: 'AE', icon: '★', name: { pl: 'Monolit Wieczności', en: 'Eternity Monolith', es: 'Monolito Eterno' } },

    // === SERIA NOVA VIP (skrzynka za 2 NV = 10000 MC; sprzedaż w CR: 1 CR = 250 MC) ===
    { id: 'nv_shard',     kind: 'item', set: 'nova', rarity: 'rare',      baseValue: 16,  sellCurrency: 'CR', serialPrefix: 'NV', icon: '◈', name: { pl: 'Stabilizator Nova', en: 'Nova Stabilizer', es: 'Estabilizador Nova' } },
    { id: 'nv_beacon',    kind: 'item', set: 'nova', rarity: 'epic',      baseValue: 26,  sellCurrency: 'CR', serialPrefix: 'NV', icon: '❂', name: { pl: 'Latarnia Supernowej', en: 'Supernova Beacon', es: 'Baliza Supernova' } },
    { id: 'nv_aegis',     kind: 'item', set: 'nova', rarity: 'epic',      baseValue: 30,  sellCurrency: 'CR', serialPrefix: 'NV', icon: '⬡', name: { pl: 'Tarcza Horyzontu', en: 'Horizon Aegis', es: 'Égida del Horizonte' } },
    { id: 'nv_eclipse',   kind: 'item', set: 'nova', rarity: 'legendary', baseValue: 48,  sellCurrency: 'CR', serialPrefix: 'NV', icon: '☾', name: { pl: 'Relikt Zaćmienia', en: 'Eclipse Relic', es: 'Reliquia del Eclipse' } },
    { id: 'nv_singul',    kind: 'item', set: 'nova', rarity: 'legendary', baseValue: 56,  sellCurrency: 'CR', serialPrefix: 'NV', icon: '◉', name: { pl: 'Kapsuła Osobliwości', en: 'Singularity Capsule', es: 'Cápsula de Singularidad' } },
    { id: 'nv_throne',    kind: 'item', set: 'nova', rarity: 'mythic',    baseValue: 120, sellCurrency: 'CR', serialPrefix: 'NV', icon: '♛', name: { pl: 'Korona Galaktyki', en: 'Galactic Crown', es: 'Corona Galáctica' } },
    { id: 'nv_genesis',   kind: 'item', set: 'nova', rarity: 'mythic',    baseValue: 150, sellCurrency: 'CR', serialPrefix: 'NV', icon: '★', name: { pl: 'Rdzeń Genezy Ω', en: 'Omega Genesis Core', es: 'Núcleo Génesis Ω' } },

    // === KARTY KOLEKCJONERSKIE — PACZKA CORE (300 MC, 3 karty) ===
    { id: 'cd_scout',     kind: 'card', set: 'cards_core', rarity: 'common',    baseValue: 40,  sellCurrency: 'MC', serialPrefix: 'CD', icon: '♠', stats: { atk: 32, def: 28, luck: 15 }, name: { pl: 'Zwiadowca Sektora', en: 'Sector Scout', es: 'Explorador de Sector' } },
    { id: 'cd_mech',      kind: 'card', set: 'cards_core', rarity: 'common',    baseValue: 42,  sellCurrency: 'MC', serialPrefix: 'CD', icon: '♣', stats: { atk: 26, def: 40, luck: 12 }, name: { pl: 'Mechanik Pokładowy', en: 'Deck Mechanic', es: 'Mecánico de Cubierta' } },
    { id: 'cd_courier',   kind: 'card', set: 'cards_core', rarity: 'common',    baseValue: 44,  sellCurrency: 'MC', serialPrefix: 'CD', icon: '♦', stats: { atk: 30, def: 24, luck: 28 }, name: { pl: 'Kurier Danych', en: 'Data Courier', es: 'Mensajero de Datos' } },
    { id: 'cd_hacker',    kind: 'card', set: 'cards_core', rarity: 'uncommon',  baseValue: 74,  sellCurrency: 'MC', serialPrefix: 'CD', icon: '◈', stats: { atk: 48, def: 35, luck: 42 }, name: { pl: 'Architekt Sieci', en: 'Net Architect', es: 'Arquitecto de Red' } },
    { id: 'cd_warden',    kind: 'card', set: 'cards_core', rarity: 'uncommon',  baseValue: 82,  sellCurrency: 'MC', serialPrefix: 'CD', icon: '⬡', stats: { atk: 42, def: 62, luck: 24 }, name: { pl: 'Strażnik Skarbca', en: 'Vault Warden', es: 'Guardián de Bóveda' } },
    { id: 'cd_phantom',   kind: 'card', set: 'cards_core', rarity: 'rare',      baseValue: 135, sellCurrency: 'MC', serialPrefix: 'CD', icon: '✦', stats: { atk: 68, def: 44, luck: 58 }, name: { pl: 'Widmo Neonów', en: 'Neon Phantom', es: 'Fantasma de Neón' } },
    { id: 'cd_alchemist', kind: 'card', set: 'cards_core', rarity: 'rare',      baseValue: 155, sellCurrency: 'MC', serialPrefix: 'CD', icon: '❖', stats: { atk: 54, def: 58, luck: 72 }, name: { pl: 'Alchemik Kuźni', en: 'Forge Alchemist', es: 'Alquimista de Forja' } },
    { id: 'cd_valkyrie',  kind: 'card', set: 'cards_core', rarity: 'epic',      baseValue: 240, sellCurrency: 'MC', serialPrefix: 'CD', icon: '⚔', stats: { atk: 84, def: 72, luck: 65 }, name: { pl: 'Walkiria Orbity', en: 'Orbital Valkyrie', es: 'Valquiria Orbital' } },
    { id: 'cd_oracle',    kind: 'card', set: 'cards_core', rarity: 'legendary', baseValue: 360, sellCurrency: 'MC', serialPrefix: 'CD', icon: '❂', stats: { atk: 78, def: 86, luck: 92 }, name: { pl: 'Wyrocznia Czasu', en: 'Chrono Oracle', es: 'Oráculo Temporal' } },
    { id: 'cd_sovereign', kind: 'card', set: 'cards_core', rarity: 'mythic',    baseValue: 750, sellCurrency: 'MC', serialPrefix: 'CD', icon: '♛', stats: { atk: 96, def: 94, luck: 98 }, name: { pl: 'Suweren Mecepy', en: 'Mecepy Sovereign', es: 'Soberano Mecepy' } },

    // === KARTY KOLEKCJONERSKIE — PACZKA AETHER (4 CR = 1000 MC, 4 karty) ===
    { id: 'ca_nomad',     kind: 'card', set: 'cards_aether', rarity: 'uncommon',  baseValue: 90,  sellCurrency: 'MC', serialPrefix: 'CA', icon: '◇', stats: { atk: 52, def: 48, luck: 45 }, name: { pl: 'Wędrowiec Mgławicy', en: 'Nebula Nomad', es: 'Nómada de Nebulosa' } },
    { id: 'ca_sentinel',  kind: 'card', set: 'cards_aether', rarity: 'uncommon',  baseValue: 100, sellCurrency: 'MC', serialPrefix: 'CA', icon: '▣', stats: { atk: 46, def: 70, luck: 38 }, name: { pl: 'Kryształowy Wartownik', en: 'Crystal Sentinel', es: 'Centinela de Cristal' } },
    { id: 'ca_corsair',   kind: 'card', set: 'cards_aether', rarity: 'rare',      baseValue: 170, sellCurrency: 'MC', serialPrefix: 'CA', icon: '⚔', stats: { atk: 76, def: 52, luck: 64 }, name: { pl: 'Korsarz Próżni', en: 'Void Corsair', es: 'Corsario del Vacío' } },
    { id: 'ca_mage',      kind: 'card', set: 'cards_aether', rarity: 'rare',      baseValue: 190, sellCurrency: 'MC', serialPrefix: 'CA', icon: '✦', stats: { atk: 70, def: 64, luck: 75 }, name: { pl: 'Tkacz Eteru', en: 'Aether Weaver', es: 'Tejedor de Éter' } },
    { id: 'ca_titan',     kind: 'card', set: 'cards_aether', rarity: 'epic',      baseValue: 300, sellCurrency: 'MC', serialPrefix: 'CA', icon: '⬢', stats: { atk: 88, def: 90, luck: 55 }, name: { pl: 'Tytan Plazmy', en: 'Plasma Titan', es: 'Titán de Plasma' } },
    { id: 'ca_seraph',    kind: 'card', set: 'cards_aether', rarity: 'epic',      baseValue: 330, sellCurrency: 'MC', serialPrefix: 'CA', icon: '❖', stats: { atk: 82, def: 80, luck: 86 }, name: { pl: 'Serafin Światła', en: 'Light Seraph', es: 'Serafín de Luz' } },
    { id: 'ca_empress',   kind: 'card', set: 'cards_aether', rarity: 'legendary', baseValue: 520, sellCurrency: 'MC', serialPrefix: 'CA', icon: '♛', stats: { atk: 91, def: 88, luck: 94 }, name: { pl: 'Cesarzowa Kryształu', en: 'Crystal Empress', es: 'Emperatriz de Cristal' } },
    { id: 'ca_drake',     kind: 'card', set: 'cards_aether', rarity: 'legendary', baseValue: 580, sellCurrency: 'MC', serialPrefix: 'CA', icon: '♦', stats: { atk: 96, def: 84, luck: 88 }, name: { pl: 'Smok Astralny', en: 'Astral Drake', es: 'Dragón Astral' } },
    { id: 'ca_eternal',   kind: 'card', set: 'cards_aether', rarity: 'mythic',    baseValue: 920, sellCurrency: 'MC', serialPrefix: 'CA', icon: '★', stats: { atk: 99, def: 97, luck: 99 }, name: { pl: 'Archont Wieczności', en: 'Eternal Archon', es: 'Arconte Eterno' } },

    // === KARTY KOLEKCJONERSKIE — PACZKA NOVA (1 NV = 5000 MC, 5 kart) ===
    { id: 'cn_knight',    kind: 'card', set: 'cards_nova', rarity: 'rare',      baseValue: 360,  sellCurrency: 'MC', serialPrefix: 'CN', icon: '⚔', stats: { atk: 80, def: 78, luck: 66 }, name: { pl: 'Rycerz Gwiazd', en: 'Starlight Knight', es: 'Caballero Estelar' } },
    { id: 'cn_specter',   kind: 'card', set: 'cards_nova', rarity: 'rare',      baseValue: 400,  sellCurrency: 'MC', serialPrefix: 'CN', icon: '◈', stats: { atk: 85, def: 68, luck: 82 }, name: { pl: 'Widmo Osobliwości', en: 'Singularity Specter', es: 'Espectro Singular' } },
    { id: 'cn_colossus',  kind: 'card', set: 'cards_nova', rarity: 'epic',      baseValue: 690,  sellCurrency: 'MC', serialPrefix: 'CN', icon: '⬢', stats: { atk: 92, def: 95, luck: 70 }, name: { pl: 'Kolos Galaktyki', en: 'Galactic Colossus', es: 'Coloso Galáctico' } },
    { id: 'cn_phoenix',   kind: 'card', set: 'cards_nova', rarity: 'epic',      baseValue: 750,  sellCurrency: 'MC', serialPrefix: 'CN', icon: '❂', stats: { atk: 94, def: 82, luck: 91 }, name: { pl: 'Feniks Supernowej', en: 'Supernova Phoenix', es: 'Fénix Supernova' } },
    { id: 'cn_chronos',   kind: 'card', set: 'cards_nova', rarity: 'legendary', baseValue: 1260, sellCurrency: 'MC', serialPrefix: 'CN', icon: '☾', stats: { atk: 95, def: 94, luck: 96 }, name: { pl: 'Władca Czasu', en: 'Chronos Lord', es: 'Señor del Tiempo' } },
    { id: 'cn_novaqueen', kind: 'card', set: 'cards_nova', rarity: 'legendary', baseValue: 1380, sellCurrency: 'MC', serialPrefix: 'CN', icon: '♛', stats: { atk: 97, def: 92, luck: 97 }, name: { pl: 'Królowa Nova', en: 'Nova Sovereign', es: 'Reina Nova' } },
    { id: 'cn_celestial', kind: 'card', set: 'cards_nova', rarity: 'mythic',    baseValue: 2350, sellCurrency: 'MC', serialPrefix: 'CN', icon: '★', stats: { atk: 99, def: 99, luck: 99 }, name: { pl: 'Byt Kosmiczny', en: 'Celestial Entity', es: 'Entidad Celestial' } },
    { id: 'cn_omega',     kind: 'card', set: 'cards_nova', rarity: 'mythic',    baseValue: 2650, sellCurrency: 'MC', serialPrefix: 'CN', icon: '✦', stats: { atk: 100, def: 100, luck: 100 }, name: { pl: 'Genesis Omega #0', en: 'Omega Genesis #0', es: 'Génesis Omega #0' } },

    // === SERIA SEZONOWA (skrzynka za 3 ST = 300 MC) ===
    { id: 'se_charm',     kind: 'collectible', set: 'seasonal', rarity: 'common',    baseValue: 115,  sellCurrency: 'MC', serialPrefix: 'SE', icon: '❄', name: { pl: 'Talizman Sezonu', en: 'Seasonal Charm', es: 'Amuleto de Temporada' } },
    { id: 'se_emblem',    kind: 'collectible', set: 'seasonal', rarity: 'uncommon',  baseValue: 210,  sellCurrency: 'MC', serialPrefix: 'SE', icon: '✦', name: { pl: 'Emblemat Eventu', en: 'Event Emblem', es: 'Emblema del Evento' } },
    { id: 'se_lantern',   kind: 'collectible', set: 'seasonal', rarity: 'rare',      baseValue: 410,  sellCurrency: 'MC', serialPrefix: 'SE', icon: '◈', name: { pl: 'Lampion Świąteczny', en: 'Festive Lantern', es: 'Farol Festivo' } },
    { id: 'se_card',      kind: 'card',        set: 'seasonal', rarity: 'epic',      baseValue: 680,  sellCurrency: 'MC', serialPrefix: 'SE', icon: '❖', stats: { atk: 86, def: 84, luck: 90 }, name: { pl: 'Karta Limitowana', en: 'Limited Event Card', es: 'Carta de Edición Limitada' } },
    { id: 'se_relic',     kind: 'collectible', set: 'seasonal', rarity: 'legendary', baseValue: 980,  sellCurrency: 'MC', serialPrefix: 'SE', icon: '❂', name: { pl: 'Relikt Kalendarza', en: 'Calendar Relic', es: 'Reliquia del Calendario' } },
    { id: 'se_trophy',    kind: 'collectible', set: 'seasonal', rarity: 'mythic',    baseValue: 1850, sellCurrency: 'MC', serialPrefix: 'SE', icon: '★', name: { pl: 'Trofeum Sezonowe', en: 'Seasonal Trophy', es: 'Trofeo de Temporada' } }
  ];

  const ITEM_MAP = new Map();
  ITEMS.forEach((it) => ITEM_MAP.set(it.id, it));

  // --- 6. SKRZYNKI (CASES — pasek losowania CS) ---
  const CASES = [
    {
      id: 'case_starter',
      currency: 'MC',
      price: 150,
      minLevel: 1,
      accent: '#38bdf8',
      icon: '▣',
      name: { pl: 'Skrzynka Startowa', en: 'Starter Case', es: 'Caja Inicial' },
      pool: [
        { itemId: 'st_keycap',  weight: 28 },
        { itemId: 'st_cable',   weight: 26 },
        { itemId: 'st_chip',    weight: 15 },
        { itemId: 'st_compass', weight: 13 },
        { itemId: 'st_visor',   weight: 6.5 },
        { itemId: 'st_drone',   weight: 5.5 },
        { itemId: 'st_core',    weight: 4.8 },
        { itemId: 'st_blade',   weight: 1.0 },
        { itemId: 'st_crown',   weight: 0.2 }
      ]
    },
    {
      id: 'case_cyber',
      currency: 'MC',
      price: 500,
      minLevel: 1,
      accent: '#818cf8',
      icon: '⬡',
      name: { pl: 'Skrzynka Cyber', en: 'Cyber Case', es: 'Caja Cyber' },
      pool: [
        { itemId: 'cy_relay',     weight: 25 },
        { itemId: 'cy_deck',      weight: 23 },
        { itemId: 'cy_optic',     weight: 16 },
        { itemId: 'cy_glove',     weight: 14 },
        { itemId: 'cy_neural',    weight: 7.5 },
        { itemId: 'cy_katana',    weight: 6.5 },
        { itemId: 'cy_mainframe', weight: 6.0 },
        { itemId: 'cy_exo',       weight: 1.7 },
        { itemId: 'cy_zero',      weight: 0.3 }
      ]
    },
    {
      id: 'case_aether',
      currency: 'CR',
      price: 6,
      minLevel: 1,
      accent: '#e879f9',
      icon: '◈',
      name: { pl: 'Skrzynka Kryształowa', en: 'Aether Case', es: 'Caja de Cristal' },
      pool: [
        { itemId: 'ae_prism',     weight: 24 },
        { itemId: 'ae_lantern',   weight: 22 },
        { itemId: 'ae_ring',      weight: 17 },
        { itemId: 'ae_scepter',   weight: 15 },
        { itemId: 'ae_astrolabe', weight: 8 },
        { itemId: 'ae_mirror',    weight: 7 },
        { itemId: 'ae_heart',     weight: 5.5 },
        { itemId: 'ae_monolith',  weight: 1.5 }
      ]
    },
    {
      id: 'case_nova',
      currency: 'NV',
      price: 2,
      minLevel: 2,
      accent: '#fbbf24',
      icon: '★',
      name: { pl: 'Skrzynka Nova VIP', en: 'Nova VIP Case', es: 'Caja Nova VIP' },
      pool: [
        { itemId: 'nv_shard',   weight: 44 },
        { itemId: 'nv_beacon',  weight: 18 },
        { itemId: 'nv_aegis',   weight: 16 },
        { itemId: 'nv_eclipse', weight: 9 },
        { itemId: 'nv_singul',  weight: 8 },
        { itemId: 'nv_throne',  weight: 3 },
        { itemId: 'nv_genesis', weight: 2 }
      ]
    },
    {
      id: 'case_seasonal',
      currency: 'ST',
      price: 3,
      minLevel: 1,
      seasonal: true,
      accent: '#34d399',
      icon: '✦',
      name: { pl: 'Skrzynka Sezonowa', en: 'Seasonal Case', es: 'Caja de Temporada' },
      pool: [
        { itemId: 'se_charm',   weight: 45 },
        { itemId: 'se_emblem',  weight: 32 },
        { itemId: 'se_lantern', weight: 15 },
        { itemId: 'se_card',    weight: 6.0 },
        { itemId: 'se_relic',   weight: 1.7 },
        { itemId: 'se_trophy',  weight: 0.3 }
      ]
    }
  ];

  // --- 7. PACZKI KART (BOOSTER PACKS — 3–5 kart 3D naraz) ---
  const PACKS = [
    {
      id: 'pack_core',
      currency: 'MC',
      price: 300,
      cardsPerPack: 3,
      minLevel: 1,
      accent: '#60a5fa',
      icon: '♠',
      name: { pl: 'Paczka Kart: Core (3×)', en: 'Core Card Pack (3×)', es: 'Sobre Core (3×)' },
      pool: [
        { itemId: 'cd_scout',     weight: 18 },
        { itemId: 'cd_mech',      weight: 17 },
        { itemId: 'cd_courier',   weight: 17 },
        { itemId: 'cd_hacker',    weight: 15 },
        { itemId: 'cd_warden',    weight: 14 },
        { itemId: 'cd_phantom',   weight: 7 },
        { itemId: 'cd_alchemist', weight: 6 },
        { itemId: 'cd_valkyrie',  weight: 4.7 },
        { itemId: 'cd_oracle',    weight: 1.1 },
        { itemId: 'cd_sovereign', weight: 0.2 }
      ]
    },
    {
      id: 'pack_aether',
      currency: 'CR',
      price: 4,
      cardsPerPack: 4,
      minLevel: 1,
      accent: '#38bdf8',
      icon: '♦',
      name: { pl: 'Paczka Kart: Aether (4×)', en: 'Aether Card Pack (4×)', es: 'Sobre Aether (4×)' },
      pool: [
        { itemId: 'ca_nomad',    weight: 22 },
        { itemId: 'ca_sentinel', weight: 22 },
        { itemId: 'ca_corsair',  weight: 16 },
        { itemId: 'ca_mage',     weight: 16 },
        { itemId: 'ca_titan',    weight: 8 },
        { itemId: 'ca_seraph',   weight: 8 },
        { itemId: 'ca_empress',  weight: 3.5 },
        { itemId: 'ca_drake',    weight: 3.0 },
        { itemId: 'ca_eternal',  weight: 1.5 }
      ]
    },
    {
      id: 'pack_nova',
      currency: 'NV',
      price: 1,
      cardsPerPack: 5,
      minLevel: 2,
      accent: '#c084fc',
      icon: '♛',
      name: { pl: 'Paczka Kart: Nova (5×)', en: 'Nova Collector Pack (5×)', es: 'Sobre Nova (5×)' },
      pool: [
        { itemId: 'cn_knight',    weight: 20 },
        { itemId: 'cn_specter',   weight: 20 },
        { itemId: 'cn_colossus',  weight: 17 },
        { itemId: 'cn_phoenix',   weight: 17 },
        { itemId: 'cn_chronos',   weight: 10 },
        { itemId: 'cn_novaqueen', weight: 10 },
        { itemId: 'cn_celestial', weight: 3.5 },
        { itemId: 'cn_omega',     weight: 2.5 }
      ]
    }
  ];

  // --- 8. ZDRAPKI (SCRATCH CARDS — fizyczne ścieranie na <canvas>) ---
  const SCRATCH_CARDS = [
    {
      id: 'scratch_bronze',
      currency: 'MC',
      price: 50,
      minLevel: 1,
      foilColor: '#b45309',
      accent: '#f59e0b',
      name: { pl: 'Zdrapka Brązowa', en: 'Bronze Scratch', es: 'Rasca Bronce' },
      outcomes: [
        { weight: 48.0, currency: 'MC', amount: 0,    tier: 'miss',      label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { weight: 24.0, currency: 'MC', amount: 30,   tier: 'common',    label: { pl: '30 MC', en: '30 MC', es: '30 MC' } },
        { weight: 16.0, currency: 'MC', amount: 65,   tier: 'uncommon',  label: { pl: '65 MC', en: '65 MC', es: '65 MC' } },
        { weight: 8.0,  currency: 'MC', amount: 120,  tier: 'rare',      label: { pl: '120 MC', en: '120 MC', es: '120 MC' } },
        { weight: 3.0,  currency: 'MC', amount: 250,  tier: 'epic',      label: { pl: '250 MC', en: '250 MC', es: '250 MC' } },
        { weight: 0.8,  currency: 'MC', amount: 600,  tier: 'legendary', label: { pl: '600 MC', en: '600 MC', es: '600 MC' } },
        { weight: 0.2,  currency: 'MC', amount: 2200, tier: 'mythic',    label: { pl: 'JACKPOT 2 200 MC', en: 'JACKPOT 2,200 MC', es: 'PREMIO 2.200 MC' } }
      ]
    },
    {
      id: 'scratch_silver',
      currency: 'MC',
      price: 250,
      minLevel: 1,
      foilColor: '#64748b',
      accent: '#cbd5e1',
      name: { pl: 'Zdrapka Srebrna', en: 'Silver Scratch', es: 'Rasca Plata' },
      outcomes: [
        { weight: 46.0, currency: 'MC', amount: 0,    tier: 'miss',      label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { weight: 24.0, currency: 'MC', amount: 150,  tier: 'common',    label: { pl: '150 MC', en: '150 MC', es: '150 MC' } },
        { weight: 16.0, currency: 'MC', amount: 320,  tier: 'uncommon',  label: { pl: '320 MC', en: '320 MC', es: '320 MC' } },
        { weight: 8.5,  currency: 'MC', amount: 600,  tier: 'rare',      label: { pl: '600 MC', en: '600 MC', es: '600 MC' } },
        { weight: 4.0,  currency: 'MC', amount: 1200, tier: 'epic',      label: { pl: '1 200 MC', en: '1,200 MC', es: '1.200 MC' } },
        { weight: 1.2,  currency: 'MC', amount: 2000, tier: 'legendary', label: { pl: '2 000 MC', en: '2,000 MC', es: '2.000 MC' } },
        { weight: 0.3,  currency: 'MC', amount: 3500, tier: 'mythic',    label: { pl: 'JACKPOT 3 500 MC', en: 'JACKPOT 3,500 MC', es: 'PREMIO 3.500 MC' } }
      ]
    },
    {
      id: 'scratch_crystal',
      currency: 'CR',
      price: 3,
      minLevel: 1,
      foilColor: '#0284c7',
      accent: '#38bdf8',
      name: { pl: 'Zdrapka Kryształowa', en: 'Crystal Scratch', es: 'Rasca Cristal' },
      outcomes: [
        { weight: 45.0, currency: 'CR', amount: 0,  tier: 'miss',      label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { weight: 25.0, currency: 'CR', amount: 2,  tier: 'common',    label: { pl: '2 CR', en: '2 CR', es: '2 CR' } },
        { weight: 16.0, currency: 'CR', amount: 4,  tier: 'uncommon',  label: { pl: '4 CR', en: '4 CR', es: '4 CR' } },
        { weight: 8.5,  currency: 'CR', amount: 7,  tier: 'rare',      label: { pl: '7 CR', en: '7 CR', es: '7 CR' } },
        { weight: 4.0,  currency: 'CR', amount: 12, tier: 'epic',      label: { pl: '12 CR', en: '12 CR', es: '12 CR' } },
        { weight: 1.2,  currency: 'NV', amount: 1,  tier: 'legendary', label: { pl: '1 Rdzeń Nova', en: '1 Nova Core', es: '1 Núcleo Nova' } },
        { weight: 0.3,  currency: 'NV', amount: 4,  tier: 'mythic',    label: { pl: 'JACKPOT 4 NV', en: 'JACKPOT 4 NV', es: 'PREMIO 4 NV' } }
      ]
    },
    {
      id: 'scratch_seasonal',
      currency: 'ST',
      price: 2,
      minLevel: 1,
      seasonal: true,
      foilColor: '#059669',
      accent: '#34d399',
      name: { pl: 'Zdrapka Sezonowa', en: 'Seasonal Scratch', es: 'Rasca de Temporada' },
      outcomes: [
        { weight: 42.0, currency: 'MC', amount: 0,   tier: 'miss',      label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { weight: 26.0, currency: 'MC', amount: 120, tier: 'common',    label: { pl: '120 MC', en: '120 MC', es: '120 MC' } },
        { weight: 18.0, currency: 'MC', amount: 240, tier: 'uncommon',  label: { pl: '240 MC', en: '240 MC', es: '240 MC' } },
        { weight: 9.0,  currency: 'MC', amount: 450, tier: 'rare',      label: { pl: '450 MC', en: '450 MC', es: '450 MC' } },
        { weight: 4.0,  currency: 'CR', amount: 4,   tier: 'epic',      label: { pl: '4 CR', en: '4 CR', es: '4 CR' } },
        { weight: 1.0,  currency: 'CR', amount: 10,  tier: 'mythic',    label: { pl: 'JACKPOT 10 CR', en: 'JACKPOT 10 CR', es: 'PREMIO 10 CR' } }
      ]
    }
  ];

  // --- 9. RECEPTURY KUŹNI WALUT (TRANSMUTACJA + KANTOR) ---
  const FORGE_RECIPES = {
    transmute: [
      {
        id: 'tr_mc_cr',
        fromCurrency: 'MC',
        fromAmount: 150,
        toCurrency: 'CR',
        toAmount: 1,
        baseChancePct: 55,       // EV = 0.55 * 250 / 150 = 91.7%
        failShards: 8,
        stabilizerCostSh: 18,
        stabilizerBonusPct: 15,  // 70% po użyciu stabilizatora za jednokierunkowe SH
        xp: 14
      },
      {
        id: 'tr_cr_nv',
        fromCurrency: 'CR',
        fromAmount: 12,
        toCurrency: 'NV',
        toAmount: 1,
        baseChancePct: 55,       // EV = 0.55 * 5000 / 3000 = 91.7%
        failShards: 35,
        stabilizerCostSh: 65,
        stabilizerBonusPct: 15,
        xp: 55
      },
      {
        id: 'tr_mc_nv',
        fromCurrency: 'MC',
        fromAmount: 1250,
        toCurrency: 'NV',
        toAmount: 1,
        baseChancePct: 23,       // EV = 0.23 * 5000 / 1250 = 92.0%
        failShards: 22,
        stabilizerCostSh: 45,
        stabilizerBonusPct: 7,
        xp: 45
      }
    ],
    exchange: [
      {
        id: 'ex_mc_cr',
        fromCurrency: 'MC',
        fromAmount: 295,         // 100% pewne (marża ~15%)
        toCurrency: 'CR',
        toAmount: 1,
        xp: 10
      },
      {
        id: 'ex_cr_nv',
        fromCurrency: 'CR',
        fromAmount: 24,          // 100% pewne (marża ~16.7%)
        toCurrency: 'NV',
        toAmount: 1,
        xp: 40
      }
    ]
  };

  // --- 10. PROFILE SEZONOWE (MAPOWANIE 213 MOTYWÓW Z /motywy.js) ---
  const SEASON_PROFILES = {
    winter: {
      id: 'winter',
      accent: '#f87171',
      secondary: '#fde047',
      fx: 'snow',
      name: { pl: 'Zimowy Sejf', en: 'Winter Vault', es: 'Bóveda Invernal' }
    },
    celebration: {
      id: 'celebration',
      accent: '#fbbf24',
      secondary: '#c084fc',
      fx: 'fireworks',
      name: { pl: 'Edycja Jubileuszowa', en: 'Celebration Edition', es: 'Edición de Celebración' }
    },
    dark: {
      id: 'dark',
      accent: '#f97316',
      secondary: '#a855f7',
      fx: 'sparks',
      name: { pl: 'Mroczny Sejf', en: 'Shadow Vault', es: 'Bóveda Sombría' }
    },
    cyber: {
      id: 'cyber',
      accent: '#22d3ee',
      secondary: '#ec4899',
      fx: 'matrix',
      name: { pl: 'Protokół Cyber', en: 'Cyber Protocol', es: 'Protocolo Cyber' }
    },
    spring: {
      id: 'spring',
      accent: '#f472b6',
      secondary: '#34d399',
      fx: 'confetti',
      name: { pl: 'Event Specjalny', en: 'Special Event', es: 'Evento Especial' }
    }
  };

  function resolveSeasonProfile(seasonKey) {
    const k = String(seasonKey || '').toLowerCase().trim();
    if (!k) return null;
    if (/swiet|mikolaj|zim|choink|snieg|wigil/.test(k)) return SEASON_PROFILES.winter;
    if (/sylwest|urodzin|karnawal|nowy-rok|fajerwerk|jubileusz/.test(k)) return SEASON_PROFILES.celebration;
    if (/halloween|piatek-13|horror|noir|mrok|wampir/.test(k)) return SEASON_PROFILES.dark;
    if (/matrix|program|cyber|gameboy|star-wars|google|retro|komput|tech/.test(k)) return SEASON_PROFILES.cyber;
    return SEASON_PROFILES.spring;
  }

  // --- 11. HELPERY I REJESTRACJA NOWYCH POZYCJI W PRZYSZŁOŚCI ---
  function getItem(id) {
    return ITEM_MAP.get(id) || null;
  }

  function getItemsByRarity(rarityId, filterFn) {
    return ITEMS.filter((it) => it.rarity === rarityId && (typeof filterFn !== 'function' || filterFn(it)));
  }

  function getCase(id) {
    return CASES.find((c) => c.id === id) || null;
  }

  function getPack(id) {
    return PACKS.find((p) => p.id === id) || null;
  }

  function getScratch(id) {
    return SCRATCH_CARDS.find((s) => s.id === id) || null;
  }

  function getCurrencyRateMc(currencyId) {
    const c = CURRENCIES[currencyId];
    return c ? Number(c.rateMc) || 0 : 0;
  }

  function getCurrencyRatesMap() {
    const map = {};
    CURRENCY_ORDER.forEach((code) => {
      map[code] = CURRENCIES[code].rateMc;
    });
    return map;
  }

  function resolvePoolWithItems(pool) {
    return (Array.isArray(pool) ? pool : [])
      .map((entry) => {
        const item = getItem(entry.itemId);
        return item ? { ...entry, item } : null;
      })
      .filter(Boolean);
  }

  function registerItem(itemDef) {
    if (!itemDef || !itemDef.id || ITEM_MAP.has(itemDef.id)) return false;
    ITEMS.push(itemDef);
    ITEM_MAP.set(itemDef.id, itemDef);
    return true;
  }

  function registerCase(caseDef) {
    if (!caseDef || !caseDef.id || CASES.some((c) => c.id === caseDef.id)) return false;
    CASES.push(caseDef);
    return true;
  }

  function registerPack(packDef) {
    if (!packDef || !packDef.id || PACKS.some((p) => p.id === packDef.id)) return false;
    PACKS.push(packDef);
    return true;
  }

  function registerScratch(scratchDef) {
    if (!scratchDef || !scratchDef.id || SCRATCH_CARDS.some((s) => s.id === scratchDef.id)) return false;
    SCRATCH_CARDS.push(scratchDef);
    return true;
  }

  // Pełny audyt matematyczny RTP dla wszystkich skrzynek, paczek i zdrapek
  function auditAllRtp() {
    const Rng = window.VaultModules && window.VaultModules.Rng;
    if (!Rng || typeof Rng.verifyContainerRtp !== 'function') return [];

    const rates = getCurrencyRatesMap();
    const report = [];

    CASES.forEach((c) => {
      const res = Rng.verifyContainerRtp({
        costMc: c.price * getCurrencyRateMc(c.currency),
        pool: resolvePoolWithItems(c.pool),
        currencyRates: rates,
        finishTable: FINISHES,
        rollsPerOpen: 1
      });
      report.push({ type: 'case', id: c.id, ...res });
    });

    PACKS.forEach((p) => {
      const res = Rng.verifyContainerRtp({
        costMc: p.price * getCurrencyRateMc(p.currency),
        pool: resolvePoolWithItems(p.pool),
        currencyRates: rates,
        finishTable: FINISHES,
        rollsPerOpen: p.cardsPerPack
      });
      report.push({ type: 'pack', id: p.id, ...res });
    });

    SCRATCH_CARDS.forEach((s) => {
      const pool = s.outcomes.map((o) => ({
        weight: o.weight,
        currency: o.currency,
        amount: o.amount,
        isCurrency: true
      }));
      const res = Rng.verifyContainerRtp({
        costMc: s.price * getCurrencyRateMc(s.currency),
        pool,
        currencyRates: rates,
        allowFinish: false,
        useFloat: false,
        rollsPerOpen: 1
      });
      report.push({ type: 'scratch', id: s.id, ...res });
    });

    return report;
  }

  window.VaultModules.Catalog = {
    CURRENCIES,
    CURRENCY_ORDER,
    RARITIES,
    RARITY_ORDER,
    FINISHES,
    ECONOMY_CONFIG,
    ITEMS,
    CASES,
    PACKS,
    SCRATCH_CARDS,
    FORGE_RECIPES,
    SEASON_PROFILES,
    resolveSeasonProfile,
    getItem,
    getItemsByRarity,
    getCase,
    getPack,
    getScratch,
    getCurrencyRateMc,
    getCurrencyRatesMap,
    resolvePoolWithItems,
    registerItem,
    registerCase,
    registerPack,
    registerScratch,
    auditAllRtp
  };
})();
