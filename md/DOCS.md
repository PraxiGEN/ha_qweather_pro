# Documentation (Usage Guide)

Applies to QWeather Pro 2.0.0 and later. Minimum Home Assistant version: **2026.9.0**. Screenshots can be clicked to open the full-size image.

## 📑 Contents

- [Configuration Model](#configuration-model)
- [Configuration](#configuration)
- [Dashboard Cards](#dashboard-cards)
- [Weather Data Service](#weather-data-service)
- [Upgrading from 1.x](#upgrading-from-1x)

## 🧩 Configuration Model

2.0.0 uses the 1.3.x subentry structure as its only structure:

- One **account entry** stores the API Host and credentials only.
- Each city is a **location subentry** under that account, with its own forecast steps, refresh interval and UI switches.
- Credentials are entered once. Add more cities from the account entry page; edit each city through its Configure dialog.
- Account credentials are changed with **Reconfigure** on the account entry; location options are changed with **Configure** on the subentry.

<a href="../img/条目页面.jpeg"><img src="../img/条目页面.jpeg" alt="QWeather Pro integration page with the account entry and location subentries" width="100%"></a>

## ⚙️ Configuration

### 1. Obtain QWeather Credentials

Go to the [QWeather Console](https://console.qweather.com):

- **JWT (recommended and default):** add a JSON Web Token credential to your project.
  - Project ID and Key ID: shown on the detail page of the corresponding project.
  - Developer ID (Iss): check under **Console > Settings** — a 10-character alphanumeric string starting with "Q".
- **API KEY:** obtain a regular API KEY. Keep in mind that QWeather will restrict API KEY requests and SDK 5+ drops support for it; the integration therefore forces a 100-minute refresh interval in this mode.
- Obtain your personal **API Host**.

### 2. Add the Account and First Location

1. Go to **Settings > Devices & Services > Add Integration** and search for **QWeather Pro**.
2. Fill in:
   - **API server address (Host):** your personal API Host.
   - **Location:** defaults to the HA latitude/longitude; a city name, city ID (China only) or `longitude,latitude` also works.
   - **Use JWT:** enabled by default. Disable it only for API KEY authentication.
   - **API KEY:** required when JWT is disabled.
3. In JWT mode, the next step displays the generated **public key** and its SHA256 fingerprint:
   - Copy the public key into the JWT credential settings in the QWeather Console.
   - Enter the Project ID, Key ID and Developer ID (Iss) in Home Assistant.
   - The private key is generated and stored locally; only the public key is shown.
4. Choose the city from the search results. This creates the account entry and its first location subentry.

| Add account and first location | JWT authentication | Confirm city |
| --- | --- | --- |
| <a href="../img/和风天气集成添加界面.jpeg"><img src="../img/和风天气集成添加界面.jpeg" alt="Add account and first location form" width="240"></a> | <a href="../img/和风天气JWT认证界面.jpeg"><img src="../img/和风天气JWT认证界面.jpeg" alt="JWT authentication step" width="240"></a> | <a href="../img/和风天气确认城市位置界面.jpeg"><img src="../img/和风天气确认城市位置界面.jpeg" alt="Confirm city location" width="240"></a> |

### 3. Add or Edit Location Subentries

- Open the QWeather Pro entry in **Settings > Devices & Services**, then use the location subentry control to add another city. Search and select from the results; a duplicate location is rejected.
- Open a location subentry and choose **Configure** to change:
  - Refresh interval, 5–1440 minutes (JWT only; API KEY is fixed at 100 minutes and has no control).
  - Daily forecast steps: 3, 7 or 10 days.
  - Hourly forecast steps: 24, 72 or 168 hours.
  - Enable custom UI support (`custom_ui`).
  - Override the native more-info dialog (`custom_more_info`).
- A location itself cannot be edited. To change the city, delete the subentry and add it again.

<a href="../img/选项流页面.jpeg"><img src="../img/选项流页面.jpeg" alt="Location subentry options dialog" width="400"></a>

Each location subentry creates a weather device with its companion sensors (precipitation briefing, air quality, weather warnings, real-time temperature and humidity, weather summary and more):

<a href="../img/服务页面.jpeg"><img src="../img/服务页面.jpeg" alt="QWeather Pro location device page showing the weather entity and companion sensors" width="100%"></a>

### 4. Reconfigure the Account (Main Entry)

Open the QWeather Pro account entry in **Settings > Devices & Services** and choose **Reconfigure** to change account-level settings. The location is **not** changed here; edit location options through **Configure** on the corresponding subentry.

Changeable settings:

- **API server address (Host):** switch to a different personal API Host.
- **Authentication method:** switch between JWT and API KEY.
  - Switching to JWT when a key pair already exists offers **Keep current configuration (reuse key pair)** (reuse the existing Project ID, Key ID, Developer ID (Iss) and private key with no console changes) or **Regenerate JWT (new key pair)** (copy the new public key into the QWeather Console).
  - Switching to JWT for the first time from API KEY generates a new key pair and walks through the JWT setup.
  - Switching back to API KEY automatically clears the stored JWT credentials so no old private key remains.
- **API KEY:** required when JWT is disabled; the refresh interval is locked to 100 minutes in this mode.

On submit, the integration validates the credentials using the coordinates of the **first location subentry**; the change applies to **all locations** under the account and triggers an automatic reload. If JWT authentication fails, you are guided to re-enter the JWT parameters.

## 🎴 Dashboard Cards

Custom cards are registered only when at least one location enables "Enable custom UI support" (`custom_ui`); "Override the native more-info dialog" (`custom_more_info`) only injects the more-info dialog script and does not register cards. After enabling the switch, follow any Home Assistant prompt to reload or restart, then add a card to a Lovelace dashboard.

### QWeather Pro Card

The built-in native SVG card (zero external dependencies):

```yaml
type: custom:qweather-pro-card
entity: weather.qweather_pro_<city>_weather
```

Replace `<city>` with the entity ID created for that location. The card supports list and chart styles, a 7-day / 24-hour toggle, and mouse-wheel zoom plus panning on the hourly chart.

<a href="../img/和风天气卡片-深色.jpeg"><img src="../img/和风天气卡片-深色.jpeg" alt="QWeather Pro Card, dark theme" width="300"></a>

### Glass Weather Card

A Liquid Glass weather card bundled with the integration and available whenever `custom_ui` is enabled. It also works with any Home Assistant `weather` entity.

To use it outside QWeather Pro, download `glass-weather-card.js` from the [ha-glass-weather-card](https://github.com/PraxiGEN/ha-glass-weather-card/releases) Release assets and add it as a module Lovelace resource.

```yaml
type: custom:glass-weather-card
entity: weather.qweather_pro_<city>_weather
```

<table align="center">
  <tr>
    <td colspan="2" align="center">
      <a href="../img/Glass-宽版-深色.jpeg"><img src="../img/Glass-宽版-深色.jpeg" width="600" alt="Glass Weather Card, wide dark"></a>
      <br>QWeather (wide, dark)
    </td>
  </tr>
  <tr>
    <td align="center">
      <a href="../img/通用-窄版-天气.jpeg"><img src="../img/通用-窄版-天气.jpeg" width="240" alt="Glass Weather Card, generic weather entity narrow"></a>
      <br>Generic (narrow)
    </td>
    <td align="center">
      <a href="../img/Glass-窄版-和风.jpeg"><img src="../img/Glass-窄版-和风.jpeg" width="240" alt="Glass Weather Card, QWeather narrow"></a>
      <br>QWeather (narrow)
    </td>
  </tr>
</table>

#### Layout

- Current conditions, a horizontally scrollable upcoming-hours strip (current plus the next 10 hours by default; QWeather Pro offers the 10 / 24 / 48 / 72 / 168-hour switches its data actually supports; precipitation is shown from 0.2 mm) and daily temperature-range bars on one shared scale (6 days by default with a 6 / 10-day switch drawn from the days actually available: 3 days of data shows 3, up to 7 days shows 6; the 10-day list scrolls within a six-row viewport with faded edges).
- Wide cards move the week list to a right-hand sidebar and show four everyday lifestyle indices (clothing, flu and sport priority) in a single row at the bottom; that area is hidden when no indices are available. Clicking an index chip opens the full lifestyle index list with descriptions, while clicking the current conditions opens Home Assistant's more-info dialog.
- The controls column beside the temperature always shows three pills for QWeather Pro entities: place, hourly and daily. A single location renders the place pill as a static readout (location icon and name, no chevron), while multiple locations switch in one click without rebuilding the card; hourly / daily count pills offer the choices the available data supports and remember the pick per entity, falling back to a static current count when no alternative fits. Hidden for generic weather entities.
- Weather warnings and the minutely precipitation briefing appear as compact pills at the start of the facts row. Clicking them opens detail dialogs: the full alert (issuer, issue time, safety instructions) or the two-hour precipitation summary with 5-minute bars. Inactive warnings and dry briefings hide automatically.
- Additional readings (air quality, feels-like temperature, pressure, visibility, dew point, cloud cover) render as labelled 2×2 tiles on wide cards and compact capsules on narrow cards. Missing values are omitted.

#### Options

| Option | Values | Description |
| --- | --- | --- |
| `entity` | `weather.*` (required) | Weather entity to display |
| `details_style` | `auto` (default), `tiles`, `capsules` | `auto` uses capsules at ≤640 px container width and 2×2 tiles on wider cards |
| `appearance` | `auto` (default), `light`, `dark` | Follow the Home Assistant theme, or force light / dark |
| `backdrop` | `stone`, `coffee`, `sky`, `weather` | Optional page backdrop behind the glass; omit for none. `weather` follows the condition and time of day |
| `effects` | `full` (default), `reduced` | `reduced` removes blur and layered shadows for weaker GPUs |
| `name` | string | Kept for backward config compatibility; the card shows no title |

The card reads forecasts through `weather.get_forecasts`. With QWeather Pro entities, weather warnings, the precipitation briefing, lifestyle indices and air quality all come from the `qweather_pro.get_weather` service without reading any sensor entity; other integrations omit those blocks when the data is unavailable.

## 🛠 Weather Data Service

Use `qweather_pro.get_weather` to fetch the full dataset from a weather entity, device or area through Developer Tools > Actions. Pass `keys` to limit the response to specific blocks:

```yaml
action: qweather_pro.get_weather
target:
  entity_id: weather.qweather_pro_<city>_weather
data:
  keys:
    - aqi
    - warning
```

Supported keys: `city`, `now`, `daily`, `hourly`, `aqi`, `warning`, `indices`, `weather_abstract`, `minutely_detail`, `minutely_summary`, `update_time`, `attributions`. Omit `keys` to return everything.

## ⬆️ Upgrading from 1.x

**[ACTION REQUIRED]** 1.2.x cannot jump directly to 2.0.0.

| From -> To | Result |
|---|---|
| 1.3.x -> 2.0.0 | Direct upgrade on HA 2026.9.0+ |
| 1.2.x -> 1.3.x | Automatic migration to account + location subentries |
| 1.2.x -> 2.0.0 | Not supported; install 1.3.x first |
| 1.3.x+ -> 1.2.x | Not supported; v2 data cannot be downgraded |

If a v1 entry is loaded by 2.0.0, setup fails and a persistent Repairs issue explains the required two-step upgrade.
