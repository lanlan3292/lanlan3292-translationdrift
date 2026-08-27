# lanlan3292-translationdrift

**语义蒸馏仪 · Translation Drift**

把一段话反复丢进 Google 翻译，在多种语言之间来回跳，观察语义如何慢慢“漂移”。

纯逻辑实现，**浏览器与 Node.js 18+ 通用**（架构参考 [molanko-avatar-generator](https://github.com/lanlan3292/molanko-avatar-generator)）。

---

## 安装

```bash
npm install lanlan3292-translationdrift
# 或直接 clone
git clone https://github.com/lanlan3292/lanlan3292-translationdrift.git
```

无第三方运行时依赖（仅使用全局 `fetch`）。

---

## 快速开始

### Node.js

```js
import { distill, distillPreset } from 'lanlan3292-translationdrift/node';
// 或: import { distill } from 'lanlan3292-translationdrift';

const result = await distill('今天天气真好，适合出门散步。', {
  iterations: 12,
  switchMid: true,          // 中途随机换语言
  pool: null,               // null → 默认小语种 (chaos) 池
  finalLang: 'zh',
  delay: 400,
  onStage: ({ index, total, lang, text, failed }) => {
    console.log(`[${index}/${total}] ${lang.flag} ${lang.name}: ${text.slice(0, 60)}…`);
  },
});

console.log('最终:', result.finalText);
console.log('保真度:', result.fidelityPercent + '%');
```

预设语言池：

```js
import { distillPreset } from 'lanlan3292-translationdrift';

// 'regular' | 'chaos' | 'all'
await distillPreset('Hello world', 'chaos', { iterations: 10, finalLang: 'en' });
```

固定两种语言来回：

```js
import { distillFixed } from 'lanlan3292-translationdrift';

await distillFixed('春眠不觉晓', 'ja', 'zh', { iterations: 8 });
```

### 浏览器

```html
<script type="module">
  import { distill, LANGS } from 'https://cdn.jsdelivr.net/gh/lanlan3292/lanlan3292-translationdrift@main/src/main.js';

  const r = await distill('测试文本', { iterations: 6, finalLang: 'zh' });
  console.log(r.finalText, r.fidelityPercent);
</script>
```

也可通过全局（若打包后挂载）：`window.TranslationDrift.distill(...)`。

完整可交互页面见 [`examples/browser.html`](examples/browser.html)。

---

## API

### `distill(text, options?) → Promise<Result>`

| 选项 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `iterations` | `number` | `20` | 翻译次数，限制 2–60 |
| `switchMid` | `boolean` | `true` | `true`：从 `pool` 随机抽中途语言；`false`：在 `midLang` ↔ `finalLang` 之间来回 |
| `midLang` | `string \| Lang` | `'en'` | 固定中间语言（仅 `switchMid: false`） |
| `finalLang` | `string \| Lang` | `'zh'` | 最终输出语言 |
| `pool` | `string[] \| Lang[]` | chaos 小语种 | 中途语言池；至少 2 种 |
| `delay` | `number` | `450` | 每步间隔（ms） |
| `recentWindow` | `number` | `3` | 随机时避开最近几步用过的语言 |
| `signal` | `AbortSignal` | — | 用于中止 |
| `onStage` | `fn` | — | 每步回调 `{ index, total, lang, text, failed, error, stepLog }` |
| `onProgress` | `fn` | — | 进度 `{ done, total, label }` |

**Result**

```ts
{
  original: string;
  finalText: string;
  fidelity: number;          // 0–1 Dice coefficient
  fidelityPercent: number;   // 0–100
  steps: Array<{
    index: number;
    lang: Lang;
    text: string;
    failed: boolean;
    error?: string;
  }>;
  stepLog: Array<{ lang: string; text: string }>;
  aborted: boolean;
}
```

### 其他导出

| 符号 | 说明 |
|------|------|
| `distillFixed(text, mid, final, opts?)` | `switchMid: false` 快捷方式 |
| `distillPreset(text, 'regular'\|'chaos'\|'all', opts?)` | 预设语言池 |
| `translateGoogle(text, from, to, opts?)` | 单次翻译 |
| `translateStep(text, from, to, opts?)` | 单次 + 自动重试一次 |
| `diceCoefficient(a, b)` | 字符 bigram Dice 相似度 |
| `chunkText(text)` | 按 Google URL 长度安全切分 |
| `LANGS` / `byCode` / `codesByGroup` / `resolveLang` | 语言表 |
| `DEFAULT_OPTIONS` | 默认配置快照 |

语言对象字段：`{ code, name, flag, g, group }`，其中 `g` 为 Google 语言码。

---

## 架构

```
src/
  langs.js   # 语言表（纯数据）
  main.js    # 同构核心：翻译、切分、蒸馏、相似度
  node.js    # Node 入口（re-export）
examples/
  browser.html
  node-example.js
```

- **无 DOM / 无 Node 特有 API** 出现在 `main.js`，保证浏览器与 Node 行为一致。
- 翻译引擎：Google `translate.googleapis.com/translate_a/single`（与原网页相同）。
- 长文本自动按句 / 按编码长度切块，避免 URL 超限。
