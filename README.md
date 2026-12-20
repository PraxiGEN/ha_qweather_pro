<div align="right">
  <strong>English</strong> | <a href="./README_CN.md">中文版</a>
</div>

# <img src="custom_components/qweather_pro/brand/icon.png" width="64"> QWeather Pro for Home Assistant

[![Release](https://img.shields.io/github/v/release/PraxiGEN/ha_qweather_pro)](https://github.com/PraxiGEN/ha_qweather_pro/releases)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/PraxiGEN/ha_qweather_pro/blob/main/LICENSE)
[![Marketplace](https://img.shields.io/badge/Marketplace-Available-blue.svg)](https://www.hacs.xyz/docs/marketplace/)
[![Home Assistant 2026.9.0 or newer](https://img.shields.io/badge/Home%20Assistant-2026.9.0%2B-41bdf5.svg)](https://spook.boo/installation)

<img src="img/Glass-宽版-深色.jpeg" alt="Glass Weather Card on a Home Assistant dashboard" width="100%">

## A deeply customized advanced QWeather (HeWeather) integration for Home Assistant.

Uses a one-account-entry architecture with one location subentry per city, plus JWT (EdDSA) authentication and two bundled weather cards: the native SVG QWeather Pro Card and the Glass Weather Card (Liquid Glass style).

## ✨ Core Features

- 🏗️ **Account + subentry architecture**: One account entry holds credentials; each city is an independent location subentry. Forecast steps, refresh interval and custom UI are configured per subentry, so adding a city never repeats credential setup.
- 🔐 **JWT (EdDSA) authentication**: An Ed25519 key pair is generated locally and only the private key is stored, protecting your API quota from unauthorized use.
- ⚡ **High performance, zero dependencies**: Backend DataUpdateCoordinator with concurrent requests and smart caching; frontend uses no third-party chart libraries — cards render with native SVG or a self-contained Lit bundle.
- 📊 **Rich weather data**: Minutely precipitation briefings, hourly weather summaries, plus sensors for AQI (with detailed components), today's temperature range, active alert titles, weather summaries and more.
- 🃏 **QWeather Pro Card** (`custom:qweather-pro-card`): native SVG with list / chart styles, 7-day / 24-hour switching, and mouse-wheel zoom plus panning on the hourly chart.
- 🥂 **Glass Weather Card** (`custom:glass-weather-card`): Liquid Glass style with responsive wide / narrow layout, hourly strip, daily temperature-range bars, alert / precipitation / lifestyle-index popups and a visual editor. QWeather entities always show place / hourly / daily pills: a single location renders a static place readout, multiple locations switch in one click, and counts follow the available data, backed by service-based alerts, precipitation briefings, lifestyle indices and air quality; works with any Home Assistant weather entity.
- 🪟 **Optional detail popup**: when `custom_more_info` is enabled, replaces HA's native more-info dialog with lifestyle indices and full alert details.
- 🌍 **Full-chain internationalization**: system language is synced to the QWeather API (30+ languages), with documented fallbacks for minutely precipitation and lifestyle indices. See [Dashboard Cards](md/DOCS.md) for screenshots and configuration options.

## 📦 Installation

You need **Home Assistant 2026.9.0** or newer.

### Via Marketplace (Recommended)

> Since Home Assistant **2026.11**, HACS is built in as the system **Marketplace** at **Settings > Marketplace**; on earlier versions, install [HACS](https://www.hacs.xyz/) separately first.

[![Open QWeather Pro in Home Assistant Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=PraxiGEN&repository=ha_qweather_pro&category=integration)

Or manually:

1. Open Home Assistant and go to **Settings > Marketplace**.
2. Search for **QWeather Pro**.
3. Open the detail page and click **Install**.
4. Go to **Settings > Devices & Services > Add Integration**, search for **QWeather Pro**, and complete the setup wizard.

> Restart Home Assistant only if prompted after installation or update.

> **[ACTION REQUIRED]** 1.2.x cannot jump directly to 2.0.0. Upgrade to 1.3.x first so automatic migration can complete, then upgrade to 2.0.0; 2.0.0 no longer includes the v1 migration layer. See the upgrade guide in [DOCS.md](md/DOCS.md).

## 🔗 More

- **Documentation:** [Configuration & Usage Guide (DOCS.md)](md/DOCS.md) | [Release Notes (CHANGELOG.md)](md/CHANGELOG.md)
- **Credits:** [dscao/qweather](https://github.com/dscao/qweather) (basis of the deep refactor).
- **Contributing:** Issues and Pull Requests are welcome. Please read [CONTRIBUTING.md](https://github.com/PraxiGEN/.github/blob/main/CONTRIBUTING.md) before contributing.
- **AI Assistance:** Developed with the help of AI coding agents.
- **Disclaimer:** This project is not officially affiliated with QWeather. Meteorological data is provided by QWeather; please comply with its API usage policies.
- **License:** [MIT](LICENSE).

## ⭐ Support

If it helps you, a Star is welcome — and so is sharing it with someone who needs it.
