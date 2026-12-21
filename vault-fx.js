/* ==========================================================================
   MECEPY VAULT — Moduł 9/10: Silnik animacji, cząsteczek Canvas, 3D Tilt,
   Hold-to-Confirm, Long-Press/Hover Popover oraz Toastów
   Eksport: window.VaultModules.Fx
   Zależności: opcjonalnie State, Audio, I18n, Catalog
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const MAX_PARTICLES = 260;
  const HOLD_DEFAULT_MS = 1050;
  const LONG_PRESS_MS = 450;
  const MOVE_CANCEL_PX = 12;

  let initialized = false;
  let fxCanvas = null;
  let fxCtx = null;
  let fxRaf = null;
  let particles = [];
  let fxTimers = [];

  // Mapa aktywnych animacji liczników per element DOM
  const counterAnimations = new WeakMap();
  // Zapamiętane callbacki dla attachHoldButton
  const holdCallbacks = new WeakMap();

  // Stan podpowiedzi Long-Press / Hover
  let popoverEl = null;
  let popoverBackdrop = null;
  let activePopoverAnchor = null;
  let suppressNextClick = false;
  let lpTimer = null;
  let lpStartX = 0;
  let lpStartY = 0;
  let lpTarget = null;

  // Stan aktywnego Hold-to-Confirm
  let activeHold = null;

  // Stan aktywnego 3D Tilt
  let activeTiltCard = null;

  // Stan Toastów
  let toastContainer = null;

  // --- POMOCNIKI MODUŁÓW ---
  function getStateMod() {
    return window.VaultModules && window.VaultModules.State;
  }

  function getAudio() {
    return window.VaultModules && window.VaultModules.Audio;
  }

  function getI18n() {
    return window.VaultModules && window.VaultModules.I18n;
  }

  function getCatalog() {
    return window.VaultModules && window.VaultModules.Catalog;
  }

  function getAnimLevel() {
    const State = getStateMod();
    if (State && typeof State.getState === 'function') {
      const s = State.getState();
      if (s && s.settings && ['off', 'medium', 'full'].includes(s.settings.animLevel)) {
        return s.settings.animLevel;
      }
    }
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'off';
    }
    return 'full';
  }

  function isOff() {
    return getAnimLevel() === 'off';
  }

  function isFull() {
    return getAnimLevel() === 'full';
  }

  function syncAnimAttribute() {
    if (typeof document === 'undefined' || !document.documentElement) return;
    document.documentElement.setAttribute('data-anim', getAnimLevel());
    if (isOff()) {
      clearParticles();
      resetActiveTilt();
    }
  }

  function vibrate(pattern) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  }

  function getElementCenter(el) {
    if (el && typeof el.getBoundingClientRect === 'function') {
      const r = el.getBoundingClientRect();
      if (r.width > 0 || r.height > 0) {
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    }
    return {
      x: (typeof window !== 'undefined' ? window.innerWidth : 800) / 2,
      y: (typeof window !== 'undefined' ? window.innerHeight : 600) * 0.42
    };
  }

  // =========================================================================
  // 1. SILNIK CZĄSTECZEK CANVAS (FULL MODE)
  // =========================================================================
  function ensureFxCanvas() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (!fxCanvas) {
      fxCanvas = document.getElementById('vaultFxCanvas');
      if (!fxCanvas) {
        fxCanvas = document.createElement('canvas');
        fxCanvas.id = 'vaultFxCanvas';
        fxCanvas.setAttribute('aria-hidden', 'true');
        fxCanvas.style.cssText = [
          'position:fixed',
          'inset:0',
          'width:100%',
          'height:100%',
          'pointer-events:none',
          'z-index:190'
        ].join(';');
        document.body.appendChild(fxCanvas);
      }
      fxCtx = fxCanvas.getContext('2d');
      resizeFxCanvas();
    }
    return fxCanvas;
  }

  function resizeFxCanvas() {
    if (!fxCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth || 800;
    const h = window.innerHeight || 600;
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (fxCanvas.width !== tw || fxCanvas.height !== th) {
      fxCanvas.width = tw;
      fxCanvas.height = th;
    }
  }

  function clearParticles() {
    fxTimers.forEach((id) => clearTimeout(id));
    fxTimers = [];
    particles = [];
    if (fxRaf !== null) {
      cancelAnimationFrame(fxRaf);
      fxRaf = null;
    }
    if (fxCanvas && fxCtx) {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  function spawnParticle(p) {
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }
    particles.push(p);
  }

  function startParticleLoop() {
    if (fxRaf !== null || !fxCanvas || !fxCtx) return;

    function tick() {
      if (document.hidden || !particles.length || !isFull()) {
        if (!particles.length || !isFull()) {
          fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        }
        fxRaf = null;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = fxCanvas.width / dpr;
      const h = fxCanvas.height / dpr;
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.clearRect(0, 0, w, h);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.rot += p.vrot;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > h + 40 || p.x < -40 || p.x > w + 40) {
          particles.splice(i, 1);
          continue;
        }

        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.fillStyle = p.color;

        if (p.glow) {
          fxCtx.shadowColor = p.color;
          fxCtx.shadowBlur = p.glow;
        }

        const s = p.size;
        if (p.shape === 'spark' || p.shape === 'snow') {
          fxCtx.beginPath();
          fxCtx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
          fxCtx.fill();
        } else if (p.shape === 'star') {
          fxCtx.beginPath();
          for (let k = 0; k < 5; k++) {
            const ang = (k * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(ang) * s;
            const py = Math.sin(ang) * s;
            if (k === 0) fxCtx.moveTo(px, py);
            else fxCtx.lineTo(px, py);
          }
          fxCtx.closePath();
          fxCtx.fill();
        } else if (p.shape === 'diamond') {
          fxCtx.beginPath();
          fxCtx.moveTo(0, -s);
          fxCtx.lineTo(s * 0.72, 0);
          fxCtx.lineTo(0, s);
          fxCtx.lineTo(-s * 0.72, 0);
          fxCtx.closePath();
          fxCtx.fill();
        } else if (p.shape === 'heart') {
          fxCtx.beginPath();
          fxCtx.moveTo(0, s * 0.35);
          fxCtx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.2, 0, -s * 0.45);
          fxCtx.bezierCurveTo(s * 0.5, -s * 1.2, s, -s * 0.4, 0, s * 0.35);
          fxCtx.fill();
        } else {
          fxCtx.fillRect(-s, -s * 0.44, s * 2, s * 0.88);
        }

        fxCtx.restore();
      }

      fxRaf = requestAnimationFrame(tick);
    }

    fxRaf = requestAnimationFrame(tick);
  }

  function burst(opts = {}) {
    if (!isFull()) return;
    if (!ensureFxCanvas()) return;

    const origin = opts.origin instanceof Element
      ? getElementCenter(opts.origin)
      : (opts.x != null && opts.y != null ? { x: opts.x, y: opts.y } : getElementCenter(null));

    const count = Math.min(120, Math.max(4, Math.floor(Number(opts.count) || 40)));
    const colors = Array.isArray(opts.colors) && opts.colors.length
      ? opts.colors
      : ['#fbbf24', '#38bdf8', '#e879f9', '#34d399', '#ffffff'];
    const shape = opts.shape || 'confetti';
    const spread = Number(opts.spread) || Math.PI * 2;
    const baseAngle = opts.angle != null ? Number(opts.angle) : -Math.PI / 2;
    const speedMin = Number(opts.speedMin) || 2.0;
    const speedMax = Number(opts.speedMax) || 7.2;
    const gravity = opts.gravity != null ? Number(opts.gravity) : (shape === 'snow' ? 0.045 : 0.14);
    const drag = opts.drag != null ? Number(opts.drag) : 0.978;
    const glow = Number(opts.glow) || 0;

    for (let i = 0; i < count; i++) {
      const ang = spread >= Math.PI * 2
        ? Math.random() * Math.PI * 2
        : baseAngle + (Math.random() - 0.5) * spread;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      spawnParticle({
        x: origin.x + (Math.random() - 0.5) * 14,
        y: origin.y + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (opts.lift != null ? Number(opts.lift) : 2.1),
        size: (Number(opts.size) || 4.5) + Math.random() * 3.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        life: 1,
        decay: (Number(opts.decay) || 0.013) + Math.random() * 0.008,
        gravity,
        drag,
        glow
      });
    }

    startParticleLoop();
  }

  function fireworks(salvos = 3, palette) {
    if (!isFull()) return;
    if (!ensureFxCanvas()) return;

    const w = window.innerWidth || 800;
    const h = window.innerHeight || 600;
    const cols = Array.isArray(palette) && palette.length
      ? palette
      : ['#fbbf24', '#38bdf8', '#e879f9', '#f87171', '#34d399', '#ffffff'];

    const count = Math.min(6, Math.max(1, Math.floor(salvos)));
    for (let s = 0; s < count; s++) {
      const tid = setTimeout(() => {
        const bx = w * (0.2 + Math.random() * 0.6);
        const by = h * (0.18 + Math.random() * 0.28);
        const mainCol = cols[s % cols.length];
        burst({
          x: bx,
          y: by,
          count: 42,
          colors: [mainCol, '#fde047', '#ffffff'],
          shape: 'spark',
          speedMin: 1.8,
          speedMax: 6.4,
          lift: 0.4,
          gravity: 0.075,
          decay: 0.015,
          size: 3.4,
          glow: 8
        });
      }, s * 240);
      fxTimers.push(tid);
    }
  }

  // --- EFEKTY NA SCENIE: WSTRZĄS, BŁYSK I CELEBRACJA RZADKOŚCI ---
  function flash(color = '#fbbf24', opacity = 0.16, durationMs = 380) {
    if (!isFull() || typeof document === 'undefined' || !document.body) return;
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'pointer-events:none',
      'z-index:188',
      `background:radial-gradient(circle at 50% 45%, ${color}, transparent 72%)`,
      `opacity:${opacity}`,
      `transition:opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
    ].join(';');
    document.body.appendChild(overlay);
    requestAnimationFrame(() => {
      overlay.style.opacity = '0';
    });
    setTimeout(() => {
      try { overlay.remove(); } catch (e) {}
    }, durationMs + 40);
  }

  function shake(targetEl, intensity = 'medium') {
    if (!isFull()) return;
    const el = targetEl || document.getElementById('vaultMain') || document.body;
    if (!el || typeof el.animate !== 'function') return;

    const px = intensity === 'heavy' ? 8 : (intensity === 'light' ? 3 : 5);
    const dur = intensity === 'heavy' ? 420 : 280;
    try {
      el.animate([
        { transform: 'translate3d(0, 0, 0)' },
        { transform: `translate3d(${-px}px, ${px * 0.4}px, 0)` },
        { transform: `translate3d(${px}px, ${-px * 0.4}px, 0)` },
        { transform: `translate3d(${-px * 0.6}px, ${-px * 0.3}px, 0)` },
        { transform: `translate3d(${px * 0.5}px, ${px * 0.3}px, 0)` },
        { transform: 'translate3d(0, 0, 0)' }
      ], { duration: dur, easing: 'ease-out' });
    } catch (e) {}
  }

  function celebrateRarity(rarity = 'common', finish = 'standard', originEl = null) {
    if (!isFull()) return;
    const Cat = getCatalog();
    const rDef = Cat && Cat.RARITIES && Cat.RARITIES[rarity];
    const color = rDef ? rDef.color : '#38bdf8';

    const finishPalette = finish === 'gold'
      ? ['#fbbf24', '#fde047', '#ffffff']
      : (finish === 'holo' ? ['#38bdf8', '#e879f9', '#34d399', '#ffffff'] : []);

    if (rarity === 'common') return;

    if (rarity === 'uncommon') {
      burst({ origin: originEl, count: 18, colors: [color, '#ffffff', ...finishPalette], shape: 'spark', size: 3.2, speedMax: 4.8 });
      return;
    }

    if (rarity === 'rare') {
      burst({ origin: originEl, count: 36, colors: [color, '#93c5fd', '#ffffff', ...finishPalette], shape: 'diamond', size: 4.5, glow: 5 });
      return;
    }

    if (rarity === 'epic') {
      flash(color, 0.14, 340);
      burst({ origin: originEl, count: 58, colors: [color, '#f0abfc', '#ffffff', ...finishPalette], shape: 'diamond', size: 5, glow: 7 });
      vibrate(35);
      return;
    }

    if (rarity === 'legendary') {
      flash(color, 0.2, 460);
      shake(originEl, 'medium');
      burst({ origin: originEl, count: 78, colors: [color, '#fbbf24', '#ffffff', ...finishPalette], shape: 'star', size: 5.5, glow: 9 });
      fireworks(2, [color, '#fbbf24', '#ffffff']);
      vibrate([45, 30, 65]);
      return;
    }

    // MYTHIC
    flash('#fbbf24', 0.26, 620);
    shake(originEl, 'heavy');
    burst({ origin: originEl, count: 96, colors: ['#fbbf24', '#fde047', '#e879f9', '#38bdf8', '#ffffff'], shape: 'star', size: 6, glow: 11 });
    fireworks(4, ['#fbbf24', '#e879f9', '#38bdf8', '#f87171', '#ffffff']);
    vibrate([60, 35, 80, 35, 110]);
  }

  function celebrateSeason(originEl = null) {
    if (!isFull()) return;
    const seasonKey = document.documentElement.getAttribute('data-season') || '';
    const Cat = getCatalog();
    const prof = Cat && typeof Cat.resolveSeasonProfile === 'function'
      ? Cat.resolveSeasonProfile(seasonKey)
      : null;

    if (!prof) {
      burst({ origin: originEl, count: 44 });
      return;
    }

    if (prof.fx === 'fireworks') {
      fireworks(3, [prof.accent, prof.secondary, '#ffffff']);
    } else if (prof.fx === 'snow') {
      burst({ origin: originEl, count: 55, colors: ['#ffffff', '#e0f2fe', prof.accent, prof.secondary], shape: 'snow', gravity: 0.05, size: 4.5, glow: 6 });
    } else if (seasonKey === 'walentynki' || seasonKey === 'styl-sakura') {
      burst({ origin: originEl, count: 48, colors: ['#fb7185', '#f472b6', '#fbcfe8', '#ffffff'], shape: 'heart', size: 5.5 });
    } else {
      burst({ origin: originEl, count: 52, colors: [prof.accent, prof.secondary, '#ffffff'], shape: 'confetti' });
    }
  }

  // =========================================================================
  // 2. PŁYNNE NALICZANIE LICZB I UNOSZĄCE SIĘ DELTY (+250 MC)
  // =========================================================================
  function animateNumber(el, fromVal, toVal, opts = {}) {
    if (!el) return;
    const prevRaf = counterAnimations.get(el);
    if (prevRaf) cancelAnimationFrame(prevRaf);

    const I18n = getI18n();
    const formatFn = typeof opts.format === 'function'
      ? opts.format
      : (v) => (I18n ? (opts.compact ? I18n.formatCompact(v) : I18n.formatNumber(Math.round(v))) : String(Math.round(v)));

    const startVal = Number.isFinite(Number(fromVal)) ? Number(fromVal) : 0;
    const endVal = Number.isFinite(Number(toVal)) ? Number(toVal) : 0;

    if (isOff() || startVal === endVal) {
      el.textContent = formatFn(endVal);
      counterAnimations.delete(el);
      return;
    }

    const duration = Math.min(1200, Math.max(180, Number(opts.duration) || (isFull() ? 520 : 320)));
    const startTime = performance.now();
    const Audio = getAudio();
    const playTicks = Boolean(opts.sound && isFull() && Audio);
    let tickIdx = 0;
    let lastTickTime = 0;

    if (opts.flashClass !== false) {
      const cls = endVal > startVal ? 'v-delta-up' : 'v-delta-down';
      el.classList.remove('v-delta-up', 'v-delta-down');
      void el.offsetWidth;
      el.classList.add(cls);
      setTimeout(() => el.classList.remove(cls), 550);
    }

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const cur = startVal + (endVal - startVal) * ease;
      el.textContent = formatFn(cur);

      if (playTicks && now - lastTickTime > 70 && t < 0.92) {
        lastTickTime = now;
        Audio.playCoinTick(tickIdx++);
      }

      if (t < 1) {
        counterAnimations.set(el, requestAnimationFrame(step));
      } else {
        el.textContent = formatFn(endVal);
        counterAnimations.delete(el);
      }
    }

    counterAnimations.set(el, requestAnimationFrame(step));
  }

  function spawnFloatingDelta(anchorEl, text, color = '#34d399') {
    if (isOff() || !anchorEl || typeof document === 'undefined' || !document.body) return;
    const pos = getElementCenter(anchorEl);
    const badge = document.createElement('div');
    badge.className = 'v-float-delta';
    badge.textContent = String(text || '');
    badge.style.cssText = [
      'position:fixed',
      `left:${pos.x}px`,
      `top:${Math.max(18, pos.y - 12)}px`,
      'transform:translate(-50%, 0)',
      'pointer-events:none',
      'z-index:195',
      `color:${color}`,
      'font-size:0.82rem',
      'font-weight:700',
      'letter-spacing:0.03em',
      'text-shadow:0 2px 10px rgba(0,0,0,0.85)',
      'white-space:nowrap'
    ].join(';');

    document.body.appendChild(badge);
    if (typeof badge.animate === 'function') {
      const anim = badge.animate([
        { opacity: 0, transform: 'translate(-50%, 6px) scale(0.92)' },
        { opacity: 1, transform: 'translate(-50%, -8px) scale(1.04)', offset: 0.2 },
        { opacity: 0, transform: 'translate(-50%, -34px) scale(0.98)' }
      ], { duration: 920, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      anim.onfinish = () => { try { badge.remove(); } catch (e) {} };
    } else {
      setTimeout(() => { try { badge.remove(); } catch (e) {} }, 800);
    }
  }

  // =========================================================================
  // 3. SYSTEM 3D TILT + POŁYSK HOLO / FOIL / GOLD (DELEGOWANY)
  // =========================================================================
  function resetCardTilt(card) {
    if (!card) return;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '50%');
    card.classList.remove('is-tilting');
  }

  function resetActiveTilt() {
    if (activeTiltCard) {
      resetCardTilt(activeTiltCard);
      activeTiltCard = null;
    }
  }

  function initTiltDelegation() {
    document.addEventListener('pointermove', (e) => {
      if (!isFull() || e.pointerType === 'touch') {
        resetActiveTilt();
        return;
      }
      const card = e.target && e.target.closest ? e.target.closest('[data-tilt]') : null;
      if (activeTiltCard && activeTiltCard !== card) {
        resetCardTilt(activeTiltCard);
      }
      if (!card) {
        activeTiltCard = null;
        return;
      }

      activeTiltCard = card;
      const rect = card.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;

      const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const maxDeg = Number(card.getAttribute('data-tilt-max')) || 11;
      const rx = ((0.5 - py) * 2 * maxDeg).toFixed(2);
      const ry = ((px - 0.5) * 2 * maxDeg).toFixed(2);

      card.style.setProperty('--rx', `${rx}deg`);
      card.style.setProperty('--ry', `${ry}deg`);
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.classList.add('is-tilting');
    }, { passive: true });

    document.addEventListener('pointerleave', resetActiveTilt, { passive: true });
    window.addEventListener('blur', resetActiveTilt);
  }

  // =========================================================================
  // 4. HOLD-TO-CONFIRM (PRZYTRZYMANIE DLA AKCJI KRYTYCZNYCH)
  // =========================================================================
  function cancelActiveHold(completed = false) {
    if (!activeHold) return;
    const h = activeHold;
    activeHold = null;

    if (h.rafId !== null) cancelAnimationFrame(h.rafId);
    h.el.classList.remove('is-holding');
    h.el.style.setProperty('--hold-p', '0');

    const Audio = getAudio();
    if (Audio) Audio.stopHold(completed);

    if (completed) {
      h.el.classList.add('is-hold-done');
      setTimeout(() => h.el.classList.remove('is-hold-done'), 320);
      vibrate([25, 25, 45]);
      suppressNextClick = true;
      setTimeout(() => { suppressNextClick = false; }, 120);

      if (typeof h.onConfirm === 'function') {
        try { h.onConfirm(h.el); } catch (e) {}
      }
      h.el.dispatchEvent(new CustomEvent('vault:holdconfirm', { bubbles: true }));
    }
  }

  function startHoldOnButton(btn, startX, startY, onConfirm, durationMs) {
    if (!btn || btn.disabled) return;
    cancelActiveHold(false);

    const dur = Math.max(350, Number(durationMs) || Number(btn.getAttribute('data-hold-ms')) || HOLD_DEFAULT_MS);
    const startTime = performance.now();
    const Audio = getAudio();
    if (Audio) Audio.startHold();

    btn.classList.add('is-holding');
    btn.style.setProperty('--hold-p', '0');

    const holdObj = {
      el: btn,
      startX,
      startY,
      startTime,
      dur,
      onConfirm,
      rafId: null
    };
    activeHold = holdObj;

    function frame(now) {
      if (activeHold !== holdObj) return;
      const p = Math.min(1, (now - startTime) / dur);
      btn.style.setProperty('--hold-p', p.toFixed(4));
      if (Audio) Audio.updateHold(p);

      if (p >= 1) {
        cancelActiveHold(true);
      } else {
        holdObj.rafId = requestAnimationFrame(frame);
      }
    }

    holdObj.rafId = requestAnimationFrame(frame);
  }

  function attachHoldButton(btn, onConfirm, opts = {}) {
    if (!btn) return () => {};
    const ms = Math.max(350, Number(opts.durationMs) || Number(btn.getAttribute('data-hold-ms')) || HOLD_DEFAULT_MS);
    btn.setAttribute('data-hold-ms', String(ms));
    btn.classList.add('v-hold-btn');
    holdCallbacks.set(btn, { onConfirm, durationMs: ms });
    return () => {
      holdCallbacks.delete(btn);
      btn.removeAttribute('data-hold-ms');
      btn.classList.remove('v-hold-btn', 'is-holding');
    };
  }

  function initHoldDelegation() {
    document.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      const btn = e.target && e.target.closest ? e.target.closest('[data-hold-ms]') : null;
      if (!btn || btn.disabled) return;

      const meta = holdCallbacks.get(btn);
      const ms = meta ? meta.durationMs : Number(btn.getAttribute('data-hold-ms')) || HOLD_DEFAULT_MS;
      startHoldOnButton(btn, e.clientX, e.clientY, meta ? meta.onConfirm : null, ms);
    });

    document.addEventListener('pointermove', (e) => {
      if (!activeHold) return;
      const dx = Math.abs(e.clientX - activeHold.startX);
      const dy = Math.abs(e.clientY - activeHold.startY);
      if (dx > MOVE_CANCEL_PX || dy > MOVE_CANCEL_PX) {
        cancelActiveHold(false);
      }
    }, { passive: true });

    ['pointerup', 'pointercancel', 'blur'].forEach((evName) => {
      window.addEventListener(evName, () => {
        if (activeHold) cancelActiveHold(false);
      });
    });

    // Krótkie kliknięcie przycisku Hold pokazuje podpowiedź zamiast wykonywać akcję
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-hold-ms]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!suppressNextClick && !btn.disabled) {
        const I18n = getI18n();
        showToast(I18n ? I18n.t('action.holdHint') : 'Przytrzymaj, aby potwierdzić', 'info');
      }
    }, true);

    // Obsługa klawiatury (przytrzymanie Spacji lub Enter na zaznaczonym przycisku)
    document.addEventListener('keydown', (e) => {
      if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter')) return;
      const btn = e.target && e.target.closest ? e.target.closest('[data-hold-ms]') : null;
      if (!btn || btn.disabled) return;
      e.preventDefault();
      const meta = holdCallbacks.get(btn);
      const ms = meta ? meta.durationMs : Number(btn.getAttribute('data-hold-ms')) || HOLD_DEFAULT_MS;
      startHoldOnButton(btn, 0, 0, meta ? meta.onConfirm : null, ms);
    });

    document.addEventListener('keyup', (e) => {
      if ((e.code === 'Space' || e.code === 'Enter') && activeHold) {
        cancelActiveHold(false);
      }
    });
  }

  // =========================================================================
  // 5. PODPOWIEDZI KONTEKSTOWE: LONG-PRESS (MOBILE) I HOVER/CLICK (PC)
  // =========================================================================
  function ensurePopoverDom() {
    if (popoverEl || typeof document === 'undefined' || !document.body) return;

    popoverBackdrop = document.createElement('div');
    popoverBackdrop.className = 'v-help-backdrop';
    popoverBackdrop.style.cssText = 'position:fixed;inset:0;z-index:210;display:none;background:transparent;';
    popoverBackdrop.addEventListener('pointerdown', () => hideHelpPopover());

    popoverEl = document.createElement('div');
    popoverEl.id = 'vaultHelpPopover';
    popoverEl.className = 'v-help-popover';
    popoverEl.setAttribute('role', 'tooltip');
    popoverEl.style.cssText = [
      'position:fixed',
      'z-index:215',
      'display:none',
      'max-width:320px',
      'padding:13px 15px',
      'border-radius:12px',
      'background:var(--v-surface-solid, #12151e)',
      'border:1px solid var(--season-border, rgba(255,255,255,0.22))',
      'color:var(--v-text, #f3f4f6)',
      'box-shadow:0 20px 50px -16px rgba(0,0,0,0.92)',
      'font-size:0.82rem',
      'line-height:1.5',
      'backdrop-filter:blur(14px)',
      '-webkit-backdrop-filter:blur(14px)'
    ].join(';');

    popoverEl.innerHTML =
      '<div class="v-help-head" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:5px;">' +
        '<strong class="v-help-title" style="font-size:0.84rem;color:var(--season-accent, #f3f4f6);"></strong>' +
        '<button type="button" class="v-help-close" aria-label="Close" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:0.95rem;line-height:1;padding:2px 4px;">✕</button>' +
      '</div>' +
      '<div class="v-help-body" style="color:var(--v-text-secondary, #a1a6b3);"></div>';

    popoverEl.querySelector('.v-help-close').addEventListener('click', () => hideHelpPopover());

    document.body.appendChild(popoverBackdrop);
    document.body.appendChild(popoverEl);
  }

  function resolveHelpContent(el) {
    if (!el) return null;
    const I18n = getI18n();
    const key = el.getAttribute('data-help-key');
    const rawText = el.getAttribute('data-help-text');
    const titleKey = el.getAttribute('data-help-title-key');
    const rawTitle = el.getAttribute('data-help-title');

    const body = key ? (I18n ? I18n.t(key) : key) : (rawText || '');
    if (!body) return null;

    let title = '';
    if (titleKey && I18n) title = I18n.t(titleKey);
    else if (rawTitle) title = rawTitle;
    else title = (I18n ? I18n.t('action.details') : 'Szczegóły');

    return { title, body };
  }

  function positionPopover(anchorEl) {
    if (!popoverEl) return;
    const vw = window.innerWidth || 800;
    const vh = window.innerHeight || 600;
    const isMobileSheet = vw <= 640;

    if (isMobileSheet) {
      popoverEl.style.left = '14px';
      popoverEl.style.right = '14px';
      popoverEl.style.bottom = 'calc(18px + env(safe-area-inset-bottom, 0px))';
      popoverEl.style.top = 'auto';
      popoverEl.style.maxWidth = 'none';
      return;
    }

    popoverEl.style.right = 'auto';
    popoverEl.style.bottom = 'auto';
    popoverEl.style.maxWidth = '320px';

    const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function'
      ? anchorEl.getBoundingClientRect()
      : { left: vw / 2, top: vh / 2, right: vw / 2, bottom: vh / 2, width: 0, height: 0 };

    const popRect = popoverEl.getBoundingClientRect();
    const pad = 12;

    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(pad, Math.min(vw - popRect.width - pad, left));

    let top = rect.bottom + 10;
    if (top + popRect.height + pad > vh) {
      top = Math.max(pad, rect.top - popRect.height - 10);
    }

    popoverEl.style.left = `${Math.round(left)}px`;
    popoverEl.style.top = `${Math.round(top)}px`;
  }

  function showHelpPopover(anchorEl, customContent) {
    ensurePopoverDom();
    if (!popoverEl) return;

    const content = customContent || resolveHelpContent(anchorEl);
    if (!content || !content.body) return;

    activePopoverAnchor = anchorEl || null;
    popoverEl.querySelector('.v-help-title').textContent = content.title || '';
    popoverEl.querySelector('.v-help-body').textContent = content.body;

    popoverBackdrop.style.display = 'block';
    popoverEl.style.display = 'block';
    positionPopover(anchorEl);

    const Audio = getAudio();
    if (Audio) Audio.playPopover();
    vibrate(15);
  }

  function hideHelpPopover() {
    if (!popoverEl) return;
    popoverEl.style.display = 'none';
    if (popoverBackdrop) popoverBackdrop.style.display = 'none';
    activePopoverAnchor = null;
  }

  function cancelLongPress() {
    if (lpTimer !== null) {
      clearTimeout(lpTimer);
      lpTimer = null;
    }
    lpTarget = null;
  }

  function initHelpSystem() {
    document.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      // Nie wchodź w konflikt z przyciskami Hold-to-Confirm
      if (e.target && e.target.closest && e.target.closest('[data-hold-ms]')) return;

      const el = e.target && e.target.closest ? e.target.closest('[data-help-key], [data-help-text]') : null;
      if (!el) return;

      cancelLongPress();
      lpTarget = el;
      lpStartX = e.clientX;
      lpStartY = e.clientY;

      lpTimer = setTimeout(() => {
        const target = lpTarget;
        lpTimer = null;
        lpTarget = null;
        if (!target) return;
        suppressNextClick = true;
        setTimeout(() => { suppressNextClick = false; }, 220);
        showHelpPopover(target);
      }, LONG_PRESS_MS);
    }, { passive: true });

    document.addEventListener('pointermove', (e) => {
      if (lpTimer === null) return;
      if (Math.abs(e.clientX - lpStartX) > MOVE_CANCEL_PX || Math.abs(e.clientY - lpStartY) > MOVE_CANCEL_PX) {
        cancelLongPress();
      }
    }, { passive: true });

    ['pointerup', 'pointercancel', 'scroll'].forEach((evName) => {
      window.addEventListener(evName, cancelLongPress, { passive: true });
    });

    // Blokada przypadkowego kliknięcia po długim przytrzymaniu
    document.addEventListener('click', (e) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      // Jawne kliknięcie w małą ikonę "?" (data-help-trigger)
      const trigger = e.target && e.target.closest ? e.target.closest('[data-help-trigger]') : null;
      if (trigger) {
        e.preventDefault();
        e.stopPropagation();
        if (activePopoverAnchor === trigger) {
          hideHelpPopover();
        } else {
          showHelpPopover(trigger);
        }
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideHelpPopover();
    });

    window.addEventListener('resize', () => {
      if (activePopoverAnchor && popoverEl && popoverEl.style.display === 'block') {
        positionPopover(activePopoverAnchor);
      }
    });
  }

  // =========================================================================
  // 6. SYSTEM POWIADOMIEŃ TOAST
  // =========================================================================
  function ensureToastContainer() {
    if (toastContainer || typeof document === 'undefined' || !document.body) return toastContainer;
    toastContainer = document.getElementById('vaultToastStack');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'vaultToastStack';
      toastContainer.setAttribute('aria-live', 'polite');
      toastContainer.style.cssText = [
        'position:fixed',
        'left:50%',
        'bottom:calc(22px + env(safe-area-inset-bottom, 0px))',
        'transform:translateX(-50%)',
        'z-index:220',
        'display:flex',
        'flex-direction:column',
        'align-items:center',
        'gap:8px',
        'pointer-events:none',
        'width:min(92vw, 440px)'
      ].join(';');
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function showToast(message, type = 'info', durationMs = 2800) {
    const text = String(message || '').trim();
    if (!text) return;
    const container = ensureToastContainer();
    if (!container) return;

    // Limit max 3 równoczesnych toastów
    while (container.children.length >= 3) {
      container.firstElementChild.remove();
    }

    const borderColors = {
      ok: 'rgba(52, 211, 153, 0.5)',
      error: 'rgba(248, 113, 113, 0.55)',
      warn: 'rgba(251, 191, 36, 0.52)',
      info: 'var(--season-border, rgba(255, 255, 255, 0.22))'
    };

    const el = document.createElement('div');
    el.className = `v-toast v-toast-${type}`;
    el.textContent = text;
    el.style.cssText = [
      'pointer-events:auto',
      'padding:10px 16px',
      'border-radius:999px',
      'background:rgba(17, 20, 28, 0.95)',
      `border:1px solid ${borderColors[type] || borderColors.info}`,
      'color:#f3f4f6',
      'font-size:0.83rem',
      'font-weight:500',
      'text-align:center',
      'box-shadow:0 14px 36px -12px rgba(0,0,0,0.92)',
      'backdrop-filter:blur(12px)',
      '-webkit-backdrop-filter:blur(12px)',
      'opacity:0',
      'transform:translateY(14px)',
      'transition:opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)'
    ].join(';');

    container.appendChild(el);
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });

    const Audio = getAudio();
    if (Audio) {
      if (type === 'error') Audio.playError();
      else if (type === 'ok') Audio.playToast();
    }

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => { try { el.remove(); } catch (e) {} }, 240);
    }, Math.max(1200, Number(durationMs) || 2800));
  }

  // =========================================================================
  // 7. INICJALIZACJA MODUŁU
  // =========================================================================
  function init() {
    if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return;
    initialized = true;

    syncAnimAttribute();
    initTiltDelegation();
    initHoldDelegation();
    initHelpSystem();

    const State = getStateMod();
    if (State && typeof State.subscribe === 'function') {
      State.subscribe((_s, reason) => {
        if (reason === 'settings' || reason === 'init' || reason === 'import' || reason === 'reset') {
          syncAnimAttribute();
        }
      });
    }

    window.addEventListener('resize', resizeFxCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelActiveHold(false);
        cancelLongPress();
        resetActiveTilt();
      }
    });
  }

  window.VaultModules.Fx = {
    init,
    getAnimLevel,
    syncAnimAttribute,
    burst,
    fireworks,
    clearParticles,
    flash,
    shake,
    celebrateRarity,
    celebrateSeason,
    animateNumber,
    spawnFloatingDelta,
    resetCardTilt,
    attachHoldButton,
    cancelActiveHold,
    showHelpPopover,
    hideHelpPopover,
    showToast,
    vibrate
  };
})();
