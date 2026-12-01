// Lyu Bingrong (YOIMIYA66) Career Portal Scripts
// Literary Paper Magazine Layout & Dynamic Desk-Lamp Shadow Interaction

(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const PAGE_TITLES = {
    zh: '吕炳荣 · Lyu Bingrong | AI 系统与大模型安全评测求职主页',
    en: 'Lyu Bingrong (YOIMIYA66) | AI Systems & LLM Safety Evaluation Portfolio'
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
  const pixelCanvas = document.getElementById('pixel-canvas');
  if (pixelCanvas) {
    import('./pixel-companion.js').then(({ PixelCompanion }) => {
      window.pixelCompanion = new PixelCompanion(pixelCanvas);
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
  const likeCountEl = document.getElementById('like-count');
  const tooltipZh = document.getElementById('like-tooltip-zh');
  const tooltipEn = document.getElementById('like-tooltip-en');

  if (egg && likeBtn && likeCountEl) {
    let likes = 66;
    try {
      likes = parseInt(localStorage.getItem('yoimiya_likes') || '66', 10);
    } catch (e) {}
    likeCountEl.textContent = likes;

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
      likes++;
      try { localStorage.setItem('yoimiya_likes', String(likes)); } catch (e) {}
      likeCountEl.textContent = likes;

      likeBtn.classList.remove('popped');
      void likeBtn.offsetWidth;
      likeBtn.classList.add('popped');
      setTimeout(() => { likeBtn.classList.remove('popped'); }, 400);

      const item = THANK_MESSAGES[msgIndex % THANK_MESSAGES.length];
      msgIndex++;
      if (tooltipZh) tooltipZh.textContent = item.zh;
      if (tooltipEn) tooltipEn.textContent = item.en;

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
    const stuckObserver = new IntersectionObserver(
      ([entry]) => {
        mastWrap.classList.toggle('is-stuck', entry.intersectionRatio < 1);
      },
      { threshold: [1], rootMargin: '-1px 0px 0px 0px' }
    );
    stuckObserver.observe(mastWrap);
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

  /* ---------- 8. 顶部栏目导航高亮跟踪（含页底联系栏兜底） ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === id);
    });
  }

  if (navLinks.length && sections.length) {
    if ('IntersectionObserver' in window) {
      const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav('#' + entry.target.id);
          }
        });
      }, { rootMargin: '-18% 0px -65% 0px' });
      sections.forEach((sec) => navObserver.observe(sec));
    }

    let spyQueued = false;
    window.addEventListener('scroll', () => {
      if (spyQueued) return;
      spyQueued = true;
      requestAnimationFrame(() => {
        spyQueued = false;
        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
        if (nearBottom) {
          setActiveNav('#' + sections[sections.length - 1].id);
        } else if (window.scrollY < 160) {
          setActiveNav('');
        }
      });
    }, { passive: true });
  }
})();
