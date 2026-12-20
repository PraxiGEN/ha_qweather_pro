# 使用指南 (Documentation)

适用于和风天气 Pro 2.0.0 及以上版本。最低 Home Assistant 版本：**2026.9.0**。

## 📑 目录

- [配置模型](#配置模型)
- [配置](#配置)
- [仪表盘卡片](#仪表盘卡片)
- [天气数据服务](#天气数据服务)
- [从 1.x 升级](#从-1x-升级)

## 🧩 配置模型

2.0.0 以 1.3.x 引入的子条目结构为唯一结构：

- 1 个**账号条目**仅保存 API Host 与凭据。
- 每个城市是该账号下的 1 个**位置子条目**，各自持有预报步长、刷新间隔与 UI 开关。
- 凭据只需填写一次。新增城市在账号条目页完成；修改某个城市通过对应子条目的「配置」。
- 账号凭据在主条目用「重新配置」修改；位置选项在子条目用「配置」修改。

<a href="../img/条目页面.jpeg"><img src="../img/条目页面.jpeg" alt="QWeather Pro 集成条目页：账号条目下的位置子条目" width="100%"></a>

## ⚙️ 配置

### 1. 获取和风天气凭据

前往[和风天气控制台](https://console.qweather.com)：

- **JWT（推荐，默认）**：在项目中添加 JSON Web Token 凭据。
  - 项目 ID（Project ID）与凭据 ID（Key ID）：在对应项目的详情页查看。
  - 开发者 ID（Iss）：在**控制台-设置**中查看，Q 开头的 10 位字母/数字。
- **API KEY**：获取普通的 API KEY。和风天气将限制 API KEY 请求且 SDK 5+ 不再支持，因此该模式下集成强制 100 分钟刷新间隔。
- 获取个人专属 **API Host**。

### 2. 添加账号与首个城市

1. 进入**设置 > 设备与服务 > 添加集成**，搜索 **QWeather Pro**。
2. 填写：
   - **API 服务器地址（Host）**：个人 API Host。
   - **地理位置**：默认取 HA 的经纬度；城市名、城市 ID（仅支持中国区域）或 `经度,纬度` 也可识别。
   - **使用 JWT**：默认开启。仅在使用 API KEY 时关闭。
   - **API KEY**：关闭 JWT 时必填。
3. JWT 模式下，下一步会显示生成的**公钥**及 SHA256 指纹：
   - 将公钥填入和风天气控制台的 JWT 凭据设置。
   - 在 HA 中填写项目 ID（Project ID）、凭据 ID（Key ID）与开发者 ID（Iss）。
   - 私钥在本地生成并保存，界面只展示公钥。
4. 从搜索结果中选择城市。完成后即创建账号条目及其首个位置子条目。

| 添加账号与首个位置 | JWT 认证 | 确认城市 |
| --- | --- | --- |
| <a href="../img/和风天气集成添加界面.jpeg"><img src="../img/和风天气集成添加界面.jpeg" alt="添加账号与首个位置表单" width="240"></a> | <a href="../img/和风天气JWT认证界面.jpeg"><img src="../img/和风天气JWT认证界面.jpeg" alt="JWT 认证步骤" width="240"></a> | <a href="../img/和风天气确认城市位置界面.jpeg"><img src="../img/和风天气确认城市位置界面.jpeg" alt="确认城市位置" width="240"></a> |

### 3. 新增或修改位置子条目

- 在**设置 > 设备与服务**中打开 QWeather Pro 条目，通过位置子条目入口添加其他城市；搜索后从结果中选择，重复位置会被拒绝。
- 打开某个位置子条目，选择**配置**可修改：
  - 刷新间隔：5–1440 分钟（仅 JWT；API KEY 固定 100 分钟，不显示该控件）。
  - 逐日预报天数：3 / 7 / 10 天。
  - 逐小时预报小时数：24 / 72 / 168 小时。
  - 启用自定义前端 UI 支持（`custom_ui`）。
  - 覆盖原生详情弹窗（`custom_more_info`）。
- 位置本身不可编辑。需要更换城市时，请删除该子条目后重新添加。

<a href="../img/选项流页面.jpeg"><img src="../img/选项流页面.jpeg" alt="位置子条目的「修改选项」对话框" width="400"></a>

每个位置子条目会生成一个天气设备及配套传感器（降水简报、空气质量、气象预警、实时温湿度、天气概况等）：

<a href="../img/服务页面.jpeg"><img src="../img/服务页面.jpeg" alt="位置设备页面：天气实体与配套传感器" width="100%"></a>

### 4. 重新配置账号（主条目）

在**设置 > 设备与服务**中打开 QWeather Pro 账号条目，选择**重新配置**可修改账号级设置。此处**不修改位置**；位置选项请到对应子条目的「配置」中修改。

可修改项：

- **API 服务器地址（Host）**：更换个人专属 API Host。
- **鉴权方式**：在 JWT 与 API KEY 之间切换。
  - 切到 JWT 且已有密钥对时，可选择**保留原配置（复用密钥对）**（沿用现有项目 ID、凭据 ID、开发者 ID（Iss）与私钥，无需改动控制台），或**重新生成 JWT（新密钥对）**（需将新公钥重新填入和风天气控制台）。
  - 从 API KEY 首次切到 JWT 时，直接生成新密钥对并按提示完成 JWT 配置。
  - 切回 API KEY 时，自动清除已保存的 JWT 凭据，避免旧私钥残留。
- **API KEY**：关闭 JWT 时必填；该模式下刷新间隔锁定为 100 分钟。

提交时，集成会用**首个位置子条目的坐标**验证凭据；变更对账号下**所有位置**生效，验证通过后自动重载。若 JWT 认证失败，会引导重新填写 JWT 参数。

## 🎴 仪表盘卡片

自定义卡片仅在至少一个位置开启了「启用自定义前端 UI 支持」（`custom_ui`）时才会注册；「覆盖原生详情弹窗」（`custom_more_info`）只注入详情弹窗脚本，不注册卡片。开启后按 Home Assistant 提示重载或重启，再在 Lovelace 仪表盘添加卡片。

### QWeather Pro Card

集成内置的原生 SVG 卡片（零外部依赖）：

```yaml
type: custom:qweather-pro-card
entity: weather.qweather_pro_<城市名>_weather
```

请将 `<城市名>` 替换为该位置实际生成的实体 ID。卡片支持列表 / 曲线两种样式、7 日与 24 小时预报切换，以及逐小时图的滚轮缩放与平移。

<a href="../img/和风天气卡片-深色.jpeg"><img src="../img/和风天气卡片-深色.jpeg" alt="QWeather Pro 卡片（深色）" width="300"></a>

### Glass Weather Card

随集成一起打包的液态玻璃风格卡片，开启 `custom_ui` 后自动可用；同样适用于任意 Home Assistant `weather` 实体。

```yaml
type: custom:glass-weather-card
entity: weather.qweather_pro_<城市名>_weather
```

<table align="center">
  <tr>
    <td colspan="2" align="center">
      <a href="../img/Glass-宽版-深色.jpeg"><img src="../img/Glass-宽版-深色.jpeg" width="600" alt="Glass Weather Card，宽版深色"></a>
      <br>和风（宽版 · 深色）
    </td>
  </tr>
  <tr>
    <td align="center">
      <a href="../img/通用-窄版-天气.jpeg"><img src="../img/通用-窄版-天气.jpeg" width="240" alt="Glass Weather Card，通用天气实体窄版"></a>
      <br>通用（窄版）
    </td>
    <td align="center">
      <a href="../img/Glass-窄版-和风.jpeg"><img src="../img/Glass-窄版-和风.jpeg" width="240" alt="Glass Weather Card，窄版和风天气"></a>
      <br>和风（窄版）
    </td>
  </tr>
</table>

#### 布局

- 当前天气、可横向滑动的逐小时预报条（默认当前及未来 10 小时；和风按实际可用行数提供 10 / 24 / 48 / 72 / 168 小时切换，降水量从 0.2 mm 起显示）以及同一刻度下的每日温度区间条（默认 6 天，按实际可用天数提供 6 / 10 天切换：仅 3 天时显示 3 天，最多 7 天时显示 6 天；10 天列表在前 6 行高度内滚动并渐隐）。
- 宽版卡片将逐日预报移到右侧栏，并在底部单行展示 4 项常用生活指数（穿衣、感冒、运动优先）；没有生活指数时不显示该区域。点击指数胶囊打开完整生活指数列表与说明；点击当前天气打开 Home Assistant 原生「更多信息」弹窗。
- 温度右侧为控件列：和风实体常驻位置 / 小时 / 每日三个胶囊。位置仅有一个地点时静态显示（定位图标与地点名，无下拉箭头），多个地点时可一键切换且不重建卡片；小时 / 每日数量胶囊按实际可用数据提供选项并逐实体记忆，无可选项时静态显示当前数量。通用天气实体自动隐藏。
- 气象预警与分钟级降水简报以胶囊形式排在信息行最前；点击后打开详情弹窗：完整预警（发布单位、发布时间、防御指南）或未来两小时降水简报（含 5 分钟降水柱状条）。无生效预警、未来两小时无降水时自动隐藏。
- 额外数据（空气质量、体感温度、气压、能见度、露点、云量）在宽版显示为带标签的 2×2 磁贴，在窄版显示为紧凑胶囊；缺失的读数自动省略。

#### 配置项

| 配置项 | 取值 | 说明 |
| --- | --- | --- |
| `entity` | `weather.*`（必填） | 要显示的天气实体 |
| `details_style` | `auto`（默认）、`tiles`、`capsules` | `auto` 在容器宽度 ≤640 px 时使用胶囊，宽版使用 2×2 磁贴 |
| `appearance` | `auto`（默认）、`light`、`dark` | 跟随 Home Assistant 主题，或强制浅色 / 深色 |
| `backdrop` | `stone`、`coffee`、`sky`、`weather` | 可选的页面背景（玻璃后方）；不填则无背景，`weather` 随天气状况与时间变化 |
| `effects` | `full`（默认）、`reduced` | `reduced` 关闭模糊与多层阴影，适合性能较弱的设备 |
| `name` | 字符串 | 兼容旧配置保留，卡片不显示标题 |

卡片通过 `weather.get_forecasts` 读取预报；使用 QWeather Pro 实体时，气象预警、降水简报、生活指数与空气质量全部通过 `qweather_pro.get_weather` 服务读取，不读取任何传感器实体；其他集成缺少相应数据时自动省略这些区块。

## 🛠 天气数据服务

在「开发者工具 > 动作」中调用 `qweather_pro.get_weather`，可从天气实体、设备或区域获取完整数据。使用 `keys` 限制返回的数据块：

```yaml
action: qweather_pro.get_weather
target:
  entity_id: weather.qweather_pro_<城市名>_weather
data:
  keys:
    - aqi
    - warning
```

可用 keys：`city`、`now`、`daily`、`hourly`、`aqi`、`warning`、`indices`、`weather_abstract`、`minutely_detail`、`minutely_summary`、`update_time`、`attributions`。省略 `keys` 时返回全部数据。

## ⬆️ 从 1.x 升级

**[ACTION REQUIRED]** 1.2.x 不能直达 2.0.0。

| 从 -> 到 | 结果 |
|---|---|
| 1.3.x -> 2.0.0 | HA 2026.9.0+ 可直接升级 |
| 1.2.x -> 1.3.x | 自动迁移为账号条目 + 位置子条目 |
| 1.2.x -> 2.0.0 | 不支持；请先安装 1.3.x |
| 1.3.x+ -> 1.2.x | 不支持；v2 数据无法回退 |

若 2.0.0 加载到 v1 条目，设置会失败，并生成说明两步升级路径的持久「修复」条目。
