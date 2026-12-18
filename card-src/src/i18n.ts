import en from './locales/en.json';
import zhHans from './locales/zh-Hans.json';

/**
 * Card-local translations. Home Assistant has no translation pipeline for
 * custom cards (hass.localize only resolves core keys), so the dictionaries
 * ship inside the bundle and are picked with `hass.locale.language`.
 *
 * English is the source of truth: every other dictionary must define the same
 * keys (checked at compile time below) and anything missing at runtime falls
 * back to English.
 */
type MessageKey = keyof typeof en;
const EN: Record<string, string> = en;
const ZH_HANS: Record<MessageKey, string> = zhHans;

const DICTIONARIES: Record<string, Record<string, string>> = {
  en: EN,
  'zh-hans': ZH_HANS,
};

/**
 * Normalise a BCP 47 tag to a shipped dictionary key.
 * Exact match first (so adding `zh-hant` later takes effect), then the base
 * language, then English. Chinese variants without their own dictionary fall
 * back to Simplified Chinese rather than English.
 */
export function resolveLocale(raw?: string): string {
  const tag = String(raw ?? '').trim().toLowerCase().replace(/_/g, '-');
  if (!tag) return 'en';
  if (DICTIONARIES[tag]) return tag;
  const base = tag.split('-')[0];
  if (DICTIONARIES[base]) return base;
  if (base === 'zh') return 'zh-hans';
  return 'en';
}

/** Translate `key` for `locale`, interpolating `{name}` placeholders. */
export function tr(locale: string | undefined, key: string, params?: Record<string, string | number>): string {
  const template = DICTIONARIES[resolveLocale(locale)]?.[key] ?? EN[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

/** Whether the key exists in the dictionary (used for dynamic keys such as conditions). */
export function hasMessage(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(EN, key);
}
