/* ==========================================================================
   MECEPY VAULT — Etap 5 (3/4): Moduł Plinko (<canvas> + 3 poziomy ryzyka)
   Rejestracja: window.MecepyVault.registerGame({ id: 'plinko', category: 'games' })
   Zależności: window.MecepyVault (Etap 1 + Etap 2)
   ========================================================================== */
(function () {
  'use strict';

  const PLINKO_DICT = {
    pl: {
      'plinko.currency': 'Waluta stawki',
      'plinko.bet': 'Stawka na kulkę',
      'plinko.risk': 'Poziom ryzyka',
      'plinko.riskLow': 'Niskie',
      'plinko.riskMedium': 'Średnie',
      'plinko.riskHigh': 'Wysokie',
      'plinko.rows': 'Liczba rzędów',
      'plinko.btnDrop': 'Zrzuć kulkę',
      'plinko.btnDropHold': 'Przytrzymaj, aby zrzucić',
      'plinko.activeBalls': 'Kulki w grze: {n}',
      'plinko.lastHit': 'Ostatni koszyk',
      'plinko.recent': 'Ostatnie trafienia',
      'plinko.noRecent': 'Brak zrzuconych kulek w tej sesji.',
      'plinko.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'plinko.spaceHint': 'Spacja: zrzuć kulkę'
    },
    en: {
      'plinko.currency': 'Bet currency',
      'plinko.bet': 'Bet per ball',
      'plinko.risk': 'Risk level',
      'plinko.riskLow': 'Low',
      'plinko.riskMedium': 'Medium',
      'plinko.riskHigh': 'High',
      'plinko.rows': 'Rows',
      'plinko.btnDrop': 'Drop ball',
      'plinko.btnDropHold': 'Hold to drop',
      'plinko.activeBalls': 'Active balls: {n}',
      'plinko.lastHit': 'Last bucket',
      'plinko.recent': 'Recent drops',
      'plinko.noRecent': 'No balls dropped in this session yet.',
      'plinko.minBetErr': 'Minimum bet for {cur} is {min}.',
      'plinko.spaceHint': 'Space: drop ball'
    },
    es: {
      'plinko.currency': 'Moneda de apuesta',
      'plinko.bet': 'Apuesta por bola',
      'plinko.risk': 'Nivel de riesgo',
      'plinko.riskLow': 'Bajo',
      'plinko.riskMedium': 'Medio',
      'plinko.riskHigh': 'Alto',
      'plinko.rows': 'Filas',
      'plinko.btnDrop': 'Soltar bola',
      'plinko.btnDropHold': 'Mantén para soltar',
      'plinko.activeBalls': 'Bolas activas: {n}',
      'plinko.lastHit': 'Última casilla',
      'plinko.recent': 'Caídas recientes',
      'plinko.noRecent': 'Sin bolas lanzadas en esta sesión.',
      'plinko.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'plinko.spaceHint': 'Espacio: soltar bola'
    }
  };

  // Symetryczne tablice mnożników dla 8, 12 i 16 rzędów (3 poziomy ryzyka)
  const MULTIPLIERS = {
    8: {
      low:    [4.2, 1.8, 1.2, 0.9, 0.6, 0.9, 1.2, 1.8, 4.2],
      medium: [9.5, 3.0, 1.5, 0.7, 0.4, 0.7, 1.5, 3.0, 9.5],
      high:   [22.0, 6.0, 2.0, 0.5, 0.2, 0.5, 2.0, 6.0, 22.0]
    },
    12: {
      low:    [9.0, 3.2, 1.8, 1.3, 1.0, 0.8, 0.6, 0.8, 1.0, 1.3, 1.8, 3.2, 9.0],
      medium: [28.0, 9.0, 3.5, 1.7, 1.0, 0.5, 0.3, 0.5, 1.0, 1.7, 3.5, 9.0, 28.0],
      high:   [95.0, 22.0, 7.5, 2.8, 1.0, 0.3, 0.2, 0.3, 1.0, 2.8, 7.5, 22.0, 95.0]
    },
    16: {
      low:    [14.0, 6.0, 2.8, 1.8, 1.3, 1.1, 1.0, 0.8, 0.6, 0.8, 1.0, 1.1, 1.3, 1.8, 2.8, 6.0, 14.0],
      medium: [75.0, 24.0, 9.0, 4.0, 2.0, 1.2, 0.7, 0.4, 0.3, 0.4, 0.7, 1.2, 2.0, 4.0, 9.0, 24.0, 75.0],
      high:   [260.0, 65.0, 18.0, 7.0, 2.8, 1.1, 0.4, 0.2, 0.15, 0.2, 0.4, 1.1, 2.8, 7.0, 18.0, 65.0, 260.0]
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModPlinkoStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModPlinkoStyles';
    style.textContent = `
      .vpl-sidebar {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vpl-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vpl-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }
      .vpl-canvas-box {
        position: relative;
        width: 100%;
        height: 410px;
        border-radius: var(--v-radius-md);
        background: radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.08), rgba(6, 8, 13, 0.96) 72%);
        border: 1px solid var(--v-border-strong);
        overflow: hidden;
        contain: layout paint;
      }
      .vpl-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .vpl-meta-row {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.78rem;
        color: var(--v-text-secondary);
      }
      .vpl-recent-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .vpl-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vpl-pill.is-win { color: var(--v-ok); background: rgba(52, 211, 153, 0.11); border-color: rgba(52, 211, 153, 0.36); }
      .vpl-pill.is-mega { color: #fbbf24; background: rgba(251, 191, 36, 0.14); border-color: rgba(251, 191, 36, 0.45); }
      .vpl-pill.is-loss { color: var(--v-danger); background: rgba(248, 113, 113, 0.09); border-color: rgba(248, 113, 113, 0.32); }

      @media (max-width: 600px) {
        .vpl-canvas-box {
          height: 310px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createPlinkoModule() {
    let V = null;
    let rootEl = null;

    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CURRENCY = { MC: 10, CR: 1, NV: 1 };

    let currency = 'MC';
    let betAmount = 50;
    let risk = 'medium'; // 'low' | 'medium' | 'high'
    let rows = 12;       // 8 | 12 | 16

    let canvasEl = null;
    let ctx = null;
    let rafId = null;
    let balls = []; // aktywne kulki w locie
    let pegFlashes = new Map(); // "r:c" -> timestamp
    let bucketFlash = { idx: -1, until: 0 };
    let lastHit = null;
    let recentDrops = [];

    let unsubs = [];
    let keydownHandler = null;
    let resizeHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CURRENCY[cur] || 1;
    }

    function getBuckets() {
      const rSet = MULTIPLIERS[rows] || MULTIPLIERS[12];
      return rSet[risk] || rSet.medium;
    }

    function getBucketColor(mult) {
      if (mult >= 15) return '#fbbf24';
      if (mult >= 3) return '#34d399';
      if (mult >= 1) return '#38bdf8';
      return '#f87171';
    }

    function shouldRequireHoldDrop() {
      const bal = V.Economy.getBalance(currency);
      const betMc = V.Economy.toMcValue(currency, betAmount);
      if (betMc >= 1000) return true;
      if (bal > 0 && betAmount >= bal * 0.4) return true;
      return false;
    }

    function getGeometry(w, h) {
      const buckets = getBuckets();
      const bucketCount = buckets.length;
      const topPad = 24;
      const bottomPad = 48;
      const usableH = Math.max(120, h - topPad - bottomPad);
      const rowStep = usableH / (rows + 0.6);
      const colStep = Math.min(44, (w - 36) / (bucketCount + 1));
      const centerX = w / 2;

      const pinPos = (r, c) => {
        const pinsInRow = r + 3;
        const x = centerX + (c - (pinsInRow - 1) / 2) * colStep;
        const y = topPad + r * rowStep;
        return { x, y };
      };

      const bucketY = topPad + rows * rowStep + 10;
      const bucketH = Math.max(24, Math.min(34, h - bucketY - 8));
      const bucketW = Math.max(14, colStep * 0.9);

      const bucketPos = (idx) => {
        const x = centerX + (idx - (bucketCount - 1) / 2) * colStep;
        return { x, y: bucketY, w: bucketW, h: bucketH };
      };

      return { rowStep, colStep, centerX, pinPos, bucketPos, bucketCount };
    }

    // --- RYSOWANIE SCENY PLINKO ---
    function resizeCanvas() {
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(rect.width * dpr);
      const th = Math.round(rect.height * dpr);
      if (canvasEl.width !== tw || canvasEl.height !== th) {
        canvasEl.width = tw;
        canvasEl.height = th;
      }
    }

    function drawFrame(now) {
      if (!canvasEl) return;
      if (!ctx) ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      resizeCanvas();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvasEl.width / dpr;
      const h = canvasEl.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const geom = getGeometry(w, h);
      const buckets = getBuckets();
      const isFull = V && V.Fx && V.Fx.getAnimLevel() === 'full';

      // Piny
      for (let r = 0; r < rows; r++) {
        const pinsInRow = r + 3;
        for (let c = 0; c < pinsInRow; c++) {
          const pos = geom.pinPos(r, c);
          const key = `${r}:${c}`;
          const flashUntil = pegFlashes.get(key) || 0;
          const hot = flashUntil > now;

          ctx.beginPath();
          ctx.arc(pos.x, pos.y, hot ? 5.2 : 3.4, 0, Math.PI * 2);
          ctx.fillStyle = hot ? '#ffffff' : 'rgba(226, 232, 240, 0.72)';
          if (hot && isFull) {
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 12;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;

      // Koszyki mnożników
      for (let i = 0; i < buckets.length; i++) {
        const mult = buckets[i];
        const col = getBucketColor(mult);
        const bp = geom.bucketPos(i);
        const activeHit = bucketFlash.idx === i && bucketFlash.until > now;

        ctx.save();
        ctx.fillStyle = activeHit ? col : 'rgba(15, 19, 28, 0.92)';
        ctx.strokeStyle = col;
        ctx.lineWidth = activeHit ? 2.2 : 1.25;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(bp.x - bp.w / 2, bp.y, bp.w, bp.h, 6);
        } else {
          ctx.rect(bp.x - bp.w / 2, bp.y, bp.w, bp.h);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = activeHit ? '#07090e' : col;
        ctx.font = `800 ${buckets.length > 14 ? 9 : 10.5}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = mult >= 100 ? `${Math.round(mult)}×` : (mult < 1 ? `${mult}×` : `${Number(mult.toFixed(1))}×`);
        ctx.fillText(label, bp.x, bp.y + bp.h / 2 + 0.5);
        ctx.restore();
      }

      // Kulki w locie
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const stepDur = b.stepMs;
        const stepElapsed = Math.max(0, now - b.stepStart);
        const t = Math.min(1, stepElapsed / stepDur);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        let x = geom.centerX;
        let y = 8;

        if (b.rowIdx < rows) {
          const fromPos = b.rowIdx === 0
            ? { x: geom.centerX, y: 6 }
            : geom.pinPos(b.rowIdx - 1, b.colPos);
          const nextCol = b.colPos + b.path[b.rowIdx];
          const toPos = geom.pinPos(b.rowIdx, nextCol);
          // Lekkie odbicie w bok w połowie kroku
          const arcLift = Math.sin(t * Math.PI) * -6;
          x = fromPos.x + (toPos.x - fromPos.x) * ease;
          y = fromPos.y + (toPos.y - fromPos.y) * ease + arcLift;
        } else {
          const lastPin = geom.pinPos(rows - 1, b.colPos);
          const bp = geom.bucketPos(b.bucketIndex);
          x = lastPin.x + (bp.x - lastPin.x) * ease;
          y = lastPin.y + (bp.y + bp.h * 0.45 - lastPin.y) * ease;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, Math.min(8.5, geom.colStep * 0.24), 0, Math.PI * 2);
        ctx.fillStyle = b.color || '#fbbf24';
        if (isFull) {
          ctx.shadowColor = b.color || '#fbbf24';
          ctx.shadowBlur = 14;
        }
        ctx.fill();
        ctx.restore();
      }
    }

    function ensureLoop() {
      if (rafId !== null) return;

      function frame(now) {
        if (document.hidden || !rootEl) {
          rafId = null;
          return;
        }

        // Aktualizacja pozycji kulek
        const completed = [];
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          const elapsed = now - b.stepStart;
          if (elapsed >= b.stepMs) {
            if (b.rowIdx < rows) {
              const hitCol = b.colPos + b.path[b.rowIdx];
              pegFlashes.set(`${b.rowIdx}:${hitCol}`, now + 150);
              V.Audio.playPlinkoPeg(b.rowIdx, rows);
              b.colPos = hitCol;
              b.rowIdx += 1;
              b.stepStart = now;
            } else {
              completed.push(b);
              balls.splice(i, 1);
            }
          }
        }

        // Rozliczenie wylądowanych kulek (koszt był już pobrany atomowo przy zrzucie)
        if (completed.length > 0) {
          completed.forEach((b) => settleBall(b, now));
          updateMetaStrip();
        }

        drawFrame(now);

        if (balls.length > 0) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = null;
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    function settleBall(b, now) {
      const payout = Math.floor(b.bet * b.multiplier);
      const xpGain = b.multiplier >= 5 ? 12 : (b.multiplier >= 1 ? 4 : 1);

      V.Economy.transact({
        credit: payout > 0 ? { [b.currency]: payout } : {},
        xp: xpGain,
        statsDelta: { gamesPlayed: 1 },
        reason: 'plinko_land',
        backup: payout >= b.bet * 5,
        history: {
          type: 'plinko',
          currency: b.currency,
          bet: b.bet,
          payout,
          multiplier: b.multiplier,
          risk: b.risk,
          rows: b.rows
        }
      });

      bucketFlash = { idx: b.bucketIndex, until: now + 520 };
      lastHit = {
        currency: b.currency,
        bet: b.bet,
        multiplier: b.multiplier,
        payout
      };
      pushRecent(lastHit);

      V.Audio.playPlinkoBucket(b.multiplier);
      if (b.multiplier >= 10 && canvasEl) {
        V.Fx.celebrateRarity('legendary', 'gold', canvasEl);
      }

      renderRecent();
    }

    function pushRecent(entry) {
      recentDrops.unshift(entry);
      if (recentDrops.length > 14) recentDrops.pop();
    }

    // --- ZRZUT KULKI (COMMIT-BEFORE-ANIMATE) ---
    function dropBall() {
      if (V.State.isTabLocked()) return;

      const minBet = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minBet) {
        V.toast(V.t('plinko.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minBet) }), 'error');
        return;
      }

      if (!V.Economy.canAfford(currency, cleanBet)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const roll = V.Rng.rollPlinkoPath(rows);
      const buckets = getBuckets();
      const bucketIndex = Math.max(0, Math.min(buckets.length - 1, roll.bucketIndex));
      const multiplier = buckets[bucketIndex];

      // Atomowe pobranie stawki przed lotem kulki
      const tx = V.Economy.transact({
        spend: { [currency]: cleanBet },
        reason: 'plinko_drop',
        backup: false
      });

      if (!tx.ok) {
        V.toast(V.errorMessage(tx.errorCode, tx), 'error');
        return;
      }

      const animLevel = V.Fx.getAnimLevel();
      if (animLevel === 'off') {
        settleBall({
          currency,
          bet: cleanBet,
          risk,
          rows,
          bucketIndex,
          multiplier
        }, performance.now());
        updateMetaStrip();
        drawFrame(performance.now());
        return;
      }

      const ballColors = ['#fbbf24', '#38bdf8', '#e879f9', '#34d399', '#f87171'];
      balls.push({
        id: V.Rng.generateUid('plb'),
        currency,
        bet: cleanBet,
        risk,
        rows,
        path: roll.path,
        bucketIndex,
        multiplier,
        rowIdx: 0,
        colPos: 0,
        stepStart: performance.now(),
        stepMs: animLevel === 'medium' ? 58 : 78,
        color: V.Rng.pickOne(ballColors)
      });

      updateMetaStrip();
      ensureLoop();
    }

    // --- RENDEROWANIE INTERFEJSU ---
    function renderLayout() {
      if (!rootEl) return;

      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vpl-sidebar" id="vplControlsBox"></div>

          <div class="v-stage" id="vplStage" style="padding:14px;gap:10px;">
            <div class="vpl-canvas-box">
              <canvas class="vpl-canvas" id="vplCanvas"></canvas>
            </div>
            <div class="vpl-meta-row" id="vplMetaRow"></div>
          </div>
        </div>

        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('plinko.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('plinko.spaceHint'))}</span>
          </div>
          <div class="vpl-recent-list" id="vplRecentList"></div>
        </div>
      `;

      canvasEl = rootEl.querySelector('#vplCanvas');
      ctx = canvasEl ? canvasEl.getContext('2d') : null;

      renderControls();
      updateMetaStrip();
      renderRecent();
      drawFrame(performance.now());
      bindEvents();
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vplControlsBox');
      if (!box) return;

      const bal = V.Economy.getBalance(currency);
      const shortCur = V.t(`currency.${currency}.short`);
      const minBet = getMinBet(currency);
      const affordable = betAmount >= minBet && bal >= betAmount && !V.State.isTabLocked();
      const reqHold = affordable && shouldRequireHoldDrop();
      const lockedConfig = balls.length > 0;

      const curButtons = ALLOWED_CURRENCIES.map((code) => {
        const active = code === currency;
        const cDef = V.Catalog.CURRENCIES[code];
        return `
          <button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vpl-cur="${code}"
            style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}" ${lockedConfig ? 'disabled' : ''}>
            ${V.escapeHtml(V.t(`currency.${code}.short`))}
          </button>
        `;
      }).join('');

      const riskButtons = [
        { id: 'low', label: V.t('plinko.riskLow') },
        { id: 'medium', label: V.t('plinko.riskMedium') },
        { id: 'high', label: V.t('plinko.riskHigh') }
      ].map((r) => `
        <button type="button" class="v-seg-btn ${risk === r.id ? 'active' : ''}" data-vpl-risk="${r.id}" style="flex:1;" ${lockedConfig ? 'disabled' : ''}>
          ${V.escapeHtml(r.label)}
        </button>
      `).join('');

      const rowButtons = [8, 12, 16].map((n) => `
        <button type="button" class="v-seg-btn ${rows === n ? 'active' : ''}" data-vpl-rows="${n}" style="flex:1;" ${lockedConfig ? 'disabled' : ''}>
          ${n}
        </button>
      `).join('');

      box.innerHTML = `
        <div class="vpl-field">
          <div class="vpl-field-head">
            <span>${V.escapeHtml(V.t('plinko.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curButtons}</div>
        </div>

        <div class="vpl-field">
          <div class="vpl-field-head">
            <span>${V.escapeHtml(V.t('plinko.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(currency, betAmount))} MC</span>
          </div>
          <input type="number" id="vplBetInput" class="v-input" min="${minBet}" step="1" value="${betAmount}" />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-betmod="half" style="flex:1;padding:5px;">½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-betmod="double" style="flex:1;padding:5px;">2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-betmod="q25" style="flex:1;padding:5px;">25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-betmod="max" style="flex:1;padding:5px;">MAX</button>
          </div>
        </div>

        <div class="vpl-field">
          <div class="vpl-field-head"><span>${V.escapeHtml(V.t('plinko.risk'))}</span></div>
          <div class="v-seg" style="width:100%;">${riskButtons}</div>
        </div>

        <div class="vpl-field">
          <div class="vpl-field-head"><span>${V.escapeHtml(V.t('plinko.rows'))}</span></div>
          <div class="v-seg" style="width:100%;">${rowButtons}</div>
        </div>

        <button type="button"
          class="v-btn v-btn-accent ${reqHold ? 'v-hold-btn' : ''}"
          id="vplDropBtn"
          style="width:100%;padding:12px;margin-top:4px;"
          ${reqHold ? 'data-hold-ms="850"' : ''}
          ${affordable ? '' : 'disabled'}>
          <span>${V.escapeHtml(reqHold ? V.t('plinko.btnDropHold') : V.t('plinko.btnDrop'))}</span>
        </button>
      `;
    }

    function updateMetaStrip() {
      const row = rootEl && rootEl.querySelector('#vplMetaRow');
      if (!row) return;

      const activeText = balls.length > 0
        ? `<strong style="color:var(--v-accent);">${V.escapeHtml(V.t('plinko.activeBalls', { n: balls.length }))}</strong>`
        : `<span>${V.escapeHtml(V.t('plinko.activeBalls', { n: 0 }))}</span>`;

      let hitText = '—';
      if (lastHit) {
        const col = getBucketColor(lastHit.multiplier);
        const shortCur = V.t(`currency.${lastHit.currency}.short`);
        hitText = `<strong style="color:${col};">${lastHit.multiplier}× (+${V.formatNumber(lastHit.payout)} ${V.escapeHtml(shortCur)})</strong>`;
      }

      row.innerHTML = `
        ${activeText}
        <span>${V.escapeHtml(V.t('plinko.lastHit'))}: ${hitText}</span>
      `;
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vplRecentList');
      if (!list) return;
      if (!recentDrops.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('plinko.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentDrops.map((d) => {
        const shortCur = V.t(`currency.${d.currency}.short`);
        const cls = d.multiplier >= 10 ? 'is-mega' : (d.multiplier >= 1 ? 'is-win' : 'is-loss');
        return `<span class="vpl-pill ${cls}">${d.multiplier}× (+${V.formatCompact(d.payout)} ${V.escapeHtml(shortCur)})</span>`;
      }).join('');
    }

    // --- PODPIĘCIE ZDARZEŃ DOM ---
    function bindEvents() {
      if (!rootEl) return;
      const ctrl = rootEl.querySelector('#vplControlsBox');
      if (!ctrl) return;

      ctrl.addEventListener('click', (e) => {
        const curBtn = e.target.closest('[data-vpl-cur]');
        if (curBtn && !balls.length) {
          currency = curBtn.dataset.vplCur;
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
          V.Audio.playClick();
          renderControls();
          return;
        }

        const modBtn = e.target.closest('[data-vpl-betmod]');
        if (modBtn) {
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const act = modBtn.dataset.vplBetmod;
          if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
          else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
          else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
          else if (act === 'max') betAmount = Math.max(minB, bal);
          V.Audio.playClick();
          renderControls();
          return;
        }

        const riskBtn = e.target.closest('[data-vpl-risk]');
        if (riskBtn && !balls.length) {
          risk = riskBtn.dataset.vplRisk;
          V.Audio.playClick();
          renderControls();
          drawFrame(performance.now());
          return;
        }

        const rowsBtn = e.target.closest('[data-vpl-rows]');
        if (rowsBtn && !balls.length) {
          rows = Number(rowsBtn.dataset.vplRows) || 12;
          V.Audio.playClick();
          renderControls();
          drawFrame(performance.now());
          return;
        }

        const dropBtn = e.target.closest('#vplDropBtn');
        if (dropBtn && !dropBtn.disabled && !dropBtn.hasAttribute('data-hold-ms')) {
          dropBall();
        }
      });

      ctrl.addEventListener('vault:holdconfirm', (e) => {
        const dropBtn = e.target.closest('#vplDropBtn');
        if (dropBtn && !dropBtn.disabled) {
          dropBall();
        }
      });

      ctrl.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'vplBetInput') {
          betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const btn = ctrl.querySelector('#vplDropBtn');
          if (btn) btn.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
        }
      });

      ctrl.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'vplBetInput') {
          betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
          renderControls();
        }
      });
    }

    // --- CYKL ŻYCIA MODUŁU ---
    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      balls = [];
      pegFlashes.clear();
      bucketFlash = { idx: -1, until: 0 };

      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (rootEl) renderControls();
      }));

      resizeHandler = () => drawFrame(performance.now());
      window.addEventListener('resize', resizeHandler, { passive: true });

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (!shouldRequireHoldDrop()) {
          e.preventDefault();
          dropBall();
        }
      };
      document.addEventListener('keydown', keydownHandler);
    }

    function unmount() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      balls = [];
      pegFlashes.clear();
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      if (keydownHandler) {
        document.removeEventListener('keydown', keydownHandler);
        keydownHandler = null;
      }
      canvasEl = null;
      ctx = null;
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      renderLayout();
    }

    function onThemeChange() {
      if (!rootEl) return;
      drawFrame(performance.now());
    }

    return {
      id: 'plinko',
      category: 'games',
      order: 50,
      icon: '◉',
      titleKey: 'games.plinko',
      descKey: 'ui.moduleDesc.plinko',
      mount,
      unmount,
      onLangChange,
      onThemeChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(PLINKO_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, PLINKO_DICT[lang]);
    });
    vault.registerGame(createPlinkoModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
