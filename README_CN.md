<div align="right">
  <a href="./README.md">English Version</a> | <strong>中文版</strong>
</div>

# <img src="custom_components/qweather_pro/brand/icon.png" width="64"> 和风天气Pro (QWeather Pro)

[![Release](https://img.shields.io/github/v/release/PraxiGEN/ha_qweather_pro)](https://github.com/PraxiGEN/ha_qweather_pro/releases)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/PraxiGEN/ha_qweather_pro/blob/main/LICENSE)
[![Marketplace](https://img.shields.io/badge/Marketplace-Available-blue.svg)](https://www.hacs.xyz/docs/marketplace/)
[![Home Assistant 2026.9.0 or newer](https://img.shields.io/badge/Home%20Assistant-2026.9.0%2B-41bdf5.svg)](https://spook.boo/installation)

<img src="img/Glass-宽版-深色.jpeg" alt="Home Assistant 仪表盘上的 Glass Weather Card" width="100%">

## 一款为 Home Assistant 深度定制的和风天气 (QWeather) 高级集成。

采用 1 个账号条目 + 按城市划分的位置子条目架构，支持 JWT (EdDSA) 鉴权，并内置两张天气卡片：原生 SVG 的 QWeather Pro 卡片与液态玻璃风格的 Glass Weather Card。

## ✨ 核心特性

- 🏗️ **账号 + 子条目架构**：1 个账号条目保存凭据，每座城市为独立位置子条目；预报步长、刷新间隔与自定义 UI 在各自子条目配置，新增城市无需重复填凭据。
- 🔐 **JWT (EdDSA) 鉴权**：本地生成 Ed25519 密钥对、仅保存私钥，避免 API 额度被盗用。
- ⚡ **高性能零依赖**：后端 DataUpdateCoordinator 并发请求 + 智能缓存；前端无第三方图表库，卡片以原生 SVG / 自包含 Lit 包渲染。
- 📊 **丰富气象数据**：分钟级降水简报、小时级天气概况，以及 AQI（含详细参数）、今日温差、生效预警标题、气象摘要等传感器。
- 🃏 **QWeather Pro 卡片**（`custom:qweather-pro-card`）：原生 SVG，列表 / 曲线与 7 日 / 24 小时切换，逐小时图支持滚轮缩放与平移。
- 🥂 **Glass Weather Card**（`custom:glass-weather-card`）：液态玻璃风格，宽 / 窄自适应；内置逐小时条、每日温度区间条、预警 / 降水 / 生活指数弹窗与可视化编辑器。和风实体常驻位置 / 小时 / 每日胶囊：单位置静态显示地点，多位置可一键切换；小时 / 每日数量按可用数据选择，并支持服务化的预警、降水简报、生活指数与空气质量；适用于任意 HA 天气实体。
- 🪟 **可选详情弹窗**：开启 `custom_more_info` 后，用生活指数与完整预警详情替换 HA 原生「更多信息」弹窗。
- 🌍 **全链路国际化**：系统语言同步至和风天气 API（30+ 语言），分钟级降水与生活指数按已知规则回退。截图与配置项详见[仪表盘卡片](md/DOCS_CN.md)。

## 📦 安装

你需要 **Home Assistant 2026.9.0** 或更高版本。

### 通过市场安装（推荐）

> 自 Home Assistant **2026.11** 起，HACS 已内置为系统自带的 **市场（Marketplace）**，位于 **设置 > 市场**；更早版本请先独立安装 [HACS](https://www.hacs.xyz/)。

[![在 Home Assistant 市场中打开和风天气 Pro。](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=PraxiGEN&repository=ha_qweather_pro&category=integration)

或者手动操作：

1. 打开 Home Assistant，进入**设置 > 市场**。
2. 搜索 **QWeather Pro**。
3. 进入详情页，点击**安装**。
4. 前往**设置 > 设备与服务 > 添加集成**，搜索 **QWeather Pro** 并完成配置向导。

> 安装或更新后仅在 Home Assistant 提示时重启。

> **[ACTION REQUIRED]** 1.2.x 不能直达 2.0.0。请先升级到 1.3.x 完成自动迁移，再升级到 2.0.0；2.0.0 不再内置 v1 迁移层。升级路径详见 [DOCS_CN.md](md/DOCS_CN.md)。

## 🔗 更多

- **文档：** [配置与教程](md/DOCS_CN.md) | [更新历史](md/CHANGELOG_CN.md)
- **感谢：** [dscao/qweather](https://github.com/dscao/qweather)（原版深度重构基础）。
- **贡献：** 欢迎提交 Issues 或 Pull Requests，参与前请阅读 [CONTRIBUTING.md](https://github.com/PraxiGEN/.github/blob/main/CONTRIBUTING.md)。
- **AI 协作：** 在 AI 编码助手协助下完成开发。
- **声明：** 本项目与和风天气官方无隶属关系，气象数据由和风天气 (QWeather) 提供，请遵守和风天气的 API 使用协议。
- **许可：** [MIT](LICENSE)。

## ⭐ 支持

如果它帮到了您，欢迎点个 Star，也欢迎分享给需要的朋友。
