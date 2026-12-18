import { test, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

// A minimal DOM for this file; the built bundle is imported after it exists.
GlobalRegistrator.register({ url: 'http://localhost/' });
// happy-dom's registrator leaves a few animation-frame globals undefined; the card's lighting uses them.
if (typeof globalThis.requestAnimationFrame !== 'function') globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
if (typeof globalThis.cancelAnimationFrame !== 'function') {
  const fn = (id) => clearTimeout(id);
  globalThis.cancelAnimationFrame = fn;
  window.cancelAnimationFrame = fn;
}
after(() => GlobalRegistrator.unregister());
// Removing the cards clears their intervals and observers.
afterEach(() => document.body.replaceChildren());

const bundleUrl = new URL(process.env.CARD_BUNDLE ?? '../../custom_components/qweather_pro/www/flatwhite-weather-card.js', import.meta.url);
const { FlatwhiteWeatherCard } = await import(bundleUrl.href);

const HOUR = 3600000;
const now = new Date();
const iso = (ms) => new Date(ms).toISOString();

/** Hourly: now, +1h … +11h. Condition + precipitation vary by index. */
function makeHourly() {
  const conds = ['sunny', 'partlycloudy', 'rainy', 'cloudy', 'clear-night', 'rainy', 'fog', 'snowy', 'windy', 'pouring', 'lightning', 'hail'];
  return Array.from({ length: 12 }, (_, i) => ({
    datetime: iso(now.getTime() + i * HOUR),
    condition: conds[i],
    temperature: 10 + i,
    precipitation: i === 2 ? 2.34 : i === 5 ? 0.15 : 0,
  }));
}

/** Daily: today + 1 … + 7. Lows 9 8 8 9 9 10 …, highs 12 10 12 11 11 11 … */
function makeDaily() {
  const lows = [9, 8, 8, 9, 9, 10, 11, 12];
  const highs = [12, 10, 12, 11, 11, 11, 13, 14];
  const conds = ['sunny', 'rainy', 'cloudy', 'partlycloudy', 'sunny', 'fog', 'windy', 'snowy'];
  return lows.map((templow, i) => ({
    datetime: iso(now.getTime() + i * 24 * HOUR),
    condition: conds[i],
    templow,
    temperature: highs[i],
    precipitation: i === 0 ? 2.4 : i === 1 ? 0.4 : 0,
  }));
}

function makeHass(overrides = {}) {
  const calls = [];
  const daily = makeDaily();
  const hourly = makeHourly();
  const hass = {
    states: {
      'weather.home': {
        entity_id: 'weather.home',
        state: 'partlycloudy',
        last_changed: '2026-12-18T05:00:00.000Z',
        attributes: {
          temperature: 10.4,
          temperature_unit: '°C',
          wind_speed: 18.2,
          wind_bearing: 200,
          wind_speed_unit: 'km/h',
          humidity: 94.2,
          uv_index: 0,
        },
      },
    },
    themes: { darkMode: false },
    locale: { language: 'en-GB' },
    callWS: async (msg) => {
      calls.push(msg);
      const type = msg.service_data.type;
      return { response: { [msg.target.entity_id]: { forecast: type === 'daily' ? daily : hourly } } };
    },
    ...overrides,
  };
  return { hass, calls };
}

/** Wait until the card's pending update and forecast promises have settled. */
async function settle(card) {
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await card.updateComplete;
  }
}

async function mount(config = { entity: 'weather.home' }, hassOverrides = {}) {
  const { hass, calls } = makeHass(hassOverrides);
  const card = document.createElement('flatwhite-weather-card');
  card.setConfig({ entity: 'weather.home', ...config });
  document.body.append(card);
  card.hass = hass;
  await settle(card);
  return { card, hass, calls, root: card.shadowRoot };
}

const q = (root, sel) => root.querySelector(sel);
const qa = (root, sel) => [...root.querySelectorAll(sel)];

test('registers the custom element and the card picker entry', () => {
  assert.ok(customElements.get('flatwhite-weather-card'));
  assert.ok(customElements.get('flatwhite-weather-card-editor'));
  const entry = window.customCards.find((c) => c.type === 'flatwhite-weather-card');
  assert.deepEqual(entry, {
    type: 'flatwhite-weather-card',
    name: 'Flatwhite Weather',
    description: 'Liquid Glass weather: now, the next hours and the week as temperature-range bars.',
    preview: true,
  });
});

test('setConfig only accepts a weather entity', () => {
  const card = document.createElement('flatwhite-weather-card');
  assert.throws(() => card.setConfig({ entity: 'light.kitchen' }), /Select a weather entity/);
  assert.throws(() => card.setConfig({}), /Select a weather entity/);
  assert.doesNotThrow(() => card.setConfig({ entity: 'weather.home' }));
});

test('renders now: temperature, condition, today range and facts', async () => {
  const { root, card } = await mount();
  assert.equal(q(root, '.temp').textContent, '10°');
  assert.equal(q(root, '.cond').textContent, 'Partly cloudy');
  assert.equal(q(root, '.range').textContent, 'H 12°  L 9°');
  assert.equal(q(root, '.glyph ha-icon').getAttribute('icon'), 'mdi:weather-partly-cloudy');
  assert.match(q(root, '.glyph').getAttribute('style'), /--tint:\s*#ffb340/);
  assert.equal(q(root, 'article').getAttribute('aria-label'), 'Weather: 10°C, Partly cloudy');

  const facts = qa(root, '.fact');
  assert.equal(facts.length, 3);
  assert.equal(facts[0].getAttribute('title'), 'Wind');
  assert.equal(facts[0].textContent.trim(), '18 km/h · Bft 3');
  assert.equal(facts[0].querySelector('ha-icon').getAttribute('icon'), 'mdi:navigation');
  assert.match(facts[0].querySelector('ha-icon').getAttribute('style'), /transform:\s*rotate\(380deg\)/);
  assert.equal(facts[1].getAttribute('title'), 'Humidity');
  assert.equal(facts[1].textContent.trim(), '94%');
  assert.equal(facts[2].getAttribute('title'), 'UV index');
  assert.equal(facts[2].textContent.trim(), 'UV 0');
});

test('omits facts whose attribute is missing and falls back cleanly', async () => {
  const { root } = await mount({ entity: 'weather.home' }, {
    states: {
      'weather.home': { entity_id: 'weather.home', state: 'rainy', attributes: { temperature: 4.6 } },
    },
  });
  assert.equal(qa(root, '.fact').length, 0);
  assert.equal(q(root, '.temp').textContent, '5°');
  assert.equal(q(root, '.cond').textContent, 'Rain');
  assert.equal(q(root, '.range').textContent, 'H 12°  L 9°');
});

test('renders an empty shell when the entity does not exist yet', async () => {
  const { root } = await mount({ entity: 'weather.home' }, { states: {} });
  assert.equal(q(root, '.temp').textContent, '–');
  assert.equal(q(root, '.range'), null);
  assert.equal(q(root, '.cond'), null);
  assert.equal(q(root, '.glyph'), null);
  assert.equal(q(root, '.facts'), null);
  assert.equal(q(root, '.details'), null);
  assert.equal(q(root, '.hours'), null);
  assert.equal(q(root, '.days'), null);
  assert.equal(q(root, '.side'), null);
  const cls = q(root, 'article').getAttribute('class');
  for (const name of ['no-facts', 'no-details', 'no-hours', 'no-side']) assert.ok(cls.includes(name), name);
});

test('hourly strip: ten cells, "Now" first, rain only from 0.2 mm', async () => {
  const { root } = await mount();
  const hours = qa(root, '.hour');
  assert.equal(hours.length, 10);
  assert.ok(q(root, '.hours'));

  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit' });
  assert.equal(hours[0].querySelector('.htime').textContent, 'Now');
  assert.equal(hours[1].querySelector('.htime').textContent, fmt.format(new Date(now.getTime() + HOUR)));
  assert.equal(hours[0].querySelector('.htemp').textContent, '10°');
  assert.equal(hours[9].querySelector('.htemp').textContent, '19°');

  // hour 2: 2.34 mm -> "2.3"; hour 5: 0.15 mm -> hidden; others -> empty
  assert.equal(hours[2].querySelector('.rain').textContent, '2.3');
  assert.equal(hours[5].querySelector('.rain').textContent, '');
  assert.equal(hours[1].querySelector('.rain').textContent, '');

  // glyph + tint follow the condition (hour 2 is rainy -> blue, daytime icon)
  assert.equal(hours[2].querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-rainy');
  assert.match(hours[2].querySelector('.hglyph').getAttribute('style'), /--tint:\s*#3d9bff/);
  // hour 4 is clear-night -> at any hour the night icon is the same
  assert.equal(hours[4].querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-night');
});

test('hourly strip is omitted when there is no hourly forecast', async () => {
  const { root } = await mount({ entity: 'weather.home' }, {
    callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? makeDaily() : [] } } }),
  });
  assert.equal(q(root, '.hours'), null);
  assert.ok(q(root, 'article').getAttribute('class').includes('no-hours'));
  assert.ok(q(root, '.days'));
});

test('daily rows: shared scale, fill geometry, colours, rain and the now dot', async () => {
  const { root } = await mount();
  const rows = qa(root, '.day');
  assert.equal(rows.length, 6);

  assert.equal(rows[0].querySelector('.dname').textContent, 'Today');
  const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
  assert.equal(rows[1].querySelector('.dname').textContent, dayFmt.format(new Date(now.getTime() + 24 * HOUR)));

  // lo = 8, hi = 12, span = 4
  // Today: low 9 -> left 25%, high 12 -> right 0%
  const fill0 = rows[0].querySelector('.fill');
  assert.match(fill0.getAttribute('style'), /left:\s*25%/);
  assert.match(fill0.getAttribute('style'), /right:\s*0%/);
  // tempColor(9) = rgb(57,199,112), tempColor(12) = rgb(120,204,63)
  assert.match(fill0.getAttribute('style'), /linear-gradient\(90deg, rgb\(57,\s?199,\s?112\), rgb\(120,\s?204,\s?63\)\)/);

  // Day 1 (Sat): low 8 -> left 0%, high 10 -> right 50%
  const fill1 = rows[1].querySelector('.fill');
  assert.match(fill1.getAttribute('style'), /left:\s*0%/);
  assert.match(fill1.getAttribute('style'), /right:\s*50%/);

  // Rain: today 2.4 mm -> "2 mm"; day 1 0.4 mm -> hidden
  assert.equal(rows[0].querySelector('.drain').textContent, '2 mm');
  assert.equal(rows[1].querySelector('.drain').textContent, '');

  // Now dot: only on today, current 10.4 with lo 8 / span 4 -> 60%
  assert.equal(qa(root, '.dot').length, 1);
  const dot = rows[0].querySelector('.dot');
  assert.match(dot.getAttribute('style'), /left:\s*60[0-9.]*%/);
  assert.equal(dot.getAttribute('title'), 'Now 10°');
  assert.equal(rows[1].querySelector('.dot'), null);

  // Temps as rounded integers, low first then high
  assert.equal(rows[0].querySelector('.dlow').textContent, '9°');
  assert.equal(rows[0].querySelector('.dhigh').textContent, '12°');
});

test('daily rows are omitted when there is no daily forecast', async () => {
  const { root } = await mount({ entity: 'weather.home' }, {
    callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? [] : makeHourly() } } }),
  });
  assert.equal(q(root, '.days'), null);
  assert.equal(q(root, '.side'), null);
  assert.equal(qa(root, '.day').length, 0);
  assert.equal(q(root, '.dot'), null);
  const cls = q(root, 'article').getAttribute('class');
  assert.ok(cls.includes('no-side'));
});

test('forecasts come from weather.get_forecasts and are refetched on entity change', async () => {
  const { card, hass, calls, root } = await mount();
  const weatherCalls = () => calls.filter((c) => c.domain === 'weather');
  assert.equal(weatherCalls().length, 2);
  for (const type of ['daily', 'hourly']) {
    const msg = weatherCalls().find((c) => c.service_data.type === type);
    assert.deepEqual(msg, {
      type: 'call_service',
      domain: 'weather',
      service: 'get_forecasts',
      service_data: { type },
      target: { entity_id: 'weather.home' },
      return_response: true,
    });
  }

  // Same last_changed: no refetch, even on a fresh hass object.
  card.hass = { ...hass };
  await settle(card);
  assert.equal(weatherCalls().length, 2);

  // Entity updates (new last_changed): refetch and re-render.
  const hourly = makeHourly();
  hourly[0].temperature = 21;
  const daily = makeDaily();
  daily[0].temperature = 30;
  const next = {
    ...hass,
    states: {
      'weather.home': {
        ...hass.states['weather.home'],
        state: 'sunny',
        last_changed: '2026-12-18T05:30:00.000Z',
        attributes: { ...hass.states['weather.home'].attributes, temperature: 21.4 },
      },
    },
    callWS: async (msg) => {
      calls.push(msg);
      return { response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? daily : hourly } } };
    },
  };
  card.hass = next;
  await settle(card);
  assert.equal(weatherCalls().length, 4);
  assert.equal(q(root, '.temp').textContent, '21°');
  assert.equal(q(root, '.cond').textContent, 'Sunny');
  assert.equal(q(root, '.range').textContent, 'H 30°  L 9°');
  assert.equal(q(root, '.day .dot').getAttribute('title'), 'Now 21°');
});

test('a failed forecast call leaves the card usable', async () => {
  const { root } = await mount({ entity: 'weather.home' }, {
    callWS: async () => { throw new Error('boom'); },
  });
  assert.equal(q(root, '.temp').textContent, '10°');
  assert.equal(q(root, '.range'), null);
  assert.equal(q(root, '.hours'), null);
  assert.equal(q(root, '.days'), null);
  assert.equal(q(root, '.side'), null);
  const cls = q(root, 'article').getAttribute('class');
  assert.ok(cls.includes('no-hours'));
  assert.ok(cls.includes('no-side'));
});

test('clicking now fires hass-more-info for the entity', async () => {
  const { card, root } = await mount();
  let seen;
  card.addEventListener('hass-more-info', (e) => { seen = e; });
  q(root, '.now').click();
  assert.ok(seen);
  assert.equal(seen.detail.entityId, 'weather.home');
  assert.equal(seen.bubbles, true);
  assert.equal(seen.composed, true);
});

test('appearance: follows the HA theme, can be forced', async () => {
  const { card, hass, root } = await mount();
  const cls = () => q(root, 'article').getAttribute('class');
  assert.equal(cls(), 'weather light auto no-details');

  card.hass = { ...hass, themes: { darkMode: true } };
  await settle(card);
  assert.equal(cls(), 'weather dark auto no-details');

  card.setConfig({ entity: 'weather.home', appearance: 'light' });
  await settle(card);
  assert.equal(cls(), 'weather light auto no-details');

  card.setConfig({ entity: 'weather.home', appearance: 'dark' });
  await settle(card);
  assert.equal(cls(), 'weather dark auto no-details');
});

test('backdrop is opt-in and picks the matching Flatwhite backdrop layer', async () => {
  const { root, card, hass } = await mount();
  assert.equal(q(root, '.card-backdrop'), null);

  card.setConfig({ entity: 'weather.home', backdrop: 'stone' });
  await settle(card);
  assert.equal(q(root, '.card-backdrop').getAttribute('class'), 'card-backdrop stone light');

  card.setConfig({ entity: 'weather.home', backdrop: 'sky' });
  await settle(card);
  const sky = q(root, '.card-backdrop');
  assert.match(sky.getAttribute('class'), /card-backdrop sky light/);
  assert.match(sky.getAttribute('style'), /--c0:/);
  assert.match(sky.getAttribute('style'), /--c4:/);

  // Weather backdrop adapts its palette to the entity's condition.
  card.setConfig({ entity: 'weather.home', backdrop: 'weather', appearance: 'light' });
  await settle(card);
  const weather = q(root, '.card-backdrop');
  assert.match(weather.getAttribute('class'), /card-backdrop weather light/);
  assert.match(weather.getAttribute('style'), /--c0:/);
  const partlyCloudyStyle = weather.getAttribute('style');
  card.hass = { ...hass, states: { ...hass.states, 'weather.home': { ...hass.states['weather.home'], state: 'rainy' } } };
  await settle(card);
  assert.notEqual(q(root, '.card-backdrop').getAttribute('style'), partlyCloudyStyle);

  // Unknown values are ignored.
  card.setConfig({ entity: 'weather.home', backdrop: 'marble' });
  await settle(card);
  assert.equal(q(root, '.card-backdrop'), null);
});

test('effects reflect on the host so glass.css reduced rules apply', async () => {
  const { card, root } = await mount();
  assert.equal(card.getAttribute('effects'), 'full');

  card.setConfig({ entity: 'weather.home', effects: 'reduced' });
  await settle(card);
  assert.equal(card.getAttribute('effects'), 'reduced');

  card.setConfig({ entity: 'weather.home', effects: 'full' });
  await settle(card);
  assert.equal(card.getAttribute('effects'), 'full');
  assert.ok(q(root, 'article.weather'));
});

test('night icons switch after dark', async () => {
  const { root } = await mount({
    entity: 'weather.home',
    appearance: 'dark',
  }, {
    states: {
      'weather.home': {
        entity_id: 'weather.home',
        state: 'sunny',
        attributes: { temperature: 10, temperature_unit: '°C' },
      },
    },
  });
  // The current-condition icon depends on the wall clock (day icon 07–19, night otherwise).
  const h = new Date().getHours();
  const expect = h < 7 || h >= 19 ? 'mdi:weather-night' : 'mdi:weather-sunny';
  assert.equal(q(root, '.glyph ha-icon').getAttribute('icon'), expect);
});

test('getStubConfig picks the first weather entity', () => {
  const hass = { states: { 'light.a': { entity_id: 'light.a', state: 'on', attributes: {} }, 'weather.forecast_home': { entity_id: 'weather.forecast_home', state: 'sunny', attributes: {} } } };
  assert.deepEqual(FlatwhiteWeatherCard.getStubConfig(hass), { entity: 'weather.forecast_home' });
  assert.deepEqual(FlatwhiteWeatherCard.getStubConfig({ states: {} }), { entity: 'weather.forecast_home' });
});

test('editor keeps the card type and other keys when a field changes', async () => {
  const editor = document.createElement('flatwhite-weather-card-editor');
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.home', grid_options: { columns: 12 } });
  document.body.append(editor);
  const seen = [];
  editor.addEventListener('config-changed', (ev) => seen.push(ev.detail.config));
  editor.valueChanged({ stopPropagation() {}, detail: { value: { backdrop: 'weather' } } });
  assert.equal(seen.length, 1);
  assert.deepEqual(seen[0], {
    type: 'custom:flatwhite-weather-card',
    entity: 'weather.home',
    grid_options: { columns: 12 },
    backdrop: 'weather',
  });
});

test('details: extra condition tiles and the companion air-quality sensor', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    apparent_temperature: 8.6,
    pressure: 1017.5,
    pressure_unit: 'hPa',
    visibility: 12,
    visibility_unit: 'km',
  };
  hass.states['sensor.home_air_quality'] = {
    entity_id: 'sensor.home_air_quality',
    state: '优',
    attributes: { aqi_value: 48, aqi_level: '1', pm2p5: '23.0 μg/m³' },
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const tiles = qa(root, '.detail');
  assert.equal(tiles.length, 4);
  assert.ok(tiles[0].classList.contains('aqi'));
  assert.equal(q(tiles[0], '.aqi-level').textContent, 'Good');
  assert.match(q(tiles[0], '.dval').textContent, /48/);
  assert.match(tiles[0].getAttribute('style'), /--aqi:\s*#32b857/);
  assert.match(q(tiles[0], '.aqi-dot').getAttribute('style'), /left:\s*16/);
  assert.equal(q(tiles[0], '.aqi-bar').getAttribute('aria-hidden'), 'true');
  assert.match(tiles[0].getAttribute('title'), /AQI 48 · Good · PM2\.5 23/);
  assert.equal(q(tiles[1], '.dlabel').textContent.trim(), 'Feels like');
  assert.equal(q(tiles[1], '.dval').textContent.trim(), '9°');
  assert.equal(q(tiles[2], '.dlabel').textContent.trim(), 'Pressure');
  assert.equal(q(tiles[2], '.dval').textContent.trim(), '1018hPa');
  assert.equal(q(tiles[3], '.dlabel').textContent.trim(), 'Visibility');
  assert.equal(q(tiles[3], '.dval').textContent.trim(), '12km');
  assert.equal(qa(root, '.fact').length, 3, 'extra conditions live in the details block, not the facts row');
});

test('details: labels follow the HA UI language', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    feels_like: 8.6,
    pressure: 1017.5,
    visibility: 12,
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states, locale: { language: 'zh-Hans' } });
  const tiles = qa(root, '.detail');
  assert.equal(tiles.length, 3);
  assert.equal(q(tiles[0], '.dlabel').textContent.trim(), '体感温度');
  assert.equal(tiles[0].getAttribute('title'), '体感温度');
  assert.equal(q(tiles[0], '.dval').textContent.trim(), '9°');
  assert.equal(q(tiles[1], '.dlabel').textContent.trim(), '气压');
  assert.equal(q(tiles[2], '.dlabel').textContent.trim(), '能见度');
});

test('aside: sunrise/sunset strip; gust and precipitation join the facts pills', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    sunrise: '06:57',
    sunset: '17:42',
    moon_phase: 'waxing-gibbous',
    wind_gust: 27.1,
    precip_probability: 43,
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states, locale: { language: 'zh-Hans' } });
  const sun = qa(root, '.sunit');
  assert.equal(sun.length, 3);
  assert.equal(sun[0].querySelector('.slabel').textContent.trim(), '日出');
  assert.equal(sun[0].querySelector('.sval').textContent, '06:57');
  assert.equal(sun[1].querySelector('.slabel').textContent.trim(), '日落');
  assert.equal(sun[1].querySelector('.sval').textContent, '17:42');
  assert.equal(sun[2].querySelector('.slabel').textContent.trim(), '昼长');
  assert.equal(sun[2].querySelector('.sval').textContent, '10小时45分');

  // Gust, precipitation probability, narrow-only sun pills and the moon phase follow in the facts row.
  const facts = qa(root, '.fact');
  assert.equal(facts.length, 8);
  assert.equal(facts[3].querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-windy');
  assert.equal(facts[3].getAttribute('title'), '阵风');
  assert.equal(facts[3].textContent.replace(/\s+/g, ' ').trim(), '27 km/h');
  assert.equal(facts[4].querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-rainy');
  assert.equal(facts[4].getAttribute('title'), '降水概率');
  assert.equal(facts[4].textContent.trim(), '43%');
  for (const [i, icon, title, value] of [[5, 'mdi:weather-sunset-up', '日出', '06:57'], [6, 'mdi:weather-sunset-down', '日落', '17:42']]) {
    assert.equal(facts[i].classList.contains('fact-sun'), true);
    assert.equal(facts[i].querySelector('ha-icon').getAttribute('icon'), icon);
    assert.equal(facts[i].getAttribute('title'), title);
    assert.equal(facts[i].textContent.trim(), value);
  }
  assert.equal(facts[7].querySelector('ha-icon').getAttribute('icon'), 'mdi:moon-waxing-gibbous');
  assert.equal(facts[7].getAttribute('title'), '月相');
  assert.equal(facts[7].textContent.trim(), '盈凸月');
  assert.equal(qa(root, '.extra').length, 0);
});

test('aside is omitted when the entity has no sun data', async () => {
  const { root } = await mount();
  assert.equal(q(root, '.aside'), null);
});

test('details: explicit air_quality_entity with a numeric HA sensor', async () => {
  const { hass } = makeHass();
  hass.states['sensor.living_room_aqi'] = {
    entity_id: 'sensor.living_room_aqi',
    state: '75',
    attributes: {},
  };
  const { root } = await mount({ entity: 'weather.home', air_quality_entity: 'sensor.living_room_aqi' }, { states: hass.states });
  const tile = q(root, '.detail.aqi');
  assert.ok(tile);
  assert.equal(q(tile, '.aqi-level').textContent, 'Moderate');
  assert.match(tile.getAttribute('style'), /--aqi:\s*#d9a400/);
  assert.match(q(tile, '.aqi-dot').getAttribute('style'), /left:\s*25/);
  assert.equal(q(root, '.details').children.length, 1);
});

test('details are omitted when the entity has no extra attributes', async () => {
  const { root } = await mount();
  assert.equal(q(root, '.details'), null);
});

test('editor exposes and preserves the optional air quality entity', async () => {
  const editor = document.createElement('flatwhite-weather-card-editor');
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.home' });
  document.body.append(editor);
  const seen = [];
  editor.addEventListener('config-changed', (ev) => seen.push(ev.detail.config));
  editor.valueChanged({ stopPropagation() {}, detail: { value: { air_quality_entity: 'sensor.home_air_quality' } } });
  assert.equal(seen[0].air_quality_entity, 'sensor.home_air_quality');
  editor.valueChanged({ stopPropagation() {}, detail: { value: { air_quality_entity: '' } } });
  assert.equal('air_quality_entity' in seen[1], false);
});

test('editor shows the auto-detected companion air-quality sensor without freezing it', async () => {
  const editor = document.createElement('flatwhite-weather-card-editor');
  editor.hass = {
    states: {
      'sensor.home_air_quality': { entity_id: 'sensor.home_air_quality', state: '优', attributes: {} },
      'sensor.home_aqi': { entity_id: 'sensor.home_aqi', state: '48', attributes: {} },
    },
    locale: { language: 'zh-Hans' },
  };
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.home' });
  assert.equal(editor.data().air_quality_entity, 'sensor.home_air_quality');

  const seen = [];
  editor.addEventListener('config-changed', (ev) => seen.push(ev.detail.config));
  // Changing an unrelated field leaves the auto-detected sensor out of the config.
  editor.valueChanged({ stopPropagation() {}, detail: { value: { backdrop: 'weather' } } });
  assert.equal(seen[0].backdrop, 'weather');
  assert.equal('air_quality_entity' in seen[0], false);

  // Picking a different sensor is an explicit choice and is stored.
  editor.valueChanged({ stopPropagation() {}, detail: { value: { air_quality_entity: 'sensor.home_aqi' } } });
  assert.equal(seen[1].air_quality_entity, 'sensor.home_aqi');

  // Base name strips the `_weather` suffix, like qweather_pro entities.
  editor.hass = {
    states: { 'sensor.qweather_pro_shen_zhen_air_quality': { entity_id: 'sensor.qweather_pro_shen_zhen_air_quality', state: '优', attributes: {} } },
    locale: { language: 'zh-Hans' },
  };
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.qweather_pro_shen_zhen_weather' });
  assert.equal(editor.data().air_quality_entity, 'sensor.qweather_pro_shen_zhen_air_quality');

  // No companion sensor -> the field stays empty.
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.other' });
  assert.equal(editor.data().air_quality_entity, '');
});

test('details_style: auto is the default (narrow capsules, wide tiles), capsules/tiles force a style', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    feels_like: 8.6,
    pressure: 1017.5,
  };
  const autoCard = await mount({ entity: 'weather.home' }, { states: hass.states });
  assert.equal(q(autoCard.root, '.weather').classList.contains('auto'), true);
  assert.equal(q(autoCard.root, '.weather').classList.contains('capsules'), false);
  assert.equal(q(autoCard.root, '.details').classList.contains('capsules'), false);
  assert.equal(qa(autoCard.root, '.detail').length, 2);
  const tileCard = await mount({ entity: 'weather.home', details_style: 'tiles' }, { states: hass.states });
  assert.equal(q(tileCard.root, '.weather').classList.contains('auto'), false);
  assert.equal(q(tileCard.root, '.weather').classList.contains('capsules'), false);
  assert.equal(q(tileCard.root, '.details').classList.contains('capsules'), false);
  const capsuleCard = await mount({ entity: 'weather.home', details_style: 'capsules' }, { states: hass.states });
  assert.equal(q(capsuleCard.root, '.details').classList.contains('capsules'), true);
  assert.equal(q(capsuleCard.root, '.weather').classList.contains('capsules'), true);
  assert.equal(q(capsuleCard.root, '.weather').classList.contains('auto'), false);
  // Legacy configs that stored the old `badges` value keep rendering capsules.
  const legacyCard = await mount({ entity: 'weather.home', details_style: 'badges' }, { states: hass.states });
  assert.equal(q(legacyCard.root, '.details').classList.contains('capsules'), true);
  assert.equal(q(legacyCard.root, '.weather').classList.contains('capsules'), true);
  assert.equal(qa(legacyCard.root, '.detail').length, 2);
});

test('editor exposes details_style with auto default and drops it when back to auto', async () => {
  const editor = document.createElement('flatwhite-weather-card-editor');
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.home' });
  assert.equal(editor.data().details_style, 'auto');
  const legacy = document.createElement('flatwhite-weather-card-editor');
  legacy.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.home', details_style: 'badges' });
  assert.equal(legacy.data().details_style, 'capsules');
  document.body.append(editor);
  const seen = [];
  editor.addEventListener('config-changed', (ev) => seen.push(ev.detail.config));
  editor.valueChanged({ stopPropagation() {}, detail: { value: { details_style: 'capsules' } } });
  assert.equal(seen[0].details_style, 'capsules');
  editor.valueChanged({ stopPropagation() {}, detail: { value: { details_style: 'tiles' } } });
  assert.equal(seen[1].details_style, 'tiles');
  editor.valueChanged({ stopPropagation() {}, detail: { value: { details_style: 'auto' } } });
  assert.equal('details_style' in seen[2], false);
});

test('facts: warning, precipitation amount, wind scale, sunrise/sunset and minutely briefing', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    wind_speed: 18.2,
    wind_scale: 4,
    precip: 1.64,
    precipitation_unit: 'mm',
    sunrise: '06:57',
    sunset: '17:42',
    moon_phase: 'full-moon',
  };
  hass.states['sensor.home_weather_warnings'] = {
    entity_id: 'sensor.home_weather_warnings',
    state: '海上大风防御提醒',
    attributes: { title: '海上大风防御提醒', color: 'red', level: 'severe', text: '受强冷空气影响，阵风9级。' },
  };
  hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '10分钟后开始下小雨，50分钟后就停了',
    attributes: {},
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const facts = qa(root, '.fact');
  // Warning then its precipitation briefing lead the row; wind and the rest follow.
  assert.deepEqual(facts.map((f) => f.getAttribute('title')), ['海上大风防御提醒 — 受强冷空气影响，阵风9级。', '10分钟后开始下小雨，50分钟后就停了', 'Wind', 'Humidity', 'UV index', 'Precipitation', 'Sunrise', 'Sunset', 'Moon phase']);
  // Warning chip: first, tinted by colour, compact label with the full text as tooltip.
  assert.ok(facts[0].classList.contains('warn'));
  assert.match(facts[0].getAttribute('style'), /--warn:\s*#e5483c/);
  assert.equal(facts[0].querySelector('ha-icon').getAttribute('icon'), 'mdi:alert-decagram');
  assert.equal(facts[0].textContent.trim(), 'Alert');
  assert.equal(facts[0].getAttribute('title'), '海上大风防御提醒 — 受强冷空气影响，阵风9级。');
  // Long briefing chip: a button directly after the warning, with a chevron affordance.
  assert.ok(facts[1].classList.contains('brief'));
  assert.equal(facts[1].tagName, 'BUTTON');
  assert.equal(facts[1].querySelector('ha-icon').getAttribute('icon'), 'mdi:message-text-clock');
  assert.equal(facts[1].textContent.trim(), 'Brief');
  assert.equal(facts[1].getAttribute('title'), '10分钟后开始下小雨，50分钟后就停了');
  assert.equal(facts[1].querySelector('.fact-more').getAttribute('icon'), 'mdi:chevron-right');
  // Explicit wind_scale beats the derived Beaufort number.
  assert.equal(facts[2].textContent.replace(/\s+/g, ' ').trim(), '18 km/h · Bft 4');
  assert.equal(facts[2].querySelector('small').textContent.trim(), '· Bft 4');
  // Current precipitation amount.
  assert.equal(facts[5].querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-pouring');
  assert.equal(facts[5].textContent.trim(), '1.6 mm');
  // Moon phase full-moon.
  assert.equal(facts[8].querySelector('ha-icon').getAttribute('icon'), 'mdi:moon-full');
  assert.equal(facts[8].textContent.trim(), 'Full moon');
});

test('facts: warning and briefing hide when inactive; wind scale derives from speed or unit', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    wind_speed: 10,
    wind_speed_unit: 'm/s',
    sunrise: 'bad',
    sunset: '17:42',
    moon_phase: 'not-a-phase',
    precip: 0,
  };
  hass.states['sensor.home_weather_warnings'] = {
    entity_id: 'sensor.home_weather_warnings',
    state: 'without_warning',
    attributes: { title: 'without_warning' },
  };
  hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: 'unknown',
    attributes: {},
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const facts = qa(root, '.fact');
  assert.deepEqual(facts.map((f) => f.getAttribute('title')), ['Wind', 'Humidity', 'UV index', 'Sunset']);
  // 10 m/s = 36 km/h -> Beaufort 5.
  assert.equal(facts[0].textContent.replace(/\s+/g, ' ').trim(), '10 m/s · Bft 5');
  assert.equal(facts.some((f) => f.classList.contains('warn') || f.classList.contains('brief')), false);
  // Invalid sunrise and unknown moon phase are omitted; valid sunset survives.
  assert.equal(facts[3].classList.contains('fact-sun'), true);
});

test('facts: hourly precipitation seeds the current amount; companion names accept qweather_pro bases', async () => {
  const { hass } = makeHass();
  // qweather_pro companion pattern: weather.<base>_weather + sensor.<base>_*.
  const entity = 'weather.qweather_pro_shen_zhen_weather';
  hass.states[entity] = {
    entity_id: entity,
    state: 'rainy',
    last_changed: '2026-12-18T05:00:00.000Z',
    attributes: {
      temperature: 19.5,
      temperature_unit: '°C',
      wind_speed: 6,
      wind_speed_unit: 'km/h',
      humidity: 91,
      uv_index: 0,
      sunrise: '06:57',
      sunset: '17:42',
      moon_phase: 'waxing-gibbous',
    },
  };
  hass.states['sensor.qweather_pro_shen_zhen_weather_warnings'] = {
    entity_id: 'sensor.qweather_pro_shen_zhen_weather_warnings',
    state: '海上大风防御提醒',
    attributes: { color: 'gray', level: 'unknown' },
  };
  hass.states['sensor.qweather_pro_shen_zhen_precipitation_forecast'] = {
    entity_id: 'sensor.qweather_pro_shen_zhen_precipitation_forecast',
    state: '10分钟后开始下小雨，50分钟后就停了',
    attributes: {},
  };
  const { root } = await mount({ entity }, { states: hass.states });
  const facts = qa(root, '.fact');
  assert.deepEqual(facts.map((f) => f.getAttribute('title')), ['海上大风防御提醒', '10分钟后开始下小雨，50分钟后就停了', 'Wind', 'Humidity', 'UV index', 'Sunrise', 'Sunset', 'Moon phase']);
  assert.match(facts[0].getAttribute('style'), /--warn:\s*#8a94a0/);
  assert.ok(facts[1].classList.contains('brief'));
  // makeHourly()[0].precipitation is 0, so no amount chip without an attribute or forecast rain.
  assert.equal(facts.some((f) => f.getAttribute('title') === 'Precipitation'), false);

  // A current-hour forecast amount seeds the amount chip when the entity has no precip attribute.
  const withRain = makeHass();
  const baseCall = withRain.hass.callWS;
  withRain.hass.callWS = async (msg) => {
    const res = await baseCall(msg);
    if (msg.service_data.type === 'hourly') res.response[msg.target.entity_id].forecast[0].precipitation = 0.8;
    return res;
  };
  const rainMount = await mount({ entity: 'weather.home' }, { states: withRain.hass.states, callWS: withRain.hass.callWS });
  const amount = qa(rainMount.root, '.fact').find((f) => f.getAttribute('title') === 'Precipitation');
  assert.ok(amount);
  assert.equal(amount.querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-pouring');
  assert.equal(amount.textContent.trim(), '0.8 mm');
});

test('facts: moon phase covers all eight phases and warning colour falls back to the level', async () => {
  const phases = [
    ['new-moon', 'mdi:moon-new', 'New moon'],
    ['waxing-crescent', 'mdi:moon-waxing-crescent', 'Waxing crescent'],
    ['first-quarter', 'mdi:moon-first-quarter', 'First quarter'],
    ['waxing-gibbous', 'mdi:moon-waxing-gibbous', 'Waxing gibbous'],
    ['full-moon', 'mdi:moon-full', 'Full moon'],
    ['waning-gibbous', 'mdi:moon-waning-gibbous', 'Waning gibbous'],
    ['last-quarter', 'mdi:moon-last-quarter', 'Last quarter'],
    ['waning-crescent', 'mdi:moon-waning-crescent', 'Waning crescent'],
  ];
  for (const [phase, icon, label] of phases) {
    const { hass } = makeHass();
    hass.states['weather.home'].attributes = { ...hass.states['weather.home'].attributes, moon_phase: phase };
    const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
    const moon = qa(root, '.fact').find((f) => f.getAttribute('title') === 'Moon phase');
    assert.ok(moon, phase);
    assert.equal(moon.querySelector('ha-icon').getAttribute('icon'), icon);
    assert.equal(moon.textContent.trim(), label);
  }
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = { ...hass.states['weather.home'].attributes, moon_phase: 'Waxing_Gibbous' };
  hass.states['sensor.home_weather_warnings'] = {
    entity_id: 'sensor.home_weather_warnings',
    state: '暴雪预警',
    attributes: { level: 'extreme' },
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const warn = qa(root, '.fact').find((f) => f.classList.contains('warn'));
  assert.match(warn.getAttribute('style'), /--warn:\s*#e5483c/);
  const moon = qa(root, '.fact').find((f) => f.getAttribute('title') === 'Moon phase');
  assert.equal(moon.querySelector('ha-icon').getAttribute('icon'), 'mdi:moon-waxing-gibbous');
});

test('facts: warning and briefing pills open a detail popup; backdrop/close dismiss it', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    sunrise: '06:57',
    sunset: '17:42',
  };
  hass.states['sensor.home_weather_warnings'] = {
    entity_id: 'sensor.home_weather_warnings',
    state: '陕西省气象台发布暴雪蓝色预警',
    attributes: {
      title: '陕西省气象台发布暴雪蓝色预警',
      color: 'blue',
      level: 'minor',
      sender: '陕西省气象台',
      issued: '2026-12-17T11:02+08:00',
      type_name: '暴雪',
      text: '预计12月17日20时至18日20时，全省大部分地方有小到中雪。',
      instruction: '1. 政府及有关部门按照职责做好防雪灾和防冻害准备工作。\n2. 行人注意防寒防滑。',
    },
  };
  hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '10分钟后开始下小雨，50分钟后就停了',
    attributes: {
      '15:55': '0.00 mm',
      '16:00': '0.12 mm',
      '16:05': '0.24 mm',
      '16:10': '0.06 mm',
      icon: 'mdi:message-text-clock',
      attribution: 'Data provided by QWeather Pro',
    },
  };
  const { card, root } = await mount({ entity: 'weather.home' }, { states: hass.states });

  // Warning pill -> warning detail: full description and safety instructions.
  q(root, '.fact.warn').click();
  await settle(card);
  let dialog = q(root, 'dialog.fact-dialog');
  assert.ok(dialog);
  assert.equal(dialog.open, true);
  assert.equal(dialog.getAttribute('aria-label'), 'Weather warning');
  assert.equal(q(dialog, '.sheet-title').textContent, '陕西省气象台发布暴雪蓝色预警');
  assert.equal(q(dialog, '.sheet-sub').textContent, '暴雪');
  assert.match(q(dialog, '.sheet-glyph').getAttribute('style'), /--accent:\s*#3b82f6/);
  const meta = qa(dialog, '.sheet-meta-item');
  assert.equal(meta.length, 2);
  assert.equal(meta[0].textContent, 'Issued by陕西省气象台');
  assert.equal(meta[1].querySelector('.k').textContent, 'Issued');
  const issuedText = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date('2026-12-17T11:02+08:00'));
  assert.equal(meta[1].querySelector('.v').textContent, issuedText);
  assert.deepEqual(qa(dialog, '.sheet-text').map((e) => e.textContent), [
    '预计12月17日20时至18日20时，全省大部分地方有小到中雪。',
    '1. 政府及有关部门按照职责做好防雪灾和防冻害准备工作。\n2. 行人注意防寒防滑。',
  ]);
  assert.equal(q(dialog, '.sheet-section h4').textContent, 'Safety instructions');

  // The close button removes the dialog.
  q(dialog, '.sheet-close').click();
  await settle(card);
  assert.equal(q(root, 'dialog.fact-dialog'), null);

  // Clicking the backdrop (the dialog itself) closes it; clicking its content does not.
  q(root, '.fact.warn').click();
  await settle(card);
  dialog = q(root, 'dialog.fact-dialog');
  q(dialog, '.sheet-title').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await settle(card);
  assert.ok(q(root, 'dialog.fact-dialog'), 'content clicks keep the popup open');
  dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await settle(card);
  assert.equal(q(root, 'dialog.fact-dialog'), null);

  // Briefing pill -> briefing detail with the state summary and 5-minute bars.
  q(root, '.fact.brief').click();
  await settle(card);
  dialog = q(root, 'dialog.fact-dialog');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute('aria-label'), 'Precipitation briefing');
  assert.equal(q(dialog, '.sheet-title').textContent, 'Precipitation briefing');
  assert.equal(q(dialog, '.sheet-sub').textContent, 'Next 2 hours');
  assert.equal(q(dialog, '.sheet-summary').textContent, '10分钟后开始下小雨，50分钟后就停了');
  const bars = qa(dialog, '.sheet-bar');
  assert.equal(bars.length, 4, 'only "HH:MM" reading attributes become bars');
  assert.deepEqual(qa(dialog, '.sheet-bar-col').map((e) => e.getAttribute('title')), [
    '15:55 · 0.00 mm',
    '16:00 · 0.12 mm',
    '16:05 · 0.24 mm',
    '16:10 · 0.06 mm',
  ]);
  assert.equal(bars[0].classList.contains('zero'), true);
  assert.equal(bars[1].classList.contains('zero'), false);
  assert.match(bars[2].getAttribute('style'), /height:\s*100%/);
  assert.deepEqual(qa(dialog, '.sheet-axis span').map((e) => e.textContent), ['15:55', '16:05', '16:10']);
  assert.equal(q(dialog, '.sheet-note').textContent, 'Peak 0.24 mm · 16:05');
  // A native close event (Escape) also resets the popup state.
  dialog.dispatchEvent(new Event('close'));
  await settle(card);
  assert.equal(q(root, 'dialog.fact-dialog'), null);

  // Dragging the facts row across a pill must not open its popup.
  const facts = q(root, '.facts');
  Object.defineProperty(facts, 'scrollWidth', { configurable: true, get: () => 430 });
  Object.defineProperty(facts, 'clientWidth', { configurable: true, get: () => 300 });
  const warn = q(root, '.fact.warn');
  warn.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 100, bubbles: true, cancelable: true }));
  facts.dispatchEvent(new MouseEvent('pointermove', { clientX: 60, bubbles: true, cancelable: true }));
  facts.dispatchEvent(new MouseEvent('pointerup', { clientX: 60, bubbles: true }));
  warn.click();
  await settle(card);
  assert.equal(q(root, 'dialog.fact-dialog'), null, 'click that ends a drag is swallowed');
  await new Promise((r) => setTimeout(r, 5));
  warn.click();
  await settle(card);
  assert.ok(q(root, 'dialog.fact-dialog'), 'a real click afterwards opens it again');
});

test('i18n: zh-Hans localises every card string', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    sunrise: '06:57',
    sunset: '17:42',
    wind_gust: 27.1,
    precip_probability: 43,
    feels_like: 8.6,
    pressure: 1017.5,
    visibility: 12,
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states, locale: { language: 'zh-Hans' } });
  assert.equal(q(root, '.cond').textContent, '晴间多云');
  assert.equal(q(root, '.range').textContent, '高 12°  低 9°');
  assert.equal(q(root, 'article').getAttribute('aria-label'), '天气：10°C，晴间多云');
  assert.equal(q(root, '.now').getAttribute('aria-label'), '打开天气详情');
  assert.equal(q(root, '.hours').getAttribute('aria-label'), '逐小时预报');
  assert.equal(q(root, '.hours .htime').textContent, '现在');
  assert.equal(q(root, '.days').getAttribute('aria-label'), '逐日预报');
  assert.equal(q(root, '.days .dname').textContent, '今天');
  assert.equal(q(root, '.days .dot').getAttribute('title'), '当前 10°');
  assert.deepEqual(qa(root, '.fact').map((f) => f.getAttribute('title')), ['风', '湿度', '紫外线指数', '阵风', '降水概率', '日出', '日落']);
  assert.equal(q(root, '.details').getAttribute('aria-label'), '更多天气数据');
  assert.deepEqual(qa(root, '.detail .dlabel').map((e) => e.textContent.trim()), ['体感温度', '气压', '能见度']);
});

test('i18n: locale fallback — zh-Hant falls back to Simplified Chinese, others to English', async () => {
  const zh = await mount({ entity: 'weather.home' }, { locale: { language: 'zh-Hant-TW' } });
  assert.equal(q(zh.root, '.cond').textContent, '晴间多云');
  assert.equal(q(zh.root, '.hours .htime').textContent, '现在');
  const fr = await mount({ entity: 'weather.home' }, { locale: { language: 'fr-FR' } });
  assert.equal(q(fr.root, '.cond').textContent, 'Partly cloudy');
  assert.equal(q(fr.root, '.hours .htime').textContent, 'Now');
});

test('i18n: unknown condition states fall back to the raw state text', async () => {
  const { root } = await mount({ entity: 'weather.home' }, {
    states: { 'weather.home': { entity_id: 'weather.home', state: 'volcanic-ash', attributes: { temperature: 10 } } },
  });
  assert.equal(q(root, '.cond').textContent, 'volcanic ash');
});

test('i18n: numeric AQI levels are localised', async () => {
  const { hass } = makeHass();
  hass.states['sensor.r_aqi'] = { entity_id: 'sensor.r_aqi', state: '75', attributes: {} };
  const { root } = await mount({ entity: 'weather.home', air_quality_entity: 'sensor.r_aqi' }, { states: hass.states, locale: { language: 'zh-Hans' } });
  const tile = q(root, '.detail.aqi');
  assert.equal(q(tile, '.dlabel').textContent.trim(), '空气质量');
  assert.equal(q(tile, '.aqi-level').textContent, '良');
  assert.equal(tile.getAttribute('title'), 'AQI 75 · 良');
});

test('i18n: entity-provided AQI level labels follow the card language', async () => {
  const { hass } = makeHass();
  hass.states['sensor.r_aqi'] = { entity_id: 'sensor.r_aqi', state: '优', attributes: { aqi_value: 48, pm2p5: 23 } };
  const zh = await mount({ entity: 'weather.home', air_quality_entity: 'sensor.r_aqi' }, { states: hass.states, locale: { language: 'zh-Hans' } });
  assert.equal(q(zh.root, '.detail.aqi .aqi-level').textContent, '优');
  const en = await mount({ entity: 'weather.home', air_quality_entity: 'sensor.r_aqi' }, { states: hass.states, locale: { language: 'en' } });
  assert.equal(q(en.root, '.detail.aqi .aqi-level').textContent, 'Good');
  assert.equal(q(en.root, '.detail.aqi').getAttribute('title'), 'AQI 48 · Good · PM2.5 23');
});

test('editor: labels, select options and fallback text follow the HA UI language', async () => {
  const editor = document.createElement('flatwhite-weather-card-editor');
  editor.setConfig({ type: 'custom:flatwhite-weather-card', entity: 'weather.home' });
  editor.hass = { states: {}, locale: { language: 'zh-Hans' } };
  document.body.append(editor);
  await editor.updateComplete;
  assert.equal(editor.computeLabel({ name: 'entity' }), '天气实体');
  assert.equal(editor.computeLabel({ name: 'backdrop' }), '背景');
  assert.equal(editor.computeLabel({ name: 'unknown_field' }), 'unknown_field');
  const backdrop = editor.schema().find((s) => s.name === 'backdrop');
  assert.deepEqual(backdrop.selector.select.options.map((o) => o.label), [
    '无 — 玻璃悬浮于仪表盘之上',
    '石头',
    '咖啡',
    '天空',
    '天气 — 随天气状况与时间自适应',
  ]);
  assert.equal(editor.shadowRoot.querySelector('p').textContent, '此编辑器需要 Home Assistant 前端环境。');

  editor.hass = { states: {}, locale: { language: 'en' } };
  await editor.updateComplete;
  assert.equal(editor.computeLabel({ name: 'entity' }), 'Weather entity');
  assert.equal(editor.shadowRoot.querySelector('p').textContent, 'This editor needs the Home Assistant frontend.');
});

test('facts row: mouse wheel and drag scroll it sideways; page keeps the wheel at the ends', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    wind_gust: 27,
    precip_probability: 43,
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const facts = q(root, '.facts');
  assert.equal(qa(root, '.fact').length, 5);
  Object.defineProperty(facts, 'scrollWidth', { configurable: true, get: () => 430 });
  Object.defineProperty(facts, 'clientWidth', { configurable: true, get: () => 300 });
  facts.scrollLeft = 0;

  const wheel = new WheelEvent('wheel', { deltaY: 50, cancelable: true, bubbles: true });
  facts.dispatchEvent(wheel);
  assert.equal(facts.scrollLeft, 50);
  assert.equal(wheel.defaultPrevented, true);

  facts.scrollLeft = 130;
  const edge = new WheelEvent('wheel', { deltaY: 50, cancelable: true, bubbles: true });
  facts.dispatchEvent(edge);
  assert.equal(facts.scrollLeft, 130, 'does not trap the page scroll at the end');
  assert.equal(edge.defaultPrevented, false);

  facts.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 100, bubbles: true, cancelable: true }));
  facts.dispatchEvent(new MouseEvent('pointermove', { clientX: 60, bubbles: true, cancelable: true }));
  assert.equal(facts.scrollLeft, 170);
  assert.equal(facts.classList.contains('dragging'), true);
  facts.dispatchEvent(new MouseEvent('pointerup', { clientX: 60, bubbles: true }));
  assert.equal(facts.classList.contains('dragging'), false);
});

test('hours strip: mouse wheel and drag also scroll it sideways', async () => {
  const { hass } = makeHass();
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const hours = q(root, '.hours');
  assert.ok(qa(root, '.hour').length > 0);
  Object.defineProperty(hours, 'scrollWidth', { configurable: true, get: () => 480 });
  Object.defineProperty(hours, 'clientWidth', { configurable: true, get: () => 300 });
  hours.scrollLeft = 0;

  const wheel = new WheelEvent('wheel', { deltaY: 60, cancelable: true, bubbles: true });
  hours.dispatchEvent(wheel);
  assert.equal(hours.scrollLeft, 60);
  assert.equal(wheel.defaultPrevented, true);

  hours.scrollLeft = 180;
  const edge = new WheelEvent('wheel', { deltaY: 60, cancelable: true, bubbles: true });
  hours.dispatchEvent(edge);
  assert.equal(hours.scrollLeft, 180, 'does not trap the page scroll at the end');
  assert.equal(edge.defaultPrevented, false);

  hours.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 120, bubbles: true, cancelable: true }));
  hours.dispatchEvent(new MouseEvent('pointermove', { clientX: 70, bubbles: true, cancelable: true }));
  assert.equal(hours.scrollLeft, 230);
  assert.equal(hours.classList.contains('dragging'), true);
  hours.dispatchEvent(new MouseEvent('pointerup', { clientX: 70, bubbles: true }));
  assert.equal(hours.classList.contains('dragging'), false);
});

test('zero readings are shown; null and non-numeric attributes are hidden', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    temperature: 0,
    temperature_unit: '°C',
    wind_speed: 0,
    wind_speed_unit: 'km/h',
    wind_bearing: null,
    humidity: 0,
    uv_index: 0,
    wind_gust: null,
    precip_probability: null,
    apparent_temperature: null,
    pressure: null,
    visibility: null,
    dew_point: null,
    cloud_coverage: null,
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  assert.equal(q(root, '.temp').textContent, '0°');
  const facts = qa(root, '.fact');
  assert.equal(facts.length, 3);
  // No wind bearing -> a plain wind icon instead of an arrow pointing nowhere.
  assert.equal(facts[0].querySelector('ha-icon').getAttribute('icon'), 'mdi:weather-windy');
  assert.equal(facts[0].textContent.trim(), '0 km/h');
  assert.equal(facts[1].textContent.trim(), '0%');
  assert.equal(facts[2].textContent.trim(), 'UV 0');
  assert.equal(q(root, '.details'), null, 'null detail attributes are missing, not zero');
});

test('an entity with no optional readings omits the facts and details blocks entirely', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    temperature: 10.4,
    temperature_unit: '°C',
    wind_speed: null,
    humidity: 'unknown',
    uv_index: undefined,
    wind_gust: '',
    precip_probability: null,
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  assert.equal(q(root, '.facts'), null);
  assert.equal(q(root, '.details'), null);
  assert.equal(qa(root, '.fact').length, 0);
  const cls = q(root, 'article').getAttribute('class');
  assert.ok(cls.includes('no-facts'));
  assert.ok(cls.includes('no-details'));
  assert.equal(q(root, '.temp').textContent, '10°');
});

test('unavailable and unknown entity states hide the condition and icon, keeping usable readings', async () => {
  for (const state of ['unavailable', 'unknown']) {
    const { root } = await mount(
      { entity: 'weather.home' },
      {
        states: {
          'weather.home': {
            entity_id: 'weather.home',
            state,
            attributes: { temperature: 4.6, wind_speed: 5, wind_speed_unit: 'km/h' },
          },
        },
      },
    );
    assert.equal(q(root, '.cond'), null, state);
    assert.equal(q(root, '.glyph'), null, state);
    assert.equal(q(root, '.temp').textContent, '5°', state);
    assert.equal(qa(root, '.fact').length, 1);
  }
});

test('air-quality sensor in an unavailable state is ignored even with stale attributes', async () => {
  const { hass } = makeHass();
  hass.states['sensor.home_air_quality'] = {
    entity_id: 'sensor.home_air_quality',
    state: 'unavailable',
    attributes: { aqi_value: 48, aqi_level: '1' },
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  assert.equal(q(root, '.detail.aqi'), null);
  assert.equal(q(root, '.details'), null);
});

test('now range keeps whichever of high/low is reported and hides the missing half', async () => {
  const daily = makeDaily();
  const highOnly = daily.map((d, i) => (i === 0 ? { datetime: d.datetime, condition: d.condition, temperature: 12 } : d));
  const high = await mount(
    { entity: 'weather.home' },
    { callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? highOnly : makeHourly() } } }) },
  );
  assert.equal(q(high.root, '.range').textContent, 'H 12°');

  const lowOnly = daily.map((d, i) => (i === 0 ? { datetime: d.datetime, condition: d.condition, templow: 9 } : d));
  const low = await mount(
    { entity: 'weather.home' },
    { callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? lowOnly : makeHourly() } } }) },
  );
  assert.equal(q(low.root, '.range').textContent, 'L 9°');

  const zh = await mount(
    { entity: 'weather.home' },
    {
      locale: { language: 'zh-Hans' },
      callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? lowOnly : makeHourly() } } }),
    },
  );
  assert.equal(q(zh.root, '.range').textContent, '低 9°');

  const neither = daily.map((d, i) => (i === 0 ? { datetime: d.datetime, condition: d.condition } : d));
  const none = await mount(
    { entity: 'weather.home' },
    { callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? neither : makeHourly() } } }) },
  );
  assert.equal(q(none.root, '.range'), null);
});

test('hourly cells hide missing icons and show a dash for missing temperatures', async () => {
  const hourly = makeHourly();
  hourly[0] = { datetime: hourly[0].datetime };
  hourly[1] = { datetime: hourly[1].datetime, temperature: 5 };
  hourly.push({ datetime: 'not-a-date', condition: 'sunny', temperature: 9 });
  const { root } = await mount(
    { entity: 'weather.home' },
    { callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? makeDaily() : hourly } } }) },
  );
  const cells = qa(root, '.hour');
  assert.equal(cells.length, 10);
  assert.equal(cells[0].querySelector('.htemp').textContent, '–');
  assert.equal(cells[0].querySelector('.hglyph').children.length, 0);
  assert.equal(cells[0].querySelector('.rain').textContent, '');
  assert.equal(cells[1].querySelector('.htemp').textContent, '5°');
  assert.equal(cells[1].querySelector('.hglyph').children.length, 0);
  assert.equal(root.textContent.includes('NaN'), false);
  assert.equal(root.textContent.includes('undefined'), false);
});

test('daily rows hide missing temperatures and drop them from the shared scale', async () => {
  const daily = makeDaily();
  daily[0] = { datetime: daily[0].datetime, condition: 'sunny', precipitation: 2.4 };
  daily[1] = { datetime: daily[1].datetime, condition: null, templow: 8 };
  daily.push({ datetime: 'not-a-date', condition: 'rainy', temperature: 50, templow: 40 });
  const { root } = await mount(
    { entity: 'weather.home' },
    { callWS: async (msg) => ({ response: { [msg.target.entity_id]: { forecast: msg.service_data.type === 'daily' ? daily : makeHourly() } } }) },
  );
  const rows = qa(root, '.day');
  assert.equal(rows.length, 6);
  assert.equal(rows[0].querySelector('.dlow').textContent, '–');
  assert.equal(rows[0].querySelector('.dhigh').textContent, '–');
  assert.equal(rows[0].querySelector('.fill'), null);
  assert.equal(rows[0].querySelector('.dot'), null);
  assert.equal(rows[0].querySelector('.drain').textContent, '2 mm');
  assert.ok(rows[0].querySelector('.dglyph ha-icon'));
  assert.equal(rows[1].querySelector('.dlow').textContent, '8°');
  assert.equal(rows[1].querySelector('.dhigh').textContent, '–');
  assert.equal(rows[1].querySelector('.fill'), null);
  assert.equal(rows[1].querySelector('.dglyph ha-icon'), null);
  // Remaining days: lows 8/9/9/10, highs 12/11/11/11 -> lo 8, hi 12, span 4.
  // The invalid 40/50 row must not stretch the scale.
  assert.match(rows[2].querySelector('.fill').getAttribute('style'), /left:\s*0%/);
  assert.match(rows[2].querySelector('.fill').getAttribute('style'), /right:\s*0%/);
  assert.match(rows[3].querySelector('.fill').getAttribute('style'), /left:\s*25%/);
  assert.equal(root.textContent.includes('NaN'), false);
});

test('sun strip skips unparseable times and shows only the valid parts', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    sunrise: 'soon',
    sunset: '17:42',
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states });
  const sun = qa(root, '.sunit');
  assert.equal(sun.length, 1);
  assert.equal(sun[0].getAttribute('title'), 'Sunset');
  assert.equal(sun[0].querySelector('.sval').textContent, '17:42');
  assert.equal(q(root, '.aside .sval ha-icon'), null);
});


const LIFE_INDICES = [
  { type: 'drsg', title: '穿衣指数', title_cn: '穿衣指数', brf: '较舒适', level: '4', txt: '建议着薄外套、开衫牛仔衫裤等服装。' },
  { type: 'sport', title: '运动指数', title_cn: '运动指数', brf: '较不宜', level: '3', txt: '有降水，推荐您在室内进行健身休闲运动。' },
  { type: 'comf', title: '舒适度指数', title_cn: '舒适度指数', brf: '舒适', level: '1' },
  { type: 'gls', title: '太阳镜指数', title_cn: '太阳镜指数', brf: '不需要', level: '1', txt: '不需要佩戴太阳镜。' },
  { bogus: true },
];

test('life: qweather_pro indices fill the wide footer strip and open the detail popup', async () => {
  const base = makeHass();
  const calls = [];
  const { root, card } = await mount(
    { entity: 'weather.home' },
    {
      states: base.hass.states,
      callWS: async (msg) => {
        calls.push(msg);
        if (msg.domain === 'qweather_pro') return { response: { indices: LIFE_INDICES } };
        return base.hass.callWS(msg);
      },
    },
  );
  const lifeCall = calls.find((c) => c.domain === 'qweather_pro');
  assert.deepEqual(lifeCall, {
    type: 'call_service',
    domain: 'qweather_pro',
    service: 'get_weather',
    service_data: { keys: ['indices'] },
    target: { entity_id: 'weather.home' },
    return_response: true,
  });
  assert.equal(q(root, '.weather').classList.contains('has-life'), true);
  assert.ok(q(root, '.aside .life'));
  assert.equal(q(root, '.aside .life').getAttribute('aria-label'), 'Life indices');
  assert.equal(q(root, '.sun'), null, 'the life strip replaces the sun strip');
  const chips = qa(root, '.life-chip');
  assert.equal(chips.length, 3, 'only the three common indices stay pinned in the strip (no scrolling)');
  assert.deepEqual(
    chips.map((c) => q(c, '.life-chip-title').textContent),
    ['穿衣', '运动', '舒适度'],
    'the strip prefers common indices; glasses only stays in the full popup',
  );
  assert.equal(chips[0].tagName, 'BUTTON');
  assert.equal(chips[0].querySelector('ha-icon').getAttribute('icon'), 'mdi:tshirt-crew-outline');
  assert.equal(q(chips[0], '.life-chip-title').textContent, '穿衣');
  assert.equal(q(chips[0], '.life-chip-brf').textContent, '较舒适');
  assert.equal(chips[0].getAttribute('title'), '穿衣指数 · 较舒适');
  assert.equal(chips[1].querySelector('ha-icon').getAttribute('icon'), 'mdi:run');

  chips[2].click();
  await settle(card);
  const dialog = q(root, 'dialog.fact-dialog');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute('aria-label'), 'Life indices');
  assert.equal(q(dialog, '.sheet-title').textContent, 'Life indices');
  const rows = qa(dialog, '.life-row');
  assert.equal(rows.length, 4, 'the popup still lists every index');
  assert.equal(q(rows[0], '.life-name').textContent, '穿衣指数');
  assert.equal(q(rows[0], '.life-badge').textContent, '较舒适');
  assert.equal(q(rows[0], '.life-desc').textContent, '建议着薄外套、开衫牛仔衫裤等服装。');
  assert.equal(rows[0].classList.contains('active'), false);
  assert.equal(rows[2].classList.contains('active'), true, 'the clicked index is highlighted');
  assert.equal(q(rows[2], '.life-desc'), null);
  dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await settle(card);
  assert.equal(q(root, 'dialog.fact-dialog'), null);

  // Chinese labels: short chip titles and popup copy.
  const zhBase = makeHass();
  const zh = await mount(
    { entity: 'weather.home' },
    {
      states: zhBase.hass.states,
      locale: { language: 'zh-Hans' },
      callWS: async (msg) => {
        if (msg.domain === 'qweather_pro') return { response: { indices: LIFE_INDICES } };
        return zhBase.hass.callWS(msg);
      },
    },
  );
  assert.equal(q(zh.root, '.life-chip-title').textContent, '穿衣');
  q(zh.root, '.life-chip').click();
  await settle(zh.card);
  assert.equal(q(zh.root, 'dialog.fact-dialog').getAttribute('aria-label'), '生活指数');
});

test('life: integrations without indices keep the sun strip and skip repeated requests', async () => {
  const base = makeHass();
  base.hass.states['weather.home'].attributes = {
    ...base.hass.states['weather.home'].attributes,
    sunrise: '06:57',
    sunset: '17:42',
  };
  const calls = [];
  const { root, card, hass } = await mount(
    { entity: 'weather.home' },
    {
      states: base.hass.states,
      callWS: async (msg) => {
        calls.push(msg);
        if (msg.domain === 'qweather_pro') throw new Error('Service qweather_pro.get_weather not found');
        return base.hass.callWS(msg);
      },
    },
  );
  const indexCalls = () => calls.filter((c) => c.domain === 'qweather_pro').length;
  assert.equal(q(root, '.weather').classList.contains('has-life'), false);
  assert.equal(q(root, '.life'), null);
  assert.equal(qa(root, '.sunit').length, 3, 'the sun strip remains the footer fallback');
  assert.equal(indexCalls(), 1);
  card.hass = { ...hass, states: { ...hass.states, 'sensor.other': { entity_id: 'sensor.other', state: '1', attributes: {} } } };
  await settle(card);
  assert.equal(indexCalls(), 1, 'a failed lookup is cached instead of retried on every hass update');
});

test('facts: warning and briefing pills use two-character labels; inactive ones stay hidden', async () => {
  const { hass } = makeHass();
  hass.states['weather.home'].attributes = {
    ...hass.states['weather.home'].attributes,
    wind_gust: 27.1,
    precip_probability: 43,
  };
  hass.states['sensor.home_weather_warnings'] = {
    entity_id: 'sensor.home_weather_warnings',
    state: '海上大风防御提醒',
    attributes: { title: '海上大风防御提醒', text: '受强冷空气影响，阵风9级。', color: 'red' },
  };
  hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '10分钟后开始下小雨，50分钟后就停了',
    attributes: { '15:55': '0.00 mm', '16:00': '0.20 mm' },
  };
  const { root } = await mount({ entity: 'weather.home' }, { states: hass.states, locale: { language: 'zh-Hans' } });
  const warn = q(root, '.fact.warn');
  const brief = q(root, '.fact.brief');
  assert.ok(warn);
  assert.ok(brief);
  assert.equal(warn.textContent.trim(), '预警');
  assert.equal(warn.getAttribute('aria-label'), '气象预警: 海上大风防御提醒');
  assert.equal(warn.getAttribute('title'), '海上大风防御提醒 — 受强冷空气影响，阵风9级。');
  assert.equal(brief.textContent.trim(), '简报');
  assert.equal(brief.getAttribute('aria-label'), '降水简报: 10分钟后开始下小雨，50分钟后就停了');
  assert.equal(brief.getAttribute('title'), '10分钟后开始下小雨，50分钟后就停了');

  // No warning sensor: the warning pill is simply absent.
  const noWarn = makeHass();
  noWarn.hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '10分钟后开始下小雨，50分钟后就停了',
    attributes: {},
  };
  const onlyBrief = await mount({ entity: 'weather.home' }, { states: noWarn.hass.states });
  assert.equal(q(onlyBrief.root, '.fact.warn'), null);
  assert.ok(q(onlyBrief.root, '.fact.brief'));
});

test('facts: precipitation briefing hides when the next two hours are dry', async () => {
  const allZero = makeHass();
  allZero.hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '10分钟后开始下小雨，50分钟后就停了',
    attributes: { '15:55': '0.00 mm', '16:00': '0.00 mm' },
  };
  const zero = await mount({ entity: 'weather.home' }, { states: allZero.hass.states });
  assert.equal(qa(zero.root, '.fact.brief').length, 0, 'an all-zero series means no rain to brief');

  const dryText = makeHass();
  dryText.hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '未来两小时没有降水',
    attributes: {},
  };
  const dry = await mount({ entity: 'weather.home' }, { states: dryText.hass.states, locale: { language: 'zh-Hans' } });
  assert.equal(qa(dry.root, '.fact.brief').length, 0);

  const englishDry = makeHass();
  englishDry.hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: 'No precipitation in the next 2 hours',
    attributes: {},
  };
  const dryEn = await mount({ entity: 'weather.home' }, { states: englishDry.hass.states });
  assert.equal(qa(dryEn.root, '.fact.brief').length, 0);

  const wet = makeHass();
  wet.hass.states['sensor.home_precipitation_forecast'] = {
    entity_id: 'sensor.home_precipitation_forecast',
    state: '未来两小时没有降水',
    attributes: { '15:55': '0.00 mm', '16:00': '0.20 mm' },
  };
  const rainy = await mount({ entity: 'weather.home' }, { states: wet.hass.states, locale: { language: 'zh-Hans' } });
  const brief = q(rainy.root, '.fact.brief');
  assert.ok(brief, 'readings that show rain win over a stale summary');
  assert.equal(brief.textContent.trim(), '简报');
  assert.equal(brief.getAttribute('title'), '未来两小时没有降水');
});
