import type { Hass } from './types';

/**
 * Entity id of the air-quality sensor the card uses: the explicitly configured
 * sensor first, otherwise the companion sensor integrations such as qweather_pro
 * create next to the weather entity (`sensor.<base>_air_quality` / `sensor.<base>_aqi`).
 * Shared by the card and its editor so the editor shows the sensor actually in use.
 */
export function resolveAirQualityEntity(
  weatherEntity: string,
  configured: string | undefined,
  hass: Pick<Hass, 'states'> | undefined,
): string | undefined {
  if (configured) return configured;
  if (!hass || !weatherEntity?.startsWith('weather.')) return undefined;
  const base = weatherEntity.slice('weather.'.length).replace(/_weather$/, '');
  return [`sensor.${base}_air_quality`, `sensor.${base}_aqi`].find((candidate) => hass.states[candidate]);
}
