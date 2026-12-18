import type { Hass } from './types';

/**
 * Entity id of a companion sensor that integrations such as qweather_pro create
 * next to the weather entity (`sensor.<base>_<suffix>`): the first candidate
 * present in `hass.states`, or undefined when none exists.
 */
export function resolveCompanionEntity(
  weatherEntity: string,
  hass: Pick<Hass, 'states'> | undefined,
  suffixes: string[],
): string | undefined {
  if (!hass || !weatherEntity?.startsWith('weather.')) return undefined;
  const base = weatherEntity.slice('weather.'.length).replace(/_weather$/, '');
  return suffixes.map((suffix) => `sensor.${base}_${suffix}`).find((candidate) => hass.states[candidate]);
}
