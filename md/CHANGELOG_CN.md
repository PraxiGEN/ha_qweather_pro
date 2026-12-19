## 发布说明：和风天气 Pro 2026

<!-- 更新规则：仅在有实质内容的大版本（feat/minor）发布时更新本文件；patch 版本不单独记录，由 GitHub Releases 的 generate_release_notes 自动生成兜底。 -->

### 🧹 v2.0.1 - Glass Weather Card 更名与独立卡片仓库发布

内置的液态玻璃天气卡片由 **Flatwhite Weather Card** 更名为 **Glass Weather Card**（`custom:glass-weather-card`），并改为在独立仓库 [PraxiGEN/ha-glass-weather-card](https://github.com/PraxiGEN/ha-glass-weather-card) 发布。集成发版时按锁定 tag 下载 `glass-weather-card.js` Release 资产并校验 SHA-256，然后作为 Lovelace 资源内置。

> ⚠️ **使用过 2.0.0 卡片的用户需要手动调整**
>
> - 将仪表盘 YAML 中的 `type: custom:flatwhite-weather-card` 改为 `type: custom:glass-weather-card`；旧元素名不再保留别名。
> - 手动添加过 `flatwhite-weather-card.js` Lovelace 资源的，请替换为 `glass-weather-card.js`。

#### 🔧 主要变更

- 卡片元素、可视化编辑器与独立构建物统一更名为 `glass-weather-card` / `glass-weather-card.js`；移除集成仓库内的卡片源码及专用 CI 工作流。
- 发版工作流改为从 `PraxiGEN/ha-glass-weather-card` 按 `card-release.txt` 锁定的 tag 拉取并校验 `.sha256`，再将 `www/glass-weather-card.js` 打进集成包。
- README、DOCS 与 CHANGELOG 同步更新为新的卡片名称。
- 集成仓库不再单独分发 `glass-weather-card.js` Release 附件；独立使用请到 [ha-glass-weather-card](https://github.com/PraxiGEN/ha-glass-weather-card/releases) 下载（开启 `custom_ui` 时仍内置于 `qweather_pro.zip`）。

---

### 🛠 v2.0.0 - 架构精简、Flatwhite 卡片与最低 HA 2026.9.0

本版本是 **2.x 系列的首个版本**：移除 1.x 迁移层，只保留 1.3.x 引入的子条目架构，把最低 Home Assistant 版本提升至 2026.9.0，并内置全新的 **Flatwhite Weather Card** 卡片。

> ⚠️ **破坏性变更（升级前必读）**
>
> - **低于 2026.9.0 不支持升级 / 安装**：2.0.0 的最低支持版本为 Home Assistant 2026.9.0，由 HACS 在市场层直接拦截，请勿在旧版本上手动替换文件。
> - **不支持从 1.2.x 直接升级**：2.0.0 已删除 v1 → v2 迁移层。1.2.x 用户必须先升级到 1.3.x 完成自动迁移，再升级到 2.0.0。
> - **v1 条目会被拒绝**：若 2.0.0 加载到未迁移的 v1 条目，设置会失败，并生成持久的 `legacy_entry`「修复」条目指向下述升级路径。
> - **无法回退**：1.3.x / 2.0.x 的 v2 条目数据不能降级回 1.2.x。

#### ⚠️ 升级路径

| 从 -> 到 | 结果 |
|---|---|
| 1.3.x -> 2.0.0 | HA 2026.9.0+ 可直接升级 |
| 1.2.x -> 1.3.x | 自动迁移为账号条目 + 位置子条目 |
| 1.2.x -> 2.0.0 | 不支持；请先升级 1.3.x 完成迁移，再升级 2.0.0 |
| 1.3.x+ -> 1.2.x | 不支持；v2 条目数据无法回退 |

#### 🔧 主要变更

- **删除迁移层**：移除 v1 条目自动迁移代码与兼容分支，位置处理改用原生 `get_subentries_of_type`。
- **Schema 迁移**：配置流与服务 schema 从 voluptuous 迁移到 HA 核心校验库 probatio；CI 同步移除 voluptuous 依赖。
- **HA API 更新**：HA 2026.11+ 使用 `async_unload_platforms_or_raise`；HA 2026.12+ 使用 `UpdateFailedUnreachable`（旧版本保留回退）。
- **问题修复**：HA 2026.10+ 上配置成功弹窗改用集成自身的翻译，不再显示 Home Assistant 的英文回退文案。
- **元数据**：`hacs.json` 移除 `render_readme`，保留 `zip_release`；最低 HA 由市场声明为 2026.9.0。

#### 🃏 新增内置卡片：Flatwhite Weather Card

- 新增 **Flatwhite Weather Card**（`custom:flatwhite-weather-card`）液态玻璃风格天气卡片，随集成打包，开启 `custom_ui` 后自动加载；同时作为独立的 `flatwhite-weather-card.js` Release 附件发布，适用于任意 Home Assistant 天气实体。
- 自适应布局：当前天气、逐小时预报条、同一刻度下的 6 日温度区间图，以及宽版侧栏常驻的常用生活指数（穿衣、感冒、运动优先）；无生活指数时改显示日出 / 日落 / 昼长。
- 气象预警与分钟级降水简报以胶囊呈现，点击打开完整详情弹窗（发布单位 / 发布时间 / 防御指南，以及未来两小时 5 分钟降水柱状条）；无预警或未来两小时无降水时自动隐藏。
- 详情区（空气质量及自动识别的配套传感器、体感温度、气压、能见度、露点、云量）在宽版为 2×2 磁贴、窄版为紧凑胶囊。
- 内置可视化编辑器，支持 `details_style`、`appearance`（`auto` / `light` / `dark`）、可选页面背景（`stone` / `coffee` / `sky` / `weather`）以及适合弱性能设备的 `effects: reduced`。
- 原有原生 SVG 卡片（`custom:qweather-pro-card`）继续保留；两张卡片均由 `custom_ui` 注册。

---

### 🛠 v1.3.0 - 子条目架构

1.x 系列收官版本，也是 2.0.0 的基座。

- 1 条目 = 1 账号（仅凭据）+ 每城市 1 个位置子条目。预报步长、刷新间隔与自定义 UI 选项下沉至各位置子条目。
- 存量条目首次启动自动迁移，实体、设备与历史数据原样保留；同 host 条目自动合并，JWT 优先。
- 迁移单向：迁移后无法回退 1.2.x，需卸载后重新配置。
- 支持 HA 2026.1.0+；推荐 2026.5.0+ 以使用原生子条目 API。

---

### 🛠 v1.2.6 - 1.2.x 稳定基线

1.2 系列首个稳定版，由 1.2.0-beta 系列收敛而来。

- 数据层从和风天气 V7 迁移至 V1，预报改为 `daytime` / `nighttime` 嵌套结构，并新增主备 API Host 回退；引用旧 V7 属性的模板需更新。
- JWT (EdDSA) 成为默认鉴权；API KEY 仍可用，但刷新间隔被强制锁定为 100 分钟。
- 仪表盘卡片重写为零依赖原生 SVG，消除全局 ApexCharts 冲突。
- 前端资源注入改为 opt-in，由 `custom_ui` 与 `custom_more_info` 两个独立开关控制。
- 字符串型 `temp_range` 传感器更名为数值型 `current_temperature`。
- 新增 `qweather_pro.get_weather` 服务、诊断信息脱敏、重新认证流程、持久化天气缓存与 12 语言翻译。

---

### 🛠 v1.1.0 - 全链路国际化与容错

- 系统语言同步至和风天气 API（30+ 种语言）；分钟级降水与生活指数按规则回退英文。
- 适配和风天气个人 API Host 强制要求以及 GeoAPI 路径变更。
- 引入 Tenacity 指数退避重试、智能退让模式与冷启动自愈。
- 城市名 / 城市 ID / 经纬度输入统一标准化为坐标后请求 API。
- AQI 与预警升级至 V1 数据，提供站点级污染物浓度与完整预警字段。
- 采用 `ConfigEntry.runtime_data` 与 PEP 695 类型别名。
