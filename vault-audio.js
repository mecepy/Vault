/* ==========================================================================
   MECEPY VAULT — Moduł 8/10: Proceduralny silnik dźwięku (Web Audio API)
   Mikser UI/Games, kompresor anty-przesterowy, 6 fanfar rzadkości, pętle gier
   Eksport: window.VaultModules.Audio
   Zależności: opcjonalnie VaultModules.State (odczyt ustawień głośności)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const EPS = 0.0001; // Bezpieczne minimum dla exponentialRampToValueAtTime

  // Skala pentatoniczna (C4 – C7) do przyjemnych, niemęczących progresji (Mines, Plinko, Coins)
  const PENTA_HZ = [
    261.63, 293.66, 329.63, 392.00, 440.00,
    523.25, 587.33, 659.25, 783.99, 880.00,
    1046.50, 1174.66, 1318.51, 1567.98, 1760.00, 2093.00
  ];

  // --- STAN WEWNĘTRZNY AUDIO ---
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let uiBus = null;
  let gameBus = null;
  let noiseBuffer = null;

  let unlocked = false;
  let stateSubscribed = false;

  // Throttling częstych efektów (zdrapka, hover, szybkie piny)
  const lastPlayedAt = Object.create(null);

  // Aktywne ciągłe pętle dźwiękowe (Hold-to-Confirm, silnik Crash)
  let holdNodes = null;
  let crashNodes = null;

  // Fallback ustawień przed pełnym startem State
  let localFallbackSettings = {
    soundMaster: 0.7,
    soundUi: true,
    soundGames: true
  };

  function getStateMod() {
    return window.VaultModules && window.VaultModules.State;
  }

  function getSettings() {
    const State = getStateMod();
    if (State && typeof State.getState === 'function') {
      const s = State.getState();
      if (s && s.settings) {
        return {
          soundMaster: typeof s.settings.soundMaster === 'number' ? s.settings.soundMaster : 0.7,
          soundUi: s.settings.soundUi !== false,
          soundGames: s.settings.soundGames !== false
        };
      }
    }
    return localFallbackSettings;
  }

  function isSupported() {
    return Boolean(
      typeof window !== 'undefined' &&
      (window.AudioContext || window.webkitAudioContext)
    );
  }

  function isRetroTheme() {
    if (typeof document === 'undefined' || !document.documentElement) return false;
    const season = document.documentElement.getAttribute('data-season') || '';
    return season === 'styl-gameboy' || season === 'dzien-matrixa';
  }

  function canPlayChannel(channel) {
    const cfg = getSettings();
    if (!cfg || cfg.soundMaster <= 0.001) return false;
    if (channel === 'ui') return Boolean(cfg.soundUi);
    if (channel === 'game') return Boolean(cfg.soundGames);
    return true;
  }

  function throttled(tag, minIntervalMs) {
    const now = performance.now();
    const prev = lastPlayedAt[tag] || 0;
    if (now - prev < minIntervalMs) return true;
    lastPlayedAt[tag] = now;
    return false;
  }

  // --- INICJALIZACJA GRAFU AUDIO (MIKSER + LIMITER + BUFOR SZUMU) ---
  function ensureContext() {
    if (!isSupported()) return null;

    if (!ctx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioCtx();

        // Limiter/kompresor zabezpieczający przed przesterem przy nakładających się dźwiękach
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, ctx.currentTime);
        compressor.knee.setValueAtTime(18, ctx.currentTime);
        compressor.ratio.setValueAtTime(6, ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, ctx.currentTime);
        compressor.release.setValueAtTime(0.14, ctx.currentTime);

        masterGain = ctx.createGain();
        uiBus = ctx.createGain();
        gameBus = ctx.createGain();

        uiBus.connect(compressor);
        gameBus.connect(compressor);
        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);

        // Pre-generowany 2-sekundowy bufor szumu (wielokrotnego użytku, bez narzutu GC)
        const sampleRate = ctx.sampleRate || 44100;
        const length = Math.floor(sampleRate * 2);
        noiseBuffer = ctx.createBuffer(1, length, sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        syncSettings(true);
        bindStateSubscription();
      } catch (e) {
        ctx = null;
        return null;
      }
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    return ctx;
  }

  function syncSettings(instant = false) {
    if (!ctx || !masterGain || !uiBus || !gameBus) return;
    const cfg = getSettings();
    const now = ctx.currentTime;
    const vol = Math.min(1, Math.max(0, Number(cfg.soundMaster) || 0));
    // Krzywa percepcyjna głośności (suwak 0.5 brzmi naturalnie jak połowa głośności)
    const scaledMaster = vol * vol * 0.95;

    try {
      if (instant) {
        masterGain.gain.setValueAtTime(scaledMaster, now);
        uiBus.gain.setValueAtTime(cfg.soundUi ? 1 : 0, now);
        gameBus.gain.setValueAtTime(cfg.soundGames ? 1 : 0, now);
      } else {
        masterGain.gain.setTargetAtTime(scaledMaster, now, 0.02);
        uiBus.gain.setTargetAtTime(cfg.soundUi ? 1 : 0, now, 0.02);
        gameBus.gain.setTargetAtTime(cfg.soundGames ? 1 : 0, now, 0.02);
      }
    } catch (e) {}

    if (vol <= 0.001 || !cfg.soundGames) {
      stopCrashEngine(false);
    }
    if (vol <= 0.001 || !cfg.soundUi) {
      stopHold(false);
    }
  }

  function bindStateSubscription() {
    if (stateSubscribed) return;
    const State = getStateMod();
    if (State && typeof State.subscribe === 'function') {
      stateSubscribed = true;
      State.subscribe((_state, reason) => {
        if (reason === 'settings' || reason === 'init' || reason === 'import' || reason === 'reset') {
          syncSettings(false);
        }
      });
    }
  }

  function unlock() {
    if (unlocked && ctx && ctx.state === 'running') return true;
    const ac = ensureContext();
    if (!ac) return false;
    if (ac.state === 'suspended') {
      ac.resume().catch(() => {});
    }
    unlocked = true;
    return true;
  }

  function getBus(channel) {
    return channel === 'ui' ? uiBus : gameBus;
  }

  // --- PODSTAWOWE PRYMITYWY SYNTEZY ---
  function playTone(opts) {
    const channel = opts.channel || 'game';
    if (!canPlayChannel(channel)) return;
    const ac = ensureContext();
    if (!ac) return;

    const bus = getBus(channel);
    const now = ac.currentTime;
    const start = Math.max(now, now + (Number(opts.delay) || 0));
    const dur = Math.max(0.012, Number(opts.dur) || 0.12);
    const attack = Math.min(dur * 0.45, Math.max(0.002, Number(opts.attack) || 0.006));
    const vol = Math.min(0.85, Math.max(EPS, Number(opts.vol) || 0.12));

    const freqStart = Math.max(20, Number(opts.freq) || 440);
    const freqEnd = opts.freqEnd != null ? Math.max(20, Number(opts.freqEnd)) : freqStart;

    let wave = opts.wave || 'triangle';
    if (isRetroTheme() && !opts.keepWave) {
      wave = (wave === 'sine' || wave === 'triangle') ? 'square' : wave;
    }

    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        if (opts.linearPitch) {
          osc.frequency.linearRampToValueAtTime(freqEnd, start + dur);
        } else {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, start + dur);
        }
      }
      if (opts.detune) {
        osc.detune.setValueAtTime(Number(opts.detune) || 0, start);
      }

      gain.gain.setValueAtTime(EPS, start);
      gain.gain.linearRampToValueAtTime(vol, start + attack);
      gain.gain.exponentialRampToValueAtTime(EPS, start + dur);

      if (opts.filterFreq) {
        const filter = ac.createBiquadFilter();
        filter.type = opts.filterType || 'lowpass';
        filter.frequency.setValueAtTime(Math.max(40, Number(opts.filterFreq)), start);
        if (opts.filterQ) filter.Q.setValueAtTime(Number(opts.filterQ), start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(bus);
      osc.start(start);
      osc.stop(start + dur + 0.02);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch (e) {}
      };
    } catch (e) {}
  }

  function playNoise(opts) {
    const channel = opts.channel || 'game';
    if (!canPlayChannel(channel)) return;
    const ac = ensureContext();
    if (!ac || !noiseBuffer) return;

    const bus = getBus(channel);
    const now = ac.currentTime;
    const start = Math.max(now, now + (Number(opts.delay) || 0));
    const dur = Math.max(0.015, Number(opts.dur) || 0.1);
    const attack = Math.min(dur * 0.4, Math.max(0.002, Number(opts.attack) || 0.005));
    const vol = Math.min(0.8, Math.max(EPS, Number(opts.vol) || 0.12));

    try {
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const maxOffset = Math.max(0, noiseBuffer.duration - dur - 0.05);
      const offset = maxOffset > 0 ? Math.random() * maxOffset : 0;

      const filter = ac.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      const fStart = Math.max(40, Number(opts.freq) || 1400);
      const fEnd = opts.freqEnd != null ? Math.max(40, Number(opts.freqEnd)) : fStart;
      filter.frequency.setValueAtTime(fStart, start);
      if (fEnd !== fStart) {
        filter.frequency.exponentialRampToValueAtTime(fEnd, start + dur);
      }
      filter.Q.setValueAtTime(Math.max(0.1, Number(opts.q) || 1.2), start);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(EPS, start);
      gain.gain.linearRampToValueAtTime(vol, start + attack);
      gain.gain.exponentialRampToValueAtTime(EPS, start + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);

      src.start(start, offset, dur + 0.02);
      src.onended = () => {
        try { src.disconnect(); filter.disconnect(); gain.disconnect(); } catch (e) {}
      };
    } catch (e) {}
  }

  // Podwójny lekko rozstrojony głos (efekt szerokiego syntezatora dla rzadkich dropów)
  function playRichChord(freqs, opts = {}) {
    const delay = Number(opts.delay) || 0;
    const dur = Number(opts.dur) || 0.55;
    const vol = (Number(opts.vol) || 0.1) / Math.max(1, freqs.length * 0.65);
    const wave = opts.wave || 'triangle';
    const spread = Number(opts.spread) || 6;

    freqs.forEach((f, idx) => {
      const stagger = delay + idx * (Number(opts.stagger) || 0);
      playTone({
        channel: 'game',
        freq: f,
        wave,
        dur,
        delay: stagger,
        vol: vol * 0.65,
        detune: -spread,
        attack: opts.attack || 0.015,
        filterFreq: opts.filterFreq || 4200
      });
      playTone({
        channel: 'game',
        freq: f,
        wave: 'sine',
        dur: dur * 1.1,
        delay: stagger,
        vol: vol * 0.5,
        detune: spread,
        attack: opts.attack || 0.02
      });
    });
  }

  // =========================================================================
  // 1. DŹWIĘKI INTERFEJSU (UI)
  // =========================================================================
  function playClick() {
    if (throttled('ui.click', 28)) return;
    playTone({ channel: 'ui', freq: 620, freqEnd: 340, dur: 0.036, vol: 0.09, wave: 'triangle', attack: 0.002 });
  }

  function playHover() {
    if (throttled('ui.hover', 55)) return;
    playTone({ channel: 'ui', freq: 920, freqEnd: 1080, dur: 0.02, vol: 0.03, wave: 'sine', attack: 0.002 });
  }

  function playTab() {
    if (throttled('ui.tab', 45)) return;
    playTone({ channel: 'ui', freq: 440, freqEnd: 620, dur: 0.055, vol: 0.075, wave: 'sine' });
    playTone({ channel: 'ui', freq: 880, dur: 0.045, delay: 0.02, vol: 0.04, wave: 'triangle' });
  }

  function playToggle(enabled) {
    playTone({
      channel: 'ui',
      freq: enabled ? 460 : 620,
      freqEnd: enabled ? 740 : 410,
      dur: 0.065,
      vol: 0.085,
      wave: 'triangle'
    });
  }

  function playModal(opening) {
    if (opening) {
      playTone({ channel: 'ui', freq: 340, freqEnd: 540, dur: 0.09, vol: 0.07, wave: 'sine' });
      playTone({ channel: 'ui', freq: 680, dur: 0.08, delay: 0.03, vol: 0.05, wave: 'triangle' });
    } else {
      playTone({ channel: 'ui', freq: 520, freqEnd: 310, dur: 0.075, vol: 0.065, wave: 'sine' });
    }
  }

  function playLock(locked) {
    if (locked) {
      playTone({ channel: 'ui', freq: 520, freqEnd: 780, dur: 0.045, vol: 0.09, wave: 'square', filterFreq: 1800 });
      playTone({ channel: 'ui', freq: 1040, dur: 0.05, delay: 0.045, vol: 0.07, wave: 'triangle' });
    } else {
      playTone({ channel: 'ui', freq: 780, freqEnd: 460, dur: 0.055, vol: 0.08, wave: 'triangle' });
    }
  }

  function playPopover() {
    playTone({ channel: 'ui', freq: 580, freqEnd: 820, dur: 0.06, vol: 0.06, wave: 'sine' });
  }

  function playToast() {
    playTone({ channel: 'ui', freq: 740, dur: 0.07, vol: 0.06, wave: 'sine' });
    playTone({ channel: 'ui', freq: 988, dur: 0.09, delay: 0.05, vol: 0.05, wave: 'sine' });
  }

  function playError() {
    if (throttled('ui.error', 120)) return;
    playTone({ channel: 'ui', freq: 210, freqEnd: 155, dur: 0.11, vol: 0.13, wave: 'sawtooth', filterFreq: 900 });
    playTone({ channel: 'ui', freq: 175, freqEnd: 130, dur: 0.13, delay: 0.09, vol: 0.12, wave: 'sawtooth', filterFreq: 800 });
  }

  // --- HOLD-TO-CONFIRM (CIĄGŁY NARASTAJĄCY TON PODCZAS PRZYTRZYMYWANIA) ---
  function startHold() {
    stopHold(false);
    if (!canPlayChannel('ui')) return;
    const ac = ensureContext();
    if (!ac) return;

    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const filter = ac.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(700, now);

      gain.gain.setValueAtTime(EPS, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.08);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(uiBus);
      osc.start(now);

      holdNodes = { osc, gain, filter };
    } catch (e) {
      holdNodes = null;
    }
  }

  function updateHold(progress01) {
    if (!holdNodes || !ctx) return;
    const p = Math.min(1, Math.max(0, Number(progress01) || 0));
    const now = ctx.currentTime;
    try {
      holdNodes.osc.frequency.setTargetAtTime(220 + p * 540, now, 0.03);
      holdNodes.filter.frequency.setTargetAtTime(700 + p * 2100, now, 0.03);
      holdNodes.gain.setTargetAtTime(0.055 + p * 0.06, now, 0.03);
    } catch (e) {}
  }

  function stopHold(completed) {
    if (holdNodes && ctx) {
      const nodes = holdNodes;
      holdNodes = null;
      const now = ctx.currentTime;
      try {
        nodes.gain.gain.cancelScheduledValues(now);
        nodes.gain.gain.setValueAtTime(Math.max(EPS, nodes.gain.gain.value || 0.05), now);
        nodes.gain.gain.exponentialRampToValueAtTime(EPS, now + 0.06);
        nodes.osc.stop(now + 0.075);
        nodes.osc.onended = () => {
          try { nodes.osc.disconnect(); nodes.filter.disconnect(); nodes.gain.disconnect(); } catch (e) {}
        };
      } catch (e) {}
    }

    if (completed) {
      playTone({ channel: 'ui', freq: 659.25, dur: 0.09, vol: 0.11, wave: 'triangle' });
      playTone({ channel: 'ui', freq: 987.77, dur: 0.16, delay: 0.06, vol: 0.11, wave: 'triangle' });
    }
  }

  // =========================================================================
  // 2. EKONOMIA, MONETY, SPRZEDAŻ, BONUSY I POZIOMY
  // =========================================================================
  function playCoin() {
    if (throttled('eco.coin', 40)) return;
    playTone({ channel: 'game', freq: 1318.5, dur: 0.09, vol: 0.1, wave: 'sine', keepWave: true });
    playTone({ channel: 'game', freq: 1975.5, dur: 0.18, delay: 0.05, vol: 0.09, wave: 'sine', keepWave: true });
  }

  function playCoinTick(step = 0) {
    if (throttled('eco.cointick', 32)) return;
    const idx = Math.min(PENTA_HZ.length - 1, 5 + (Math.max(0, step) % 8));
    playTone({ channel: 'game', freq: PENTA_HZ[idx], dur: 0.04, vol: 0.05, wave: 'sine' });
  }

  function playSell() {
    playTone({ channel: 'game', freq: 880, dur: 0.07, vol: 0.1, wave: 'triangle' });
    playTone({ channel: 'game', freq: 1174.66, dur: 0.09, delay: 0.055, vol: 0.1, wave: 'triangle' });
    playTone({ channel: 'game', freq: 1760, dur: 0.2, delay: 0.11, vol: 0.09, wave: 'sine', keepWave: true });
  }

  function playSalvage() {
    playNoise({ channel: 'game', freq: 2800, freqEnd: 900, dur: 0.11, vol: 0.12, q: 1.8 });
    playTone({ channel: 'game', freq: 1480, freqEnd: 820, dur: 0.12, delay: 0.02, vol: 0.08, wave: 'triangle' });
    playTone({ channel: 'game', freq: 1980, dur: 0.14, delay: 0.08, vol: 0.07, wave: 'sine', keepWave: true });
  }

  function playBonus() {
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((f, i) => {
      playTone({ channel: 'game', freq: f, dur: 0.18 + i * 0.03, delay: i * 0.065, vol: 0.1, wave: 'triangle' });
    });
  }

  function playLevelUp() {
    playRichChord([261.63, 329.63, 392.00], { delay: 0, dur: 0.35, vol: 0.14 });
    playRichChord([392.00, 493.88, 587.33], { delay: 0.18, dur: 0.35, vol: 0.15 });
    playRichChord([523.25, 659.25, 783.99, 1046.50], { delay: 0.36, dur: 0.72, vol: 0.18, stagger: 0.035 });
  }

  // =========================================================================
  // 3. SKRZYNKI, PACZKI KART I 6 FANFAR RZADKOŚCI (+ WARIANTY FOIL/HOLO/GOLD)
  // =========================================================================
  function playTick(intensity = 0.5, style = 'case') {
    if (throttled('loot.tick', 20)) return;
    const clamped = Math.min(1, Math.max(0, Number(intensity) || 0.5));
    if (style === 'case') {
      const pitch = 680 + clamped * 280;
      playTone({ channel: 'game', freq: pitch, freqEnd: pitch * 0.52, dur: 0.024, vol: 0.075, wave: 'square', filterFreq: 2400 });
      playNoise({ channel: 'game', freq: 3200, dur: 0.015, vol: 0.035, q: 2.5 });
    } else {
      const pitch = 520 + clamped * 240;
      playTone({ channel: 'game', freq: pitch, freqEnd: pitch * 0.6, dur: 0.028, vol: 0.065, wave: 'triangle' });
    }
  }

  function playPackTear() {
    playNoise({ channel: 'game', freq: 1100, freqEnd: 4600, dur: 0.22, vol: 0.16, filterType: 'bandpass', q: 1.1 });
    playTone({ channel: 'game', freq: 240, freqEnd: 680, dur: 0.2, vol: 0.08, wave: 'sine' });
  }

  function playCardFlip(isRare = false) {
    playNoise({ channel: 'game', freq: 1800, freqEnd: 3600, dur: 0.085, vol: 0.1, filterType: 'bandpass', q: 1.5 });
    playTone({
      channel: 'game',
      freq: isRare ? 640 : 420,
      freqEnd: isRare ? 1280 : 620,
      dur: 0.09,
      vol: isRare ? 0.09 : 0.055,
      wave: 'triangle'
    });
  }

  function playFinishShimmer(finish, baseDelay = 0.12) {
    if (!finish || finish === 'standard') return;
    if (finish === 'foil') {
      playTone({ channel: 'game', freq: 1760, dur: 0.22, delay: baseDelay, vol: 0.055, wave: 'sine', keepWave: true });
      playTone({ channel: 'game', freq: 2349.3, dur: 0.26, delay: baseDelay + 0.06, vol: 0.05, wave: 'sine', keepWave: true });
    } else if (finish === 'holo') {
      [1567.98, 2093.0, 2637.02, 3135.96].forEach((f, i) => {
        playTone({ channel: 'game', freq: f, dur: 0.24, delay: baseDelay + i * 0.045, vol: 0.05, wave: 'sine', keepWave: true });
      });
    } else if (finish === 'gold') {
      [1318.51, 1661.22, 1975.53, 2637.02, 3322.44].forEach((f, i) => {
        playTone({ channel: 'game', freq: f, dur: 0.34, delay: baseDelay + i * 0.05, vol: 0.065, wave: 'sine', keepWave: true });
      });
    }
  }

  function playRarityDrop(rarity = 'common', finish = 'standard') {
    const r = String(rarity || 'common').toLowerCase();

    if (r === 'common') {
      playTone({ channel: 'game', freq: 392.00, dur: 0.12, vol: 0.09, wave: 'triangle' });
      playTone({ channel: 'game', freq: 523.25, dur: 0.14, delay: 0.05, vol: 0.08, wave: 'sine' });
      playFinishShimmer(finish, 0.1);
      return;
    }

    if (r === 'uncommon') {
      playTone({ channel: 'game', freq: 440.00, dur: 0.13, vol: 0.1, wave: 'triangle' });
      playTone({ channel: 'game', freq: 554.37, dur: 0.15, delay: 0.06, vol: 0.1, wave: 'triangle' });
      playTone({ channel: 'game', freq: 659.25, dur: 0.22, delay: 0.12, vol: 0.095, wave: 'sine' });
      playFinishShimmer(finish, 0.16);
      return;
    }

    if (r === 'rare') {
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
        playTone({ channel: 'game', freq: f, dur: 0.22, delay: i * 0.06, vol: 0.11, wave: 'triangle' });
      });
      playFinishShimmer(finish, 0.22);
      return;
    }

    if (r === 'epic') {
      playTone({ channel: 'game', freq: 146.83, freqEnd: 110, dur: 0.32, vol: 0.16, wave: 'sine', keepWave: true });
      [440.00, 554.37, 659.25, 880.00].forEach((f, i) => {
        playTone({ channel: 'game', freq: f, dur: 0.24, delay: i * 0.055, vol: 0.1, wave: 'triangle' });
      });
      playRichChord([554.37, 659.25, 880.00, 1108.73], { delay: 0.2, dur: 0.6, vol: 0.16 });
      playFinishShimmer(finish, 0.3);
      return;
    }

    if (r === 'legendary') {
      // Uderzenie sub-basowe + dramatyczny akord + jasna korona
      playTone({ channel: 'game', freq: 130.81, freqEnd: 65.41, dur: 0.45, vol: 0.22, wave: 'sine', keepWave: true });
      playNoise({ channel: 'game', freq: 1600, freqEnd: 5200, dur: 0.22, vol: 0.1, filterType: 'highpass' });
      [523.25, 659.25, 783.99, 987.77, 1046.50].forEach((f, i) => {
        playTone({ channel: 'game', freq: f, dur: 0.28, delay: i * 0.055, vol: 0.11, wave: 'sawtooth', filterFreq: 2600 });
      });
      playRichChord([523.25, 659.25, 783.99, 1046.50, 1318.51], { delay: 0.26, dur: 0.85, vol: 0.2, wave: 'sawtooth', filterFreq: 3200 });
      playFinishShimmer(finish, 0.4);
      return;
    }

    // MYTHIC — pełna kinowa fanfara wielogłosowa
    playTone({ channel: 'game', freq: 110.00, freqEnd: 55.00, dur: 0.65, vol: 0.26, wave: 'sine', keepWave: true });
    playNoise({ channel: 'game', freq: 900, freqEnd: 6400, dur: 0.35, vol: 0.13, filterType: 'bandpass', q: 0.9 });
    const arp = [392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    arp.forEach((f, i) => {
      playTone({ channel: 'game', freq: f, dur: 0.35, delay: i * 0.055, vol: 0.1, wave: 'triangle' });
    });
    playRichChord([261.63, 392.00, 523.25, 659.25, 783.99, 1046.50], {
      delay: 0.32,
      dur: 1.25,
      vol: 0.24,
      wave: 'sawtooth',
      filterFreq: 3600,
      stagger: 0.025,
      spread: 9
    });
    playFinishShimmer(finish === 'standard' ? 'gold' : finish, 0.48);
  }

  // =========================================================================
  // 4. ZDRAPKI (CANVAS SCRATCH)
  // =========================================================================
  function playScratch(speed = 0.6) {
    if (throttled('game.scratch', 48)) return;
    const spd = Math.min(1, Math.max(0.15, Number(speed) || 0.6));
    playNoise({
      channel: 'game',
      freq: 2200 + spd * 1800,
      freqEnd: 1500 + spd * 1000,
      dur: 0.055,
      vol: 0.05 + spd * 0.055,
      filterType: 'bandpass',
      q: 2.2
    });
  }

  function playScratchReveal(won, tier = 'common') {
    if (!won) {
      playTone({ channel: 'game', freq: 310, freqEnd: 195, dur: 0.24, vol: 0.1, wave: 'triangle' });
      playTone({ channel: 'game', freq: 230, freqEnd: 150, dur: 0.28, delay: 0.1, vol: 0.09, wave: 'sine' });
      return;
    }
    playRarityDrop(tier === 'miss' ? 'common' : tier, 'standard');
  }

  // =========================================================================
  // 5. KUŹNIA WALUT (FORGE)
  // =========================================================================
  function playForgeCharge() {
    playTone({ channel: 'game', freq: 160, freqEnd: 520, dur: 0.38, vol: 0.12, wave: 'sawtooth', filterFreq: 1400 });
    playNoise({ channel: 'game', freq: 600, freqEnd: 2400, dur: 0.36, vol: 0.08, q: 1.5 });
  }

  function playForgeResult(won) {
    if (won) {
      // Metaliczne uderzenie kowadła + kryształowy rozbłysk
      playTone({ channel: 'game', freq: 880, freqEnd: 1320, dur: 0.14, vol: 0.12, wave: 'triangle' });
      playRichChord([523.25, 659.25, 987.77, 1318.51], { delay: 0.08, dur: 0.58, vol: 0.17 });
    } else {
      // Pęknięcie i wygaszenie
      playNoise({ channel: 'game', freq: 1800, freqEnd: 320, dur: 0.26, vol: 0.16, filterType: 'lowpass', q: 1.4 });
      playTone({ channel: 'game', freq: 260, freqEnd: 95, dur: 0.34, vol: 0.15, wave: 'sawtooth', filterFreq: 750 });
    }
  }

  // =========================================================================
  // 6. MINIGRY: MINES, CRASH, PLINKO, SEJF, UPGRADER
  // =========================================================================
  function playMineSafe(streak = 1) {
    const idx = Math.min(PENTA_HZ.length - 1, 3 + Math.max(0, Math.floor(streak) - 1));
    const freq = PENTA_HZ[idx];
    playTone({ channel: 'game', freq, dur: 0.14, vol: 0.11, wave: 'triangle' });
    playTone({ channel: 'game', freq: freq * 1.5, dur: 0.16, delay: 0.04, vol: 0.065, wave: 'sine', keepWave: true });
  }

  function playMineBoom() {
    playTone({ channel: 'game', freq: 140, freqEnd: 34, dur: 0.48, vol: 0.28, wave: 'sine', keepWave: true });
    playTone({ channel: 'game', freq: 95, freqEnd: 30, dur: 0.42, vol: 0.18, wave: 'sawtooth', filterFreq: 340 });
    playNoise({ channel: 'game', freq: 950, freqEnd: 110, dur: 0.5, vol: 0.26, filterType: 'lowpass', q: 0.8 });
  }

  // Ciągły silnik rakiety dla Crash
  function startCrashEngine() {
    stopCrashEngine(false);
    if (!canPlayChannel('game')) return;
    const ac = ensureContext();
    if (!ac) return;

    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const sub = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(55, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);

      gain.gain.setValueAtTime(EPS, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.15);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(gameBus);

      osc.start(now);
      sub.start(now);

      crashNodes = { osc, sub, filter, gain };
    } catch (e) {
      crashNodes = null;
    }
  }

  function updateCrashEngine(multiplier) {
    if (!crashNodes || !ctx) return;
    const m = Math.max(1, Number(multiplier) || 1);
    const factor = Math.min(1, Math.log2(m) / 5); // 1x -> 0, 32x -> 1
    const now = ctx.currentTime;
    try {
      crashNodes.osc.frequency.setTargetAtTime(110 + factor * 420, now, 0.05);
      crashNodes.sub.frequency.setTargetAtTime(55 + factor * 110, now, 0.05);
      crashNodes.filter.frequency.setTargetAtTime(420 + factor * 2400, now, 0.05);
      crashNodes.gain.gain.setTargetAtTime(0.065 + factor * 0.05, now, 0.05);
    } catch (e) {}
  }

  function stopCrashEngine(crashed) {
    if (crashNodes && ctx) {
      const nodes = crashNodes;
      crashNodes = null;
      const now = ctx.currentTime;
      try {
        nodes.gain.gain.cancelScheduledValues(now);
        nodes.gain.gain.setValueAtTime(Math.max(EPS, nodes.gain.gain.value || 0.05), now);
        nodes.gain.gain.exponentialRampToValueAtTime(EPS, now + 0.08);
        nodes.osc.stop(now + 0.1);
        nodes.sub.stop(now + 0.1);
        nodes.osc.onended = () => {
          try {
            nodes.osc.disconnect();
            nodes.sub.disconnect();
            nodes.filter.disconnect();
            nodes.gain.disconnect();
          } catch (e) {}
        };
      } catch (e) {}
    }

    if (crashed === true) {
      playMineBoom();
    } else if (crashed === 'cashout') {
      playSell();
    }
  }

  function playPlinkoPeg(row = 0, totalRows = 12) {
    if (throttled('game.plinko.peg', 18)) return;
    const ratio = Math.min(1, Math.max(0, Number(row) / Math.max(1, Number(totalRows) || 12)));
    const freq = 620 + ratio * 520 + (Math.random() - 0.5) * 45;
    playTone({ channel: 'game', freq, freqEnd: freq * 0.78, dur: 0.032, vol: 0.045, wave: 'sine', keepWave: true });
  }

  function playPlinkoBucket(multiplier = 1) {
    const m = Number(multiplier) || 0;
    if (m >= 10) {
      playRarityDrop('legendary', 'gold');
    } else if (m >= 3) {
      playRarityDrop('rare', 'standard');
    } else if (m >= 1) {
      playCoin();
    } else {
      playTone({ channel: 'game', freq: 240, freqEnd: 170, dur: 0.11, vol: 0.075, wave: 'triangle' });
    }
  }

  function playSafeDial() {
    if (throttled('game.safe.dial', 28)) return;
    playTone({ channel: 'game', freq: 920, freqEnd: 540, dur: 0.025, vol: 0.075, wave: 'square', filterFreq: 1900 });
  }

  function playSafeOpen() {
    playTone({ channel: 'game', freq: 280, freqEnd: 190, dur: 0.09, vol: 0.11, wave: 'triangle' });
    playRichChord([523.25, 659.25, 783.99], { delay: 0.07, dur: 0.38, vol: 0.13 });
  }

  function playSafeAlarm() {
    for (let i = 0; i < 3; i++) {
      playTone({
        channel: 'game',
        freq: 820,
        freqEnd: 540,
        dur: 0.14,
        delay: i * 0.17,
        vol: 0.13,
        wave: 'sawtooth',
        filterFreq: 1600
      });
    }
  }

  function playUpgraderTick(progress01 = 0) {
    if (throttled('game.upgrader.tick', 22)) return;
    const p = Math.min(1, Math.max(0, Number(progress01) || 0));
    const freq = 520 + (1 - p) * 340;
    playTone({ channel: 'game', freq, freqEnd: freq * 0.65, dur: 0.026, vol: 0.065, wave: 'triangle' });
  }

  function playUpgraderResult(won) {
    if (won) {
      playRarityDrop('epic', 'foil');
    } else {
      playForgeResult(false);
    }
  }

  // --- ZATRZYMANIE WSZYSTKICH PĘTLI I UNIWERSALNY DISPATCHER ---
  function stopAllLoops() {
    stopHold(false);
    stopCrashEngine(false);
  }

  function play(soundId, arg1, arg2) {
    switch (soundId) {
      case 'ui.click': return playClick();
      case 'ui.hover': return playHover();
      case 'ui.tab': return playTab();
      case 'ui.toggle': return playToggle(Boolean(arg1));
      case 'ui.modal': return playModal(Boolean(arg1));
      case 'ui.lock': return playLock(Boolean(arg1));
      case 'ui.popover': return playPopover();
      case 'ui.toast': return playToast();
      case 'ui.error': return playError();
      case 'eco.coin': return playCoin();
      case 'eco.cointick': return playCoinTick(arg1);
      case 'eco.sell': return playSell();
      case 'eco.salvage': return playSalvage();
      case 'eco.bonus': return playBonus();
      case 'eco.levelUp': return playLevelUp();
      case 'loot.tick': return playTick(arg1, arg2);
      case 'loot.packTear': return playPackTear();
      case 'loot.cardFlip': return playCardFlip(arg1);
      case 'loot.rarity': return playRarityDrop(arg1, arg2);
      case 'scratch.rub': return playScratch(arg1);
      case 'scratch.reveal': return playScratchReveal(arg1, arg2);
      case 'forge.charge': return playForgeCharge();
      case 'forge.result': return playForgeResult(Boolean(arg1));
      case 'mines.safe': return playMineSafe(arg1);
      case 'mines.boom': return playMineBoom();
      case 'plinko.peg': return playPlinkoPeg(arg1, arg2);
      case 'plinko.bucket': return playPlinkoBucket(arg1);
      case 'safe.dial': return playSafeDial();
      case 'safe.open': return playSafeOpen();
      case 'safe.alarm': return playSafeAlarm();
      case 'upgrader.tick': return playUpgraderTick(arg1);
      case 'upgrader.result': return playUpgraderResult(Boolean(arg1));
      default: return;
    }
  }

  function setLocalFallbackSettings(partial) {
    if (!partial || typeof partial !== 'object') return;
    localFallbackSettings = Object.assign({}, localFallbackSettings, partial);
    syncSettings(false);
  }

  // Automatyczne odblokowanie Web Audio przy pierwszej interakcji + czyszczenie w tle
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const onFirstGesture = () => {
      unlock();
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    };
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAllLoops();
    });
  }

  window.VaultModules.Audio = {
    isSupported,
    unlock,
    syncSettings,
    getSettings,
    setLocalFallbackSettings,
    stopAllLoops,
    play,
    playTone,
    playNoise,
    // UI
    playClick,
    playHover,
    playTab,
    playToggle,
    playModal,
    playLock,
    playPopover,
    playToast,
    playError,
    startHold,
    updateHold,
    stopHold,
    // Ekonomia
    playCoin,
    playCoinTick,
    playSell,
    playSalvage,
    playBonus,
    playLevelUp,
    // Loot & Rzadkości
    playTick,
    playPackTear,
    playCardFlip,
    playRarityDrop,
    // Zdrapki
    playScratch,
    playScratchReveal,
    // Kuźnia
    playForgeCharge,
    playForgeResult,
    // Minigry
    playMineSafe,
    playMineBoom,
    startCrashEngine,
    updateCrashEngine,
    stopCrashEngine,
    playPlinkoPeg,
    playPlinkoBucket,
    playSafeDial,
    playSafeOpen,
    playSafeAlarm,
    playUpgraderTick,
    playUpgraderResult
  };
})();
