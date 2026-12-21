/* ==========================================================================
   MECEPY VAULT v2 — Moduł Kryptografii, Integralności i Eksportu (.txt)
   Eksport globalny: window.VaultCrypto
   ========================================================================== */
(function () {
  'use strict';

  const TXT_HEADER_V2 = 'MECEPY-VAULT-SAVE-V2';
  const TXT_HEADER_V1 = 'MECEPY-VAULT-SAVE-V1';
  const LOCAL_PREFIX_GCM = 'MV2G:';
  const LOCAL_PREFIX_SYNC = 'MV2S:';
  const GUARD_PREFIX = 'MV2T:';

  // Wewnętrzne parametry derywacji klucza (rozbite, bez jawnego tekstu w jednym ciągu)
  const PEPPER_PARTS = ['M3c3py', 'V@ult', '2026', 'K3y#9f', 'AntiDup'];
  const PBKDF2_ITER_EXPORT = 120000;
  const PBKDF2_ITER_LOCAL = 24000;

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function getPepper() {
    return PEPPER_PARTS.join('::');
  }

  function isWebCryptoAvailable() {
    return Boolean(
      typeof window !== 'undefined' &&
      window.crypto &&
      window.crypto.subtle &&
      typeof window.crypto.getRandomValues === 'function'
    );
  }

  function randomBytes(len) {
    const out = new Uint8Array(len);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(out);
    } else {
      for (let i = 0; i < len; i++) {
        out[i] = Math.floor(Math.random() * 256);
      }
    }
    return out;
  }

  function generateUuid() {
    const b = randomBytes(16);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  // Bezpieczna konwersja Base64 dla dużych tablic (bez limitu stosu argumentów)
  function bytesToBase64(bytes) {
    const chunk = 8192;
    let bin = '';
    for (let i = 0; i < bytes.length; i += chunk) {
      const slice = bytes.subarray(i, Math.min(i + chunk, bytes.length));
      bin += String.fromCharCode.apply(null, slice);
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function bytesToHex(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) {
      out += bytes[i].toString(16).padStart(2, '0');
    }
    return out;
  }

  // Deterministyczna serializacja JSON (posortowane klucze obiektów)
  function canonicalStringify(value) {
    if (value === null || value === undefined) return 'null';
    if (typeof value === 'number') {
      return Number.isFinite(value) ? String(value) : 'null';
    }
    if (typeof value === 'boolean' || typeof value === 'string') {
      return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
      return '[' + value.map((item) => canonicalStringify(item)).join(',') + ']';
    }
    if (typeof value === 'object') {
      const keys = Object.keys(value).sort();
      const parts = [];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (value[k] === undefined || typeof value[k] === 'function') continue;
        parts.push(JSON.stringify(k) + ':' + canonicalStringify(value[k]));
      }
      return '{' + parts.join(',') + '}';
    }
    return 'null';
  }

  // Szybki synchroniczny skrót 128-bit (do natychmiastowego zapisu pagehide i timersGuard)
  function syncHash128(input) {
    const str = String(input || '');
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    let h3 = 0x9e3779b9 ^ str.length;
    let h4 = 0x85ebca6b ^ str.length;

    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
      h3 = Math.imul(h3 ^ (ch + i), 2246822519);
      h4 = Math.imul(h4 ^ (ch * 31 + i), 3266489917);
    }

    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    h3 = Math.imul(h3 ^ (h3 >>> 15), 2654435761) ^ Math.imul(h4 ^ (h4 >>> 14), 1597334677);
    h4 = Math.imul(h4 ^ (h4 >>> 15), 2246822507) ^ Math.imul(h3 ^ (h3 >>> 13), 3266489909);

    return [h1, h2, h3, h4].map((n) => (n >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function syncMac(dataStr, context = 'guard') {
    const secret = `${getPepper()}|${context}|${dataStr.length}`;
    return syncHash128(`${secret}|${dataStr}|${syncHash128(dataStr + secret)}`);
  }

  async function sha256Hex(text) {
    const str = String(text || '');
    if (!isWebCryptoAvailable()) {
      return syncHash128(str) + syncHash128(str.split('').reverse().join(''));
    }
    const digest = await window.crypto.subtle.digest('SHA-256', encoder.encode(str));
    return bytesToHex(new Uint8Array(digest));
  }

  // Wyciąg krytycznych pól ekonomicznych do podpisu stanu (odporny na manipulację)
  function extractCanonicalStateDigestInput(state) {
    if (!state || typeof state !== 'object') return '{}';
    const inv = Array.isArray(state.inventory)
      ? state.inventory.map((it) => ({
          u: it.uid,
          i: it.itemId,
          f: it.finish || 'standard',
          fl: Number(it.float) || 0,
          l: Boolean(it.locked),
          k: it.kind || 'item',
          m: Boolean(it.isMega)
        }))
      : [];

    const core = {
      v: Number(state.schemaVersion) || 2,
      pid: String(state.profileId || ''),
      rev: Number(state.rev) || 0,
      lvl: Number(state.level) || 1,
      xp: Number(state.xp) || 0,
      maxTs: Number(state.maxSeenTs) || 0,
      w: state.wallets || {},
      t: state.timers || {},
      inv,
      col: Array.isArray(state.collection) ? state.collection.slice().sort() : [],
      mega: Array.isArray(state.craftedMegas) ? state.craftedMegas.slice().sort() : [],
      st: state.stats || {},
      sess: state.activeSession || null
    };
    return canonicalStringify(core);
  }

  function computeStateChecksumSync(state) {
    return syncMac(extractCanonicalStateDigestInput(state), 'state-sync');
  }

  async function computeStateChecksum(state) {
    const canonical = extractCanonicalStateDigestInput(state);
    return sha256Hex(`${getPepper()}|state-v2|${canonical}`);
  }

  // --- DERYWACJA KLUCZA AES-256-GCM (PBKDF2) ---
  async function deriveAesKey(secretString, saltBytes, iterations) {
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(secretString),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function aesEncryptJson(obj, password, iterations) {
    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const secret = password ? `${getPepper()}::PWD::${password}` : `${getPepper()}::DEFAULT`;
    const key = await deriveAesKey(secret, salt, iterations);
    const plainBytes = encoder.encode(JSON.stringify(obj));
    const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
    return {
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      iter: iterations,
      ct: bytesToBase64(new Uint8Array(cipherBuf))
    };
  }

  async function aesDecryptJson(bundle, password) {
    const salt = base64ToBytes(bundle.salt);
    const iv = base64ToBytes(bundle.iv);
    const ct = base64ToBytes(bundle.ct);
    const iter = Math.max(10000, Math.min(300000, Number(bundle.iter) || PBKDF2_ITER_EXPORT));
    const secret = password ? `${getPepper()}::PWD::${password}` : `${getPepper()}::DEFAULT`;
    const key = await deriveAesKey(secret, salt, iter);
    const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return JSON.parse(decoder.decode(plainBuf));
  }

  // --- SYNCHRONICZNE PAKOWANIE (DLA PAGEHIDE I NIEZALEŻNEGO TIMERSGUARD) ---
  function xorStream(bytes, seedStr) {
    const out = new Uint8Array(bytes.length);
    let blockHash = syncHash128(seedStr);
    let bi = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (bi >= blockHash.length) {
        blockHash = syncHash128(`${blockHash}|${i}|${seedStr}`);
        bi = 0;
      }
      const keyByte = parseInt(blockHash.slice(bi, bi + 2), 16) & 0xff;
      out[i] = bytes[i] ^ keyByte;
      bi += 2;
    }
    return out;
  }

  function packSyncPayload(prefix, obj, context) {
    const json = canonicalStringify(obj);
    const nonce = bytesToHex(randomBytes(8));
    const mac = syncMac(`${nonce}|${json}`, context);
    const masked = xorStream(encoder.encode(json), `${getPepper()}|${context}|${nonce}`);
    return `${prefix}${nonce}.${mac}.${bytesToBase64(masked)}`;
  }

  function unpackSyncPayload(raw, prefix, context) {
    if (typeof raw !== 'string' || !raw.startsWith(prefix)) {
      return { ok: false, errorCode: 'INVALID_FORMAT' };
    }
    try {
      const body = raw.slice(prefix.length);
      const parts = body.split('.');
      if (parts.length !== 3) return { ok: false, errorCode: 'INVALID_FORMAT' };
      const [nonce, mac, b64] = parts;
      const plainBytes = xorStream(base64ToBytes(b64), `${getPepper()}|${context}|${nonce}`);
      const json = decoder.decode(plainBytes);
      const expectedMac = syncMac(`${nonce}|${json}`, context);
      if (expectedMac !== mac) {
        return { ok: false, errorCode: 'CHECKSUM_MISMATCH' };
      }
      return { ok: true, data: JSON.parse(json) };
    } catch (e) {
      return { ok: false, errorCode: 'CORRUPTED_DATA' };
    }
  }

  // Publiczne funkcje dla timersGuard i awaryjnego snapshotu (100% synchroniczne)
  function packSyncGuard(guardObj) {
    return packSyncPayload(GUARD_PREFIX, guardObj, 'timers-guard-v2');
  }

  function unpackSyncGuard(raw) {
    return unpackSyncPayload(raw, GUARD_PREFIX, 'timers-guard-v2');
  }

  function packSyncSnapshot(stateObj) {
    const wrapped = {
      s: stateObj,
      chk: computeStateChecksumSync(stateObj),
      ts: Date.now()
    };
    return packSyncPayload(LOCAL_PREFIX_SYNC, wrapped, 'local-sync-v2');
  }

  function unpackSyncSnapshot(raw) {
    const res = unpackSyncPayload(raw, LOCAL_PREFIX_SYNC, 'local-sync-v2');
    if (!res.ok) return res;
    if (!res.data || !res.data.s) return { ok: false, errorCode: 'CORRUPTED_DATA' };
    const expected = computeStateChecksumSync(res.data.s);
    if (res.data.chk !== expected) {
      return { ok: false, errorCode: 'CHECKSUM_MISMATCH' };
    }
    return { ok: true, state: res.data.s, ts: res.data.ts || 0 };
  }

  // --- LOKALNY ZAPIS ASYNCHRONICZNY (AES-256-GCM) ---
  async function encryptLocalState(stateObj) {
    const checksum = await computeStateChecksum(stateObj);
    const wrapped = { v: 2, checksum, state: stateObj };
    if (!isWebCryptoAvailable()) {
      return packSyncSnapshot(stateObj);
    }
    const enc = await aesEncryptJson(wrapped, '', PBKDF2_ITER_LOCAL);
    return LOCAL_PREFIX_GCM + JSON.stringify(enc);
  }

  async function decryptLocalState(raw) {
    if (typeof raw !== 'string' || !raw.trim()) {
      return { ok: false, errorCode: 'INVALID_FORMAT' };
    }
    if (raw.startsWith(LOCAL_PREFIX_SYNC)) {
      return unpackSyncSnapshot(raw);
    }
    if (raw.startsWith(LOCAL_PREFIX_GCM)) {
      if (!isWebCryptoAvailable()) {
        return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
      }
      try {
        const bundle = JSON.parse(raw.slice(LOCAL_PREFIX_GCM.length));
        const wrapped = await aesDecryptJson(bundle, '');
        if (!wrapped || !wrapped.state) return { ok: false, errorCode: 'CORRUPTED_DATA' };
        const expected = await computeStateChecksum(wrapped.state);
        if (wrapped.checksum !== expected) {
          return { ok: false, errorCode: 'CHECKSUM_MISMATCH' };
        }
        return { ok: true, state: wrapped.state };
      } catch (e) {
        return { ok: false, errorCode: 'CORRUPTED_DATA' };
      }
    }
    // Zgodność wsteczna z ewentualnym starym czystym JSON-em (bez wyzerowania konta gracza)
    if (raw.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.wallets) return { ok: true, state: parsed, legacy: true };
      } catch (e) {}
    }
    return { ok: false, errorCode: 'INVALID_FORMAT' };
  }

  // --- EKSPORT I IMPORT PLIKU .TXT (Z METADANYMI ANTY-DUPLIKACYJNYMI) ---
  async function exportSaveTxt(stateObj, password = '') {
    if (!isWebCryptoAvailable()) {
      return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
    }
    const cleanPwd = String(password || '').trim();
    const exportId = generateUuid();
    const exportedAt = Date.now();
    const checksum = await computeStateChecksum(stateObj);

    const meta = {
      exportId,
      profileId: String(stateObj.profileId || ''),
      rev: Number(stateObj.rev) || 0,
      exportedAt,
      hasPassword: Boolean(cleanPwd),
      schemaVersion: Number(stateObj.schemaVersion) || 2
    };

    const innerPayload = {
      meta,
      checksum,
      state: stateObj
    };

    const enc = await aesEncryptJson(innerPayload, cleanPwd, PBKDF2_ITER_EXPORT);
    const envelope = {
      h: TXT_HEADER_V2,
      eid: exportId,
      pid: meta.profileId,
      rev: meta.rev,
      ts: exportedAt,
      pwd: meta.hasPassword ? 1 : 0,
      enc
    };
    const bodyB64 = bytesToBase64(encoder.encode(JSON.stringify(envelope)));
    const sig = await sha256Hex(`${getPepper()}|txt-sig|${bodyB64}`);

    const lines = [
      `# ${TXT_HEADER_V2}`,
      `# Nie edytuj ręcznie zawartości tego pliku — każda zmiana unieważni podpis kryptograficzny.`,
      `# ExportID: ${exportId} | Rev: ${meta.rev} | Date: ${new Date(exportedAt).toISOString()}`,
      `PAYLOAD:${bodyB64}`,
      `SIG:${sig}`
    ];

    return {
      ok: true,
      text: lines.join('\n'),
      meta
    };
  }

  async function importSaveTxt(rawText, password = '') {
    if (!isWebCryptoAvailable()) {
      return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
    }
    const text = String(rawText || '').trim();
    if (!text) return { ok: false, errorCode: 'INVALID_FORMAT' };

    // Format V2
    const payloadMatch = text.match(/PAYLOAD:([A-Za-z0-9+/=\s]+)/);
    const sigMatch = text.match(/SIG:([a-f0-9]{64})/i);

    if (payloadMatch && sigMatch) {
      const bodyB64 = payloadMatch[1].replace(/\s+/g, '');
      const sig = sigMatch[1].toLowerCase();
      const expectedSig = await sha256Hex(`${getPepper()}|txt-sig|${bodyB64}`);
      if (sig !== expectedSig) {
        return { ok: false, errorCode: 'CHECKSUM_MISMATCH' };
      }

      let envelope;
      try {
        envelope = JSON.parse(decoder.decode(base64ToBytes(bodyB64)));
      } catch (e) {
        return { ok: false, errorCode: 'CORRUPTED_DATA' };
      }

      if (!envelope || envelope.h !== TXT_HEADER_V2 || !envelope.enc) {
        return { ok: false, errorCode: 'INVALID_FORMAT' };
      }

      const cleanPwd = String(password || '').trim();
      if (envelope.pwd === 1 && !cleanPwd) {
        return { ok: false, errorCode: 'PASSWORD_REQUIRED' };
      }

      let inner;
      try {
        inner = await aesDecryptJson(envelope.enc, cleanPwd);
      } catch (e) {
        return { ok: false, errorCode: envelope.pwd === 1 ? 'WRONG_PASSWORD' : 'CORRUPTED_DATA' };
      }

      if (!inner || !inner.state || !inner.meta) {
        return { ok: false, errorCode: 'CORRUPTED_DATA' };
      }

      // Weryfikacja zgodności koperty z odszyfrowanym wnętrzem (ochrona przed podmianą nagłówka)
      if (
        inner.meta.exportId !== envelope.eid ||
        inner.meta.profileId !== envelope.pid ||
        Number(inner.meta.rev) !== Number(envelope.rev)
      ) {
        return { ok: false, errorCode: 'CHECKSUM_MISMATCH' };
      }

      const expectedChecksum = await computeStateChecksum(inner.state);
      if (inner.checksum !== expectedChecksum) {
        return { ok: false, errorCode: 'CHECKSUM_MISMATCH' };
      }

      return {
        ok: true,
        state: inner.state,
        meta: inner.meta
      };
    }

    // Zgodność ze starszymi plikami V1 (jeśli użytkownik posiada stary eksport)
    if (text.includes(TXT_HEADER_V1)) {
      return { ok: false, errorCode: 'LEGACY_SAVE_UNSUPPORTED' };
    }

    return { ok: false, errorCode: 'INVALID_FORMAT' };
  }

  window.VaultCrypto = Object.freeze({
    TXT_HEADER_V2,
    isWebCryptoAvailable,
    generateUuid,
    canonicalStringify,
    syncHash128,
    syncMac,
    sha256Hex,
    computeStateChecksum,
    computeStateChecksumSync,
    packSyncGuard,
    unpackSyncGuard,
    packSyncSnapshot,
    unpackSyncSnapshot,
    encryptLocalState,
    decryptLocalState,
    exportSaveTxt,
    importSaveTxt
  });
})();
