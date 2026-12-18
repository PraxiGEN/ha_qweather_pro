# Flatwhite Weather Card source

Flatwhite Weather Card（TypeScript + Lit）源码，随 QWeather Pro 集成一同发布与打包。

## 构建（CI 使用）

```bash
npm ci
npm run check   # tsc 类型检查
npm run build   # 输出 ../custom_components/qweather_pro/www/flatwhite-weather-card.js
npm test        # happy-dom 单测
```

## 发布

`.github/workflows/release-card.yml` 在 `manifest.json` 变化或手动触发时构建并校验卡片，
产物写入 `custom_components/qweather_pro/www/` 并上传构建产物。
`.github/workflows/release.yml` 在 `release-card.yml` 完成后下载产物到 `www/`，再打包
`qweather_pro.zip` 创建 Release Draft，同时将独立 `flatwhite-weather-card.js` 输出为 Release 附件。

`custom_components/qweather_pro/www/flatwhite-weather-card.js` 是发版时生成的产物，不提交到 main。

## 说明

- 卡片取自 flatwhite-ha（MIT），详见产物头部版权注记。
