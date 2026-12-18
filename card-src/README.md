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

`.github/workflows/release-card.yml` 在集成 Release Draft 生成后执行上述构建与单测，
把产物写入 `custom_components/qweather_pro/www/` 并重新打包 `qweather_pro.zip` 覆盖草稿附件，
同时上传独立附件 `flatwhite-weather-card.js`。

`custom_components/qweather_pro/www/flatwhite-weather-card.js` 是发版时生成的产物，不提交到 main。

## 说明

- 本目录由开发目录 `.CustomTool/src-js` 同步而来，改动请先在 `.CustomTool` 完成并本地验证。
- 卡片取自 flatwhite-ha（MIT），详见产物头部版权注记。
