import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATS_PATH = path.resolve(__dirname, '../public/clawd-stats.json');
const OUT_PDF = path.resolve(__dirname, '../public/resume.pdf');

function loadStats() {
  const fallback = {
    updatedAt: '2026-12-10',
    clawd: { stars: 6900, mergedPrs: 74, releases: 44, releaseDownloads: 259997 },
    xerj: { stars: 26739 }
  };
  try {
    return JSON.parse(fs.readFileSync(STATS_PATH, 'utf8'));
  } catch {
    return fallback;
  }
}

async function generateResume() {
  const stats = loadStats();
  const clawdStars = stats.clawd.stars.toLocaleString('en-US');
  const clawdPrs = stats.clawd.mergedPrs;
  const clawdReleases = stats.clawd.releases;
  const clawdDownloadsWan = (Math.floor(stats.clawd.releaseDownloads / 1000) / 10).toFixed(1);
  const xerjShort = (Math.floor(stats.xerj.stars / 100) / 10).toFixed(1);

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>吕炳荣 - 个人简历</title>
<style>
  @page {
    size: A4;
    margin: 11mm 13mm;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
    color: #1F1E1D;
    background: #FFFFFF;
    font-size: 9.4pt;
    line-height: 1.48;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding-bottom: 8px;
    border-bottom: 2px solid #1F1E1D;
    margin-bottom: 10px;
  }
  .name-row {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  h1 {
    font-size: 20pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #1F1E1D;
    line-height: 1.1;
  }
  .name-en {
    font-size: 10.5pt;
    font-weight: 600;
    color: #A8502F;
  }
  .target {
    margin-top: 4px;
    font-size: 9.4pt;
    color: #3F3C37;
    font-weight: 600;
  }
  .contact {
    text-align: right;
    font-size: 8.5pt;
    color: #4D4A44;
    line-height: 1.55;
    flex-shrink: 0;
    white-space: nowrap;
    font-family: ui-monospace, "Cascadia Mono", Consolas, "Microsoft YaHei", monospace;
  }
  .contact a {
    color: #1F1E1D;
    text-decoration: none;
  }
  .contact .accent {
    color: #A8502F;
    font-weight: 600;
  }
  section {
    margin-bottom: 9px;
  }
  h2 {
    font-size: 10.6pt;
    font-weight: 700;
    color: #A8502F;
    letter-spacing: 0.04em;
    border-bottom: 1px solid #D8D3C8;
    padding-bottom: 2px;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  h2::before {
    content: "";
    display: inline-block;
    width: 4px;
    height: 11px;
    background: #A8502F;
  }
  .item {
    margin-bottom: 6px;
  }
  .item:last-child {
    margin-bottom: 0;
  }
  .item-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 2px;
  }
  .item-title {
    font-weight: 700;
    font-size: 9.6pt;
    color: #1F1E1D;
  }
  .item-sub {
    font-weight: 600;
    color: #4D4A44;
    font-size: 9pt;
    margin-left: 6px;
  }
  .item-date {
    font-size: 8.6pt;
    color: #5C574E;
    white-space: nowrap;
    font-family: ui-monospace, Consolas, monospace;
  }
  .meta-line {
    font-size: 8.9pt;
    color: #3F3C37;
    margin-top: 1px;
  }
  ul {
    padding-left: 14px;
    margin-top: 2px;
  }
  li {
    margin-bottom: 2px;
    color: #2C2A27;
  }
  li:last-child {
    margin-bottom: 0;
  }
  .kw {
    font-weight: 700;
    color: #1F1E1D;
  }
  .skills-list {
    list-style: none;
    padding-left: 0;
  }
  .skills-list li {
    margin-bottom: 2.5px;
  }
  .honors-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.5px 16px;
    list-style: none;
    padding-left: 0;
    font-size: 8.9pt;
  }
  .honors-grid li {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 0;
  }
  .honor-yr {
    color: #5C574E;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 8.4pt;
    flex-shrink: 0;
  }
  .badge {
    display: inline-block;
    padding: 0 5px;
    font-size: 8pt;
    font-weight: 700;
    color: #A8502F;
    background: #FBF1EB;
    border: 1px solid #E5BFA9;
    margin-left: 4px;
    vertical-align: 0.5px;
  }
</style>
</head>
<body>
  <header class="header">
    <div>
      <div class="name-row">
        <h1>吕炳荣</h1>
        <span class="name-en">Lyu Bingrong · YOIMIYA66</span>
      </div>
      <div class="target">求职意向：大模型评测与安全 / AI Agent 系统 / 计算机视觉 · 全职随时到岗</div>
    </div>
    <div class="contact">
      <div>主邮箱：<span class="accent">lyubingrong@foxmail.com</span></div>
      <div>备用邮箱：lvbingrong0129@gmail.com</div>
      <div><a href="https://yoimiya66.github.io/">yoimiya66.github.io</a> · <a href="https://github.com/YOIMIYA66">github.com/YOIMIYA66</a></div>
    </div>
  </header>

  <section>
    <h2>教育背景</h2>
    <div class="item">
      <div class="item-head">
        <div><span class="item-title">中北大学</span><span class="item-sub">软件工程 · 全日制本科（工学学士）</span></div>
        <span class="item-date">2022.09 – 2026.06</span>
      </div>
      <div class="meta-line"><span class="kw">学业表现：</span>GPA 3.1/5.0（专业前 15%），获综合素质三等奖学金、勤工俭学优秀个人；主修人工智能基础(99)、机器学习(90)、深度学习与图像处理(80)、Python 编程与数据分析(80)、操作系统、数据结构与算法。</div>
    </div>
  </section>

  <section>
    <h2>实习经历</h2>
    <div class="item">
      <div class="item-head">
        <div><span class="item-title">北京智源人工智能研究院（BAAI）</span><span class="item-sub">智能评测组 · 实习生</span></div>
        <span class="item-date">2024.11 – 2025.03</span>
      </div>
      <ul>
        <li><span class="kw">大模型安全红队评测：</span>系统梳理主流模型内外审查机制与越狱攻击范式（JailbreakBench、SORRY-Bench），围绕指令注入（角色扮演、系统提示词提取、指令优先级）、混淆技术（Base64、Best-of-N）与链式提示（多轮审问、STCA、SATA、ActorAttack、过去时态改写）构建攻击模板，实测主流模型防御边界。</li>
        <li><span class="kw">Arena 语料场景画像：</span>面向 5.7 万条 LMSYS Chatbot Arena 公开对话池，设计 15 维细粒度场景分类体系并完成 2.8 万+ 代表性样本用户意图画像与长短文本（&gt;1万字符）分布分析，对照官方榜单维度沉淀数据清洗规则与评测集配比建议。</li>
        <li><span class="kw">双语评测集构建与多样性评估：</span>参与构建覆盖常识、检索、文案、数学、编程、逻辑、学科问答与数据整理等 8 大类的 900+ 条中英双语评测集，采用 Embedding 矩阵相似度量化评估指令多样性。</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>核心开源与项目经历</h2>
    <div class="item">
      <div class="item-head">
        <div><span class="item-title">Clawd on Desk</span><span class="badge">GitHub ${clawdStars}+ ★</span><span class="badge">XERJ ★${xerjShort}K 参考示例</span><span class="item-sub">核心维护者（Maintainer）</span></div>
        <span class="item-date">2025 – 2026</span>
      </div>
      <ul>
        <li><span class="kw">开源核心维护：</span>跨平台 AI 编程工具桌面伴侣（AGPL-3.0），累计合并 <span class="kw">${clawdPrs} 个 PR</span>，项目发布 ${clawdReleases} 个版本、GitHub Releases 累计下载 <span class="kw">${clawdDownloadsWan}万+</span>，支持 Claude Code、Codex、Cursor、Gemini 等 26 款工具并上架官方 winget。</li>
        <li><span class="kw">架构重构与系统工程：</span>独立主导设置系统与状态机重构，核心提交（<code>a86f96e</code>）被 XERJ（★${xerjShort}K）收录为官方参考示例（Worked-Example）；参与多 Agent 异步 Hook 体系、Windows 托盘/多屏 DPI 修复及自动化发版 CI。</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div><span class="item-title">“明眸八疾”双眼眼底多病种智能辅助诊断系统</span><span class="badge">“挑战杯”国赛一等奖</span><span class="item-sub">项目负责人</span></div>
        <span class="item-date">2024 – 2025</span>
      </div>
      <ul>
        <li>基于 ODIR-5K+ 眼底数据集设计双眼孪生权重共享卷积主干网络与跨眼特征交叉融合模块，解决传统单眼模型丢失双眼对称先验的问题，实现 8 类眼底病种端到端辅助筛查（综合多病种 AUC 98.4%），相关软件著作权已获批。</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div><span class="item-title">恶劣天气交通标识自适应增强识别系统</span><span class="badge">RAICOM 国家二等奖</span><span class="item-sub">项目负责人</span></div>
        <span class="item-date">2025 – 2026</span>
      </div>
      <ul>
        <li>面向雾霾、暴雨与夜间低照度路况，结合自适应去雨去雾图像增强与目标检测网络，针对复杂气象遮挡与退化图像做数据增强与推理优化，提升复杂路况下的交通标识识别稳定性。</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div><span class="item-title">Kaggle 国际算法竞赛与飞桨开源生态共建</span><span class="badge">2× Kaggle 铜牌</span><span class="item-sub">主力选手 / 飞桨领航团团长</span></div>
        <span class="item-date">2023 – 2026</span>
      </div>
      <ul>
        <li><span class="kw">Kaggle 国际铜牌 ×2：</span>NVIDIA Nemotron 推理赛铜牌（Rank 256 / 4,185，前 6.1%，测试时推理搜索与思维链剪枝）；Deep Past 阿卡德语英译铜牌（Rank 141 / 2,674，前 5.3%，低资源古语料 PEFT/LoRA 微调）；另获 TAAC × KDD Cup 2026 全球前 8.5%（160 / 1,873）。</li>
        <li><span class="kw">社区与工具贡献：</span>任中北大学百度飞桨领航团团长，组织校内视觉/大模型技术分享；参与飞桨 AI Studio 无代码微调 Skill <code>cli-trainer</code> 开发（13 次提交），完善任务调度规范、数据校验、日志流式导出与凭据脱敏。</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>专业技能</h2>
    <ul class="skills-list">
      <li><span class="kw">大模型安全与评测：</span>Red Teaming 越狱评测、Prompt 分类与清洗规则设计、双语评测集构建、Embedding 语义多样性量化评估。</li>
      <li><span class="kw">AI Agent 与桌面工程：</span>Electron / Node.js、JavaScript、多 Agent Hook、状态机解耦、GitHub Actions CI/CD、winget 发版。</li>
      <li><span class="kw">深度学习与计算机视觉：</span>Python、PyTorch、OpenCV、Hugging Face、PEFT / LoRA 微调、目标检测与图像增强、Docker、Git。</li>
    </ul>
  </section>

  <section>
    <h2>主要竞赛荣誉（8 项）</h2>
    <ul class="honors-grid">
      <li><span>第十九届“挑战杯”人工智能+专项赛 全国一等奖</span><span class="honor-yr">2025</span></li>
      <li><span>机器人开发者大赛（RAICOM）全国总决赛 国家二等奖</span><span class="honor-yr">2026</span></li>
      <li><span>Kaggle NVIDIA Nemotron 推理挑战赛 国际铜牌</span><span class="honor-yr">2026</span></li>
      <li><span>Kaggle Deep Past 阿卡德语翻译赛 国际铜牌</span><span class="honor-yr">2026</span></li>
      <li><span>第十六届中国大学生服务外包大赛 国家级三等奖</span><span class="honor-yr">2025</span></li>
      <li><span>中国国际大学生创新大赛全国总决赛 国家级铜奖</span><span class="honor-yr">2024</span></li>
      <li><span>第六届中关村人才创客大赛全球总决赛 季军</span><span class="honor-yr">2024</span></li>
      <li><span>中国高校计算机大赛（C4）天梯赛 省级二等奖</span><span class="honor-yr">2024</span></li>
    </ul>
  </section>
</body>
</html>`;

  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.pdf({
      path: OUT_PDF,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true
    });
    const previewPath = process.env.RESUME_PREVIEW_PNG;
    if (previewPath) {
      await page.screenshot({ path: previewPath, fullPage: true });
    }
    console.log('Generated resume PDF ->', OUT_PDF);
  } finally {
    await browser.close();
  }
}

generateResume().catch((err) => {
  console.error(err);
  process.exit(1);
});
