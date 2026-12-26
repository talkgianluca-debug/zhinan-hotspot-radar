# 📡 红日哥 & 琴姐｜统一全球热点雷达（零服务器 · GitHub Actions 全自动版）

一套专为 **红日哥（总操盘）× 琴姐（立体女性 IP：御仁堂东方健康美学 × 建筑公司出海吉尔吉斯斯坦道路施工）** 设计的统一全球热点雷达。

- **零服务器 · 0 元运维**：100% 跑在 GitHub Actions + GitHub Pages 上，每天北京时间 `08:00 / 12:30 / 21:30` 自动采集、去重、AI 翻译筛选并更新网页。
- **一套雷达不分家**：红日哥和琴姐看的是**同一套全景视野**，顶部高亮置顶 **「🔥 今日最适合琴姐拍的 3～5 条 + 3 秒开头 + 拍摄建议 + 合规提醒」**，下方展开 5 大全景板块。
- **三端无缝衔接**：
  1. **Muse 推微信群**：读取固定网址 `latest-brief.md` 定时发到你们的微信群。
  2. **琴姐 ChatGPT Plus 定时任务**：读取固定网址 `latest-full.md`，直接用 Plus 最强模型精评并扩写 90 秒逐字稿。
  3. **琴姐的 Codex 自行微调**：代码与配置彻底分离，改 `config/` 和 `prompts/` 即可，详见 [AGENTS.md](./AGENTS.md)。

---

## 一、5 分钟上线保姆级步骤

### 第 1 步：推送到你的 GitHub 公开仓库
本仓库完全独立，不包含任何本地自动剪辑代码或商业隐私文件。在 GitHub 新建一个公开仓库（例如 `zhinan-hotspot-radar`），将本项目推送上去。

### 第 2 步：开启 GitHub Pages（2 次点击，永久免费）
1. 打开你的 GitHub 仓库 → 点击顶部 **Settings（设置）** → 左侧点击 **Pages**。
2. 在 **Build and deployment → Source** 选 `Deploy from a branch`，Branch 选 `main`，文件夹选 `/docs`，点击 **Save**。
3. 等待 1 分钟，你的专属网址就生效了：
   - 手机/电脑看板：`https://<你的GitHub用户名>.github.io/zhinan-hotspot-radar/`
   - Muse 微信群简报源：`https://<你的GitHub用户名>.github.io/zhinan-hotspot-radar/latest-brief.md`
   - ChatGPT 精读完整源：`https://<你的GitHub用户名>.github.io/zhinan-hotspot-radar/latest-full.md`
   - 之楠中台结构化数据：`https://<你的GitHub用户名>.github.io/zhinan-hotspot-radar/latest-radar.json`

### 第 3 步：填入 1 个 AI API Key（支持免费 Gemini，也可以随时换 DeepSeek/OpenAI）
> 即使暂时不填 Key，系统也会自动用「零 Key 规则模式」照常抓取全网热榜与中亚新闻并更新网页，方便直接给 ChatGPT Plus 读取。填上免费 Key 后，网页和 Muse 简报会自动升级为**全中文翻译 + AI 定制拍摄脚本**。

1. 推荐免费白嫖方案：**Google Gemini 3.5 Flash Lite 免费 API**
   - 打开 [Google AI Studio](https://aistudio.google.com/apikey) 登录 Google 账号 → 点击 **Create API key** 复制 Key（免费额度对每天 3 次汇总调用绰绰有余）。
2. 回到 GitHub 仓库 → **Settings** → **Secrets and variables** → **Actions** → 点击 **New repository secret**：
   - Name 填：`AI_API_KEY`
   - Secret 粘贴刚才的 Key → 保存。
3. （可选）如果想换成 DeepSeek 或 OpenAI API，在同页面的 **Variables** 选项卡里新增变量 `AI_PROVIDER` 设为 `deepseek` 或 `openai`（或 `siliconflow`、`zhipu`、`openrouter`）即可，无需改一行代码。
4. 点击仓库顶部的 **Actions** → 选中 `Zhinan Hotspot Radar` → 点击 **Run workflow** 立刻测试跑一次！

---

## 二、Muse 发微信群 & 琴姐 ChatGPT Plus 定时任务配置话术

### 1. 给你的 Muse 设定时任务（推你们微信群）
在 Muse 里直接新建一条每天 3 次（例如 `08:25`、`12:55`、`21:55`）的定时任务，指令直接复制：

```text
请访问并读取 https://<你的GitHub用户名>.github.io/zhinan-hotspot-radar/latest-brief.md 的最新内容，保持清晰精简的微信阅读排版（保留顶部“今日最适合琴姐拍的精选”与拍摄建议、红日哥操盘快评、中亚基建速递以及底部网页看板链接），直接发送到【红日哥&琴姐选题群】。
```

### 2. 给琴姐的 ChatGPT Plus 设定时任务（Scheduled Tasks）
在 ChatGPT 网页/App 切换到支持定时任务的模式（Tasks），设定每天北京时间 `08:30` 运行，提示词直接复制：

```text
请联网读取我的专属热点雷达完整版：https://<你的GitHub用户名>.github.io/zhinan-hotspot-radar/latest-full.md
结合我（琴姐：杭州高端东方美学中医馆御仁堂主理人 + 带建筑公司出海吉尔吉斯斯坦做道路施工）的立体女性IP定位：
1. 如果有英文或俄文的吉尔吉斯斯坦/海外新闻，请先帮我精准翻译成中文；
2. 从中挑出今天最有反差感、最值得我开拍的 Top 3，告诉我为什么现在拍能出爆款；
3. 直接把第 1 条帮我写成一篇 75 秒可直接对着镜头念的口播逐字稿（稳重、优雅、有力量，中医不承诺疗效，国际话题不碰敏感政治）。
```

---

## 三、本地运行与 Codex 微调说明

```bash
# 安装依赖（仅 2 个轻量库）
npm install

# 零 Key 本地试跑（不消耗 API 额度）
npm run radar:dry

# 带 AI Key 本地完整运行（PowerShell 示例）
$env:AI_API_KEY="你的Key"; $env:AI_PROVIDER="gemini"; npm run radar
```

如果琴姐想用她的 **Codex** 微调关注方向、出海阶段或口播风格，只需要在仓库根目录打开 Codex 并说需求即可——Codex 会自动遵循 [AGENTS.md](./AGENTS.md) 只修改 `config/` 和 `prompts/` 里的配置文件。
