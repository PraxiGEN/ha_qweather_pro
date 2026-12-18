import { LitElement, html } from 'lit';
import type { Hass } from './types';
import { normalizeDetailsStyle, type WeatherConfig } from './flatwhite-weather-card';
import { hasMessage, tr } from './i18n';
import { resolveAirQualityEntity } from './air-quality';

/** Visual editor for the weather card, built on Home Assistant's ha-form (like core cards). */
export class FlatwhiteWeatherCardEditor extends LitElement {
  private _hass?: Hass;
  private _config: WeatherConfig = { entity: '' };

  set hass(value: Hass) {
    this._hass = value;
    this.requestUpdate();
  }
  get hass() {
    return this._hass as Hass;
  }

  setConfig(config: WeatherConfig) {
    this._config = { ...config };
    this.requestUpdate();
  }

  private get locale() {
    return this._hass?.locale?.language || navigator.language || 'en';
  }

  private t(key: string) {
    return tr(this.locale, key);
  }

  /** The companion sensor the card picks automatically when no sensor is configured. */
  private autoAirQuality() {
    return resolveAirQualityEntity(this._config.entity, undefined, this._hass);
  }

  private data() {
    return {
      entity: this._config.entity,
      // Show the auto-detected sensor too, so the field never looks empty while the card uses one.
      air_quality_entity: this._config.air_quality_entity ?? this.autoAirQuality() ?? '',
      details_style: normalizeDetailsStyle(this._config.details_style),
      appearance: this._config.appearance ?? 'auto',
      backdrop: this._config.backdrop ?? 'none',
      effects: this._config.effects ?? 'full',
    };
  }

  private computeLabel = (schema: { name?: string }) => {
    const key = `editor.${schema.name ?? ''}`;
    return hasMessage(key) ? this.t(key) : schema.name ?? '';
  };

  /** Built per render so option labels follow the current HA language. */
  private schema() {
    return [
      { name: 'entity', required: true, selector: { entity: { domain: 'weather' } } },
      { name: 'air_quality_entity', selector: { entity: { domain: 'sensor' } } },
      {
        name: 'details_style',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'auto', label: this.t('editor.details_style.auto') },
              { value: 'tiles', label: this.t('editor.details_style.tiles') },
              { value: 'capsules', label: this.t('editor.details_style.capsules') },
            ],
          },
        },
      },
      {
        name: 'appearance',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'auto', label: this.t('editor.appearance.auto') },
              { value: 'light', label: this.t('editor.appearance.light') },
              { value: 'dark', label: this.t('editor.appearance.dark') },
            ],
          },
        },
      },
      {
        name: 'backdrop',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'none', label: this.t('editor.backdrop.none') },
              { value: 'stone', label: this.t('editor.backdrop.stone') },
              { value: 'coffee', label: this.t('editor.backdrop.coffee') },
              { value: 'sky', label: this.t('editor.backdrop.sky') },
              { value: 'weather', label: this.t('editor.backdrop.weather') },
            ],
          },
        },
      },
      {
        name: 'effects',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'full', label: this.t('editor.effects.full') },
              { value: 'reduced', label: this.t('editor.effects.reduced') },
            ],
          },
        },
      },
    ];
  }

  private valueChanged = (ev: CustomEvent<{ value: Record<string, unknown> }>) => {
    ev.stopPropagation();
    const value = { ...this.data(), ...ev.detail.value };
    // Keep every key the dashboard handed us: dropping `type` (or `grid_options`
    // etc.) makes Home Assistant crash its card preview with
    // "Cannot read properties of undefined (reading 'startsWith')".
    const config: WeatherConfig = { ...this._config, entity: String(value.entity ?? '') };
    const pickedAqi = value.air_quality_entity ? String(value.air_quality_entity) : '';
    // Keep an explicit pick, but do not freeze the auto-detected sensor into the config:
    // it was only displayed so the field reflects what the card uses.
    if (pickedAqi && (this._config.air_quality_entity || pickedAqi !== this.autoAirQuality())) config.air_quality_entity = pickedAqi;
    else delete config.air_quality_entity;
    if (value.details_style && value.details_style !== 'auto') config.details_style = value.details_style as WeatherConfig['details_style'];
    else delete config.details_style;
    if (value.appearance && value.appearance !== 'auto') config.appearance = value.appearance as WeatherConfig['appearance'];
    else delete config.appearance;
    if (value.backdrop && value.backdrop !== 'none') config.backdrop = value.backdrop as WeatherConfig['backdrop'];
    else delete config.backdrop;
    if (value.effects && value.effects !== 'full') config.effects = value.effects as WeatherConfig['effects'];
    else delete config.effects;
    this._config = config;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
  };

  protected render() {
    if (typeof customElements === 'undefined' || !customElements.get('ha-form')) {
      return html`<p>${this.t('editor.needsHass')}</p>`;
    }
    return html`
      <ha-form
        .hass=${this._hass}
        .data=${this.data()}
        .schema=${this.schema()}
        .computeLabel=${this.computeLabel}
        @value-changed=${this.valueChanged}
      ></ha-form>
    `;
  }
}
