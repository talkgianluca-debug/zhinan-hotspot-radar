const SECTION_META = [
  { key: 'central_asia_infra', icon: '🚧', title: '中亚与吉尔吉斯斯坦基建出海', desc: '道路施工、中吉乌铁路、ADB/世行基建项目与中亚营商信号' },
  { key: 'women_growth', icon: '🌸', title: '女性成长与商业力量', desc: '独立思考、女性创业者破局、高能量生活方式与社会热议' },
  { key: 'health_aesthetics', icon: '🌿', title: '东方健康美学与节气气候', desc: '御仁堂主阵地：睡眠抗衰、气血调养、海外健康研究与杭州节气预警' },
  { key: 'cn_hot', icon: '🇨🇳', title: '国内全网热点（含小红书）', desc: '小红书、抖音、微博、知乎、头条、B站实时热点与跨平台爆点' },
  { key: 'global_biz_ai', icon: '🌍', title: '全球大事与商业 AI 前沿', desc: '全球宏观视野、海外趋势、财经动态与 AI 商业新机会' },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatLocalContextLine(localContext) {
  const parts = [];
  if (localContext?.weather) {
    const w = localContext.weather;
    parts.push(`${w.city}今日 ${w.today}（未来5日 ${w.range5d}，最高降水概率 ${w.maxRainProb}）`);
  }
  if (localContext?.solarTerm) {
    const s = localContext.solarTerm;
    const when = s.diffDays === 0 ? '今日正是' : s.diffDays > 0 ? `距${s.name}还有 ${s.diffDays} 天` : `刚过${s.name}`;
    parts.push(`${when}（${s.dateStr}）：${s.tip}`);
  }
  return parts.join(' ｜ ') || '杭州大转塘气象与节气正常监测中';
}

/**
 * 1. 生成专为 Muse 定时发微信群打造的精简版 Markdown（latest-brief.md）
 */
export function renderBriefMarkdown({ report, generatedAtLabel, localContext, publicSiteUrl }) {
  const lines = [];
  lines.push(`# 📡 红日哥 & 琴姐全球热点雷达｜${generatedAtLabel}`);
  lines.push('');
  lines.push(`> **今日总览**：${report.headline}`);
  if (localContext?.weather || localContext?.solarTerm) {
    lines.push(`> **杭州/节气**：${formatLocalContextLine(localContext)}`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 🔥 今日最适合琴姐拍的精选（置顶必看）');
  lines.push('');

  for (const pick of report.qinjie_top_picks || []) {
    lines.push(`### ${pick.rank}. [${pick.dimension}] ${pick.title}`);
    lines.push(`- **热度/来源**：${pick.heat_stage} ｜ ${pick.source}`);
    lines.push(`- **切入角度**：${pick.why_qinjie}`);
    if (pick.hooks?.length) {
      lines.push(`- **3秒开头**：${pick.hooks[0]}`);
    }
    if (pick.shoot_outline?.length) {
      lines.push(`- **口播骨架**：${pick.shoot_outline.join(' → ')}`);
    }
    if (pick.scene_tip) {
      lines.push(`- **拍摄建议**：${pick.scene_tip}`);
    }
    if (pick.compliance_tip) {
      lines.push(`- **⚠️ 合规提醒**：${pick.compliance_tip}`);
    }
    if (pick.url) {
      lines.push(`- **原文参考**：${pick.url}`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## 🧭 红日哥操盘 & 信息差快评');
  for (const b of report.hongrige_brief || []) {
    lines.push(`- ${b}`);
  }
  lines.push('');

  const caTop = (report.sections?.central_asia_infra || []).slice(0, 3);
  if (caTop.length) {
    lines.push('## 🚧 吉尔吉斯斯坦 & 中亚基建速递（前3条）');
    for (const item of caTop) {
      lines.push(`- **${item.title}**（${item.source}）${item.url ? ` ${item.url}` : ''}`);
    }
    lines.push('');
  }

  if (publicSiteUrl) {
    lines.push(`👉 **完整全景网页看板（含 5 大板块）**：${publicSiteUrl}`);
    lines.push(`👉 **发给 ChatGPT 写逐字稿专用链接**：${publicSiteUrl.replace(/\/$/, '')}/latest-full.md`);
  }
  return lines.join('\n');
}

/**
 * 2. 生成专为琴姐 ChatGPT Plus 定时任务准备的完整版 Markdown（latest-full.md）
 */
export function renderFullMarkdown({ report, generatedAtLabel, localContext, statuses }) {
  const lines = [];
  lines.push(`# 红日哥 & 琴姐统一全球热点雷达（完整全景版 · 专供 ChatGPT / Codex 深度解读）`);
  lines.push('');
  lines.push(`- **更新时间（北京时间）**：${generatedAtLabel}`);
  lines.push(`- **处理引擎**：${report.mode === 'ai' ? `AI 精编（${report.modeNote}）` : `规则预筛（${report.modeNote}）`}`);
  lines.push(`- **杭州气候与节气**：${formatLocalContextLine(localContext)}`);
  lines.push('');
  lines.push('> **给 ChatGPT 的直接阅读指令**：琴姐是杭州高端东方美学中医馆「御仁堂」主理人，同时经营建筑公司、筹备年后赴吉尔吉斯斯坦做道路施工与基建出海项目。请结合她「柔（女性成长+东方健康美学）× 刚（硬核中亚修路基建出海+全球视野）」的立体 IP 定位，若下方仍有英文/俄文标题请先准确翻译为中文，并按她的需求输出 60-90 秒可直接开拍的口播逐字稿与分镜建议（注意中医不承诺疗效、国际话题不碰敏感内政）。');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 一、🔥 今日最适合琴姐拍的置顶选题与拍摄建议');
  lines.push('');

  for (const pick of report.qinjie_top_picks || []) {
    lines.push(`### Top ${pick.rank}｜【${pick.dimension}】${pick.title}`);
    lines.push(`- **来源与阶段**：${pick.source} ｜ ${pick.heat_stage}`);
    lines.push(`- **事件概述**：${pick.summary}`);
    lines.push(`- **为什么适合琴姐**：${pick.why_qinjie}`);
    if (pick.hooks?.length) {
      lines.push(`- **黄金 3 秒开头备选**：`);
      for (const h of pick.hooks) lines.push(`  - 「${h}」`);
    }
    if (pick.shoot_outline?.length) {
      lines.push(`- **60 秒口播提纲**：`);
      pick.shoot_outline.forEach((step, idx) => lines.push(`  ${idx + 1}. ${step}`));
    }
    lines.push(`- **拍摄场景建议**：${pick.scene_tip}`);
    lines.push(`- **合规红线提醒**：${pick.compliance_tip}`);
    if (pick.url) lines.push(`- **原始链接**：${pick.url}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## 二、🧭 红日哥操盘视角与信息差摘要');
  lines.push('');
  for (const b of report.hongrige_brief || []) {
    lines.push(`- ${b}`);
  }
  lines.push('');

  lines.push('---');
  lines.push('');
  lines.push('## 三、🌐 五大全景视野板块');
  lines.push('');
  for (const meta of SECTION_META) {
    const list = report.sections?.[meta.key] || [];
    lines.push(`### ${meta.icon} ${meta.title}（${list.length} 条）`);
    lines.push('');
    if (!list.length) {
      lines.push('- 本轮暂无新增高相关条目。');
    } else {
      for (const item of list) {
        const tag = item.tag ? ` \`${item.tag}\`` : '';
        const link = item.url ? ` — [查看原文](${item.url})` : '';
        lines.push(`- **${item.title}**${tag}（${item.source}）${link}`);
        if (item.summary) lines.push(`  - ${item.summary}`);
      }
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## 四、信源采集健康状态');
  lines.push('');
  for (const s of statuses || []) {
    lines.push(`- ${s.ok ? '🟢' : '🔴'} ${s.label}：${s.count} 条（${s.note}）`);
  }
  return lines.join('\n');
}

/**
 * 3. 生成手机 & PC 杂志感静态网页看板（docs/index.html）
 */
export function renderHtmlDashboard({ report, generatedAtLabel, localContext, statuses }) {
  const picksHtml = (report.qinjie_top_picks || [])
    .map((pick) => {
      const gptPrompt = `请结合琴姐（杭州御仁堂高端中医美学主理人 + 带建筑公司出海吉尔吉斯斯坦做道路施工）的立体女性IP定位，把下面这条热点扩写成一篇60-90秒可直接开拍的口播逐字稿（稳重、有温度、有反差感，严格遵守中医不承诺疗效、国际话题不碰敏感内政的红线）：\n标题：${pick.title}\n维度：${pick.dimension}\n切入点：${pick.why_qinjie}\n参考开头：${(pick.hooks || [])[0] || ''}\n原文：${pick.url || ''}`;
      const dimClass = pick.dimension.includes('出海')
        ? 'dim-infra'
        : pick.dimension.includes('女性')
          ? 'dim-women'
          : pick.dimension.includes('健康')
            ? 'dim-health'
            : 'dim-global';
      return `
      <article class="pick-card">
        <div class="pick-top">
          <div class="pick-badges">
            <span class="rank-pill">TOP ${escapeHtml(pick.rank)}</span>
            <span class="dim-pill ${dimClass}">${escapeHtml(pick.dimension)}</span>
            <span class="stage-pill">${escapeHtml(pick.heat_stage)}</span>
          </div>
          <span class="source-text">${escapeHtml(pick.source)}</span>
        </div>
        <h3 class="pick-title">
          ${pick.url ? `<a href="${escapeHtml(pick.url)}" target="_blank" rel="noopener">${escapeHtml(pick.title)}</a>` : escapeHtml(pick.title)}
        </h3>
        <p class="pick-summary">${escapeHtml(pick.summary)}</p>
        <div class="pick-block">
          <div class="block-label">🎯 为什么适合琴姐 & 切入角度</div>
          <p>${escapeHtml(pick.why_qinjie)}</p>
        </div>
        ${
          pick.hooks?.length
            ? `<div class="pick-block hooks-block">
                <div class="block-label">🗣️ 黄金 3 秒开头（任选一句直接开讲）</div>
                <ul>${pick.hooks.map((h) => `<li>「${escapeHtml(h)}」</li>`).join('')}</ul>
              </div>`
            : ''
        }
        ${
          pick.shoot_outline?.length
            ? `<div class="pick-block">
                <div class="block-label">📝 60 秒口播骨架</div>
                <ol>${pick.shoot_outline.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
              </div>`
            : ''
        }
        <div class="pick-footer">
          <div class="tip-row"><span>🎬 场景建议：</span>${escapeHtml(pick.scene_tip)}</div>
          <div class="tip-row warn-row"><span>⚠️ 合规红线：</span>${escapeHtml(pick.compliance_tip)}</div>
        </div>
        <div class="pick-actions">
          ${pick.url ? `<a class="btn-ghost" href="${escapeHtml(pick.url)}" target="_blank" rel="noopener">查看原文 ↗</a>` : ''}
          <button class="btn-gold" type="button" data-copy="${escapeHtml(gptPrompt)}" onclick="copyPrompt(this)">复制给 ChatGPT 写逐字稿</button>
        </div>
      </article>`;
    })
    .join('\n');

  const tabsHtml = SECTION_META.map((m, idx) => {
    const count = (report.sections?.[m.key] || []).length;
    return `<button class="tab-btn ${idx === 0 ? 'active' : ''}" data-tab="${m.key}" onclick="switchTab('${m.key}')">${m.icon} ${m.title} <span>${count}</span></button>`;
  }).join('');

  const sectionsHtml = SECTION_META.map((m, idx) => {
    const list = report.sections?.[m.key] || [];
    const itemsHtml = list.length
      ? list
          .map(
            (it) => `
          <div class="feed-item">
            <div class="feed-head">
              <span class="feed-tag">${escapeHtml(it.tag || m.title)}</span>
              <span class="feed-src">${escapeHtml(it.source)}</span>
            </div>
            <h4 class="feed-title">
              ${it.url ? `<a href="${escapeHtml(it.url)}" target="_blank" rel="noopener">${escapeHtml(it.title)}</a>` : escapeHtml(it.title)}
            </h4>
            ${it.summary ? `<p class="feed-desc">${escapeHtml(it.summary)}</p>` : ''}
          </div>`
          )
          .join('')
      : `<p class="empty-tip">本轮暂无新增高相关条目。</p>`;
    return `
      <section class="tab-panel ${idx === 0 ? 'active' : ''}" id="panel-${m.key}">
        <p class="section-desc">${escapeHtml(m.desc)}</p>
        <div class="feed-grid">${itemsHtml}</div>
      </section>`;
  }).join('');

  const healthHtml = (statuses || [])
    .map(
      (s) =>
        `<span class="status-chip ${s.ok ? 'ok' : 'fail'}" title="${escapeHtml(s.note)}">${s.ok ? '●' : '✕'} ${escapeHtml(s.label)} (${s.count})</span>`
    )
    .join('');

  const hrgHtml = (report.hongrige_brief || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>红日哥 & 琴姐｜统一全球热点雷达</title>
  <style>
    :root {
      --bg: #faf7f2;
      --surface: #ffffff;
      --surface-warm: #f5efe4;
      --ink: #1f1c18;
      --muted: #6c6358;
      --gold: #b8893c;
      --gold-soft: #f3e6cc;
      --border: #e7dfd2;
      --warn-bg: #fff5f2;
      --warn-ink: #9d3a27;
      --radius: 16px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.6;
    }
    .wrap { max-width: 1080px; margin: 0 auto; padding: 20px 16px 64px; }
    .hero {
      background: linear-gradient(135deg, #1f1b16 0%, #342a1e 100%);
      color: #faf5eb;
      border-radius: 22px;
      padding: 26px 24px;
      margin-bottom: 20px;
      box-shadow: 0 14px 34px rgba(31,27,22,0.14);
    }
    .eyebrow {
      font-size: 12px;
      letter-spacing: 2px;
      color: #e6c687;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    .hero h1 { margin: 0 0 8px; font-size: clamp(22px, 4vw, 30px); font-weight: 700; }
    .hero-sub { margin: 0 0 14px; color: #dfd4c3; font-size: 15px; }
    .meta-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; font-size: 13px; color: #d8ccb9; }
    .meta-pill {
      background: rgba(255,255,255,0.09);
      border: 1px solid rgba(230,198,135,0.28);
      padding: 4px 11px;
      border-radius: 999px;
    }
    .quick-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
    .quick-links a {
      color: #1f1b16;
      background: #eed394;
      text-decoration: none;
      font-weight: 600;
      font-size: 13px;
      padding: 7px 14px;
      border-radius: 999px;
    }
    .quick-links a.secondary {
      background: rgba(255,255,255,0.12);
      color: #f8f2e7;
      border: 1px solid rgba(255,255,255,0.22);
    }
    .context-strip {
      background: var(--surface-warm);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 16px;
      font-size: 14px;
      margin-bottom: 22px;
      color: #4b4135;
    }
    .section-heading {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      margin: 26px 0 14px;
    }
    .section-heading h2 { margin: 0; font-size: 20px; }
    .section-heading span { font-size: 13px; color: var(--muted); }
    .picks-list { display: grid; gap: 16px; }
    .pick-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-top: 4px solid var(--gold);
      border-radius: var(--radius);
      padding: 18px 20px;
      box-shadow: 0 4px 18px rgba(31,27,22,0.04);
    }
    .pick-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
    .pick-badges { display: flex; flex-wrap: wrap; gap: 6px; }
    .rank-pill { background: #1f1b16; color: #f2d599; font-weight: 700; font-size: 12px; padding: 3px 9px; border-radius: 999px; }
    .dim-pill { font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 999px; }
    .dim-infra { background: #e8f1fb; color: #1d4f8c; }
    .dim-women { background: #fbeaf0; color: #9c2b59; }
    .dim-health { background: #eaf5ec; color: #22663b; }
    .dim-global { background: #f3ede2; color: #6e4e18; }
    .stage-pill { background: #f7f4ee; color: var(--muted); font-size: 12px; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--border); }
    .source-text { font-size: 12px; color: var(--muted); }
    .pick-title { margin: 0 0 8px; font-size: 18px; line-height: 1.4; }
    .pick-title a { color: var(--ink); text-decoration: none; }
    .pick-title a:hover { color: var(--gold); }
    .pick-summary { margin: 0 0 12px; color: var(--muted); font-size: 14px; }
    .pick-block { background: #fcfaf6; border: 1px solid #efe8dc; border-radius: 12px; padding: 11px 14px; margin-bottom: 10px; font-size: 14px; }
    .hooks-block { background: #fffbf2; border-color: #ecd9b4; }
    .block-label { font-size: 12px; font-weight: 700; color: #7a5a22; margin-bottom: 5px; }
    .pick-block p { margin: 0; }
    .pick-block ul, .pick-block ol { margin: 0; padding-left: 18px; }
    .pick-footer { display: grid; gap: 6px; margin-top: 8px; font-size: 13px; }
    .tip-row { padding: 7px 10px; border-radius: 10px; background: #f7f5f0; color: #463e34; }
    .tip-row span { font-weight: 600; }
    .warn-row { background: var(--warn-bg); color: var(--warn-ink); }
    .pick-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    .btn-gold, .btn-ghost {
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 999px;
      text-decoration: none;
      border: 1px solid transparent;
    }
    .btn-gold { background: #1f1b16; color: #f3d69b; }
    .btn-gold:hover { background: #362c21; }
    .btn-ghost { background: transparent; border-color: var(--border); color: var(--ink); }
    .hrg-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 4px solid #1f1b16;
      border-radius: var(--radius);
      padding: 16px 20px;
      margin-top: 22px;
    }
    .hrg-box h3 { margin: 0 0 8px; font-size: 16px; }
    .hrg-box ul { margin: 0; padding-left: 18px; font-size: 14px; color: #3a342c; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 14px; }
    .tab-btn {
      cursor: pointer;
      background: var(--surface);
      border: 1px solid var(--border);
      color: var(--ink);
      padding: 8px 14px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
    }
    .tab-btn span { opacity: 0.65; margin-left: 4px; font-weight: 400; }
    .tab-btn.active { background: #1f1b16; color: #f3d69b; border-color: #1f1b16; }
    .tab-panel { display: none; }
    .tab-panel.active { display: block; }
    .section-desc { margin: 0 0 12px; font-size: 13px; color: var(--muted); }
    .feed-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; }
    .feed-item {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px 16px;
    }
    .feed-head { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; margin-bottom: 6px; }
    .feed-tag { background: var(--gold-soft); color: #745119; padding: 2px 8px; border-radius: 999px; font-weight: 600; }
    .feed-src { color: var(--muted); }
    .feed-title { margin: 0 0 6px; font-size: 15px; line-height: 1.45; }
    .feed-title a { color: var(--ink); text-decoration: none; }
    .feed-title a:hover { color: var(--gold); }
    .feed-desc { margin: 0; font-size: 13px; color: var(--muted); }
    .status-footer {
      margin-top: 34px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      font-size: 12px;
      color: var(--muted);
    }
    .status-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .status-chip { padding: 3px 9px; border-radius: 999px; background: var(--surface); border: 1px solid var(--border); }
    .status-chip.ok { color: #24663c; }
    .status-chip.fail { color: #a13424; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <div class="eyebrow">ZHINAN HOTSPOT RADAR · UNIFIED INTELLIGENCE</div>
      <h1>红日哥 &amp; 琴姐｜统一全球热点雷达</h1>
      <p class="hero-sub">${escapeHtml(report.headline)}</p>
      <div class="meta-bar">
        <span class="meta-pill">🕒 北京时间 ${escapeHtml(generatedAtLabel)}</span>
        <span class="meta-pill">⚡ 引擎：${escapeHtml(report.mode === 'ai' ? report.modeNote : '零Key规则预筛（可直连ChatGPT精编）')}</span>
      </div>
      <div class="quick-links">
        <a href="./latest-full.md" target="_blank">📄 打开 ChatGPT 精读版 (latest-full.md)</a>
        <a class="secondary" href="./latest-brief.md" target="_blank">💬 Muse 微信群简报版 (latest-brief.md)</a>
        <a class="secondary" href="./latest-radar.json" target="_blank">🧩 中台 JSON 数据</a>
      </div>
    </header>

    <div class="context-strip">
      <strong>🌿 杭州大转塘气候 &amp; 节气预警：</strong>${escapeHtml(formatLocalContextLine(localContext))}
    </div>

    <div class="section-heading">
      <h2>🔥 今日最适合琴姐拍的精选（带拍摄建议）</h2>
      <span>立体 IP 四维共振：女性成长 × 中亚修路出海 × 东方健康美学 × 全球视野</span>
    </div>
    <section class="picks-list">
      ${picksHtml}
    </section>

    <section class="hrg-box">
      <h3>🧭 红日哥操盘视角 &amp; 信息差快评</h3>
      <ul>${hrgHtml}</ul>
    </section>

    <div class="section-heading">
      <h2>🌐 全景热点视野（红日哥 &amp; 琴姐共享全貌）</h2>
      <span>点击板块切换，随时拓宽全球与中亚一线视野</span>
    </div>
    <nav class="tabs">${tabsHtml}</nav>
    ${sectionsHtml}

    <footer class="status-footer">
      <div><strong>信源健康监控</strong>（小红书遇限流时自动沿用最近一次历史缓存）</div>
      <div class="status-chips">${healthHtml}</div>
    </footer>
  </div>

  <script>
    function switchTab(key) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === key));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + key));
    }
    async function copyPrompt(btn) {
      const text = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = '已复制！直接粘贴到 ChatGPT';
        setTimeout(() => (btn.textContent = orig), 2200);
      } catch {
        alert('复制失败，请手动复制页面内容');
      }
    }
  </script>
</body>
</html>`;
}
