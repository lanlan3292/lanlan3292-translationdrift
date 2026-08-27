/**
 * Language catalog for Translation Drift / 语义蒸馏仪.
 * Pure data — works in browser and Node.js.
 *
 * code  : internal id used by the library
 * name  : display name (zh)
 * flag  : emoji flag
 * g     : Google Translate language code
 * group : 'regular' | 'chaos' — used by pool presets
 */

export const LANGS = [
  { code: 'zh', name: '中文', flag: '🇨🇳', g: 'zh-CN', group: 'regular' },
  { code: 'en', name: '英语', flag: '🇬🇧', g: 'en', group: 'regular' },
  { code: 'ja', name: '日语', flag: '🇯🇵', g: 'ja', group: 'regular' },
  { code: 'ko', name: '韩语', flag: '🇰🇷', g: 'ko', group: 'regular' },
  { code: 'fr', name: '法语', flag: '🇫🇷', g: 'fr', group: 'regular' },
  { code: 'de', name: '德语', flag: '🇩🇪', g: 'de', group: 'regular' },
  { code: 'es', name: '西班牙语', flag: '🇪🇸', g: 'es', group: 'regular' },
  { code: 'ru', name: '俄语', flag: '🇷🇺', g: 'ru', group: 'regular' },
  { code: 'pt', name: '葡萄牙语', flag: '🇵🇹', g: 'pt', group: 'regular' },
  { code: 'it', name: '意大利语', flag: '🇮🇹', g: 'it', group: 'regular' },
  { code: 'ar', name: '阿拉伯语', flag: '🇸🇦', g: 'ar', group: 'regular' },
  { code: 'hi', name: '印地语', flag: '🇮🇳', g: 'hi', group: 'regular' },
  { code: 'th', name: '泰语', flag: '🇹🇭', g: 'th', group: 'chaos' },
  { code: 'vi', name: '越南语', flag: '🇻🇳', g: 'vi', group: 'chaos' },
  { code: 'is', name: '冰岛语', flag: '🇮🇸', g: 'is', group: 'chaos' },
  { code: 'cy', name: '威尔士语', flag: '🏴', g: 'cy', group: 'chaos' },
  { code: 'mn', name: '蒙古语', flag: '🇲🇳', g: 'mn', group: 'chaos' },
  { code: 'ka', name: '格鲁吉亚语', flag: '🇬🇪', g: 'ka', group: 'chaos' },
  { code: 'km', name: '高棉语', flag: '🇰🇭', g: 'km', group: 'chaos' },
  { code: 'lo', name: '老挝语', flag: '🇱🇦', g: 'lo', group: 'chaos' },
  { code: 'am', name: '阿姆哈拉语', flag: '🇪🇹', g: 'am', group: 'chaos' },
  { code: 'fi', name: '芬兰语', flag: '🇫🇮', g: 'fi', group: 'chaos' },
  { code: 'he', name: '希伯来语', flag: '🇮🇱', g: 'iw', group: 'chaos' },
  { code: 'ur', name: '乌尔都语', flag: '🇵🇰', g: 'ur', group: 'chaos' },
  { code: 'yo', name: '约鲁巴语', flag: '🇳🇬', g: 'yo', group: 'chaos' },
  { code: 'zu', name: '祖鲁语', flag: '🇿🇦', g: 'zu', group: 'chaos' },
  { code: 'xh', name: '科萨语', flag: '🇿🇦', g: 'xh', group: 'chaos' },
  { code: 'so', name: '索马里语', flag: '🇸🇴', g: 'so', group: 'chaos' },
  { code: 'ha', name: '豪萨语', flag: '🇳🇬', g: 'ha', group: 'chaos' },
  { code: 'mg', name: '马尔加什语', flag: '🇲🇬', g: 'mg', group: 'chaos' },
  { code: 'mi', name: '毛利语', flag: '🇳🇿', g: 'mi', group: 'chaos' },
  { code: 'sm', name: '萨摩亚语', flag: '🇼🇸', g: 'sm', group: 'chaos' },
  { code: 'eu', name: '巴斯克语', flag: '🏴', g: 'eu', group: 'chaos' },
  { code: 'ht', name: '海地克里奥尔语', flag: '🇭🇹', g: 'ht', group: 'chaos' },
  { code: 'su', name: '巽他语', flag: '🇮🇩', g: 'su', group: 'chaos' },
  { code: 'jv', name: '爪哇语', flag: '🇮🇩', g: 'jv', group: 'chaos' },
  { code: 'uz', name: '乌兹别克语', flag: '🇺🇿', g: 'uz', group: 'chaos' },
  { code: 'kk', name: '哈萨克语', flag: '🇰🇿', g: 'kk', group: 'chaos' },
  { code: 'ky', name: '吉尔吉斯语', flag: '🇰🇬', g: 'ky', group: 'chaos' },
  { code: 'tg', name: '塔吉克语', flag: '🇹🇯', g: 'tg', group: 'chaos' },
  { code: 'ps', name: '普什图语', flag: '🇦🇫', g: 'ps', group: 'chaos' },
  { code: 'sd', name: '信德语', flag: '🇵🇰', g: 'sd', group: 'chaos' },
  { code: 'ne', name: '尼泊尔语', flag: '🇳🇵', g: 'ne', group: 'chaos' },
  { code: 'si', name: '僧伽罗语', flag: '🇱🇰', g: 'si', group: 'chaos' },
  { code: 'ta', name: '泰米尔语', flag: '🇱🇰', g: 'ta', group: 'chaos' },
  { code: 'te', name: '泰卢固语', flag: '🇮🇳', g: 'te', group: 'chaos' },
  { code: 'kn', name: '卡纳达语', flag: '🇮🇳', g: 'kn', group: 'chaos' },
  { code: 'ml', name: '马拉雅拉姆语', flag: '🇮🇳', g: 'ml', group: 'chaos' },
  { code: 'mr', name: '马拉地语', flag: '🇮🇳', g: 'mr', group: 'chaos' },
  { code: 'gu', name: '古吉拉特语', flag: '🇮🇳', g: 'gu', group: 'chaos' },
  { code: 'pa', name: '旁遮普语', flag: '🇮🇳', g: 'pa', group: 'chaos' },
  { code: 'co', name: '科西嘉语', flag: '🇫🇷', g: 'co', group: 'chaos' },
  { code: 'eo', name: '世界语', flag: '🌐', g: 'eo', group: 'chaos' },
  { code: 'la', name: '拉丁语', flag: '🏛️', g: 'la', group: 'chaos' },
  { code: 'yi', name: '意第绪语', flag: '✡️', g: 'yi', group: 'chaos' },
];

/** Lookup by internal code. Returns undefined if unknown. */
export function byCode(code) {
  return LANGS.find((l) => l.code === code);
}

/** Codes belonging to a preset group. */
export function codesByGroup(group) {
  if (group === 'all') return LANGS.map((l) => l.code);
  return LANGS.filter((l) => l.group === group).map((l) => l.code);
}

/** Resolve a code or lang object to a full lang object. Throws if invalid. */
export function resolveLang(codeOrObj) {
  if (codeOrObj && typeof codeOrObj === 'object' && codeOrObj.g) return codeOrObj;
  const found = byCode(codeOrObj);
  if (!found) throw new Error(`Unknown language code: ${codeOrObj}`);
  return found;
}
