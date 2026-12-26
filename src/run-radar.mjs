import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { collectAll } from './collectors.mjs';
import { analyzeWithAi } from './ai-engine.mjs';
import { renderBriefMarkdown, renderFullMarkdown, renderHtmlDashboard } from './renderers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function getShanghaiNow() {
  const now = new Date();
  const str = now.toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai', hour12: false });
  // str like "2026-12-26 16:20:00"
  const [datePart, timePart] = str.split(' ');
  const [y, m, d] = datePart.split('-').map(Number);
  return {
    dateObj: new Date(y, m - 1, d),
    dateStr: datePart,
    label: `${datePart} ${timePart.slice(0, 5)}`,
    iso: now.toISOString(),
  };
}

function loadYaml(relPath) {
  return yaml.load(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

async function main() {
  const shanghai = getShanghaiNow();
  console.log(`[Radar] 开始执行采集与筛选 | 北京时间 ${shanghai.label}`);

  const sourcesConfig = loadYaml('config/sources.yaml');
  const qinjiePersona = loadYaml('config/persona-qinjie.yaml');
  const hongrigePersona = loadYaml('config/persona-hongrige.yaml');
  const promptTemplate = fs.readFileSync(path.join(ROOT, 'prompts/radar-analysis.md'), 'utf8');

  const cachePath = path.join(ROOT, 'data/cache.json');
  const collected = await collectAll({
    sourcesConfig,
    qinjiePersona,
    hongrigePersona,
    cachePath,
    nowShanghai: shanghai.dateObj,
  });

  const okCount = collected.statuses.filter((s) => s.ok).length;
  console.log(
    `[Radar] 采集完成：${okCount}/${collected.statuses.length} 个信源成功，原始 ${collected.rawCount} 条 → 去重后 ${collected.items.length} 条`
  );

  const report = await analyzeWithAi({
    items: collected.items,
    promptTemplate,
    qinjiePersona,
    hongrigePersona,
    localContext: collected.localContext,
    generatedAtLabel: shanghai.label,
  });

  const publicSiteUrl = process.env.PUBLIC_SITE_URL || '';
  const docsDir = path.join(ROOT, 'docs');
  const archiveDir = path.join(docsDir, 'archive');
  fs.mkdirSync(archiveDir, { recursive: true });

  const briefMd = renderBriefMarkdown({
    report,
    generatedAtLabel: shanghai.label,
    localContext: collected.localContext,
    publicSiteUrl,
  });
  const fullMd = renderFullMarkdown({
    report,
    generatedAtLabel: shanghai.label,
    localContext: collected.localContext,
    statuses: collected.statuses,
  });
  const html = renderHtmlDashboard({
    report,
    generatedAtLabel: shanghai.label,
    localContext: collected.localContext,
    statuses: collected.statuses,
  });

  const radarJson = {
    schema_version: '1.0.0',
    generated_at_beijing: shanghai.label,
    generated_at_iso: shanghai.iso,
    mode: report.mode,
    mode_note: report.modeNote,
    local_context: collected.localContext,
    headline: report.headline,
    hongrige_brief: report.hongrige_brief,
    qinjie_top_picks: report.qinjie_top_picks,
    sections: report.sections,
    source_statuses: collected.statuses,
  };

  fs.writeFileSync(path.join(docsDir, 'latest-brief.md'), briefMd, 'utf8');
  fs.writeFileSync(path.join(docsDir, 'latest-full.md'), fullMd, 'utf8');
  fs.writeFileSync(path.join(docsDir, 'latest-radar.json'), JSON.stringify(radarJson, null, 2), 'utf8');
  fs.writeFileSync(path.join(docsDir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(archiveDir, `${shanghai.dateStr}.json`), JSON.stringify(radarJson, null, 2), 'utf8');
  // 防止 GitHub Pages 启用 Jekyll 忽略文件
  fs.writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

  console.log(`[Radar] 生成完毕！模式=${report.mode} (${report.modeNote})`);
  console.log(`[Radar] 琴姐置顶推荐 ${report.qinjie_top_picks.length} 条`);
  console.log(`[Radar] 产出目录：${docsDir}`);
}

main().catch((err) => {
  console.error('[Radar] 运行异常:', err);
  process.exit(1);
});
