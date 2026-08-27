/**
 * Node.js example — run with:
 *   node examples/node-example.js
 * or:
 *   npm run example:node
 */

import {
  distill,
  distillPreset,
  LANGS,
  codesByGroup,
} from '../src/node.js';

const sample = process.argv[2] || '今天天气真好，适合出门散步。';

console.log('原文:', sample);
console.log('语言池大小 (chaos):', codesByGroup('chaos').length);
console.log('总语言数:', LANGS.length);
console.log('---\n');

const controller = new AbortController();

// Optional: abort after 30s
const timer = setTimeout(() => controller.abort(), 30_000);

try {
  const result = await distill(sample, {
    iterations: 8,
    switchMid: true,
    pool: codesByGroup('chaos'),
    finalLang: 'zh',
    delay: 350,
    signal: controller.signal,
    onStage({ index, total, lang, text, failed }) {
      const preview = text.length > 80 ? text.slice(0, 80) + '…' : text;
      const mark = failed ? '⚠️ FAIL' : '✓';
      console.log(`${mark} [${String(index).padStart(2, '0')}/${total}] ${lang.flag} ${lang.name}`);
      console.log('   ', preview);
    },
    onProgress({ done, total, label }) {
      // process.stdout.write(`\r${label} ${done}/${total}`);
    },
  });

  console.log('\n======== 冷凝产物 ========');
  console.log(result.finalText);
  console.log(`保真度: ${result.fidelityPercent}%`);
  console.log(`中止: ${result.aborted}`);
  console.log(`步数: ${result.steps.length}`);
} catch (e) {
  console.error('Error:', e.message);
  process.exitCode = 1;
} finally {
  clearTimeout(timer);
}
