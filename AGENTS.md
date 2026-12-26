# AGENTS.md — 琴姐 / 红日哥专属 Codex 微调操作规范

本仓库是 **「红日哥 & 琴姐统一全球热点雷达」**（GitHub Actions 零服务器全自动版）。
系统采用 **「底座代码与人设配置完全分离」** 架构。任何 AI 助手（如琴姐的 Codex、ChatGPT、Antigravity）在对本系统进行日常微调时，请严格遵守以下边界。

## 一、安全微调区（允许并鼓励直接修改）

当琴姐或红日哥提出“调整关注方向、增加吉尔吉斯斯坦关键词、改变口播风格、屏蔽某类八卦、增加/删除信源”等需求时，**只需修改以下文件，不要改 `src/` 里的底层抓取代码**：

1. `config/persona-qinjie.yaml`
   - 琴姐立体 IP 的 4 大维度权重（`女性成长`、`硬核出海·基建`、`中医健康美学`、`全球商业视野`）
   - 出海阶段开关（`stage`: `pre_trip_research` 考察筹备期 / `on_site_kyrgyzstan` 实地考察期 / `project_running` 项目落地期）
   - 优先白名单关键词、一票否决黑名单关键词、合规红线
   - 每日置顶推荐条数（默认 `5` 条）
2. `config/persona-hongrige.yaml`
   - 红日哥操盘视角、国内外信息差关注词、商业/AI 重点主题
3. `config/sources.yaml`
   - 国内外热榜、小红书归档源、吉尔吉斯斯坦/中亚道路基建源、全球视野与健康 RSS 源
   - 每个信源都可以单独设 `enabled: true/false`
4. `prompts/radar-analysis.md`
   - AI 筛选打分标准、中文翻译要求、琴姐置顶 3～5 条的口播语气、黄金 3 秒开头风格和拍摄建议输出格式

## 二、底座代码区（非必要勿改）

- `src/run-radar.mjs`：主流程编排（采集 → 清洗去重 → 天气/节气预警 → AI 精编或规则降级 → 生成 4 份产物）
- `src/collectors.mjs`：多源抓取与历史缓存降级（含小红书限流自动沿用历史缓存）
- `src/ai-engine.mjs`：通用 OpenAI 兼容接口（原生支持 Gemini 免费 API / DeepSeek / OpenAI / 硅基流动 / 智谱）
- `src/renderers.mjs`：生成 `docs/index.html`、`docs/latest-brief.md`、`docs/latest-full.md`、`docs/latest-radar.json`
- `.github/workflows/radar.yml`：GitHub Actions 定时任务与自动提交发布

## 三、常见微调指令示例（琴姐可直接对 Codex 这样说）

- “我现在已经落地吉尔吉斯斯坦比什凯克了，帮我把 `persona-qinjie.yaml` 里的 `stage` 改成 `on_site_kyrgyzstan`，把中亚基建和跨文化见闻的权重拉到最高，并把 `prompts/radar-analysis.md` 里的拍摄建议改成适合工地/旅途随手拍的风格。”
- “最近不想看任何娱乐八卦，帮我在 `persona-qinjie.yaml` 黑名单里把明星绯闻、综艺彻底过滤掉。”
- “帮我在 `config/sources.yaml` 里新增一个我关注的海外女性商业媒体 RSS，并跑一遍 `npm run radar:dry` 确认能正常抓到数据。”

## 四、改完配置后的验证命令

在提交（`git push`）前，请运行：

```bash
npm run radar:dry
```

确认退出码为 `0` 且 `docs/index.html`、`docs/latest-brief.md`、`docs/latest-full.md`、`docs/latest-radar.json` 正常更新，即可推送。推送后 GitHub Actions 会在下一次定时自动按新配置运行（也可以在 GitHub 网页 Actions 页面点 `Run workflow` 立即触发）。
