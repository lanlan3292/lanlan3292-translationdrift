/**
 * node.js — Node.js entry for Translation Drift
 *
 * Re-exports the isomorphic core. Node 18+ has global fetch;
 * no extra polyfill is required for the Google Translate endpoint.
 */

export {
  distill,
  distillFixed,
  distillPreset,
  translateGoogle,
  translateStep,
  translateGoogleChunk,
  diceCoefficient,
  chunkText,
  splitIntoSentences,
  LANGS,
  byCode,
  codesByGroup,
  resolveLang,
  DEFAULT_OPTIONS,
  GOOGLE_SAFE_ENCODED_LEN,
} from './main.js';

import {
  distill,
  distillFixed,
  distillPreset,
  translateGoogle,
  translateStep,
  diceCoefficient,
  LANGS,
  byCode,
  codesByGroup,
  resolveLang,
  DEFAULT_OPTIONS,
} from './main.js';

export default {
  distill,
  distillFixed,
  distillPreset,
  translateGoogle,
  translateStep,
  diceCoefficient,
  LANGS,
  byCode,
  codesByGroup,
  resolveLang,
  DEFAULT_OPTIONS,
};
