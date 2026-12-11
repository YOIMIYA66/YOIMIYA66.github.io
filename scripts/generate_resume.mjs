import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATS_PATH = path.resolve(__dirname, '../public/clawd-stats.json');
const OUT_PDF_ZH = path.resolve(__dirname, '../public/resume.pdf');
const OUT_PDF_EN = path.resolve(__dirname, '../public/resume-en.pdf');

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

function buildBaseCss() {
  return `  @page {
    size: A4;
    margin: 11mm 12.5mm;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --navy: #1B365D;
    --navy-soft: #2B4C7E;
    --accent-bg: #EFF6FF;
    --accent-border: #BFDBFE;
    --accent-text: #1E40AF;
    --ink: #0F172A;
    --body: #1E293B;
    --muted: #475569;
    --subtle: #64748B;
    --rule: #CBD5E1;
    --panel: #F8FAFC;
  }
  body {
    font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
    color: var(--body);
    background: #FFFFFF;
    font-size: 9.15pt;
    line-height: 1.46;
    line-break: strict;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* ===== Header ===== */
  .header {
    padding-bottom: 8px;
    margin-bottom: 9px;
    border-top: 3px solid var(--navy);
    padding-top: 8px;
  }
  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .identity {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  h1 {
    font-size: 20pt;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--ink);
    line-height: 1.1;
  }
  .name-en {
    font-size: 10pt;
    font-weight: 600;
    color: var(--navy-soft);
    letter-spacing: 0.02em;
  }
  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2.5px 9px;
    font-size: 8.3pt;
    font-weight: 600;
    color: var(--navy);
    background: var(--accent-bg);
    border: 1px solid var(--accent-border);
    border-radius: 3px;
    white-space: nowrap;
  }
  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #16A34A;
    display: inline-block;
  }
  .target-row {
    margin-top: 5px;
    font-size: 9.3pt;
    color: var(--ink);
    font-weight: 600;
    white-space: nowrap;
  }
  .target-label {
    color: var(--navy);
    font-weight: 700;
  }
  .summary-line {
    margin-top: 3px;
    font-size: 8.9pt;
    color: var(--body);
  }
  .contact-bar {
    margin-top: 6px;
    padding: 5px 12px;
    background: var(--panel);
    border: 1px solid #E2E8F0;
    border-radius: 3px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    font-size: 7.2pt;
    color: var(--muted);
    font-family: ui-monospace, "Cascadia Mono", Consolas, "Microsoft YaHei", monospace;
    white-space: nowrap;
  }
  .contact-bar a,
  .contact-bar .contact-val {
    color: var(--ink);
    text-decoration: none;
    font-weight: 600;
  }
  .contact-bar .primary-link {
    color: var(--navy);
    font-weight: 700;
  }
  .sep {
    color: #CBD5E1;
    user-select: none;
  }

  /* ===== Sections ===== */
  section {
    margin-bottom: 11.5px;
  }
  section:last-child {
    margin-bottom: 0;
  }
  h2 {
    font-size: 10.4pt;
    font-weight: 700;
    color: var(--navy);
    letter-spacing: 0.05em;
    border-bottom: 1.2px solid var(--navy);
    padding-bottom: 2.5px;
    margin-bottom: 5.5px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }
  .sec-en {
    font-size: 7.8pt;
    font-weight: 600;
    color: var(--subtle);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-family: ui-monospace, Consolas, monospace;
  }

  /* ===== Entries ===== */
  .item {
    margin-bottom: 7.5px;
  }
  .item:last-child {
    margin-bottom: 0;
  }
  .item-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
    margin-bottom: 2px;
  }
  .item-left {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 5px;
  }
  .item-title {
    font-weight: 700;
    font-size: 9.55pt;
    color: var(--ink);
  }
  .item-role {
    font-weight: 600;
    color: var(--muted);
    font-size: 8.85pt;
  }
  .item-date {
    font-size: 8.3pt;
    color: var(--subtle);
    white-space: nowrap;
    font-family: ui-monospace, Consolas, monospace;
    font-variant-numeric: tabular-nums;
    flex-shrink: 0;
  }
  .badge {
    display: inline-block;
    padding: 0.5px 5.5px;
    font-size: 7.7pt;
    font-weight: 700;
    color: var(--accent-text);
    background: var(--accent-bg);
    border: 1px solid var(--accent-border);
    border-radius: 2px;
    line-height: 1.35;
    white-space: nowrap;
  }
  .badge--slate {
    color: var(--navy);
    background: #F1F5F9;
    border-color: #CBD5E1;
  }

  .meta-line {
    font-size: 8.85pt;
    color: var(--body);
    margin-top: 1.5px;
  }

  /* ===== Bullet Lists ===== */
  ul.bullets {
    margin-top: 2.5px;
  }
  ul.bullets li {
    list-style: none;
    padding-left: 12px;
    text-indent: -12px;
    margin-bottom: 2.5px;
    color: var(--body);
  }
  ul.bullets li::before {
    content: "";
    display: inline-block;
    width: 4.5px;
    height: 4.5px;
    margin-right: 7.5px;
    border-radius: 50%;
    background: var(--navy);
    vertical-align: 0.18em;
  }
  ul.bullets li:last-child {
    margin-bottom: 0;
  }
  a.ref {
    color: inherit;
    text-decoration: none;
    border-bottom: 0.5px solid var(--rule);
  }
  .kw {
    font-weight: 700;
    color: var(--ink);
  }
  .metric {
    font-weight: 700;
    color: var(--navy);
  }
  code {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 8.4pt;
    background: #F1F5F9;
    color: var(--navy);
    padding: 0 3px;
    border-radius: 2px;
  }

  /* ===== Skills ===== */
  .skills-table {
    display: grid;
    gap: 3px;
  }
  .skill-row {
    display: grid;
    grid-template-columns: 102px 1fr;
    gap: 8px;
    align-items: baseline;
    font-size: 8.95pt;
  }
  .skill-cat {
    font-weight: 700;
    color: var(--navy);
    white-space: nowrap;
  }

  /* ===== Honors Grid ===== */
  .honors-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3px 18px;
    list-style: none;
    padding-left: 0;
    font-size: 8.75pt;
  }
  .honors-grid li {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    padding-bottom: 1.5px;
    border-bottom: 1px dotted #E2E8F0;
  }
  .honors-grid li:nth-last-child(-n+2) {
    border-bottom: 0;
  }
  .honor-award {
    color: var(--body);
  }
  .honor-award b {
    color: var(--navy);
    font-weight: 700;
  }
  .honor-yr {
    color: var(--subtle);
    font-family: ui-monospace, Consolas, monospace;
    font-variant-numeric: tabular-nums;
    font-size: 8.2pt;
    flex-shrink: 0;
  }`;
}

function buildZhHtml(view) {
  const { clawdStars, clawdPrs, clawdReleases, clawdDownloadsWan, xerjStarsShort } = view;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>吕炳荣 - 个人简历</title>
<style>
${buildBaseCss()}
</style>
</head>
<body>
  <header class="header">
    <div class="header-top">
      <div class="identity">
        <h1>吕炳荣</h1>
        <span class="name-en">Lyu Bingrong · YOIMIYA66</span>
      </div>
      <span class="status-pill"><span class="status-dot"></span>2026 届本科毕业 · 全职随时到岗</span>
    </div>
    <div class="target-row">
      <span class="target-label">求职意向：</span>大模型评测与安全 / AI Agent 系统研发 / 计算机视觉
    </div>
    <div class="summary-line">${clawdStars}+★ 开源维护者（${clawdPrs} 个已合并 PR）· “挑战杯”全国一等奖 · 2× Kaggle 铜牌 · 智源 BAAI 大模型评测实习</div>
    <div class="contact-bar">
      <span>邮箱：<span class="primary-link">lyubingrong@foxmail.com</span></span>
      <span class="sep">|</span>
      <span>备用：<span class="contact-val">lvbingrong0129@gmail.com</span></span>
      <span class="sep">|</span>
      <span>主页：<a href="https://yoimiya66.github.io/">yoimiya66.github.io</a></span>
      <span class="sep">|</span>
      <span>GitHub：<a href="https://github.com/YOIMIYA66">github.com/YOIMIYA66</a></span>
    </div>
  </header>

  <section>
    <h2><span>教育背景</span><span class="sec-en">Education</span></h2>
    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">中北大学</span>
          <span class="item-role">软件工程 · 全日制工学学士</span>
          <span class="badge badge--slate">GPA 3.3/5.0（专业前 10%）</span>
          <span class="badge badge--slate">二等奖学金×2 · 三等奖学金×2</span>
        </div>
        <span class="item-date">2022.09 – 2026.06</span>
      </div>
      <div class="meta-line"><span class="kw">核心课程：</span>人工智能基础(99)、机器学习(90)、深度学习与图像处理(80)、Python 编程与数据分析(80)、操作系统、数据结构与算法。</div>
    </div>
  </section>

  <section>
    <h2><span>实习经历</span><span class="sec-en">Internship</span></h2>
    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">北京智源人工智能研究院（BAAI）</span>
          <span class="item-role">智能评测组 · 实习生</span>
          <span class="badge">大模型安全与评测</span>
        </div>
        <span class="item-date">2024.11 – 2025.03</span>
      </div>
      <ul class="bullets">
        <li><span class="kw">大模型安全红队评测：</span>梳理主流模型内外审查机制与越狱范式（JailbreakBench、SORRY-Bench），围绕指令注入（角色扮演、提示词提取、指令优先级）、混淆技术（Base64、Best-of-N）与链式提示（多轮审问、STCA、SATA、ActorAttack、过去时态改写）构建攻击模板，实测定位主流大模型防御边界。</li>
        <li><span class="kw">Arena 语料画像与清洗：</span>面向 5.7 万条 LMSYS Chatbot Arena 公开对话池，设计 15 维场景分类体系并完成 <span class="metric">2.8 万+</span> 样本用户意图画像；揭示长文本（&gt;1万字符）与常规请求的结构性分化，对照榜单维度沉淀清洗规则与评测集配比建议。</li>
        <li><span class="kw">双语评测集构建与多样性评估：</span>参与构建覆盖常识、检索、文案、数学、编程、逻辑、学科问答与数据整理 8 大维度的 <span class="metric">900+</span> 条中英双语评测集，采用 Embedding 矩阵相似度算法量化评估指令语义多样性。</li>
      </ul>
    </div>
  </section>

  <section>
    <h2><span>核心开源与项目经历</span><span class="sec-en">Open Source &amp; Projects</span></h2>
    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title"><a class="ref" href="https://github.com/rullerzhou-afk/clawd-on-desk">Clawd on Desk</a></span>
          <span class="badge">GitHub ${clawdStars}+ ★</span>
          <span class="item-role">核心维护者（Maintainer）</span>
        </div>
        <span class="item-date">2025 – 2026</span>
      </div>
      <ul class="bullets">
        <li><span class="kw">开源核心维护与分发：</span>跨平台 AI 编程工具桌面伴侣（AGPL-3.0），接入 Claude Code、Codex、Cursor、Gemini 等 26 款主流工具并上架官方 winget；个人累计合并 <span class="metric">${clawdPrs} 个 PR</span>，项目发布 ${clawdReleases} 个版本，项目 GitHub Releases 累计下载 <span class="metric">${clawdDownloadsWan} 万+</span>。</li>
        <li><span class="kw">设置系统重构与稳定性：</span>推进多轮设置控件与交互重构（#964、#968、#1036 等），提交 <a class="ref" href="https://github.com/rullerzhou-afk/clawd-on-desk/commit/a86f96e6f4c44beb3c47b219aaee1c1b2ac6cd0c"><code>a86f96e</code></a>（8 文件，+535/−56，抽出 <code>createSubpageHost</code> 并补全测试）入选 <a class="ref" href="https://hub.xerj.org/contributors/YOIMIYA66">XERJ Corpus Hub</a>（<a class="ref" href="https://github.com/xerj-org/xerj">主项目 ${xerjStarsShort}★</a>）参考实现；扩展多 Agent 异步 Hook 接入；修复 Windows 托盘与多屏 DPI 漂移并维护自动化发版 CI。</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">明眸八疾 · 双眼眼底多病种智能辅助诊断系统</span>
          <span class="badge">“挑战杯”全国一等奖</span>
          <span class="item-role">技术负责人</span>
        </div>
        <span class="item-date">2024 – 2025</span>
      </div>
      <ul class="bullets">
        <li>基于 <span class="metric">ODIR-5K+</span>（按患者划分防泄露 + 中心裁剪去水印与局部对比度增强），以 ResNeXt 双眼孪生网络、跨眼融合与 <span class="kw">SE 通道注意力</span>，配合精选外部样本与 8 类非均匀加权 Loss，达 <span class="metric">Macro-AUC 0.9183</span>（加权 0.8822）并获批软著。</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">极端天气分类与恶劣天气交通标识识别</span>
          <span class="badge">RAICOM 国家二等奖</span>
          <span class="item-role">项目负责人</span>
        </div>
        <span class="item-date">2026</span>
      </div>
      <ul class="bullets">
        <li>初赛自建外源天气数据清洗管线，「外源预训练→官方 + sqrt 权重收尾」两阶段单模 <code>ConvNeXt-Tiny-ECA</code> 达 <span class="metric">0.9425</span>（推理 82s）；决赛 5 折 ConvNeXt-Small + 单折 DINOv3（0.45:0.55）达 <span class="metric">0.969</span>，修复 778 组 aHash 泄露与 BGR/RGB 偏移。</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">算法竞赛与百度飞桨开源生态共建</span>
          <span class="badge">2× Kaggle 铜牌</span>
          <span class="badge badge--slate">飞桨领航团团长</span>
        </div>
        <span class="item-date">2023 – 2026</span>
      </div>
      <ul class="bullets">
        <li><span class="kw">Kaggle 铜牌 ×2：</span><a class="ref" href="https://github.com/YOIMIYA66/kaggle-solutions/tree/main/deep-past-akkadian">Deep Past 阿卡德语</a>（<span class="metric">141/2,674，前 5.3%</span>；双 ByT5 几何 MBR、7 项后处理与数据瓶颈复盘）；<a class="ref" href="https://github.com/YOIMIYA66/kaggle-solutions/tree/main/nvidia-nemotron-reasoning">Nemotron 推理</a>（<span class="metric">256/4,185，前 6.1%</span>；30B MoE r≤32 LoRA/CoT 评测）。</li>
        <li><span class="kw">推荐算法竞赛：</span>TAAC × KDD Cup 2026 推荐赛道排名 160 / 1,873（前 8.5%）。</li>
        <li><span class="kw">飞桨工具链共建与社区：</span>担任中北大学百度飞桨领航团团长，组织校内视觉与大模型实战分享；核心参与百度 AI Studio 无代码微调 Skill <a class="ref" href="https://github.com/liuyunlin/cli-trainer"><code>cli-trainer</code></a> 开发（<span class="metric">13 次提交</span>），完善任务调度规范、数据校验、日志流式导出与凭据脱敏。</li>
      </ul>
    </div>
  </section>

  <section>
    <h2><span>专业技能</span><span class="sec-en">Technical Skills</span></h2>
    <div class="skills-table">
      <div class="skill-row"><span class="skill-cat">大模型评测安全</span><span>Red Teaming 越狱红队、攻防模板构建、Prompt 分类与清洗、双语评测集设计、Embedding 多样性评估。</span></div>
      <div class="skill-row"><span class="skill-cat">AI Agent 与系统</span><span>Electron / Node.js、JavaScript、多 Agent Hook、状态机解耦、GitHub Actions CI/CD、winget 发版。</span></div>
      <div class="skill-row"><span class="skill-cat">深度学习与工具</span><span>Python、PyTorch、OpenCV、Hugging Face、LoRA/MBR、ConvNeXt/MaxVit/DINOv3、Docker、Git。</span></div>
    </div>
  </section>

  <section>
    <h2><span>竞赛荣誉（8 项）</span><span class="sec-en">Honors &amp; Awards</span></h2>
    <ul class="honors-grid">
      <li><span class="honor-award">第十九届“挑战杯”人工智能+专项赛 <b>全国一等奖</b></span><span class="honor-yr">2025</span></li>
      <li><span class="honor-award">机器人开发者大赛（RAICOM）全国决赛 <b>国家二等奖</b></span><span class="honor-yr">2026</span></li>
      <li><span class="honor-award">Kaggle NVIDIA Nemotron 推理挑战赛 <b>Kaggle 铜牌</b></span><span class="honor-yr">2026</span></li>
      <li><span class="honor-award">Kaggle Deep Past 阿卡德语翻译赛 <b>Kaggle 铜牌</b></span><span class="honor-yr">2026</span></li>
      <li><span class="honor-award">第十六届中国大学生服务外包大赛 <b>国家三等奖</b></span><span class="honor-yr">2025</span></li>
      <li><span class="honor-award">中国国际大学生创新大赛全国总决赛 <b>国家级铜奖</b></span><span class="honor-yr">2024</span></li>
      <li><span class="honor-award">第六届中关村人才创客大赛全球总决赛 <b>季军</b></span><span class="honor-yr">2024</span></li>
      <li><span class="honor-award">中国高校计算机大赛（C4）天梯赛 <b>省级二等奖</b></span><span class="honor-yr">2024</span></li>
    </ul>
  </section>
</body>
</html>`;
}

function buildEnHtml(view) {
  const { clawdStars, clawdPrs, clawdReleases, clawdDownloadsK, xerjStarsShort } = view;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Lyu Bingrong (YOIMIYA66) - Resume</title>
<style>
${buildBaseCss()}

  /* ===== English Typography & Layout Calibration ===== */
  @page {
    size: A4;
    margin: 10.5mm 12mm;
  }
  body {
    font-family: "Segoe UI", "Segoe UI Symbol", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
    font-size: 8.6pt;
    line-height: 1.42;
  }
  .header {
    padding-top: 8px;
    padding-bottom: 8px;
    margin-bottom: 9px;
  }
  .identity {
    gap: 8px;
  }
  h1 {
    font-size: 19pt;
    letter-spacing: -0.01em;
  }
  .name-en {
    font-size: 10pt;
    letter-spacing: 0.01em;
  }
  .status-pill {
    font-size: 8pt;
    padding: 2.5px 9px;
  }
  .target-row {
    margin-top: 4.5px;
    font-size: 9pt;
  }
  .summary-line {
    margin-top: 3px;
    font-size: 8.45pt;
  }
  .contact-bar {
    margin-top: 6px;
    padding: 5px 11px;
    font-size: 7.05pt;
    font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
  }
  section {
    margin-bottom: 11px;
  }
  h2 {
    font-size: 9.7pt;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    padding-bottom: 2.5px;
    margin-bottom: 5.5px;
  }
  .item {
    margin-bottom: 7.5px;
  }
  .item-left {
    gap: 6px;
  }
  .item-title {
    font-size: 9.25pt;
  }
  .item-role {
    font-size: 8.5pt;
  }
  .item-date {
    font-size: 8.05pt;
  }
  .badge {
    font-size: 7.35pt;
    padding: 0.5px 5.5px;
  }
  .meta-line {
    font-size: 8.5pt;
  }
  ul.bullets {
    margin-top: 2.5px;
  }
  ul.bullets li {
    margin-bottom: 2.5px;
  }
  code {
    font-size: 8pt;
  }
  .skills-table {
    gap: 3.5px;
  }
  .skill-row {
    grid-template-columns: 122px 1fr;
    gap: 8px;
    font-size: 8.35pt;
  }
  .honors-grid {
    gap: 3px 16px;
    font-size: 8.25pt;
  }
  .honor-yr {
    font-size: 7.85pt;
  }
</style>
</head>
<body>
  <header class="header">
    <div class="header-top">
      <div class="identity">
        <h1>Lyu Bingrong</h1>
        <span class="name-en">(YOIMIYA66)</span>
      </div>
      <span class="status-pill"><span class="status-dot"></span>2026 B.S. Graduate · Available Immediately</span>
    </div>
    <div class="target-row">
      <span class="target-label">Target Roles: </span>LLM Evaluation &amp; Safety / AI Agent Systems / Computer Vision
    </div>
    <div class="summary-line">${clawdStars}+★ OSS Core Maintainer (${clawdPrs} Merged PRs) · Challenge Cup Nat'l 1st · 2× Kaggle Bronze · BAAI LLM Eval Intern</div>
    <div class="contact-bar">
      <span>Email: <span class="primary-link">lyubingrong@foxmail.com</span></span>
      <span class="sep">|</span>
      <span>Alt: <span class="contact-val">lvbingrong0129@gmail.com</span></span>
      <span class="sep">|</span>
      <span>Web: <a href="https://yoimiya66.github.io/">yoimiya66.github.io</a></span>
      <span class="sep">|</span>
      <span>GitHub: <a href="https://github.com/YOIMIYA66">github.com/YOIMIYA66</a></span>
    </div>
  </header>

  <section>
    <h2>Education</h2>
    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">North University of China</span>
          <span class="item-role">B.S. in Software Engineering</span>
          <span class="badge badge--slate">GPA 3.3/5.0 (Top 10%)</span>
          <span class="badge badge--slate">2× 2nd &amp; 2× 3rd Scholarships</span>
        </div>
        <span class="item-date">2022.09 – 2026.06</span>
      </div>
      <div class="meta-line"><span class="kw">Core Courses: </span>Foundations of AI (99), Machine Learning (90), Deep Learning &amp; Image Processing (80), Python &amp; Data Analysis (80), Operating&nbsp;Systems, Data Structures &amp; Algorithms.</div>
    </div>
  </section>

  <section>
    <h2>Internship</h2>
    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">Beijing Academy of Artificial Intelligence (BAAI)</span>
          <span class="item-role">Intelligent Evaluation Intern</span>
          <span class="badge">LLM Safety &amp; Eval</span>
        </div>
        <span class="item-date">2024.11 – 2025.03</span>
      </div>
      <ul class="bullets">
        <li><span class="kw">LLM Safety Red-Teaming: </span>Surveyed guardrails and jailbreak taxonomies (JailbreakBench, SORRY-Bench); built attack templates across instruction injection (roleplay, prompt extraction, priority override), obfuscation (Base64, Best-of-N), and chained prompts (multi-turn, STCA, SATA, ActorAttack, past-tense) to probe LLM defense boundaries.</li>
        <li><span class="kw">Arena Corpus Profiling &amp; Filtering: </span>Designed a 15-dimension intent taxonomy over the 57k-entry LMSYS Chatbot Arena pool and profiled <span class="metric">28k+</span> representative prompts; revealed structural shifts between long-context (&gt;10k chars) and standard queries, translating findings into cleaning rules and eval weighting aligned with leaderboard dimensions.</li>
        <li><span class="kw">Bilingual Eval Suite &amp; Diversity Scoring: </span>Co-built a <span class="metric">900+</span> bilingual eval suite across 8 domains (QA, retrieval, writing, math, coding, logic, subject knowledge, data formatting), applying embedding-matrix similarity scoring to quantify prompt semantic diversity.</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>Open Source &amp; Projects</h2>
    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title"><a class="ref" href="https://github.com/rullerzhou-afk/clawd-on-desk">Clawd on Desk</a></span>
          <span class="badge">GitHub ${clawdStars}+ ★</span>
          <span class="item-role">Core Maintainer</span>
        </div>
        <span class="item-date">2025 – 2026</span>
      </div>
      <ul class="bullets">
        <li><span class="kw">Open-Source Maintenance &amp; Distribution: </span>Cross-platform AI coding companion (AGPL-3.0) supporting 26 tools (Claude Code, Codex, Cursor, Gemini, etc.) on official winget; authored <span class="metric">${clawdPrs} merged PRs</span> across ${clawdReleases} releases with <span class="metric">${clawdDownloadsK}k+</span> project GitHub Releases downloads.</li>
        <li><span class="kw">Settings Refactors &amp; Reliability: </span>Led settings UI refactors (#964, #968, #1036); commit <a class="ref" href="https://github.com/rullerzhou-afk/clawd-on-desk/commit/a86f96e6f4c44beb3c47b219aaee1c1b2ac6cd0c"><code>a86f96e</code></a> (8 files, +535/−56; extracted <code>createSubpageHost</code> with tests) included in <a class="ref" href="https://hub.xerj.org/contributors/YOIMIYA66">XERJ Corpus Hub</a> (<a class="ref" href="https://github.com/xerj-org/xerj">${xerjStarsShort}★ parent repo</a>); extended async multi-agent hooks with polling &amp; throttling; fixed Windows tray/multi-DPI issues and maintained winget release CI.</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">Mingmou Baji: Bilateral Retinal 8-Disease Screening</span>
          <span class="badge">Challenge Cup Nat'l 1st</span>
          <span class="item-role">Technical Lead</span>
        </div>
        <span class="item-date">2024 – 2025</span>
      </div>
      <ul class="bullets">
        <li>Built a weight-shared ResNeXt twin CNN with cross-eye fusion &amp; <span class="kw">SE attention</span> on <span class="metric">ODIR-5K+</span> (patient split, watermark-free crop, curated data &amp; weighted loss), reaching <span class="metric">Macro-AUC 0.9183</span> (Weighted 0.8822) with a granted copyright.</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">Adverse-Weather &amp; Traffic Sign Visual Classification</span>
          <span class="badge">RAICOM Nat'l 2nd</span>
          <span class="item-role">Project Lead</span>
        </div>
        <span class="item-date">2026</span>
      </div>
      <ul class="bullets">
        <li>Prelims (4-class weather): cleaned external data for 2-stage pretrain → official sqrt-weighted <code>ConvNeXt-Tiny-ECA</code> (<span class="metric">0.9425</span>, 82s inf.). Finals (25-class signs): 5-fold ConvNeXt-Small + 1-fold DINOv3 (0.45:0.55) hit <span class="metric">0.969</span>; fixed 778 aHash leaks &amp; BGR/RGB skew.</li>
      </ul>
    </div>

    <div class="item">
      <div class="item-head">
        <div class="item-left">
          <span class="item-title">AI Competitions &amp; PaddlePaddle Ecosystem</span>
          <span class="badge">2× Kaggle Bronze</span>
          <span class="badge badge--slate">PaddlePaddle Campus Leader</span>
        </div>
        <span class="item-date">2023 – 2026</span>
      </div>
      <ul class="bullets">
        <li><span class="kw">2× Kaggle Bronze: </span><a class="ref" href="https://github.com/YOIMIYA66/kaggle-solutions/tree/main/deep-past-akkadian">Deep Past Akkadian</a> (<span class="metric">141/2,674, Top 5.3%</span>; dual-ByT5 geometric MBR, T4 9h tuning, 7 domain fixes &amp; data-bottleneck review); <a class="ref" href="https://github.com/YOIMIYA66/kaggle-solutions/tree/main/nvidia-nemotron-reasoning">NVIDIA Nemotron</a> (<span class="metric">256/4,185, Top 6.1%</span>; 30B Hybrid-MoE r≤32 LoRA/CoT eval).</li>
        <li><span class="kw">RecSys Competition: </span>TAAC × KDD Cup 2026 Recommendation Track — <span class="metric">Rank 160 / 1,873 (Top 8.5%)</span>.</li>
        <li><span class="kw">PaddlePaddle Tooling &amp; Community: </span>Led Baidu PaddlePaddle Pilot Group at NUC, hosting CV &amp; LLM workshops; core contributor (<span class="metric">13&nbsp;commits</span>) to AI Studio fine-tuning Skill <a class="ref" href="https://github.com/liuyunlin/cli-trainer"><code>cli-trainer</code></a> (job scheduling, data validation, log streaming, credential sanitization).</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>Technical Skills</h2>
    <div class="skills-table">
      <div class="skill-row"><span class="skill-cat">LLM Eval &amp; Safety</span><span>Red-Teaming &amp; Jailbreak Templates, Prompt Taxonomy &amp; Cleaning, Bilingual Eval Design, Embedding Diversity.</span></div>
      <div class="skill-row"><span class="skill-cat">AI Agents &amp; Systems</span><span>Electron / Node.js, JavaScript, Multi-Agent Async Hooks, State-Machine Decoupling, GitHub Actions CI/CD, winget.</span></div>
      <div class="skill-row"><span class="skill-cat">Deep Learning &amp; Tools</span><span>Python, PyTorch, OpenCV, Hugging Face, LoRA / MBR, ConvNeXt / MaxVit / DINOv3, Leak-Free CV, Docker, Git.</span></div>
    </div>
  </section>

  <section>
    <h2>Honors &amp; Awards (8)</h2>
    <ul class="honors-grid">
      <li><span class="honor-award">19th "Challenge Cup" AI+ Special Track — <b>Nat'l 1st</b></span><span class="honor-yr">2025</span></li>
      <li><span class="honor-award">RAICOM Robotics Developer Finals — <b>Nat'l 2nd</b></span><span class="honor-yr">2026</span></li>
      <li><span class="honor-award">Kaggle NVIDIA Nemotron Reasoning — <b>Kaggle Bronze</b></span><span class="honor-yr">2026</span></li>
      <li><span class="honor-award">Kaggle Deep Past Akkadian Translation — <b>Kaggle Bronze</b></span><span class="honor-yr">2026</span></li>
      <li><span class="honor-award">16th China College Service Outsourcing — <b>Nat'l 3rd</b></span><span class="honor-yr">2025</span></li>
      <li><span class="honor-award">China Int'l College Innovation Finals — <b>Nat'l Bronze</b></span><span class="honor-yr">2024</span></li>
      <li><span class="honor-award">6th Zhongguancun Talent Maker Global — <b>3rd Place</b></span><span class="honor-yr">2024</span></li>
      <li><span class="honor-award">China Univ. Computer Comp. (C4) Ladder — <b>Prov. 2nd</b></span><span class="honor-yr">2024</span></li>
    </ul>
  </section>
</body>
</html>`;
}

async function renderPdf(browser, html, outPath) {
  if (fs.existsSync(outPath)) {
    try { fs.chmodSync(outPath, 0o666); } catch {}
  }
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  try {
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.pdf({
      path: outPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true
    });
    console.log('Generated resume PDF ->', outPath);
  } finally {
    await page.close();
  }
}

async function generateResumes() {
  const stats = loadStats();
  const view = {
    clawdStars: stats.clawd.stars.toLocaleString('en-US'),
    clawdPrs: stats.clawd.mergedPrs,
    clawdReleases: stats.clawd.releases,
    clawdDownloadsWan: (Math.floor(stats.clawd.releaseDownloads / 1000) / 10).toFixed(1),
    clawdDownloadsK: Math.floor(stats.clawd.releaseDownloads / 1000),
    xerjStarsShort: `${(Math.floor((stats.xerj?.stars ?? 26863) / 100) / 10).toFixed(1)}k`
  };

  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    await renderPdf(browser, buildZhHtml(view), OUT_PDF_ZH);
    await renderPdf(browser, buildEnHtml(view), OUT_PDF_EN);
  } finally {
    await browser.close();
  }
}

generateResumes().catch((err) => {
  console.error(err);
  process.exit(1);
});
