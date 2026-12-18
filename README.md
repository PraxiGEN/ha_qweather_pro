<div align="right">
  <strong>English</strong> | <a href="./README_CN.md">中文版</a>
</div>

# <img src="custom_components/qweather_pro/brand/icon.png" width="64"> QWeather Pro for Home Assistant

[![Release](https://img.shields.io/github/v/release/PraxiGEN/ha_qweather_pro)](https://github.com/PraxiGEN/ha_qweather_pro/releases)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/PraxiGEN/ha_qweather_pro/blob/main/LICENSE)
[![Marketplace](https://img.shields.io/badge/Marketplace-Available-blue.svg)](https://www.hacs.xyz/docs/marketplace/)

<img src="img/Flatwhite-宽版-深色.jpeg" alt="Flatwhite Weather Card on a Home Assistant dashboard" width="100%">

## A deeply customized advanced QWeather (HeWeather) integration for Home Assistant.

Uses a one-account-entry architecture with one location subentry per city, plus JWT (EdDSA) authentication and two bundled weather cards: the native SVG QWeather Pro Card and the Liquid Glass Flatwhite Weather Card.

## ✨ Core Features

### Architecture

- The account entry stores credentials only; each city is a location subentry.
- Forecast steps, refresh interval and custom UI switches are set in each location subentry's **Configure** dialog.
- Adding another city does not repeat credential setup.

### Security

- JWT (EdDSA) authentication is enabled by default.
- An Ed25519 key pair is generated locally and only the private key is stored, protecting your API quota from unauthorized use.

### Performance

- Backend: DataUpdateCoordinator with concurrent requests and smart caching to minimize API usage.
- Frontend: no third-party chart libraries — QWeather Pro Card renders temperature trends with native SVG, and Flatwhite Weather Card ships as a self-contained Lit bundle.

### Data

- Minutely precipitation: native API-driven precipitation summary (e.g. "No precipitation in the next two hours").
- Weather summary: logically synthesized hourly weather trend summary.
- Rich sensors: AQI with detailed components, today's temperature range, active alert title, weather summary and more.

### Visuals

- **QWeather Pro Card** (`custom:qweather-pro-card`): native SVG card with list / chart styles, 7-day and 24-hour forecast switching, and mouse-wheel zoom plus panning on the hourly chart.
- **Flatwhite Weather Card** (`custom:flatwhite-weather-card`, new in 2.0.0): Liquid Glass card with a responsive wide / narrow layout, hourly strip, six-day shared-scale temperature-range bars, weather-warning and precipitation-briefing popups, lifestyle-index strip and popup, plus a visual editor for appearance, backdrop, details style and reduced effects. Works with any Home Assistant weather entity.
- **Optional detail popup:** when `custom_more_info` is enabled on a location, replaces HA's native more-info dialog with lifestyle indices and full alert details.
- See [Dashboard Cards](md/DOCS.md) for screenshots and configuration options.

### i18n

- System language is synced to the QWeather API (30+ languages); minutely precipitation and life indices use the documented fallback.

## 📦 Installation

### Via Marketplace (Recommended)

> Since Home Assistant **2026.11**, HACS is built in as the system **Marketplace** at **Settings > Marketplace**. No separate HACS installation is required.

[![Open QWeather Pro in Home Assistant Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=PraxiGEN&repository=ha_qweather_pro&category=integration)

Or manually:

1. Open Home Assistant and go to **Settings > Marketplace**.
2. Search for **QWeather Pro**.
3. Open the detail page and click **Install**.
4. Go to **Settings > Devices & Services > Add Integration**, search for **QWeather Pro**, and complete the setup wizard.

> Restart Home Assistant only if prompted after installation or update.

### Manual Installation

1. Download the latest release from [GitHub Releases](https://github.com/PraxiGEN/ha_qweather_pro/releases/latest):
   - `qweather_pro.zip` — the integration, including the bundled cards.
   - `flatwhite-weather-card.js` — the standalone card asset for use without QWeather Pro.
2. Extract and place `custom_components/qweather_pro` into the Home Assistant `custom_components` directory.
3. Restart Home Assistant.
4. Go to **Settings > Devices & Services > Add Integration**, search for **QWeather Pro**, and add it.

## 📖 Documentation Navigation

- [Detailed Configuration & Usage Guide (DOCS.md)](md/DOCS.md)
- [Release Notes (CHANGELOG.md)](md/CHANGELOG.md)

## Special Thanks

This project was optimized with AI assistance and deeply refactored from the original project:
[dscao/qweather](https://github.com/dscao/qweather)

The bundled **Flatwhite Weather Card** is a standalone Lit reimplementation of the weather card from [flatwhiteflow/flatwhite-ha](https://github.com/flatwhiteflow/flatwhite-ha) (MIT); attribution is kept in the built asset.

## 📜 Disclaimer

- This project is not officially affiliated with QWeather.
- Meteorological data is provided by QWeather.
- Please comply with QWeather's API usage policies.

## 🤝 Contributing

Contributions are welcome.

1. Submit issues for bug reports or feature requests.
2. Submit pull requests to contribute code.
3. Join discussions to share ideas or suggestions.

## 📄 License

This project is open-sourced under the MIT License. See the LICENSE file for details.

## ❤️ Support

If this project helps you, please consider giving it a star.

---

## Compatible Version

- **Home Assistant 2026.9.0+**
  The minimum supported version is Home Assistant 2026.9.0, using native subentry APIs and probatio schemas.

> **[ACTION REQUIRED]** 1.2.x cannot jump directly to 2.0.0. Upgrade to 1.3.x first so automatic migration can complete, then upgrade to 2.0.0; 2.0.0 no longer includes the v1 migration layer. See the upgrade guide in [DOCS.md](md/DOCS.md).
