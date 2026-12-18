import { LitElement, html, nothing, unsafeCSS, type PropertyValues, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import weatherCss from './weather.css';
import glassCss from './glass.css';
import standaloneCss from './standalone.css';
import { Lighting } from './light';
import { hasMessage, tr } from './i18n';
import { resolveAirQualityEntity } from './air-quality';
import { resolveCompanionEntity } from './companions';
import type { Entity, Hass } from './types';

/**
 * Flatwhite Weather — Liquid Glass weather card for Home Assistant.
 *
 * A standalone Lit reimplementation of the weather card from
 * https://github.com/flatwhiteflow/flatwhite-ha (MIT):
 * now, the next hours, and the week as temperature-range bars on one shared scale
 * (so a warm day visibly sits to the right of a cold one). Forecasts come from
 * weather.get_forecasts and refresh every 30 minutes or when the entity updates.
 *
 * The markup, class names, CSS (weather.css + glass.css) and behaviour match the
 * original card. Standalone additions: appearance follows the HA theme by default,
 * an opt-in Flatwhite page backdrop behind the glass, a config editor and a stub config.
 */
export interface WeatherConfig {
  type?: string;
  entity: string;
  /** Accepted for compatibility with the original card config; the card shows no title. */
  name?: string;
  /** `auto` (default) follows the Home Assistant theme; `light` / `dark` force one. */
  appearance?: 'auto' | 'light' | 'dark';
  /** `reduced` drops backdrop blur and the layered shadows, for weak GPUs. */
  effects?: 'full' | 'reduced';
  /** Optional Flatwhite page backdrop painted behind the glass (`stone` | `coffee` | `sky` | `weather`). */
  backdrop?: 'stone' | 'coffee' | 'sky' | 'weather';
  /** Optional air-quality sensor; when omitted the companion `sensor.<base>_air_quality` is picked up automatically. */
  air_quality_entity?: string;
  /** `auto` (default) shows compact icon + value capsules on narrow cards (≤640px container) and labelled 2×2 tiles on wider ones; `tiles` / `capsules` force one at every width. */
  details_style?: 'auto' | 'tiles' | 'capsules';
}

interface Forecast {
  datetime: string;
  condition?: string;
  temperature?: number;
  templow?: number;
  precipitation?: number;
  precipitation_probability?: number;
  wind_speed?: number;
  wind_gust_speed?: number;
  sunrise?: string;
  sunset?: string;
  moon_phase?: string;
}

const LOOK: Record<string, [string, string, string]> = {
  // condition: [icon, night icon, tint]
  sunny: ['mdi:weather-sunny', 'mdi:weather-night', '#ffb340'],
  'clear-night': ['mdi:weather-night', 'mdi:weather-night', '#b7c4ff'],
  partlycloudy: ['mdi:weather-partly-cloudy', 'mdi:weather-night-partly-cloudy', '#ffb340'],
  cloudy: ['mdi:weather-cloudy', 'mdi:weather-cloudy', '#9aa7b9'],
  fog: ['mdi:weather-fog', 'mdi:weather-fog', '#9aa7b9'],
  rainy: ['mdi:weather-rainy', 'mdi:weather-rainy', '#3d9bff'],
  pouring: ['mdi:weather-pouring', 'mdi:weather-pouring', '#2f7fe0'],
  lightning: ['mdi:weather-lightning', 'mdi:weather-lightning', '#ffcc00'],
  'lightning-rainy': ['mdi:weather-lightning-rainy', 'mdi:weather-lightning-rainy', '#ffcc00'],
  snowy: ['mdi:weather-snowy', 'mdi:weather-snowy', '#9fd4ff'],
  'snowy-rainy': ['mdi:weather-snowy-rainy', 'mdi:weather-snowy-rainy', '#9fd4ff'],
  hail: ['mdi:weather-hail', 'mdi:weather-hail', '#9fd4ff'],
  windy: ['mdi:weather-windy', 'mdi:weather-windy', '#7fd1c7'],
  'windy-variant': ['mdi:weather-windy-variant', 'mdi:weather-windy-variant', '#7fd1c7'],
  exceptional: ['mdi:alert-circle-outline', 'mdi:alert-circle-outline', '#ff6b5a'],
};
/** Temperature colour on an absolute scale, like Apple Weather's range bars. */
function tempColor(t: number) {
  const stops: [number, number[]][] = [[-5, [94, 92, 230]], [3, [90, 200, 250]], [10, [52, 199, 89]], [16, [255, 214, 10]], [22, [255, 159, 10]], [30, [255, 69, 58]]];
  if (t <= stops[0][0]) return `rgb(${stops[0][1]})`;
  for (let i = 1; i < stops.length; i++) {
    const [t1, c1] = stops[i];
    const [t0, c0] = stops[i - 1];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * f)).join(',')})`;
    }
  }
  return `rgb(${stops[stops.length - 1][1]})`;
}

function isNight(when: Date) { const h = when.getHours(); return h < 7 || h >= 19; }

/** Sky backdrop palette by hour of day (from flatwhite-ha's home card). */
function skyFor(hour: number): [string, string, string, string, string] {
  if (hour >= 21 || hour < 5) return ['#0c1030', '#3a2a7a', '#14407a', '#5a2a6e', '#07091c'];
  if (hour < 8) return ['#ffb49a', '#c8a6ff', '#8fc6ff', '#ffd8a8', '#e9b8c8'];
  if (hour < 17) return ['#5fb0ff', '#a6ecff', '#b7a0ff', '#ffd2e2', '#8fbff5'];
  return ['#6a45ff', '#d04fd8', '#ff7d98', '#2f6df2', '#7b4fe0'];
}

const BACKDROPS = ['stone', 'coffee', 'sky', 'weather'] as const;

/** Resolve `details_style`; legacy configs that stored `badges` mean `capsules`. */
export function normalizeDetailsStyle(raw?: string): 'auto' | 'tiles' | 'capsules' {
  if (raw === 'capsules' || raw === 'badges') return 'capsules';
  if (raw === 'tiles') return 'tiles';
  return 'auto';
}

/** Moon phase values reported by weather integrations (qweather_pro: `moonPhase`) → icon + dictionary key. */
const MOON_PHASES: Record<string, { icon: string; key: string }> = {
  'new-moon': { icon: 'mdi:moon-new', key: 'moon.new-moon' },
  'waxing-crescent': { icon: 'mdi:moon-waxing-crescent', key: 'moon.waxing-crescent' },
  'first-quarter': { icon: 'mdi:moon-first-quarter', key: 'moon.first-quarter' },
  'waxing-gibbous': { icon: 'mdi:moon-waxing-gibbous', key: 'moon.waxing-gibbous' },
  'full-moon': { icon: 'mdi:moon-full', key: 'moon.full-moon' },
  'waning-gibbous': { icon: 'mdi:moon-waning-gibbous', key: 'moon.waning-gibbous' },
  'last-quarter': { icon: 'mdi:moon-last-quarter', key: 'moon.last-quarter' },
  'waning-crescent': { icon: 'mdi:moon-waning-crescent', key: 'moon.waning-crescent' },
};

/** Warning colour tokens (qweather_pro `color` attribute) and level fallbacks. */
const WARNING_COLORS: Record<string, string> = {
  white: '#9aa7b9', gray: '#8a94a0', green: '#32b857', blue: '#3b82f6', yellow: '#d4a400',
  amber: '#f08c1a', orange: '#f97316', red: '#e5483c', purple: '#a855d6', black: '#5f6672',
};
const WARNING_LEVEL_COLORS: Record<string, string> = {
  minor: '#3b82f6', moderate: '#d4a400', severe: '#f97316', extreme: '#e5483c',
};
const WARNING_NONE = new Set(['', 'unknown', 'unavailable', 'none', 'without_warning', '无预警']);

/** Lifestyle index type → MDI icon (qweather_pro `indices[].type`). */
const LIFE_ICONS: Record<string, string> = {
  sport: 'mdi:run', cw: 'mdi:car-wash', drsg: 'mdi:tshirt-crew-outline', fishing: 'mdi:fish',
  uv: 'mdi:sun-wireless-outline', trav: 'mdi:bag-suitcase-outline', ag: 'mdi:flower-pollen',
  comf: 'mdi:emoticon-happy-outline', flu: 'mdi:thermometer-alert', air: 'mdi:air-filter',
  ac: 'mdi:air-conditioner', gls: 'mdi:sunglasses', mu: 'mdi:lipstick', dc: 'mdi:hanger',
  ptfc: 'mdi:car-outline', fsh: 'mdi:shield-sun-outline',
};
/** Minutely summaries that promise no precipitation when the sensor has no series attributes. */
const NO_PRECIP_RE = /无降水|无雨|无雪|不会(?:下雨|下雪|有雨|有雪|降水)|没有(?:降水|雨|雪)|no (?:rain|snow|precipitation)|without (?:rain|precipitation)|won't (?:rain|snow)|not (?:raining|snowing)/i;

/** Chip label for a lifestyle index: drop the trailing "指数" / "Index" so it stays short. */
function lifeShortTitle(title: string): string {
  return title.replace(/\s*指数\s*$/, '').replace(/\s+index\s*$/i, '').trim() || title;
}

/** Common lifestyle indices pinned in the wide sidebar strip, in priority order. */
const LIFE_FEATURED = [
  'drsg', 'flu', 'sport', 'cw', 'uv', 'comf', 'ag', 'air', 'ac', 'gls',
  'mu', 'dc', 'ptfc', 'trav', 'fishing', 'fsh',
];
/** Number of common indices kept in the strip; the popup lists every index. */
const LIFE_STRIP_MAX = 3;

/** Pick the everyday indices for the fixed (non-scrolling) strip in priority
 *  order; other or unknown types only fill vacant slots. */
function featuredLife(list: LifeIndex[]): LifeIndex[] {
  const rank = (type: string) => {
    const i = LIFE_FEATURED.indexOf(type);
    return i < 0 ? LIFE_FEATURED.length : i;
  };
  return list
    .map((item, i) => ({ item, i, r: rank(item.type) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .slice(0, LIFE_STRIP_MAX)
    .map((x) => x.item);
}

/** Beaufort scale (0–17) from a wind speed in the entity's wind_speed_unit. */
function beaufort(speed: number, unit: string): number {
  const u = unit.toLowerCase();
  const kmh = u === 'm/s' ? speed * 3.6 : u === 'mph' ? speed * 1.609344 : u === 'kn' || u === 'kts' ? speed * 1.852 : u === 'ft/s' ? speed * 1.09728 : speed;
  const thresholds = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118, 134, 150, 167, 184, 202, 221];
  let scale = 0;
  for (const t of thresholds) if (kmh >= t) scale++;
  return scale;
}

type Palette = [string, string, string, string, string];

/** Weather-adaptive backdrop: a 5-colour sky palette per condition family, by day and night. */
const WEATHER_LOOK: Record<string, { day: Palette; night: Palette }> = {
  clear: {
    day: ['#7cc4ff', '#fff0b8', '#bfe9ff', '#ffd8a8', '#ffc3de'],
    night: ['#0c1030', '#3a2a7a', '#14407a', '#5a2a6e', '#07091c'],
  },
  partlycloudy: {
    day: ['#9dc9f0', '#ffe4bc', '#d6ecff', '#ffd8cc', '#c8d6ff'],
    night: ['#141b3d', '#31407a', '#1b2f66', '#4a3a72', '#0a0e24'],
  },
  cloudy: {
    day: ['#a9b8c8', '#e7edf3', '#c8d4e1', '#dfe6ec', '#9cb0c2'],
    night: ['#1b2230', '#37455c', '#28364a', '#3f4558', '#0f141d'],
  },
  rain: {
    day: ['#7696b3', '#b4d3e3', '#6385a5', '#9fc4d1', '#52728f'],
    night: ['#0f1d2e', '#1f3f5c', '#16324a', '#2a4d63', '#0a1420'],
  },
  snow: {
    day: ['#bfd6e8', '#ffffff', '#d9ecff', '#eaf5ff', '#aecbe3'],
    night: ['#1a2740', '#4a6a8f', '#2a4160', '#5f7fa3', '#101a2c'],
  },
  fog: {
    day: ['#c2c6ca', '#e9e7e2', '#d6d8da', '#dcd8d3', '#b2b7bc'],
    night: ['#252a30', '#4a5058', '#343b42', '#4b4a4f', '#15181c'],
  },
  storm: {
    day: ['#575678', '#9a8fc7', '#696e9e', '#c7b98f', '#3c3d5c'],
    night: ['#1a1630', '#4a3d7a', '#2a2c5c', '#7a6a3a', '#0d0b1c'],
  },
  wind: {
    day: ['#8ec9c2', '#d9f5ee', '#a3dcd6', '#c7e9e0', '#7bb8b3'],
    night: ['#12262a', '#2a4f55', '#1c3c42', '#376066', '#0a181b'],
  },
  alert: {
    day: ['#d49a74', '#ffd2a0', '#dc8565', '#ffc1a1', '#b56550'],
    night: ['#2a1512', '#5c2a22', '#3f1d1a', '#6e3a2a', '#160a08'],
  },
};

function weatherFamily(condition: string): string {
  switch (condition) {
    case 'sunny':
    case 'clear-night':
      return 'clear';
    case 'partlycloudy':
      return 'partlycloudy';
    case 'cloudy':
      return 'cloudy';
    case 'rainy':
    case 'pouring':
      return 'rain';
    case 'snowy':
    case 'snowy-rainy':
    case 'hail':
      return 'snow';
    case 'fog':
      return 'fog';
    case 'lightning':
    case 'lightning-rainy':
      return 'storm';
    case 'windy':
    case 'windy-variant':
      return 'wind';
    case 'exceptional':
      return 'alert';
    default:
      return '';
  }
}
/** AQI bands: upper bound, dictionary key for the level label, colour. */
const AQI_BANDS: [number, string, string][] = [
  [50, 'aqi.good', '#32b857'],
  [100, 'aqi.moderate', '#d9a400'],
  [150, 'aqi.poor', '#e07716'],
  [200, 'aqi.unhealthy', '#e0483c'],
  [300, 'aqi.severe', '#a855d6'],
  [Infinity, 'aqi.hazardous', '#b23a48'],
];
const AQI_LEVEL_KEYS = ['aqi.good', 'aqi.moderate', 'aqi.poor', 'aqi.unhealthy', 'aqi.severe', 'aqi.hazardous'];
/** Entity-provided AQI level labels (Chinese or English) mapped to dictionary keys. */
const AQI_LABELS: Record<string, string> = {
  优: 'aqi.good', 良: 'aqi.moderate', 轻度污染: 'aqi.poor', 中度污染: 'aqi.unhealthy', 重度污染: 'aqi.severe', 严重污染: 'aqi.hazardous',
  good: 'aqi.good', moderate: 'aqi.moderate', poor: 'aqi.poor', unhealthy: 'aqi.unhealthy', severe: 'aqi.severe', hazardous: 'aqi.hazardous',
};

/** Minutes since midnight from "HH:MM" or an ISO timestamp, else undefined. */
function clockMinutes(v: unknown): number | undefined {
  const m = /(\d{1,2}):(\d{2})/.exec(String(v ?? ''));
  if (!m) return undefined;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : undefined;
}

/** Normalised "HH:MM" from a time or ISO timestamp, or '' when there is no usable value. */
function clockText(v: unknown): string {
  const total = clockMinutes(v);
  if (total === undefined) return '';
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** A real weather condition state: non-empty and not Home Assistant's "unavailable" placeholders. */
function conditionState(v: unknown): string | undefined {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return undefined;
  const lower = s.toLowerCase();
  return lower === 'unknown' || lower === 'unavailable' ? undefined : s;
}

function aqiBand(value: number) {
  const hit = AQI_BANDS.find(([max]) => value <= max) ?? AQI_BANDS[AQI_BANDS.length - 1];
  return { labelKey: hit[1], color: hit[2] };
}

/** A finite number, or the first number inside a unit string like "23.0 μg/m³". */
function num(v: unknown): number | undefined {
  if (v === null || v === undefined) return undefined;
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  const s = String(v).trim();
  if (!s) return undefined;
  const n = Number(s);
  if (Number.isFinite(n)) return n;
  const m = /-?\d+(?:\.\d+)?/.exec(s);
  return m ? Number(m[0]) : undefined;
}

function compactNumber(v: number): string {
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);
}

/** Trimmed text, or '' when the value is null / undefined. */
function cleanText(v: unknown): string {
  if (v === null || v === undefined) return '';
  return typeof v === 'string' ? v.trim() : String(v).trim();
}

/** One extra condition, rendered as a tile on wide panels and a pill on narrow cards. */
interface DetailItem {
  key: 'aqi' | 'feels' | 'pressure' | 'visibility' | 'dew' | 'cloud';
  icon: string;
  label: string;
  title: string;
  value: string;
  unit?: string;
  level?: string;
  color?: string;
  pct?: number;
}

/** Active weather warning from a companion sensor (qweather_pro: "气象预警"). */
interface WarningInfo {
  label: string;
  title: string;
  color: string;
  text?: string;
  instruction?: string;
  sender?: string;
  issued?: string;
  typeName?: string;
}

/** One 5-minute precipitation reading from the minutely briefing sensor. */
interface BriefingPoint {
  time: string;
  value: number;
  text: string;
}

/** Minutely precipitation briefing (qweather_pro: "降水简报"). */
interface BriefingInfo {
  summary: string;
  series: BriefingPoint[];
  unit: string;
}

/** One lifestyle index from qweather_pro's `indices` block (穿衣 / 洗车 / 运动 …). */
interface LifeIndex {
  type: string;
  title: string;
  brf: string;
  text?: string;
}

const FORECAST_TTL = 30 * 60000;

export class FlatwhiteWeatherCard extends LitElement {
  static styles = unsafeCSS(weatherCss + '\n' + glassCss + '\n' + standaloneCss);

  private _hass?: Hass;
  private config: WeatherConfig = { entity: '' };
  private daily: Forecast[] = [];
  private hourly: Forecast[] = [];
  private fetchedFor = '';
  private fetchedAt = 0;
  private timer?: ReturnType<typeof setInterval>;
  private lightTimer?: ReturnType<typeof setInterval>;
  private lighting?: Lighting;
  private hoursObserver?: ResizeObserver;
  private rowDrag?: { row: HTMLElement; x: number; left: number; moved: boolean };
  private indices: LifeIndex[] = [];
  private indicesFor = '';
  private indicesAt = 0;
  private popup?: 'warning' | 'briefing' | 'life';
  private popupFocus = '';
  private suppressRowClick = false;

  static getStubConfig(hass?: Hass) {
    const entity = Object.keys(hass?.states ?? {}).find((id) => id.startsWith('weather.')) ?? 'weather.forecast_home';
    return { entity };
  }

  static async getConfigElement() {
    return document.createElement('flatwhite-weather-card-editor');
  }

  setConfig(config: WeatherConfig) {
    if (!config?.entity?.startsWith('weather.')) throw new Error(tr(this.locale, 'error.entity'));
    const entityChanged = this.config.entity !== config.entity;
    this.config = { ...config };
    if (entityChanged) {
      this.fetchedFor = '';
      this.fetchedAt = 0;
      this.daily = [];
      this.hourly = [];
      this.indicesFor = '';
      this.indicesAt = 0;
      this.indices = [];
    }
    this.syncEffects();
    this.refresh();
  }

  set hass(value: Hass) {
    this._hass = value;
    this.refresh();
  }
  get hass() {
    return this._hass as Hass;
  }

  connectedCallback() {
    super.connectedCallback();
    this.syncEffects();
    this.observeHours();
    if (!this.timer) {
      this.timer = setInterval(() => {
        this.fetchedAt = 0;
        this.indicesAt = 0;
        this.refresh();
      }, FORECAST_TTL);
    }
    this.refresh();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.popup = undefined;
    this.popupFocus = '';
    this.hoursObserver?.disconnect();
    this.hoursObserver = undefined;
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.stopLighting();
  }

  getCardSize() {
    return 5;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  protected updated(_changed: PropertyValues) {
    this.observeHours();
    this.updateHourEdges();
    this.openPopupElement();
  }

  /** A <dialog> only enters the top layer (and paints) through showModal(). */
  private openPopupElement() {
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog.fact-dialog');
    if (!dialog || dialog.open) return;
    try {
      dialog.showModal();
    } catch {
      // Environments without modal dialog support still show it as an open box.
      dialog.setAttribute('open', '');
    }
    // Land focus on the dialog itself rather than on the close button, so opening
    // by mouse or tap does not paint a focus ring; Tab still reaches the controls.
    try {
      dialog.focus();
    } catch {
      // Focus is best-effort only.
    }
    if (this.popup === 'life' && this.popupFocus) {
      try {
        this.renderRoot.querySelector<HTMLElement>('dialog.fact-dialog .life-row.active')?.scrollIntoView({ block: 'nearest' });
      } catch {
        // Scrolling the highlighted row into view is a nicety only.
      }
    }
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this.config.entity) return nothing;
    const e = this.entity;
    const a = e?.attributes ?? {};
    const unit = a.temperature_unit || '°C';
    const now = new Date();
    const dark = this.isDark();
    const cond = conditionState(e?.state);
    const look = this.look(cond ?? '', now);
    const tempN = num(a.temperature);
    const tempText = tempN !== undefined ? `${Math.round(tempN)}°` : '–';
    const condText = cond ? this.conditionText(cond) : '';
    const days = this.forecastDays();
    const today = days[0];
    const highN = num(today?.temperature);
    const lowN = num(today?.templow);
    const rangeText =
      highN !== undefined && lowN !== undefined
        ? this.t('now.range', { high: Math.round(highN), low: Math.round(lowN) })
        : highN !== undefined
          ? this.t('now.high', { high: Math.round(highN) })
          : lowN !== undefined
            ? this.t('now.low', { low: Math.round(lowN) })
            : '';
    const backdrop = (BACKDROPS as readonly string[]).includes(this.config.backdrop ?? '') ? this.config.backdrop : undefined;
    const backdropStyle = backdrop === 'sky' ? this.skyVars() : backdrop === 'weather' ? this.weatherVars(cond ?? '') : {};
    const facts = this.factItems(a);
    const details = this.detailItems(a);
    const hours = this.upcomingHours(now);
    const life = featuredLife(this.indices);
    // Wide panels pin a few common lifestyle indices under the week list;
    // without any, the sunrise / sunset strip keeps that spot (and the sun
    // pills stay hidden).
    const sun = life.length ? [] : this.sunParts(a);
    const hasAside = life.length > 0 || sun.length > 0;
    const detailStyle = normalizeDetailsStyle(this.config.details_style);
    const capsules = detailStyle === 'capsules';
    const hasSide = days.length > 0 || hasAside;
    const classes = [
      'weather',
      dark ? 'dark' : 'light',
      capsules ? 'capsules' : detailStyle === 'auto' ? 'auto' : '',
      life.length ? 'has-life' : '',
      facts.length ? '' : 'no-facts',
      details.length ? '' : 'no-details',
      hours.length ? '' : 'no-hours',
      hasSide ? '' : 'no-side',
    ]
      .filter(Boolean)
      .join(' ');

    return html`
      ${backdrop
        ? html`<div class="card-backdrop ${backdrop} ${dark ? 'dark' : 'light'}" aria-hidden="true" style=${styleMap(backdropStyle)}></div>`
        : nothing}
      <article class=${classes} aria-label=${this.t('aria.weather', { temp: tempText, unit: unit.replace('°', ''), condition: condText })}>
        <div class="left">
          <button class="now" type="button" aria-label=${this.t('aria.openDetails')} @click=${this.openMoreInfo}>
            ${cond
              ? html`<span class="glyph" style=${styleMap({ '--tint': look.tint })}><ha-icon icon=${look.glyph}></ha-icon></span>`
              : nothing}
            <div class="reading">
              <span class="temp">${tempText}</span>
              ${condText ? html`<span class="cond">${condText}</span>` : nothing}
              ${rangeText ? html`<span class="range">${rangeText}</span>` : nothing}
            </div>
          </button>
          ${facts.length
            ? html`<div class="facts"
                @wheel=${this.onRowWheel}
                @pointerdown=${this.onRowPointerDown}
                @pointermove=${this.onRowPointerMove}
                @pointerup=${this.onRowPointerEnd}
                @pointercancel=${this.onRowPointerEnd}
              >${facts}</div>`
            : nothing}
          ${details.length ? this.renderDetails(details, capsules) : nothing}
          ${hours.length ? this.renderHours(hours) : nothing}
        </div>
        ${hasSide
          ? html`<div class="side">
              ${days.length ? this.renderDays(a, days) : nothing}
              ${hasAside ? this.renderAside(life, sun) : nothing}
            </div>`
          : nothing}
      </article>
      ${this.renderPopup(dark)}
    `;
  }

  // ---------------------------------------------------------------- rendering

  /** Sliding facts row: weather warning and the minutely precipitation briefing
   * first (both truncate into pills that open a detail popup), then wind (+
   * Beaufort scale), humidity, UV, wind gust, precipitation probability /
   * current amount, sunrise / sunset (narrow cards only; see CSS) and moon
   * phase — each only when the entity (or companion sensor) has usable data.
   * Null / non-numeric attributes are missing data, not zero. */
  private factItems(a: Record<string, any>): TemplateResult[] {
    const facts: TemplateResult[] = [];
    // Warning and briefing lead the row: long changing text worth reading first.
    const warning = this.warningInfo();
    if (warning) {
      facts.push(html`
        <button
          type="button"
          class="fact warn fact-open"
          title=${warning.title}
          aria-label=${`${this.t('facts.warnings')}: ${warning.label}`}
          style=${styleMap({ '--warn': warning.color })}
          @click=${() => this.openPopup('warning')}
        >
          <ha-icon icon="mdi:alert-decagram"></ha-icon>
          <span>${this.t('facts.warningsShort')}</span>
          <ha-icon class="fact-more" icon="mdi:chevron-right"></ha-icon>
        </button>`);
    }
    const briefing = this.briefingInfo();
    if (briefing) {
      facts.push(html`
        <button
          type="button"
          class="fact brief fact-open"
          title=${briefing.summary}
          aria-label=${`${this.t('facts.precipBrief')}: ${briefing.summary}`}
          @click=${() => this.openPopup('briefing')}
        >
          <ha-icon icon="mdi:message-text-clock"></ha-icon>
          <span>${this.t('facts.precipBriefShort')}</span>
          <ha-icon class="fact-more" icon="mdi:chevron-right"></ha-icon>
        </button>`);
    }
    const wind = num(a.wind_speed);
    if (wind !== undefined) {
      const bearing = num(a.wind_bearing);
      const unit = a.wind_speed_unit || 'km/h';
      const scaleAttr = num(a.wind_scale);
      const scale = scaleAttr !== undefined ? Math.round(scaleAttr) : beaufort(wind, unit);
      const scaleText = scale > 0 ? ` · ${this.t('facts.windScale', { scale })}` : '';
      facts.push(html`
        <span class="fact" title=${this.t('facts.wind')}>
          ${bearing !== undefined
            ? html`<ha-icon icon="mdi:navigation" style=${styleMap({ transform: `rotate(${bearing + 180}deg)` })}></ha-icon>`
            : html`<ha-icon icon="mdi:weather-windy"></ha-icon>`}
          <span>${Math.round(wind)} ${unit}${scaleText ? html`<small>${scaleText}</small>` : nothing}</span>
        </span>`);
    }
    const humidity = num(a.humidity);
    if (humidity !== undefined) {
      facts.push(html`
        <span class="fact" title=${this.t('facts.humidity')}>
          <ha-icon icon="mdi:water-percent"></ha-icon>
          <span>${Math.round(humidity)}%</span>
        </span>`);
    }
    const uv = num(a.uv_index);
    if (uv !== undefined) {
      facts.push(html`
        <span class="fact" title=${this.t('facts.uv')}>
          <ha-icon icon="mdi:sun-wireless-outline"></ha-icon>
          <span>UV ${Math.round(uv)}</span>
        </span>`);
    }
    const gust = num(a.wind_gust) ?? num(a.wind_gust_speed) ?? num(this.hourly[0]?.wind_gust_speed);
    if (gust !== undefined) {
      facts.push(html`
        <span class="fact" title=${this.t('facts.gust')}>
          <ha-icon icon="mdi:weather-windy"></ha-icon>
          <span>${Math.round(gust)} ${a.wind_speed_unit || 'km/h'}</span>
        </span>`);
    }
    const precip = num(a.precip_probability) ?? num(this.daily[0]?.precipitation_probability);
    if (precip !== undefined) {
      facts.push(html`
        <span class="fact" title=${this.t('facts.precip')}>
          <ha-icon icon="mdi:weather-rainy"></ha-icon>
          <span>${Math.round(precip)}%</span>
        </span>`);
    }
    // Current precipitation amount (mm), or the current hour's forecast amount; dry/missing stays hidden.
    const amount = num(a.precip);
    const forecastAmount = num(this.hourly[0]?.precipitation);
    const intensity = num(a.precip_intensity);
    let precipAmount: number | undefined;
    let precipUnit = '';
    if (amount !== undefined && amount > 0) {
      precipAmount = amount;
      precipUnit = a.precipitation_unit || 'mm';
    } else if (forecastAmount !== undefined && forecastAmount > 0) {
      precipAmount = forecastAmount;
      precipUnit = a.precipitation_unit || 'mm';
    } else if (intensity !== undefined && intensity > 0) {
      precipAmount = intensity;
      precipUnit = 'mm/h';
    }
    if (precipAmount !== undefined) {
      facts.push(html`
        <span class="fact" title=${this.t('facts.precipAmount')}>
          <ha-icon icon="mdi:weather-pouring"></ha-icon>
          <span>${compactNumber(precipAmount)} ${precipUnit}</span>
        </span>`);
    }
    // Sunrise / sunset only on vertical cards (the wide layout already shows the sun strip).
    const sunrise = clockText(a.sunrise ?? this.daily[0]?.sunrise);
    if (sunrise) {
      facts.push(html`
        <span class="fact fact-sun" title=${this.t('facts.sunrise')}>
          <ha-icon icon="mdi:weather-sunset-up"></ha-icon>
          <span>${sunrise}</span>
        </span>`);
    }
    const sunset = clockText(a.sunset ?? this.daily[0]?.sunset);
    if (sunset) {
      facts.push(html`
        <span class="fact fact-sun" title=${this.t('facts.sunset')}>
          <ha-icon icon="mdi:weather-sunset-down"></ha-icon>
          <span>${sunset}</span>
        </span>`);
    }
    const moonPhase = String(a.moon_phase ?? this.daily[0]?.moon_phase ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');
    const moon = MOON_PHASES[moonPhase];
    if (moon) {
      facts.push(html`
        <span class="fact" title=${this.t('facts.moon')}>
          <ha-icon icon=${moon.icon}></ha-icon>
          <span>${this.t(moon.key)}</span>
        </span>`);
    }
    return facts;
  }

  /** Active weather warning from the companion warning sensor (qweather_pro: "气象预警"), if any. */
  private warningInfo(): WarningInfo | undefined {
    const hass = this._hass;
    const id = resolveCompanionEntity(this.config.entity, hass, ['weather_warnings', 'warnings', 'warning_info']);
    const state = id ? hass?.states[id] : undefined;
    if (!state) return undefined;
    const text = String(state.state ?? '').trim();
    if (WARNING_NONE.has(text.toLowerCase()) || WARNING_NONE.has(text)) return undefined;
    const a = state.attributes ?? {};
    const label = cleanText(a.title ?? text) || text;
    const body = cleanText(a.text);
    return {
      label,
      title: body ? `${label} — ${body}` : label,
      color: WARNING_COLORS[String(a.color ?? '').toLowerCase()] ?? WARNING_LEVEL_COLORS[String(a.level ?? '').toLowerCase()] ?? '#f97316',
      text: body || undefined,
      instruction: cleanText(a.instruction) || undefined,
      sender: cleanText(a.sender) || undefined,
      issued: cleanText(a.issued) || undefined,
      typeName: cleanText(a.type_name) || undefined,
    };
  }

  /** Minutely precipitation briefing from the companion forecast sensor
   * (qweather_pro: "降水简报" — the state is the summary and its time-keyed
   * "HH:MM": "0.12 mm" attributes are the next two hours in 5-minute steps). */
  private briefingInfo(): BriefingInfo | undefined {
    const hass = this._hass;
    const id = resolveCompanionEntity(this.config.entity, hass, ['precipitation_forecast', 'precipitation_summary']);
    const state = id ? hass?.states[id] : undefined;
    if (!state) return undefined;
    const summary = cleanText(state.state);
    if (!summary || WARNING_NONE.has(summary.toLowerCase()) || WARNING_NONE.has(summary)) return undefined;
    const series: BriefingPoint[] = [];
    let unit = 'mm';
    // Insertion order is chronological; only "HH:MM" reading attributes qualify.
    for (const [key, raw] of Object.entries(state.attributes ?? {})) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(key)) continue;
      const value = num(raw);
      if (value === undefined || value < 0) continue;
      const text = cleanText(raw);
      const suffix = text.replace(/^[+-]?\d+(?:\.\d+)?\s*/, '').trim();
      if (suffix) unit = suffix;
      series.push({ time: key, value, text: text || `${value} ${unit}` });
    }
    // Hide the pill when the next two hours carry no precipitation at all:
    // an all-zero series, or (without readings) a summary that says so.
    const wet = series.length ? series.some((point) => point.value > 0) : !NO_PRECIP_RE.test(summary);
    if (!wet) return undefined;
    return { summary, series, unit };
  }

  // ---------------------------------------------------------------- detail popup

  private openPopup = (kind: 'warning' | 'briefing' | 'life', focusType = '') => {
    if (this.suppressRowClick) return;
    this.popup = kind;
    this.popupFocus = kind === 'life' ? focusType : '';
    this.requestUpdate();
  };

  private closePopup = () => {
    if (!this.popup) return;
    this.popup = undefined;
    this.popupFocus = '';
    this.requestUpdate();
  };

  /** Clicks on the dimmed backdrop target the <dialog> itself; its content does not. */
  private onDialogClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) this.closePopup();
  };

  /** Format a companion sensor timestamp ("2026-12-18T13:29+08:00") in the card language. */
  private formatIssued(raw?: string): string {
    if (!raw) return '';
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return raw;
    try {
      return new Intl.DateTimeFormat(this.locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
    } catch {
      return raw;
    }
  }

  /** Detail popup for the two long-text pills: full warning (with safety
   * instructions) or the briefing plus its next-two-hour 5-minute bars. */
  private renderPopup(dark: boolean) {
    if (!this.popup) return nothing;
    if (this.popup === 'warning') {
      const warning = this.warningInfo();
      if (!warning) return nothing;
      const meta: [string, string][] = [];
      if (warning.sender) meta.push([this.t('dialog.sender'), warning.sender]);
      const issued = this.formatIssued(warning.issued);
      if (issued) meta.push([this.t('dialog.issued'), issued]);
      return html`
        <dialog
          class="fact-dialog ${dark ? 'dark' : 'light'}"
          tabindex="-1"
          aria-label=${this.t('dialog.warning')}
          @click=${this.onDialogClick}
          @close=${this.closePopup}
        >
          <div class="sheet">
            <div class="sheet-head">
              <span class="sheet-glyph" style=${styleMap({ '--accent': warning.color })}>
                <ha-icon icon="mdi:alert-decagram"></ha-icon>
              </span>
              <div class="sheet-titles">
                <h3 class="sheet-title">${warning.label}</h3>
                ${warning.typeName ? html`<p class="sheet-sub">${warning.typeName}</p>` : nothing}
              </div>
              <button type="button" class="sheet-close" aria-label=${this.t('dialog.close')} @click=${this.closePopup}>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
            ${meta.length
              ? html`<div class="sheet-meta">
                  ${meta.map(([k, v]) => html`<span class="sheet-meta-item"><span class="k">${k}</span><span class="v">${v}</span></span>`)}
                </div>`
              : nothing}
            ${warning.text ? html`<p class="sheet-text">${warning.text}</p>` : nothing}
            ${warning.instruction
              ? html`<section class="sheet-section">
                  <h4>${this.t('dialog.instruction')}</h4>
                  <p class="sheet-text">${warning.instruction}</p>
                </section>`
              : nothing}
          </div>
        </dialog>`;
    }
    if (this.popup === 'life') {
      const list = this.indices;
      if (!list.length) return nothing;
      return html`
        <dialog
          class="fact-dialog ${dark ? 'dark' : 'light'}"
          tabindex="-1"
          aria-label=${this.t('dialog.life')}
          @click=${this.onDialogClick}
          @close=${this.closePopup}
        >
          <div class="sheet">
            <div class="sheet-head">
              <span class="sheet-glyph">
                <ha-icon icon="mdi:heart-pulse"></ha-icon>
              </span>
              <div class="sheet-titles">
                <h3 class="sheet-title">${this.t('dialog.life')}</h3>
              </div>
              <button type="button" class="sheet-close" aria-label=${this.t('dialog.close')} @click=${this.closePopup}>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
            <div class="life-list">
              ${list.map(
                (item) => html`
                  <section class="life-row${item.type && item.type === this.popupFocus ? ' active' : ''}" data-type=${item.type}>
                    <div class="life-row-head">
                      <ha-icon icon=${LIFE_ICONS[item.type] ?? 'mdi:heart-pulse'}></ha-icon>
                      <span class="life-name">${item.title}</span>
                      ${item.brf ? html`<span class="life-badge">${item.brf}</span>` : nothing}
                    </div>
                    ${item.text ? html`<p class="life-desc">${item.text}</p>` : nothing}
                  </section>`,
              )}
            </div>
          </div>
        </dialog>`;
    }
    const briefing = this.briefingInfo();
    if (!briefing) return nothing;
    const { series } = briefing;
    const max = series.reduce((m, point) => Math.max(m, point.value), 0);
    const peak = series.reduce<BriefingPoint | undefined>((best, point) => (!best || point.value > best.value ? point : best), undefined);
    const mid = series.length > 2 ? series[Math.floor(series.length / 2)] : undefined;
    return html`
      <dialog
        class="fact-dialog ${dark ? 'dark' : 'light'}"
        tabindex="-1"
        aria-label=${this.t('dialog.briefing')}
        @click=${this.onDialogClick}
        @close=${this.closePopup}
      >
        <div class="sheet">
          <div class="sheet-head">
            <span class="sheet-glyph">
              <ha-icon icon="mdi:message-text-clock"></ha-icon>
            </span>
            <div class="sheet-titles">
              <h3 class="sheet-title">${this.t('dialog.briefing')}</h3>
              ${series.length ? html`<p class="sheet-sub">${this.t('dialog.next2h')}</p>` : nothing}
            </div>
            <button type="button" class="sheet-close" aria-label=${this.t('dialog.close')} @click=${this.closePopup}>
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <p class="sheet-summary">${briefing.summary}</p>
          ${series.length
            ? html`<div class="sheet-chart-wrap">
                <div class="sheet-chart" role="img" aria-label=${`${this.t('dialog.next2h')}: ${briefing.summary}`}>
                  ${series.map((point) => {
                    const pct = max > 0 ? Math.round((point.value / max) * 100) : 0;
                    return html`<span class="sheet-bar-col" title=${`${point.time} · ${point.text}`}>
                      <span class="sheet-bar${point.value > 0 ? '' : ' zero'}" style=${styleMap({ height: point.value > 0 ? `${Math.max(8, pct)}%` : '2px' })}></span>
                    </span>`;
                  })}
                </div>
                <div class="sheet-axis">
                  <span>${series[0].time}</span>
                  ${mid ? html`<span>${mid.time}</span>` : nothing}
                  <span>${series[series.length - 1].time}</span>
                </div>
                ${peak && peak.value > 0
                  ? html`<p class="sheet-note">${this.t('dialog.peak', { time: peak.time, value: peak.text })}</p>`
                  : nothing}
              </div>`
            : nothing}
        </div>
      </dialog>`;
  }

  /** Extra conditions (air quality, feels like, pressure, visibility — plus dew point
   * and cloud cover as fillers): each only when present. `tiles` renders them as
   * 2×2 detail tiles at every width; `capsules` renders compact icon + value pills
   * beside the temperature instead; `auto` keeps tiles on wide cards and switches
   * to capsules at the ≤640px vertical breakpoint (see standalone.css). */
  private detailItems(a: Record<string, any>): DetailItem[] {
    const items: DetailItem[] = [];
    const aqi = this.airQuality();
    if (aqi) {
      const band = aqiBand(aqi.value);
      const title = [`AQI ${Math.round(aqi.value)}`, aqi.level, aqi.pm25 !== undefined ? `PM2.5 ${aqi.pm25}` : '']
        .filter(Boolean)
        .join(' · ');
      items.push({
        key: 'aqi',
        icon: 'mdi:air-filter',
        label: this.t('details.aqi'),
        title,
        value: String(Math.round(aqi.value)),
        level: aqi.level || undefined,
        color: band.color,
        pct: Math.max(0, Math.min(100, (aqi.value / 300) * 100)),
      });
    }
    const feels = num(a.apparent_temperature) ?? num(a.feels_like);
    if (feels !== undefined) {
      const label = this.t('details.feels');
      items.push({ key: 'feels', icon: 'mdi:thermometer', label, title: label, value: `${Math.round(feels)}°` });
    }
    const pressure = num(a.pressure);
    if (pressure !== undefined) {
      const label = this.t('details.pressure');
      items.push({ key: 'pressure', icon: 'mdi:gauge', label, title: label, value: String(Math.round(pressure)), unit: a.pressure_unit || 'hPa' });
    }
    const visibility = num(a.visibility);
    if (visibility !== undefined) {
      const label = this.t('details.visibility');
      items.push({ key: 'visibility', icon: 'mdi:eye-outline', label, title: label, value: compactNumber(visibility), unit: a.visibility_unit || 'km' });
    }
    if (items.length < 4) {
      const dew = num(a.dew_point);
      if (dew !== undefined) {
        const label = this.t('details.dew');
        items.push({ key: 'dew', icon: 'mdi:water-outline', label, title: label, value: `${Math.round(dew)}°` });
      }
    }
    if (items.length < 4) {
      const cloud = num(a.cloud_coverage);
      if (cloud !== undefined) {
        const label = this.t('details.cloud');
        items.push({ key: 'cloud', icon: 'mdi:cloud-outline', label, title: label, value: String(Math.round(cloud)), unit: '%' });
      }
    }
    return items.slice(0, 4);
  }

  /** Extra conditions as 2×2 tiles — or compact icon + value capsules when
   * `details_style: capsules` is configured (or `auto` on a narrow card; the CSS
   * decides those via the `.weather.auto` class). The caller renders nothing for an empty list. */
  private renderDetails(items: DetailItem[], capsules: boolean) {
    return html`
      <div class="details${capsules ? ' capsules' : ''}" aria-label=${this.t('aria.moreConditions')}>
        ${items.map((item) =>
          item.key === 'aqi'
            ? html`
                <div class="detail aqi" title=${item.title} style=${styleMap({ '--aqi': item.color ?? '' })}>
                  <span class="dlabel"><ha-icon icon=${item.icon}></ha-icon><span>${item.label}</span></span>
                  <span class="dval">
                    <span>${item.value}</span>
                    ${item.level ? html`<span class="aqi-level">${item.level}</span>` : nothing}
                  </span>
                  <span class="aqi-bar" aria-hidden="true"><span class="aqi-dot" style=${styleMap({ left: `${item.pct}%` })}></span></span>
                </div>`
            : this.detailTile(item.icon, item.label, item.value, item.unit),
        )}
      </div>`;
  }

  private detailTile(icon: string, label: string, value: string, unit?: string) {
    return html`
      <div class="detail" title=${label}>
        <span class="dlabel"><ha-icon icon=${icon}></ha-icon><span>${label}</span></span>
        <span class="dval">${value}${unit ? html`<small>${unit}</small>` : nothing}</span>
      </div>`;
  }

  /** Air-quality sensor: explicit config, else the companion entity integrations such as
   * qweather_pro create next to the weather entity (`sensor.<base>_air_quality`). */
  private airQuality(): { value: number; level?: string; pm25?: number } | undefined {
    const hass = this._hass;
    if (!hass) return undefined;
    const id = resolveAirQualityEntity(this.config.entity, this.config.air_quality_entity, hass);
    const state = id ? hass.states[id] : undefined;
    if (!state) return undefined;
    const a = state.attributes ?? {};
    const text = String(state.state ?? '').trim();
    if (text.toLowerCase() === 'unavailable' || text.toLowerCase() === 'unknown') return undefined;
    const value = num(a.aqi_value) ?? num(a.aqi) ?? num(a.aqi_index) ?? num(text);
    if (value === undefined) return undefined;
    let level = '';
    if (text && !Number.isFinite(Number(text))) {
      // The integration's own label (qweather_pro reports 优/良/…): re-label it in the card language.
      const key = AQI_LABELS[text] ?? AQI_LABELS[text.toLowerCase()];
      level = key ? this.t(key) : text;
    } else {
      const lvl = num(a.aqi_level);
      level = lvl !== undefined && Number.isInteger(lvl) && lvl >= 1 && lvl <= 6
        ? this.t(AQI_LEVEL_KEYS[lvl - 1])
        : this.t(aqiBand(value).labelKey);
    }
    const pm25 = num(a.pm2p5) ?? num(a.pm25) ?? num(a.pm2_5);
    return { value, level, pm25 };
  }

  /** Upcoming hourly entries with a usable timestamp (now plus the next 9). */
  private upcomingHours(now: Date): Forecast[] {
    const since = now.getTime() - 30 * 60000;
    return this.hourly
      .filter((h) => {
        const t = new Date(h.datetime).getTime();
        return Number.isFinite(t) && t > since;
      })
      .slice(0, 10);
  }

  /** Days with a usable timestamp; entries missing values keep their row but hide the missing bits. */
  private forecastDays(): Forecast[] {
    return this.daily.filter((d) => Number.isFinite(new Date(d.datetime).getTime())).slice(0, 6);
  }

  /** Hours: horizontally scrollable strip with fading edges. */
  private renderHours(upcoming: Forecast[]) {
    const hourFmt = new Intl.DateTimeFormat(this.locale, { hour: '2-digit' });
    return html`
      <div class="hours" aria-label=${this.t('aria.nextHours')}
        @scroll=${this.updateHourEdges}
        @wheel=${this.onRowWheel}
        @pointerdown=${this.onRowPointerDown}
        @pointermove=${this.onRowPointerMove}
        @pointerup=${this.onRowPointerEnd}
        @pointercancel=${this.onRowPointerEnd}
      >
        ${upcoming.map((h, i) => {
          const when = new Date(h.datetime);
          const cond = conditionState(h.condition);
          const l = cond ? this.look(cond, when) : undefined;
          const p = num(h.precipitation);
          const rain = p !== undefined && p >= 0.2 ? p.toFixed(1) : '';
          const temp = num(h.temperature);
          return html`
            <div class="hour">
              <span class="htime">${i === 0 ? this.t('common.now') : hourFmt.format(when)}</span>
              <span class="hglyph" style=${styleMap(l ? { '--tint': l.tint } : {})}>${l ? html`<ha-icon icon=${l.glyph}></ha-icon>` : nothing}</span>
              <span class="rain">${rain}</span>
              <span class="htemp">${temp === undefined ? '–' : `${Math.round(temp)}°`}</span>
            </div>`;
        })}
      </div>`;
  }

  /** Days: one shared min..max scale across the days that actually report temperatures. */
  private renderDays(a: Record<string, any>, days: Forecast[]) {
    const lows = days.map((d) => num(d.templow)).filter((v): v is number => v !== undefined);
    const highs = days.map((d) => num(d.temperature)).filter((v): v is number => v !== undefined);
    const temps = [...lows, ...highs];
    const lo = temps.length ? Math.min(...temps) : 0;
    const hi = temps.length ? Math.max(...temps) : 0;
    const span = Math.max(1, hi - lo);
    const dayFmt = new Intl.DateTimeFormat(this.locale, { weekday: 'short' });
    const current = num(a.temperature);
    return html`
      <div class="days" aria-label=${this.t('aria.nextDays')}>
        ${days.map((d, i) => {
          const when = new Date(d.datetime);
          const noon = new Date(when);
          noon.setHours(12);
          const cond = conditionState(d.condition);
          const l = cond ? this.look(cond, noon) : undefined;
          const low = num(d.templow);
          const high = num(d.temperature);
          const hasBar = low !== undefined && high !== undefined && temps.length > 0;
          const fillStyle = hasBar
            ? {
                left: `${((low - lo) / span) * 100}%`,
                right: `${100 - ((high - lo) / span) * 100}%`,
                background: `linear-gradient(90deg, ${tempColor(low)}, ${tempColor(high)})`,
              }
            : undefined;
          const p = num(d.precipitation);
          const rain = p !== undefined && p >= 0.5 ? `${Math.round(p)} mm` : '';
          const showDot = i === 0 && current !== undefined && hasBar;
          return html`
            <div class="day">
              <span class="dname">${i === 0 ? this.t('common.today') : dayFmt.format(when)}</span>
              <span class="dglyph" style=${styleMap(l ? { '--tint': l.tint } : {})}>${l ? html`<ha-icon icon=${l.glyph}></ha-icon>` : nothing}</span>
              <span class="drain">${rain}</span>
              <span class="dlow">${low === undefined ? '–' : `${Math.round(low)}°`}</span>
              <span class="bar">
                ${fillStyle ? html`<span class="fill" style=${styleMap(fillStyle)}></span>` : nothing}
                ${showDot
                  ? html`<span class="dot" style=${styleMap({ left: `${Math.max(0, Math.min(100, ((current - lo) / span) * 100))}%` })} title=${this.t('aria.nowDot', { temp: `${Math.round(current)}°` })}></span>`
                  : nothing}
              </span>
              <span class="dhigh">${high === undefined ? '–' : `${Math.round(high)}°`}</span>
            </div>`;
        })}
      </div>`;
  }

  /** Wide-card sidebar parts under the week list: sunrise / sunset / daylight strip.
   * Each part only when the value is usable; the whole strip is hidden on vertical cards via CSS. */
  private sunParts(a: Record<string, any>): TemplateResult[] {
    const today = this.daily[0];
    const sunrise = clockText(a.sunrise ?? today?.sunrise);
    const sunset = clockText(a.sunset ?? today?.sunset);
    const sun: TemplateResult[] = [];
    if (sunrise) {
      sun.push(html`
        <span class="sunit" title=${this.t('aside.sunrise')}>
          <span class="slabel"><ha-icon icon="mdi:weather-sunset-up"></ha-icon><span>${this.t('aside.sunrise')}</span></span>
          <span class="sval">${sunrise}</span>
        </span>`);
    }
    if (sunset) {
      sun.push(html`
        <span class="sunit" title=${this.t('aside.sunset')}>
          <span class="slabel"><ha-icon icon="mdi:weather-sunset-down"></ha-icon><span>${this.t('aside.sunset')}</span></span>
          <span class="sval">${sunset}</span>
        </span>`);
    }
    const riseMin = clockMinutes(sunrise);
    const setMin = clockMinutes(sunset);
    if (riseMin !== undefined && setMin !== undefined) {
      const len = (setMin - riseMin + 1440) % 1440;
      sun.push(html`
        <span class="sunit" title=${this.t('aside.daylight')}>
          <span class="slabel"><ha-icon icon="mdi:weather-sunny"></ha-icon><span>${this.t('aside.daylight')}</span></span>
          <span class="sval">${this.t('aside.daylightValue', { h: Math.floor(len / 60), m: String(len % 60).padStart(2, '0') })}</span>
        </span>`);
    }
    return sun;
  }

  /** Wide-card sidebar footer: a fixed row of common lifestyle indices (each
   * opens the full index list) or, when there are none, the sun strip. */
  private renderAside(life: LifeIndex[], sun: TemplateResult[]) {
    if (life.length) {
      return html`
        <div class="aside">
          <div class="life" aria-label=${this.t('aria.lifeIndices')}>
            ${life.map((item) => {
              const label = `${item.title}${item.brf ? ` · ${item.brf}` : ''}`;
              return html`
                <button type="button" class="life-chip" title=${label} aria-label=${label} @click=${() => this.openPopup('life', item.type)}>
                  <ha-icon icon=${LIFE_ICONS[item.type] ?? 'mdi:heart-pulse'}></ha-icon>
                  <span class="life-chip-text">
                    <span class="life-chip-title">${lifeShortTitle(item.title)}</span>
                    ${item.brf ? html`<span class="life-chip-brf">${item.brf}</span>` : nothing}
                  </span>
                </button>`;
            })}
          </div>
        </div>`;
    }
    return html`
      <div class="aside">
        <div class="sun">${sun}</div>
      </div>`;
  }

  // ---------------------------------------------------------------- data

  private get entity(): Entity | undefined {
    return this._hass?.states[this.config.entity];
  }

  private get locale() {
    return this._hass?.locale?.language || navigator.language || 'en';
  }

  private t(key: string, params?: Record<string, string | number>) {
    return tr(this.locale, key, params);
  }

  /** Localised condition label; unknown states fall back to the raw state text. */
  private conditionText(condition: string) {
    const key = `conditions.${condition}`;
    return condition && hasMessage(key) ? this.t(key) : condition.replace(/-/g, ' ');
  }

  private look(condition = '', when = new Date()) {
    const [day, night, tint] = LOOK[condition] ?? ['mdi:weather-cloudy', 'mdi:weather-cloudy', '#9aa7b9'];
    return { glyph: isNight(when) ? night : day, tint };
  }

  private isDark() {
    const mode = this.config.appearance ?? 'auto';
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    const theme = this._hass?.themes?.darkMode;
    if (typeof theme === 'boolean') return theme;
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private skyVars() {
    const c = skyFor(new Date().getHours());
    return { '--c0': c[0], '--c1': c[1], '--c2': c[2], '--c3': c[3], '--c4': c[4] };
  }

  /** Weather-adaptive palette: follows the entity's condition and shifts to the night set after dark. */
  private weatherVars(condition: string) {
    const now = new Date();
    const night = isNight(now) || this.isDark() || condition === 'clear-night';
    const family = weatherFamily(condition);
    const c = family ? WEATHER_LOOK[family][night ? 'night' : 'day'] : skyFor(now.getHours());
    return { '--c0': c[0], '--c1': c[1], '--c2': c[2], '--c3': c[3], '--c4': c[4] };
  }

  private refresh() {
    if (this.config.entity) {
      void this.fetchForecasts();
      void this.fetchIndices();
    }
    this.requestUpdate();
  }

  /** Lifestyle indices (穿衣 / 洗车 / 运动 …) from qweather_pro's `get_weather`
   * service; other weather integrations simply fail the call and stay without
   * the block. Cached like forecasts and reset when the entity changes. */
  private async fetchIndices() {
    const hass = this._hass;
    const e = this.entity;
    if (!e || !hass?.callWS) return;
    const entityId = this.config.entity;
    if (this.indicesFor === entityId && Date.now() - this.indicesAt < FORECAST_TTL) return;
    this.indicesFor = entityId;
    this.indicesAt = Date.now();
    let items: LifeIndex[] = [];
    try {
      const r = await hass.callWS({
        type: 'call_service',
        domain: 'qweather_pro',
        service: 'get_weather',
        service_data: { keys: ['indices'] },
        target: { entity_id: entityId },
        return_response: true,
      });
      if (this.config.entity !== entityId) return;
      const payload = r?.response ?? r;
      const raw = Array.isArray(payload?.indices) ? payload.indices : [];
      items = raw
        .map((x: any): LifeIndex | undefined => {
          const title = cleanText(x?.title_cn ?? x?.title ?? x?.name);
          const brf = cleanText(x?.brf ?? x?.category);
          const text = cleanText(x?.txt ?? x?.text);
          if (!title || (!brf && !text)) return undefined;
          return { type: cleanText(x?.type).toLowerCase(), title, brf, text: text || undefined };
        })
        .filter((x: LifeIndex | undefined): x is LifeIndex => !!x);
    } catch {
      if (this.config.entity !== entityId) return;
    }
    this.indices = items;
    this.requestUpdate();
  }

  private async fetchForecasts() {
    const e = this.entity;
    const hass = this._hass;
    if (!e || !hass?.callWS) return;
    const key = `${this.config.entity}|${e.last_changed ?? ''}`;
    if (this.fetchedFor === key && Date.now() - this.fetchedAt < FORECAST_TTL) return;
    const entityId = this.config.entity;
    this.fetchedFor = key;
    this.fetchedAt = Date.now();
    const get = async (type: 'daily' | 'hourly') => {
      try {
        const r = await hass.callWS!({ type: 'call_service', domain: 'weather', service: 'get_forecasts', service_data: { type }, target: { entity_id: entityId }, return_response: true });
        return (r?.response?.[entityId]?.forecast ?? []) as Forecast[];
      } catch {
        return [];
      }
    };
    const [daily, hourly] = await Promise.all([get('daily'), get('hourly')]);
    // The entity may have changed while the forecast call was in flight.
    if (this.config.entity !== entityId) return;
    this.daily = daily;
    this.hourly = hourly;
    this.requestUpdate();
  }

  // ---------------------------------------------------------------- horizontal strip mouse scrolling

  /** Desktop mice: vertical wheel over a sideways-scrolling strip (facts, hours)
   * scrolls it sideways while it overflows, and gives the page back at either end.
   * Trackpad swipes keep native handling. */
  private onRowWheel = (e: WheelEvent) => {
    const row = e.currentTarget as HTMLElement;
    const max = row.scrollWidth - row.clientWidth;
    if (max <= 0 || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? row.clientWidth : 1;
    const before = row.scrollLeft;
    const next = Math.max(0, Math.min(max, before + e.deltaY * unit));
    if (next === before) return;
    e.preventDefault();
    row.scrollLeft = next;
  };

  /** Mouse drags scroll a strip like a touch swipe (touch keeps native panning). */
  private onRowPointerDown = (e: PointerEvent) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.button !== 0) return;
    const row = e.currentTarget as HTMLElement;
    if (row.scrollWidth <= row.clientWidth) return;
    this.rowDrag = { row, x: e.clientX, left: row.scrollLeft, moved: false };
  };

  private onRowPointerMove = (e: PointerEvent) => {
    const drag = this.rowDrag;
    if (!drag || drag.row !== e.currentTarget) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) <= 4) return;
      drag.moved = true;
      drag.row.classList.add('dragging');
      if (typeof drag.row.setPointerCapture === 'function') {
        try {
          drag.row.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone; the drag still works while it stays over the row.
        }
      }
    }
    e.preventDefault();
    drag.row.scrollLeft = drag.left - dx;
  };

  private onRowPointerEnd = (e: PointerEvent) => {
    const drag = this.rowDrag;
    if (!drag || drag.row !== e.currentTarget) return;
    if (drag.moved) {
      if (typeof drag.row.releasePointerCapture === 'function') {
        try {
          drag.row.releasePointerCapture(e.pointerId);
        } catch {
          // Capture was already released (or never granted).
        }
      }
      drag.row.classList.remove('dragging');
      // A drag ends with a click on whichever pill is under the pointer; swallow it.
      this.suppressRowClick = true;
      setTimeout(() => {
        this.suppressRowClick = false;
      }, 0);
    }
    this.rowDrag = undefined;
  };

  // ---------------------------------------------------------------- hours scroll edges

  /** More hours than fit: fade the edge they continue past, so the strip reads as scrollable, not cut off. */
  private updateHourEdges = () => {
    const hours = this.renderRoot.querySelector<HTMLElement>('.hours');
    if (!hours) return;
    const max = hours.scrollWidth - hours.clientWidth;
    const rtl = getComputedStyle(hours).direction === 'rtl';
    const offset = rtl ? max + hours.scrollLeft : hours.scrollLeft;
    const left = offset > 2;
    const right = max - offset > 2;
    if (left || right) hours.setAttribute('data-more', left ? (right ? 'left right' : 'left') : 'right');
    else if (hours.hasAttribute('data-more')) hours.removeAttribute('data-more');
  };

  private observeHours() {
    const hours = this.renderRoot.querySelector<HTMLElement>('.hours');
    if (!this.isConnected || !hours || this.hoursObserver || typeof ResizeObserver === 'undefined') return;
    this.hoursObserver = new ResizeObserver(this.updateHourEdges);
    this.hoursObserver.observe(hours);
  }

  // ---------------------------------------------------------------- actions & effects

  private openMoreInfo = () => {
    const id = this.config.entity;
    if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true }));
  };

  /** `effects: reduced` is reflected on the host so glass.css's :host([effects="reduced"]) rules apply, as in the original. */
  private syncEffects() {
    const reduced = this.config.effects === 'reduced';
    this.setAttribute('effects', reduced ? 'reduced' : 'full');
    if (reduced) this.stopLighting();
    else if (this.isConnected) this.startLighting();
  }

  private startLighting() {
    if (this.lighting || this.config.effects === 'reduced') return;
    this.lighting = new Lighting(this);
    this.lighting.setPanels([this]);
    if (!this.lightTimer) this.lightTimer = setInterval(() => this.lighting?.rest(), 15000);
  }

  private stopLighting() {
    this.lighting?.destroy();
    this.lighting = undefined;
    if (this.lightTimer) clearInterval(this.lightTimer);
    this.lightTimer = undefined;
  }
}
