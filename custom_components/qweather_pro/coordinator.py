"""QWeather (和风天气) 数据协调器."""
from __future__ import annotations

import asyncio
import time
from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.weather import (
    ATTR_CONDITION_CLEAR_NIGHT,
    ATTR_CONDITION_SUNNY,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers import update_coordinator as uc
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.storage import Store
import homeassistant.util.dt as dt_util

from .api import QWeatherAPI
from .const import (
    DOMAIN, CONF_API_KEY, CONF_LOCATION_ID, CONF_USE_TOKEN,
    CONF_PROJECT_ID, CONF_KEY_ID, CONF_PRIVATE_KEY, CONF_ISS,
    SUGGESTION_TYPE_MAP, CONF_DAILYSTEPS, CONF_HOURLYSTEPS,
    resolve_update_interval, LANGUAGE_MAP, LOGGER
)
from .condition import CONDITION_MAP

# 各数据缓存有效期（秒）
TTL_DAILY = 7200        # 每日预报：模型更新慢，2h 足够
TTL_HOURLY = 3600       # 逐小时预报：1h 足够
TTL_AIR = 3600          # 空气质量：监测站整点发布
TTL_INDICES = 3600      # 生活指数：官方 1h 更新，对齐频率
TTL_MINUTELY = 900      # 分钟级降水：最耗额度，15min 一次
TTL_WARNING = 300        # 预警：官方 5min 更新

# 持久化缓存存储版本（.storage/<DOMAIN>_cache_<subentry_id>）
CACHE_STORE_VERSION = 1

class QWeatherUpdateCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """QWeather 数据异步调度中心（每位置一个，凭据经共享 API 客户端下发）."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        subentry: Any,
        api: QWeatherAPI,
        version: str,
    ) -> None:
        """初始化协调器（subentry 为 location 子条目）."""
        self.entry = entry
        self.subentry = subentry
        self.version = version
        self.location = subentry.data[CONF_LOCATION_ID]
        self.city_name = subentry.title
        self._consecutive_failures = 0 # 追踪连续失败次数

        update_min = resolve_update_interval(
            subentry.data, bool(entry.data.get(CONF_USE_TOKEN))
        )
        self._base_interval = timedelta(minutes=update_min)
        # 跨重启持久化缓存（纯缓存，不限制请求）；迁移后缓存文件名不变
        self._store = Store(hass, CACHE_STORE_VERSION, f"{DOMAIN}_cache_{subentry.subentry_id}")

        # 账号级 API 客户端由 setup 共享下发
        self.api = api

        super().__init__(
            hass, LOGGER, name=DOMAIN,
            config_entry=entry,
            update_interval=self._base_interval,
        )

        # 初始化本地持久化缓存
        self._cache_data: dict[str, Any] = {
            "now": {}, "daily": {}, "hourly": {}, "air": {}, 
            "indices": {}, "warning": {}, "minutely": {}
        }
        self._last_update_times: dict[str, float] = {}
        # 缓存新鲜度元数据: {category: {"fetched_at": 时间戳, "fresh": 本轮是否成功更新}}
        self._cache_meta: dict[str, dict] = {}

    def _should_update(self, category: str, ttl: int) -> bool:
        """分时更新判断."""
        now_ts = time.time()
        now_dt = dt_util.now()
        # 内部缓存降频窗口（0–5 时），与天气昼夜判定无关
        off_peak = 0 <= now_dt.hour < 5
        actual_ttl = ttl * 2 if off_peak else ttl
        last_time = self._last_update_times.get(category, 0)
        result = (now_ts - last_time) > actual_ttl

        if result and off_peak:
            LOGGER.debug("QWeather 深夜降频模式生效: %s 将在 %s 秒后更新", category, actual_ttl)

        return result

    # 持久化缓存
    async def async_load_cache(self) -> None:
        """启动时从 .storage 恢复缓存（含各端点时间戳），避免重启全拉。"""
        try:
            data = await self._store.async_load()
        except Exception as err:  # noqa: BLE001 - 加载失败不应阻断启动
            LOGGER.debug("QWeather 持久化缓存加载失败: %s", err)
            return
        if not isinstance(data, dict):
            return
        cache = data.get("cache")
        if isinstance(cache, dict):
            self._cache_data.update(cache)
        updated_at = data.get("updated_at")
        if isinstance(updated_at, dict):
            self._last_update_times.update(updated_at)

    async def async_save_cache(self) -> None:
        """刷新成功后把缓存与时间戳落盘，供下次重启复用。"""
        payload = {
            "cache": dict(self._cache_data),
            "updated_at": dict(self._last_update_times),
        }
        try:
            await self._store.async_save(payload)
        except Exception as err:  # noqa: BLE001 - 保存失败仅记日志
            LOGGER.debug("QWeather 持久化缓存保存失败: %s", err)

    def _to_f(self, val: Any, default: float | None = None) -> float | None:
        """数值安全转换工具."""
        try:
            return float(val)
        except (TypeError, ValueError):
            return default

    def _steps(self, options_val: Any, default: int, lo: int, hi: int) -> int:
        """选项步长安全解析：坏残留值回退默认，并钳制到 API 允许区间."""
        try:
            val = int(options_val)
        except (TypeError, ValueError):
            return default
        return max(lo, min(hi, val))

    # V1 单位换算与本地化辅助
    def _percent(self, val: Any, default: float | None = None) -> float | None:
        """V1 比例字段 (0~1) → 百分数 (0-100). 湿度/云量/降水概率通用."""
        v = self._to_f(val, default)
        return round(v * 100) if v is not None else None

    def _speed_kmh(self, val: Any, default: float | None = None) -> float | None:
        """V1 风速 (m/s) → km/h (×3.6)，匹配 WeatherEntity 声明的 km/h 单位."""
        v = self._to_f(val, default)
        return round(v * 3.6, 1) if v is not None else None

    def _vis_km(self, val: Any, default: float | None = None) -> float | None:
        """V1 能见度 (m) → km (÷1000)，匹配 WeatherEntity 声明的 km 单位."""
        v = self._to_f(val, default)
        return round(v / 1000) if v is not None else None

    def _to_utc_iso(self, dt_str: str | None) -> str | None:
        """V1 时间字段 (UTC date-time，可能带 Z 后缀) → UTC RFC3339 ISO 字符串."""
        if not dt_str:
            return None
        try:
            parsed = dt_util.parse_datetime(dt_str.replace("Z", "+00:00"))
            if parsed is None:
                return None
            return dt_util.as_utc(parsed).isoformat()
        except (TypeError, ValueError):
            return None

    def _to_local_hm(self, dt_str: str | None) -> str | None:
        """V1 天文时间 (UTC date-time) → HA 本地时区 HH:MM 字符串 (兼容 v7 展示格式)."""
        if not dt_str:
            return None
        try:
            parsed = dt_util.parse_datetime(dt_str.replace("Z", "+00:00"))
            if parsed is None:
                return None
            return dt_util.as_local(parsed).strftime("%H:%M")
        except (TypeError, ValueError):
            return None

    @staticmethod
    def _parse_aware(dt_str: str | None) -> datetime | None:
        """V1 date-time 字符串 (UTC 或带偏移) → UTC aware datetime，失败返回 None."""
        if not dt_str:
            return None
        try:
            parsed = dt_util.parse_datetime(dt_str.replace("Z", "+00:00"))
        except (TypeError, ValueError):
            return None
        if parsed is None:
            return None
        return dt_util.as_utc(parsed)

    @staticmethod
    def _astro_windows(daily_raw: list[dict] | None) -> list[tuple[datetime, datetime]]:
        """从原始 V1 daily[] 提取每日 [sunrise, sunset) 的 UTC aware 区间."""
        windows: list[tuple[datetime, datetime]] = []
        for day in daily_raw or []:
            if not isinstance(day, dict):
                continue
            astro = day.get("astro") or {}
            if not isinstance(astro, dict):
                continue
            sr = QWeatherUpdateCoordinator._parse_aware(astro.get("sunrise"))
            ss = QWeatherUpdateCoordinator._parse_aware(astro.get("sunset"))
            if sr is not None and ss is not None and ss > sr:
                windows.append((sr, ss))
        return windows

    @staticmethod
    def _is_night(target_dt: datetime | None, windows: list[tuple[datetime, datetime]]) -> bool:
        """按日出日落判断 target_dt 是否夜间；缺 astro 时回退官方 [07:00, 19:00) 本地时段."""
        if target_dt is None:
            return False
        if target_dt.tzinfo is None:
            target_dt = dt_util.as_local(target_dt)
        utc_dt = dt_util.as_utc(target_dt)
        if windows:
            return not any(sr <= utc_dt < ss for sr, ss in windows)
        # 极昼极夜 / astro 缺失：回退官方 daytime 时段（本地时间）
        return not (7 <= dt_util.as_local(target_dt).hour < 19)

    @staticmethod
    def _sunny_to_clear_night(
        condition: str | None,
        target_dt: datetime | None,
        windows: list[tuple[datetime, datetime]],
    ) -> str | None:
        """仅对晴做夜间态转换（HA 只支持 clear-night 一个夜间态）."""
        if condition == ATTR_CONDITION_SUNNY and QWeatherUpdateCoordinator._is_night(target_dt, windows):
            return ATTR_CONDITION_CLEAR_NIGHT
        return condition

    @staticmethod
    def _collect_attributions(cache: dict) -> list[str]:
        """汇总各端点 attributions (V1 规范要求随数据展示)."""
        seen: list[str] = []
        for key in ("now", "daily", "hourly", "air", "warning"):
            meta = cache.get(key, {}).get("metadata", {})
            for url in meta.get("attributions", []):
                if url and url not in seen:
                    seen.append(url)
        return seen

    def _merge_now(
        self,
        now_raw: dict,
        daily_first: dict | None,
        now_dt: datetime,
        daily_raw: list[dict] | None = None,
    ) -> dict:
        """合并实况：current 优先，缺失时以 daily 当前时段兜底并标记 degraded."""
        degraded = False
        now_raw = now_raw or {}
        daily_first = daily_first or {}
        if not now_raw:
            # current 请求失败/完全缺失：整段视为降级数据（即使 daily 也无值可兜）
            degraded = True

        # 数据段选择：与 V1 官方时段定义一致 (本地 07:00-19:00 取 daytime 段)，非昼夜判定
        use_daytime_segment = 7 <= now_dt.hour < 19
        seg = daily_first.get("daytime" if use_daytime_segment else "nighttime", {})
        seg = seg if isinstance(seg, dict) else {}
        # 夜间态判定：基于 current.validTime 与原始 daily[].astro 日出日落
        windows = QWeatherUpdateCoordinator._astro_windows(daily_raw)
        target_dt = QWeatherUpdateCoordinator._parse_aware(now_raw.get("validTime")) or now_dt

        def pick(cur_val: Any, daily_val: Any, default: Any = None) -> Any:
            """current 优先；缺失时用 daily 兜底并标记 degraded."""
            nonlocal degraded
            if cur_val is not None:
                return cur_val
            if daily_val is not None:
                degraded = True
                return daily_val
            return default

        now_condition = now_raw.get("condition", {})
        now_wind = now_raw.get("wind", {})
        now_wind_dir = now_wind.get("direction", {})
        seg_cond = seg.get("condition", {})
        seg_wind = seg.get("wind", {})
        seg_wind_dir = seg_wind.get("direction", {})

        # 当前温度：current 优先，缺失时用 daily 日均温近似 (temperatureAvg)
        cur_temp = self._to_f(now_raw.get("temperature", {}).get("value"))
        if cur_temp is not None:
            temp = cur_temp
        elif self._to_f(daily_first.get("temperatureAvg", {}).get("value")) is not None:
            temp = self._to_f(daily_first.get("temperatureAvg", {}).get("value"))
            degraded = True
        else:
            temp = None

        cond = QWeatherUpdateCoordinator._sunny_to_clear_night(
            pick(
                CONDITION_MAP.get(now_condition.get("code")),
                CONDITION_MAP.get(seg_cond.get("code")), "exceptional"),
            target_dt, windows)

        # 输出字段顺序与 current API 文档保持一致 (便于对照维护)：
        merged = {
            # condition: {text, code}
            "text_cn": pick(
                now_condition.get("text"), seg_cond.get("text"), "Unknown"),
            "condition": cond,
            "icon": pick(now_condition.get("code"), seg_cond.get("code")),
            # temperature: {value, unit}
            "temp": temp,
            # feelsLike: {value, unit}
            "feelsLike": self._to_f(now_raw.get("feelsLike", {}).get("value")),
            # humidity [0,1]→百分数；未知交 None（0% 是错误数据而非无数据）
            "humidity": self._percent(pick(now_raw.get("humidity"), seg.get("humidity"))),
            # wind 同理：wind360 默认 0 是正北风、风速 0 是无风，均语义错误
            "wind360": self._to_f(pick(
                now_wind_dir.get("degree"), seg_wind_dir.get("degree"))),
            "windDir": pick(now_wind_dir.get("compass"), seg_wind_dir.get("compass")),
            "windSpeed": self._speed_kmh(pick(
                now_wind.get("speed", {}).get("value"),
                seg_wind.get("speed", {}).get("value"))),
            "windScale": pick(now_wind.get("scale"), seg_wind.get("scale")),
            # windGust: {value, unit} (m/s → km/h)
            "windGust": self._speed_kmh(now_raw.get("windGust", {}).get("value")),
            # precipitation: {amount{value,unit}, intensity{value,unit}, type}
            "precip": self._to_f(pick(
                now_raw.get("precipitation", {}).get("amount", {}).get("value"),
                seg.get("precipitation", {}).get("amount", {}).get("value")), 0.0),
            "precipIntensity": self._to_f(now_raw.get("precipitation", {}).get("intensity", {}).get("value"), 0.0),
            "precipType": now_raw.get("precipitation", {}).get("type"),
            # pressure: {value, unit}
            "pressure": self._to_f(now_raw.get("pressure", {}).get("value")),
            # visibility: {value, unit} (m → km)
            "vis": self._vis_km(now_raw.get("visibility", {}).get("value")),
            # dewPoint: {value, unit}
            "dew": self._to_f(now_raw.get("dewPoint", {}).get("value")),
            # cloudCover: [0,1] → 百分数（未知交 None，同 humidity 语义）
            "cloud": self._percent(pick(now_raw.get("cloudCover"), seg.get("cloudCover"))),
            # uvIndex: [0,15]
            "uv_index": pick(now_raw.get("uvIndex"), daily_first.get("uvIndexMax")),
            # 集成自有字段（V1 实况无 obsTime）
            "degraded": degraded,
        }
        return merged

    async def _async_update_data(self) -> dict[str, Any]:
        """主抓取任务：调用 api.py 进行多端点并发请求."""
        # 国际化语言适配
        ha_lang = self.hass.config.language # 例如 "zh-Hans" 或 "fr"
        qweather_lang = LANGUAGE_MAP.get(ha_lang, "en") # 匹配不到则默认英文        
        restricted_lang = "zh" if ha_lang.startswith("zh") else "en"
        now_ts = time.time()
        now_dt = dt_util.now()
        # 本轮刷新开始：全部缓存条目标记为"未在本轮更新"，成功写缓存时再置 True
        for meta in self._cache_meta.values():
            meta["fresh"] = False
        tasks = []
        task_map = []
        # R4：options 下沉 location 子条目（步长等位置级配置读 subentry.data）
        options = self.subentry.data
        # 预处理坐标参数 (配置存储格式: "{lon},{lat}")
        try:
            lon, lat = [c.strip() for c in self.location.split(',')]
        except Exception:
            raise UpdateFailed(f"Invalid location format: {self.location}")

        # 各端点按 TTL 并发抓取（夜间 ×2）；实况为关键端点，始终拉取
        tasks.append(self.api.get_weather_now(lat, lon, qweather_lang))
        task_map.append("now")

        # 逐日预报 (带 TTL 保护；V1 仅支持 1-10 天，旧配置可能残留 15/30，需钳制)
        if self._should_update("daily", TTL_DAILY):
            d_val = self._steps(options.get(CONF_DAILYSTEPS), 7, 1, 10)
            tasks.append(self.api.get_forecast(lat, lon, d_val, qweather_lang))
            task_map.append("daily")

        # 逐小时预报 (带 TTL 保护；V1 上限 240 小时，旧配置可能残留越界值)
        if self._should_update("hourly", TTL_HOURLY):
            h_val = self._steps(options.get(CONF_HOURLYSTEPS), 24, 1, 240)
            tasks.append(self.api.get_hourly(lat, lon, h_val, qweather_lang))
            task_map.append("hourly")

        # 分钟降水
        if self._should_update("minutely", TTL_MINUTELY):
            tasks.append(self.api.get_minutely(lat, lon, restricted_lang))
            task_map.append("minutely")

        # 预警
        if self._should_update("warning", TTL_WARNING):
            tasks.append(self.api.get_warning_v1(lat, lon, qweather_lang))
            task_map.append("warning")

        # 专业空气质量
        if self._should_update("air", TTL_AIR):
            tasks.append(self.api.get_air_v1(lat, lon, qweather_lang))
            task_map.append("air")

        # 生活指数
        if self._should_update("indices", TTL_INDICES):
            tasks.append(self.api.get_indices(lat, lon, restricted_lang))
            task_map.append("indices")

        # 并发执行与结果合并
        try:
            results = await asyncio.gather(*tasks, return_exceptions=True)
            success_any = False

            for i, res in enumerate(results):
                category = task_map[i]
                if isinstance(res, ConfigEntryAuthFailed):
                    # api 层本地认证失败（如私钥损坏）与服务端 401/403 同样上抛触发 reauth
                    raise res
                if isinstance(res, dict) and res.get("code") in ("401", "403"):
                    # API 明确返回认证/权限错误：凭据失效，进入 reauth
                    raise ConfigEntryAuthFailed(
                        translation_domain=DOMAIN,
                        translation_key="auth_failed",
                        translation_placeholders={
                            "code": str(res.get("code")),
                            "detail": str(res.get("error_detail", "unauthorized")),
                        },
                    ) from None
                if isinstance(res, dict) and (res.get("code") == "200" or "metadata" in res):
                    self._cache_data[category] = res
                    self._last_update_times[category] = now_ts
                    self._cache_meta[category] = {"fetched_at": now_ts, "fresh": True}
                    success_any = True
                elif isinstance(res, Exception):
                    LOGGER.debug("和风天气：端点 %s 刷新异常: %s", category, res)

            if success_any:
                if self._consecutive_failures > 0:
                    LOGGER.info("和风天气：通信已恢复正常，回归标准刷新频率")
                self._consecutive_failures = 0
                self.update_interval = self._base_interval
                # 落盘缓存（含时间戳），供下次重启复用
                await self.async_save_cache()
            else:
                # 2026.12+ 用 UpdateFailedUnreachable（失败日志降 info 级）；旧版回退 UpdateFailed
                unreachable = getattr(uc, "UpdateFailedUnreachable", UpdateFailed)
                raise unreachable("所有 API 抓取任务均失败")

        except ConfigEntryAuthFailed:
            # 认证失效：不进入退避逻辑，直接上抛以触发 reauth 流程
            raise
        except Exception as err:
            self._consecutive_failures += 1
            # 冷启动保护逻辑
            if self._cache_data.get("now") and self._consecutive_failures >= 2:
                self.update_interval = timedelta(hours=1)
                LOGGER.warning("和风天气：持续连接失败，进入退让模式（1小时/次）")
            else:
                self.update_interval = timedelta(minutes=2)
                LOGGER.debug("和风天气：通信失败，将在 2 分钟后重试...")
            # 上抛让 coordinator 标记失败（实体 unavailable），self.data 保留供降级
            raise

        # 数据解析 (组装返回字典)
        c = self._cache_data
        # 安全提取各列表（任何语言下都已定义）：daily=days，hourly=hours
        now_raw = c.get("now", {})
        daily_list = c.get("daily", {}).get("days", [])
        hourly_list = c.get("hourly", {}).get("hours", [])
        air_raw = c.get("air", {})
        warning_raw = c.get("warning", {}).get("alerts", [])
        indices_list = c.get("indices", {}).get("daily", [])
        minutely_raw = c.get("minutely", {})

        # 预警深度解析（输出字段顺序对齐 warning-alert 文档）
        parsed_warnings = []
        for a in warning_raw:
            parsed_warnings.append({
                "id": a.get("id"),
                "sender": a.get("senderName"),
                "issued": a.get("issuedTime"),
                "type_code": a.get("eventType", {}).get("code"),
                "type_name": a.get("eventType", {}).get("name"),
                "level": a.get("severity"),
                "color": a.get("color", {}).get("code"),
                "title": a.get("headline"),
                "text": a.get("description"),
                "instruction": a.get("instruction"),
            })

        # 针对 V1 空气质量的深度解析逻辑
        parsed_air = {}
        if "indexes" in air_raw and air_raw["indexes"]:
            idx = air_raw["indexes"][0]  # 默认取首项（通常为本地标准）
            primary_info = idx.get("primaryPollutant") or {}
            health_info = idx.get("health") or {}
            advice_info = health_info.get("advice") or {}

            # 污染物：优先 indexes[0].pollutants，回退顶层 pollutants（兼容不同响应结构）
            pollutant_src = idx.get("pollutants") or air_raw.get("pollutants") or []
            parsed_air = {
                # 输出顺序对齐 air-current indexes[]
                "code": idx.get("code"),
                "name": idx.get("name"),
                "aqi": idx.get("aqi"),
                "aqi_display": idx.get("aqiDisplay"),
                "category": idx.get("category"),
                "level": idx.get("level"),
                "color": idx.get("color"),
                "primary": primary_info.get("name"),
                "primary_code": primary_info.get("code"),
                "primary_fullname": primary_info.get("fullName"),
                "health_effect": health_info.get("effect"),
                "health_advice": advice_info.get("generalPopulation") if isinstance(advice_info, dict) else None,
                "health_advice_sensitive": advice_info.get("sensitivePopulation") if isinstance(advice_info, dict) else None,
            }

            # 污染物浓度 + 名称
            for p in pollutant_src:
                if not isinstance(p, dict):
                    continue
                code = (p.get("code") or "").replace(".", "p")
                if not code:
                    continue
                conc = p.get("concentration") or {}
                parsed_air[code] = conc.get("value") if isinstance(conc, dict) else None
                parsed_air[f"{code}_unit"] = conc.get("unit") if isinstance(conc, dict) else None
                parsed_air[f"{code}_name"] = p.get("name")
                parsed_air[f"{code}_fullname"] = p.get("fullName")

        merged_now = self._merge_now(
            now_raw, daily_list[0] if daily_list else None, now_dt, daily_list)

        return {
            "now": merged_now,
            "daily": self._parse_daily(daily_list),
            "hourly": self._parse_hourly(hourly_list, daily_list),
            "aqi": parsed_air,
            "warning": parsed_warnings,
            "indices": self._parse_indices(indices_list),
            "city": self.city_name,
            "minutely_summary": minutely_raw.get("summary", ""),
            "minutely_detail": minutely_raw.get("minutely", []),
            "attributions": self._collect_attributions(c),
            "weather_abstract": self._generate_smart_abstract(merged_now, daily_list, now_dt),
            # 缓存新鲜度报告：age_seconds = 距上次成功抓取的秒数；fresh = 本轮是否拿到新数据
            "cache_freshness": {
                cat: {
                    "age_seconds": int(now_ts - meta.get("fetched_at", now_ts)),
                    "fresh": meta.get("fresh", False),
                }
                for cat, meta in self._cache_meta.items()
            },
            # update_time 只随 now 成功更新，避免陈旧实况配新鲜时间戳
            "update_time": (
                dt_util.as_local(
                    dt_util.utc_from_timestamp(now_fetched_at)
                ).strftime("%Y-%m-%d %H:%M:%S")
                if (now_fetched_at := self._cache_meta.get("now", {}).get("fetched_at"))
                else None
            ),
        }

    def _generate_smart_abstract(self, now_merged: dict, daily: list, now_dt: datetime) -> dict[str, Any]:
        """生成智能天气摘要 (显示状态/温差/风力/AQI 等级)."""
        air_raw = self._cache_data.get("air", {})
        # 防御：indexes 可能为缺失或空数组 (V1 air 接口无监测站数据时返回 [])
        idx = (air_raw.get("indexes") or [{}])[0]
        
        if not daily or len(daily) < 2:
            return {"display_state": now_merged.get("text_cn", "Loading"), "status": "loading"}

        today = daily[0]
        tomorrow = daily[1]
        hour = now_dt.hour
        
        # 时段感知 (Time Period)
        if 5 <= hour < 11:
            period = "morning"
        elif 11 <= hour < 17:
            period = "afternoon"
        elif 17 <= hour < 23:
            period = "evening"
        else:
            period = "night"

        # 显示状态：5:00–17:00 今日实况，17:00–5:00 明日白天预报
        if 5 <= hour < 17:
            display_state = now_merged.get("text_cn", "Unknown")
        else:
            display_state = tomorrow.get("daytime", {}).get("condition", {}).get("text", "Unknown")

        # 气温趋势监控 (基于今日与明日最高温对比)
        t_max_today = self._to_f(today.get("temperatureMax", {}).get("value"), 0.0)
        t_max_tomorrow = self._to_f(tomorrow.get("temperatureMax", {}).get("value"), 0.0)
        diff = t_max_tomorrow - t_max_today
        
        if diff >= 5:
            temp_type = "heat_surge"    # 气温剧升
        elif diff >= 2:
            temp_type = "warmer"        # 明显升温
        elif diff <= -5:
            temp_type = "cold_snap"     # 断崖式降温
        elif diff <= -2:
            temp_type = "colder"        # 明显降温
        else:
            temp_type = "steady"        # 气温平稳

        # 风力≥3 级视为有风（V1 scale 已是 number，保留安全转换）
        wind_scale = int(self._to_f(now_merged.get("windScale"), 0))

        if wind_scale == 0:
            wind_status = "no_wind"
        elif wind_scale < 3:
            wind_status = "calm"
        else:
            wind_status = "windy"

        # 空气质量等级 (AQI Level)
        aqi_val = self._to_f(idx.get("aqi"))

        if aqi_val is None:
            aqi_level = None
        elif aqi_val <= 50:
            aqi_level = "good"
        elif aqi_val <= 100:
            aqi_level = "moderate"
        elif aqi_val <= 150:
            aqi_level = "unhealthy"
        elif aqi_val <= 200:
            aqi_level = "very_unhealthy"
        else:
            aqi_level = "hazardous"

        # 组装逻辑包 (全部使用英文 Key)
        return {
            "period": period, 
            "tonight_text": display_state,
            "temp_change_type": temp_type,
            "current_temp": int(self._to_f(now_merged.get("temp"), 0)),
            "wind_status": wind_status, 
            "aqi_level": aqi_level, 
        }

    # 解析辅助方法 (逻辑下沉)
    def _parse_daily(self, data: list) -> list:
        """V1 每日预报解析 (days[] → 嵌套结构)."""
        result: list[dict] = []
        for d in data:
            astro = d.get("astro", {})
            result.append({
                # forecastStartTime：查询地点本地当天 00:00 的 UTC 时刻（跨时区更准）
                "datetime": self._to_utc_iso(d.get("forecastStartTime")),
                # forecastEndTime
                "forecast_end": self._to_utc_iso(d.get("forecastEndTime")),
                # astro (时间统一转本地 HH:MM；顺序与文档 astro 对象一致)
                "astro": {
                    "sunrise": self._to_local_hm(astro.get("sunrise")),
                    "sunset": self._to_local_hm(astro.get("sunset")),
                    "astronomical_dawn": self._to_local_hm(astro.get("astronomicalDawn")),
                    "nautical_dawn": self._to_local_hm(astro.get("nauticalDawn")),
                    "civil_dawn": self._to_local_hm(astro.get("civilDawn")),
                    "astronomical_dusk": self._to_local_hm(astro.get("astronomicalDusk")),
                    "nautical_dusk": self._to_local_hm(astro.get("nauticalDusk")),
                    "civil_dusk": self._to_local_hm(astro.get("civilDusk")),
                    "solar_noon": self._to_local_hm(astro.get("solarNoon")),
                    "solar_midnight": self._to_local_hm(astro.get("solarMidnight")),
                    "moonrise": self._to_local_hm(astro.get("moonrise")),
                    "moonset": self._to_local_hm(astro.get("moonset")),
                    "moon_transit": self._to_local_hm(astro.get("moonTransit")),
                    "moon_underfoot": self._to_local_hm(astro.get("moonUnderfoot")),
                    # moonPhase (V1 英文枚举，前端经 i18n mp.* 翻译)
                    "moon_phase": astro.get("moonPhase"),
                    # (V1 无 moonPhaseIcon 字段，图标由前端按 moon_phase 推导)
                },
                # temperatureMax / temperatureMin / temperatureAvg
                "temp_max": self._to_f(d.get("temperatureMax", {}).get("value"), 0.0),
                "temp_min": self._to_f(d.get("temperatureMin", {}).get("value"), 0.0),
                "temp_avg": self._to_f(d.get("temperatureAvg", {}).get("value"), 0.0),
                # uvIndexMax
                "uv_index_max": d.get("uvIndexMax"),
                # daytime / nighttime (时段结构同构；nighttime 晴输出 clear-night)
                "daytime": self._parse_daily_period(d.get("daytime", {})),
                "nighttime": self._parse_daily_period(d.get("nighttime", {}), is_night=True),
            })
        return result

    def _parse_daily_period(self, seg: dict, is_night: bool = False) -> dict:
        """V1 每日预报 daytime/nighttime 时段解析."""
        cond = seg.get("condition", {})
        wind = seg.get("wind", {})
        precip = seg.get("precipitation", {})
        # V1 condition 仅 {text, code}，无独立 icon；nighttime 时段的晴按语义转 clear-night
        condition = CONDITION_MAP.get(cond.get("code"), "exceptional")
        if is_night and condition == ATTR_CONDITION_SUNNY:
            condition = ATTR_CONDITION_CLEAR_NIGHT
        return {
            # forecastStartTime / forecastEndTime (时段真实边界，UTC ISO)
            "start": self._to_utc_iso(seg.get("forecastStartTime")),
            "end": self._to_utc_iso(seg.get("forecastEndTime")),
            "text": cond.get("text", "Unknown"),
            "condition": condition,
            "icon": cond.get("icon") or cond.get("code"),
            # temperatureMax / temperatureMin (时段级温度区间)
            "temp_max": self._to_f(seg.get("temperatureMax", {}).get("value"), 0.0),
            "temp_min": self._to_f(seg.get("temperatureMin", {}).get("value"), 0.0),
            # wind: direction{degree, compass} / speed{value, unit} / scale
            "wind_degree": self._to_f(wind.get("direction", {}).get("degree"), 0.0),
            "wind_compass": wind.get("direction", {}).get("compass"),
            "wind_speed": self._speed_kmh(wind.get("speed", {}).get("value"), 0.0),
            "wind_scale": wind.get("scale"),
            # windGustMax (m/s → km/h)
            "wind_gust_max": self._speed_kmh(seg.get("windGustMax", {}).get("value"), 0.0),
            # precipitation: amount / probability (0~1 → %) / type (rain/snow/none)
            "precip_amount": self._to_f(precip.get("amount", {}).get("value"), 0.0),
            "precip_probability": self._percent(precip.get("probability"), 0.0),
            "precip_type": precip.get("type"),
            # cloudCover / humidity (0~1 → %)
            "cloud": self._percent(seg.get("cloudCover"), 0.0),
            "humidity": self._percent(seg.get("humidity"), 0.0),
        }

    def _parse_hourly(self, data: list, daily_raw: list[dict] | None = None) -> list:
        """V1 逐小时预报解析 (hours[] → 完整字段，键名与 daily_period 约定一致)."""
        windows = QWeatherUpdateCoordinator._astro_windows(daily_raw)
        out = []
        for d in data:
            cond = d.get("condition", {})
            forecast_dt = QWeatherUpdateCoordinator._parse_aware(d.get("forecastTime"))
            temp = d.get("temperature", {})
            feels = d.get("feelsLike", {})
            wind = d.get("wind", {})
            wdir = wind.get("direction", {})
            wspeed = wind.get("speed", {})
            wgust = wind.get("windGust", {})
            precip = d.get("precipitation", {})
            amount = precip.get("amount", {})
            intensity = precip.get("intensity", {})
            pressure = d.get("pressure", {})
            vis = d.get("visibility", {})
            dew = d.get("dewPoint", {})
            condition = QWeatherUpdateCoordinator._sunny_to_clear_night(
                CONDITION_MAP.get(cond.get("code"), "exceptional"), forecast_dt, windows)
            out.append({
                # forecastTime
                "datetime": self._to_utc_iso(d.get("forecastTime")),
                # condition: {text, code}
                "text": cond.get("text", "Unknown"),
                "condition": condition,
                "icon": cond.get("code"),
                # temperature: {value, unit}
                "native_temperature": self._to_f(temp.get("value"), 0.0),
                # feelsLike: {value, unit}
                "native_apparent_temperature": self._to_f(feels.get("value"), 0.0),
                # humidity (0~1 → %)
                "native_humidity": self._percent(d.get("humidity"), 0.0),
                # wind: direction{degree, compass} / speed{value, unit, scale} / windGust{value, unit}
                "native_wind_bearing": self._to_f(wdir.get("degree"), 0.0),
                "wind_compass": wdir.get("compass"),
                "native_wind_speed": self._speed_kmh(wspeed.get("value"), 0.0),
                "wind_scale": wspeed.get("scale"),
                "native_wind_gust_speed": self._speed_kmh(wgust.get("value"), 0.0),
                # precipitation: amount{value,unit} / intensity{value,unit} / type / probability(0~1→%)
                "native_precipitation": self._to_f(amount.get("value"), 0.0),
                "precipitation_intensity": self._to_f(intensity.get("value"), 0.0),
                "precipitation_type": precip.get("type"),
                "precipitation_probability": self._percent(precip.get("probability"), 0.0),
                # pressure: {value, unit}
                "native_pressure": self._to_f(pressure.get("value"), 0.0),
                # visibility: {value, unit} (m → km)
                "native_visibility": self._vis_km(vis.get("value"), 0.0),
                # dewPoint: {value, unit}
                "native_dew_point": self._to_f(dew.get("value"), 0.0),
                # cloudCover (0~1 → %) / uvIndex
                "native_cloud_coverage": self._percent(d.get("cloudCover"), 0.0),
                "uv_index": d.get("uvIndex"),
            })
        return out

    def _parse_indices(self, data: list) -> list:
        """生活指数解析 (v7 indices: date / type / name / level / category / text)."""
        return [{
            "date": d.get("date"),
            "type": SUGGESTION_TYPE_MAP.get(d.get("type"), "unknown"),
            "title": d.get("name"),
            "title_cn": d.get("name"),
            "brf": d.get("category"),
            "level": d.get("level"),
            "txt": d.get("text"),
        } for d in data]
    
    @property
    def device_info(self) -> DeviceInfo:
        """设备信息（挂在 location 子条目下，标识用 subentry_id）."""
        return DeviceInfo(
            identifiers={(DOMAIN, self.subentry.subentry_id)},
            name=f"QWeather Pro {self.subentry.title}",
            manufacturer="QWeather Pro",
            model="Advanced Weather Engine",
            sw_version=str(self.version),
            configuration_url="https://console.qweather.com",
            entry_type=DeviceEntryType.SERVICE,
        )
