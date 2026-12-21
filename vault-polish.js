/* ==========================================================================
   MECEPY VAULT v2 — Lekka Warstwa Wizualna (spaceCanvas + 3D Tilt + Refleksy)
   Eksport globalny: window.VaultPolish
   ========================================================================== */
(function () {
  'use strict';

  const TILT_SELECTOR = '.v-item-card:not(.is-undiscovered), .v-hub-card, .vcs-tile, .vpk-tile, .vsc-tile, .vfus-card';
  const MAX_TILT_DEG = 8.5;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let stars = [];
  let meteors = [];
  let viewW = 0;
  let viewH = 0;
  let dpr = 1;

  let mouseNormX = 0;
  let mouseNormY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let nextMeteorAt = 0;

  let activeCard = null;
  let resizeTimer = null;
  let animObserver = null;
  let stateUnsub = null;
  let destroyed = false;

  const reducedMotionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  // --- STYLE POŁYSKU I 3D TILT (WSTRZYKIWANE BEZ EDYCJI style.css) ---
  function injectStyles() {
    if (document.getElementById('vaultPolishStyles')) return;
    const style = document.createElement('style');
    style.id = 'vaultPolishStyles';
    style.textContent = `
      .v-item-card,
      .v-hub-card,
      .vcs-tile,
      .vpk-tile,
      .vsc-tile,
      .vfus-card {
        transform-style: preserve-3d;
        will-change: transform;
      }

      .vp-tilting {
        transition: transform 0.07s linear, border-color 0.18s ease, box-shadow 0.18s ease !important;
      }
      .vp-tilt-release {
        transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, box-shadow 0.2s ease !important;
      }

      /* Dynamiczny refleks światła pod kursorem */
      .v-item-card::after,
      .v-hub-card::after,
      .vcs-tile::after,
      .vpk-tile::after,
      .vsc-tile::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 3;
        opacity: var(--vp-glare-op, 0);
        background: radial-gradient(
          circle 190px at var(--vp-mx, 50%) var(--vp-my, 50%),
          rgba(255, 255, 255, 0.22) 0%,
          rgba(56, 189, 248, 0.08) 42%,
          transparent 72%
        );
        mix-blend-mode: screen;
        transition: opacity 0.22s ease;
      }

      /* Wzmocniony tęczowy/złoty refleks na kartach MEGA oraz wykończeniach Holo/Gold */
      .v-item-card.is-mega::after {
        background: radial-gradient(
          circle 220px at var(--vp-mx, 50%) var(--vp-my, 50%),
          rgba(254, 240, 138, 0.34) 0%,
          rgba(245, 158, 11, 0.14) 44%,
          transparent 74%
        );
      }

      @keyframes vpMegaGlow {
        0%, 100% { box-shadow: 0 16px 36px -14px rgba(251, 191, 36, 0.42), inset 0 1px 0 rgba(253, 224, 71, 0.32); }
        50% { box-shadow: 0 18px 42px -12px rgba(253, 224, 71, 0.68), inset 0 1px 0 rgba(254, 240, 138, 0.52); }
      }

      html[data-anim="full"] .v-item-card.is-mega {
        animation: vpMegaGlow 3.6s ease-in-out infinite;
      }

      html[data-anim="off"] .v-item-card::after,
      html[data-anim="off"] .v-hub-card::after,
      html[data-anim="medium"] .v-item-card::after,
      html[data-anim="medium"] .v-hub-card::after {
        display: none;
      }
    `;
    document.head.appendChild(style);
  }

  // --- ODCZYT I SYNCHRONIZACJA POZIOMU ANIMACJI ---
  function getAnimLevel() {
    if (reducedMotionQuery && reducedMotionQuery.matches) return 'off';
    const raw = (document.documentElement.dataset && document.documentElement.dataset.anim) || 'full';
    if (raw === 'off' || raw === 'medium') return raw;
    return 'full';
  }

  function syncAnimFromVaultState() {
    if (!window.MecepyVault || !window.MecepyVault.State) return;
    const s = window.MecepyVault.State.getState();
    if (s && s.settings && s.settings.animLevel) {
      if (document.documentElement.dataset.anim !== s.settings.animLevel) {
        document.documentElement.dataset.anim = s.settings.animLevel;
      }
    }
  }

  // --- TŁO #spaceCanvas ---
  function initCanvas() {
    canvas = document.getElementById('spaceCanvas');
    if (!canvas) return false;
    if (canvas.dataset.owner && canvas.dataset.owner !== 'polish') return false;
    canvas.dataset.owner = 'polish';
    ctx = canvas.getContext('2d');
    if (!ctx) return false;
    resizeCanvas();
    return true;
  }

  function buildStars() {
    const area = Math.max(1, viewW * viewH);
    const count = Math.max(55, Math.min(155, Math.round(area / 12500)));
    const palette = ['#f8fafc', '#e2e8f0', '#bae6fd', '#38bdf8', '#fde68a'];
    stars = [];

    for (let i = 0; i < count; i++) {
      const depth = 0.25 + Math.random() * 0.95; // 3 płynne plany głębi
      const color = Math.random() < 0.72
        ? palette[Math.floor(Math.random() * 2)]
        : palette[2 + Math.floor(Math.random() * 3)];

      stars.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: (0.45 + Math.random() * 1.35) * depth,
        depth,
        baseAlpha: 0.22 + Math.random() * 0.58,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.0008 + Math.random() * 0.0022,
        vy: -(0.04 + depth * 0.14),
        vx: (Math.random() - 0.5) * 0.04 * depth,
        color
      });
    }
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    viewW = Math.max(320, window.innerWidth || 1024);
    viewH = Math.max(320, window.innerHeight || 768);
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildStars();
    applyMode();
  }

  function spawnMeteor(now) {
    if (meteors.length >= 2 || viewW < 480) return;
    const startX = viewW * (0.2 + Math.random() * 0.75);
    const startY = viewH * (0.04 + Math.random() * 0.3);
    const speed = 7 + Math.random() * 5;
    const angle = Math.PI * (0.68 + Math.random() * 0.14);

    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 65 + Math.random() * 55,
      bornAt: now,
      lifeMs: 650 + Math.random() * 350
    });
  }

  function drawFrame(now, isStatic) {
    if (!ctx) return;
    ctx.clearRect(0, 0, viewW, viewH);

    // Płynny paralaks tylko w trybie full
    if (!isStatic) {
      const targetPx = mouseNormX * 14;
      const targetPy = mouseNormY * 10;
      parallaxX += (targetPx - parallaxX) * 0.05;
      parallaxY += (targetPy - parallaxY) * 0.05;
    }

    // Subtelna mgławica w tle
    const nebula = ctx.createRadialGradient(
      viewW * 0.5 + parallaxX * 0.6,
      viewH * 0.15 + parallaxY * 0.6,
      20,
      viewW * 0.5,
      viewH * 0.25,
      Math.max(viewW, viewH) * 0.68
    );
    nebula.addColorStop(0, 'rgba(56, 189, 248, 0.075)');
    nebula.addColorStop(0.55, 'rgba(139, 92, 246, 0.03)');
    nebula.addColorStop(1, 'rgba(7, 9, 14, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, viewW, viewH);

    // Gwiazdy
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      if (!isStatic) {
        st.x += st.vx;
        st.y += st.vy;
        if (st.y < -6) {
          st.y = viewH + 6;
          st.x = Math.random() * viewW;
        } else if (st.x < -6) {
          st.x = viewW + 6;
        } else if (st.x > viewW + 6) {
          st.x = -6;
        }
      }

      const px = st.x + parallaxX * st.depth;
      const py = st.y + parallaxY * st.depth;
      const alpha = isStatic
        ? st.baseAlpha
        : Math.max(0.08, Math.min(1, st.baseAlpha + Math.sin(now * st.twinkleSpeed + st.phase) * 0.24));

      ctx.globalAlpha = alpha;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(px, py, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Okazjonalne meteory (tylko tryb full)
    if (!isStatic) {
      if (now >= nextMeteorAt) {
        spawnMeteor(now);
        nextMeteorAt = now + 5500 + Math.random() * 8500;
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const t = (now - m.bornAt) / m.lifeMs;
        if (t >= 1) {
          meteors.splice(i, 1);
          continue;
        }
        m.x += m.vx;
        m.y += m.vy;

        const norm = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / norm) * m.len;
        const tailY = m.y - (m.vy / norm) * m.len;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(1 - t) * 0.85})`);
        grad.addColorStop(0.45, `rgba(56, 189, 248, ${(1 - t) * 0.45})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick(now) {
    if (destroyed || document.hidden || getAnimLevel() !== 'full') {
      rafId = null;
      return;
    }
    drawFrame(now, false);
    rafId = requestAnimationFrame(tick);
  }

  function applyMode() {
    stopLoop();
    const lvl = getAnimLevel();

    if (lvl !== 'full') {
      resetActiveCard();
    }

    if (!canvas || !ctx) return;

    if (lvl === 'off') {
      ctx.clearRect(0, 0, viewW, viewH);
      return;
    }

    if (lvl === 'medium') {
      drawFrame(performance.now(), true);
      return;
    }

    // lvl === 'full'
    if (!document.hidden) {
      nextMeteorAt = performance.now() + 3500 + Math.random() * 4000;
      rafId = requestAnimationFrame(tick);
    }
  }

  // --- EFEKT 3D TILT (DELEGACJA ZDARZEŃ — DZIAŁA NA DYNAMICZNYCH KARTACH) ---
  function resetActiveCard() {
    if (!activeCard) return;
    const card = activeCard;
    activeCard = null;
    if (!card.isConnected) return;
    card.classList.remove('vp-tilting');
    card.classList.add('vp-tilt-release');
    card.style.transform = '';
    card.style.setProperty('--vp-glare-op', '0');
    setTimeout(() => {
      if (card.isConnected && card !== activeCard) {
        card.classList.remove('vp-tilt-release');
      }
    }, 360);
  }

  function onPointerMove(e) {
    if (destroyed || e.pointerType !== 'mouse') return;
    if (getAnimLevel() !== 'full') {
      if (activeCard) resetActiveCard();
      return;
    }

    // Aktualizacja paralaksy tła
    if (viewW > 0 && viewH > 0) {
      mouseNormX = (e.clientX / viewW) - 0.5;
      mouseNormY = (e.clientY / viewH) - 0.5;
    }

    const card = e.target && e.target.closest ? e.target.closest(TILT_SELECTOR) : null;
    if (!card) {
      if (activeCard) resetActiveCard();
      return;
    }

    if (activeCard && activeCard !== card) {
      resetActiveCard();
    }
    activeCard = card;

    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    const rotY = (relX - 0.5) * (MAX_TILT_DEG * 2);
    const rotX = (0.5 - relY) * (MAX_TILT_DEG * 2);

    card.classList.remove('vp-tilt-release');
    card.classList.add('vp-tilting');
    card.style.transform = `perspective(820px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px) scale(1.012)`;
    card.style.setProperty('--vp-mx', `${(relX * 100).toFixed(1)}%`);
    card.style.setProperty('--vp-my', `${(relY * 100).toFixed(1)}%`);
    card.style.setProperty('--vp-glare-op', '1');
  }

  function onPointerLeaveWindow() {
    mouseNormX = 0;
    mouseNormY = 0;
    resetActiveCard();
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
      resetActiveCard();
    } else {
      applyMode();
    }
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 140);
  }

  // --- INICJALIZACJA I PODPIĘCIE POD CYKL ŻYCIA VAULTA ---
  function init() {
    if (destroyed) return;
    injectStyles();
    syncAnimFromVaultState();
    initCanvas();

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', resetActiveCard, { passive: true });
    window.addEventListener('pointerleave', onPointerLeaveWindow, { passive: true });
    window.addEventListener('blur', onPointerLeaveWindow, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', applyMode);
    }

    // Reaguje natychmiast na zmianę data-anim w Ustawieniach
    if (typeof MutationObserver === 'function') {
      animObserver = new MutationObserver(applyMode);
      animObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-anim']
      });
    }

    const hookVault = (vault) => {
      if (!vault || typeof vault.on !== 'function') return;
      syncAnimFromVaultState();
      applyMode();
      if (stateUnsub) stateUnsub();
      stateUnsub = vault.on('state:change', ({ reason }) => {
        if (reason === 'settings' || reason === 'import' || reason === 'reset') {
          syncAnimFromVaultState();
          applyMode();
        }
      });
    };

    if (window.MecepyVault && window.MecepyVault.State && window.MecepyVault.State.getState()) {
      hookVault(window.MecepyVault);
    } else {
      window.addEventListener('mecepy:vault:ready', (e) => hookVault(e.detail), { once: true });
    }
  }

  function destroy() {
    destroyed = true;
    stopLoop();
    resetActiveCard();
    clearTimeout(resizeTimer);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerdown', resetActiveCard);
    window.removeEventListener('pointerleave', onPointerLeaveWindow);
    window.removeEventListener('blur', onPointerLeaveWindow);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (animObserver) animObserver.disconnect();
    if (stateUnsub) stateUnsub();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.VaultPolish = Object.freeze({
    refresh: applyMode,
    destroy
  });
})();
