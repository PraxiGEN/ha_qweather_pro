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

`.github/workflows/release.yml` 在集成发版时执行上述构建并校验，再打包 `qweather_pro.zip`；
独立 JS 同时作为 GitHub Release 附件 `flatwhite-weather-card.js` 输出，可单独下载后作为
Lovelace 资源添加，或随集成 zip 安装。

## 说明

- 本目录由开发目录 `.CustomTool/src-js` 同步而来，改动请先在 `.CustomTool` 完成并本地验证。
- 卡片取自 flatwhite-ha（MIT），详见产物头部版权注记。
