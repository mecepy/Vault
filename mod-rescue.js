/* ==========================================================================
   MECEPY VAULT v2 — Moduł Ratunkowy: Aim-Clicker (tylko dla pustego konta)
   Rejestracja: window.MecepyVault.registerGame({ id: 'rescue', category: 'games' })
   Zależności: window.MecepyVault (v2)
   ========================================================================== */
(function () {
  'use strict';

  const RESCUE_DICT = {
    pl: {
      'rescue.title': 'Aim-Clicker — Deska Ratunku',
      'rescue.subtitle': 'Trafiaj pojawiające się cele zanim znikną, aby odbić się od zera.',
      'rescue.btnStart': 'Uruchom arenę',
      'rescue.btnStop': 'Zatrzymaj',
      'rescue.notEligibleTitle': 'Masz wystarczające środki na koncie',
      'rescue.notEligibleDesc': 'Gra ratunkowa odblokowuje się automatycznie, gdy całkowita wartość Twojego konta spadnie poniżej {max} MC (obecnie: {cur} MC).',
      'rescue.goShop': 'Idź do Sklepu',
      'rescue.goBank': 'Sprawdź Bank i Bonusy',
      'rescue.limitTitle': 'Osiągnięto limit czasowy ratunku',
      'rescue.limitDesc': 'Zebrano pełną pulę {cap} MC w tym oknie 10-minutowym. Odnowienie za: {time}.',
      'rescue.recoveredTitle': 'Konto uratowane!',
      'rescue.recoveredDesc': 'Osiągnąłeś co najmniej {max} MC — możesz wrócić do skrzynek, paczek i minigierek.',
      'rescue.statWindow': 'Limit okna (10 min)',
      'rescue.statHits': 'Trafienia',
      'rescue.statAcc': 'Celność',
      'rescue.statCombo': 'Seria',
      'rescue.legendStd': 'Standardowy: +1 MC',
      'rescue.legendSmall': 'Mały (rzadszy): +4 MC',
      'rescue.legendMicro': 'Mikro (bardzo krótki): CR / SH / rzadko NV',
      'rescue.arenaHint': 'Kliknij „Uruchom arenę”, aby zaczęły pojawiać się cele',
      'rescue.clockWarn': 'Wykryto cofnięcie zegara systemowego — gra ratunkowa zablokowana.'
    },
    en: {
      'rescue.title': 'Aim-Clicker — Emergency Rescue',
      'rescue.subtitle': 'Click timed targets before they vanish to rebuild from zero.',
      'rescue.btnStart': 'Start arena',
      'rescue.btnStop': 'Stop',
      'rescue.notEligibleTitle': 'Your account has enough funds',
      'rescue.notEligibleDesc': 'Rescue mode unlocks automatically when your total Net Worth drops below {max} MC (currently: {cur} MC).',
      'rescue.goShop': 'Go to Shop',
      'rescue.goBank': 'Check Bank & Rewards',
      'rescue.limitTitle': 'Rescue window cap reached',
      'rescue.limitDesc': 'You earned the full {cap} MC allowance in this 10-minute window. Refreshes in: {time}.',
      'rescue.recoveredTitle': 'Account rescued!',
      'rescue.recoveredDesc': 'You reached at least {max} MC — jump back into cases, packs, and games.',
      'rescue.statWindow': '10-min cap',
      'rescue.statHits': 'Hits',
      'rescue.statAcc': 'Accuracy',
      'rescue.statCombo': 'Combo',
      'rescue.legendStd': 'Standard: +1 MC',
      'rescue.legendSmall': 'Small (rarer): +4 MC',
      'rescue.legendMicro': 'Micro (very brief): CR / SH / rare NV',
      'rescue.arenaHint': 'Press "Start arena" to spawn targets',
      'rescue.clockWarn': 'System clock rollback detected — rescue mode is locked.'
    },
    es: {
      'rescue.title': 'Aim-Clicker — Rescate',
      'rescue.subtitle': 'Pulsa los objetivos antes de que desaparezcan para recuperarte.',
      'rescue.btnStart': 'Iniciar arena',
      'rescue.btnStop': 'Detener',
      'rescue.notEligibleTitle': 'Tienes fondos suficientes',
      'rescue.notEligibleDesc': 'El modo rescate se activa solo si tu valor total baja de {max} MC (actual: {cur} MC).',
      'rescue.goShop': 'Ir a la Tienda',
      'rescue.goBank': 'Ver Banco y Bonos',
      'rescue.limitTitle': 'Límite de rescate alcanzado',
      'rescue.limitDesc': 'Ya obtuviste {cap} MC en esta ventana de 10 min. Se renueva en: {time}.',
      'rescue.recoveredTitle': '¡Cuenta rescatada!',
      'rescue.recoveredDesc': 'Alcanzaste {max} MC — ya puedes volver a cajas, sobres y juegos.',
      'rescue.statWindow': 'Límite 10 min',
      'rescue.statHits': 'Aciertos',
      'rescue.statAcc': 'Precisión',
      'rescue.statCombo': 'Racha',
      'rescue.legendStd': 'Estándar: +1 MC',
      'rescue.legendSmall': 'Pequeño: +4 MC',
      'rescue.legendMicro': 'Micro (muy breve): CR / SH / NV raro',
      'rescue.arenaHint': 'Pulsa "Iniciar arena" para empezar',
      'rescue.clockWarn': 'Retroceso del reloj detectado — modo rescate bloqueado.'
    }
  };

  function injectModuleStyles() {
    if (document.getElementById('vaultModRescueStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultModRescueStyles';
    style.textContent = `
      .vr-hud {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      .vr-stat {
        padding: 10px 12px;
        border-radius: var(--v-radius-sm);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--v-border);
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .vr-stat span {
        font-size: 0.67rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--v-text-muted);
      }
      .vr-stat strong {
        font-size: 1rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .vr-arena-wrap {
        position: relative;
        width: 100%;
        height: 360px;
        border-radius: var(--v-radius-md);
        background:
          radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.07), rgba(6, 9, 15, 0.98) 78%);
        border: 1.5px solid var(--v-border-strong);
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
      }
      .vr-canvas {
        display: block;
        width: 100%;
        height: 100%;
        touch-action: none;
        cursor: crosshair;
      }
      .vr-overlay {
        position: absolute;
        inset: 0;
        z-index: 4;
        background: rgba(7, 10, 16, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 20px;
        text-align: center;
      }
      .vr-legend {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-size: 0.76rem;
        color: var(--v-text-secondary);
      }
      .vr-dot-lbl {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid var(--v-border);
      }
      .vr-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
      }
      @media (max-width: 680px) {
        .vr-hud {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .vr-arena-wrap {
          height: 310px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createRescueModule() {
    let V = null;
    let rootEl = null;

    let canvasEl = null;
    let ctx = null;
    let rafId = null;
    let running = false;
    let justRecovered = false;

    let targets = [];     // { id, type, x, y, r, bornAt, lifeMs, color, ringColor }
    let popups = [];      // { x, y, text, color, bornAt, lifeMs }
    let ripples = [];     // { x, y, color, bornAt, lifeMs, maxR }
    let nextSpawnAt = 0;

    let hits = 0;
    let clicks = 0;
    let combo = 0;
    let lastClickPos = null;
    let sameSpotClicks = 0;

    let unsubs = [];
    let resizeHandler = null;
    let uiTimer = null;

    function getTargetSpec(type) {
      if (type === 'micro') {
        return { r: 12, lifeMs: 1050, color: '#f43f5e', ringColor: '#fde047', glow: '#f43f5e' };
      }
      if (type === 'small') {
        return { r: 17, lifeMs: 1550, color: '#38bdf8', ringColor: '#ffffff', glow: '#38bdf8' };
      }
      return { r: 27, lifeMs: 2250, color: '#fbbf24', ringColor: '#fef08a', glow: '#fbbf24' };
    }

    function stopLoop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function resizeCanvas() {
      if (!canvasEl) return { w: 400, h: 300, dpr: 1 };
      const rect = canvasEl.getBoundingClientRect();
      const w = Math.max(100, rect.width);
      const h = Math.max(100, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(w * dpr);
      const th = Math.round(h * dpr);
      if (canvasEl.width !== tw || canvasEl.height !== th) {
        canvasEl.width = tw;
        canvasEl.height = th;
      }
      return { w, h, dpr };
    }

    function spawnTarget(now, w, h) {
      if (targets.length >= 3) return;
      const roll = V.Rng.rollPercent();
      let type = 'standard';
      if (roll < 4.5) type = 'micro';
      else if (roll < 24) type = 'small';

      const spec = getTargetSpec(type);
      const pad = spec.r + 18;
      let x = pad + V.Rng.random() * Math.max(10, w - pad * 2);
      let y = pad + V.Rng.random() * Math.max(10, h - pad * 2);

      // Unikanie nakładania się z istniejącymi celami
      for (let attempt = 0; attempt < 8; attempt++) {
        const overlaps = targets.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + spec.r + 18));
        if (!overlaps) break;
        x = pad + V.Rng.random() * Math.max(10, w - pad * 2);
        y = pad + V.Rng.random() * Math.max(10, h - pad * 2);
      }

      targets.push({
        id: V.Rng.generateUid('tgt'),
        type,
        x,
        y,
        r: spec.r,
        bornAt: now,
        lifeMs: spec.lifeMs,
        color: spec.color,
        ringColor: spec.ringColor,
        glow: spec.glow
      });
    }

    function drawArena(now) {
      if (!canvasEl) return;
      if (!ctx) ctx = canvasEl.getContext('2d');
      if (!ctx) return;

      const { w, h, dpr } = resizeCanvas();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtelna siatka celownicza w tle
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 40; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();

      const fullFx = V.Fx && V.Fx.getAnimLevel() === 'full';

      // Rozchodzące się fale (trafienia / pudła)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const t = (now - rp.bornAt) / rp.lifeMs;
        if (t >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 6 + rp.maxR * t, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = 1 - t;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Aktywne cele
      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i];
        const age = now - tg.bornAt;
        if (age >= tg.lifeMs) {
          targets.splice(i, 1);
          combo = 0;
          updateHudStats();
          continue;
        }

        const remRatio = Math.max(0, 1 - age / tg.lifeMs);
        const popScale = age < 110 ? 0.5 + 0.5 * (age / 110) : 1;
        const r = tg.r * popScale;

        ctx.save();
        // Zewnętrzny pierścień pozostałego czasu
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remRatio);
        ctx.strokeStyle = tg.ringColor;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Główna tarcza celu
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, r, 0, Math.PI * 2);
        ctx.fillStyle = tg.color;
        if (fullFx) {
          ctx.shadowColor = tg.glow;
          ctx.shadowBlur = tg.type === 'micro' ? 18 : 12;
        }
        ctx.fill();

        // Wewnętrzny punkt celowniczy
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, Math.max(3, r * 0.36), 0, Math.PI * 2);
        ctx.fillStyle = '#070a12';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(tg.x, tg.y, Math.max(1.8, r * 0.16), 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();
      }

      // Wyskakujące teksty nagród (+1 MC, +4 MC, +1 CR)
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        const t = (now - p.bornAt) / p.lifeMs;
        if (t >= 1) {
          popups.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.font = '800 13px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y - t * 28);
        ctx.restore();
      }
    }

    function loop(now) {
      if (!running || !rootEl) {
        rafId = null;
        return;
      }

      const st = V.Economy.getRescueStatus();
      if (!st.eligible || st.remainingCapMc <= 0) {
        justRecovered = !st.eligible && !st.clockTamper;
        stopLoop();
        targets = [];
        renderOverlay();
        updateHudStats();
        return;
      }

      const { w, h } = resizeCanvas();
      if (now >= nextSpawnAt) {
        spawnTarget(now, w, h);
        nextSpawnAt = now + (targets.length === 0 ? 320 : 620 + V.Rng.randomInt(0, 420));
      }

      drawArena(now);
      rafId = requestAnimationFrame(loop);
    }

    function startArena() {
      const st = V.Economy.getRescueStatus();
      if (!st.eligible) {
        V.toast(V.t('rescue.notEligibleDesc', { max: st.maxNetWorthMc, cur: V.formatNumber(st.netWorth) }), 'warn');
        return;
      }
      if (st.remainingCapMc <= 0) {
        V.toast(V.t('rescue.limitDesc', { cap: st.capMc, time: V.formatDuration(st.resetInMs) }), 'warn');
        return;
      }

      justRecovered = false;
      targets = [];
      popups = [];
      ripples = [];
      running = true;
      nextSpawnAt = performance.now() + 180;
      if (V.Audio) V.Audio.playClick();
      renderOverlay();
      updateHudStats();
      rafId = requestAnimationFrame(loop);
    }

    function handleArenaPointerDown(e) {
      if (!running || !canvasEl) return;
      // Ochrona anty-skryptowa: tylko prawdziwe zdarzenia z myszki/dotyku
      if (e.isTrusted === false) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

      e.preventDefault();
      const rect = canvasEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();

      // Anty-autoclicker w jednym punkcie
      if (lastClickPos && Math.hypot(lastClickPos.x - x, lastClickPos.y - y) < 3) {
        sameSpotClicks++;
        if (sameSpotClicks >= 4) return;
      } else {
        sameSpotClicks = 0;
      }
      lastClickPos = { x, y };
      clicks++;

      // Szukamy trafionego celu (z minimalnym marginesem +5px pod dotyk na telefonie)
      const hitPad = e.pointerType === 'touch' ? 7 : 4;
      let hitIdx = -1;
      for (let i = targets.length - 1; i >= 0; i--) {
        const tg = targets[i];
        if (Math.hypot(tg.x - x, tg.y - y) <= tg.r + hitPad) {
          hitIdx = i;
          break;
        }
      }

      if (hitIdx === -1) {
        combo = 0;
        ripples.push({ x, y, color: '#f87171', bornAt: now, lifeMs: 320, maxR: 22 });
        if (V.Audio && V.Audio.playError) V.Audio.playError();
        updateHudStats();
        return;
      }

      const tg = targets[hitIdx];
      targets.splice(hitIdx, 1);

      const res = V.Economy.claimRescueHit(tg.type);
      if (!res.ok) {
        if (res.errorCode === 'RESCUE_NOT_ELIGIBLE') {
          justRecovered = true;
          stopLoop();
          renderOverlay();
        } else if (res.errorCode === 'RESCUE_LIMIT') {
          stopLoop();
          renderOverlay();
        }
        updateHudStats();
        return;
      }

      hits++;
      combo++;
      const label = V.UI.formatCurrencyMapPlain(res.credit, '+');
      const popColor = tg.type === 'micro' ? '#fde047' : (tg.type === 'small' ? '#38bdf8' : '#34d399');

      ripples.push({ x: tg.x, y: tg.y, color: popColor, bornAt: now, lifeMs: 360, maxR: tg.r + 22 });
      popups.push({ x: tg.x, y: tg.y - 6, text: label, color: popColor, bornAt: now, lifeMs: 750 });

      if (tg.type === 'micro') {
        if (V.Audio && V.Audio.playRarityDrop) V.Audio.playRarityDrop('epic', 'gold');
        if (V.Fx && V.Fx.celebrateRarity) V.Fx.celebrateRarity('epic', 'gold', canvasEl);
        V.toast(`${label}!`, 'ok');
      } else {
        if (V.Audio && V.Audio.playMineSafe) V.Audio.playMineSafe(Math.min(12, combo));
        else if (V.Audio) V.Audio.playClick();
      }

      // Jeśli natychmiast po trafieniu konto przekroczyło próg ratunkowy
      if (res.status && !res.status.eligible) {
        justRecovered = true;
        stopLoop();
        renderOverlay();
      } else if (res.status && res.status.remainingCapMc <= 0) {
        stopLoop();
        renderOverlay();
      }

      updateHudStats();
    }

    function updateHudStats() {
      const hud = rootEl && rootEl.querySelector('#vrHud');
      if (!hud) return;
      const st = V.Economy.getRescueStatus();
      const acc = clicks > 0 ? Math.round((hits / clicks) * 100) : 100;

      hud.innerHTML = `
        <div class="vr-stat">
          <span>${V.escapeHtml(V.t('rescue.statWindow'))}</span>
          <strong style="color:${st.remainingCapMc > 0 ? 'var(--v-ok)' : 'var(--v-warn)'};">${st.earnedInWindow} / ${st.capMc} MC</strong>
        </div>
        <div class="vr-stat">
          <span>${V.escapeHtml(V.t('rescue.statHits'))}</span>
          <strong>${hits}</strong>
        </div>
        <div class="vr-stat">
          <span>${V.escapeHtml(V.t('rescue.statAcc'))}</span>
          <strong style="color:var(--v-accent);">${acc}%</strong>
        </div>
        <div class="vr-stat">
          <span>${V.escapeHtml(V.t('rescue.statCombo'))}</span>
          <strong style="color:var(--c-mc);">${combo}×</strong>
        </div>
      `;

      const ctrlBtn = rootEl.querySelector('#vrToggleBtn');
      if (ctrlBtn) {
        ctrlBtn.textContent = running ? V.t('rescue.btnStop') : V.t('rescue.btnStart');
        ctrlBtn.className = `v-btn ${running ? 'v-btn-secondary' : 'v-btn-ok'}`;
        ctrlBtn.disabled = !running && (!st.eligible || st.remainingCapMc <= 0 || V.State.isTabLocked());
      }
    }

    function renderOverlay() {
      const ov = rootEl && rootEl.querySelector('#vrOverlay');
      if (!ov) return;

      if (running) {
        ov.style.display = 'none';
        return;
      }

      ov.style.display = 'flex';
      const st = V.Economy.getRescueStatus();

      if (st.clockTamper) {
        ov.innerHTML = `<strong style="color:var(--v-danger);">${V.escapeHtml(V.t('rescue.clockWarn'))}</strong>`;
        return;
      }

      if (justRecovered) {
        ov.innerHTML = `
          <strong style="font-size:1.12rem;color:var(--v-ok);">${V.escapeHtml(V.t('rescue.recoveredTitle'))}</strong>
          <p class="v-modal-text" style="max-width:420px;">${V.escapeHtml(V.t('rescue.recoveredDesc', { max: st.maxNetWorthMc }))}</p>
          <div class="v-btn-row">
            <button type="button" class="v-btn v-btn-accent" data-vr-jump="shop">${V.escapeHtml(V.t('rescue.goShop'))}</button>
          </div>
        `;
        return;
      }

      if (!st.eligible) {
        ov.innerHTML = `
          <strong style="font-size:1.05rem;">${V.escapeHtml(V.t('rescue.notEligibleTitle'))}</strong>
          <p class="v-modal-text" style="max-width:430px;">${V.escapeHtml(V.t('rescue.notEligibleDesc', { max: st.maxNetWorthMc, cur: V.formatNumber(st.netWorth) }))}</p>
          <div class="v-btn-row">
            <button type="button" class="v-btn v-btn-accent" data-vr-jump="shop">${V.escapeHtml(V.t('rescue.goShop'))}</button>
            <button type="button" class="v-btn v-btn-secondary" data-vr-jump="bank">${V.escapeHtml(V.t('rescue.goBank'))}</button>
          </div>
        `;
        return;
      }

      if (st.remainingCapMc <= 0) {
        ov.innerHTML = `
          <strong style="font-size:1.05rem;color:var(--v-warn);">${V.escapeHtml(V.t('rescue.limitTitle'))}</strong>
          <p class="v-modal-text" style="max-width:420px;">${V.escapeHtml(V.t('rescue.limitDesc', { cap: st.capMc, time: V.formatDuration(st.resetInMs) }))}</p>
          <button type="button" class="v-btn v-btn-secondary" data-vr-jump="bank">${V.escapeHtml(V.t('rescue.goBank'))}</button>
        `;
        return;
      }

      ov.innerHTML = `
        <strong style="font-size:1.05rem;">${V.escapeHtml(V.t('rescue.title'))}</strong>
        <p class="v-modal-text" style="max-width:420px;">${V.escapeHtml(V.t('rescue.arenaHint'))}</p>
        <button type="button" class="v-btn v-btn-ok" id="vrOverlayStartBtn">${V.escapeHtml(V.t('rescue.btnStart'))}</button>
      `;
    }

    function renderLayout() {
      if (!rootEl) return;

      rootEl.innerHTML = `
        <div class="v-box">
          <div class="v-box-head">
            <div>
              <div style="font-size:1rem;font-weight:800;">${V.escapeHtml(V.t('rescue.title'))}</div>
              <div style="font-size:0.78rem;color:var(--v-text-secondary);">${V.escapeHtml(V.t('rescue.subtitle'))}</div>
            </div>
            <button type="button" class="v-btn v-btn-ok" id="vrToggleBtn">${V.escapeHtml(V.t('rescue.btnStart'))}</button>
          </div>
          <div class="vr-hud" id="vrHud"></div>
        </div>

        <div class="v-stage" style="padding:14px;">
          <div class="vr-arena-wrap">
            <canvas class="vr-canvas" id="vrCanvas"></canvas>
            <div class="vr-overlay" id="vrOverlay"></div>
          </div>

          <div class="vr-legend">
            <span class="vr-dot-lbl"><span class="vr-dot" style="background:#fbbf24;"></span>${V.escapeHtml(V.t('rescue.legendStd'))}</span>
            <span class="vr-dot-lbl"><span class="vr-dot" style="background:#38bdf8;"></span>${V.escapeHtml(V.t('rescue.legendSmall'))}</span>
            <span class="vr-dot-lbl"><span class="vr-dot" style="background:#f43f5e;"></span>${V.escapeHtml(V.t('rescue.legendMicro'))}</span>
          </div>
        </div>
      `;

      canvasEl = rootEl.querySelector('#vrCanvas');
      ctx = canvasEl ? canvasEl.getContext('2d') : null;

      updateHudStats();
      renderOverlay();
      drawArena(performance.now());
      bindEvents();
    }

    function bindEvents() {
      if (!rootEl) return;

      const toggleBtn = rootEl.querySelector('#vrToggleBtn');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          if (running) {
            stopLoop();
            targets = [];
            renderOverlay();
            updateHudStats();
            drawArena(performance.now());
          } else {
            startArena();
          }
        });
      }

      const overlay = rootEl.querySelector('#vrOverlay');
      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target.closest('#vrOverlayStartBtn')) {
            startArena();
            return;
          }
          const jmp = e.target.closest('[data-vr-jump]');
          if (jmp) {
            V.UI.switchView(jmp.dataset.vrJump);
          }
        });
      }

      if (canvasEl) {
        canvasEl.addEventListener('pointerdown', handleArenaPointerDown);
      }
    }

    function mount(containerEl, vaultApi) {
      V = vaultApi;
      rootEl = containerEl;
      injectModuleStyles();

      hits = 0;
      clicks = 0;
      combo = 0;
      justRecovered = false;
      targets = [];
      popups = [];
      ripples = [];

      renderLayout();

      unsubs.push(V.on('economy:balance', () => {
        if (!running) {
          updateHudStats();
          renderOverlay();
        }
      }));

      resizeHandler = () => drawArena(performance.now());
      window.addEventListener('resize', resizeHandler, { passive: true });

      clearInterval(uiTimer);
      uiTimer = setInterval(() => {
        if (!running && rootEl) {
          const st = V.Economy.getRescueStatus();
          if (st.remainingCapMc <= 0) renderOverlay();
        }
      }, 1000);
    }

    function unmount() {
      stopLoop();
      clearInterval(uiTimer);
      uiTimer = null;
      unsubs.forEach((fn) => { try { fn(); } catch (e) {} });
      unsubs = [];
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      canvasEl = null;
      ctx = null;
      rootEl = null;
    }

    function onLangChange() {
      if (!rootEl) return;
      const wasRunning = running;
      stopLoop();
      renderLayout();
      if (wasRunning) startArena();
    }

    return {
      id: 'rescue',
      category: 'games',
      order: 65,
      icon: '◎',
      titleKey: 'games.rescue',
      descKey: 'ui.moduleDesc.rescue',
      mount,
      unmount,
      onLangChange
    };
  }

  function registerWithVault(vault) {
    if (!vault || !vault.I18n || typeof vault.registerGame !== 'function') return;
    Object.keys(RESCUE_DICT).forEach((lang) => {
      vault.I18n.registerDict(lang, RESCUE_DICT[lang]);
    });
    vault.registerGame(createRescueModule());
  }

  if (window.MecepyVault) {
    registerWithVault(window.MecepyVault);
  } else {
    window.addEventListener('mecepy:vault:loaded', (e) => registerWithVault(e.detail), { once: true });
  }
})();
