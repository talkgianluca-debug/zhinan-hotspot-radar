const PROVIDER_PRESETS = {
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    defaultModel: 'gemini-3.5-flash-lite',
    fallbackModels: ['gemini-2.5-flash-lite', 'gemini-3-flash-preview', 'gemini-2.0-flash'],
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4.1-mini',
    fallbackModels: ['gpt-4o-mini'],
  },
  deepseek: {
    baseUrl: 'https://api.deepseek.com/chat/completions',
    defaultModel: 'deepseek-chat',
    fallbackModels: [],
  },
  siliconflow: {
    baseUrl: 'https://api.siliconflow.cn/v1/chat/completions',
    defaultModel: 'Qwen/Qwen2.5-72B-Instruct',
    fallbackModels: [],
  },
  zhipu: {
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    defaultModel: 'glm-4-flash',
    fallbackModels: [],
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'google/gemini-2.5-flash',
    fallbackModels: [],
  },
};

function selectBalancedCandidates(items) {
  const buckets = {
    central_asia_infra: [],
    women_growth: [],
    health_aesthetics: [],
    cn_hot: [],
    global_biz_ai: [],
  };

  for (const it of items) {
    const key = buckets[it.category] ? it.category : 'cn_hot';
    buckets[key].push(it);
  }

  const pickTop = (arr, limit, byHrg = false) =>
    [...arr]
      .sort((a, b) => (byHrg ? b.hrgScore - a.hrgScore : b.qinjieScore - a.qinjieScore))
      .slice(0, limit);

  return {
    central_asia_infra: pickTop(buckets.central_asia_infra, 18),
    women_growth: pickTop(buckets.women_growth, 12),
    health_aesthetics: pickTop(buckets.health_aesthetics, 14),
    cn_hot: pickTop(buckets.cn_hot.filter((i) => !i.isBlockedForQinjie), 20),
    global_biz_ai: pickTop(buckets.global_biz_ai, 16, true),
  };
}

function buildUserPayload({ candidates, qinjiePersona, hongrigePersona, localContext, generatedAtLabel }) {
  const simplify = (list) =>
    list.map((it) => ({
      title: it.title,
      summary: it.summaryRaw ? it.summaryRaw.slice(0, 120) : '',
      sources: it.sources,
      lang: it.lang,
      rank: it.rank,
      tag: it.tag || '',
      url: it.url,
      crossPlatform: it.crossPlatformCount,
      matchedKeywords: it.matchedKeywords,
    }));

  return JSON.stringify(
    {
      generated_at_beijing: generatedAtLabel,
      qinjie_profile: {
        ip_name: qinjiePersona.ip_name,
        overseas_stage: qinjiePersona.overseas_stage,
        top_picks_count: qinjiePersona.top_picks_count || 5,
        dimensions: qinjiePersona.dimensions,
        voice_and_style: qinjiePersona.voice_and_style,
        compliance_redlines: qinjiePersona.compliance_redlines,
      },
      hongrige_focus: hongrigePersona.focus_areas,
      local_context_hangzhou: localContext,
      candidates: {
        central_asia_infra: simplify(candidates.central_asia_infra),
        women_growth: simplify(candidates.women_growth),
        health_aesthetics: simplify(candidates.health_aesthetics),
        cn_hot: simplify(candidates.cn_hot),
        global_biz_ai: simplify(candidates.global_biz_ai),
      },
    },
    null,
    2
  );
}

function parseJsonFromResponse(content) {
  const trimmed = String(content || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI 返回内容中未找到有效 JSON');
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

function inferDimension(item) {
  if (item.category === 'central_asia_infra') return '硬核出海·中亚基建';
  if (item.category === 'women_growth') return '女性成长';
  if (item.category === 'health_aesthetics') return '东方健康美学';
  const hay = `${item.title} ${item.summaryRaw || ''}`.toLowerCase();
  if (/吉尔吉斯|中亚|修路|公路|基建|出海|铁路|kyrgyz|road|infra/.test(hay)) return '硬核出海·中亚基建';
  if (/女性|女老板|独立|成长|情绪|创业/.test(hay)) return '女性成长';
  if (/中医|养生|睡眠|熬夜|气血|抗衰|健康|减肥|精油|艾灸|医|health|sleep/.test(hay)) return '东方健康美学';
  return '全球商业视野';
}

function buildRuleFallbackPick(item, rank) {
  const dim = inferDimension(item);
  const sourceLabel = item.sources.join(' / ');
  const isForeign = item.lang !== 'zh';

  const templates = {
    '硬核出海·中亚基建': {
      why: '高度契合琴姐「中医美学女掌门 × 带建筑公司出海吉尔吉斯斯坦修路」的稀缺反差人设，具备极强中亚信息差。',
      hooks: [
        '很多人问我，一个做高端中医馆的女人，为什么年后要去吉尔吉斯斯坦修路？',
        '刷到这条中亚基建动态，我更确信：真正的商业机会，往往藏在大家还没看懂的地方。',
      ],
      outline: [
        '用一句话客观复述这条中亚/道路基建动态与核心看点',
        '分享自己作为女性创业者筹备吉尔吉斯斯坦道路施工项目时的真实思考与反差体验',
        '落点女性破局：柔美和硬核从不冲突，世界很大，值得走出去亲眼看看',
      ],
      scene: '建议在办公桌前翻看中亚地图/工程资料，或御仁堂茶席旁以从容访谈视角拍摄 60-90 秒。',
      compliance: '聚焦工程基建、商业趋势与跨文化见闻，不评判他国敏感政治与内政。',
    },
    女性成长: {
      why: '直击独立女性与创业者共鸣，适合琴姐用自身多栖实战经历输出稳重、有温度的高能量观点。',
      hooks: [
        '今天看到这个话题挺有感触，其实女性最好的底气，从来不是讨好，而是拥有随时重启的能力。',
        '做实体这些年，又准备带队出海，我越来越明白一件事：女性不必把自己活成单一标签。',
      ],
      outline: [
        '切入热点现象，点破多数人容易陷入的焦虑或单一叙事',
        '结合琴姐同时掌舵御仁堂与筹备出海项目的真实状态，讲清楚“内核稳定”怎么来',
        '给出一句温暖有力量的金句收尾，引发评论区女性互动',
      ],
      scene: '建议在御仁堂雅致长廊或杭州大转塘咖啡馆，用稳重中景自然口播，保留呼吸感。',
      compliance: '保持真诚克制，避免制造性别对立或贩卖焦虑。',
    },
    东方健康美学: {
      why: '精准命中御仁堂核心客群痛点，可借公共热点完成高质感生活方式科普与温和种草。',
      hooks: [
        '今天这个健康热搜大家都在看，但从中医生活观来看，真正容易被忽略的其实是这一点。',
        '别等身体亮红灯才想起养生，真正高级的抗衰，藏在每天最普通的节律里。',
      ],
      outline: [
        '用通俗语言拆解热点背后的身体信号或常见误区',
        '从东方养生与生命力美学角度，给出 2 个日常在家就能做的温和养护动作',
        '自然带出御仁堂一贯坚持的“先懂体质、再谈调养”的理念',
      ],
      scene: '建议在御仁堂馆内茶席/诊室暖光下拍摄，穿插馆内实拍 B-roll 提升质感。',
      compliance: '严禁承诺治病、根治或替代医疗方案，不拉踩西医，落脚日常生活方式养护。',
    },
    全球商业视野: {
      why: '适合展现琴姐超越传统线下店主的全球商业视野，为后续出海内容提前建立高阶心智。',
      hooks: [
        '很多人觉得国际大趋势离我们很远，但其实它正在悄悄改写普通人的生意逻辑。',
        '准备出海这段时间，我每天都在看全球动态，今天这件事特别值得做生意的人留心。',
      ],
      outline: [
        '提炼事件核心变化（信息差），用大白话讲清为什么值得关注',
        '拆解对国内实体/女性创业者/出海人的现实启发',
        '以开放式问题收尾，邀请同频创业者一起交流',
      ],
      scene: '建议在书桌/会议室或差旅途中稳重口播，搭配简洁大字提炼关键信息。',
      compliance: '保持客观商业视角，不传播未经核实的传闻，不触碰敏感政治红线。',
    },
  };

  const tpl = templates[dim];
  return {
    rank,
    dimension: dim,
    title: isForeign ? `[待译] ${item.title}` : item.title,
    source: sourceLabel,
    url: item.url,
    heat_stage: item.crossPlatformCount > 1 ? '多平台同上榜' : isForeign ? '海外/中亚信息差' : '实时热点',
    summary: item.summaryRaw || `来自 ${sourceLabel} 的高相关热点，建议结合琴姐视角快速切入。`,
    why_qinjie: tpl.why,
    hooks: tpl.hooks,
    shoot_outline: tpl.outline,
    scene_tip: tpl.scene,
    compliance_tip: tpl.compliance,
  };
}

function runRuleFallback({ candidates, localContext, qinjiePersona, reason }) {
  const targetCount = qinjiePersona.top_picks_count || 5;
  const pickPool = [
    ...candidates.central_asia_infra.filter((i) => !i.isBlockedForQinjie && i.qinjieScore >= 30).slice(0, 2),
    ...candidates.women_growth.filter((i) => !i.isBlockedForQinjie).slice(0, 1),
    ...candidates.health_aesthetics.filter((i) => !i.isBlockedForQinjie).slice(0, 1),
    ...candidates.cn_hot.filter((i) => !i.isBlockedForQinjie && i.matchedKeywords.length > 0).slice(0, 1),
    ...candidates.global_biz_ai.filter((i) => !i.isBlockedForQinjie).slice(0, 2),
  ];

  const seenUrls = new Set();
  const uniquePicks = [];
  for (const it of pickPool) {
    const key = it.url || it.title;
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);
    uniquePicks.push(it);
    if (uniquePicks.length >= targetCount) break;
  }

  const qinjieTopPicks = uniquePicks.map((it, idx) => buildRuleFallbackPick(it, idx + 1));

  // 若近期有明确节气或杭州降温预警，补充进健康板块
  const healthExtra = [];
  if (localContext?.solarTerm) {
    healthExtra.push({
      title: `【节气提前预警】${localContext.solarTerm.name}（${localContext.solarTerm.dateStr}）`,
      original_title: '',
      summary: localContext.solarTerm.tip,
      source: '御仁堂节气雷达',
      url: '',
      tag: '节气预埋',
    });
  }
  if (localContext?.weather?.alerts?.length) {
    healthExtra.push({
      title: `【杭州气候提醒】${localContext.weather.city} 今日 ${localContext.weather.today}`,
      original_title: '',
      summary: localContext.weather.alerts.join('；'),
      source: 'Open-Meteo 气象',
      url: '',
      tag: '同城气候',
    });
  }

  const mapSection = (list, defaultTag) =>
    list.slice(0, 8).map((it) => ({
      title: it.title,
      original_title: it.lang !== 'zh' ? it.title : '',
      summary: it.summaryRaw || `来源：${it.sources.join(' / ')}${it.cached ? '（历史缓存降级）' : ''}`,
      source: it.sources.join(' / '),
      url: it.url,
      tag: it.tag || (it.crossPlatformCount > 1 ? '跨平台热点' : defaultTag),
    }));

  return {
    mode: 'rule_fallback',
    modeNote: reason,
    headline: '红日哥 & 琴姐全球热点全景（规则预筛版 · 可直接发给 ChatGPT Plus 深度精编）',
    hongrige_brief: [
      `中亚道路基建专项已抓取 ${candidates.central_asia_infra.length} 条吉尔吉斯斯坦及中吉乌相关动态，适合作为琴姐年后出海考察的信息差素材。`,
      `国内与小红书/抖音/微博/知乎等热榜已完成去重清洗，已按琴姐立体人设自动过滤纯娱乐与电竞噪点。`,
      `当前为免费零 Key 规则预筛模式（${reason}）；配置 Gemini 免费 API Key 后将自动启用全中文翻译与定制化拍摄脚本，也可直接把本页 latest-full.md 链接喂给 ChatGPT Plus 定时任务精编。`,
    ],
    qinjie_top_picks: qinjieTopPicks,
    sections: {
      central_asia_infra: mapSection(candidates.central_asia_infra, '中亚基建'),
      women_growth: mapSection(candidates.women_growth, '女性成长'),
      health_aesthetics: [...healthExtra, ...mapSection(candidates.health_aesthetics, '健康美学')].slice(0, 8),
      cn_hot: mapSection(candidates.cn_hot, '国内热榜'),
      global_biz_ai: mapSection(candidates.global_biz_ai, '全球商业/AI'),
    },
  };
}

export async function analyzeWithAi({
  items,
  promptTemplate,
  qinjiePersona,
  hongrigePersona,
  localContext,
  generatedAtLabel,
}) {
  const candidates = selectBalancedCandidates(items);
  const dryRun = process.env.DRY_RUN_NO_AI === '1' || process.env.DRY_RUN_NO_AI === 'true';
  const apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || '';

  if (dryRun || !apiKey) {
    return runRuleFallback({
      candidates,
      localContext,
      qinjiePersona,
      reason: dryRun ? '本地试跑模式（未消耗 AI 额度）' : '未配置 AI_API_KEY（已自动平滑降级）',
    });
  }

  const provider = (process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? 'gemini' : 'openai')).toLowerCase();
  const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.openai;
  const baseUrl = process.env.AI_BASE_URL || preset.baseUrl;
  const primaryModel = process.env.AI_MODEL || preset.defaultModel;
  const modelsToTry = [...new Set([primaryModel, ...(preset.fallbackModels || [])])];

  const userPayload = buildUserPayload({
    candidates,
    qinjiePersona,
    hongrigePersona,
    localContext,
    generatedAtLabel,
  });

  let lastErr = null;
  for (const model of modelsToTry) {
    try {
      const res = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          messages: [
            { role: 'system', content: promptTemplate },
            {
              role: 'user',
              content: `以下是今日采集并初筛后的多平台热点数据，请严格按系统要求输出完整中文 JSON：\n\n${userPayload}`,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`AI API HTTP ${res.status} (${model}): ${errText.slice(0, 200)}`);
      }

      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content;
      const parsed = parseJsonFromResponse(content);

      return {
        mode: 'ai',
        modeNote: `${provider} / ${model}`,
        headline: parsed.headline || '红日哥 & 琴姐全球热点雷达',
        hongrige_brief: Array.isArray(parsed.hongrige_brief) ? parsed.hongrige_brief : [],
        qinjie_top_picks: Array.isArray(parsed.qinjie_top_picks) ? parsed.qinjie_top_picks : [],
        sections: parsed.sections || {},
      };
    } catch (err) {
      lastErr = err;
      console.warn(`[AI Engine] 模型 ${model} 调用失败，尝试下一个候选模型: ${err.message}`);
    }
  }

  console.warn(`[AI Engine] 所有模型调用失败，自动降级为规则模式: ${lastErr?.message}`);
  return runRuleFallback({
    candidates,
    localContext,
    qinjiePersona,
    reason: `AI 接口暂时异常已自动兜底（${String(lastErr?.message || '').slice(0, 80)}）`,
  });
}
