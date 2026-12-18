import { FlatwhiteWeatherCard } from './flatwhite-weather-card';
import { FlatwhiteWeatherCardEditor } from './editor';

export { FlatwhiteWeatherCard, FlatwhiteWeatherCardEditor };
export type { WeatherConfig } from './flatwhite-weather-card';

if (!customElements.get('flatwhite-weather-card')) customElements.define('flatwhite-weather-card', FlatwhiteWeatherCard);
if (!customElements.get('flatwhite-weather-card-editor')) customElements.define('flatwhite-weather-card-editor', FlatwhiteWeatherCardEditor);

declare global {
  interface Window {
    customCards?: { type: string; name: string; description: string; preview?: boolean }[];
  }
}

const registry = window.customCards || (window.customCards = []);
if (!registry.some((c) => c.type === 'flatwhite-weather-card')) {
  registry.push({
    type: 'flatwhite-weather-card',
    name: 'Flatwhite Weather',
    description: 'Liquid Glass weather: now, the next hours and the week as temperature-range bars.',
    preview: true,
  });
}
