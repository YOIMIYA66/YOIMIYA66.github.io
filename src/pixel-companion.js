// Lyu Bingrong (YOIMIYA66) Custom Pixel Art Companion & Diorama (80x80)
// Classic 16-bit Pixel Art: Developer in vibrant Orange-Cream-Charcoal Plaid Flannel Shirt,
// half-rim dark-top/silver glasses & Sony WH-1000XM headphones, actively coding at desk!

export class PixelCompanion {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.width = canvas.width;
    this.height = canvas.height;

    this.mouseX = window.innerWidth / 2;
    this.mouseY = window.innerHeight / 2;

    this.lookX = 0;
    this.lookY = 0;

    this.isBlinking = false;
    this.isHappy = false;
    this.isHovered = false;
    this.hopY = 0;
    this.hopVy = 0;

    this.breathTimer = 0;
    this.codeTimer = 0;
    this.typeTimer = 0;
    this.steamTick = 0;
    this.particles = [];
    this.bubbleText = 'IN FLOW';
    this.bubbleTimer = 0;
    this.quoteIndex = 0;
    this.starTick = 0;
    this.happyTimer = null;
    this.blinkOuterTimer = null;
    this.blinkInnerTimer = null;

    this.quotes = [
      'NO TOYS',
      'TRUTH✓',
      '6.9K★',
      'XERJ★',
      'EVAL AI',
      'READY!'
    ];

    this.bindEvents();
    this.scheduleBlink();

    this.isVisible = true;
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const wasVisible = this.isVisible;
          this.isVisible = entry.isIntersecting;
          if (this.isVisible && !wasVisible && !this.rafId) {
            this.lastTime = performance.now();
            this.rafId = requestAnimationFrame(this.animate);
          }
        });
      }, { threshold: 0.05 });
      this.observer.observe(this.canvas);
    }

    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  setClawdStars(stars) {
    if (!Number.isFinite(stars) || stars <= 0) return;
    this.quotes[2] = `${(Math.floor(stars / 100) / 10).toFixed(1)}K★`;
  }

  bindEvents() {
    this.onPointerMove = (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    };
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });

    const interactiveTarget = this.canvas.closest('#doll') || this.canvas;
    this.interactiveTarget = interactiveTarget;

    this.onClick = () => this.hop();
    this.onEnter = () => { this.isHovered = true; };
    this.onLeave = () => { this.isHovered = false; };

    interactiveTarget.addEventListener('click', this.onClick);
    interactiveTarget.addEventListener('mouseenter', this.onEnter);
    interactiveTarget.addEventListener('mouseleave', this.onLeave);
  }

  scheduleBlink() {
    this.blinkOuterTimer = setTimeout(() => {
      if (!this.isHappy) {
        this.isBlinking = true;
        this.blinkInnerTimer = setTimeout(() => {
          this.isBlinking = false;
          this.scheduleBlink();
        }, 130);
      } else {
        this.scheduleBlink();
      }
    }, 2200 + Math.random() * 3200);
  }

  hop() {
    this.hopVy = -1.8;
    this.isHappy = true;

    this.bubbleText = this.quotes[this.quoteIndex % this.quotes.length];
    this.quoteIndex++;
    this.bubbleTimer = 2.4;

    clearTimeout(this.happyTimer);
    this.happyTimer = setTimeout(() => {
      this.isHappy = false;
    }, 1400);

    const colors = ['#EA580C', '#38BDF8', '#4ADE80', '#F59E0B', '#FDBA74', '#FDE047'];
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 1.0 + Math.random() * 1.4;
      this.particles.push({
        x: 52 + (Math.random() - 0.5) * 6,
        y: 35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        color: colors[i % colors.length],
        life: 1.0,
        decay: 0.035 + Math.random() * 0.02
      });
    }
  }

  update(dt) {
    const rect = this.canvas.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.45;
    const dx = this.mouseX - centerX;
    const dy = this.mouseY - centerY;

    this.lookX = dx > 50 ? 1 : (dx < -50 ? -1 : 0);
    this.lookY = dy > 35 ? 1 : (dy < -35 ? -1 : 0);

    if (this.hopY < 0 || this.hopVy !== 0) {
      this.hopY += this.hopVy;
      this.hopVy += 0.28;
      if (this.hopY < -3.5) {
        this.hopY = -3.5;
        this.hopVy = 0;
      }
      if (this.hopY >= 0) {
        this.hopY = 0;
        this.hopVy = 0;
      }
    }

    this.breathTimer += dt * 2.8;
    this.codeTimer += dt * 7.0;
    this.typeTimer += dt * (this.isHappy ? 22.0 : 9.5);
    this.steamTick += dt * 3.2;
    this.starTick += dt * 2.0;
    if (this.bubbleTimer > 0) {
      this.bubbleTimer -= dt;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const rect = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };
    const pixel = (x, y, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    };

    const cx = 40;
    const cy = 40;
    const R = 36;
    const R2 = R * R;
    const groundY = 63;

    // --- 1. Authentic 16-bit Stepped Pixel Circle Background ---
    for (let y = 4; y <= 76; y++) {
      const dy = y - cy;
      const maxHalfW = Math.floor(Math.sqrt(Math.max(0, R2 - dy * dy)));
      if (maxHalfW <= 0) continue;

      const leftX = cx - maxHalfW;
      const rightX = cx + maxHalfW;
      const width = rightX - leftX + 1;

      if (y < groundY) {
        rect(leftX, y, width, 1, '#E9E2D4');
      } else if (y === groundY) {
        rect(leftX, y, width, 1, '#1F1E1D');
      } else {
        rect(leftX, y, width, 1, '#DCCFB9');
      }

      pixel(leftX, y, '#1F1E1D');
      pixel(rightX, y, '#1F1E1D');
    }

    pixel(cx, 4, '#1F1E1D');
    pixel(cx - 1, 4, '#1F1E1D');
    pixel(cx + 1, 4, '#1F1E1D');
    pixel(cx, 76, '#1F1E1D');
    pixel(cx - 1, 76, '#1F1E1D');
    pixel(cx + 1, 76, '#1F1E1D');

    // Subtle twinkling 16-bit sky stars inside aperture
    const starBlink = Math.sin(this.starTick) > 0;
    if (starBlink) {
      pixel(20, 16, '#FFFDF8');
      pixel(21, 16, '#E2E8F0');
      pixel(58, 18, '#FFFDF8');
      pixel(57, 18, '#E2E8F0');
    } else {
      pixel(20, 16, '#94A3B8');
      pixel(58, 18, '#94A3B8');
    }

    const breath = Math.sin(this.breathTimer) > 0.45 ? 1 : 0;
    const curHop = Math.round(this.hopY);
    const bodyY = curHop - breath;

    // --- 2. Ground Hatch Shadows ---
    rect(22, 63, 14, 2, 'rgba(31, 30, 29, 0.22)');
    rect(36, 63, 9, 2, 'rgba(31, 30, 29, 0.22)');
    rect(52, 63, 6, 2, 'rgba(31, 30, 29, 0.22)');
    rect(64, 63, 6, 2, 'rgba(31, 30, 29, 0.22)');

    // --- 3. Ergonomic Office Chair ---
    rect(21, 28 + bodyY, 5, 4, '#151922');
    rect(22, 29 + bodyY, 3, 2, '#2D3748');
    rect(23, 32 + bodyY, 2, 17, '#0F172A');
    rect(20, 34 + bodyY, 5, 14, '#1E2430');
    rect(21, 35 + bodyY, 3, 12, '#2D3748');
    pixel(22, 37 + bodyY, '#475569');
    pixel(22, 42 + bodyY, '#475569');
    rect(22, 49 + bodyY, 15, 3, '#1E2430');
    rect(23, 50 + bodyY, 13, 1, '#2D3748');
    rect(28, 52, 3, 9, '#334155');
    pixel(29, 54, '#64748B');
    rect(23, 60, 13, 2, '#1E293B');
    rect(22, 61, 3, 2, '#0F172A');
    rect(34, 61, 3, 2, '#0F172A');

    // --- 4. Seated Developer: Lower Body & Jeans ---
    rect(25, 47 + bodyY, 13, 5, '#1E293B');
    rect(27, 48 + bodyY, 9, 2, '#334155');
    pixel(31, 49 + bodyY, '#475569');
    rect(35, 52 + bodyY, 6, 9, '#1E293B');
    rect(36, 53 + bodyY, 4, 7, '#334155');
    // Retro Programmer Sneakers
    rect(36, 60, 8, 3, '#F8FAFC');
    rect(36, 62, 8, 1, '#94A3B8');
    rect(38, 60, 4, 1, '#EA580C');
    pixel(43, 61, '#CBD5E1');

    // --- 5. Developer Workstation Desk ---
    rect(42, 49, 27, 3, '#4A3425');
    rect(42, 49, 27, 1, '#8D6E63');
    rect(42, 51, 27, 1, '#2E1F16');
    rect(54, 52, 2, 11, '#2D3748');
    rect(53, 62, 4, 1, '#10141D');
    rect(65, 52, 3, 11, '#2D3748');
    rect(64, 62, 5, 1, '#10141D');

    // --- 6. Developer Torso: Vibrant Orange Plaid Flannel with Cream & Charcoal Accent Checks ---
    rect(26, 35 + bodyY, 13, 13, '#10141D'); // Outer outline
    rect(27, 36 + bodyY, 11, 11, '#EA580C'); // Signature bright warm orange base

    // Deep charcoal-russet plaid lines (echoing photo's orange-charcoal-white tartan while keeping bright pop)
    rect(29, 36 + bodyY, 1, 11, '#3B2F2F');
    rect(34, 36 + bodyY, 1, 11, '#2B2F3A'); // Central button placket
    rect(27, 38 + bodyY, 11, 1, '#3B2F2F');
    rect(27, 42 + bodyY, 11, 1, '#3B2F2F');
    rect(27, 45 + bodyY, 11, 1, '#3B2F2F');

    // Crisp off-white / warm cream accent check lines
    rect(31, 36 + bodyY, 1, 11, '#FAF4EB');
    rect(36, 36 + bodyY, 1, 11, '#FED7AA');
    rect(27, 40 + bodyY, 11, 1, '#FAF4EB');
    rect(27, 44 + bodyY, 11, 1, '#FDBA74');

    // Plaid intersections
    pixel(29, 38 + bodyY, '#1F1E1D');
    pixel(29, 42 + bodyY, '#1F1E1D');
    pixel(29, 45 + bodyY, '#1F1E1D');
    pixel(34, 38 + bodyY, '#151821');
    pixel(34, 42 + bodyY, '#151821');
    pixel(34, 45 + bodyY, '#151821');
    pixel(31, 40 + bodyY, '#FFFDF8');

    // Crisp folded collar points & open neckline
    rect(32, 35 + bodyY, 4, 2, '#1E293B');
    pixel(31, 35 + bodyY, '#FAF4EB');
    pixel(36, 35 + bodyY, '#FAF4EB');
    pixel(33, 36 + bodyY, '#334155');

    // Subtle dark matte shirt buttons (matching photo)
    pixel(34, 39 + bodyY, '#FFFDF8');
    pixel(34, 43 + bodyY, '#FFFDF8');

    // Plaid chest pocket
    rect(27, 40 + bodyY, 3, 3, '#C2410C');
    pixel(28, 40 + bodyY, '#FAF4EB');

    // --- 7. Head, Face, Hair, Half-Rim Glasses & Sony Headphones ---
    const headY = bodyY;
    rect(32, 33 + headY, 5, 3, '#F5AF8B');

    // Face contour (exact original adorable proportions)
    rect(28, 19 + headY, 16, 15, '#151821');
    rect(29, 20 + headY, 14, 13, '#FCD5B5');
    rect(30, 19 + headY, 12, 15, '#FCD5B5');
    rect(32, 32 + headY, 8, 1, '#F6B28B');

    // Soft natural blush (toned gently for clean warm look)
    rect(29, 29 + headY, 2, 1, '#F5A59C');
    rect(41, 29 + headY, 2, 1, '#F5A59C');

    // Clean defined dark eyebrows
    rect(31, 22 + headY, 4, 1, '#151821');
    pixel(31, 23 + headY, '#2A2E39');
    rect(37, 22 + headY, 4, 1, '#151821');
    pixel(40, 23 + headY, '#2A2E39');

    // Eyes behind glasses (cleanly framed inside 3x3 clear lens openings)
    if (this.isBlinking) {
      rect(31, 26 + headY, 3, 1, '#151821');
      rect(38, 26 + headY, 3, 1, '#151821');
    } else if (this.isHappy) {
      pixel(31, 27 + headY, '#151821');
      pixel(32, 26 + headY, '#151821');
      pixel(33, 27 + headY, '#151821');

      pixel(38, 27 + headY, '#151821');
      pixel(39, 26 + headY, '#151821');
      pixel(40, 27 + headY, '#151821');
    } else {
      rect(31, 25 + headY, 3, 3, '#FFFDF8');
      rect(38, 25 + headY, 3, 3, '#FFFDF8');

      const pxOffset = this.lookX < 0 ? 0 : 1;
      const pyOffset = this.lookY > 0 ? 1 : 0;
      const pxL = 31 + pxOffset;
      const pxR = 38 + pxOffset;
      const py = 25 + headY + pyOffset;

      rect(pxL, py, 2, 2, '#151821');
      rect(pxR, py, 2, 2, '#151821');
      pixel(pxL, py, '#FFFDF8');
      pixel(pxR, py, '#FFFDF8');
    }

    // Hollow Wireframe Glasses: dark gunmetal upper browline + thin silver rims + translucent glass
    rect(31, 25 + headY, 3, 3, 'rgba(186, 230, 253, 0.22)');
    rect(38, 25 + headY, 3, 3, 'rgba(186, 230, 253, 0.22)');
    // Top dark browline
    rect(30, 24 + headY, 5, 1, '#334155');
    rect(37, 24 + headY, 5, 1, '#334155');
    // Left, right & bottom thin silver rims
    rect(30, 25 + headY, 1, 4, '#94A3B8');
    rect(34, 25 + headY, 1, 4, '#94A3B8');
    rect(31, 28 + headY, 3, 1, '#94A3B8');
    rect(37, 25 + headY, 1, 4, '#94A3B8');
    rect(41, 25 + headY, 1, 4, '#94A3B8');
    rect(38, 28 + headY, 3, 1, '#94A3B8');
    // Silver bridge & subtle specular glint
    rect(35, 26 + headY, 2, 1, '#CBD5E1');
    pixel(31, 25 + headY, 'rgba(255, 255, 255, 0.7)');
    pixel(38, 25 + headY, 'rgba(255, 255, 255, 0.7)');

    // Warm Focused Smile
    if (this.isHappy) {
      rect(33, 29 + headY, 5, 3, '#151821');
      rect(34, 30 + headY, 3, 2, '#EF4444');
      pixel(35, 30 + headY, '#FFFDF8');
    } else {
      rect(34, 30 + headY, 3, 1, '#B94A3E');
      pixel(36, 29 + headY, '#B94A3E');
    }

    // Neat Short Haircut with lighter feathered fringe
    rect(27, 15 + headY, 18, 4, '#151821');
    rect(29, 13 + headY, 14, 3, '#151821');
    rect(32, 12 + headY, 8, 2, '#151821');
    rect(27, 19 + headY, 2, 5, '#151821'); // Left sideburn
    rect(43, 19 + headY, 2, 5, '#151821'); // Right sideburn
    rect(32, 14 + headY, 7, 2, '#2D3748'); // Crown highlight
    // Lighter natural textured fringe
    rect(29, 19 + headY, 4, 1, '#151821');
    pixel(31, 20 + headY, '#151821');
    rect(34, 19 + headY, 4, 1, '#151821');
    pixel(36, 20 + headY, '#151821');
    rect(39, 19 + headY, 4, 1, '#151821');

    // --- Sony Flagship Over-Ear Studio Headphones (Original Iconic Signature!) ---
    rect(30, 10 + headY, 12, 2, '#23262F');
    rect(32, 9 + headY, 8, 1, '#151821');
    rect(31, 10 + headY, 10, 1, '#474D5C');

    rect(26, 12 + headY, 3, 6, '#181B22');
    pixel(27, 13 + headY, '#717888');
    rect(43, 12 + headY, 3, 6, '#181B22');
    pixel(44, 13 + headY, '#717888');

    rect(24, 18 + headY, 3, 9, '#151821');
    rect(25, 18 + headY, 3, 9, '#22252E');
    rect(26, 19 + headY, 2, 7, '#2F3441');
    pixel(26, 22 + headY, '#D4AF37');

    rect(45, 18 + headY, 3, 9, '#151821');
    rect(44, 18 + headY, 3, 9, '#22252E');
    rect(44, 19 + headY, 2, 7, '#2F3441');
    pixel(45, 22 + headY, '#D4AF37');

    // --- 8. Arms & Keyboard Typing ---
    rect(34, 41 + bodyY, 7, 4, '#10141D');
    rect(35, 41 + bodyY, 6, 4, '#EA580C');
    pixel(37, 41 + bodyY, '#3B2F2F');
    pixel(39, 42 + bodyY, '#FAF4EB');
    pixel(36, 43 + bodyY, '#3B2F2F');

    rect(40, 44 + bodyY, 3, 3, '#C2410C');
    pixel(41, 44 + bodyY, '#FAF4EB');

    rect(44, 48, 10, 3, '#1E293B');
    const typeTick = Math.floor(this.typeTimer) % 2;
    pixel(44, 48, '#EA580C');
    pixel(46, 48, typeTick === 0 ? '#FFFFFF' : '#CBD5E1');
    pixel(48, 48, '#94A3B8');
    pixel(50, 48, typeTick === 1 ? '#FFFFFF' : '#CBD5E1');
    pixel(52, 48, '#38BDF8');

    const leftHandY = 46 + bodyY + (typeTick === 0 ? 0 : 1);
    const rightHandY = 46 + bodyY + (typeTick === 1 ? 0 : 1);
    rect(43, leftHandY, 3, 2, '#FCD5B5');
    rect(47, rightHandY, 3, 2, '#FCD5B5');
    pixel(44, leftHandY, '#F6B28B');
    pixel(48, rightHandY, '#F6B28B');

    // --- 9. Workstation Coding Monitor with Live Terminal ---
    rect(56, 47, 6, 2, '#334155');
    rect(58, 41, 2, 6, '#475569');

    rect(52, 24, 18, 17, '#0F172A');
    rect(53, 25, 16, 15, '#1E293B');
    rect(54, 26, 14, 13, '#020617');

    const codeTick = Math.floor(this.codeTimer) % 4;
    pixel(55, 27, '#38BDF8');
    rect(57, 27, 3, 1, '#C084FC');
    rect(61, 27, 6, 1, '#38BDF8');

    rect(55, 29, 4, 1, '#4ADE80');
    pixel(60, 29, '#FED7AA');
    rect(62, 29, 5, 1, '#4ADE80');

    rect(56, 31, 4, 1, '#FBBF24');
    rect(61, 31, 5, 1, '#34D399');

    if (codeTick % 2 === 0) {
      rect(55, 33, 7, 1, '#38BDF8');
      pixel(63, 33, '#4ADE80');
    } else {
      rect(55, 33, 8, 1, '#F59E0B');
    }

    rect(56, 35, 7, 1, '#34D399');

    if (Math.floor(this.codeTimer * 2) % 2 === 0) {
      pixel(55 + (codeTick % 5) * 2, 37, '#FDE047');
    }
    pixel(68, 40, '#10B981');

    rect(50, 49, 16, 1, 'rgba(56, 189, 248, 0.35)');
    pixel(46, 47, 'rgba(56, 189, 248, 0.25)');
    pixel(48, 47, 'rgba(56, 189, 248, 0.25)');

    // --- 10. Warm Steaming Coffee Mug ---
    rect(65, 45, 3, 4, '#D97757');
    rect(65, 45, 3, 1, '#FAF9F5');
    pixel(66, 45, '#FEF3C7');
    pixel(64, 46, '#B5593B');
    pixel(64, 47, '#B5593B');

    const steamWave = Math.sin(this.steamTick);
    const steamX = 66 + (steamWave > 0 ? 1 : 0);
    pixel(steamX, 43, 'rgba(250, 249, 245, 0.7)');
    pixel(66 + (steamWave < -0.2 ? -1 : 0), 41, 'rgba(250, 249, 245, 0.45)');
    pixel(steamX, 39, 'rgba(250, 249, 245, 0.25)');

    // --- 11. Interactive Speech Bubble (Compact 3x5 with Crisp 4x5 for N/M/W) ---
    const showBubble = (this.isHovered && !this.isHappy) || this.bubbleTimer > 0;
    const textToShow = this.bubbleTimer > 0 ? this.bubbleText : (this.isHovered ? 'IN FLOW' : '');
    if (showBubble && textToShow) {
      const GLYPHS = {
        'A': [0b111, 0b101, 0b111, 0b101, 0b101],
        'B': [0b110, 0b101, 0b110, 0b101, 0b110],
        'C': [0b111, 0b100, 0b100, 0b100, 0b111],
        'D': [0b110, 0b101, 0b101, 0b101, 0b110],
        'E': [0b111, 0b100, 0b110, 0b100, 0b111],
        'F': [0b111, 0b100, 0b110, 0b100, 0b100],
        'G': [0b111, 0b100, 0b101, 0b101, 0b111],
        'H': [0b101, 0b101, 0b111, 0b101, 0b101],
        'I': [0b111, 0b010, 0b010, 0b010, 0b111],
        'J': [0b001, 0b001, 0b001, 0b101, 0b111],
        'K': [0b101, 0b110, 0b100, 0b110, 0b101],
        'L': [0b100, 0b100, 0b100, 0b100, 0b111],
        'M': [0b1001, 0b1111, 0b1111, 0b1001, 0b1001],
        'N': [0b1001, 0b1101, 0b1011, 0b1001, 0b1001],
        'O': [0b111, 0b101, 0b101, 0b101, 0b111],
        'P': [0b111, 0b101, 0b111, 0b100, 0b100],
        'Q': [0b111, 0b101, 0b101, 0b111, 0b001],
        'R': [0b110, 0b101, 0b110, 0b101, 0b101],
        'S': [0b111, 0b100, 0b111, 0b001, 0b111],
        'T': [0b111, 0b010, 0b010, 0b010, 0b010],
        'U': [0b101, 0b101, 0b101, 0b101, 0b111],
        'V': [0b101, 0b101, 0b101, 0b101, 0b010],
        'W': [0b1001, 0b1001, 0b1111, 0b1111, 0b1001],
        'X': [0b101, 0b101, 0b010, 0b101, 0b101],
        'Y': [0b101, 0b101, 0b010, 0b010, 0b010],
        'Z': [0b111, 0b001, 0b010, 0b100, 0b111],
        '0': [0b111, 0b101, 0b101, 0b101, 0b111],
        '1': [0b010, 0b110, 0b010, 0b010, 0b111],
        '2': [0b111, 0b001, 0b111, 0b100, 0b111],
        '3': [0b111, 0b001, 0b111, 0b001, 0b111],
        '4': [0b101, 0b101, 0b111, 0b001, 0b001],
        '5': [0b111, 0b100, 0b111, 0b001, 0b111],
        '6': [0b111, 0b100, 0b111, 0b101, 0b111],
        '7': [0b111, 0b001, 0b010, 0b010, 0b010],
        '8': [0b111, 0b101, 0b111, 0b101, 0b111],
        '9': [0b111, 0b101, 0b111, 0b001, 0b111],
        '!': [0b010, 0b010, 0b010, 0b000, 0b010],
        '.': [0b000, 0b000, 0b000, 0b000, 0b010],
        '★': [0b010, 0b111, 0b010, 0b101, 0b000],
        '✓': [0b000, 0b001, 0b001, 0b101, 0b010],
        ' ': [0b000, 0b000, 0b000, 0b000, 0b000]
      };
      const WIDE_CHARS = new Set(['M', 'N', 'W']);

      const chars = Array.from(textToShow.toUpperCase());
      let totalTextW = 0;
      chars.forEach((ch, idx) => {
        const w = WIDE_CHARS.has(ch) ? 4 : (ch === ' ' ? 2 : 3);
        totalTextW += w + (idx < chars.length - 1 ? 1 : 0);
      });

      const bubbleW = Math.max(24, totalTextW + 6);
      const bubbleX = Math.round(cx - bubbleW / 2);
      const bubbleY = 10;

      rect(bubbleX, bubbleY, bubbleW, 9, '#151821');
      rect(bubbleX + 1, bubbleY + 1, bubbleW - 2, 7, '#FFFDF8');
      rect(39, bubbleY + 9, 3, 1, '#151821');
      rect(40, bubbleY + 10, 2, 1, '#151821');

      let cursorX = bubbleX + Math.round((bubbleW - totalTextW) / 2);
      for (const ch of chars) {
        const rows = GLYPHS[ch] || GLYPHS[' '];
        const isWide = WIDE_CHARS.has(ch);
        const w = isWide ? 4 : (ch === ' ' ? 2 : 3);
        const color = (ch === '★' || ch === '✓') ? '#EA580C' : (ch === '!' ? '#2563EB' : '#151821');
        for (let r = 0; r < 5; r++) {
          const rowVal = rows[r];
          if (isWide) {
            if ((rowVal & 0b1000) !== 0) pixel(cursorX, bubbleY + 2 + r, color);
            if ((rowVal & 0b0100) !== 0) pixel(cursorX + 1, bubbleY + 2 + r, color);
            if ((rowVal & 0b0010) !== 0) pixel(cursorX + 2, bubbleY + 2 + r, color);
            if ((rowVal & 0b0001) !== 0) pixel(cursorX + 3, bubbleY + 2 + r, color);
          } else {
            if ((rowVal & 0b100) !== 0) pixel(cursorX, bubbleY + 2 + r, color);
            if ((rowVal & 0b010) !== 0) pixel(cursorX + 1, bubbleY + 2 + r, color);
            if ((rowVal & 0b001) !== 0) pixel(cursorX + 2, bubbleY + 2 + r, color);
          }
        }
        cursorX += w + 1;
      }
    }

    // --- 12. Particle Sparks on Click ---
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life);
      ctx.globalAlpha = alpha;
      pixel(p.x, p.y, p.color);
      pixel(p.x - 1, p.y, p.color);
      pixel(p.x + 1, p.y, p.color);
      pixel(p.x, p.y - 1, p.color);
      pixel(p.x, p.y + 1, p.color);
    }
    ctx.globalAlpha = 1.0;
  }

  animate(currentTime) {
    if (!this.isVisible) {
      this.rafId = null;
      return;
    }
    const dt = Math.min(0.1, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;

    this.update(dt);
    this.draw();

    this.rafId = requestAnimationFrame(this.animate);
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.observer) this.observer.disconnect();
    clearTimeout(this.happyTimer);
    clearTimeout(this.blinkOuterTimer);
    clearTimeout(this.blinkInnerTimer);
    window.removeEventListener('pointermove', this.onPointerMove);
    if (this.interactiveTarget) {
      this.interactiveTarget.removeEventListener('click', this.onClick);
      this.interactiveTarget.removeEventListener('mouseenter', this.onEnter);
      this.interactiveTarget.removeEventListener('mouseleave', this.onLeave);
    }
  }
}
