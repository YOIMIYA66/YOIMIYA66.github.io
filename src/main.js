// Lyu Bingrong (YOIMIYA66) Career Portal Scripts
// Literary Paper Magazine Layout & Dynamic Desk-Lamp Shadow Interaction

import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/geist-mono/wght.css';

(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const PAGE_TITLES = {
    zh: '吕炳荣 · Lyu Bingrong | 大模型安全评测与 AI Agent 工程求职主页',
    en: 'Lyu Bingrong (YOIMIYA66) | LLM Safety Eval & AI Agent Engineering Portfolio'
  };

  /* ---------- 1. 语言切换与标题/提示同步 ---------- */
  function applyLang(l) {
    root.setAttribute('data-lang', l);
    root.lang = l === 'zh' ? 'zh-CN' : 'en';
    document.title = PAGE_TITLES[l] || PAGE_TITLES.zh;

    document.querySelectorAll('[data-set-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === l));
    });

    document.querySelectorAll('[data-title-zh][data-title-en]').forEach((el) => {
      el.setAttribute('title', l === 'en' ? el.dataset.titleEn : el.dataset.titleZh);
    });

    document.querySelectorAll('[data-href-zh][data-href-en]').forEach((el) => {
      el.setAttribute('href', l === 'en' ? el.dataset.hrefEn : el.dataset.hrefZh);
    });

    document.querySelectorAll('[data-alt-zh][data-alt-en]').forEach((el) => {
      el.setAttribute('alt', l === 'en' ? el.dataset.altEn : el.dataset.altZh);
    });

    document.querySelectorAll('[data-srcset-zh][data-srcset-en]').forEach((el) => {
      el.setAttribute('srcset', l === 'en' ? el.dataset.srcsetEn : el.dataset.srcsetZh);
    });

    document.querySelectorAll('[data-src-zh][data-src-en]').forEach((el) => {
      el.setAttribute('src', l === 'en' ? el.dataset.srcEn : el.dataset.srcZh);
    });

    const statusEl = document.getElementById('live-status');
    if (statusEl) statusEl.textContent = '';
  }

  const liveStatus = document.getElementById('live-status');
  let liveClearTimer = null;
  function announce(zhText, enText) {
    if (!liveStatus) return;
    const isEn = root.getAttribute('data-lang') === 'en';
    liveStatus.textContent = '';
    clearTimeout(liveClearTimer);
    requestAnimationFrame(() => {
      liveStatus.textContent = isEn ? enText : zhText;
      liveClearTimer = setTimeout(() => {
        liveStatus.textContent = '';
      }, 4000);
    });
  }

  document.querySelectorAll('[data-set-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      const l = b.dataset.setLang;
      applyLang(l);
      try { localStorage.setItem('rz-lang', l); } catch (e) {}
    });
  });

  const initialLang = root.getAttribute('data-lang') || 'zh';
  applyLang(initialLang);

  /* ---------- 2. 复制文本（防连点覆盖原标签） ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const note = btn.querySelector('.note') || btn;
    const originalHtml = note.innerHTML;
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const text = btn.dataset.copy;

      function done() {
        btn.classList.add('copied');
        note.innerHTML = '<span class="zh">复制成功</span><span class="en">Copied!</span>';
        announce(`已复制：${text}`, `Copied: ${text}`);
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.classList.remove('copied');
          note.innerHTML = originalHtml;
        }, 2000);
      }

      function fallback() {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch (e) {
          done();
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- 3. 台灯与动态阴影（批量读后再批量写，避免布局抖动） ---------- */
  const lamp = document.querySelector('.lamp');
  const lit = Array.from(document.querySelectorAll('.lit, .term, .doll, .stage, .like-badge-btn'));
  let light = null;
  let lightQueued = false;

  function shade() {
    lightQueued = false;
    if (!light || !lamp || reduce.matches) return;

    const vh = window.innerHeight;
    const updates = [];

    // Read phase: batch all getBoundingClientRect() measurements
    for (let i = 0; i < lit.length; i++) {
      const el = lit[i];
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      const dx = (r.left + r.width / 2) - light.x;
      const dy = (r.top + r.height * 0.45) - light.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const s = Math.min(20, 4 + len / 60);
      updates.push([el, (dx / len * s).toFixed(1) + 'px', (dy / len * s).toFixed(1) + 'px']);
    }

    // Write phase: batch all CSS custom property mutations
    lamp.style.setProperty('--mx', light.x + 'px');
    lamp.style.setProperty('--my', light.y + 'px');
    for (let i = 0; i < updates.length; i++) {
      const [el, sx, sy] = updates[i];
      el.style.setProperty('--sx', sx);
      el.style.setProperty('--sy', sy);
    }
  }

  function aim(x, y) {
    if (reduce.matches) return;
    light = { x, y };
    if (!lightQueued) {
      lightQueued = true;
      requestAnimationFrame(shade);
    }
  }

  window.addEventListener('pointermove', (e) => aim(e.clientX, e.clientY), { passive: true });
  window.addEventListener('scroll', () => { if (light) aim(light.x, light.y); }, { passive: true });

  /* ---------- 4. 像素风虚拟形象 ---------- */
  let latestClawdStars = null;
  const pixelCanvas = document.getElementById('pixel-canvas');
  if (pixelCanvas) {
    import('./pixel-companion.js').then(({ PixelCompanion }) => {
      window.pixelCompanion = new PixelCompanion(pixelCanvas);
      if (latestClawdStars) window.pixelCompanion.setClawdStars(latestClawdStars);
    }).catch((err) => {
      console.warn('Pixel companion load fallback:', err);
    });
  }

  /* ---------- 4b. 展台轻 3D 倾斜 ---------- */
  const stage = document.querySelector('.stage');
  if (stage && !reduce.matches) {
    let tiltQueued = false;
    let tp = null;
    function tilt() {
      tiltQueued = false;
      if (!tp) return;
      const r = stage.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (tp.x - (r.left + r.width / 2)) / (r.width * 1.2)));
      const ny = Math.max(-1, Math.min(1, (tp.y - (r.top + r.height / 2)) / (r.height * 1.2)));
      stage.style.setProperty('--ty', (nx * 7).toFixed(2) + 'deg');
      stage.style.setProperty('--tx', (-ny * 5).toFixed(2) + 'deg');
    }
    window.addEventListener('pointermove', (e) => {
      tp = { x: e.clientX, y: e.clientY };
      if (!tiltQueued) { tiltQueued = true; requestAnimationFrame(tilt); }
    }, { passive: true });
  }

  /* ---------- 5. 版权页彩蛋：16-Bit 像素点赞徽章 ---------- */
  const egg = document.getElementById('egg');
  const likeBtn = document.getElementById('like-badge');
  const tooltipZh = document.getElementById('like-tooltip-zh');
  const tooltipEn = document.getElementById('like-tooltip-en');

  if (egg && likeBtn) {
    const THANK_MESSAGES = [
      { zh: '感谢你的认可与支持！♥', en: 'Thank you for your support! ♥' },
      { zh: '收到一份鼓励，更有动力了！✨', en: 'Energy recharged! Thanks for the boost! ✨' },
      { zh: '谢谢！祝你今天也是 Bug-free 的一天 ✦', en: 'Thanks! Wishing you a bug-free day ✦' },
      { zh: '收到点赞！系统状态全绿 🚀', en: 'Like received! All systems operational 🚀' },
      { zh: '小吕干劲满满，继续潜心 coding 啦！☕', en: 'Fuel acquired! Lyu is heading back to code ☕' }
    ];
    let msgIndex = 0;
    let tooltipTimer = null;

    likeBtn.addEventListener('click', () => {
      likeBtn.classList.remove('popped');
      void likeBtn.offsetWidth;
      likeBtn.classList.add('popped');
      setTimeout(() => { likeBtn.classList.remove('popped'); }, 400);

      const item = THANK_MESSAGES[msgIndex % THANK_MESSAGES.length];
      msgIndex++;
      if (tooltipZh) tooltipZh.textContent = item.zh;
      if (tooltipEn) tooltipEn.textContent = item.en;
      announce(item.zh, item.en);

      egg.classList.add('show-tooltip');
      clearTimeout(tooltipTimer);
      tooltipTimer = setTimeout(() => {
        egg.classList.remove('show-tooltip');
      }, 2500);
    });
  }

  /* ---------- 6. 吸顶刊头状态回退（Firefox/Safari 等未支持 scroll-state 浏览器） ---------- */
  const mastWrap = document.querySelector('.mast-wrap');
  if (mastWrap && !(window.CSS && CSS.supports && CSS.supports('container-type', 'scroll-state'))) {
    let stuckQueued = false;
    function syncStuck() {
      stuckQueued = false;
      mastWrap.classList.toggle('is-stuck', window.scrollY > 4);
    }
    syncStuck();
    window.addEventListener('scroll', () => {
      if (stuckQueued) return;
      stuckQueued = true;
      requestAnimationFrame(syncStuck);
    }, { passive: true });
  }

  /* ---------- 7. 悬浮回到顶部按钮与焦点保护 ---------- */
  const backTop = document.getElementById('back-top');
  const mainRegion = document.querySelector('main');
  if (backTop) {
    let scrollQueued = false;
    function checkScroll() {
      scrollQueued = false;
      const shouldShow = window.scrollY > 420;
      const wasFocused = document.activeElement === backTop;
      backTop.classList.toggle('show', shouldShow);
      if (!shouldShow && wasFocused && mainRegion) {
        mainRegion.setAttribute('tabindex', '-1');
        mainRegion.focus({ preventScroll: true });
      }
    }
    window.addEventListener('scroll', () => {
      if (!scrollQueued) {
        scrollQueued = true;
        requestAnimationFrame(checkScroll);
      }
    }, { passive: true });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
    });
    backTop.addEventListener('focusout', (e) => {
      if (!backTop.classList.contains('show') && !e.relatedTarget && mainRegion) {
        mainRegion.setAttribute('tabindex', '-1');
        mainRegion.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- 8. 顶部栏目导航高亮跟踪（基于真实滚动位置 + aria-current + 页底兜底） ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((a) => {
      const isActive = a.getAttribute('href') === id;
      a.classList.toggle('active', isActive);
      if (isActive) {
        a.setAttribute('aria-current', 'location');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  if (navLinks.length && sections.length) {
    let spyQueued = false;
    function updateActiveNav() {
      spyQueued = false;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveNav('#' + sections[sections.length - 1].id);
        return;
      }
      if (window.scrollY < 160) {
        setActiveNav('');
        return;
      }
      const mast = document.querySelector('.mast');
      const headerH = mast ? mast.getBoundingClientRect().height : 76;
      const threshold = Math.max(headerH + 80, window.innerHeight * 0.25);
      let currentId = '';
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= threshold) {
          currentId = '#' + sections[i].id;
        }
      }
      setActiveNav(currentId);
    }

    updateActiveNav();
    window.addEventListener('scroll', () => {
      if (spyQueued) return;
      spyQueued = true;
      requestAnimationFrame(updateActiveNav);
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (spyQueued) return;
      spyQueued = true;
      requestAnimationFrame(updateActiveNav);
    }, { passive: true });
  }

  /* ---------- 9. GitHub 社区指标实时同步（同源快照优先 + 浏览器低优先级刷新） ---------- */
  function setStat(key, value) {
    if (value == null || value === '') return;
    document.querySelectorAll(`[data-stat="${key}"]`).forEach((el) => {
      el.textContent = value;
    });
  }

  function applyGitHubStats(data, isLive) {
    if (!data || !data.clawd) return;
    const { stars, mergedPrs, releases, releaseDownloads } = data.clawd;
    if (Number.isFinite(stars) && stars > 0) {
      latestClawdStars = stars;
      setStat('clawd-stars-exact', stars.toLocaleString('en-US'));
      setStat('clawd-stars-short', `${(Math.floor(stars / 100) / 10).toFixed(1)}k`);
      if (window.pixelCompanion && typeof window.pixelCompanion.setClawdStars === 'function') {
        window.pixelCompanion.setClawdStars(stars);
      }
    }
    if (Number.isFinite(mergedPrs) && mergedPrs > 0) {
      setStat('clawd-prs', String(mergedPrs));
    }
    if (Number.isFinite(releases) && releases > 0) {
      setStat('clawd-releases', String(releases));
    }
    if (Number.isFinite(releaseDownloads) && releaseDownloads > 0) {
      setStat('clawd-downloads-zh', `${(Math.floor(releaseDownloads / 1000) / 10).toFixed(1)}万+`);
      setStat('clawd-downloads-en', `${Math.floor(releaseDownloads / 1000)}k+`);
    }
    const xerjStars = data.xerj && Number(data.xerj.stars);
    if (Number.isFinite(xerjStars) && xerjStars > 0) {
      setStat('xerj-stars-short', `${(Math.floor(xerjStars / 100) / 10).toFixed(1)}k`);
    }
    if (data.updatedAt) {
      setStat('stats-updated', data.updatedAt);
    }
    if (isLive) {
      setStat('stats-source-zh', 'GitHub 实时同步');
      setStat('stats-source-en', 'Live via GitHub API');
    }
  }

  function fetchJsonLow(url, timeoutMs = 4500) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    return fetch(url, {
      priority: 'low',
      signal: ctrl ? ctrl.signal : undefined,
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  (async function syncLiveStats() {
    const CACHE_KEY = 'yoimiya_gh_live_v2';
    const CACHE_TTL = 30 * 60 * 1000;

    let base = await fetchJsonLow('./clawd-stats.json', 3000);
    if (base) applyGitHubStats(base, false);

    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.ts && Date.now() - cached.ts < CACHE_TTL && cached.data) {
          applyGitHubStats(cached.data, true);
          return;
        }
      }
    } catch (e) {}

    const [clawdMeta, releasesList, xerjMeta] = await Promise.all([
      fetchJsonLow('https://api.github.com/repos/rullerzhou-afk/clawd-on-desk'),
      fetchJsonLow('https://api.github.com/repos/rullerzhou-afk/clawd-on-desk/releases?per_page=100'),
      fetchJsonLow('https://api.github.com/repos/xerj-org/xerj')
    ]);

    const liveStars = clawdMeta && Number(clawdMeta.stargazers_count);
    const liveXerjStars = xerjMeta && Number(xerjMeta.stargazers_count);
    let liveReleases = null;
    let liveDownloads = null;
    if (Array.isArray(releasesList) && releasesList.length > 0 && releasesList.length < 100) {
      liveReleases = releasesList.length;
      liveDownloads = releasesList.reduce((sum, rel) => {
        if (!Array.isArray(rel.assets)) return sum;
        return sum + rel.assets.reduce((acc, a) => acc + Number(a.download_count || 0), 0);
      }, 0);
    }

    if (!Number.isFinite(liveStars) && !liveReleases && !Number.isFinite(liveXerjStars)) return;

    const merged = {
      updatedAt: new Date().toISOString().slice(0, 10),
      clawd: {
        stars: Number.isFinite(liveStars) ? liveStars : (base?.clawd?.stars ?? 0),
        mergedPrs: base?.clawd?.mergedPrs ?? 0,
        releases: liveReleases || (base?.clawd?.releases ?? 0),
        releaseDownloads: liveDownloads || (base?.clawd?.releaseDownloads ?? 0)
      },
      xerj: {
        stars: Number.isFinite(liveXerjStars) ? liveXerjStars : (base?.xerj?.stars ?? 0)
      }
    };

    applyGitHubStats(merged, true);
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: merged }));
    } catch (e) {}
  })();
})();
