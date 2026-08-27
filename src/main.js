/**
 * main.js — Translation Drift / 语义蒸馏仪
 *
 * Pure logic, no DOM / no Node-only APIs.
 * Works in modern browsers and Node.js 18+ (global fetch).
 *
 * Architecture mirrors molanko-avatar-generator:
 *   - isomorphic core in main.js
 *   - optional Node helpers in node.js
 *
 * Engine: Google Translate unofficial endpoint
 *   https://translate.googleapis.com/translate_a/single
 */

import { LANGS, byCode, codesByGroup, resolveLang } from './langs.js';

export const GOOGLE_SAFE_ENCODED_LEN = 1500;

export const DEFAULT_OPTIONS = Object.freeze({
  iterations: 20,
  switchMid: true,
  midLang: 'en',
  finalLang: 'zh',
  pool: null,
  delay: 450,
  recentWindow: 3,
  signal: null,
  onStage: null,
  onProgress: null,
});

export function splitIntoSentences(text) {
  return text.match(/[^。！？!?\n]+[。！？!?\n]?/g) || [text];
}

export function chunkText(text, maxEncodedLen = GOOGLE_SAFE_ENCODED_LEN) {
  if (encodeURIComponent(text).length <= maxEncodedLen) return [text];
  const sentences = splitIntoSentences(text);
  const chunks = [];
  let current = '';
  for (const s of sentences) {
    const candidate = current + s;
    if (encodeURIComponent(candidate).length > maxEncodedLen && current) {
      chunks.push(current);
      current = s;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  const finalChunks = [];
  for (const c of chunks) {
    if (encodeURIComponent(c).length <= maxEncodedLen) {
      finalChunks.push(c);
      continue;
    }
    let i = 0;
    while (i < c.length) {
      let piece = '';
      let j = i;
      while (j < c.length && encodeURIComponent(piece + c[j]).length <= maxEncodedLen) {
        piece += c[j];
        j++;
      }
      if (!piece) {
        piece = c[i];
        j = i + 1;
      }
      finalChunks.push(piece);
      i = j;
    }
  }
  return finalChunks;
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const t = setTimeout(resolve, ms);
    if (signal) {
      const onAbort = () => {
        clearTimeout(t);
        reject(new DOMException('Aborted', 'AbortError'));
      };
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

export async function translateGoogleChunk(chunk, sl, tl, signal) {
  const url =
    `https://translate.googleapis.com/translate_a/single` +
    `?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}` +
    `&dt=t&q=${encodeURIComponent(chunk)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  const out = (data[0] || []).map((seg) => seg[0]).join('');
  if (!out) throw new Error('空结果');
  return out;
}

export async function translateGoogle(text, fromLang, toLang, opts = {}) {
  const { signal, interChunkDelay = 150 } = opts;
  const sl = fromLang === 'auto' ? 'auto' : resolveLang(fromLang).g;
  const tl = resolveLang(toLang).g;
  const chunks = chunkText(text);
  if (chunks.length === 1) return await translateGoogleChunk(chunks[0], sl, tl, signal);
  const results = [];
  for (let i = 0; i < chunks.length; i++) {
    results.push(await translateGoogleChunk(chunks[i], sl, tl, signal));
    if (i < chunks.length - 1) await sleep(interChunkDelay, signal);
  }
  return results.join('');
}

export async function translateStep(text, fromLang, toLang, opts = {}) {
  try {
    const result = await translateGoogle(text, fromLang, toLang, opts);
    return { ok: true, text: result };
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    try {
      const result = await translateGoogle(text, fromLang, toLang, opts);
      return { ok: true, text: result };
    } catch (e2) {
      if (e2?.name === 'AbortError') throw e2;
      return { ok: false, error: e2?.message || '未知错误' };
    }
  }
}

export function diceCoefficient(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const bigrams = (s) => {
    const arr = [];
    for (let i = 0; i < s.length - 1; i++) arr.push(s.substr(i, 2));
    return arr;
  };
  const A = bigrams(a);
  const B = bigrams(b);
  if (!A.length || !B.length) return 0;
  let matches = 0;
  const pool = B.slice();
  for (const bg of A) {
    const idx = pool.indexOf(bg);
    if (idx !== -1) {
      matches++;
      pool.splice(idx, 1);
    }
  }
  return (2 * matches) / (A.length + B.length);
}

function normalizeOptions(options = {}) {
  const o = { ...DEFAULT_OPTIONS, ...options };
  o.iterations = Math.max(2, Math.min(60, parseInt(o.iterations, 10) || 20));
  o.delay = Math.max(0, parseInt(o.delay, 10) || 0);
  o.switchMid = !!o.switchMid;
  o.finalLang = resolveLang(o.finalLang);
  o.midLang = resolveLang(o.midLang);
  if (o.pool == null) {
    o.pool = codesByGroup('chaos').map(byCode);
  } else {
    o.pool = o.pool.map((c) => resolveLang(c));
  }
  if (o.switchMid && o.pool.length < 2) {
    throw new Error('语言池至少需要选择 2 种语言 (pool must have ≥ 2 languages)');
  }
  const maxWin = Math.max(1, o.pool.length - 1);
  o.recentWindow = Math.max(1, Math.min(maxWin, parseInt(o.recentWindow, 10) || 3));
  return o;
}

export async function distill(text, options = {}) {
  const original = (text || '').trim();
  if (!original) throw new Error('原文不能为空 (text is required)');
  const o = normalizeOptions(options);
  const { iterations: steps, switchMid, delay, finalLang, midLang, pool, recentWindow, signal } = o;
  const stepsOut = [];
  const stepLog = [{ lang: '原文', text: original }];
  let currentText = original;
  let fromLang = 'auto';
  let recentLangs = [];
  let aborted = false;
  const emitProgress = (done, total, label) => {
    o.onProgress?.({ done, total, label });
  };
  emitProgress(0, steps, '蒸馏中');
  for (let i = 1; i <= steps; i++) {
    if (signal?.aborted) {
      aborted = true;
      emitProgress(i - 1, steps, '已中止');
      break;
    }
    const isLast = i === steps;
    let toLang;
    if (isLast) {
      toLang = finalLang;
    } else if (switchMid) {
      const candidates = pool.filter((l) => !recentLangs.includes(l.code));
      const usable = candidates.length ? candidates : pool;
      toLang = usable[Math.floor(Math.random() * usable.length)];
    } else {
      toLang = i % 2 === 1 ? midLang : finalLang;
    }
    recentLangs.push(toLang.code);
    if (recentLangs.length > recentWindow) recentLangs.shift();
    let result;
    try {
      result = await translateStep(currentText, fromLang, toLang, { signal });
    } catch (e) {
      if (e?.name === 'AbortError') {
        aborted = true;
        emitProgress(i - 1, steps, '已中止');
        break;
      }
      throw e;
    }
    if (result.ok) {
      currentText = result.text;
      stepsOut.push({ index: i, lang: toLang, text: currentText, failed: false });
      fromLang = toLang;
    } else {
      stepsOut.push({ index: i, lang: toLang, text: currentText, failed: true, error: result.error });
      fromLang = toLang;
    }
    stepLog.push({ lang: toLang.name, text: currentText });
    o.onStage?.({
      index: i,
      total: steps,
      lang: toLang,
      text: currentText,
      failed: !result.ok,
      error: result.error,
      stepLog: [...stepLog],
    });
    emitProgress(i, steps, '蒸馏中');
    if (!isLast && !aborted) {
      try {
        await sleep(delay, signal);
      } catch (e) {
        if (e?.name === 'AbortError') {
          aborted = true;
          emitProgress(i, steps, '已中止');
          break;
        }
        throw e;
      }
    }
  }
  const fidelity = diceCoefficient(original, currentText);
  return {
    original,
    finalText: currentText,
    fidelity,
    fidelityPercent: Math.round(fidelity * 100),
    steps: stepsOut,
    stepLog,
    aborted,
  };
}

export async function distillFixed(text, midLang, finalLang, options = {}) {
  return distill(text, { ...options, switchMid: false, midLang, finalLang });
}

export async function distillPreset(text, preset = 'chaos', options = {}) {
  return distill(text, { ...options, switchMid: true, pool: codesByGroup(preset) });
}

export { LANGS, byCode, codesByGroup, resolveLang };

export default {
  distill,
  distillFixed,
  distillPreset,
  translateGoogle,
  translateStep,
  diceCoefficient,
  chunkText,
  splitIntoSentences,
  LANGS,
  byCode,
  codesByGroup,
  resolveLang,
  DEFAULT_OPTIONS,
  GOOGLE_SAFE_ENCODED_LEN,
};

if (typeof window !== 'undefined') {
  window.TranslationDrift = {
    distill,
    distillFixed,
    distillPreset,
    translateGoogle,
    translateStep,
    diceCoefficient,
    chunkText,
    LANGS,
    byCode,
    codesByGroup,
    resolveLang,
    DEFAULT_OPTIONS,
  };
}
