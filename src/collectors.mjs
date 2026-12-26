import fs from 'node:fs';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

// 2026-2028 核心 24 节气日期表（公历近似精准日期，用于提前 5 天给御仁堂预警）
const SOLAR_TERMS = [
  { name: '小寒', month: 1, day: 5, tip: '全年最冷时段开启，适合聊温阳祛寒、督脉灸与冬季藏精' },
  { name: '大寒', month: 1, day: 20, tip: '岁末防寒护阳，适合聊年底熬夜应酬后的气血修复与护颈肩' },
  { name: '立春', month: 2, day: 4, tip: '阳气生发、春季养肝黄金期，适合聊女性疏肝解郁、情绪与气色' },
  { name: '雨水', month: 2, day: 19, tip: '湿气渐重，适合聊健脾祛湿、换季春困与轻盈体质' },
  { name: '惊蛰', month: 3, day: 5, tip: '春敏高发期，适合聊换季皮肤敏感、睡眠调整与芳香舒缓' },
  { name: '春分', month: 3, day: 20, tip: '阴阳平衡节点，适合聊作息节律、女性内分泌与春季焕新' },
  { name: '清明', month: 4, day: 5, tip: '肝气旺、情绪起伏大，适合聊踏青烟火气、舒压精油与养生美学' },
  { name: '谷雨', month: 4, day: 20, tip: '暮春祛湿关键期，适合聊去水肿、轻体态与春末调理' },
  { name: '立夏', month: 5, day: 5, tip: '入夏养心，适合聊夏季失眠焦躁、心神安宁与低负担饮食' },
  { name: '小满', month: 5, day: 21, tip: '湿热初显，适合聊小满未满的人生哲学与女性松弛感' },
  { name: '芒种', month: 6, day: 5, tip: '梅雨前夕，适合聊杭州湿热气候应对、防倦怠与轻艾灸' },
  { name: '夏至', month: 6, day: 21, tip: '冬病夏治预热黄金窗口，适合聊三伏灸与阳气养护' },
  { name: '小暑', month: 7, day: 7, tip: '入伏降温防暑，适合聊空调房女性宫寒肩颈寒湿调理' },
  { name: '大暑', month: 7, day: 22, tip: '三伏核心期，适合聊督脉灸/葫芦灸的时令逻辑与避坑' },
  { name: '立秋', month: 8, day: 7, tip: '暑湿未退秋燥将至，适合聊初秋养肺润燥与抗初老' },
  { name: '处暑', month: 8, day: 23, tip: '秋乏高发，适合聊精力管理、气血双补与早睡节律' },
  { name: '白露', month: 9, day: 7, tip: '早晚温差加大，适合聊女性保暖护脚、滋阴润肤' },
  { name: '秋分', month: 9, day: 23, tip: '秋燥伤阴，适合聊皮肤抗衰、情绪平和与秋季茶饮' },
  { name: '寒露', month: 10, day: 8, tip: '凉意转深，适合聊手脚冰凉调理、泡脚避坑与暖宫养护' },
  { name: '霜降', month: 10, day: 23, tip: '秋冬之交平补黄金期，适合聊脾胃养护与秋冬进补误区' },
  { name: '立冬', month: 11, day: 7, tip: '冬藏起点，适合聊冬日蓄能、女性慢下来与高质量睡眠' },
  { name: '小雪', month: 11, day: 22, tip: '阴寒渐重，适合聊冬季情绪低落、芳香疗愈与温经散寒' },
  { name: '大雪', month: 12, day: 7, tip: '大雪进补不盲补，适合聊先通后补、体质辨识' },
  { name: '冬至', month: 12, day: 21, tip: '一阳初生大节点，适合聊冬至督脉灸、年度复盘与女性生命力' },
];

async function fetchWithTimeout(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json, application/xml, text/xml, */*',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function cleanText(text) {
  if (!text) return '';
  return String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function loadCache(cachePath) {
  try {
    if (fs.existsSync(cachePath)) {
      return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    }
  } catch {
    // ignore corrupted cache
  }
  return { platforms: {} };
}

function saveCache(cachePath, cacheData) {
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(cacheData, null, 2), 'utf8');
}

async function collectHotSearchCrawler(cfg, cache, timeoutMs, maxItems) {
  const items = [];
  const statuses = [];
  if (!cfg?.enabled) return { items, statuses };

  let data = null;
  let fetchError = null;
  try {
    const raw = await fetchWithTimeout(cfg.url, timeoutMs);
    data = JSON.parse(raw);
  } catch (err) {
    fetchError = err.message;
  }

  for (const plat of cfg.platforms || []) {
    const board = data?.boards?.find((b) => b.platform === plat.key);
    const ok = Boolean(board && board.ok && Array.isArray(board.items) && board.items.length > 0);

    if (ok) {
      const sliced = board.items.slice(0, maxItems).map((it) => ({
        title: cleanText(it.title),
        url: it.url || '',
        source: plat.label,
        sourceId: `hsc_${plat.key}`,
        category: plat.category,
        lang: 'zh',
        rank: it.rank ?? null,
        hot: it.hot ?? null,
        tag: it.tag || '',
        publishedAt: board.fetched_at || data.generated_at || '',
        cached: false,
      }));
      cache.platforms[plat.key] = {
        fetchedAt: board.fetched_at || data.generated_at || new Date().toISOString(),
        items: sliced,
      };
      items.push(...sliced);
      statuses.push({
        id: `hsc_${plat.key}`,
        label: plat.label,
        ok: true,
        count: sliced.length,
        note: '实时成功',
      });
    } else if (cache.platforms?.[plat.key]?.items?.length > 0) {
      // 小红书等平台偶发限流时自动沿用最近一次成功缓存，并标注缓存时间
      const cachedEntry = cache.platforms[plat.key];
      const fallbackItems = cachedEntry.items.map((it) => ({
        ...it,
        cached: true,
        tag: it.tag ? `${it.tag}·缓存` : '缓存降级',
      }));
      items.push(...fallbackItems);
      statuses.push({
        id: `hsc_${plat.key}`,
        label: plat.label,
        ok: true,
        count: fallbackItems.length,
        note: `限流降级（沿用 ${cachedEntry.fetchedAt.slice(0, 16).replace('T', ' ')} 缓存）`,
      });
    } else {
      statuses.push({
        id: `hsc_${plat.key}`,
        label: plat.label,
        ok: false,
        count: 0,
        note: fetchError || (board?.ok === false ? '平台暂时限流且无历史缓存' : '无数据'),
      });
    }
  }

  return { items, statuses };
}

async function collectNewsNow(sources, timeoutMs, maxItems) {
  const enabled = (sources || []).filter((s) => s.enabled !== false);
  const results = await Promise.all(
    enabled.map(async (src) => {
      const url = `https://newsnow.busiyi.world/api/s?id=${encodeURIComponent(src.id)}&latest`;
      try {
        const raw = await fetchWithTimeout(url, timeoutMs);
        const json = JSON.parse(raw);
        const rawItems = Array.isArray(json.items) ? json.items : [];
        const items = rawItems.slice(0, maxItems).map((it, idx) => ({
          title: cleanText(it.title),
          url: it.mobileUrl || it.url || '',
          source: src.label,
          sourceId: `nn_${src.id}`,
          category: src.category,
          lang: 'zh',
          rank: idx + 1,
          hot: null,
          tag: '',
          publishedAt: json.updatedTime ? new Date(json.updatedTime).toISOString() : '',
          cached: false,
        }));
        return {
          items,
          status: { id: `nn_${src.id}`, label: src.label, ok: items.length > 0, count: items.length, note: '实时成功' },
        };
      } catch (err) {
        return {
          items: [],
          status: { id: `nn_${src.id}`, label: src.label, ok: false, count: 0, note: err.message },
        };
      }
    })
  );

  return {
    items: results.flatMap((r) => r.items),
    statuses: results.map((r) => r.status),
  };
}

function extractRssEntries(parsed) {
  if (parsed?.rss?.channel?.item) {
    const arr = parsed.rss.channel.item;
    return Array.isArray(arr) ? arr : [arr];
  }
  if (parsed?.feed?.entry) {
    const arr = parsed.feed.entry;
    return Array.isArray(arr) ? arr : [arr];
  }
  return [];
}

function extractEntryLink(entry) {
  if (!entry) return '';
  if (typeof entry.link === 'string') return entry.link.trim();
  if (Array.isArray(entry.link)) {
    const alt = entry.link.find((l) => l?.['@_rel'] === 'alternate') || entry.link[0];
    return alt?.['@_href'] || alt?.['#text'] || '';
  }
  if (typeof entry.link === 'object') {
    return entry.link['@_href'] || entry.link['#text'] || '';
  }
  return entry.guid?.['#text'] || (typeof entry.guid === 'string' ? entry.guid : '') || '';
}

async function collectRssSources(sources, timeoutMs, maxItems) {
  const enabled = (sources || []).filter((s) => s.enabled !== false);
  const results = await Promise.all(
    enabled.map(async (src) => {
      try {
        const xml = await fetchWithTimeout(src.url, timeoutMs);
        const parsed = xmlParser.parse(xml);
        const entries = extractRssEntries(parsed);
        const items = entries
          .slice(0, maxItems)
          .map((e, idx) => {
            const title = cleanText(e.title?.['#text'] ?? e.title);
            const desc = cleanText(
              e.description?.['#text'] ?? e.description ?? e.summary?.['#text'] ?? e.summary ?? ''
            ).slice(0, 180);
            const traffic = e['ht:approx_traffic'] ? `热度 ${e['ht:approx_traffic']}` : '';
            return {
              title,
              summaryRaw: desc,
              url: extractEntryLink(e),
              source: src.label,
              sourceId: src.id,
              category: src.category,
              lang: src.lang || 'en',
              rank: idx + 1,
              hot: null,
              tag: traffic,
              publishedAt: String(e.pubDate || e.published || e.updated || ''),
              cached: false,
            };
          })
          .filter((it) => it.title.length > 1);

        return {
          items,
          status: { id: src.id, label: src.label, ok: items.length > 0, count: items.length, note: '实时成功' },
        };
      } catch (err) {
        return {
          items: [],
          status: { id: src.id, label: src.label, ok: false, count: 0, note: err.message },
        };
      }
    })
  );

  return {
    items: results.flatMap((r) => r.items),
    statuses: results.map((r) => r.status),
  };
}

function getUpcomingSolarTerm(nowShanghai) {
  const year = nowShanghai.getFullYear();
  let best = null;
  for (const term of SOLAR_TERMS) {
    for (const y of [year, year + 1]) {
      const target = new Date(y, term.month - 1, term.day);
      const diffDays = Math.round((target - new Date(year, nowShanghai.getMonth(), nowShanghai.getDate())) / 86400000);
      if (diffDays >= -1 && diffDays <= 10) {
        if (!best || Math.abs(diffDays) < Math.abs(best.diffDays)) {
          best = { ...term, diffDays, dateStr: `${term.month}月${term.day}日` };
        }
      }
    }
  }
  return best;
}

async function collectWeatherAndSolarTerm(weatherCfg, nowShanghai, timeoutMs) {
  const solarTerm = getUpcomingSolarTerm(nowShanghai);
  let weather = null;

  if (weatherCfg?.enabled) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${weatherCfg.latitude}&longitude=${weatherCfg.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days=5`;
      const raw = await fetchWithTimeout(url, timeoutMs);
      const json = JSON.parse(raw);
      const d = json.daily;
      if (d?.time?.length >= 3) {
        const todayMax = Math.round(d.temperature_2m_max[0]);
        const todayMin = Math.round(d.temperature_2m_min[0]);
        const min5 = Math.round(Math.min(...d.temperature_2m_min));
        const max5 = Math.round(Math.max(...d.temperature_2m_max));
        const maxRain = Math.max(...(d.precipitation_probability_max || [0]));
        const tempDrop = todayMax - Math.round(d.temperature_2m_max[Math.min(3, d.temperature_2m_max.length - 1)]);
        const alerts = [];
        if (tempDrop >= 5) alerts.push(`未来3天最高温将骤降 ${tempDrop}°C（御仁堂换季保暖/防寒湿选题窗口）`);
        if (min5 <= 4) alerts.push(`未来5天最低温下探 ${min5}°C（适合聊温阳督脉灸、护手脚保暖）`);
        if (maxRain >= 65) alerts.push(`未来5天有明显降水（概率 ${maxRain}%，适合聊祛湿防寒与馆内暖茶烟火气）`);
        weather = {
          city: weatherCfg.city_label || '杭州大转塘',
          today: `${todayMin}~${todayMax}°C`,
          range5d: `${min5}~${max5}°C`,
          maxRainProb: `${maxRain}%`,
          alerts,
        };
      }
    } catch {
      weather = null;
    }
  }

  return { solarTerm, weather };
}

function normalizeTitle(t) {
  return String(t || '')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, '')
    .slice(0, 48);
}

function scoreAndDedupe(allItems, qinjiePersona, hongrigePersona) {
  const blockList = (qinjiePersona.block_keywords || []).map((k) => k.toLowerCase());
  const qinjieBoost = (qinjiePersona.boost_keywords || []).map((k) => k.toLowerCase());
  const hrgBoost = (hongrigePersona.boost_keywords || []).map((k) => k.toLowerCase());

  const seen = new Map();
  for (const item of allItems) {
    if (!item.title) continue;
    const key = normalizeTitle(item.title);
    if (!key) continue;
    if (seen.has(key)) {
      const existing = seen.get(key);
      if (!existing.sources.includes(item.source)) {
        existing.sources.push(item.source);
        existing.crossPlatformCount += 1;
      }
      continue;
    }

    const hay = `${item.title} ${item.summaryRaw || ''}`.toLowerCase();
    const isBlockedForQinjie = blockList.some((k) => hay.includes(k));
    const isInfraSignal =
      /road|highway|infra|construct|railway|corridor|bridge|tunnel|asphalt|tender|invest|trade|economy|china|chinese|adb|world bank|дорог|строительств|инфраструктур|китай|инвест|железн|公路|道路|修路|基建|施工|铁路|中吉乌|招标|投资|出海/.test(
        hay
      );

    let qinjieScore = 0;
    if (item.category === 'central_asia_infra') {
      // 泛中亚新闻源（如 24.kg / Kabar）只有真正命中基建/道路/商业/中吉合作时才给高分
      qinjieScore += isInfraSignal ? 36 : 6;
    }
    if (item.category === 'women_growth') qinjieScore += 28;
    if (item.category === 'health_aesthetics') qinjieScore += 24;
    if (item.sourceId === 'hsc_xiaohongshu') qinjieScore += 12;
    if (item.rank && item.rank <= 5) qinjieScore += 6;

    const matchedQinjie = [];
    for (const kw of qinjieBoost) {
      if (hay.includes(kw)) {
        qinjieScore += 10;
        matchedQinjie.push(kw);
      }
    }
    if (isBlockedForQinjie) qinjieScore = -100;

    let hrgScore = 0;
    if (item.category === 'global_biz_ai') hrgScore += 18;
    if (item.category === 'central_asia_infra') hrgScore += 16;
    for (const kw of hrgBoost) {
      if (hay.includes(kw)) hrgScore += 8;
    }

    seen.set(key, {
      ...item,
      sources: [item.source],
      crossPlatformCount: 1,
      qinjieScore,
      hrgScore,
      isBlockedForQinjie,
      matchedKeywords: [...new Set(matchedQinjie)].slice(0, 5),
    });
  }

  return Array.from(seen.values()).map((it) => ({
    ...it,
    qinjieScore: it.isBlockedForQinjie ? -100 : it.qinjieScore + (it.crossPlatformCount - 1) * 12,
    hrgScore: it.hrgScore + (it.crossPlatformCount - 1) * 10,
  }));
}

export async function collectAll({ sourcesConfig, qinjiePersona, hongrigePersona, cachePath, nowShanghai }) {
  const timeoutMs = sourcesConfig?.settings?.request_timeout_ms || 12000;
  const maxItems = sourcesConfig?.settings?.max_items_per_source || 15;
  const cache = loadCache(cachePath);

  const [hscRes, nnRes, rssRes, localContext] = await Promise.all([
    collectHotSearchCrawler(sourcesConfig.hot_search_crawler, cache, timeoutMs, maxItems),
    collectNewsNow(sourcesConfig.newsnow_sources, timeoutMs, maxItems),
    collectRssSources(sourcesConfig.rss_sources, timeoutMs, maxItems),
    collectWeatherAndSolarTerm(sourcesConfig?.settings?.hangzhou_weather, nowShanghai, timeoutMs),
  ]);

  saveCache(cachePath, cache);

  const rawItems = [...hscRes.items, ...nnRes.items, ...rssRes.items];
  const deduped = scoreAndDedupe(rawItems, qinjiePersona, hongrigePersona);
  const statuses = [...hscRes.statuses, ...nnRes.statuses, ...rssRes.statuses];

  return {
    items: deduped,
    rawCount: rawItems.length,
    statuses,
    localContext,
  };
}
