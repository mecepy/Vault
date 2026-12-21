/* ==========================================================================
   MECEPY VAULT v2 — Moduł Plinko (8 / 12 / 16 rzędów, 3 poziomy ryzyka, SVG/Canvas)
   Rejestracja: window.MecepyVault.registerGame({ id: 'plinko', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const PLINKO_DICT = {
    pl: {
      'plk.currency': 'Waluta stawki',
      'plk.bet': 'Stawka na kulkę',
      'plk.risk': 'Poziom ryzyka',
      'plk.riskLow': 'Niskie',
      'plk.riskMed': 'Średnie',
      'plk.riskHigh': 'Wysokie',
      'plk.rows': 'Liczba rzędów',
      'plk.btnDrop1': 'Zrzuć kulkę (1×)',
      'plk.btnDrop5': 'Zrzuć serię (5×)',
      'plk.btnHold': 'Przytrzymaj ({n}×)',
      'plk.recent': 'Ostatnie trafienia',
      'plk.noRecent': 'Brak rzutów w tej sesji.',
      'plk.minBetErr': 'Minimalna stawka dla {cur} to {min}.',
      'plk.hint': 'Spacja: zrzuć 1 kulkę. Wynik każdej kulki zapisuje się atomowo przed lotem.'
    },
    en: {
      'plk.currency': 'Bet currency',
      'plk.bet': 'Stake per ball',
      'plk.risk': 'Risk level',
      'plk.riskLow': 'Low',
      'plk.riskMed': 'Medium',
      'plk.riskHigh': 'High',
      'plk.rows': 'Rows',
      'plk.btnDrop1': 'Drop ball (1×)',
      'plk.btnDrop5': 'Drop batch (5×)',
      'plk.btnHold': 'Hold ({n}×)',
      'plk.recent': 'Recent drops',
      'plk.noRecent': 'No drops in this session yet.',
      'plk.minBetErr': 'Minimum bet for {cur} is {min}.',
      'plk.hint': 'Space: drop 1 ball. Every drop settles atomically before animation.'
    },
    es: {
      'plk.currency': 'Moneda de apuesta',
      'plk.bet': 'Apuesta por bola',
      'plk.risk': 'Nivel de riesgo',
      'plk.riskLow': 'Bajo',
      'plk.riskMed': 'Medio',
      'plk.riskHigh': 'Alto',
      'plk.rows': 'Filas',
      'plk.btnDrop1': 'Soltar bola (1×)',
      'plk.btnDrop5': 'Soltar lote (5×)',
      'plk.btnHold': 'Mantén ({n}×)',
      'plk.recent': 'Caídas recientes',
      'plk.noRecent': 'Sin tiros en esta sesión.',
      'plk.minBetErr': 'La apuesta mínima para {cur} es {min}.',
      'plk.hint': 'Espacio: soltar 1 bola.'
    }
  };

  // Skalibrowane tabele mnożników (dokładne EV 94.4%–96.3% pod rozkład dwumianowy)
  const MULTIPLIERS = Object.freeze({
    8: {
      low:    [5.4, 2.0, 1.1, 0.95, 0.5, 0.95, 1.1, 2.0, 5.4],
      medium: [11.5, 2.8, 1.25, 0.7, 0.4, 0.7, 1.25, 2.8, 11.5],
      high:   [26, 3.8, 1.45, 0.3, 0.2, 0.3, 1.45, 3.8, 26]
    },
    12: {
      low:    [9.5, 3.0, 1.6, 1.4, 1.1, 0.9, 0.5, 0.9, 1.1, 1.4, 1.6, 3.0, 9.5],
      medium: [28, 9.5, 3.8, 1.9, 1.1, 0.6, 0.3, 0.6, 1.1, 1.9, 3.8, 9.5, 28],
      high:   [140, 21, 7.8, 2.0, 0.7, 0.2, 0.2, 0.2, 0.7, 2.0, 7.8, 21, 140]
    },
    16: {
      low:    [15, 8.5, 2.0, 1.4, 1.4, 1.2, 1.1, 0.9, 0.5, 0.9, 1.1, 1.2, 1.4, 1.4, 2.0, 8.5, 15],
      medium: [95, 35, 9.5, 4.8, 2.9, 1.5, 0.95, 0.5, 0.3, 0.5, 0.95, 1.5, 2.9, 4.8, 9.5, 35, 95],
      high:   [850, 115, 24, 8.5, 3.8, 2.0, 0.2, 0.2, 0.2, 0.2, 0.2, 2.0, 3.8, 8.5, 24, 115, 850]
    }
  });

  function injectModuleStyles() {
    if (document.getElementById('vaultModPlinkoStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModPlinkoStyles';
    style.textContent = `
      .vpl-sidebar { display: flex; flex-direction: column; gap: 12px; }
      .vpl-field { display: flex; flex-direction: column; gap: 6px; }
      .vpl-field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.74rem;
        color: var(--v-text-muted);
      }

      .vpl-board-wrap {
        width: 100%;
        max-width: 580px;
        border-radius: var(--v-radius-md);
        background:
          radial-gradient(circle at 50% 10%, rgba(56, 189, 248, 0.08), rgba(6, 9, 15, 0.98) 72%);
        border: 1.5px solid var(--v-border-strong);
        padding: 10px 8px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .vpl-canvas {
        display: block;
        width: 100%;
        height: 360px;
      }
      .vpl-buckets {
        display: grid;
        gap: 3px;
        width: 100%;
      }
      .vpl-bucket {
        padding: 6px 2px;
        border-radius: 6px;
        text-align: center;
        font-size: 0.66rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: #07090e;
        transition: transform 0.14s var(--v-ease), filter 0.14s ease;
      }
      .vpl-bucket.is-hit {
        transform: translateY(3px) scale(1.08);
        filter: brightness(1.3);
      }

      .vpl-recent { display: flex; flex-wrap: wrap; gap: 6px; }
      .vpl-pill {
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--v-border);
      }
      .vpl-pill.is-lose { color: var(--v-text-secondary); background: rgba(148, 163, 184, 0.1); }
      .vpl-pill.is-win { color: var(--v-ok); background: rgba(52, 211, 153, 0.12); border-color: rgba(52, 211, 153, 0.36); }
      .vpl-pill.is-big { color: #fde047; background: rgba(251, 191, 36, 0.16); border-color: rgba(251, 191, 36, 0.52); }

      @media (max-width: 640px) {
        .vpl-canvas { height: 290px; }
        .vpl-bucket { font-size: 0.56rem; padding: 5px 1px; }
      }
    `;
    document.head.appendChild(style);
  }

  function createPlinkoModule() {
    let V = null;
    let rootEl = null;

    const ALLOWED_CURRENCIES = ['MC', 'CR', 'NV'];
    const MIN_BET_BY_CUR = { MC: 10, CR: 1, NV: 1 };

    let currency = 'MC';
    let betAmount = 50;
    let risk = 'medium'; // 'low' | 'medium' | 'high'
    let rows = 12;       // 8 | 12 | 16

    let balls = [];      // aktywne animowane kulki
    let recentDrops = [];
    let canvasEl = null;
    let ctx = null;
    let rafId = null;

    let unsubs = [];
    let keydownHandler = null;
    let resizeHandler = null;

    function getMinBet(cur) {
      return MIN_BET_BY_CUR[cur] || 1;
    }

    function getMultTable() {
      return (MULTIPLIERS[rows] && MULTIPLIERS[rows][risk]) || MULTIPLIERS[12].medium;
    }

    function bucketColor(mult) {
      if (mult >= 20) return '#f43f5e';
      if (mult >= 5) return '#f59e0b';
      if (mult >= 1.5) return '#34d399';
      if (mult >= 1.0) return '#38bdf8';
      return '#64748b';
    }

    function shouldRequireHold(batchCount) {
      const total = betAmount * batchCount;
      const bal = V.Economy.getBalance(currency);
      const mc = V.Economy.toMcValue(currency, total);
      return mc >= 1200 || (bal > 0 && total >= bal * 0.45);
    }

    function dropBalls(count = 1) {
      if (V.State.isTabLocked()) return;
      const n = count === 5 ? 5 : 1;
      const minB = getMinBet(currency);
      const cleanBet = Math.floor(Number(betAmount) || 0);
      if (cleanBet < minB) {
        V.toast(V.t('plk.minBetErr', { cur: V.t(`currency.${currency}.short`), min: V.formatNumber(minB) }), 'error');
        return;
      }

      const totalCost = cleanBet * n;
      if (!V.Economy.canAfford(currency, totalCost)) {
        V.toast(V.errorMessage('INSUFFICIENT_FUNDS', { currency }), 'error');
        return;
      }

      const table = getMultTable();
      const results = [];
      let totalPayout = 0;

      for (let i = 0; i < n; i++) {
        const rolled = V.Rng.rollPlinkoPath(rows);
        const mult = table[rolled.bucketIndex] || 0.2;
        const payout = Math.floor(cleanBet * mult);
        totalPayout += payout;
        results.push({ path: rolled.path, bucketIndex: rolled.bucketIndex, mult, payout, currency, bet: cleanBet });
      }

      // Atomowe rozliczenie przed animacją
      const tx = V.Economy.transact({
        spend: { [currency]: totalCost },
        credit: totalPayout > 0 ? { [currency]: totalPayout } : {},
        xp: Math.min(40, n * 2),
        statsDelta: { gamesPlayed: n },
        reason: 'plinko_drop',
        immediate: true,
        backup: totalPayout >= totalCost * 4,
        history: { type: 'plinko', count: n, rows, risk, totalCost, totalPayout }
      });

      if (!tx.ok) {
        V.toast(V.errorMessage(tx.errorCode, tx), 'error');
        return;
      }

      const animLevel = V.Fx && V.Fx.getAnimLevel ? V.Fx.getAnimLevel() : 'full';
      if (animLevel === 'off') {
        results.forEach((r) => finalizeBallLand(r));
        renderControls();
        return;
      }

      const now = performance.now();
      const stepMs = animLevel === 'medium' ? 58 : 88;
      results.forEach((r, idx) => {
        if (balls.length >= 16) balls.shift();
        balls.push({
          rows,
          path: r.path,
          bucketIndex: r.bucketIndex,
          mult: r.mult,
          payout: r.payout,
          currency: r.currency,
          bet: r.bet,
          startAt: now + idx * 110,
          stepMs,
          done: false
        });
      });

      if (V.Audio) V.Audio.playClick();
      renderControls();
      if (rafId === null) {
        rafId = requestAnimationFrame(renderLoop);
      }
    }

    function finalizeBallLand(r) {
      recentDrops.unshift(r);
      if (recentDrops.length > 16) recentDrops.pop();
      renderRecent();

      // Podświetlenie koszyka
      const bucketEl = rootEl && rootEl.querySelector(`.vpl-bucket[data-vpl-b="${r.bucketIndex}"]`);
      if (bucketEl) {
        bucketEl.classList.add('is-hit');
        setTimeout(() => { if (bucketEl.isConnected) bucketEl.classList.remove('is-hit'); }, 220);
      }

      if (r.mult >= 10) {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('epic', 'gold');
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity('epic', 'gold', bucketEl || canvasEl);
      } else if (r.mult >= 1.2) {
        if (V.Audio && V.Audio.playSell) V.Audio.playSell();
      } else if (V.Audio && typeof V.Audio.playMineSafe === 'function') {
        V.Audio.playMineSafe(1);
      }
    }

    function drawBoard(now) {
      if (!canvasEl) return;
      if (!ctx) ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      const rect = canvasEl.getBoundingClientRect();
      const w = Math.max(240, rect.width || 480);
      const h = Math.max(200, rect.height || 340);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(w * dpr);
      const th = Math.round(h * dpr);
      if (canvasEl.width !== tw || canvasEl.height !== th) {
        canvasEl.width = tw;
        canvasEl.height = th;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const padX = 22;
      const padTop = 20;
      const padBottom = 18;
      const usableW = w - padX * 2;
      const usableH = h - padTop - padBottom;
      const spacingX = usableW / (rows + 2);
      const spacingY = usableH / (rows + 1);
      const pegR = rows >= 16 ? 2.6 : (rows >= 12 ? 3.2 : 3.8);

      // Rysowanie piramidy pinów
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      for (let r = 0; r < rows; r++) {
        const pegsInRow = r + 3;
        const rowY = padTop + (r + 1) * spacingY;
        const rowWidth = (pegsInRow - 1) * spacingX;
        const startX = (w - rowWidth) / 2;
        for (let p = 0; p < pegsInRow; p++) {
          ctx.beginPath();
          ctx.arc(startX + p * spacingX, rowY, pegR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Rysowanie lecących kulek
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (now < b.startAt) continue;

        const elapsed = now - b.startAt;
        const totalSteps = b.rows;
        const stepFloat = elapsed / b.stepMs;

        if (stepFloat >= totalSteps) {
          balls.splice(i, 1);
          finalizeBallLand(b);
          continue;
        }

        const stepIdx = Math.floor(stepFloat);
        const frac = stepFloat - stepIdx;

        // Wyliczamy pozycję X/Y dla bieżącego rzędu
        let posBefore = 0;
        for (let k = 0; k < stepIdx; k++) posBefore += b.path[k] === 1 ? 0.5 : -0.5;
        const dir = b.path[stepIdx] === 1 ? 0.5 : -0.5;

        const xPrev = w / 2 + posBefore * spacingX;
        const xNext = w / 2 + (posBefore + dir) * spacingX;
        const yPrev = padTop + stepIdx * spacingY;
        const yNext = padTop + (stepIdx + 1) * spacingY;

        // Paraboliczny podskok na pinie
        const bx = xPrev + (xNext - xPrev) * frac;
        const by = yPrev + (yNext - yPrev) * (frac * frac) - Math.sin(frac * Math.PI) * (spacingY * 0.22);

        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, pegR + 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      }
    }

    function renderLoop(now) {
      if (!rootEl) {
        rafId = null;
        return;
      }
      drawBoard(now);
      if (balls.length > 0) {
        rafId = requestAnimationFrame(renderLoop);
      } else {
        rafId = null;
      }
    }

    function renderBuckets() {
      const wrap = rootEl && rootEl.querySelector('#vplBuckets');
      if (!wrap) return;
      const table = getMultTable();
      wrap.style.gridTemplateColumns = `repeat(${table.length}, minmax(0, 1fr))`;
      wrap.innerHTML = table.map((m, idx) => {
        const bg = bucketColor(m);
        const lbl = m >= 100 ? String(Math.round(m)) : (m >= 10 ? `${m}×` : `${m}×`);
        return `<div class="vpl-bucket" data-vpl-b="${idx}" style="background:${bg};">${lbl}</div>`;
      }).join('');
    }

    function renderControls() {
      const box = rootEl && rootEl.querySelector('#vplControls');
      if (!box) return;

      const bal = V.Economy.getBalance(currency);
      const shortCur = V.t(`currency.${currency}.short`);
      const minB = getMinBet(currency);
      const can1 = betAmount >= minB && bal >= betAmount && !V.State.isTabLocked();
      const can5 = betAmount >= minB && bal >= betAmount * 5 && !V.State.isTabLocked();
      const hold1 = can1 && shouldRequireHold(1);
      const hold5 = can5 && shouldRequireHold(5);

      const curBtns = ALLOWED_CURRENCIES.map((code) => {
        const active = code === currency;
        const cDef = V.Catalog.CURRENCIES[code];
        return `<button type="button" class="v-seg-btn ${active ? 'active' : ''}" data-vpl-cur="${code}" style="flex:1;${active && cDef ? `color:${cDef.color};` : ''}">${V.escapeHtml(V.t(`currency.${code}.short`))}</button>`;
      }).join('');

      box.innerHTML = `
        <div class="vpl-field">
          <div class="vpl-field-head">
            <span>${V.escapeHtml(V.t('plk.currency'))}</span>
            <span>${V.formatNumber(bal)} ${V.escapeHtml(shortCur)}</span>
          </div>
          <div class="v-seg" style="width:100%;">${curBtns}</div>
        </div>

        <div class="vpl-field">
          <div class="vpl-field-head">
            <span>${V.escapeHtml(V.t('plk.bet'))}</span>
            <span>≈ ${V.formatNumber(V.Economy.toMcValue(currency, betAmount))} MC</span>
          </div>
          <input type="number" id="vplBetInp" class="v-input" min="${minB}" step="1" value="${betAmount}" />
          <div class="v-btn-row" style="gap:5px;">
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-mod="half" style="flex:1;padding:5px;">½</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-mod="double" style="flex:1;padding:5px;">2×</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-mod="q25" style="flex:1;padding:5px;">25%</button>
            <button type="button" class="v-btn v-btn-secondary v-btn-sm" data-vpl-mod="max" style="flex:1;padding:5px;">MAX</button>
          </div>
        </div>

        <div class="vpl-field">
          <div class="vpl-field-head"><span>${V.escapeHtml(V.t('plk.risk'))}</span></div>
          <div class="v-seg" style="width:100%;">
            <button type="button" class="v-seg-btn ${risk === 'low' ? 'active' : ''}" data-vpl-risk="low" style="flex:1;">${V.escapeHtml(V.t('plk.riskLow'))}</button>
            <button type="button" class="v-seg-btn ${risk === 'medium' ? 'active' : ''}" data-vpl-risk="medium" style="flex:1;">${V.escapeHtml(V.t('plk.riskMed'))}</button>
            <button type="button" class="v-seg-btn ${risk === 'high' ? 'active' : ''}" data-vpl-risk="high" style="flex:1;">${V.escapeHtml(V.t('plk.riskHigh'))}</button>
          </div>
        </div>

        <div class="vpl-field">
          <div class="vpl-field-head"><span>${V.escapeHtml(V.t('plk.rows'))}</span></div>
          <div class="v-seg" style="width:100%;">
            <button type="button" class="v-seg-btn ${rows === 8 ? 'active' : ''}" data-vpl-rows="8" style="flex:1;">8</button>
            <button type="button" class="v-seg-btn ${rows === 12 ? 'active' : ''}" data-vpl-rows="12" style="flex:1;">12</button>
            <button type="button" class="v-seg-btn ${rows === 16 ? 'active' : ''}" data-vpl-rows="16" style="flex:1;">16</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
          <button type="button"
            class="v-btn v-btn-accent ${hold1 ? 'v-hold-btn' : ''}"
            id="vplDrop1Btn"
            style="width:100%;padding:12px;"
            ${hold1 ? 'data-hold-ms="800"' : ''}
            ${can1 ? '' : 'disabled'}>
            <span>${V.escapeHtml(hold1 ? V.t('plk.btnHold', { n: 1 }) : V.t('plk.btnDrop1'))}</span>
          </button>
          <button type="button"
            class="v-btn v-btn-secondary ${hold5 ? 'v-hold-btn' : ''}"
            id="vplDrop5Btn"
            style="width:100%;"
            ${hold5 ? 'data-hold-ms="850"' : ''}
            ${can5 ? '' : 'disabled'}>
            <span>${V.escapeHtml(hold5 ? V.t('plk.btnHold', { n: 5 }) : V.t('plk.btnDrop5'))}</span>
          </button>
        </div>
      `;
    }

    function renderRecent() {
      const list = rootEl && rootEl.querySelector('#vplRecent');
      if (!list) return;
      if (!recentDrops.length) {
        list.innerHTML = `<span style="font-size:0.78rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('plk.noRecent'))}</span>`;
        return;
      }
      list.innerHTML = recentDrops.map((r) => {
        const cls = r.mult >= 5 ? 'is-big' : (r.mult >= 1 ? 'is-win' : 'is-lose');
        return `<span class="vpl-pill ${cls}">${r.mult}×</span>`;
      }).join('');
    }

    function renderLayout() {
      if (!rootEl) return;
      rootEl.innerHTML = `
        <div class="v-game-split">
          <div class="v-box vpl-sidebar" id="vplControls"></div>
          <div class="v-stage" style="padding:14px;">
            <div class="vpl-board-wrap">
              <canvas class="vpl-canvas" id="vplCanvas"></canvas>
              <div class="vpl-buckets" id="vplBuckets"></div>
            </div>
          </div>
        </div>
        <div class="v-box">
          <div class="v-box-head">
            <span class="v-box-label">${V.escapeHtml(V.t('plk.recent'))}</span>
            <span style="font-size:0.74rem;color:var(--v-text-muted);">${V.escapeHtml(V.t('plk.hint'))}</span>
          </div>
          <div class="vpl-recent" id="vplRecent"></div>
        </div>
      `;

      canvasEl = rootEl.querySelector('#vplCanvas');
      ctx = canvasEl ? canvasEl.getContext('2d') : null;

      renderControls();
      renderBuckets();
      renderRecent();
      drawBoard(performance.now());
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;
      const ctrl = rootEl.querySelector('#vplControls');
      if (!ctrl) return;

      ctrl.addEventListener('click', (e) => {
        const curBtn = e.target.closest('[data-vpl-cur]');
        if (curBtn) {
          currency = curBtn.dataset.vplCur;
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          betAmount = Math.max(minB, Math.min(bal || minB, currency === 'MC' ? 50 : 1));
          if (V.Audio) V.Audio.playClick();
          renderControls();
          return;
        }
        const modBtn = e.target.closest('[data-vpl-mod]');
        if (modBtn) {
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const act = modBtn.dataset.vplMod;
          if (act === 'half') betAmount = Math.max(minB, Math.floor(betAmount / 2));
          else if (act === 'double') betAmount = Math.max(minB, Math.min(bal || minB, betAmount * 2));
          else if (act === 'q25') betAmount = Math.max(minB, Math.floor(bal * 0.25));
          else if (act === 'max') betAmount = Math.max(minB, bal);
          if (V.Audio) V.Audio.playClick();
          renderControls();
          return;
        }
        const rBtn = e.target.closest('[data-vpl-risk]');
        if (rBtn) {
          risk = rBtn.dataset.vplRisk;
          if (V.Audio) V.Audio.playClick();
          renderControls();
          renderBuckets();
          return;
        }
        const rowBtn = e.target.closest('[data-vpl-rows]');
        if (rowBtn) {
          rows = Number(rowBtn.dataset.vplRows) || 12;
          balls = [];
          if (V.Audio) V.Audio.playClick();
          renderControls();
          renderBuckets();
          drawBoard(performance.now());
          return;
        }
        const d1 = e.target.closest('#vplDrop1Btn');
        if (d1 && !d1.disabled && !d1.hasAttribute('data-hold-ms')) {
          dropBalls(1);
          return;
        }
        const d5 = e.target.closest('#vplDrop5Btn');
        if (d5 && !d5.disabled && !d5.hasAttribute('data-hold-ms')) {
          dropBalls(5);
        }
      });

      ctrl.addEventListener('vault:holdconfirm', (e) => {
        if (e.target.closest('#vplDrop1Btn')) dropBalls(1);
        else if (e.target.closest('#vplDrop5Btn')) dropBalls(5);
      });

      ctrl.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'vplBetInp') {
          betAmount = Math.max(0, Math.floor(Number(e.target.value) || 0));
          const bal = V.Economy.getBalance(currency);
          const minB = getMinBet(currency);
          const b1 = ctrl.querySelector('#vplDrop1Btn');
          const b5 = ctrl.querySelector('#vplDrop5Btn');
          if (b1) b1.disabled = !(betAmount >= minB && bal >= betAmount && !V.State.isTabLocked());
          if (b5) b5.disabled = !(betAmount >= minB && bal >= betAmount * 5 && !V.State.isTabLocked());
        }
      });

      ctrl.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'vplBetInp') {
          betAmount = Math.max(getMinBet(currency), Math.floor(Number(e.target.value) || 0));
          renderControls();
        }
      });
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();
      balls = [];
      renderLayout();

      unsubs.push(V.on('economy:balance', () => renderControls()));

      resizeHandler = () => drawBoard(performance.now());
      window.addEventListener('resize', resizeHandler, { passive: true });

      keydownHandler = (e) => {
        if (e.code !== 'Space') return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
        if (document.querySelector('.v-modal-backdrop.open')) return;
        if (!shouldRequireHold(1)) {
          e.preventDefault();
          dropBalls(1);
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

    return {
      id: 'plinko',
      category: 'games',
      order: 50,
      icon: '▾',
      titleKey: 'games.plinko',
      descKey: 'ui.moduleDesc.plinko',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(PLINKO_DICT).forEach((lang) => vault.I18n.registerDict(lang, PLINKO_DICT[lang]));
    vault.registerGame(createPlinkoModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
