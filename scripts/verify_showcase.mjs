import { chromium } from 'playwright';
import { spawn, execSync } from 'child_process';
import assert from 'assert';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = process.env.VERIFY_ARTIFACT_DIR
  ? path.resolve(process.env.VERIFY_ARTIFACT_DIR)
  : path.resolve(process.cwd(), '.verify-artifacts');

function stopPreview(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${child.pid} /t /f`, { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch (e) {}
}

async function main() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const preview = spawn('npx', ['vite', 'preview', '--port', '4173'], { shell: true, stdio: 'pipe' });
  await new Promise((r) => setTimeout(r, 1500));

  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });

    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    const externalFontRequests = [];
    page.on('request', (req) => {
      if (req.url().includes('fonts.googleapis.com') || req.url().includes('fonts.gstatic.com')) {
        externalFontRequests.push(req.url());
      }
    });

    await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
    assert.strictEqual(externalFontRequests.length, 0, `Should self-host fonts without Google Fonts requests: ${externalFontRequests.join(', ')}`);

    // Force ZH first for deterministic screenshots
    await page.click('#lang-zh');
    await page.waitForTimeout(150);

    // 1. Companion bubble click & close-up screenshot
    const doll = await page.$('#doll');
    if (doll) {
      await doll.click();
      await page.waitForTimeout(250);
      const plate = await page.$('.plate');
      if (plate) await plate.screenshot({ path: path.join(ARTIFACT_DIR, 'bubble_preview.png') });
    }

    // 2. Verify double-click on copy button restores label and causes zero width jitter on email cards
    const copyBtn = await page.$('#copy-mail-cover');
    assert(copyBtn, '#copy-mail-cover should exist');
    const heroPillWidthBefore = await page.$eval('.email-pill', (el) => el.getBoundingClientRect().width);
    await copyBtn.click();
    await page.waitForTimeout(150);
    const heroPillWidthCopied = await page.$eval('.email-pill', (el) => el.getBoundingClientRect().width);
    assert(
      Math.abs(heroPillWidthBefore - heroPillWidthCopied) <= 1,
      `Hero .email-pill width should not jitter when clicked: before=${heroPillWidthBefore}, copied=${heroPillWidthCopied}`
    );
    await copyBtn.click();
    await page.waitForTimeout(2200);
    const restoredCopyText = (await copyBtn.$eval('.note .zh', (el) => el.textContent.trim()));
    assert.strictEqual(restoredCopyText, '一键复制', `Copy button label should restore after rapid double-click, got "${restoredCopyText}"`);

    for (const [cardSel, btnSel] of [['#contact .mail', '#copy-mail'], ['#contact .mail-alt', '#copy-mail-alt']]) {
      const wBefore = await page.$eval(cardSel, (el) => el.getBoundingClientRect().width);
      await page.click(btnSel);
      await page.waitForTimeout(120);
      const wCopied = await page.$eval(cardSel, (el) => el.getBoundingClientRect().width);
      assert(
        Math.abs(wBefore - wCopied) <= 1,
        `${cardSel} width should not jitter when clicked: before=${wBefore}, copied=${wCopied}`
      );
    }

    const altBtn = await page.$('#copy-mail-alt');
    assert(altBtn, '#copy-mail-alt should exist in #contact');
    const altVal = await altBtn.getAttribute('data-copy');
    assert.strictEqual(altVal, 'lvbingrong0129@gmail.com', `Unexpected backup email data-copy on #copy-mail-alt: ${altVal}`);
    assert.strictEqual(await page.$('#copy-mail-cover-alt'), null, 'Hero should only display primary email');

    // 2b. Verify no dead mailto links remain, honors table row count, credibility guardrails, and live stats hydration
    const mailtoCount = await page.$$eval('a[href^="mailto:"]', (els) => els.length);
    assert.strictEqual(mailtoCount, 0, `Site should not use mailto: links (use selectable email + copy button instead), got ${mailtoCount}`);
    const displayedPrimaryEmails = await page.$$eval('.email-send, #contact .mail .addr', (els) => els.map((e) => e.textContent.trim()));
    assert.deepStrictEqual(displayedPrimaryEmails, ['lyubingrong@foxmail.com', 'lyubingrong@foxmail.com'], `Expected primary email in hero + contact, got ${JSON.stringify(displayedPrimaryEmails)}`);
    const displayedBackupEmail = await page.$eval('#contact .mail-alt .addr', (e) => e.textContent.trim());
    assert.strictEqual(displayedBackupEmail, 'lvbingrong0129@gmail.com', `Expected backup email in contact, got ${displayedBackupEmail}`);

    const credibilityCheck = await page.evaluate(() => {
      const fullText = document.body.textContent + ' ' + Array.from(document.querySelectorAll('meta[content]')).map((m) => m.content).join(' ');
      const xerjFootnote = document.querySelector('.xerj-footnote');
      const xerjStarEl = xerjFootnote?.querySelector('[data-stat="xerj-stars-short"]');
      return {
        xerjStarText: xerjStarEl ? xerjStarEl.textContent.trim() : null,
        hasXerjRepoLink: Boolean(xerjFootnote?.querySelector('a[href="https://github.com/xerj-org/xerj"]')),
        hasOldCommitScale: /477\s*行|\+477\s*L/.test(fullText),
        hasIntlBronze: /国际铜牌|Int'l Bronze/.test(fullText),
        hasFakeNemotronTts: /Test-Time Search|思维链剪枝|测试时推理搜索|测试时提示搜索/i.test(fullText),
        hasFakeDeepPastPeft: /低资源古语料\s*PEFT|Low-Resource PEFT/i.test(fullText),
        hasWeakRaicomEnsemble: /三模融合|0\.9450/.test(fullText),
        hasXerjCard: Boolean(document.querySelector('.xerj-showcase-card')),
        hasXerjFootnote: Boolean(xerjFootnote),
        hasDeepPastNote: Boolean(document.querySelector('#kaggle-project .work-note'))
      };
    });
    assert(/^\d+\.\dk$/.test(credibilityCheck.xerjStarText || ''), `Expected synced XERJ parent repo stars inside .xerj-footnote, got "${credibilityCheck.xerjStarText}"`);
    assert.strictEqual(credibilityCheck.hasXerjRepoLink, true, 'XERJ footnote should link parent repo star count to xerj-org/xerj');
    assert.strictEqual(credibilityCheck.hasOldCommitScale, false, 'Site should use verified commit a86f96e scale (8 files, +535/-56)');
    assert.strictEqual(credibilityCheck.hasIntlBronze, false, 'Site should use "Kaggle 铜牌 / Kaggle Bronze" without "国际 / Int\'l"');
    assert.strictEqual(credibilityCheck.hasFakeNemotronTts, false, 'Site should not claim Test-Time Search / CoT pruning on Nemotron');
    assert.strictEqual(credibilityCheck.hasFakeDeepPastPeft, false, 'Site should not claim PEFT/LoRA fine-tuning on Deep Past');
    assert.strictEqual(credibilityCheck.hasWeakRaicomEnsemble, false, 'Work 02 should highlight the 0.9425 two-stage single model without weak 3-model 0.9450 mention');
    assert.strictEqual(credibilityCheck.hasXerjCard, false, 'Oversized XERJ card should be removed');
    assert.strictEqual(credibilityCheck.hasXerjFootnote, true, 'Compact XERJ footnote should exist in Work 01');
    assert.strictEqual(credibilityCheck.hasDeepPastNote, true, 'Deep Past data-bottleneck post-mortem .work-note should exist in Work 03');

    const honorsRows = await page.$$eval('.honors-table tbody tr', (rows) => rows.length);
    assert.strictEqual(honorsRows, 8, `Expected 8 pure awards in honors table, got ${honorsRows}`);
    assert.strictEqual(await page.$('.top-honors-grid'), null, 'Duplicate .top-honors-grid cards should be removed');
    assert.strictEqual(await page.$('#experience .wins'), null, 'Duplicate #experience .wins cards should be removed');

    const collapsibleCheck = await page.evaluate(() => {
      const notes = Array.from(document.querySelectorAll('details.work-note--collapsible'));
      return { count: notes.length, anyOpen: notes.some((n) => n.open) };
    });
    assert.strictEqual(collapsibleCheck.count, 2, `Expected 2 collapsible post-mortem <details> panels (Work 02 + Work 03), got ${collapsibleCheck.count}`);
    assert.strictEqual(collapsibleCheck.anyOpen, false, 'Collapsible post-mortem panels should default to closed');

    // 2c. Verify fake like counter is removed and ZH resume links point to ./resume.pdf
    const likeCountEl = await page.$('#like-count');
    assert.strictEqual(likeCountEl, null, '#like-count should not exist after removing hardcoded counter');
    const likeBadge = await page.$('#like-badge');
    assert(likeBadge, '#like-badge easter egg button should still exist');

    const zhResumeLinks = await page.evaluate(() =>
      ['.print-btn', '.social-resume'].map((sel) => {
        const el = document.querySelector(sel);
        return el ? { sel, href: el.getAttribute('href'), target: el.getAttribute('target'), download: el.getAttribute('download') } : null;
      })
    );
    for (const item of zhResumeLinks) {
      assert(item, 'Expected resume link to exist in ZH mode');
      assert.strictEqual(item.href, './resume.pdf', `ZH ${item.sel} should point to ./resume.pdf, got ${item.href}`);
      assert.strictEqual(item.target, '_blank', `ZH ${item.sel} should open in new tab`);
      assert.strictEqual(item.download, null, `ZH ${item.sel} should open inline without forced download attr`);
    }

    // 2d. Verify pixel companion quote synced past stale 6.5K★ and no double chrome on Work 02/03
    const companionQuote = await page.evaluate(() => window.pixelCompanion?.quotes?.[2] || null);
    assert(companionQuote && /^\d+\.\d+K★$/.test(companionQuote) && companionQuote !== '6.5K★', `Expected live synced pixel quote, got ${companionQuote}`);
    const doubleChromeCount = await page.evaluate(() =>
      document.querySelectorAll('#cv-projects .showcase-bar, #kaggle-project .showcase-bar').length
    );
    assert.strictEqual(doubleChromeCount, 0, `Work 02/03 should not render outer .showcase-bar, got ${doubleChromeCount}`);

    // 2d2. Verify Work 03 external writeup links to YOIMIYA66/kaggle-solutions
    const writeupLinks = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#kaggle-project a[href^="https://github.com/YOIMIYA66/kaggle-solutions"]'))
        .map((a) => ({ href: a.getAttribute('href'), target: a.getAttribute('target') }))
    );
    assert(writeupLinks.some((l) => l.href === 'https://github.com/YOIMIYA66/kaggle-solutions'), 'Work 03 should link to kaggle-solutions repo');
    assert(writeupLinks.some((l) => l.href.endsWith('/deep-past-akkadian')), 'Work 03 should link to deep-past-akkadian writeup');
    assert(writeupLinks.some((l) => l.href.endsWith('/nvidia-nemotron-reasoning')), 'Work 03 should link to nvidia-nemotron-reasoning writeup');
    assert(writeupLinks.every((l) => l.target === '_blank'), 'Work 03 writeup links should open in new tab');

    // 2e. Verify zero truncated .skill-tags li and zero multi-line split inline code pills in ZH at 1200px
    const zhTruncatedSkills = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.skill-tags.zh li'))
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent.trim());
    });
    assert.strictEqual(zhTruncatedSkills.length, 0, `Truncated ZH skill items at 1200px: ${zhTruncatedSkills.join(', ')}`);

    // Expand collapsible post-mortems temporarily to verify zero split inline code pills inside them too
    await page.$$eval('details.work-note--collapsible', (els) => els.forEach((e) => { e.open = true; }));
    const splitCodePills = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.points code, .work-note code, .facts code'))
        .filter((el) => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return false;
          return el.getClientRects().length > 1;
        })
        .map((el) => el.textContent.trim());
    });
    assert.strictEqual(splitCodePills.length, 0, `Inline code pills should not split across lines at 1200px: ${splitCodePills.join(', ')}`);
    await page.$$eval('details.work-note--collapsible', (els) => els.forEach((e) => { e.open = false; }));

    for (const pdfPath of ['/resume.pdf', '/resume-en.pdf']) {
      const pdfRes = await page.request.get(`http://localhost:4173${pdfPath}`);
      assert.strictEqual(pdfRes.status(), 200, `Expected HTTP 200 for ${pdfPath}, got ${pdfRes.status()}`);
    }

    const statsCheck = await page.evaluate(() => ({
      stars: document.querySelector('[data-stat="clawd-stars-exact"]')?.textContent.trim(),
      prs: document.querySelector('[data-stat="clawd-prs"]')?.textContent.trim(),
      releases: document.querySelector('[data-stat="clawd-releases"]')?.textContent.trim(),
      downloadsZh: document.querySelector('[data-stat="clawd-downloads-zh"]')?.textContent.trim()
    }));
    assert(/^\d,\d{3,}$/.test(statsCheck.stars || ''), `Unexpected stars stat: ${JSON.stringify(statsCheck)}`);
    assert(Number(statsCheck.prs) >= 74, `Unexpected merged PRs stat: ${JSON.stringify(statsCheck)}`);
    assert(Number(statsCheck.releases) >= 44, `Unexpected releases stat: ${JSON.stringify(statsCheck)}`);
    assert(/万\+$/.test(statsCheck.downloadsZh || ''), `Unexpected downloads stat: ${JSON.stringify(statsCheck)}`);

    // 3. Verify XERJ compact footnote resolves cleanly
    const xerjNoteBg = await page.$eval('.xerj-footnote', (el) => getComputedStyle(el).backgroundColor);
    assert.notStrictEqual(xerjNoteBg, 'rgba(0, 0, 0, 0)', '.xerj-footnote should have a non-transparent background');

    // Move cursor away from Hero CTA so hover styles don't distort desktop screenshots or alignment checks
    await page.mouse.move(0, 0);
    await page.waitForTimeout(100);
    const heroCtaAlign = await page.evaluate(() => {
      const go = document.querySelector('.links a.go').getBoundingClientRect();
      const pdf = document.querySelector('.links .print-btn').getBoundingClientRect();
      const email = document.querySelector('.links .email-pill').getBoundingClientRect();
      return {
        goTop: Math.round(go.top), goBottom: Math.round(go.bottom),
        pdfTop: Math.round(pdf.top), pdfBottom: Math.round(pdf.bottom),
        emailTop: Math.round(email.top), emailBottom: Math.round(email.bottom)
      };
    });
    assert(
      Math.abs(heroCtaAlign.goTop - heroCtaAlign.pdfTop) <= 1 &&
      Math.abs(heroCtaAlign.goTop - heroCtaAlign.emailTop) <= 1 &&
      Math.abs(heroCtaAlign.goBottom - heroCtaAlign.emailBottom) <= 1,
      `Desktop 1200px ZH Hero CTA buttons & email pill should align on one equal-height row: ${JSON.stringify(heroCtaAlign)}`
    );

    // 4. Desktop section screenshots
    const sections = [
      ['.cover', 'desktop_hero.png'],
      ['.skills-block', 'desktop_skills.png'],
      ['#clawd-on-desk', 'desktop_work01.png'],
      ['#cv-projects', 'desktop_work02.png'],
      ['#kaggle-project', 'desktop_work03.png'],
      ['#experience', 'desktop_experience.png'],
      ['#honors', 'desktop_honors.png'],
      ['#contact', 'desktop_contact.png']
    ];
    for (const [sel, file] of sections) {
      const el = await page.$(sel);
      if (el) await el.screenshot({ path: path.join(ARTIFACT_DIR, file) });
    }

    // 5. Verify Back-to-Top does not overlap main content column at 1200px
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const overlapCheck = await page.evaluate(() => {
      const backTop = document.getElementById('back-top');
      const bt = backTop.getBoundingClientRect();
      const card = document.querySelector('.contact-card');
      const cardRect = card ? card.getBoundingClientRect() : null;
      const contactActive = document.querySelector('.nav a[href="#contact"]')?.classList.contains('active');
      return {
        backTopLeft: Math.round(bt.left),
        backTopRight: Math.round(bt.right),
        cardRight: cardRect ? Math.round(cardRect.right) : 0,
        contactActive
      };
    });
    assert(overlapCheck.backTopLeft >= overlapCheck.cardRight, `Back-to-Top overlaps content column: ${JSON.stringify(overlapCheck)}`);
    assert.strictEqual(overlapCheck.contactActive, true, 'Bottom scroll should activate #contact nav link');

    // 6. EN-mode completeness check (no accidental visible Chinese text outside .seal and #lang-zh)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click('#lang-en');
    await page.waitForTimeout(200);
    await page.mouse.move(0, 0);
    const enAlignCheck = await page.evaluate(() => {
      const pills = Array.from(document.querySelectorAll('.hero-focus-tags .focus-pill')).map((el) => Math.round(el.getBoundingClientRect().top));
      const go = document.querySelector('.links a.go').getBoundingClientRect();
      const pdf = document.querySelector('.links .print-btn').getBoundingClientRect();
      const email = document.querySelector('.links .email-pill').getBoundingClientRect();
      const w3Bar = document.querySelector('#kaggle-project .proof-bar').getBoundingClientRect();
      return {
        pillsTops: pills,
        goTop: Math.round(go.top), goBottom: Math.round(go.bottom),
        pdfTop: Math.round(pdf.top), pdfBottom: Math.round(pdf.bottom),
        emailTop: Math.round(email.top), emailBottom: Math.round(email.bottom),
        w3ProofBarHeight: Math.round(w3Bar.height)
      };
    });
    assert(
      enAlignCheck.pillsTops.every((t) => Math.abs(t - enAlignCheck.pillsTops[0]) <= 1),
      `Desktop 1200px EN focus pills should stay on one row: ${JSON.stringify(enAlignCheck)}`
    );
    assert(
      Math.abs(enAlignCheck.goTop - enAlignCheck.pdfTop) <= 1 &&
      Math.abs(enAlignCheck.goTop - enAlignCheck.emailTop) <= 1 &&
      Math.abs(enAlignCheck.goBottom - enAlignCheck.emailBottom) <= 1,
      `Desktop 1200px EN Hero CTA buttons & email pill should align on one equal-height row: ${JSON.stringify(enAlignCheck)}`
    );
    assert(
      enAlignCheck.w3ProofBarHeight <= 54,
      `Desktop 1200px EN Work 03 proof-bar should stay single-row (<=54px): ${JSON.stringify(enAlignCheck)}`
    );
    const enCheck = await page.evaluate(() => {
      const leaks = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const text = node.textContent.trim();
        if (!text || !/[\u4e00-\u9fff]/.test(text)) continue;
        const el = node.parentElement;
        if (!el) continue;
        if (el.closest('.seal') || el.closest('#lang-zh')) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        leaks.push(`${el.tagName}.${el.className}: ${text.slice(0, 60)}`);
      }
      return {
        lang: document.documentElement.lang,
        title: document.title,
        leaks
      };
    });
    assert.strictEqual(enCheck.lang, 'en', 'EN mode should set lang="en"');
    assert(!/[\u4e00-\u9fff]/.test(enCheck.title), `EN mode document.title should not contain Chinese: ${enCheck.title}`);
    assert.strictEqual(enCheck.leaks.length, 0, `EN mode leaked visible Chinese text:\n${enCheck.leaks.join('\n')}`);

    // 6b. Verify EN mode switches resume links to ./resume-en.pdf, Work 02/03 showcase images to EN variants, zero truncated EN skill items, and heart easter egg works
    const enShowcaseAssets = await page.evaluate(() => {
      return ['#cv-projects', '#kaggle-project'].map((sel) => {
        const src = document.querySelector(`${sel} picture source`)?.getAttribute('srcset') || '';
        const img = document.querySelector(`${sel} picture img`);
        return { sel, srcset: src, imgSrc: img?.getAttribute('src') || '', alt: img?.getAttribute('alt') || '' };
      });
    });
    for (const item of enShowcaseAssets) {
      assert(item.srcset.includes('-en.webp'), `EN ${item.sel} <source> should use -en.webp, got ${item.srcset}`);
      assert(item.imgSrc.includes('-en.png'), `EN ${item.sel} <img> should use -en.png, got ${item.imgSrc}`);
      assert(!/[\u4e00-\u9fff]/.test(item.alt), `EN ${item.sel} alt should not contain Chinese, got ${item.alt}`);
    }

    const a11yChecks = await page.evaluate(() => {
      const skip = document.querySelector('.skip-link')?.getAttribute('href');
      const live = document.getElementById('live-status')?.getAttribute('aria-live');
      const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((h) => Number(h.tagName[1]));
      let skipped = false;
      for (let i = 1; i < headings.length; i++) {
        if (headings[i] - headings[i - 1] > 1) skipped = true;
      }
      return { skip, live, skipped };
    });
    assert.strictEqual(a11yChecks.skip, '#main-content', `Expected skip link to #main-content, got ${a11yChecks.skip}`);
    assert.strictEqual(a11yChecks.live, 'polite', `Expected polite live region, got ${a11yChecks.live}`);
    assert.strictEqual(a11yChecks.skipped, false, 'Heading hierarchy should not skip levels (e.g. h2 -> h4)');

    const enResumeLinks = await page.evaluate(() =>
      ['.print-btn', '.social-resume'].map((sel) => {
        const el = document.querySelector(sel);
        return el ? { sel, href: el.getAttribute('href'), target: el.getAttribute('target'), download: el.getAttribute('download') } : null;
      })
    );
    for (const item of enResumeLinks) {
      assert(item, 'Expected resume link to exist in EN mode');
      assert.strictEqual(item.href, './resume-en.pdf', `EN ${item.sel} should point to ./resume-en.pdf, got ${item.href}`);
      assert.strictEqual(item.target, '_blank', `EN ${item.sel} should open in new tab`);
      assert.strictEqual(item.download, null, `EN ${item.sel} should open inline without forced download attr`);
    }
    const enTruncatedSkills = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.skill-tags.en li'))
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent.trim());
    });
    assert.strictEqual(enTruncatedSkills.length, 0, `Truncated EN skill items at 1200px: ${enTruncatedSkills.join(', ')}`);
    const enSkillsEl = await page.$('.skills-block');
    if (enSkillsEl) await enSkillsEl.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_skills_en.png') });
    await page.click('#like-badge');
    await page.waitForTimeout(100);
    const eggTooltipShown = await page.$eval('#egg', (el) => el.classList.contains('show-tooltip'));
    assert.strictEqual(eggTooltipShown, true, 'Clicking #like-badge should show encouraging tooltip');

    const enHero = await page.$('.cover');
    if (enHero) await enHero.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_hero_en.png') });
    const enStatusFit = await page.evaluate(() => {
      const status = document.querySelector('.status');
      const col = status?.parentElement;
      if (!status || !col) return true;
      return status.getBoundingClientRect().right <= col.getBoundingClientRect().right + 2;
    });
    assert.strictEqual(enStatusFit, true, 'EN mode .status should not overflow hero left column');
    await page.click('#lang-zh');

    // 7. Print media check
    await page.emulateMedia({ media: 'print' });
    await page.waitForTimeout(200);
    const printHero = await page.$('.cover');
    if (printHero) await printHero.screenshot({ path: path.join(ARTIFACT_DIR, 'print_preview.png') });
    await page.emulateMedia({ media: 'screen' });

    // 7b. Wide desktop (1920x1080) Back-to-Top clearance, full-bleed sticky header & Work 02 viewport screenshot
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.mouse.move(0, 0);
    await page.evaluate(() => {
      const work02 = document.getElementById('cv-projects');
      if (work02) work02.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    await page.waitForTimeout(250);
    const stickyHeaderCheck = await page.evaluate(() => {
      const shell = document.querySelector('.mast-shell');
      const mast = document.querySelector('.mast');
      const pageEl = document.querySelector('.page');
      const sr = shell.getBoundingClientRect();
      const mr = mast.getBoundingClientRect();
      const pr = pageEl.getBoundingClientRect();
      const st = getComputedStyle(shell);
      return {
        shellLeft: Math.round(sr.left),
        shellWidth: Math.round(sr.width),
        viewportWidth: window.innerWidth,
        mastLeft: Math.round(mr.left),
        pageLeft: Math.round(pr.left),
        mastWidth: Math.round(mr.width),
        pageWidth: Math.round(pr.width),
        bgColor: st.backgroundColor,
        borderBottom: st.borderBottomColor
      };
    });
    assert.strictEqual(stickyHeaderCheck.shellLeft, 0, `Sticky .mast-shell should span full left edge: ${JSON.stringify(stickyHeaderCheck)}`);
    assert.strictEqual(stickyHeaderCheck.shellWidth, stickyHeaderCheck.viewportWidth, `Sticky .mast-shell should span full viewport width without truncation: ${JSON.stringify(stickyHeaderCheck)}`);
    assert(Math.abs(stickyHeaderCheck.mastLeft - stickyHeaderCheck.pageLeft) <= 1, `.mast should align horizontally with .page: ${JSON.stringify(stickyHeaderCheck)}`);
    assert(Math.abs(stickyHeaderCheck.mastWidth - stickyHeaderCheck.pageWidth) <= 1, `.mast width should match .page width: ${JSON.stringify(stickyHeaderCheck)}`);
    assert.notStrictEqual(stickyHeaderCheck.bgColor, 'rgba(0, 0, 0, 0)', `Scrolled sticky .mast-shell should render translucent backdrop: ${JSON.stringify(stickyHeaderCheck)}`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_1920_work02_sticky.png') });

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const wideBackTop = await page.evaluate(() => {
      const bt = document.getElementById('back-top').getBoundingClientRect();
      const contact = document.querySelector('.contact-card').getBoundingClientRect();
      return {
        backTopLeft: Math.round(bt.left),
        backTopRight: Math.round(bt.right),
        contactRight: Math.round(contact.right),
        gap: Math.round(bt.left - contact.right)
      };
    });
    assert(wideBackTop.gap >= 150, `At 1920px Back-to-Top should sit far right of centered content, got ${JSON.stringify(wideBackTop)}`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_1920_bottom.png') });

    // 7c. 1024px Hero .figs overflow check
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    const figs1024 = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.figs div')).map((card) => {
        const cr = card.getBoundingClientRect();
        const dd = card.querySelector('dd').getBoundingClientRect();
        return { text: card.querySelector('dd').textContent.trim(), overflowPx: Math.round(dd.right - cr.right) };
      });
    });
    for (const f of figs1024) {
      assert(f.overflowPx <= 1, `1024px .figs dd overflowed card border: ${JSON.stringify(f)}`);
    }
    const data1024Overflow = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.data dt, .data dd'))
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.textContent.trim());
    });
    assert.strictEqual(data1024Overflow.length, 0, `1024px .data items overflowed: ${data1024Overflow.join(', ')}`);
    const hero1024 = await page.$('.cover');
    if (hero1024) await hero1024.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_1024_hero.png') });

    // 8. Mobile viewport check (390x844) in both ZH and EN
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(350);

    const mobileMetrics = await page.evaluate(() => {
      const mast = document.querySelector('.mast').getBoundingClientRect();
      const nav = document.querySelector('.nav');
      const navRect = nav.getBoundingClientRect();
      const lastNavLink = nav.querySelector('a:last-child').getBoundingClientRect();
      const cta = document.querySelector('.print-btn').getBoundingClientRect();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        bodyScrollWidth: document.body.scrollWidth,
        headerHeight: Math.round(mast.height),
        navOverflowPx: Math.round(nav.scrollWidth - nav.clientWidth),
        lastNavRight: Math.round(lastNavLink.right),
        navRight: Math.round(navRect.right),
        ctaBottom: Math.round(cta.bottom)
      };
    });
    assert.strictEqual(mobileMetrics.scrollWidth, mobileMetrics.innerWidth, `Mobile horizontal overflow detected: ${JSON.stringify(mobileMetrics)}`);
    assert(mobileMetrics.headerHeight <= 140, `Mobile header should stay compact (<=140px), got ${mobileMetrics.headerHeight}px`);
    assert(mobileMetrics.navOverflowPx <= 1, `Mobile ZH nav should not overflow horizontally: ${JSON.stringify(mobileMetrics)}`);
    assert(mobileMetrics.ctaBottom <= 780, `Mobile ZH Hero CTA should sit comfortably above fold (<=780px), got ${mobileMetrics.ctaBottom}px`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_viewport_top.png') });

    await page.click('#lang-en');
    await page.waitForTimeout(200);
    const mobileEnMetrics = await page.evaluate(() => {
      const nav = document.querySelector('.nav');
      const lastNavLink = nav.querySelector('a:last-child').getBoundingClientRect();
      const cta = document.querySelector('.print-btn').getBoundingClientRect();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        navOverflowPx: Math.round(nav.scrollWidth - nav.clientWidth),
        lastNavRight: Math.round(lastNavLink.right),
        ctaBottom: Math.round(cta.bottom)
      };
    });
    assert.strictEqual(mobileEnMetrics.scrollWidth, mobileEnMetrics.innerWidth, `Mobile EN horizontal overflow detected: ${JSON.stringify(mobileEnMetrics)}`);
    assert(mobileEnMetrics.navOverflowPx <= 1, `Mobile EN nav ("Contact") should not clip or overflow: ${JSON.stringify(mobileEnMetrics)}`);
    assert(mobileEnMetrics.lastNavRight <= 390, `Mobile EN last nav link should sit inside 390px viewport: ${JSON.stringify(mobileEnMetrics)}`);
    assert(mobileEnMetrics.ctaBottom <= 800, `Mobile EN Hero CTA should sit above fold (<=800px), got ${mobileEnMetrics.ctaBottom}px`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_viewport_top_en.png') });
    await page.click('#lang-zh');
    await page.waitForTimeout(150);

    for (const [sel, file] of [
      ['.cover', 'mobile_hero.png'],
      ['.skills-block', 'mobile_skills.png'],
      ['#clawd-on-desk', 'mobile_work01.png'],
      ['#experience', 'mobile_experience.png'],
      ['#contact', 'mobile_contact.png']
    ]) {
      const el = await page.$(sel);
      if (el) await el.screenshot({ path: path.join(ARTIFACT_DIR, file) });
    }

    assert.strictEqual(errors.length, 0, `Console/page errors detected: ${errors.join('; ')}`);
    console.log('All behavioral checks passed!');
    console.log('Back-to-Top 1200px:', overlapCheck, '1920px:', wideBackTop);
    console.log('EN-mode leaks:', enCheck.leaks.length);
    console.log('Mobile metrics:', mobileMetrics);
  } finally {
    await browser.close();
    stopPreview(preview);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
