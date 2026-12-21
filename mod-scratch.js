/* ==========================================================================
   MECEPY VAULT — Etap 3 (3/3): Moduł Zdrapek fizycznych (<canvas>)
   Rejestracja: window.MecepyVault.registerGame({ id: 'scratch', category: 'shop' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const SCRATCH_DICT = {
    pl: {
      'scratch.choose': 'Wybierz zdrapkę',
      'scratch.ruleHint': 'Traf 3 takie same kwoty, aby wygrać',
      'scratch.buyBtn': 'Kup zdrapkę ({price})',
      'scratch.buyAgain': 'Kolejna zdrapka ({price})',
      'scratch.revealAll': 'Zdrap wszystko',
      'scratch.scratchHere': 'ZDRAP TUTAJ',
      'scratch.dragHint': 'Przeciągnij myszką lub palcem po folii',
      'scratch.progress': 'Zdrapano: {pct}%',
      'scratch.resumed': 'Wznowiono aktywną zdrapkę',
      'scratch.finishFirst': 'Najpierw dokończ obecną zdrapkę.',
      'scratch.winTitle': 'Wygrana: +{prize}!',
      'scratch.missTitle': 'Pusty los — spróbuj ponownie',
      'scratch.prizesTable': 'Tabela wygranych i szans',
      'scratch.lockedLevel': 'Wymagany poz. {lvl}',
      'scratch.seasonalTag': 'Sezonowa',
      'scratch.spaceHint': 'Spacja: kup / zdrap wszystko',
      'scratch.idleTitle': 'Gotowa do gry',
      'scratch.idleSub': 'Kup los, aby odsłonić 6 ukrytych pól'
    },
    en: {
      'scratch.choose': 'Select a scratch card',
      'scratch.ruleHint': 'Match 3 identical prizes to win',
      'scratch.buyBtn': 'Buy card ({price})',
      'scratch.buyAgain': 'Buy another ({price})',
      'scratch.revealAll': 'Scratch all',
      'scratch.scratchHere': 'SCRATCH HERE',
      'scratch.dragHint': 'Drag with mouse or finger across the foil',
      'scratch.progress': 'Scratched: {pct}%',
      'scratch.resumed': 'Active scratch card resumed',
      'scratch.finishFirst': 'Finish your current scratch card first.',
      'scratch.winTitle': 'You won +{prize}!',
      'scratch.missTitle': 'No prize — try again',
      'scratch.prizesTable': 'Prize table & odds',
      'scratch.lockedLevel': 'Lvl {lvl} required',
      'scratch.seasonalTag': 'Seasonal',
      'scratch.spaceHint': 'Space: buy / scratch all',
      'scratch.idleTitle': 'Ready to play',
      'scratch.idleSub': 'Buy a ticket to reveal 6 hidden fields'
    },
    es: {
      'scratch.choose': 'Elige un rasca',
      'scratch.ruleHint': 'Consigue 3 premios iguales para ganar',
      'scratch.buyBtn': 'Comprar rasca ({price})',
      'scratch.buyAgain': 'Otro rasca ({price})',
      'scratch.revealAll': 'Rascar todo',
      'scratch.scratchHere': 'RASCA AQUÍ',
      'scratch.dragHint': 'Desliza el ratón o el dedo sobre la lámina',
      'scratch.progress': 'Rascado: {pct}%',
      'scratch.resumed': 'Rasca activo reanudado',
      'scratch.finishFirst': 'Termina primero tu rasca actual.',
      'scratch.winTitle': '¡Ganaste +{prize}!',
      'scratch.missTitle': 'Sin premio — inténtalo de nuevo',
      'scratch.prizesTable': 'Tabla de premios y probabilidades',
      'scratch.lockedLevel': 'Requiere niv. {lvl}',
      'scratch.seasonalTag': 'Temporada',
      'scratch.spaceHint': 'Espacio: comprar / rascar todo',
      'scratch.idleTitle': 'Listo para jugar',
      'scratch.idleSub': 'Compra un boleto para descubrir 6 casillas'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModScratchStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModScratchStyles';
    style.textContent = `
      .vs-selector-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 10px;
      }
      .vs-card-tile {
        --sc-acc: var(--v-accent);
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 13px;
        border-radius: var(--v-radius-md);
        background: linear-gradient(165deg, rgba(255,255,255,0.045), rgba(8,10,16,0.94));
        border: 1px solid var(--v-border);
        border-top: 2px solid var(--sc-acc);
        color: var(--v-text);
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: transform 0.16s var(--v-ease), border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .vs-card-tile:hover {
        transform: translateY(-2px);
        border-color: var(--sc-acc);
      }
      .vs-card-tile.active {
        border-color: var(--sc-acc);
        box-shadow: 0 0 0 1px var(--sc-acc), 0 12px 28px -16px var(--sc-acc);
        background: linear-gradient(165deg, rgba(255,255,255,0.085), rgba(10,13,20,0.96));
      }
      .vs-card-tile.is-locked {
        opacity: 0.56;
      }
      .vs-tile-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .vs-tile-icon {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        background: rgba(255,255,255,0.05);
        border: 1px solid var(--v-border);
        display: grid;
        place-items: center;
        font-size: 1.15rem;
        color: var(--sc-acc);
        text-shadow: 0 0 12px var(--sc-acc);
      }
      .vs-tile-name {
        font-size: 0.88rem;
        font-weight: 700;
        line-height: 1.25;
      }
      .vs-tile-price {
        font-size: 0.84rem;
        font-weight: 700;
        margin-top: auto;
      }

      /* Bilet zdrapki */
      .vs-ticket {
        --sc-acc: var(--v-accent);
        --sc-foil: #64748b;
        width: min(500px, 100%);
        border-radius: var(--v-radius-lg);
        background:
          radial-gradient(circle at 50% 0%, rgba(255,255,255,0.09), transparent 65%),
          linear-gradient(170deg, #141925 0%, #090c13 100%);
        border: 1.5px solid var(--sc-acc);
        box-shadow: 0 22px 48px -20px var(--sc-acc), inset 0 1px 0 rgba(255,255,255,0.08);
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        position: relative;
        overflow: hidden;
      }
      .vs-ticket-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .vs-ticket-title {
        font-size: 0.98rem;
        font-weight: 800;
        letter-spacing: 0.03em;
        color: var(--v-text);
      }
      .vs-ticket-sub {
        font-size: 0.73rem;
        color: var(--v-text-secondary);
      }

      /* Obszar zdrapywania (siatka 3x2 + warstwa Canvas) */
      .vs-surface {
        position: relative;
        width: 100%;
        aspect-ratio: 460 / 252;
        border-radius: 12px;
        background: rgba(6, 8, 13, 0.94);
        border: 1px solid var(--v-border-strong);
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
      }
      .vs-cells {
        position: absolute;
        inset: 0;
        padding: 10px;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .vs-cell {
        --cell-col: var(--v-text-secondary);
        border-radius: 9px;
        background: linear-gradient(165deg, rgba(255,255,255,0.05), rgba(10,12,18,0.95));
        border: 1px solid var(--v-border);
        border-bottom: 2px solid var(--cell-col);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 6px;
        text-align: center;
        transition: transform 0.22s var(--v-ease), border-color 0.22s ease, box-shadow 0.22s ease;
      }
      .vs-cell-icon {
        font-size: 1.25rem;
        color: var(--cell-col);
        line-height: 1;
      }
      .vs-cell-val {
        font-size: 0.84rem;
        font-weight: 800;
        color: var(--v-text);
        font-variant-numeric: tabular-nums;
        line-height: 1.15;
      }
      .vs-cell.is-match {
        border-color: var(--cell-col);
        background: radial-gradient(circle at 50% 40%, rgba(255,255,255,0.12), rgba(12,15,22,0.95));
        box-shadow: 0 0 22px -6px var(--cell-col), inset 0 0 14px rgba(255,255,255,0.08);
        transform: scale(1.03);
      }

      /* Stan spoczynkowy przed zakupem */
      .vs-idle-cover {
        position: absolute;
        inset: 0;
        z-index: 4;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 16px;
        text-align: center;
        background:
          radial-gradient(circle at 50% 35%, rgba(255,255,255,0.1), transparent 65%),
          linear-gradient(145deg, rgba(16, 20, 30, 0.94), rgba(8, 10, 16, 0.97));
      }
      .vs-idle-emblem {
        width: 54px;
        height: 54px;
        border-radius: 50%;
        border: 1.5px solid var(--sc-acc);
        background: rgba(255,255,255,0.04);
        display: grid;
        place-items: center;
        font-size: 1.7rem;
        color: var(--sc-acc);
        box-shadow: 0 0 24px -6px var(--sc-acc);
      }

      /* Canvas folii zdrapki */
      .vs-foil-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 5;
        display: block;
        touch-action: none;
        cursor: crosshair;
        transition: opacity 0.34s var(--v-ease);
      }
      .vs-foil-canvas.is-clearing {
        opacity: 0;
        pointer-events: none;
      }

      /* Pasek postępu i banner wyniku */
      .vs-progress-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 0.76rem;
        color: var(--v-text-secondary);
      }
      .vs-result-banner {
        width: min(500px, 100%);
        padding: 12px 16px;
        border-radius: var(--v-radius-md);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 0.92rem;
        font-weight: 700;
        animation: vFadeUp 0.24s var(--v-ease) both;
      }
      .vs-result-banner.is-win {
        background: rgba(52, 211, 153, 0.12);
        border: 1px solid rgba(52, 211, 153, 0.42);
        color: var(--v-ok);
      }
      .vs-result-banner.is-miss {
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid var(--v-border-strong);
        color: var(--v-text-secondary);
      }

      .vs-controls {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      /* Tabela nagród pod sceną */
      .vs-prizes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 8px;
      }
      .vs-prize-row {
        --p-col: var(--v-text-muted);
        padding: 10px;
        border-radius: var(--v-radius-sm);
        background: rgba(255,255,255,0.025);
        border: 1px solid var(--v-border);
        border-left: 3px solid var(--p-col);
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      @media (max-width: 600px) {
        .vs-selector-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .vs-ticket {
          padding: 12px;
        }
        .vs-cells {
          padding: 7px;
          gap: 6px;
        }
        .vs-cell-val {
          font-size: 0.74rem;
        }
        .vs-buy-btn {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createScratchModule() {
    let V = null;
    let rootEl = null;

    const LOGICAL_W = 460;
    const LOGICAL_H = 252;
    const MASK_COLS = 32;
    const MASK_ROWS = 20;
    const MASK_TOTAL = MASK_COLS * MASK_ROWS;
    const AUTO_REVEAL_PCT = 62;
    const BRUSH_RADIUS = 24;

    let selectedScratchId = null;
    let phase = 'idle'; // 'idle' | 'scratching' | 'revealed'
    let activeSession = null;
    let lastReveal = null;
    let resumedNotice = false;

    // Stan fizycznego zdrapywania
    let canvasEl = null;
    let ctx = null;
    let isDrawing = false;
    let lastPt = null;
    let mask = new Uint8Array(MASK_TOTAL);
    let scratchedCount = 0;
    let scratchedPct = 0;
    let strokesLog = []; // zapis segmentów do bezstratnego odtworzenia przy zmianie języka
    let lastSparkTs = 0;
    let revealLock = false;

    let timers = [];
    let unsubs = [];
    let keydownHandler = null;

    function getSelectedScratch() {
      const list = V.Catalog.SCRATCH_CARDS || [];
      if (!list.length) return null;
      return V.Catalog.getScratch(selectedScratchId) || list[0];
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function addTimer(fn, ms) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function getTierColor(tier) {
      if (!tier || tier === 'miss') return '#687082';
      const r = V.Catalog.RARITIES[tier];
      return r ? r.color : '#38bdf8';
    }

    function getTierIcon(tier) {
      switch (tier) {
        case 'mythic': return '★';
        case 'legendary': return '♛';
        case 'epic': return '❖';
        case 'rare': return '◈';
        case 'uncommon': return '✦';
        case 'common': return '●';
        default: return '×';
      }
    }

    function resetScratchMask() {
      mask = new Uint8Array(MASK_TOTAL);
      scratchedCount = 0;
      scratchedPct = 0;
      strokesLog = [];
      isDrawing = false;
      lastPt = null;
      revealLock = false;
    }

    // --- RYSOWANIE WARSTWY METALICZNEJ FOLII NA <canvas> ---
    function paintFoilLayer(scratchDef, replayStrokes = false) {
      if (!canvasEl || !scratchDef) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(LOGICAL_W * dpr);
      canvasEl.height = Math.round(LOGICAL_H * dpr);

      ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      const baseCol = scratchDef.foilColor || '#64748b';
      const accCol = scratchDef.accent || '#cbd5e1';

      // Metaliczny gradient bazowy
      const grad = ctx.createLinearGradient(0, 0, LOGICAL_W, LOGICAL_H);
      grad.addColorStop(0, baseCol);
      grad.addColorStop(0.32, accCol);
      grad.addColorStop(0.55, baseCol);
      grad.addColorStop(0.84, accCol);
      grad.addColorStop(1, baseCol);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtelny skośny wzór folii zdrapkowej
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 6;
      for (let x = -LOGICAL_H; x < LOGICAL_W + LOGICAL_H; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + LOGICAL_H, LOGICAL_H);
        ctx.stroke();
      }

      // Delikatne przyciemnienie krawędzi
      const vig = ctx.createRadialGradient(
        LOGICAL_W / 2, LOGICAL_H / 2, 30,
        LOGICAL_W / 2, LOGICAL_H / 2, LOGICAL_W * 0.65
      );
      vig.addColorStop(0, 'rgba(255,255,255,0.1)');
      vig.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Ramka wewnętrzna + napis "ZDRAP TUTAJ"
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, 10, LOGICAL_W - 20, LOGICAL_H - 20);

      ctx.fillStyle = 'rgba(7, 9, 14, 0.72)';
      ctx.beginPath();
      const pillW = 196;
      const pillH = 42;
      const px = (LOGICAL_W - pillW) / 2;
      const py = (LOGICAL_H - pillH) / 2;
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(px, py, pillW, pillH, 21);
      } else {
        ctx.rect(px, py, pillW, pillH);
      }
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(V.t('scratch.scratchHere'), LOGICAL_W / 2, LOGICAL_H / 2 + 1);
      ctx.restore();

      // Jeśli odtwarzamy warstwę (np. po zmianie języka w trakcie zdrapywania), nanosimy zapisane pociągnięcia
      if (replayStrokes && strokesLog.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = BRUSH_RADIUS * 2;
        strokesLog.forEach((seg) => {
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        });
        ctx.restore();
      }
    }

    function markMaskCircle(cx, cy) {
      const r = BRUSH_RADIUS * 0.92;
      const cellW = LOGICAL_W / MASK_COLS;
      const cellH = LOGICAL_H / MASK_ROWS;

      const cMin = Math.max(0, Math.floor((cx - r) / cellW));
      const cMax = Math.min(MASK_COLS - 1, Math.floor((cx + r) / cellW));
      const rMin = Math.max(0, Math.floor((cy - r) / cellH));
      const rMax = Math.min(MASK_ROWS - 1, Math.floor((cy + r) / cellH));
      const rSq = r * r;

      for (let row = rMin; row <= rMax; row++) {
        const py = (row + 0.5) * cellH;
        const dy = py - cy;
        for (let col = cMin; col <= cMax; col++) {
          const idx = row * MASK_COLS + col;
          if (mask[idx] === 1) continue;
          const px = (col + 0.5) * cellW;
          const dx = px - cx;
          if (dx * dx + dy * dy <= rSq) {
            mask[idx] = 1;
            scratchedCount++;
          }
        }
      }
    }

    function eraseSegment(x1, y1, x2, y2, clientX, clientY) {
      if (!ctx || phase !== 'scratching' || revealLock) return;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = BRUSH_RADIUS * 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      if (strokesLog.length < 2500) {
        strokesLog.push({ x1, y1, x2, y2 });
      }

      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(1, Math.ceil(dist / 10));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        markMaskCircle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
      }

      // Dźwięk zdrapywania skalowany prędkością ruchu
      const speedNorm = Math.min(1, Math.max(0.2, dist / 28));
      V.Audio.playScratch(speedNorm);

      // Drobne opiłki folii w trybie Full (lekko dławione, by zachować 60+ FPS na telefonie)
      const now = performance.now();
      if (V.Fx.getAnimLevel() === 'full' && dist > 3 && now - lastSparkTs > 85) {
        lastSparkTs = now;
        const scDef = getSelectedScratch();
        V.Fx.burst({
          x: clientX,
          y: clientY,
          count: 4,
          colors: [scDef ? scDef.accent : '#cbd5e1', '#ffffff'],
          shape: 'spark',
          size: 2.2,
          speedMin: 0.8,
          speedMax: 2.6,
          lift: 0.4,
          gravity: 0.16,
          decay: 0.045
        });
      }

      const nextPct = Math.min(100, Math.round((scratchedCount / MASK_TOTAL) * 100));
      if (nextPct !== scratchedPct) {
        scratchedPct = nextPct;
        updateProgressUi();
      }

      if (scratchedPct >= AUTO_REVEAL_PCT) {
        completeScratchReveal();
      }
    }

    function clientToLogical(clientX, clientY) {
      if (!canvasEl) return { x: 0, y: 0 };
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
      return {
        x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
        y: ((clientY - rect.top) / rect.height) * LOGICAL_H
      };
    }

    function bindCanvasPointerEvents() {
      if (!canvasEl) return;

      canvasEl.addEventListener('pointerdown', (e) => {
        if (phase !== 'scratching' || revealLock) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        try { canvasEl.setPointerCapture(e.pointerId); } catch (err) {}
        isDrawing = true;
        const pt = clientToLogical(e.clientX, e.clientY);
        lastPt = pt;
        eraseSegment(pt.x, pt.y, pt.x + 0.1, pt.y + 0.1, e.clientX, e.clientY);
      });

      canvasEl.addEventListener('pointermove', (e) => {
        if (!isDrawing || phase !== 'scratching' || revealLock) return;
        e.preventDefault();
        const pt = clientToLogical(e.clientX, e.clientY);
        const prev = lastPt || pt;
        eraseSegment(prev.x, prev.y, pt.x, pt.y, e.clientX, e.clientY);
        lastPt = pt;
      });

      const stopDraw = (e) => {
        if (!isDrawing) return;
        isDrawing = false;
        lastPt = null;
        if (e && e.pointerId != null) {
          try { canvasEl.releasePointerCapture(e.pointerId); } catch (err) {}
        }
      };

      canvasEl.addEventListener('pointerup', stopDraw);
      canvasEl.addEventListener('pointercancel', stopDraw);
    }

    function updateProgressUi() {
      const txt = rootEl && rootEl.querySelector('#vsProgressText');
      const fill = rootEl && rootEl.querySelector('#vsProgressFill');
      if (txt) txt.textContent = V.t('scratch.progress', { pct: scratchedPct });
      if (fill) fill.style.width = `${scratchedPct}%`;
    }

    // --- KUPNO I ODKRYCIE ZDRAPKI ---
    function startBuyScratch() {
      if (phase === 'scratching') {
        V.toast(V.t('scratch.finishFirst'), 'warn');
        return;
      }

      const scDef = getSelectedScratch();
      if (!scDef) return;

      const s = V.State.getState();
      const animLevel = V.Fx.getAnimLevel();
      const instant = animLevel === 'off' || Boolean(s && s.settings && s.settings.fastOpen);

      const res = V.buyScratch(scDef.id, { instant });
      if (!res.ok) {
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      clearTimers();
      resumedNotice = Boolean(res.resumed);

      if (res.instant) {
        activeSession = null;
        lastReveal = res;
        phase = 'revealed';
        renderTicket();
        renderActionButtons();
        renderResultBanner();
        renderSelector();
        triggerRevealFeedback(res);
        return;
      }

      // Tryb interaktywny (z zapisaną sesją chroniącą przed F5)
      activeSession = res.session;
      selectedScratchId = res.session.scratchId;
      lastReveal = null;
      resetScratchMask();
      phase = 'scratching';

      V.Audio.playClick();
      renderSelector();
      renderTicket(false);
      renderActionButtons();
      renderResultBanner();
    }

    function completeScratchReveal() {
      if (phase !== 'scratching' || !activeSession || revealLock) return;
      revealLock = true;
      isDrawing = false;

      const sessionId = activeSession.sessionId;
      const res = V.revealScratch(sessionId);
      if (!res.ok) {
        revealLock = false;
        V.toast(V.errorMessage(res.errorCode, res), 'error');
        return;
      }

      activeSession = null;
      resumedNotice = false;
      lastReveal = res;
      scratchedPct = 100;
      updateProgressUi();

      const animLevel = V.Fx.getAnimLevel();
      if (canvasEl && animLevel !== 'off') {
        canvasEl.classList.add('is-clearing');
      }

      const finish = () => {
        phase = 'revealed';
        revealLock = false;
        renderTicket();
        renderActionButtons();
        renderResultBanner();
        renderSelector();
        triggerRevealFeedback(res);
      };

      if (animLevel === 'off') {
        finish();
      } else {
        addTimer(finish, 260);
      }
    }

    function triggerRevealFeedback(res) {
      if (!res || !res.outcome) return;
      const won = Boolean(res.won && res.outcome.amount > 0);
      const tier = res.outcome.tier || 'common';
      V.Audio.playScratchReveal(won, tier);

      const ticketEl = rootEl && rootEl.querySelector('#vsTicket');
      if (won) {
        if (tier === 'common') {
          V.Fx.burst({ origin: ticketEl, count: 22, colors: ['#fbbf24', '#34d399', '#ffffff'], shape: 'spark' });
        } else {
          V.Fx.celebrateRarity(tier, tier === 'mythic' ? 'gold' : 'standard', ticketEl);
        }
      }
    }

    // --- RENDEROWANIE INTERFEJSU MODUŁU ---
    function renderLayout(replayStrokes = false) {
      if (!rootEl) return;
      const scDef = getSelectedScratch();
      if (!scDef) return;
      selectedScratchId = scDef.id;

      const s = V.State.getState();
      const fastOpen = Boolean(s && s.settings && s.settings.fastOpen);

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('scratch.choose'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('scratch.spaceHint'))}</span>
          </div>
          <div class="vs-selector-grid" id="vsSelectorGrid"></div>
        </div>

        <div class="v-stage" id="vsStage">
          <div id="vsTicketHost" style="width:100%;display:flex;justify-content:center;"></div>
          <div id="vsResultArea" style="width:100%;display:flex;justify-content:center;"></div>

          <div class="vs-controls">
            <div class="v-btn-row">
              <label class="v-toggle-row" style="padding:6px 10px;gap:8px;">
                <span style="font-size:0.77rem;font-weight:600;color:var(--v-text-secondary);">${V.escapeHtml(V.t('action.openFast'))}</span>
                <span class="v-switch">
                  <input type="checkbox" id="vsFastOpenChk" ${fastOpen ? 'checked' : ''} />
                  <span class="v-slider"></span>
                </span>
              </label>
              <button type="button" class="v-btn v-btn-secondary v-btn-sm" id="vsOddsBtn">${V.escapeHtml(V.t('action.odds'))} %</button>
            </div>

            <div class="v-btn-row" id="vsActionButtons"></div>
          </div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('scratch.prizesTable'))}</span>
            <strong style="font-size:0.82rem;color:var(--v-text-secondary);" id="vsPrizesTitle"></strong>
          </div>
          <div class="vs-prizes-grid" id="vsPrizesGrid"></div>
        </div>
      `;

      renderSelector();
      renderTicket(replayStrokes);
      renderActionButtons();
      renderResultBanner();
      renderPrizesTable();
      bindEvents();
    }

    function renderSelector() {
      const grid = rootEl && rootEl.querySelector('#vsSelectorGrid');
      if (!grid) return;

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const seasonalOn = V.Economy.isSeasonalEventActive();

      grid.innerHTML = V.Catalog.SCRATCH_CARDS.map((sc) => {
        const isActive = sc.id === selectedScratchId;
        const levelLocked = lvl < (sc.minLevel || 1);
        const seasonLocked = Boolean(sc.seasonal && !seasonalOn && V.Economy.getBalance(sc.currency) < sc.price);
        const isLocked = levelLocked || seasonLocked;
        const isActiveSessCard = Boolean(activeSession && activeSession.scratchId === sc.id);

        let badge = '';
        if (isActiveSessCard) {
          badge = `<span class="v-tag" style="color:var(--v-warn);border-color:rgba(251,191,36,0.45);background:rgba(251,191,36,0.12);">${V.escapeHtml(V.t('ui.hubActiveSession'))}</span>`;
        } else if (levelLocked) {
          badge = `<span class="v-tag" style="color:var(--v-danger);border-color:rgba(248,113,113,0.4);">${V.escapeHtml(V.t('scratch.lockedLevel', { lvl: sc.minLevel }))}</span>`;
        } else if (sc.seasonal) {
          badge = `<span class="v-tag" style="color:var(--c-st);border-color:rgba(52,211,153,0.45);background:rgba(52,211,153,0.12);">${V.escapeHtml(V.t('scratch.seasonalTag'))}</span>`;
        }

        return `
          <button type="button" class="vs-card-tile ${isActive ? 'active' : ''} ${isLocked ? 'is-locked' : ''}"
            data-vs-select="${V.escapeHtml(sc.id)}"
            style="--sc-acc:${V.escapeHtml(sc.accent || '#f59e0b')};">
            <div class="vs-tile-head">
              <span class="vs-tile-icon" aria-hidden="true">✦</span>
              ${badge}
            </div>
            <div class="vs-tile-name">${V.escapeHtml(V.pick(sc.name))}</div>
            <div class="vs-tile-price">${V.UI.formatCurrencyInline(sc.currency, sc.price)}</div>
          </button>
        `;
      }).join('');
    }

    function renderTicket(replayStrokes = false) {
      const host = rootEl && rootEl.querySelector('#vsTicketHost');
      const scDef = getSelectedScratch();
      if (!host || !scDef) return;

      const gridData = phase === 'scratching' && activeSession
        ? activeSession.visualGrid
        : (phase === 'revealed' && lastReveal ? lastReveal.visualGrid : []);

      const cellsHtml = (Array.isArray(gridData) ? gridData : []).map((cell) => {
        const col = getTierColor(cell.tier);
        const isHighlight = phase === 'revealed' && Boolean(cell.match);
        const valText = cell.amount > 0
          ? `${V.formatNumber(cell.amount)} ${V.t(`currency.${cell.currency}.short`)}`
          : V.pick(cell.label);

        return `
          <div class="vs-cell ${isHighlight ? 'is-match' : ''}" style="--cell-col:${col};">
            <span class="vs-cell-icon" aria-hidden="true">${getTierIcon(cell.tier)}</span>
            <span class="vs-cell-val">${V.escapeHtml(valText)}</span>
          </div>
        `;
      }).join('');

      const badgeHtml = resumedNotice && phase === 'scratching'
        ? `<span class="v-tag" style="color:var(--v-warn);border-color:rgba(251,191,36,0.45);">${V.escapeHtml(V.t('scratch.resumed'))}</span>`
        : `<span class="v-tag" style="color:${V.escapeHtml(scDef.accent || '#f59e0b')};">${V.UI.formatCurrencyInline(scDef.currency, scDef.price)}</span>`;

      host.innerHTML = `
        <div class="vs-ticket" id="vsTicket" style="--sc-acc:${V.escapeHtml(scDef.accent || '#f59e0b')};--sc-foil:${V.escapeHtml(scDef.foilColor || '#64748b')};">
          <div class="vs-ticket-head">
            <div>
              <div class="vs-ticket-title">${V.escapeHtml(V.pick(scDef.name))}</div>
              <div class="vs-ticket-sub">${V.escapeHtml(V.t('scratch.ruleHint'))}</div>
            </div>
            ${badgeHtml}
          </div>

          <div class="vs-surface">
            <div class="vs-cells">${cellsHtml}</div>
            ${phase === 'idle' ? `
              <div class="vs-idle-cover">
                <span class="vs-idle-emblem" aria-hidden="true">✦</span>
                <strong style="font-size:0.94rem;">${V.escapeHtml(V.t('scratch.idleTitle'))}</strong>
                <span style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('scratch.idleSub'))}</span>
              </div>
            ` : ''}
            ${phase === 'scratching' ? `<canvas class="vs-foil-canvas" id="vsFoilCanvas"></canvas>` : ''}
          </div>

          ${phase === 'scratching' ? `
            <div class="vs-progress-row">
              <span>${V.escapeHtml(V.t('scratch.dragHint'))}</span>
              <strong id="vsProgressText" style="font-variant-numeric:tabular-nums;">${V.escapeHtml(V.t('scratch.progress', { pct: scratchedPct }))}</strong>
            </div>
            <div class="v-chance-bar">
              <div class="v-chance-fill" id="vsProgressFill" style="width:${scratchedPct}%;"></div>
            </div>
          ` : ''}
        </div>
      `;

      if (phase === 'scratching') {
        canvasEl = host.querySelector('#vsFoilCanvas');
        paintFoilLayer(scDef, replayStrokes);
        bindCanvasPointerEvents();
      } else {
        canvasEl = null;
        ctx = null;
      }
    }

    function renderActionButtons() {
      const wrap = rootEl && rootEl.querySelector('#vsActionButtons');
      const scDef = getSelectedScratch();
      if (!wrap || !scDef) return;

      if (phase === 'scratching') {
        wrap.innerHTML = `
          <button type="button" class="v-btn v-btn-accent vs-buy-btn" id="vsRevealAllBtn">
            ${V.escapeHtml(V.t('scratch.revealAll'))}
          </button>
        `;
        return;
      }

      const s = V.State.getState();
      const lvl = s ? (s.level || 1) : 1;
      const levelLocked = lvl < (scDef.minLevel || 1);
      const seasonLocked = Boolean(scDef.seasonal && !V.Economy.isSeasonalEventActive() && V.Economy.getBalance(scDef.currency) < scDef.price);
      const affordable = V.Economy.canAfford(scDef.currency, scDef.price);
      const priceStr = `${V.formatNumber(scDef.price)} ${V.t(`currency.${scDef.currency}.short`)}`;
      const disabled = levelLocked || seasonLocked || !affordable || V.State.isTabLocked();

      const label = levelLocked
        ? V.t('scratch.lockedLevel', { lvl: scDef.minLevel })
        : (phase === 'revealed'
            ? V.t('scratch.buyAgain', { price: priceStr })
            : V.t('scratch.buyBtn', { price: priceStr }));

      wrap.innerHTML = `
        <button type="button" class="v-btn v-btn-accent vs-buy-btn" id="vsBuyBtn" ${disabled ? 'disabled' : ''}>
          ${V.escapeHtml(label)}
        </button>
      `;
    }

    function renderResultBanner() {
      const area = rootEl && rootEl.querySelector('#vsResultArea');
      if (!area) return;

      if (phase !== 'revealed' || !lastReveal || !lastReveal.outcome) {
        area.innerHTML = '';
        return;
      }

      const won = Boolean(lastReveal.won && lastReveal.outcome.amount > 0);
      const prizeStr = won
        ? `${V.formatNumber(lastReveal.outcome.amount)} ${V.t(`currency.${lastReveal.outcome.currency}.short`)}`
        : '';

      area.innerHTML = `
        <div class="vs-result-banner ${won ? 'is-win' : 'is-miss'}">
          <span>${V.escapeHtml(won ? V.t('scratch.winTitle', { prize: prizeStr }) : V.t('scratch.missTitle'))}</span>
          ${won ? `<span class="v-tag" style="color:${getTierColor(lastReveal.outcome.tier)};border-color:${getTierColor(lastReveal.outcome.tier)};">${V.escapeHtml(V.t(`rarity.${lastReveal.outcome.tier}`))}</span>` : ''}
        </div>
      `;
    }

    function renderPrizesTable() {
      const grid = rootEl && rootEl.querySelector('#vsPrizesGrid');
      const titleEl = rootEl && rootEl.querySelector('#vsPrizesTitle');
      const scDef = getSelectedScratch();
      if (!grid || !scDef) return;

      if (titleEl) titleEl.textContent = V.pick(scDef.name);
      const odds = V.getContainerOdds('scratch', scDef.id);

      grid.innerHTML = odds.map((o) => {
        const col = getTierColor(o.tier);
        return `
          <div class="vs-prize-row" style="--p-col:${col};">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:0.74rem;font-weight:700;color:${col};">
              <span>${getTierIcon(o.tier)}</span>
              <span style="font-variant-numeric:tabular-nums;">${o.percent.toFixed(2)}%</span>
            </div>
            <div style="font-size:0.84rem;font-weight:700;color:${o.amount > 0 ? 'var(--v-text)' : 'var(--v-text-muted)'};">${V.escapeHtml(o.label)}</div>
          </div>
        `;
      }).join('');
    }

    // --- PODPIĘCIE ZDARZEŃ ---
    function bindEvents() {
      if (!rootEl) return;

      const selGrid = rootEl.querySelector('#vsSelectorGrid');
      if (selGrid) {
        selGrid.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-vs-select]');
          if (!btn) return;
          const nextId = btn.dataset.vsSelect;
          if (nextId === selectedScratchId) return;
          if (phase === 'scratching') {
            V.toast(V.t('scratch.finishFirst'), 'warn');
            return;
          }
          selectedScratchId = nextId;
          phase = 'idle';
          lastReveal = null;
          V.Audio.playClick();
          renderSelector();
          renderTicket();
          renderActionButtons();
          renderResultBanner();
          renderPrizesTable();
        });
      }

      const fastChk = rootEl.querySelector('#vsFastOpenChk');
      if (fastChk) {
        fastChk.addEventListener('change', () => {
          V.State.updateSettings({ fastOpen: fastChk.checked });
          V.Audio.playToggle(fastChk.checked);
        });
      }

      const oddsBtn = rootEl.querySelector('#vsOddsBtn');
      if (oddsBtn) {
        oddsBtn.addEventListener('click', () => {
          const sc = getSelectedScratch();
          if (sc) V.UI.openOddsModal('scratch', sc.id);
        });
      }

      const actWrap = rootEl.querySelector('#vsActionButtons');
      if (actWrap) {
        actWrap.addEventListener('click', (e) => {
          if (e.target.closest('#vsBuyBtn')) {
            startBuyScratch();
          } else if (e.target.closest('#vsRevealAllBtn')) {
            completeScratchReveal();
          }
        });
      }
    }

    // --- CYKL ŻYCIA MODUŁU ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      // Wznawianie niezdrapanej sesji po odświeżeniu karty (F5) lub powrocie do modułu
      const existing = V.getActiveSession('scratch');
      if (existing && !existing.claimed) {
        activeSession = existing;
        selectedScratchId = existing.scratchId;
        lastReveal = null;
        resumedNotice = true;
        resetScratchMask();
        phase = 'scratching';
      } else {
        activeSession = null;
        resumedNotice = false;
        if (!selectedScratchId && V.Catalog.SCRATCH_CARDS.length) {
          selectedScratchId = V.Catalog.SCRATCH_CARDS[0].id;
        }
        phase = 'idle';
      }

      renderLayout(false);

      unsubs.push(V.on('economy:balance', () => {
        if (phase !== 'scratching') {
          renderSelector();
          renderActionButtons();
        }
      }));

      unsubs.push(V.on('state:change', ({ reason }) => {
        if (reason === 'settings' && rootEl) {
          const chk = rootEl.querySelector('#vsFastOpenChk');
          const s = V.State.getState();
          if (chk && s && s.settings) chk.checked = Boolean(s.settings.fastOpen);
        }
      }));

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        e.preventDefault();
        if (phase === 'scratching') completeScratchReveal();
        else startBuyScratch();
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      clearTimers();
      isDrawing = false;
      lastPt = null;
      canvasEl = null;
      ctx = null;
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (keydownHandler) {
        document.removeEventListener('keydown', keydownHandler);
        keydownHandler = null;
      }
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      renderLayout(phase === 'scratching');
    }

    function onThemeChange() {
      if (!rootEl) return;
      renderSelector();
      if (phase !== 'scratching') renderActionButtons();
    }

    return {
      id: 'scratch',
      category: 'shop',
      order: 30,
      icon: '✦',
      titleKey: 'games.scratch',
      descKey: 'ui.moduleDesc.scratch',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(SCRATCH_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, SCRATCH_DICT[lang]);
    });
    vault.registerGame(createScratchModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
