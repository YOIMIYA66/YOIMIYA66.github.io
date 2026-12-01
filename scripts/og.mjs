import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function generateOG() {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1
  });

  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: #F0EEE6;
    color: #1F1E1D;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", serif;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 60px 72px;
    position: relative;
    border: 12px solid #1F1E1D;
  }
  .bg-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(31,30,29,0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(31,30,29,0.05) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none;
  }
  .left {
    z-index: 1;
    max-width: 720px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: ui-monospace, Menlo, Consolas, monospace;
    font-size: 14px;
    font-weight: 600;
    color: #1F1E1D;
    background: #FAF9F5;
    padding: 6px 14px;
    border: 2px solid #1F1E1D;
    box-shadow: 3px 3px 0 #1F1E1D;
    width: fit-content;
  }
  .dot {
    width: 10px;
    height: 10px;
    background: #10B981;
    border-radius: 50%;
  }
  h1 {
    font-size: 56px;
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: #1F1E1D;
  }
  h1 span.en {
    font-size: 38px;
    font-weight: 500;
    color: #A8502F;
    margin-left: 14px;
  }
  .roles {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 20px;
    font-weight: 500;
    color: #4D4A44;
    line-height: 1.45;
    border-left: 3px solid #D97757;
    padding-left: 16px;
  }
  .metrics {
    display: flex;
    gap: 14px;
    margin-top: 8px;
  }
  .metric-item {
    background: #FAF9F5;
    border: 2px solid #1F1E1D;
    box-shadow: 4px 4px 0 #1F1E1D;
    padding: 10px 15px;
    display: flex;
    flex-direction: column;
  }
  .metric-num {
    font-size: 25px;
    font-weight: 800;
    color: #A8502F;
    font-family: ui-monospace, Menlo, Consolas, monospace;
  }
  .metric-lbl {
    font-size: 12px;
    color: #6B655A;
    font-family: ui-monospace, Menlo, Consolas, monospace;
    margin-top: 2px;
  }
  .right {
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }
  .avatar-card {
    background: #1F1E1D;
    border: 3px solid #1F1E1D;
    box-shadow: 8px 8px 0 rgba(168,80,47,0.35);
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .avatar-img {
    width: 210px;
    height: 210px;
    image-rendering: pixelated;
  }
  .avatar-caption {
    margin-top: 14px;
    font-family: ui-monospace, Menlo, Consolas, monospace;
    font-size: 13px;
    color: #10B981;
    letter-spacing: 0.05em;
  }
</style>
</head>
<body>
<div class="bg-grid"></div>
<div class="left">
  <div class="tag"><div class="dot"></div>STATUS: READY · 随时到岗</div>
  <h1>吕炳荣<span class="en">Lyu Bingrong</span></h1>
  <div class="roles">
    <div>✦ 大模型安全与评测 · 北京智源研究院（BAAI）实习</div>
    <div>✦ AI Agent 系统 · Clawd on Desk (6.5k★) &amp; XERJ ★16.8K 语料</div>
    <div>✦ 计算机视觉 · 挑战杯国赛一等奖 · RAICOM 国二 · 2× Kaggle 铜牌</div>
  </div>
  <div class="metrics">
    <div class="metric-item">
      <span class="metric-num">6,500+</span>
      <span class="metric-lbl">Stars Maintained</span>
    </div>
    <div class="metric-item">
      <span class="metric-num">★16.8K</span>
      <span class="metric-lbl">XERJ Corpus</span>
    </div>
    <div class="metric-item">
      <span class="metric-num">🥇 1st</span>
      <span class="metric-lbl">Challenge Cup</span>
    </div>
    <div class="metric-item">
      <span class="metric-num">2× 🥉</span>
      <span class="metric-lbl">Kaggle Bronze</span>
    </div>
  </div>
</div>
<div class="right">
  <div class="avatar-card">
    <svg class="avatar-img" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
      <rect width="32" height="32" fill="#1F1E1D"/>
      <!-- Textured short black crop hair -->
      <rect x="11" y="4" width="10" height="2" fill="#111319"/>
      <rect x="9" y="5" width="14" height="3" fill="#111319"/>
      <rect x="8" y="7" width="16" height="5" fill="#111319"/>
      <rect x="12" y="6" width="5" height="1" fill="#2A303E"/>
      <!-- Ears -->
      <rect x="7" y="12" width="2" height="4" fill="#F5D6C1"/>
      <rect x="23" y="12" width="2" height="4" fill="#F5D6C1"/>
      <!-- Face -->
      <rect x="9" y="10" width="14" height="9" fill="#F5D6C1"/>
      <rect x="11" y="19" width="10" height="1" fill="#E5B99E"/>
      <rect x="13" y="20" width="6" height="2" fill="#E5B99E"/>
      <!-- Feathered fringe -->
      <rect x="9" y="10" width="2" height="1" fill="#111319"/>
      <rect x="12" y="10" width="3" height="1" fill="#111319"/>
      <rect x="17" y="10" width="3" height="1" fill="#111319"/>
      <rect x="21" y="10" width="2" height="1" fill="#111319"/>
      <!-- Arched eyebrows -->
      <rect x="10" y="11" width="4" height="1" fill="#1A1D24"/>
      <rect x="18" y="11" width="4" height="1" fill="#1A1D24"/>
      <!-- Eyes -->
      <rect x="11" y="13" width="2" height="2" fill="#14171F"/>
      <rect x="19" y="13" width="2" height="2" fill="#14171F"/>
      <rect x="11" y="13" width="1" height="1" fill="#FFFDF8"/>
      <rect x="19" y="13" width="1" height="1" fill="#FFFDF8"/>
      <!-- Signature dark-top / silver-rim thin glasses -->
      <rect x="9" y="12" width="6" height="1" fill="#2D323E"/>
      <rect x="17" y="12" width="6" height="1" fill="#2D323E"/>
      <rect x="9" y="13" width="1" height="3" fill="#B8C3D0"/>
      <rect x="14" y="13" width="1" height="3" fill="#B8C3D0"/>
      <rect x="10" y="15" width="4" height="1" fill="#CBD5E1"/>
      <rect x="17" y="13" width="1" height="3" fill="#B8C3D0"/>
      <rect x="22" y="13" width="1" height="3" fill="#B8C3D0"/>
      <rect x="18" y="15" width="4" height="1" fill="#CBD5E1"/>
      <rect x="15" y="13" width="2" height="1" fill="#CBD5E1"/>
      <!-- Calm smile -->
      <rect x="14" y="17" width="4" height="1" fill="#C88275"/>
      <!-- Charcoal + Cream + Terracotta plaid flannel shirt -->
      <rect x="5" y="21" width="22" height="11" fill="#2C303A"/>
      <rect x="7" y="21" width="2" height="11" fill="#DF6A2E"/>
      <rect x="23" y="21" width="2" height="11" fill="#DF6A2E"/>
      <rect x="5" y="25" width="22" height="2" fill="#DF6A2E"/>
      <rect x="11" y="21" width="2" height="11" fill="#F3EFE8"/>
      <rect x="19" y="21" width="2" height="11" fill="#F3EFE8"/>
      <rect x="5" y="29" width="22" height="2" fill="#F3EFE8"/>
      <rect x="7" y="25" width="2" height="2" fill="#B94514"/>
      <rect x="23" y="25" width="2" height="2" fill="#B94514"/>
      <rect x="11" y="25" width="2" height="2" fill="#EE8B53"/>
      <rect x="19" y="25" width="2" height="2" fill="#EE8B53"/>
      <!-- Shirt collar & placket -->
      <rect x="12" y="21" width="3" height="2" fill="#F3EFE8"/>
      <rect x="17" y="21" width="3" height="2" fill="#F3EFE8"/>
      <rect x="15" y="21" width="2" height="2" fill="#E5B99E"/>
      <rect x="15" y="23" width="2" height="9" fill="#353A45"/>
      <rect x="15" y="26" width="2" height="1" fill="#14161C"/>
    </svg>
    <span class="avatar-caption">YOIMIYA66 · BIO.SYS</span>
  </div>
</div>
</body>
</html>
  `;

  await page.setContent(html);
  await page.waitForTimeout(300);

  const outPath = path.resolve(__dirname, '../public/assets/og.png');
  await page.screenshot({ path: outPath });
  console.log('OG image successfully generated at:', outPath);

  await browser.close();
}

generateOG().catch(console.error);
