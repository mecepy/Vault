/* ==========================================================================
   MECEPY VAULT v2 — Rozbudowany Katalog (Rudy, Karty Nieruchomości, MEGA)
   Eksport globalny: window.VaultCatalog
   ========================================================================== */
(function () {
  'use strict';

  // --- 1. WALUTY (5-WALUTOWA EKONOMIA BEZ PĘTLI ARBITRAŻOWYCH) ---
  const CURRENCIES = Object.freeze({
    MC: { code: 'MC', color: '#fbbf24', mcRate: 1,    icon: '●', visibleByDefault: true,  spendable: true },
    SH: { code: 'SH', color: '#38bdf8', mcRate: 3,    icon: '◆', visibleByDefault: true,  spendable: true },
    CR: { code: 'CR', color: '#a78bfa', mcRate: 250,  icon: '◈', visibleByDefault: true,  spendable: true },
    NV: { code: 'NV', color: '#f43f5e', mcRate: 5000, icon: '✦', visibleByDefault: true,  spendable: true },
    ST: { code: 'ST', color: '#34d399', mcRate: 400,  icon: '❖', visibleByDefault: false, spendable: true }
  });

  // --- 2. RZADKOŚCI I WYKOŃCZENIA ---
  const RARITIES = Object.freeze({
    common:    { id: 'common',    order: 0, color: '#94a3b8', next: 'uncommon',  contractInput: 5, salvageRatio: 0.24 },
    uncommon:  { id: 'uncommon',  order: 1, color: '#34d399', next: 'rare',      contractInput: 5, salvageRatio: 0.26 },
    rare:      { id: 'rare',      order: 2, color: '#38bdf8', next: 'epic',      contractInput: 5, salvageRatio: 0.28 },
    epic:      { id: 'epic',      order: 3, color: '#c084fc', next: 'legendary', contractInput: 5, salvageRatio: 0.30 },
    legendary: { id: 'legendary', order: 4, color: '#f59e0b', next: 'mythic',    contractInput: 5, salvageRatio: 0.32 },
    mythic:    { id: 'mythic',    order: 5, color: '#f43f5e', next: null,        contractInput: 0, salvageRatio: 0.35 },
    mega:      { id: 'mega',      order: 6, color: '#fde047', next: null,        contractInput: 0, salvageRatio: 0.38 }
  });

  const RARITY_ORDER = Object.freeze(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']);
  const ALL_RARITY_ORDER = Object.freeze(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'mega']);

  const FINISHES = Object.freeze([
    { id: 'standard', weight: 81.5, mult: 1.0,  badgeColor: '#94a3b8' },
    { id: 'foil',     weight: 12.5, mult: 1.35, badgeColor: '#cbd5e1' },
    { id: 'holo',     weight: 4.7,  mult: 1.9,  badgeColor: '#c084fc' },
    { id: 'gold',     weight: 1.3,  mult: 3.0,  badgeColor: '#fbbf24' }
  ]);

  // --- 3. PRZEDMIOTY: 14 LINII RUD I SUROWCÓW × 4 STOPNIE OBRÓBKI + 14 MEGA ---
  const ORE_STAGES = [
    {
      id: 'raw',
      valMult: 1.0,
      rarityShift: 0,
      plPrefix: 'Surowa ruda:',
      enPrefix: 'Raw Ore:',
      esPrefix: 'Mineral bruto:',
      desc: {
        pl: 'Nieoczyszczona bryła wydobyta prosto ze złoża. Wysoka zmienność czystości.',
        en: 'Unrefined chunk straight from the vein. High purity variance.',
        es: 'Bloque sin refinar extraído directamente de la veta.'
      }
    },
    {
      id: 'ingot',
      valMult: 2.15,
      rarityShift: 0,
      plPrefix: 'Sztaba:',
      enPrefix: 'Ingot:',
      esPrefix: 'Lingote:',
      desc: {
        pl: 'Przetopiona sztaba hutnicza z wybitą próbą i zredukowanymi domieszkami.',
        en: 'Smelted foundry bar stamped with purity grade and reduced impurities.',
        es: 'Lingote fundido con sello de pureza e impurezas reducidas.'
      }
    },
    {
      id: 'alloy',
      valMult: 4.6,
      rarityShift: 1,
      plPrefix: 'Stop hutniczy:',
      enPrefix: 'Alloy:',
      esPrefix: 'Aleación:',
      desc: {
        pl: 'Wzmocniony stop przemysłowy o podwyższonej gęstości i wartości rynkowej.',
        en: 'Reinforced industrial alloy with elevated density and market value.',
        es: 'Aleación industrial reforzada de alta densidad y valor.'
      }
    },
    {
      id: 'crystal',
      valMult: 10.2,
      rarityShift: 2,
      plPrefix: 'Kryształ:',
      enPrefix: 'Crystal:',
      esPrefix: 'Cristal:',
      desc: {
        pl: 'Perfekcyjnie skrystalizowany okaz laboratoryjny — najwyższy stopień obróbki.',
        en: 'Lab-grade crystallized specimen — peak refinement stage.',
        es: 'Espécimen cristalizado de laboratorio — máximo refinado.'
      }
    }
  ];

  const ORE_LINES = [
    { id: 'coal',      tier: 0, baseMc: 14,    palette: ['#64748b', '#1e293b'], icon: '◆', name: { pl: 'Węgiel',    en: 'Coal',      es: 'Carbón' },     megaName: { pl: 'Monolit Antracytu',      en: 'Anthracite Monolith',    es: 'Monolito de Antracita' } },
    { id: 'copper',    tier: 0, baseMc: 20,    palette: ['#f97316', '#7c2d12'], icon: '◆', name: { pl: 'Miedź',     en: 'Copper',    es: 'Cobre' },      megaName: { pl: 'Rdzeń Czystej Miedzi',   en: 'Pure Copper Core',       es: 'Núcleo de Cobre Puro' } },
    { id: 'tin',       tier: 0, baseMc: 26,    palette: ['#cbd5e1', '#475569'], icon: '◆', name: { pl: 'Cyna',      en: 'Tin',       es: 'Estaño' },     megaName: { pl: 'Blok Suwerennej Cyny',   en: 'Sovereign Tin Block',    es: 'Bloque de Estaño' } },
    { id: 'iron',      tier: 1, baseMc: 38,    palette: ['#94a3b8', '#334155'], icon: '◆', name: { pl: 'Żelazo',    en: 'Iron',      es: 'Hierro' },     megaName: { pl: 'Kowalny Bastion Żelaza', en: 'Forged Iron Bastion',    es: 'Bastión de Hierro' } },
    { id: 'silver',    tier: 1, baseMc: 62,    palette: ['#e2e8f0', '#64748b'], icon: '◈', name: { pl: 'Srebro',    en: 'Silver',    es: 'Plata' },      megaName: { pl: 'Skarbiec Srebra 999',    en: '999 Silver Bullion',     es: 'Tesoro de Plata 999' } },
    { id: 'cobalt',    tier: 1, baseMc: 95,    palette: ['#3b82f6', '#1e3a8a'], icon: '◈', name: { pl: 'Kobalt',    en: 'Cobalt',    es: 'Cobalto' },    megaName: { pl: 'Błękitny Rdzeń Kobaltu', en: 'Azure Cobalt Core',      es: 'Núcleo de Cobalto' } },
    { id: 'gold',      tier: 2, baseMc: 155,   palette: ['#fbbf24', '#92400e'], icon: '◈', name: { pl: 'Złoto',     en: 'Gold',      es: 'Oro' },        megaName: { pl: 'Królewska Rezerwa Złota', en: 'Royal Gold Reserve',    es: 'Reserva Real de Oro' } },
    { id: 'titanium',  tier: 2, baseMc: 240,   palette: ['#38bdf8', '#0c4a6e'], icon: '◈', name: { pl: 'Tytan',     en: 'Titanium',  es: 'Titanio' },    megaName: { pl: 'Pancerz Tytanowy Alfa',  en: 'Alpha Titanium Core',    es: 'Núcleo de Titanio' } },
    { id: 'platinum',  tier: 2, baseMc: 380,   palette: ['#f8fafc', '#64748b'], icon: '❖', name: { pl: 'Platyna',   en: 'Platinum',  es: 'Platino' },    megaName: { pl: 'Korona Platynowa',       en: 'Platinum Crown',         es: 'Corona de Platino' } },
    { id: 'uranium',   tier: 3, baseMc: 620,   palette: ['#4ade80', '#14532d'], icon: '❖', name: { pl: 'Uran',      en: 'Uranium',   es: 'Uranio' },     megaName: { pl: 'Ogniwo Izotopu U-235',   en: 'U-235 Isotope Cell',     es: 'Celda de Uranio U-235' } },
    { id: 'emerald',   tier: 3, baseMc: 960,   palette: ['#10b981', '#064e3b'], icon: '❖', name: { pl: 'Szmaragd',  en: 'Emerald',   es: 'Esmeralda' },  megaName: { pl: 'Serce Szmaragdu',        en: 'Heart of Emerald',       es: 'Corazón Esmeralda' } },
    { id: 'ruby',      tier: 3, baseMc: 1450,  palette: ['#fb7185', '#881337'], icon: '★', name: { pl: 'Rubin',     en: 'Ruby',      es: 'Rubí' },       megaName: { pl: 'Krwawy Rubin Cesarski',  en: 'Imperial Crimson Ruby',  es: 'Rubí Imperial' } },
    { id: 'diamond',   tier: 4, baseMc: 2400,  palette: ['#67e8f9', '#155e75'], icon: '★', name: { pl: 'Diament',   en: 'Diamond',   es: 'Diamante' },   megaName: { pl: 'Brylant Koh-i-Vault',    en: 'Koh-i-Vault Brilliant',  es: 'Brillante Supremo' } },
    { id: 'meteorite', tier: 4, baseMc: 4200,  palette: ['#e879f9', '#4c1d95'], icon: '★', name: { pl: 'Meteoryt',  en: 'Meteorite', es: 'Meteorito' },  megaName: { pl: 'Odłamek Gwiazdy Nova',   en: 'Nova Star Fragment',     es: 'Fragmento Estelar Nova' } }
  ];

  // --- 4. KARTY: 10 LINII NIERUCHOMOŚCI I FIRM × 5 OBIEKTÓW + 10 MEGA ---
  const PROPERTY_LINES = [
    {
      id: 'kiosk_line',
      sector: 'retail',
      artType: 'kiosk',
      palette: ['#38bdf8', '#1e3a8a'],
      name: { pl: 'Kioski i Handel', en: 'Kiosks & Retail', es: 'Quioscos y Comercio' },
      megaName: { pl: 'Galeria Handlowa „Centrum”', en: 'Grand Central Mall', es: 'Centro Comercial Central' },
      megaDesc: { pl: 'Kompletna sieć handlowa łącząca wszystkie punkty detaliczne w jeden megakompleks.', en: 'Complete retail network fused into a flagship shopping center.', es: 'Red comercial completa fusionada en un gran centro.' },
      cards: [
        { slug: 'corner',   rarity: 'common',    mc: 24,  rent: 4,   prestige: 10, name: { pl: 'Kiosk Ruchu „Róg”',       en: 'Corner Newsstand',        es: 'Quiosco de Esquina' } },
        { slug: 'snacks',   rarity: 'common',    mc: 42,  rent: 7,   prestige: 16, name: { pl: 'Budka z Zapiekankami',    en: 'Street Snack Booth',      es: 'Puesto de Bocadillos' } },
        { slug: 'metro',    rarity: 'uncommon',  mc: 88,  rent: 14,  prestige: 28, name: { pl: 'Salonik Prasowy Metro',   en: 'Metro Press Lounge',      es: 'Salón de Prensa Metro' } },
        { slug: 'pavilion', rarity: 'rare',      mc: 185, rent: 30,  prestige: 44, name: { pl: 'Pawilon Handlowy 24/7',   en: '24/7 Retail Pavilion',    es: 'Pabellón 24/7' } },
        { slug: 'chain',    rarity: 'epic',      mc: 420, rent: 68,  prestige: 72, name: { pl: 'Sieć Kiosków „Ekspres”',  en: 'Express Kiosk Chain',     es: 'Cadena Quioscos Express' } }
      ]
    },
    {
      id: 'workshop_line',
      sector: 'craft',
      artType: 'workshop',
      palette: ['#f97316', '#7c2d12'],
      name: { pl: 'Warsztaty i Rzemiosło', en: 'Workshops & Craft', es: 'Talleres y Oficios' },
      megaName: { pl: 'Centrum Serwisowe „Tytan”', en: 'Titan Service Complex', es: 'Complejo Servicio Titán' },
      megaDesc: { pl: 'Połączone zaplecze rzemieślnicze i diagnostyczne z własną lakiernią i odlewnią.', en: 'Unified craft and automotive engineering hub.', es: 'Centro integral de talleres y mecánica avanzada.' },
      cards: [
        { slug: 'garage',   rarity: 'common',    mc: 36,  rent: 6,   prestige: 14, name: { pl: 'Garaż „Pod Kluczem”',     en: 'Backyard Auto Garage',    es: 'Garaje de Barrio' } },
        { slug: 'carpenter',rarity: 'common',    mc: 64,  rent: 11,  prestige: 22, name: { pl: 'Stolarnia Mistrza Jana',  en: 'Master Carpentry Shop',   es: 'Carpintería Artesanal' } },
        { slug: 'vulcan',   rarity: 'uncommon',  mc: 130, rent: 22,  prestige: 35, name: { pl: 'Serwis Opon i Felg Pro',  en: 'Pro Tire & Wheel Shop',   es: 'Taller de Neumáticos' } },
        { slug: 'cnc',      rarity: 'rare',      mc: 280, rent: 46,  prestige: 54, name: { pl: 'Pracownia Obróbki CNC',   en: 'CNC Machining Studio',    es: 'Estudio Mecanizado CNC' } },
        { slug: 'customs',  rarity: 'epic',      mc: 620, rent: 95,  prestige: 84, name: { pl: 'Atelier Tuningu „Apex”',  en: 'Apex Custom Motors',      es: 'Taller Custom Apex' } }
      ]
    },
    {
      id: 'tenement_line',
      sector: 'housing',
      artType: 'tenement',
      palette: ['#fbbf24', '#78350f'],
      name: { pl: 'Kamienice i Osiedla', en: 'Tenements & Housing', es: 'Edificios Residenciales' },
      megaName: { pl: 'Dzielnica Apartamentów „Złota”', en: 'Golden District Estates', es: 'Distrito Residencial Dorado' },
      megaDesc: { pl: 'Cały kwartał prestiżowych kamienic i loftów generujący stabilny kapitał.', en: 'An entire city block of restored townhouses and lofts.', es: 'Una manzana entera de residencias y lofts exclusivos.' },
      cards: [
        { slug: 'studio',   rarity: 'common',    mc: 58,  rent: 10,  prestige: 20, name: { pl: 'Kawalerka w Centrum',     en: 'Downtown Studio Flat',    es: 'Estudio Céntrico' } },
        { slug: 'corner_t', rarity: 'uncommon',  mc: 125, rent: 21,  prestige: 36, name: { pl: 'Kamienica Narożna 1924',  en: '1924 Corner Townhouse',   es: 'Casa Señorial 1924' } },
        { slug: 'lofts',    rarity: 'rare',      mc: 290, rent: 48,  prestige: 58, name: { pl: 'Lofty Starej Przędzalni', en: 'Old Mill Industrial Lofts', es: 'Lofts de la Fábrica' } },
        { slug: 'estate',   rarity: 'epic',      mc: 640, rent: 105, prestige: 88, name: { pl: 'Osiedle Tarasowe „Park”', en: 'Park Terrace Residence',  es: 'Residencial Parque' } },
        { slug: 'penthouse',rarity: 'legendary', mc: 1450,rent: 230, prestige: 135,name: { pl: 'Penthouse Panoramiczny',  en: 'Skyline Penthouse Suite', es: 'Ático Panorámico' } }
      ]
    },
    {
      id: 'hotel_line',
      sector: 'hospitality',
      artType: 'hotel',
      palette: ['#e879f9', '#701a75'],
      name: { pl: 'Hotele i Kurorty', en: 'Hotels & Resorts', es: 'Hoteles y Resorts' },
      megaName: { pl: 'Grand Resort „Imperium”', en: 'Imperium Grand Resort', es: 'Gran Resort Imperium' },
      megaDesc: { pl: 'Pięciogwiazdkowy kompleks wypoczynkowy łączący wszystkie obiekty hotelowe.', en: 'Five-star flagship resort unifying the entire hospitality portfolio.', es: 'Complejo turístico cinco estrellas unificado.' },
      cards: [
        { slug: 'motel',    rarity: 'uncommon',  mc: 110, rent: 18,  prestige: 32, name: { pl: 'Motel „Trasa 94”',        en: 'Route 94 Roadside Motel', es: 'Motel Ruta 94' } },
        { slug: 'boutique', rarity: 'rare',      mc: 250, rent: 42,  prestige: 52, name: { pl: 'Hotel Butikowy „Ametyst”',en: 'Amethyst Boutique Hotel', es: 'Hotel Boutique Amatista' } },
        { slug: 'spa',      rarity: 'rare',      mc: 490, rent: 80,  prestige: 76, name: { pl: 'Kurort Górski & SPA',     en: 'Alpine Thermal & SPA',    es: 'Balneario Alpino SPA' } },
        { slug: 'marina',   rarity: 'epic',      mc: 1100,rent: 175, prestige: 118,name: { pl: 'Hotel Nadmorski „Marina”',en: 'Marina Bay Grand Hotel',  es: 'Hotel Marina Bay' } },
        { slug: 'palace',   rarity: 'legendary', mc: 2450,rent: 390, prestige: 185,name: { pl: 'Pałac Królewski 5★',      en: '5★ Royal Palace Hotel',   es: 'Hotel Palacio Real 5★' } }
      ]
    },
    {
      id: 'office_line',
      sector: 'housing',
      artType: 'office',
      palette: ['#0ea5e9', '#0c4a6e'],
      name: { pl: 'Biurowce i Wieże', en: 'Offices & Towers', es: 'Oficinas y Torres' },
      megaName: { pl: 'Kompleks „Skyline Plaza”', en: 'Skyline Plaza Complex', es: 'Complejo Skyline Plaza' },
      megaDesc: { pl: 'Dominanta finansowej dzielnicy złożona ze szklanych wieżowców klasy A+.', en: 'Class A+ glass skyscraper campus dominating the skyline.', es: 'Campus de rascacielos de cristal clase A+.' },
      cards: [
        { slug: 'cowork',   rarity: 'uncommon',  mc: 165, rent: 27,  prestige: 40, name: { pl: 'Strefa Coworkingowa Hub', en: 'Urban Coworking Hub',     es: 'Espacio Coworking Hub' } },
        { slug: 'glass',    rarity: 'rare',      mc: 390, rent: 64,  prestige: 68, name: { pl: 'Biurowiec „Szklany Kąt”', en: 'Glass Angle Office',      es: 'Edificio Cristal' } },
        { slug: 'park',     rarity: 'epic',      mc: 880, rent: 145, prestige: 105,name: { pl: 'Park Biznesowy „Nord”',   en: 'Nord Business Park',      es: 'Parque Empresarial Nord' } },
        { slug: 'spire',    rarity: 'legendary', mc: 2100,rent: 335, prestige: 168,name: { pl: 'Wieża Korporacyjna 40F',  en: '40F Corporate Spire',     es: 'Torre Corporativa 40F' } },
        { slug: 'apex',     rarity: 'mythic',    mc: 4900,rent: 780, prestige: 275,name: { pl: 'Iglica „Apex One”',       en: 'Apex One Megatower',      es: 'Aguja Apex One' } }
      ]
    },
    {
      id: 'factory_line',
      sector: 'industry',
      artType: 'factory',
      palette: ['#fb923c', '#7c2d12'],
      name: { pl: 'Fabryki i Huty', en: 'Factories & Foundries', es: 'Fábricas y Fundiciones' },
      megaName: { pl: 'Kombinat Przemysłowy „Hefajstos”', en: 'Hephaestus Industrial Works', es: 'Complejo Industrial Hefesto' },
      megaDesc: { pl: 'Zautomatyzowany gigant produkcyjny przetwarzający surowce z całego kraju.', en: 'Automated manufacturing colossus refining national output.', es: 'Coloso industrial totalmente automatizado.' },
      cards: [
        { slug: 'mill',     rarity: 'uncommon',  mc: 220, rent: 36,  prestige: 46, name: { pl: 'Tartak i Hala Logistyki', en: 'Timber & Logistics Hall', es: 'Nave de Logística' } },
        { slug: 'foundry',  rarity: 'rare',      mc: 540, rent: 88,  prestige: 80, name: { pl: 'Odlewnia Metali „Stal”',  en: 'Steelworks Foundry',      es: 'Fundición de Acero' } },
        { slug: 'refinery', rarity: 'epic',      mc: 1250,rent: 200, prestige: 128,name: { pl: 'Rafineria Surowców V4',   en: 'V4 Ore Refinery',         es: 'Refinería Mineral V4' } },
        { slug: 'giga',     rarity: 'legendary', mc: 2950,rent: 470, prestige: 205,name: { pl: 'Gigafabryka Ogniw',       en: 'Battery Gigafactory',     es: 'Gigafábrica de Celdas' } },
        { slug: 'orbital',  rarity: 'mythic',    mc: 6800,rent: 1080,prestige: 340,name: { pl: 'Zakłady Lotnicze „Orzeł”',en: 'Eagle Aerospace Works',   es: 'Planta Aeroespacial' } }
      ]
    },
    {
      id: 'bank_line',
      sector: 'finance',
      artType: 'bank',
      palette: ['#34d399', '#065f46'],
      name: { pl: 'Banki i Skarbce', en: 'Banks & Vaults', es: 'Bancos y Bóvedas' },
      megaName: { pl: 'Rezerwa Federalna „Aurelia”', en: 'Aurelia Reserve Bank', es: 'Reserva Central Aurelia' },
      megaDesc: { pl: 'Najwyższa instytucja finansowa kontrolująca przepływ wszystkich Kredytów.', en: 'Apex banking institution controlling credit liquidity.', es: 'Máxima institución financiera y bóveda soberana.' },
      cards: [
        { slug: 'coop',     rarity: 'rare',      mc: 450,  rent: 74,   prestige: 74,  name: { pl: 'Kasa Oszczędnościowa',    en: 'Local Credit Union',      es: 'Caja de Ahorros Local' } },
        { slug: 'branch',   rarity: 'rare',      mc: 920,  rent: 150,  prestige: 110, name: { pl: 'Bank Komercyjny „Kredyt”',en: 'Credit Commercial Bank',  es: 'Banco Comercial Crédito' } },
        { slug: 'vault',    rarity: 'epic',      mc: 2150, rent: 345,  prestige: 172, name: { pl: 'Skarbiec Depozytowy 24',  en: 'Vault 24 Bullion Bank',   es: 'Bóveda de Depósitos 24' } },
        { slug: 'invest',   rarity: 'legendary', mc: 4800, rent: 760,  prestige: 270, name: { pl: 'Bank Inwestycyjny „Meridian”', en: 'Meridian Investment Bank', es: 'Banco Inversión Meridian' } },
        { slug: 'mint',     rarity: 'mythic',    mc: 11200,rent: 1780, prestige: 430, name: { pl: 'Mennica Suwerenna',       en: 'Sovereign National Mint', es: 'Casa de la Moneda Real' } }
      ]
    },
    {
      id: 'tech_line',
      sector: 'tech',
      artType: 'tech',
      palette: ['#22d3ee', '#164e63'],
      name: { pl: 'Firmy Technologiczne', en: 'Tech Companies', es: 'Empresas Tech' },
      megaName: { pl: 'Kampus Kwantowy „Nexus”', en: 'Nexus Quantum Campus', es: 'Campus Cuántico Nexus' },
      megaDesc: { pl: 'Zintegrowane imperium serwerowni, chipów i badań nad sztuczną inteligencją.', en: 'Integrated empire of silicon foundries, data centers, and AI.', es: 'Imperio integrado de chips, datos e IA.' },
      cards: [
        { slug: 'studio',   rarity: 'rare',      mc: 650,  rent: 105,  prestige: 92,  name: { pl: 'Software House „BitLab”', en: 'BitLab Software House',   es: 'Estudio BitLab' } },
        { slug: 'cloud',    rarity: 'epic',      mc: 1580, rent: 255,  prestige: 148, name: { pl: 'Serwerownia „Chmura X”',  en: 'Cloud X Data Center',     es: 'Centro de Datos Cloud X' } },
        { slug: 'silicon',  rarity: 'epic',      mc: 3250, rent: 520,  prestige: 220, name: { pl: 'Fabryka Procesorów 2nm',  en: '2nm Silicon Fab',         es: 'Fábrica de Chips 2nm' } },
        { slug: 'robotics', rarity: 'legendary', mc: 7400, rent: 1180, prestige: 350, name: { pl: 'Laboratorium Robotyki',   en: 'Autonomous Robotics Lab', es: 'Laboratorio Robótica' } },
        { slug: 'quantum',  rarity: 'mythic',    mc: 16500,rent: 2640, prestige: 560, name: { pl: 'Instytut Kwantowy „Q-9”', en: 'Q-9 Quantum Institute',   es: 'Instituto Cuántico Q-9' } }
      ]
    },
    {
      id: 'holding_line',
      sector: 'holding',
      artType: 'holding',
      palette: ['#a855f7', '#3b0764'],
      name: { pl: 'Holdingi i Grupy Kapitałowe', en: 'Holdings & Syndicates', es: 'Holdings y Consorcios' },
      megaName: { pl: 'Globalny Syndykat „Omnia”', en: 'Omnia Global Syndicate', es: 'Sindicato Global Omnia' },
      megaDesc: { pl: 'Ponadnarodowy holding kontrolujący kluczowe sektory gospodarki.', en: 'Multinational holding spanning finance, energy, and trade.', es: 'Holding multinacional de energía, comercio y finanzas.' },
      cards: [
        { slug: 'logistics',rarity: 'epic',      mc: 1850, rent: 295,  prestige: 162, name: { pl: 'Grupa Transportowa „Vektor”', en: 'Vektor Freight Group',   es: 'Grupo Logístico Vektor' } },
        { slug: 'energy',   rarity: 'epic',      mc: 3900, rent: 620,  prestige: 245, name: { pl: 'Koncern Energetyczny „Helios”', en: 'Helios Energy Corp',    es: 'Corporación Helios' } },
        { slug: 'exchange', rarity: 'legendary', mc: 8600, rent: 1380, prestige: 390, name: { pl: 'Giełda Papierów „Atlas”', en: 'Atlas Stock Exchange',    es: 'Bolsa de Valores Atlas' } },
        { slug: 'maritime', rarity: 'legendary', mc: 14800,rent: 2360, prestige: 520, name: { pl: 'Flota Kontenerowa „Neptun”', en: 'Neptune Maritime Line', es: 'Flota Marítima Neptuno' } },
        { slug: 'sovereign',rarity: 'mythic',    mc: 28000,rent: 4480, prestige: 780, name: { pl: 'Fundusz Suwerenny „Zenit”', en: 'Zenith Sovereign Fund', es: 'Fondo Soberano Cenit' } }
      ]
    },
    {
      id: 'metropolis_line',
      sector: 'holding',
      artType: 'mega_estate',
      palette: ['#f43f5e', '#881337'],
      name: { pl: 'Symbole Metropolii', en: 'Metropolis Landmarks', es: 'Iconos de la Metrópoli' },
      megaName: { pl: 'Cytadela Metropolii „Mecepy Prime”', en: 'Mecepy Prime Citadel', es: 'Ciudadela Mecepy Prime' },
      megaDesc: { pl: 'Absolutny szczyt rynku nieruchomości — prywatne miasto w sercu metropolii.', en: 'The pinnacle of real estate — a sovereign skyline district.', es: 'La cúspide inmobiliaria — una ciudadela privada.' },
      cards: [
        { slug: 'arena',    rarity: 'epic',      mc: 2900, rent: 465,  prestige: 210, name: { pl: 'Stadion Narodowy Arena',  en: 'National Grand Arena',    es: 'Estadio Nacional Arena' } },
        { slug: 'airport',  rarity: 'legendary', mc: 6800, rent: 1090, prestige: 340, name: { pl: 'Port Lotniczy „Hub-1”',   en: 'Hub-1 International Airport', es: 'Aeropuerto Hub-1' } },
        { slug: 'seaport',  rarity: 'legendary', mc: 13500,rent: 2160, prestige: 495, name: { pl: 'Terminal Głębokowodny',   en: 'Deepwater Megaport',      es: 'Megapuerto Oceánico' } },
        { slug: 'island',   rarity: 'mythic',    mc: 26500,rent: 4240, prestige: 740, name: { pl: 'Prywatna Wyspa „Sol”',    en: 'Sol Private Island',      es: 'Isla Privada Sol' } },
        { slug: 'spaceport',rarity: 'mythic',    mc: 48000,rent: 7680, prestige: 1100,name: { pl: 'Kosmodrom Orbitalny',     en: 'Orbital Launchport',      es: 'Puerto Orbital' } }
      ]
    }
  ];

  // --- KOMPILACJA KATALOGU (ITEMS + CARDS + MEGA FUSIONS) ---
  const ITEMS = [];
  const ITEMS_BY_ID = Object.create(null);
  const MEGA_FUSIONS = [];
  const LINES = [];

  function mcToBestCurrency(mc) {
    if (mc >= 15000) return { sellCurrency: 'NV', baseValue: Math.max(1, Math.round(mc / CURRENCIES.NV.mcRate)) };
    if (mc >= 1200)  return { sellCurrency: 'CR', baseValue: Math.max(1, Math.round(mc / CURRENCIES.CR.mcRate)) };
    return { sellCurrency: 'MC', baseValue: Math.max(1, Math.round(mc)) };
  }

  function registerEntry(obj) {
    ITEMS.push(obj);
    ITEMS_BY_ID[obj.id] = obj;
    return obj;
  }

  // 1) Kompilacja 14 linii rud (56 regularnych + 14 MEGA = 70)
  ORE_LINES.forEach((line) => {
    const reqIds = [];
    let sumMc = 0;

    LINES.push({
      id: line.id,
      kind: 'item',
      name: line.name,
      palette: line.palette
    });

    ORE_STAGES.forEach((st) => {
      const rIdx = Math.min(RARITY_ORDER.length - 1, line.tier + st.rarityShift);
      const rarity = RARITY_ORDER[rIdx];
      const rawMc = Math.round(line.baseMc * st.valMult);
      const pricing = mcToBestCurrency(rawMc);
      const itemId = `ore_${line.id}_${st.id}`;
      reqIds.push(itemId);
      sumMc += rawMc;

      registerEntry({
        id: itemId,
        kind: 'item',
        line: line.id,
        lineName: line.name,
        stage: st.id,
        artType: st.id,
        rarity,
        setId: `set_ore_${line.id}`,
        icon: line.icon,
        palette: line.palette,
        baseValue: pricing.baseValue,
        sellCurrency: pricing.sellCurrency,
        baseMc: rawMc,
        salvageShards: Math.max(2, Math.round((rawMc * RARITIES[rarity].salvageRatio) / CURRENCIES.SH.mcRate)),
        isMega: false,
        name: {
          pl: `${st.plPrefix} ${line.name.pl}`,
          en: `${st.enPrefix} ${line.name.en}`,
          es: `${st.esPrefix} ${line.name.es}`
        },
        desc: st.desc
      });
    });

    // Megaprzedmiot z fuzji wszystkich 4 stopni obróbki danej rudy
    const megaMc = Math.round(sumMc * 1.95);
    const megaPricing = mcToBestCurrency(megaMc);
    const megaId = `mega_ore_${line.id}`;

    registerEntry({
      id: megaId,
      kind: 'item',
      line: line.id,
      lineName: line.name,
      stage: 'mega_ore',
      artType: 'mega_ore',
      rarity: 'mega',
      setId: `set_ore_${line.id}`,
      icon: '★',
      palette: line.palette,
      baseValue: megaPricing.baseValue,
      sellCurrency: megaPricing.sellCurrency,
      baseMc: megaMc,
      salvageShards: Math.max(20, Math.round((megaMc * RARITIES.mega.salvageRatio) / CURRENCIES.SH.mcRate)),
      isMega: true,
      name: line.megaName,
      desc: {
        pl: `Unikalny Megaprzedmiot powstały z fuzji wszystkich 4 stopni obróbki linii: ${line.name.pl}. Możesz go ulepszyć w Upgraderze.`,
        en: `Unique MEGA specimen forged from all 4 processing stages of ${line.name.en}. Eligible for Upgrader.`,
        es: `Espécimen MEGA único creado al fusionar las 4 etapas de ${line.name.es}.`
      }
    });

    MEGA_FUSIONS.push({
      id: `fuse_${line.id}`,
      kind: 'item',
      line: line.id,
      name: line.megaName,
      lineName: line.name,
      palette: line.palette,
      requiredItemIds: reqIds,
      outputItemId: megaId,
      outputMc: megaMc
    });
  });

  // 2) Kompilacja 10 linii nieruchomości i firm (50 regularnych + 10 MEGA = 60)
  PROPERTY_LINES.forEach((line) => {
    const reqIds = [];
    let sumMc = 0;

    LINES.push({
      id: line.id,
      kind: 'card',
      sector: line.sector,
      name: line.name,
      palette: line.palette
    });

    line.cards.forEach((c) => {
      const pricing = mcToBestCurrency(c.mc);
      const cardId = `card_${line.id}_${c.slug}`;
      reqIds.push(cardId);
      sumMc += c.mc;

      registerEntry({
        id: cardId,
        kind: 'card',
        line: line.id,
        lineName: line.name,
        sector: line.sector,
        artType: line.artType,
        rarity: c.rarity,
        setId: `set_card_${line.id}`,
        icon: '♠',
        palette: line.palette,
        baseValue: pricing.baseValue,
        sellCurrency: pricing.sellCurrency,
        baseMc: c.mc,
        salvageShards: Math.max(3, Math.round((c.mc * RARITIES[c.rarity].salvageRatio) / CURRENCIES.SH.mcRate)),
        cardStats: { rent: c.rent, prestige: c.prestige },
        isMega: false,
        name: c.name,
        desc: {
          pl: `Karta z serii „${line.name.pl}”. Czynsz szacowany: ${c.rent} MC • Prestiż: ${c.prestige}.`,
          en: `Asset card from "${line.name.en}". Est. rent: ${c.rent} MC • Prestige: ${c.prestige}.`,
          es: `Carta de la serie "${line.name.es}". Alquiler: ${c.rent} MC • Prestigio: ${c.prestige}.`
        }
      });
    });

    const megaMc = Math.round(sumMc * 2.05);
    const megaPricing = mcToBestCurrency(megaMc);
    const megaId = `mega_card_${line.id}`;
    const totalRent = line.cards.reduce((s, c) => s + c.rent, 0);
    const totalPrestige = line.cards.reduce((s, c) => s + c.prestige, 0);

    registerEntry({
      id: megaId,
      kind: 'card',
      line: line.id,
      lineName: line.name,
      sector: 'mega_estate',
      artType: 'mega_estate',
      rarity: 'mega',
      setId: `set_card_${line.id}`,
      icon: '♛',
      palette: line.palette,
      baseValue: megaPricing.baseValue,
      sellCurrency: megaPricing.sellCurrency,
      baseMc: megaMc,
      salvageShards: Math.max(30, Math.round((megaMc * RARITIES.mega.salvageRatio) / CURRENCIES.SH.mcRate)),
      cardStats: { rent: Math.round(totalRent * 2.2), prestige: Math.round(totalPrestige * 1.8) },
      isMega: true,
      name: line.megaName,
      desc: line.megaDesc
    });

    MEGA_FUSIONS.push({
      id: `fuse_${line.id}`,
      kind: 'card',
      line: line.id,
      name: line.megaName,
      lineName: line.name,
      palette: line.palette,
      requiredItemIds: reqIds,
      outputItemId: megaId,
      outputMc: megaMc
    });
  });

  // Pomocnik budowania puli dla skrzynek i paczek
  function makePool(pairs) {
    return pairs
      .filter(([id]) => Boolean(ITEMS_BY_ID[id]))
      .map(([itemId, weight]) => ({ itemId, weight }));
  }

  // --- 5. 16 SKRZYNEK Z RUDAMI I SUROWCAMI ---
  const CASES = Object.freeze([
    {
      id: 'case_mine',
      name: { pl: 'Skrzynia Kopalniana', en: 'Mining Shaft Case', es: 'Caja Minera' },
      currency: 'MC', price: 45, minLevel: 1, accent: '#94a3b8', icon: '⛏',
      pool: makePool([
        ['ore_coal_raw', 32], ['ore_copper_raw', 26], ['ore_tin_raw', 20],
        ['ore_coal_ingot', 11], ['ore_copper_ingot', 6.5], ['ore_tin_ingot', 3.2],
        ['ore_coal_alloy', 1.0], ['ore_copper_alloy', 0.3]
      ])
    },
    {
      id: 'case_foundry',
      name: { pl: 'Skrzynia Hutnicza', en: 'Foundry Case', es: 'Caja de Fundición' },
      currency: 'MC', price: 110, minLevel: 1, accent: '#f97316', icon: '⚒',
      pool: makePool([
        ['ore_copper_ingot', 26], ['ore_tin_ingot', 22], ['ore_iron_raw', 22],
        ['ore_iron_ingot', 14], ['ore_silver_raw', 9], ['ore_copper_alloy', 4.5],
        ['ore_iron_alloy', 1.9], ['ore_silver_ingot', 0.6]
      ])
    },
    {
      id: 'case_smith',
      name: { pl: 'Skrzynia Kowala', en: 'Blacksmith Case', es: 'Caja del Herrero' },
      currency: 'MC', price: 240, minLevel: 2, accent: '#3b82f6', icon: '◆',
      pool: makePool([
        ['ore_iron_ingot', 27], ['ore_silver_raw', 23], ['ore_cobalt_raw', 20],
        ['ore_silver_ingot', 13], ['ore_iron_alloy', 9], ['ore_cobalt_ingot', 5.2],
        ['ore_silver_alloy', 2.1], ['ore_iron_crystal', 0.7]
      ])
    },
    {
      id: 'case_goldsmith',
      name: { pl: 'Skrzynia Złotnika', en: 'Goldsmith Case', es: 'Caja de Orfebre' },
      currency: 'MC', price: 480, minLevel: 3, accent: '#fbbf24', icon: '◈',
      pool: makePool([
        ['ore_silver_ingot', 26], ['ore_cobalt_ingot', 24], ['ore_gold_raw', 22],
        ['ore_gold_ingot', 14], ['ore_cobalt_alloy', 8], ['ore_gold_alloy', 4.1],
        ['ore_silver_crystal', 1.4], ['ore_gold_crystal', 0.5]
      ])
    },
    {
      id: 'case_titanium',
      name: { pl: 'Skrzynia Tytanowa', en: 'Titanium Case', es: 'Caja de Titanio' },
      currency: 'MC', price: 900, minLevel: 4, accent: '#38bdf8', icon: '◈',
      pool: makePool([
        ['ore_gold_ingot', 28], ['ore_titanium_raw', 25], ['ore_cobalt_alloy', 19],
        ['ore_titanium_ingot', 14], ['ore_platinum_raw', 8], ['ore_gold_alloy', 3.8],
        ['ore_titanium_alloy', 1.7], ['ore_titanium_crystal', 0.5]
      ])
    },
    {
      id: 'case_refinery',
      name: { pl: 'Skrzynia Rafineryjna', en: 'Refinery Case', es: 'Caja Refinería' },
      currency: 'MC', price: 1650, minLevel: 5, accent: '#e2e8f0', icon: '❖',
      pool: makePool([
        ['ore_titanium_ingot', 27], ['ore_platinum_raw', 25], ['ore_gold_alloy', 18],
        ['ore_platinum_ingot', 14], ['ore_uranium_raw', 9], ['ore_titanium_alloy', 4.5],
        ['ore_platinum_alloy', 1.9], ['ore_platinum_crystal', 0.6]
      ])
    },
    {
      id: 'case_reactor',
      name: { pl: 'Skrzynia Reaktorowa', en: 'Reactor Core Case', es: 'Caja Reactor' },
      currency: 'MC', price: 2900, minLevel: 6, accent: '#4ade80', icon: '☢',
      pool: makePool([
        ['ore_platinum_ingot', 26], ['ore_uranium_raw', 25], ['ore_titanium_alloy', 19],
        ['ore_uranium_ingot', 15], ['ore_emerald_raw', 8.5], ['ore_platinum_alloy', 4.2],
        ['ore_uranium_alloy', 1.8], ['ore_uranium_crystal', 0.5]
      ])
    },
    {
      id: 'case_jeweler',
      name: { pl: 'Skrzynia Jubilerska', en: 'Jeweler Case', es: 'Caja de Joyero' },
      currency: 'MC', price: 5200, minLevel: 8, accent: '#10b981', icon: '❖',
      pool: makePool([
        ['ore_uranium_ingot', 26], ['ore_emerald_raw', 25], ['ore_ruby_raw', 20],
        ['ore_emerald_ingot', 14], ['ore_gold_crystal', 7.5], ['ore_ruby_ingot', 4.8],
        ['ore_emerald_alloy', 2.0], ['ore_emerald_crystal', 0.7]
      ])
    },
    {
      id: 'case_diamond',
      name: { pl: 'Skrzynia Diamentowa', en: 'Diamond Vault Case', es: 'Caja Diamante' },
      currency: 'CR', price: 18, minLevel: 9, accent: '#67e8f9', icon: '★',
      pool: makePool([
        ['ore_emerald_ingot', 27], ['ore_ruby_raw', 24], ['ore_diamond_raw', 21],
        ['ore_ruby_ingot', 13], ['ore_emerald_alloy', 8], ['ore_diamond_ingot', 4.6],
        ['ore_ruby_alloy', 1.8], ['ore_diamond_alloy', 0.6]
      ])
    },
    {
      id: 'case_crystal_lab',
      name: { pl: 'Skrzynia Krystaliczna', en: 'Crystal Lab Case', es: 'Caja de Cristales' },
      currency: 'CR', price: 36, minLevel: 11, accent: '#c084fc', icon: '✦',
      pool: makePool([
        ['ore_coal_crystal', 16], ['ore_copper_crystal', 16], ['ore_iron_crystal', 16],
        ['ore_silver_crystal', 15], ['ore_cobalt_crystal', 13], ['ore_gold_crystal', 10],
        ['ore_titanium_crystal', 7], ['ore_platinum_crystal', 4.2], ['ore_uranium_crystal', 2.0],
        ['ore_emerald_crystal', 0.8]
      ])
    },
    {
      id: 'case_meteor',
      name: { pl: 'Skrzynia Meteorytowa', en: 'Meteorite Crater Case', es: 'Caja Meteorito' },
      currency: 'CR', price: 68, minLevel: 13, accent: '#e879f9', icon: '★',
      pool: makePool([
        ['ore_ruby_ingot', 25], ['ore_diamond_raw', 24], ['ore_meteorite_raw', 21],
        ['ore_diamond_ingot', 14], ['ore_ruby_alloy', 8], ['ore_meteorite_ingot', 5.0],
        ['ore_diamond_alloy', 2.2], ['ore_meteorite_alloy', 0.8]
      ])
    },
    {
      id: 'case_master_cut',
      name: { pl: 'Skrzynia Mistrzów Szlifu', en: 'Master Cut Case', es: 'Caja Corte Maestro' },
      currency: 'CR', price: 145, minLevel: 15, accent: '#f59e0b', icon: '♛',
      pool: makePool([
        ['ore_uranium_alloy', 25], ['ore_emerald_alloy', 23], ['ore_ruby_alloy', 19],
        ['ore_uranium_crystal', 14], ['ore_emerald_crystal', 9], ['ore_diamond_alloy', 6],
        ['ore_ruby_crystal', 2.8], ['ore_diamond_crystal', 1.2]
      ])
    },
    {
      id: 'case_nova_core',
      name: { pl: 'Skrzynia Rdzenia Nova', en: 'Nova Core Case', es: 'Caja Núcleo Nova' },
      currency: 'NV', price: 5, minLevel: 17, accent: '#f43f5e', icon: '✦',
      pool: makePool([
        ['ore_diamond_ingot', 24], ['ore_meteorite_ingot', 24], ['ore_emerald_crystal', 18],
        ['ore_diamond_alloy', 15], ['ore_ruby_crystal', 10], ['ore_meteorite_alloy', 5.8],
        ['ore_diamond_crystal', 2.3], ['ore_meteorite_crystal', 0.9]
      ])
    },
    {
      id: 'case_sovereign',
      name: { pl: 'Skrzynia Suwerena', en: 'Sovereign Ore Case', es: 'Caja Soberana' },
      currency: 'NV', price: 12, minLevel: 20, accent: '#fde047', icon: '♛',
      pool: makePool([
        ['ore_ruby_crystal', 28], ['ore_meteorite_alloy', 26], ['ore_diamond_crystal', 24],
        ['ore_meteorite_crystal', 16], ['ore_emerald_crystal', 6]
      ])
    },
    {
      id: 'case_shards_vein',
      name: { pl: 'Skrzynia Złotej Żyły (SH)', en: 'Shard Vein Case (SH)', es: 'Caja Veta de Fragmentos' },
      currency: 'SH', price: 240, minLevel: 3, accent: '#38bdf8', icon: '◆',
      pool: makePool([
        ['ore_silver_ingot', 24], ['ore_gold_raw', 22], ['ore_gold_ingot', 20],
        ['ore_titanium_raw', 16], ['ore_titanium_ingot', 10], ['ore_platinum_raw', 5.5],
        ['ore_gold_alloy', 2.0], ['ore_emerald_raw', 0.5]
      ])
    },
    {
      id: 'case_seasonal_ore',
      name: { pl: 'Skrzynia Sezonowa Złóż', en: 'Seasonal Mineral Case', es: 'Caja Mineral Temporada' },
      currency: 'ST', price: 4, minLevel: 1, accent: '#34d399', icon: '❖', seasonal: true,
      pool: makePool([
        ['ore_gold_ingot', 22], ['ore_titanium_ingot', 22], ['ore_platinum_ingot', 18],
        ['ore_uranium_ingot', 15], ['ore_emerald_raw', 11], ['ore_ruby_raw', 7],
        ['ore_diamond_raw', 3.5], ['ore_meteorite_raw', 1.5]
      ])
    }
  ]);

  // --- 6. 12 PACZEK KART NIERUCHOMOŚCI I FIRM ---
  const PACKS = Object.freeze([
    {
      id: 'pack_local',
      name: { pl: 'Paczka: Lokalny Biznes', en: 'Local Business Pack', es: 'Sobre Negocio Local' },
      currency: 'MC', price: 95, cardsPerPack: 3, minLevel: 1, accent: '#38bdf8', icon: '♠',
      pool: makePool([
        ['card_kiosk_line_corner', 30], ['card_kiosk_line_snacks', 24], ['card_workshop_line_garage', 20],
        ['card_workshop_line_carpenter', 13], ['card_kiosk_line_metro', 8], ['card_kiosk_line_pavilion', 3.8],
        ['card_kiosk_line_chain', 1.2]
      ])
    },
    {
      id: 'pack_craft',
      name: { pl: 'Paczka: Rzemiosło i Domy', en: 'Craft & Housing Pack', es: 'Sobre Oficios y Casas' },
      currency: 'MC', price: 240, cardsPerPack: 3, minLevel: 1, accent: '#f97316', icon: '♠',
      pool: makePool([
        ['card_workshop_line_carpenter', 25], ['card_tenement_line_studio', 24], ['card_workshop_line_vulcan', 19],
        ['card_tenement_line_corner_t', 14], ['card_kiosk_line_pavilion', 9], ['card_workshop_line_cnc', 5.5],
        ['card_tenement_line_lofts', 2.5], ['card_workshop_line_customs', 1.0]
      ])
    },
    {
      id: 'pack_city',
      name: { pl: 'Paczka: Centrum Miasta', en: 'City Center Pack', es: 'Sobre Centro Urbano' },
      currency: 'MC', price: 540, cardsPerPack: 4, minLevel: 2, accent: '#fbbf24', icon: '♦',
      pool: makePool([
        ['card_tenement_line_corner_t', 26], ['card_hotel_line_motel', 24], ['card_office_line_cowork', 19],
        ['card_tenement_line_lofts', 13], ['card_hotel_line_boutique', 9], ['card_kiosk_line_chain', 5.2],
        ['card_tenement_line_estate', 2.8], ['card_tenement_line_penthouse', 1.0]
      ])
    },
    {
      id: 'pack_hospitality',
      name: { pl: 'Paczka: Hotele i Kurorty', en: 'Hospitality Pack', es: 'Sobre Hoteles y SPA' },
      currency: 'MC', price: 1150, cardsPerPack: 4, minLevel: 3, accent: '#e879f9', icon: '♦',
      pool: makePool([
        ['card_hotel_line_motel', 24], ['card_hotel_line_boutique', 25], ['card_office_line_glass', 18],
        ['card_hotel_line_spa', 15], ['card_tenement_line_estate', 10], ['card_hotel_line_marina', 5.5],
        ['card_hotel_line_palace', 2.5]
      ])
    },
    {
      id: 'pack_developer',
      name: { pl: 'Paczka: Deweloper', en: 'Real Estate Developer Pack', es: 'Sobre Promotor' },
      currency: 'MC', price: 2400, cardsPerPack: 4, minLevel: 5, accent: '#0ea5e9', icon: '♣',
      pool: makePool([
        ['card_office_line_glass', 26], ['card_factory_line_mill', 22], ['card_factory_line_foundry', 19],
        ['card_office_line_park', 14], ['card_hotel_line_marina', 9], ['card_factory_line_refinery', 6],
        ['card_office_line_spire', 3.0], ['card_office_line_apex', 1.0]
      ])
    },
    {
      id: 'pack_industry',
      name: { pl: 'Paczka: Przemysł Ciężki', en: 'Heavy Industry Pack', es: 'Sobre Industria Pesada' },
      currency: 'MC', price: 4800, cardsPerPack: 4, minLevel: 6, accent: '#fb923c', icon: '♣',
      pool: makePool([
        ['card_factory_line_foundry', 26], ['card_tech_line_studio', 22], ['card_factory_line_refinery', 20],
        ['card_tech_line_cloud', 14], ['card_holding_line_logistics', 9], ['card_factory_line_giga', 6],
        ['card_factory_line_orbital', 3.0]
      ])
    },
    {
      id: 'pack_banking',
      name: { pl: 'Paczka: Dzielnica Bankowa', en: 'Banking District Pack', es: 'Sobre Distrito Bancario' },
      currency: 'CR', price: 24, cardsPerPack: 4, minLevel: 8, accent: '#34d399', icon: '♛',
      pool: makePool([
        ['card_bank_line_coop', 26], ['card_bank_line_branch', 24], ['card_tech_line_cloud', 18],
        ['card_bank_line_vault', 15], ['card_holding_line_logistics', 9], ['card_bank_line_invest', 5.5],
        ['card_bank_line_mint', 2.5]
      ])
    },
    {
      id: 'pack_silicon',
      name: { pl: 'Paczka: Dolina Technologii', en: 'Silicon Valley Pack', es: 'Sobre Valle Tech' },
      currency: 'CR', price: 54, cardsPerPack: 5, minLevel: 10, accent: '#22d3ee', icon: '♛',
      pool: makePool([
        ['card_tech_line_cloud', 26], ['card_bank_line_vault', 22], ['card_tech_line_silicon', 20],
        ['card_holding_line_energy', 14], ['card_metropolis_line_arena', 9], ['card_tech_line_robotics', 6],
        ['card_tech_line_quantum', 3.0]
      ])
    },
    {
      id: 'pack_billionaire',
      name: { pl: 'Paczka: Portfel Miliardera', en: 'Billionaire Portfolio Pack', es: 'Sobre Multimillonario' },
      currency: 'CR', price: 120, cardsPerPack: 5, minLevel: 12, accent: '#a855f7', icon: '★',
      pool: makePool([
        ['card_holding_line_energy', 25], ['card_bank_line_invest', 23], ['card_metropolis_line_airport', 19],
        ['card_tech_line_robotics', 14], ['card_holding_line_exchange', 10], ['card_holding_line_maritime', 6],
        ['card_holding_line_sovereign', 3.0]
      ])
    },
    {
      id: 'pack_nova_holding',
      name: { pl: 'Paczka: Holdingi Nova', en: 'Nova Holdings Pack', es: 'Sobre Holdings Nova' },
      currency: 'NV', price: 11, cardsPerPack: 5, minLevel: 15, accent: '#f43f5e', icon: '★',
      pool: makePool([
        ['card_holding_line_exchange', 25], ['card_bank_line_mint', 22], ['card_metropolis_line_seaport', 20],
        ['card_tech_line_quantum', 14], ['card_metropolis_line_island', 10], ['card_holding_line_sovereign', 6],
        ['card_metropolis_line_spaceport', 3.0]
      ])
    },
    {
      id: 'pack_shards_estate',
      name: { pl: 'Paczka: Rynek Odłamków (SH)', en: 'Shard Real-Estate Pack (SH)', es: 'Sobre Inmuebles (SH)' },
      currency: 'SH', price: 320, cardsPerPack: 4, minLevel: 4, accent: '#38bdf8', icon: '◆',
      pool: makePool([
        ['card_tenement_line_lofts', 24], ['card_hotel_line_boutique', 22], ['card_office_line_glass', 20],
        ['card_factory_line_foundry', 15], ['card_bank_line_coop', 10], ['card_tenement_line_estate', 6],
        ['card_hotel_line_marina', 3.0]
      ])
    },
    {
      id: 'pack_seasonal_city',
      name: { pl: 'Paczka Sezonowa Metropolii', en: 'Seasonal Metropolis Pack', es: 'Sobre Metrópoli Temporada' },
      currency: 'ST', price: 5, cardsPerPack: 4, minLevel: 1, accent: '#34d399', icon: '❖', seasonal: true,
      pool: makePool([
        ['card_hotel_line_spa', 24], ['card_office_line_park', 22], ['card_bank_line_branch', 19],
        ['card_tech_line_cloud', 15], ['card_bank_line_vault', 10], ['card_metropolis_line_arena', 6.5],
        ['card_metropolis_line_airport', 3.5]
      ])
    }
  ]);

  // --- 7. 10 ZDRAPEK (MATEMATYCZNIE SKALIBROWANE RTP ~90-93%) ---
  const SCRATCH_CARDS = Object.freeze([
    {
      id: 'scratch_bronze',
      name: { pl: 'Zdrapka Miedziana', en: 'Copper Scratch', es: 'Rasca de Cobre' },
      currency: 'MC', price: 30, minLevel: 1, accent: '#f97316', foilColor: '#7c2d12',
      outcomes: [
        { amount: 0,    currency: 'MC', tier: 'miss',      weight: 56,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 25,   currency: 'MC', tier: 'common',    weight: 23,   label: { pl: '25 MC',     en: '25 MC',    es: '25 MC' } },
        { amount: 65,   currency: 'MC', tier: 'uncommon',  weight: 13,   label: { pl: '65 MC',     en: '65 MC',    es: '65 MC' } },
        { amount: 140,  currency: 'MC', tier: 'rare',      weight: 6,    label: { pl: '140 MC',    en: '140 MC',   es: '140 MC' } },
        { amount: 300,  currency: 'MC', tier: 'epic',      weight: 1.7,  label: { pl: '300 MC',    en: '300 MC',   es: '300 MC' } },
        { amount: 900,  currency: 'MC', tier: 'legendary', weight: 0.3,  label: { pl: '900 MC',    en: '900 MC',   es: '900 MC' } }
      ]
    },
    {
      id: 'scratch_silver',
      name: { pl: 'Zdrapka Srebrna', en: 'Silver Scratch', es: 'Rasca de Plata' },
      currency: 'MC', price: 100, minLevel: 1, accent: '#cbd5e1', foilColor: '#475569',
      outcomes: [
        { amount: 0,    currency: 'MC', tier: 'miss',      weight: 55,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 80,   currency: 'MC', tier: 'common',    weight: 24,   label: { pl: '80 MC',     en: '80 MC',    es: '80 MC' } },
        { amount: 210,  currency: 'MC', tier: 'uncommon',  weight: 13,   label: { pl: '210 MC',    en: '210 MC',   es: '210 MC' } },
        { amount: 460,  currency: 'MC', tier: 'rare',      weight: 6,    label: { pl: '460 MC',    en: '460 MC',   es: '460 MC' } },
        { amount: 1050, currency: 'MC', tier: 'epic',      weight: 1.7,  label: { pl: '1 050 MC',  en: '1,050 MC', es: '1 050 MC' } },
        { amount: 3200, currency: 'MC', tier: 'legendary', weight: 0.3,  label: { pl: '3 200 MC',  en: '3,200 MC', es: '3 200 MC' } }
      ]
    },
    {
      id: 'scratch_gold',
      name: { pl: 'Zdrapka Złota Sztaba', en: 'Gold Bullion Scratch', es: 'Rasca Lingote Oro' },
      currency: 'MC', price: 350, minLevel: 2, accent: '#fbbf24', foilColor: '#92400e',
      outcomes: [
        { amount: 0,     currency: 'MC', tier: 'miss',      weight: 56,   label: { pl: 'Pusty los',  en: 'No prize',  es: 'Sin premio' } },
        { amount: 280,   currency: 'MC', tier: 'common',    weight: 23,   label: { pl: '280 MC',     en: '280 MC',    es: '280 MC' } },
        { amount: 720,   currency: 'MC', tier: 'uncommon',  weight: 13,   label: { pl: '720 MC',     en: '720 MC',    es: '720 MC' } },
        { amount: 1600,  currency: 'MC', tier: 'rare',      weight: 6,    label: { pl: '1 600 MC',   en: '1,600 MC',  es: '1 600 MC' } },
        { amount: 3800,  currency: 'MC', tier: 'epic',      weight: 1.7,  label: { pl: '3 800 MC',   en: '3,800 MC',  es: '3 800 MC' } },
        { amount: 11000, currency: 'MC', tier: 'legendary', weight: 0.3,  label: { pl: '11 000 MC',  en: '11,000 MC', es: '11 000 MC' } }
      ]
    },
    {
      id: 'scratch_emerald',
      name: { pl: 'Zdrapka Szmaragdowa', en: 'Emerald Scratch', es: 'Rasca Esmeralda' },
      currency: 'MC', price: 1000, minLevel: 4, accent: '#10b981', foilColor: '#065f46',
      outcomes: [
        { amount: 0,     currency: 'MC', tier: 'miss',      weight: 57,   label: { pl: 'Pusty los',  en: 'No prize',  es: 'Sin premio' } },
        { amount: 800,   currency: 'MC', tier: 'common',    weight: 22,   label: { pl: '800 MC',     en: '800 MC',    es: '800 MC' } },
        { amount: 2100,  currency: 'MC', tier: 'uncommon',  weight: 13,   label: { pl: '2 100 MC',   en: '2,100 MC',  es: '2 100 MC' } },
        { amount: 4600,  currency: 'MC', tier: 'rare',      weight: 5.8,  label: { pl: '4 600 MC',   en: '4,600 MC',  es: '4 600 MC' } },
        { amount: 11500, currency: 'MC', tier: 'epic',      weight: 1.9,  label: { pl: '11 500 MC',  en: '11,500 MC', es: '11 500 MC' } },
        { amount: 34000, currency: 'MC', tier: 'mythic',    weight: 0.3,  label: { pl: '34 000 MC',  en: '34,000 MC', es: '34 000 MC' } }
      ]
    },
    {
      id: 'scratch_diamond',
      name: { pl: 'Zdrapka Diamentowa', en: 'Diamond Scratch', es: 'Rasca Diamante' },
      currency: 'MC', price: 3000, minLevel: 6, accent: '#67e8f9', foilColor: '#155e75',
      outcomes: [
        { amount: 0,      currency: 'MC', tier: 'miss',      weight: 58,   label: { pl: 'Pusty los',  en: 'No prize',   es: 'Sin premio' } },
        { amount: 2400,   currency: 'MC', tier: 'common',    weight: 21,   label: { pl: '2 400 MC',   en: '2,400 MC',   es: '2 400 MC' } },
        { amount: 6400,   currency: 'MC', tier: 'uncommon',  weight: 13,   label: { pl: '6 400 MC',   en: '6,400 MC',   es: '6 400 MC' } },
        { amount: 14500,  currency: 'MC', tier: 'rare',      weight: 5.8,  label: { pl: '14 500 MC',  en: '14,500 MC',  es: '14 500 MC' } },
        { amount: 36000,  currency: 'MC', tier: 'epic',      weight: 1.9,  label: { pl: '36 000 MC',  en: '36,000 MC',  es: '36 000 MC' } },
        { amount: 100000, currency: 'MC', tier: 'mythic',    weight: 0.3,  label: { pl: '100 000 MC', en: '100,000 MC', es: '100 000 MC' } }
      ]
    },
    {
      id: 'scratch_shards',
      name: { pl: 'Zdrapka Odłamków (SH)', en: 'Shard Scratch (SH)', es: 'Rasca Fragmentos' },
      currency: 'SH', price: 50, minLevel: 2, accent: '#38bdf8', foilColor: '#1e3a8a',
      outcomes: [
        { amount: 0,   currency: 'SH', tier: 'miss',      weight: 56,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 40,  currency: 'SH', tier: 'common',    weight: 23,   label: { pl: '40 SH',     en: '40 SH',    es: '40 SH' } },
        { amount: 105, currency: 'SH', tier: 'uncommon',  weight: 13,   label: { pl: '105 SH',    en: '105 SH',   es: '105 SH' } },
        { amount: 240, currency: 'SH', tier: 'rare',      weight: 6,    label: { pl: '240 SH',    en: '240 SH',   es: '240 SH' } },
        { amount: 550, currency: 'SH', tier: 'epic',      weight: 1.7,  label: { pl: '550 SH',    en: '550 SH',   es: '550 SH' } },
        { amount: 1500,currency: 'SH', tier: 'legendary', weight: 0.3,  label: { pl: '1 500 SH',  en: '1,500 SH', es: '1 500 SH' } }
      ]
    },
    {
      id: 'scratch_credit',
      name: { pl: 'Zdrapka Kredytowa', en: 'Credit Scratch', es: 'Rasca de Créditos' },
      currency: 'CR', price: 10, minLevel: 5, accent: '#a78bfa', foilColor: '#4c1d95',
      outcomes: [
        { amount: 0,   currency: 'CR', tier: 'miss',      weight: 57,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 8,   currency: 'CR', tier: 'common',    weight: 22,   label: { pl: '8 CR',      en: '8 CR',     es: '8 CR' } },
        { amount: 20,  currency: 'CR', tier: 'uncommon',  weight: 13,   label: { pl: '20 CR',     en: '20 CR',    es: '20 CR' } },
        { amount: 48,  currency: 'CR', tier: 'rare',      weight: 5.8,  label: { pl: '48 CR',     en: '48 CR',    es: '48 CR' } },
        { amount: 115, currency: 'CR', tier: 'epic',      weight: 1.9,  label: { pl: '115 CR',    en: '115 CR',   es: '115 CR' } },
        { amount: 340, currency: 'CR', tier: 'mythic',    weight: 0.3,  label: { pl: '340 CR',    en: '340 CR',   es: '340 CR' } }
      ]
    },
    {
      id: 'scratch_credit_vip',
      name: { pl: 'Zdrapka Bankowa VIP', en: 'VIP Bank Scratch', es: 'Rasca Bancario VIP' },
      currency: 'CR', price: 50, minLevel: 10, accent: '#c084fc', foilColor: '#3b0764',
      outcomes: [
        { amount: 0,    currency: 'CR', tier: 'miss',      weight: 58,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 40,   currency: 'CR', tier: 'common',    weight: 21,   label: { pl: '40 CR',     en: '40 CR',    es: '40 CR' } },
        { amount: 105,  currency: 'CR', tier: 'uncommon',  weight: 13,   label: { pl: '105 CR',    en: '105 CR',   es: '105 CR' } },
        { amount: 240,  currency: 'CR', tier: 'rare',      weight: 5.8,  label: { pl: '240 CR',    en: '240 CR',   es: '240 CR' } },
        { amount: 600,  currency: 'CR', tier: 'epic',      weight: 1.9,  label: { pl: '600 CR',    en: '600 CR',   es: '600 CR' } },
        { amount: 1800, currency: 'CR', tier: 'mythic',    weight: 0.3,  label: { pl: '1 800 CR',  en: '1,800 CR', es: '1 800 CR' } }
      ]
    },
    {
      id: 'scratch_nova',
      name: { pl: 'Zdrapka Rdzeń Nova', en: 'Nova Core Scratch', es: 'Rasca Núcleo Nova' },
      currency: 'NV', price: 4, minLevel: 14, accent: '#f43f5e', foilColor: '#881337',
      outcomes: [
        { amount: 0,   currency: 'NV', tier: 'miss',      weight: 58,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 3,   currency: 'NV', tier: 'common',    weight: 22,   label: { pl: '3 NV',      en: '3 NV',     es: '3 NV' } },
        { amount: 8,   currency: 'NV', tier: 'uncommon',  weight: 12.5, label: { pl: '8 NV',      en: '8 NV',     es: '8 NV' } },
        { amount: 19,  currency: 'NV', tier: 'rare',      weight: 5.5,  label: { pl: '19 NV',     en: '19 NV',    es: '19 NV' } },
        { amount: 46,  currency: 'NV', tier: 'epic',      weight: 1.7,  label: { pl: '46 NV',     en: '46 NV',    es: '46 NV' } },
        { amount: 140, currency: 'NV', tier: 'mythic',    weight: 0.3,  label: { pl: '140 NV',    en: '140 NV',   es: '140 NV' } }
      ]
    },
    {
      id: 'scratch_seasonal',
      name: { pl: 'Zdrapka Sezonowa', en: 'Seasonal Scratch', es: 'Rasca de Temporada' },
      currency: 'ST', price: 2, minLevel: 1, accent: '#34d399', foilColor: '#064e3b', seasonal: true,
      outcomes: [
        { amount: 0,   currency: 'MC', tier: 'miss',      weight: 48,   label: { pl: 'Pusty los', en: 'No prize', es: 'Sin premio' } },
        { amount: 450, currency: 'MC', tier: 'common',    weight: 25,   label: { pl: '450 MC',    en: '450 MC',   es: '450 MC' } },
        { amount: 3,   currency: 'CR', tier: 'uncommon',  weight: 16,   label: { pl: '3 CR',      en: '3 CR',     es: '3 CR' } },
        { amount: 8,   currency: 'CR', tier: 'rare',      weight: 8,    label: { pl: '8 CR',      en: '8 CR',     es: '8 CR' } },
        { amount: 20,  currency: 'CR', tier: 'epic',      weight: 2.5,  label: { pl: '20 CR',     en: '20 CR',    es: '20 CR' } },
        { amount: 2,   currency: 'NV', tier: 'mythic',    weight: 0.5,  label: { pl: '2 NV',      en: '2 NV',     es: '2 NV' } }
      ]
    }
  ]);

  // --- 8. KUŹNIA WALUT (KANTOR 100% + TRANSMUTACJA — ZERO PĘTLI ARBITRAŻOWYCH) ---
  const FORGE_RECIPES = Object.freeze([
    // KANTOR (100% pewne)
    { id: 'ex_mc_cr',   mode: 'exchange',  cost: { MC: 275 },  reward: { CR: 1 },   chancePct: 100, failShards: 0,  minLevel: 1, name: { pl: 'Wymiana: MC → Kredyt',        en: 'Exchange: MC → Credit',     es: 'Cambio: MC → Crédito' } },
    { id: 'ex_cr_mc',   mode: 'exchange',  cost: { CR: 1 },    reward: { MC: 225 }, chancePct: 100, failShards: 0,  minLevel: 1, name: { pl: 'Spieniężenie: Kredyt → MC',   en: 'Cash out: Credit → MC',     es: 'Cambio: Crédito → MC' } },
    { id: 'ex_cr_nv',   mode: 'exchange',  cost: { CR: 22 },   reward: { NV: 1 },   chancePct: 100, failShards: 0,  minLevel: 3, name: { pl: 'Wymiana: Kredyty → Nova',     en: 'Exchange: Credits → Nova',  es: 'Cambio: Créditos → Nova' } },
    { id: 'ex_nv_cr',   mode: 'exchange',  cost: { NV: 1 },    reward: { CR: 18 },  chancePct: 100, failShards: 0,  minLevel: 3, name: { pl: 'Rozbicie: Nova → Kredyty',    en: 'Split: Nova → Credits',     es: 'Cambio: Nova → Créditos' } },
    { id: 'ex_sh_cr',   mode: 'exchange',  cost: { SH: 110 },  reward: { CR: 1 },   chancePct: 100, failShards: 0,  minLevel: 2, name: { pl: 'Kucie: Odłamki → Kredyt',     en: 'Forge: Shards → Credit',    es: 'Forja: Fragmentos → Crédito' } },
    { id: 'ex_sh_nv',   mode: 'exchange',  cost: { SH: 2100 }, reward: { NV: 1 },   chancePct: 100, failShards: 0,  minLevel: 6, name: { pl: 'Kucie: Odłamki → Rdzeń Nova', en: 'Forge: Shards → Nova Core', es: 'Forja: Fragmentos → Nova' } },

    // TRANSMUTACJA (ryzyko + częściowy zwrot SH)
    { id: 'tr_mc_cr',   mode: 'transmute', cost: { MC: 210 },  reward: { CR: 1 },   chancePct: 78,  failShards: 12, minLevel: 1, name: { pl: 'Transmutacja: MC → 1 CR',     en: 'Transmute: MC → 1 CR',      es: 'Transmutar: MC → 1 CR' } },
    { id: 'tr_mc_cr6',  mode: 'transmute', cost: { MC: 1200 }, reward: { CR: 6 },   chancePct: 75,  failShards: 45, minLevel: 3, name: { pl: 'Pakietowa: MC → 6 CR',        en: 'Bulk: MC → 6 CR',           es: 'Lote: MC → 6 CR' } },
    { id: 'tr_sh_cr',   mode: 'transmute', cost: { SH: 75 },   reward: { CR: 1 },   chancePct: 72,  failShards: 15, minLevel: 2, name: { pl: 'Transmutacja: SH → 1 CR',     en: 'Transmute: SH → 1 CR',      es: 'Transmutar: SH → 1 CR' } },
    { id: 'tr_cr_nv',   mode: 'transmute', cost: { CR: 15 },   reward: { NV: 1 },   chancePct: 68,  failShards: 45, minLevel: 5, name: { pl: 'Transmutacja: CR → 1 NV',     en: 'Transmute: CR → 1 NV',      es: 'Transmutar: CR → 1 NV' } },
    { id: 'tr_sh_nv',   mode: 'transmute', cost: { SH: 650 },  reward: { NV: 1 },   chancePct: 35,  failShards: 90, minLevel: 7, name: { pl: 'Ryzyko: 650 SH → 1 NV',       en: 'Gamble: 650 SH → 1 NV',     es: 'Riesgo: 650 SH → 1 NV' } }
  ]);

  // --- 9. NAGRODY DZIENNE POWYŻEJ 7 DNI (CYKLE + KAMIENIE MILOWE 14 / 21 / 30+) ---
  const DAILY_BASE_REWARDS = Object.freeze([
    { dayInWeek: 1, MC: 120, SH: 5,  CR: 0, NV: 0 },
    { dayInWeek: 2, MC: 180, SH: 10, CR: 0, NV: 0 },
    { dayInWeek: 3, MC: 260, SH: 15, CR: 1, NV: 0 },
    { dayInWeek: 4, MC: 340, SH: 20, CR: 1, NV: 0 },
    { dayInWeek: 5, MC: 450, SH: 28, CR: 2, NV: 0 },
    { dayInWeek: 6, MC: 600, SH: 38, CR: 3, NV: 0 },
    { dayInWeek: 7, MC: 900, SH: 55, CR: 5, NV: 0 }
  ]);

  const DAILY_MILESTONES = Object.freeze([
    { day: 7,  bonus: { CR: 2,  SH: 35 } },
    { day: 14, bonus: { CR: 6,  NV: 1, SH: 80 } },
    { day: 21, bonus: { CR: 10, NV: 2, SH: 140 } },
    { day: 30, bonus: { CR: 20, NV: 5, SH: 250 } }
  ]);

  function getDailyRewardForDay(streakDay) {
    const day = Math.max(1, Math.floor(Number(streakDay) || 1));
    const cycle = Math.floor((day - 1) / 7) + 1;
    const dayInWeek = ((day - 1) % 7) + 1;
    const base = DAILY_BASE_REWARDS[dayInWeek - 1];
    // Mnożnik cyklu: +25% co tydzień, aż do 3.5× (Cykl 11+)
    const cycleMult = Math.min(3.5, Math.round((1 + (cycle - 1) * 0.25) * 100) / 100);

    const rewards = {};
    if (base.MC > 0) rewards.MC = Math.round(base.MC * cycleMult);
    if (base.SH > 0) rewards.SH = Math.round(base.SH * cycleMult);
    if (base.CR > 0) rewards.CR = Math.round(base.CR * cycleMult);
    if (base.NV > 0) rewards.NV = Math.round(base.NV * cycleMult);

    let isMilestone = false;
    const exactMilestone = DAILY_MILESTONES.find((m) => m.day === day);
    if (exactMilestone) {
      isMilestone = true;
      Object.keys(exactMilestone.bonus).forEach((cur) => {
        rewards[cur] = (rewards[cur] || 0) + exactMilestone.bonus[cur];
      });
    } else if (day > 30 && day % 30 === 0) {
      isMilestone = true;
      rewards.CR = (rewards.CR || 0) + 25;
      rewards.NV = (rewards.NV || 0) + 6;
      rewards.SH = (rewards.SH || 0) + 300;
    } else if (day > 30 && day % 7 === 0) {
      isMilestone = true;
      rewards.CR = (rewards.CR || 0) + 8;
      rewards.NV = (rewards.NV || 0) + 1;
    }

    return { day, cycle, dayInWeek, cycleMult, isMilestone, rewards };
  }

  function getNextMilestone(currentStreak) {
    const cur = Math.max(0, Math.floor(Number(currentStreak) || 0));
    for (let i = 0; i < DAILY_MILESTONES.length; i++) {
      if (DAILY_MILESTONES[i].day > cur) {
        return DAILY_MILESTONES[i];
      }
    }
    const next30 = Math.ceil((cur + 1) / 30) * 30;
    return { day: next30, bonus: { CR: 25, NV: 6, SH: 300 } };
  }

  // --- 10. PROGI SEJFU (MOD-SAFE.JS: 3 ALARMY W 9 SKRYTKACH) ---
  const SAFE_TIERS = Object.freeze([
    { id: 'safe_bronze', currency: 'MC', bet: 100,  alarms: 3, boxes: 9, accent: '#fbbf24', minLevel: 1, name: { pl: 'Sejf Miejski',       en: 'City Safe',        es: 'Caja Urbana' } },
    { id: 'safe_steel',  currency: 'MC', bet: 600,  alarms: 3, boxes: 9, accent: '#38bdf8', minLevel: 3, name: { pl: 'Skarbiec Bankowy',   en: 'Bank Vault',       es: 'Bóveda Bancaria' } },
    { id: 'safe_credit', currency: 'CR', bet: 12,   alarms: 3, boxes: 9, accent: '#a78bfa', minLevel: 6, name: { pl: 'Sejf Kredytowy',     en: 'Credit Vault',     es: 'Bóveda de Créditos' } },
    { id: 'safe_nova',   currency: 'NV', bet: 3,    alarms: 4, boxes: 9, accent: '#f43f5e', minLevel: 12,name: { pl: 'Skarbiec Nova (4/9)', en: 'Nova Vault (4/9)', es: 'Bóveda Nova (4/9)' } }
  ]);

  // --- 11. KLASYFIKACJA CZYSTOŚCI / ZANIECZYSZCZENIA Z FLOAT (STYL CS) ---
  function getFloatQuality(floatVal) {
    const f = Math.max(0.0001, Math.min(0.9999, Number(floatVal) || 0.5));
    const purityPct = Math.round((1 - f) * 10000) / 100;
    const contaminationPct = Math.round(f * 10000) / 100;

    let gradeKey = 'quality.refined';
    let color = '#38bdf8';
    let valueMult = 1.0;

    if (f <= 0.07) {
      gradeKey = 'quality.pristine';
      color = '#fde047';
      valueMult = 1.28;
    } else if (f <= 0.22) {
      gradeKey = 'quality.pure';
      color = '#34d399';
      valueMult = 1.12;
    } else if (f <= 0.50) {
      gradeKey = 'quality.refined';
      color = '#38bdf8';
      valueMult = 1.00;
    } else if (f <= 0.78) {
      gradeKey = 'quality.impure';
      color = '#fb923c';
      valueMult = 0.90;
    } else {
      gradeKey = 'quality.contaminated';
      color = '#f87171';
      valueMult = 0.80;
    }

    return {
      float: f,
      purityPct,
      contaminationPct,
      gradeKey,
      color,
      valueMult
    };
  }

  // --- GETTERY POMOCNICZE ---
  function getItem(id) {
    return ITEMS_BY_ID[id] || null;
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

  function getForgeRecipe(id) {
    return FORGE_RECIPES.find((r) => r.id === id) || null;
  }

  function getMegaFusion(id) {
    return MEGA_FUSIONS.find((f) => f.id === id) || null;
  }

  function getMegaFusionByLine(lineId) {
    return MEGA_FUSIONS.find((f) => f.line === lineId) || null;
  }

  function getItemsByLine(lineId) {
    return ITEMS.filter((it) => it.line === lineId && !it.isMega);
  }

  function getLines(kind) {
    if (!kind || kind === 'all') return LINES.slice();
    return LINES.filter((l) => l.kind === kind);
  }

  function getItemsByRarity(rarity, includeMega = false) {
    return ITEMS.filter((it) => it.rarity === rarity && (includeMega || !it.isMega));
  }

  window.VaultCatalog = Object.freeze({
    CURRENCIES,
    RARITIES,
    RARITY_ORDER,
    ALL_RARITY_ORDER,
    FINISHES,
    ORE_LINES: Object.freeze(ORE_LINES),
    PROPERTY_LINES: Object.freeze(PROPERTY_LINES),
    LINES: Object.freeze(LINES),
    ITEMS: Object.freeze(ITEMS),
    MEGA_FUSIONS: Object.freeze(MEGA_FUSIONS),
    CASES,
    PACKS,
    SCRATCH_CARDS,
    FORGE_RECIPES,
    SAFE_TIERS,
    DAILY_BASE_REWARDS,
    DAILY_MILESTONES,
    getItem,
    getCase,
    getPack,
    getScratch,
    getForgeRecipe,
    getMegaFusion,
    getMegaFusionByLine,
    getItemsByLine,
    getLines,
    getItemsByRarity,
    getDailyRewardForDay,
    getNextMilestone,
    getFloatQuality
  });
})();
