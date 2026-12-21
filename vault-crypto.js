/* ==========================================================================
   MECEPY VAULT — Moduł 2/10: Szyfrowanie AES-256-GCM, integralność i plik .txt
   Eksport: window.VaultModules.Crypto
   Zależności: brak (opcjonalnie korzysta z Web Crypto API i CompressionStream)
   ========================================================================== */
(function () {
  'use strict';

  window.VaultModules = window.VaultModules || {};

  const FILE_MAGIC = 'MECEPY-VAULT-SAVE-V1';
  const FILE_END = 'END-MECEPY-VAULT-SAVE';
  const LOCAL_PREFIX_GCM = 'MVL1:';
  const LOCAL_PREFIX_FALLBACK = 'MVL0:';

  const PBKDF2_EXPORT_ITER = 120000;
  const PBKDF2_LOCAL_ITER = 25000;
  const SALT_LEN = 16;
  const IV_LEN = 12;

  // Wewnętrzny klucz aplikacji złożony z segmentów (przenośny między PC i telefonem)
  const APP_PEPPER_PARTS = [
    'M3c3py', 'V4u1t', '2026', 'A3S-GCM', '9f7c2b1e', 'k8xQ#4mZ'
  ];
  const LOCAL_SALT_STR = 'mecepy.vault.local.storage.v1.salt';

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  let cachedLocalKeyPromise = null;

  function hasWebCrypto() {
    return Boolean(
      typeof window !== 'undefined' &&
      window.crypto &&
      window.crypto.subtle &&
      typeof window.crypto.getRandomValues === 'function'
    );
  }

  function hasGzipStreams() {
    return (
      typeof CompressionStream === 'function' &&
      typeof DecompressionStream === 'function'
    );
  }

  function getAppPepper() {
    return APP_PEPPER_PARTS.join('::');
  }

  function getRandomBytes(len) {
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

  // Bezpieczna konwersja Base64 dla dużych buforów (brak limitu stosu wywołań)
  function bytesToBase64(bytes) {
    const chunkSize = 0x8000;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, slice);
    }
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    if (!clean || clean.length % 4 === 1) {
      throw new Error('INVALID_BASE64');
    }
    const binary = atob(clean);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }

  function wrapLines(str, width = 76) {
    const lines = [];
    for (let i = 0; i < str.length; i += width) {
      lines.push(str.slice(i, i + width));
    }
    return lines.join('\n');
  }

  function concatBytes(...arrays) {
    const total = arrays.reduce((sum, a) => sum + a.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const a of arrays) {
      out.set(a, offset);
      offset += a.length;
    }
    return out;
  }

  // --- KOMPRESJA GZIP (opcjonalna, bez zewnętrznych bibliotek) ---
  async function compressBytes(rawBytes) {
    if (!hasGzipStreams() || rawBytes.length < 256) {
      return { bytes: rawBytes, comp: 'none' };
    }
    try {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(rawBytes);
      writer.close();
      const ab = await new Response(cs.readable).arrayBuffer();
      const compressed = new Uint8Array(ab);
      if (compressed.length < rawBytes.length) {
        return { bytes: compressed, comp: 'gzip' };
      }
      return { bytes: rawBytes, comp: 'none' };
    } catch (e) {
      return { bytes: rawBytes, comp: 'none' };
    }
  }

  async function decompressBytes(bytes, comp) {
    if (comp !== 'gzip') return bytes;
    if (!hasGzipStreams()) {
      throw new Error('GZIP_UNSUPPORTED');
    }
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const ab = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(ab);
  }

  // --- WYPROWADZANIE KLUCZA AES-256-GCM (PBKDF2-SHA256) ---
  async function deriveAesKey(passphrase, saltBytes, iterations) {
    const materialStr = passphrase
      ? `${getAppPepper()}||USER::${passphrase}`
      : `${getAppPepper()}||AUTO`;
    const baseKey = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(materialStr),
      'PBKDF2',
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
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  function getLocalAesKey() {
    if (!cachedLocalKeyPromise) {
      const salt = encoder.encode(LOCAL_SALT_STR);
      cachedLocalKeyPromise = deriveAesKey('', salt, PBKDF2_LOCAL_ITER).catch((err) => {
        cachedLocalKeyPromise = null;
        throw err;
      });
    }
    return cachedLocalKeyPromise;
  }

  // --- SKRÓT SHA-256 (pomocniczy) ---
  async function sha256Hex(str) {
    const bytes = encoder.encode(String(str || ''));
    if (hasWebCrypto()) {
      const hashBuf = await window.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Awaryjny FNV-1a 64-bit hex gdyby brakowało Web Crypto
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < bytes.length; i++) {
      h1 ^= bytes[i];
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= bytes[i] + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  // --- AWARYJNY FALLBACK DLA LOCALSTORAGE (wyłącznie poza Secure Context, np. LAN HTTP) ---
  function fnv32(bytes) {
    let h = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0);
  }

  function fallbackMask(bytes, seedBytes) {
    const pepper = encoder.encode(getAppPepper());
    const out = new Uint8Array(bytes.length);
    let state = fnv32(concatBytes(seedBytes, pepper));
    for (let i = 0; i < bytes.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const k = ((state >>> 16) ^ pepper[i % pepper.length]) & 0xff;
      out[i] = bytes[i] ^ k;
    }
    return out;
  }

  // --- SZYBKI ZAPIS WEWNĘTRZNY (localStorage / IndexedDB) ---
  async function encryptLocal(dataObj) {
    const jsonBytes = encoder.encode(JSON.stringify(dataObj));

    if (hasWebCrypto()) {
      const key = await getLocalAesKey();
      const iv = getRandomBytes(IV_LEN);
      const aad = encoder.encode('MVL1|LOCAL');
      const cipherBuf = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: aad },
        key,
        jsonBytes
      );
      const packed = concatBytes(iv, new Uint8Array(cipherBuf));
      return LOCAL_PREFIX_GCM + bytesToBase64(packed);
    }

    // Fallback wyłącznie w nieszyfrowanym środowisku testowym
    const seed = getRandomBytes(8);
    const mac = fnv32(concatBytes(seed, jsonBytes, encoder.encode(getAppPepper())));
    const macBytes = new Uint8Array([
      (mac >>> 24) & 0xff, (mac >>> 16) & 0xff, (mac >>> 8) & 0xff, mac & 0xff
    ]);
    const masked = fallbackMask(jsonBytes, seed);
    return LOCAL_PREFIX_FALLBACK + bytesToBase64(concatBytes(seed, macBytes, masked));
  }

  async function decryptLocal(payloadStr) {
    const str = String(payloadStr || '').trim();
    if (!str) return { ok: false, data: null, errorCode: 'EMPTY' };

    try {
      if (str.startsWith(LOCAL_PREFIX_GCM)) {
        if (!hasWebCrypto()) {
          return { ok: false, data: null, errorCode: 'UNSUPPORTED_CRYPTO' };
        }
        const packed = base64ToBytes(str.slice(LOCAL_PREFIX_GCM.length));
        if (packed.length < IV_LEN + 16) {
          return { ok: false, data: null, errorCode: 'TAMPERED' };
        }
        const iv = packed.subarray(0, IV_LEN);
        const ciphertext = packed.subarray(IV_LEN);
        const key = await getLocalAesKey();
        const aad = encoder.encode('MVL1|LOCAL');
        const plainBuf = await window.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv, additionalData: aad },
          key,
          ciphertext
        );
        const data = JSON.parse(decoder.decode(plainBuf));
        return { ok: true, data, errorCode: null };
      }

      if (str.startsWith(LOCAL_PREFIX_FALLBACK)) {
        const packed = base64ToBytes(str.slice(LOCAL_PREFIX_FALLBACK.length));
        if (packed.length < 13) {
          return { ok: false, data: null, errorCode: 'TAMPERED' };
        }
        const seed = packed.subarray(0, 8);
        const expectedMac = (
          ((packed[8] << 24) | (packed[9] << 16) | (packed[10] << 8) | packed[11]) >>> 0
        );
        const plain = fallbackMask(packed.subarray(12), seed);
        const actualMac = fnv32(concatBytes(seed, plain, encoder.encode(getAppPepper())));
        if (actualMac !== expectedMac) {
          return { ok: false, data: null, errorCode: 'TAMPERED' };
        }
        const data = JSON.parse(decoder.decode(plain));
        return { ok: true, data, errorCode: null };
      }

      return { ok: false, data: null, errorCode: 'INVALID_FORMAT' };
    } catch (e) {
      return { ok: false, data: null, errorCode: 'TAMPERED' };
    }
  }

  // --- INSPEKCJA NAGŁÓWKA PLIKU .TXT ---
  function parseTxtEnvelope(rawText) {
    const clean = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!clean) return { ok: false, errorCode: 'EMPTY' };

    const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const startIdx = lines.indexOf(FILE_MAGIC);
    if (startIdx === -1) {
      return { ok: false, errorCode: 'INVALID_FORMAT' };
    }

    const endIdx = lines.indexOf(FILE_END, startIdx + 1);
    const slice = endIdx !== -1 ? lines.slice(startIdx + 1, endIdx) : lines.slice(startIdx + 1);
    const sepIdx = slice.indexOf('---');
    if (sepIdx === -1) {
      return { ok: false, errorCode: 'INVALID_FORMAT' };
    }

    const meta = {};
    for (let i = 0; i < sepIdx; i++) {
      const colon = slice[i].indexOf(':');
      if (colon === -1) continue;
      const k = slice[i].slice(0, colon).trim().toUpperCase();
      const v = slice[i].slice(colon + 1).trim();
      meta[k] = v;
    }

    const payloadB64 = slice.slice(sepIdx + 1).join('').replace(/\s+/g, '');
    if (!payloadB64) {
      return { ok: false, errorCode: 'INVALID_FORMAT' };
    }

    const mode = meta.PROTECTED === 'PASS' ? 'PASS' : 'AUTO';
    const comp = meta.COMP === 'gzip' ? 'gzip' : 'none';
    const alg = meta.ALG || 'AES-256-GCM';
    const exportedAt = meta.EXPORTED || '';

    return {
      ok: true,
      version: 1,
      alg,
      mode,
      comp,
      exportedAt,
      protectedWithPass: mode === 'PASS',
      payloadB64
    };
  }

  function inspectSaveHeader(rawText) {
    const parsed = parseTxtEnvelope(rawText);
    if (!parsed.ok) {
      return { valid: false, version: 0, protectedWithPass: false, exportedAt: '' };
    }
    return {
      valid: true,
      version: parsed.version,
      protectedWithPass: parsed.protectedWithPass,
      exportedAt: parsed.exportedAt
    };
  }

  // --- EKSPORT I IMPORT JEDNEGO PLIKU .TXT (AES-256-GCM + AAD) ---
  async function exportSaveFile(dataObj, options = {}) {
    if (!hasWebCrypto()) {
      throw new Error('UNSUPPORTED_CRYPTO');
    }

    const passphrase = String(options.passphrase || '').trim();
    const mode = passphrase ? 'PASS' : 'AUTO';
    const exportedAt = new Date().toISOString();

    const jsonBytes = encoder.encode(JSON.stringify(dataObj));
    const { bytes: payloadBytes, comp } = await compressBytes(jsonBytes);

    const salt = getRandomBytes(SALT_LEN);
    const iv = getRandomBytes(IV_LEN);
    const key = await deriveAesKey(passphrase, salt, PBKDF2_EXPORT_ITER);

    // AAD wiąże nagłówek z szyfrogramem — edycja metadanych w Notatniku unieważnia plik
    const aadStr = `${FILE_MAGIC}|AES-256-GCM|${mode}|${comp}|${exportedAt}`;
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(aadStr) },
      key,
      payloadBytes
    );

    const packed = concatBytes(salt, iv, new Uint8Array(cipherBuf));
    const b64Wrapped = wrapLines(bytesToBase64(packed), 76);

    const text = [
      FILE_MAGIC,
      'ALG: AES-256-GCM',
      `PROTECTED: ${mode}`,
      `COMP: ${comp}`,
      `EXPORTED: ${exportedAt}`,
      '---',
      b64Wrapped,
      FILE_END
    ].join('\n');

    const dateTag = exportedAt.slice(0, 10);
    return {
      text,
      filename: `mecepy-vault-save-${dateTag}.txt`,
      bytes: text.length,
      protectedWithPass: mode === 'PASS'
    };
  }

  async function importSaveFile(rawText, options = {}) {
    if (!hasWebCrypto()) {
      return { ok: false, data: null, errorCode: 'UNSUPPORTED_CRYPTO' };
    }

    const parsed = parseTxtEnvelope(rawText);
    if (!parsed.ok) {
      return { ok: false, data: null, errorCode: parsed.errorCode };
    }

    if (parsed.alg !== 'AES-256-GCM') {
      return { ok: false, data: null, errorCode: 'INVALID_FORMAT' };
    }

    const passphrase = String(options.passphrase || '').trim();
    if (parsed.protectedWithPass && !passphrase) {
      return {
        ok: false,
        data: null,
        errorCode: 'PASS_REQUIRED',
        protectedWithPass: true,
        exportedAt: parsed.exportedAt
      };
    }

    let packed;
    try {
      packed = base64ToBytes(parsed.payloadB64);
    } catch (e) {
      return { ok: false, data: null, errorCode: 'TAMPERED' };
    }

    if (packed.length < SALT_LEN + IV_LEN + 16) {
      return { ok: false, data: null, errorCode: 'TAMPERED' };
    }

    const salt = packed.subarray(0, SALT_LEN);
    const iv = packed.subarray(SALT_LEN, SALT_LEN + IV_LEN);
    const ciphertext = packed.subarray(SALT_LEN + IV_LEN);

    try {
      const key = await deriveAesKey(
        parsed.protectedWithPass ? passphrase : '',
        salt,
        PBKDF2_EXPORT_ITER
      );
      const aadStr = `${FILE_MAGIC}|${parsed.alg}|${parsed.mode}|${parsed.comp}|${parsed.exportedAt}`;
      const decryptedBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv, additionalData: encoder.encode(aadStr) },
        key,
        ciphertext
      );

      const plainBytes = await decompressBytes(new Uint8Array(decryptedBuf), parsed.comp);
      const data = JSON.parse(decoder.decode(plainBytes));

      if (!data || typeof data !== 'object') {
        return { ok: false, data: null, errorCode: 'TAMPERED' };
      }

      return {
        ok: true,
        data,
        errorCode: null,
        protectedWithPass: parsed.protectedWithPass,
        exportedAt: parsed.exportedAt
      };
    } catch (e) {
      return {
        ok: false,
        data: null,
        errorCode: parsed.protectedWithPass ? 'WRONG_PASS' : 'TAMPERED',
        protectedWithPass: parsed.protectedWithPass,
        exportedAt: parsed.exportedAt
      };
    }
  }

  function downloadTxtFile(text, filename = 'mecepy-vault-save.txt') {
    const blob = new Blob([String(text || '')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.VaultModules.Crypto = {
    FILE_MAGIC,
    isWebCryptoAvailable: hasWebCrypto,
    sha256Hex,
    encryptLocal,
    decryptLocal,
    inspectSaveHeader,
    exportSaveFile,
    importSaveFile,
    downloadTxtFile
  };
})();
