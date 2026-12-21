/* ==========================================================================
   MECEPY VAULT v2 — Generator Warstwowych Ilustracji SVG (Rudy, Karty, MEGA)
   Eksport globalny: window.VaultArt
   ========================================================================== */
(function () {
  'use strict';

  const svgCache = new Map();
  const MAX_CACHE = 800;

  function hashKey(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function safeColor(c, fallback) {
    const s = String(c || '').trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
  }

  function cacheGet(key) {
    return svgCache.get(key) || null;
  }

  function cacheSet(key, val) {
    if (svgCache.size >= MAX_CACHE) {
      const firstKey = svgCache.keys().next().value;
      svgCache.delete(firstKey);
    }
    svgCache.set(key, val);
    return val;
  }

  function renderFinishOverlay(uid, finish, isMega, isCard) {
    const rx = isCard ? 10 : 12;
    let out = '';
    if (finish === 'foil') {
      out += `<rect x="2" y="2" width="116" height="92" rx="${rx}" fill="url(#fo_${uid})" opacity="0.42" pointer-events="none"/>`;
    } else if (finish === 'holo') {
      out += `<rect x="2" y="2" width="116" height="92" rx="${rx}" fill="url(#ho_${uid})" opacity="0.48" pointer-events="none"/>`;
    } else if (finish === 'gold') {
      out += `
        <rect x="2.5" y="2.5" width="115" height="91" rx="${rx}" fill="url(#go_${uid})" opacity="0.22" pointer-events="none"/>
        <rect x="3" y="3" width="114" height="90" rx="${rx}" fill="none" stroke="#fbbf24" stroke-width="1.8" opacity="0.92" pointer-events="none"/>
      `;
    }
    if (isMega) {
      out += `
        <rect x="2" y="2" width="116" height="92" rx="${rx}" fill="none" stroke="url(#mg_${uid})" stroke-width="2.2" pointer-events="none"/>
        <path d="M12 10 L16 6 L20 10 L16 14 Z M100 10 L104 6 L108 10 L104 14 Z" fill="#fde047" opacity="0.9"/>
      `;
    }
    return out;
  }

  function buildCommonDefs(uid, p1, p2, rCol) {
    return `
      <radialGradient id="bg_${uid}" cx="50%" cy="42%" r="64%">
        <stop offset="0%" stop-color="${p1}" stop-opacity="0.34"/>
        <stop offset="60%" stop-color="${p2}" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#070a12" stop-opacity="0.96"/>
      </radialGradient>
      <linearGradient id="m1_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
        <stop offset="28%" stop-color="${p1}"/>
        <stop offset="78%" stop-color="${p2}"/>
        <stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
      <linearGradient id="m2_${uid}" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${p2}"/>
        <stop offset="55%" stop-color="${p1}"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.88"/>
      </linearGradient>
      <linearGradient id="rock_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="50%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="sky_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${p2}" stop-opacity="0.45"/>
        <stop offset="55%" stop-color="#0f172a" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#060911"/>
      </linearGradient>
      <linearGradient id="fo_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="44%" stop-color="#ffffff" stop-opacity="0.72"/>
        <stop offset="56%" stop-color="#e2e8f0" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="ho_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.1"/>
        <stop offset="30%" stop-color="#a855f7" stop-opacity="0.58"/>
        <stop offset="55%" stop-color="#34d399" stop-opacity="0.62"/>
        <stop offset="80%" stop-color="#fbbf24" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#f43f5e" stop-opacity="0.1"/>
      </linearGradient>
      <linearGradient id="go_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
      <linearGradient id="mg_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde047"/>
        <stop offset="50%" stop-color="${rCol}"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
    `;
  }

  // --- SYLWETKI RUD I SUROWCÓW (5 STOPNI OBRÓBKI) ---
  function renderOreBody(uid, stage, p1, p2) {
    if (stage === 'raw') {
      return `
        <ellipse cx="60" cy="80" rx="34" ry="7" fill="#000000" opacity="0.55"/>
        <polygon points="28,67 34,37 56,22 82,30 92,56 79,76 43,78" fill="url(#rock_${uid})" stroke="#334155" stroke-width="1.3"/>
        <polygon points="34,37 56,22 61,48 39,57" fill="#334155" opacity="0.55"/>
        <polygon points="56,22 82,30 74,52 61,48" fill="#0f172a" opacity="0.45"/>
        <!-- Żyły i odłamy właściwego minerału -->
        <polygon points="44,34 55,21 63,36 53,46" fill="url(#m1_${uid})" stroke="#ffffff" stroke-opacity="0.45" stroke-width="0.9"/>
        <polygon points="64,40 81,28 84,48 69,56" fill="url(#m2_${uid})" stroke="#ffffff" stroke-opacity="0.35" stroke-width="0.9"/>
        <polygon points="36,56 50,48 56,64 41,70" fill="url(#m1_${uid})"/>
        <polygon points="59,56 75,52 72,71 57,68" fill="url(#m2_${uid})"/>
        <circle cx="54" cy="29" r="2.2" fill="#ffffff" opacity="0.85"/>
        <circle cx="77" cy="36" r="1.8" fill="#ffffff" opacity="0.75"/>
      `;
    }

    if (stage === 'ingot') {
      return `
        <ellipse cx="60" cy="79" rx="39" ry="7.5" fill="#000000" opacity="0.58"/>
        <!-- Korpus sztaby w perspektywie izometrycznej -->
        <polygon points="22,63 40,34 94,34 80,63" fill="url(#m1_${uid})" stroke="#ffffff" stroke-opacity="0.42" stroke-width="1.1"/>
        <polygon points="22,63 80,63 86,74 18,74" fill="${p2}" stroke="#0f172a" stroke-width="1"/>
        <polygon points="80,63 94,34 100,45 86,74" fill="#0f172a" opacity="0.78"/>
        <polygon points="80,63 94,34 98,44 84,72" fill="${p1}" opacity="0.35"/>
        <!-- Górna krawędź i wygrawerowana próba -->
        <polygon points="42,38 88,38 78,58 31,58" fill="url(#m2_${uid})" opacity="0.86"/>
        <line x1="46" y1="45" x2="77" y2="45" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.4" stroke-linecap="round"/>
        <line x1="42" y1="51" x2="71" y2="51" stroke="#090d16" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round"/>
        <polygon points="40,34 56,34 45,63 32,63" fill="#ffffff" opacity="0.24"/>
      `;
    }

    if (stage === 'alloy') {
      return `
        <ellipse cx="60" cy="81" rx="35" ry="6.5" fill="#000000" opacity="0.58"/>
        <!-- Zewnętrzny sześciokąt kutego stopu -->
        <polygon points="60,16 90,32 90,64 60,80 30,64 30,32" fill="#111827" stroke="${p1}" stroke-width="2"/>
        <polygon points="60,22 84,35 84,61 60,74 36,61 36,35" fill="url(#m1_${uid})" opacity="0.92"/>
        <polygon points="60,22 84,35 60,48 36,35" fill="#ffffff" opacity="0.22"/>
        <!-- Wewnętrzny rdzeń energetyczny + nity -->
        <polygon points="60,33 74,41 74,55 60,63 46,55 46,41" fill="#090d16" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.1"/>
        <polygon points="60,38 69,43 69,53 60,58 51,53 51,43" fill="url(#m2_${uid})"/>
        <circle cx="60" cy="24" r="2" fill="#e2e8f0"/>
        <circle cx="82" cy="36" r="2" fill="#e2e8f0"/>
        <circle cx="82" cy="60" r="2" fill="#e2e8f0"/>
        <circle cx="60" cy="72" r="2" fill="#e2e8f0"/>
        <circle cx="38" cy="60" r="2" fill="#e2e8f0"/>
        <circle cx="38" cy="36" r="2" fill="#e2e8f0"/>
      `;
    }

    if (stage === 'crystal') {
      return `
        <ellipse cx="60" cy="82" rx="30" ry="6" fill="${p1}" opacity="0.28"/>
        <!-- Boczne mniejsze kryształy -->
        <polygon points="34,74 28,44 42,30 48,74" fill="url(#m2_${uid})" opacity="0.82" stroke="#ffffff" stroke-opacity="0.35" stroke-width="0.8"/>
        <polygon points="73,74 80,34 92,48 84,74" fill="url(#m2_${uid})" opacity="0.82" stroke="#ffffff" stroke-opacity="0.35" stroke-width="0.8"/>
        <!-- Główny szlifowany kryształ centralny -->
        <polygon points="60,12 78,34 73,77 47,77 42,34" fill="url(#m1_${uid})" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.2"/>
        <polygon points="60,12 78,34 60,46 42,34" fill="#ffffff" opacity="0.38"/>
        <polygon points="60,46 78,34 73,77 60,77" fill="${p2}" opacity="0.52"/>
        <polygon points="60,12 60,77 47,77 42,34" fill="#ffffff" opacity="0.12"/>
        <!-- Refleksy świetlne -->
        <path d="M26 22 L28 17 L30 22 L35 24 L30 26 L28 31 L26 26 L21 24 Z" fill="#ffffff" opacity="0.82"/>
        <path d="M90 25 L91.5 21 L93 25 L97 26.5 L93 28 L91.5 32 L90 28 L86 26.5 Z" fill="#fde047" opacity="0.85"/>
      `;
    }

    // stage === 'mega_ore'
    return `
      <ellipse cx="60" cy="83" rx="34" ry="6" fill="${p1}" opacity="0.42"/>
      <!-- Pierścienie orbitalne MEGA -->
      <ellipse cx="60" cy="48" rx="43" ry="15" fill="none" stroke="#fde047" stroke-width="1.6" opacity="0.72" transform="rotate(-18 60 48)"/>
      <ellipse cx="60" cy="48" rx="43" ry="15" fill="none" stroke="${p1}" stroke-width="1.4" opacity="0.75" transform="rotate(18 60 48)"/>
      <!-- Centralny oktaedr sovereign -->
      <polygon points="60,10 85,48 60,84 35,48" fill="url(#m1_${uid})" stroke="#fde047" stroke-width="1.8"/>
      <polygon points="60,10 85,48 60,48" fill="#ffffff" opacity="0.34"/>
      <polygon points="60,48 85,48 60,84" fill="${p2}" opacity="0.62"/>
      <polygon points="60,24 72,48 60,70 48,48" fill="#090d16" opacity="0.55"/>
      <polygon points="60,30 68,48 60,64 52,48" fill="#ffffff" opacity="0.88"/>
      <circle cx="24" cy="24" r="2.2" fill="#fde047"/>
      <circle cx="96" cy="24" r="2.2" fill="#fde047"/>
      <circle cx="96" cy="70" r="1.8" fill="#ffffff"/>
    `;
  }

  // --- SYLWETKI NIERUCHOMOŚCI, BUDYNKÓW I FIRM (10 ARCHETYPÓW) ---
  function renderCardBody(uid, artType, p1, p2) {
    const ground = `<rect x="6" y="76" width="108" height="14" rx="4" fill="#0b101b"/><line x1="10" y1="76" x2="110" y2="76" stroke="${p1}" stroke-opacity="0.45" stroke-width="1.2"/>`;
    const stars = `<circle cx="19" cy="18" r="1" fill="#ffffff" opacity="0.55"/><circle cx="98" cy="15" r="1.2" fill="#ffffff" opacity="0.5"/><circle cx="84" cy="24" r="0.9" fill="${p1}" opacity="0.7"/>`;

    if (artType === 'kiosk') {
      return `
        ${stars}${ground}
        <rect x="28" y="38" width="64" height="38" rx="3" fill="#1e293b" stroke="${p1}" stroke-width="1.3"/>
        <!-- Markiza w paski -->
        <polygon points="22,38 98,38 92,27 28,27" fill="${p1}"/>
        <polygon points="34,27 44,27 42,38 30,38" fill="#ffffff" opacity="0.72"/>
        <polygon points="56,27 66,27 66,38 56,38" fill="#ffffff" opacity="0.72"/>
        <polygon points="78,27 88,27 90,38 78,38" fill="#ffffff" opacity="0.72"/>
        <!-- Witryna i lada -->
        <rect x="35" y="45" width="32" height="18" rx="2" fill="url(#m2_${uid})" opacity="0.88"/>
        <rect x="33" y="63" width="36" height="4" rx="1" fill="#e2e8f0"/>
        <rect x="73" y="46" width="13" height="30" rx="1.5" fill="#0f172a" stroke="${p1}" stroke-opacity="0.5"/>
        <!-- Szyld na dachu -->
        <rect x="40" y="17" width="40" height="9" rx="2" fill="#0f172a" stroke="${p1}" stroke-width="1.1"/>
        <line x1="46" y1="21.5" x2="74" y2="21.5" stroke="${p1}" stroke-width="2" stroke-linecap="round"/>
      `;
    }

    if (artType === 'workshop') {
      return `
        ${stars}${ground}
        <!-- Komin -->
        <rect x="82" y="18" width="8" height="22" fill="#334155" stroke="${p1}" stroke-width="0.9"/>
        <!-- Hala z dachem szedowym -->
        <polygon points="18,40 42,26 42,40 66,26 66,40 94,30 94,76 18,76" fill="#1e293b" stroke="${p1}" stroke-width="1.3"/>
        <!-- Brama warsztatowa -->
        <rect x="25" y="48" width="32" height="28" rx="2" fill="#0f172a" stroke="${p1}" stroke-opacity="0.7"/>
        <line x1="25" y1="55" x2="57" y2="55" stroke="#334155" stroke-width="1.2"/>
        <line x1="25" y1="62" x2="57" y2="62" stroke="#334155" stroke-width="1.2"/>
        <line x1="25" y1="69" x2="57" y2="69" stroke="#334155" stroke-width="1.2"/>
        <!-- Ciepłe okna warsztatu -->
        <rect x="64" y="46" width="22" height="14" rx="2" fill="url(#m2_${uid})" opacity="0.9"/>
        <line x1="75" y1="46" x2="75" y2="60" stroke="#0f172a" stroke-width="1.2"/>
      `;
    }

    if (artType === 'tenement') {
      return `
        ${stars}${ground}
        <rect x="26" y="24" width="68" height="52" rx="2" fill="#1e293b" stroke="${p1}" stroke-width="1.3"/>
        <polygon points="22,24 60,12 98,24" fill="${p2}" stroke="${p1}" stroke-width="1.2"/>
        <!-- Okna kamienicy (3 piętra) -->
        <g fill="url(#m2_${uid})">
          <rect x="34" y="30" width="11" height="11" rx="2"/><rect x="54.5" y="30" width="11" height="11" rx="2"/><rect x="75" y="30" width="11" height="11" rx="2"/>
          <rect x="34" y="46" width="11" height="11" rx="2"/><rect x="54.5" y="46" width="11" height="11" rx="2"/><rect x="75" y="46" width="11" height="11" rx="2"/>
        </g>
        <!-- Brama wejściowa łukowa -->
        <path d="M52 76 V64 A8 8 0 0 1 68 64 V76 Z" fill="#090d16" stroke="${p1}" stroke-width="1.2"/>
        <rect x="34" y="62" width="11" height="8" rx="1" fill="#fde047" opacity="0.72"/>
        <rect x="75" y="62" width="11" height="8" rx="1" fill="#fde047" opacity="0.45"/>
      `;
    }

    if (artType === 'hotel') {
      return `
        ${stars}${ground}
        <!-- Kaskadowy hotel Art-Deco -->
        <rect x="24" y="34" width="72" height="42" fill="#172033" stroke="${p1}" stroke-width="1.2"/>
        <rect x="34" y="20" width="52" height="56" fill="#1e293b" stroke="${p1}" stroke-width="1.3"/>
        <rect x="46" y="13" width="28" height="7" fill="${p1}"/>
        <line x1="60" y1="6" x2="60" y2="13" stroke="#fde047" stroke-width="1.8"/>
        <!-- Kolumny podświetlonych okien -->
        <g fill="#fde047" opacity="0.84">
          <rect x="40" y="25" width="7" height="5"/><rect x="52" y="25" width="16" height="5"/><rect x="73" y="25" width="7" height="5"/>
          <rect x="40" y="34" width="7" height="5"/><rect x="52" y="34" width="16" height="5"/><rect x="73" y="34" width="7" height="5"/>
          <rect x="40" y="43" width="7" height="5"/><rect x="52" y="43" width="16" height="5"/><rect x="73" y="43" width="7" height="5"/>
          <rect x="40" y="52" width="7" height="5"/><rect x="52" y="52" width="16" height="5"/><rect x="73" y="52" width="7" height="5"/>
        </g>
        <!-- Zadaszone wejście VIP -->
        <rect x="47" y="62" width="26" height="14" fill="#090d16" stroke="${p1}" stroke-width="1.2"/>
        <polygon points="43,62 77,62 74,58 46,58" fill="${p1}"/>
      `;
    }

    if (artType === 'office') {
      return `
        ${stars}${ground}
        <!-- Tło sąsiednich budynków -->
        <rect x="18" y="44" width="18" height="32" fill="#0f172a" stroke="#334155" stroke-width="0.9"/>
        <rect x="84" y="48" width="18" height="28" fill="#0f172a" stroke="#334155" stroke-width="0.9"/>
        <!-- Główny szklany wieżowiec -->
        <polygon points="39,14 81,20 81,76 39,76" fill="url(#m1_${uid})" opacity="0.9" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.2"/>
        <line x1="60" y1="17" x2="60" y2="76" stroke="#090d16" stroke-opacity="0.5" stroke-width="1.4"/>
        <!-- Pasy pięter -->
        <g stroke="#090d16" stroke-opacity="0.42" stroke-width="1.2">
          <line x1="40" y1="28" x2="80" y2="28"/><line x1="40" y1="37" x2="80" y2="37"/>
          <line x1="40" y1="46" x2="80" y2="46"/><line x1="40" y1="55" x2="80" y2="55"/>
          <line x1="40" y1="64" x2="80" y2="64"/>
        </g>
        <line x1="50" y1="8" x2="50" y2="15" stroke="#38bdf8" stroke-width="1.6"/>
        <circle cx="50" cy="8" r="2" fill="#f87171"/>
      `;
    }

    if (artType === 'factory') {
      return `
        ${stars}${ground}
        <!-- Dwa kominy przemysłowe -->
        <polygon points="24,16 32,16 34,50 22,50" fill="#334155" stroke="${p1}" stroke-width="1"/>
        <polygon points="39,20 46,20 48,50 37,50" fill="#334155" stroke="${p1}" stroke-width="1"/>
        <circle cx="30" cy="11" r="4" fill="#94a3b8" opacity="0.28"/>
        <circle cx="45" cy="14" r="3.2" fill="#94a3b8" opacity="0.22"/>
        <!-- Kompleks hali + silos -->
        <rect x="20" y="42" width="54" height="34" fill="#1e293b" stroke="${p1}" stroke-width="1.3"/>
        <rect x="76" y="32" width="22" height="44" rx="8" fill="#172033" stroke="${p1}" stroke-width="1.3"/>
        <!-- Rozgrzane okna pieców -->
        <g fill="url(#m2_${uid})">
          <rect x="26" y="50" width="12" height="10" rx="1.5"/>
          <rect x="42" y="50" width="12" height="10" rx="1.5"/>
          <rect x="58" y="50" width="10" height="10" rx="1.5"/>
        </g>
        <rect x="26" y="65" width="42" height="4" rx="1" fill="${p1}" opacity="0.65"/>
      `;
    }

    if (artType === 'bank') {
      return `
        ${stars}${ground}
        <!-- Schody i podstawa banku -->
        <rect x="18" y="71" width="84" height="5" fill="#334155"/>
        <rect x="22" y="34" width="76" height="37" fill="#1e293b" stroke="${p1}" stroke-width="1.3"/>
        <!-- Neoklasyczny tympanon -->
        <polygon points="16,34 60,14 104,34" fill="url(#m1_${uid})" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.2"/>
        <!-- 4 kolumny -->
        <g fill="#cbd5e1">
          <rect x="28" y="36" width="6" height="35"/><rect x="44" y="36" width="6" height="35"/>
          <rect x="70" y="36" width="6" height="35"/><rect x="86" y="36" width="6" height="35"/>
        </g>
        <!-- Centralne drzwi skarbca -->
        <circle cx="60" cy="54" r="9.5" fill="#090d16" stroke="#fde047" stroke-width="1.8"/>
        <circle cx="60" cy="54" r="3.5" fill="#fde047"/>
      `;
    }

    if (artType === 'tech') {
      return `
        ${stars}${ground}
        <!-- Futurystyczny kampus technologiczny -->
        <polygon points="20,76 26,34 66,22 98,38 94,76" fill="#111827" stroke="${p1}" stroke-width="1.5"/>
        <polygon points="26,34 66,22 66,76 20,76" fill="url(#m1_${uid})" opacity="0.32"/>
        <!-- Świecące linie obwodów na fasadzie -->
        <path d="M30 44 H58 L66 52 H88 M30 58 H54 L62 66 H86" fill="none" stroke="${p1}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="58" cy="44" r="2.2" fill="#ffffff"/>
        <circle cx="88" cy="52" r="2.2" fill="#fde047"/>
        <circle cx="86" cy="66" r="2.2" fill="#ffffff"/>
        <!-- Antena satelitarna na dachu -->
        <path d="M66 22 L66 11 M58 14 Q66 7 74 14" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
      `;
    }

    if (artType === 'holding') {
      return `
        ${stars}${ground}
        <!-- Bliźniacze wieże połączone mostem powietrznym -->
        <rect x="24" y="16" width="24" height="60" fill="url(#m1_${uid})" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.1"/>
        <rect x="72" y="16" width="24" height="60" fill="url(#m2_${uid})" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.1"/>
        <rect x="48" y="34" width="24" height="9" fill="#0f172a" stroke="#fde047" stroke-width="1.4"/>
        <line x1="36" y1="7" x2="36" y2="16" stroke="#fde047" stroke-width="1.5"/>
        <line x1="84" y1="7" x2="84" y2="16" stroke="#fde047" stroke-width="1.5"/>
        <!-- Podświetlenie okien -->
        <g fill="#090d16" opacity="0.42">
          <rect x="28" y="22" width="16" height="4"/><rect x="28" y="30" width="16" height="4"/><rect x="28" y="46" width="16" height="4"/><rect x="28" y="56" width="16" height="4"/>
          <rect x="76" y="22" width="16" height="4"/><rect x="76" y="30" width="16" height="4"/><rect x="76" y="46" width="16" height="4"/><rect x="76" y="56" width="16" height="4"/>
        </g>
        <circle cx="60" cy="38.5" r="2.5" fill="#fde047"/>
      `;
    }

    // artType === 'mega_estate'
    return `
      ${stars}${ground}
      <ellipse cx="60" cy="48" rx="45" ry="30" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.65"/>
      <!-- Boczne wieże metropolii -->
      <polygon points="18,76 24,38 38,34 38,76" fill="#1e293b" stroke="${p1}" stroke-width="1.2"/>
      <polygon points="102,76 96,38 82,34 82,76" fill="#1e293b" stroke="${p1}" stroke-width="1.2"/>
      <!-- Centralna iglica cytadeli MEGA -->
      <polygon points="42,76 47,26 60,7 73,26 78,76" fill="url(#m1_${uid})" stroke="#fde047" stroke-width="1.6"/>
      <polygon points="60,7 73,26 60,76" fill="${p2}" opacity="0.48"/>
      <line x1="60" y1="18" x2="60" y2="74" stroke="#ffffff" stroke-opacity="0.72" stroke-width="1.5"/>
      <polygon points="60,26 67,36 60,46 53,36" fill="#fde047"/>
      <rect x="49" y="58" width="22" height="18" rx="2" fill="#090d16" stroke="#fde047" stroke-width="1.1"/>
    `;
  }

  // --- GŁÓWNA FUNKCJA: RENDER PRZEDMIOTU (RUDA) LUB KARTY (NIERUCHOMOŚĆ) ---
  function renderItemArt(itemOrDef, opts = {}) {
    if (!itemOrDef) return '';
    const kind = itemOrDef.kind === 'card' ? 'card' : 'item';
    const stage = itemOrDef.stage || (itemOrDef.isMega ? 'mega_ore' : 'raw');
    const artType = itemOrDef.artType || (kind === 'card' ? 'office' : stage);
    const finish = opts.finish || itemOrDef.finish || 'standard';
    const isMega = Boolean(itemOrDef.isMega || itemOrDef.rarity === 'mega');
    const palette = Array.isArray(itemOrDef.palette) ? itemOrDef.palette : [];
    const rCol = safeColor(opts.rarityColor || (itemOrDef.rarityDef && itemOrDef.rarityDef.color), '#38bdf8');
    const p1 = safeColor(palette[0], rCol);
    const p2 = safeColor(palette[1], '#1e293b');
    const cls = opts.className ? ` class="${opts.className}"` : '';

    const key = `it|${kind}|${artType}|${stage}|${p1}|${p2}|${rCol}|${finish}|${isMega ? 1 : 0}`;
    const cached = cacheGet(key);
    if (cached && !opts.className) return cached;

    const uid = hashKey(key);
    const isCard = kind === 'card';
    const bgFill = isCard ? `url(#sky_${uid})` : `url(#bg_${uid})`;
    const body = isCard
      ? renderCardBody(uid, artType, p1, p2)
      : renderOreBody(uid, stage, p1, p2);

    const svg = `<svg${cls} viewBox="0 0 120 96" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>${buildCommonDefs(uid, p1, p2, rCol)}</defs>
      <rect x="1" y="1" width="118" height="94" rx="${isCard ? 10 : 12}" fill="${bgFill}" stroke="${rCol}" stroke-opacity="${isMega ? '0.8' : '0.35'}" stroke-width="1.2"/>
      ${body}
      ${renderFinishOverlay(uid, finish, isMega, isCard)}
    </svg>`;

    if (!opts.className) cacheSet(key, svg);
    return svg;
  }

  // --- ILUSTRACJE KONTENERÓW (SKRZYNKI, PACZKI, ZDRAPKI) ---
  function renderContainerArt(type, def) {
    if (!def) return '';
    const acc = safeColor(def.accent, '#38bdf8');
    const sec = safeColor(def.foilColor || def.accent2, '#1e293b');
    const key = `ct|${type}|${def.id || ''}|${acc}|${sec}`;
    const cached = cacheGet(key);
    if (cached) return cached;

    const uid = hashKey(key);
    let inner = '';

    if (type === 'case') {
      // Pancerna skrzynia górnicza na rudy
      inner = `
        <rect x="14" y="24" width="92" height="58" rx="9" fill="#111827" stroke="${acc}" stroke-width="2"/>
        <rect x="14" y="24" width="92" height="20" rx="7" fill="url(#m1_${uid})" opacity="0.72"/>
        <line x1="14" y1="45" x2="106" y2="45" stroke="#090d16" stroke-width="2.5"/>
        <rect x="28" y="16" width="64" height="9" rx="3" fill="#1e293b" stroke="${acc}" stroke-width="1.3"/>
        <rect x="50" y="38" width="20" height="16" rx="4" fill="#090d16" stroke="${acc}" stroke-width="1.8"/>
        <circle cx="60" cy="46" r="3.5" fill="${acc}"/>
        <line x1="26" y1="54" x2="26" y2="74" stroke="${acc}" stroke-opacity="0.45" stroke-width="2"/>
        <line x1="94" y1="54" x2="94" y2="74" stroke="${acc}" stroke-opacity="0.45" stroke-width="2"/>
      `;
    } else if (type === 'pack') {
      // Foliowy Booster Pack nieruchomości
      inner = `
        <rect x="28" y="10" width="64" height="76" rx="7" fill="url(#sky_${uid})" stroke="${acc}" stroke-width="2"/>
        <rect x="28" y="10" width="64" height="10" fill="${acc}" opacity="0.45"/>
        <rect x="28" y="76" width="64" height="10" fill="${acc}" opacity="0.45"/>
        <polygon points="44,64 44,36 60,24 76,36 76,64" fill="url(#m1_${uid})" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.1"/>
        <rect x="54" y="48" width="12" height="16" fill="#090d16"/>
      `;
    } else {
      // Bilet zdrapki
      inner = `
        <rect x="14" y="20" width="92" height="56" rx="9" fill="#111827" stroke="${acc}" stroke-width="2"/>
        <rect x="22" y="32" width="76" height="32" rx="5" fill="url(#m1_${uid})" opacity="0.85"/>
        <line x1="28" y1="42" x2="92" y2="42" stroke="#090d16" stroke-opacity="0.35" stroke-width="2"/>
        <line x1="28" y1="54" x2="92" y2="54" stroke="#090d16" stroke-opacity="0.35" stroke-width="2"/>
        <circle cx="60" cy="48" r="7" fill="#090d16" stroke="#fde047" stroke-width="1.6"/>
        <path d="M60 43 L61.6 46.6 L65.5 47 L62.5 49.5 L63.4 53.2 L60 51.2 L56.6 53.2 L57.5 49.5 L54.5 47 L58.4 46.6 Z" fill="#fde047"/>
      `;
    }

    const svg = `<svg viewBox="0 0 120 96" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>${buildCommonDefs(uid, acc, sec, acc)}</defs>
      ${inner}
    </svg>`;

    return cacheSet(key, svg);
  }

  window.VaultArt = Object.freeze({
    renderItemArt,
    renderContainerArt
  });
})();
