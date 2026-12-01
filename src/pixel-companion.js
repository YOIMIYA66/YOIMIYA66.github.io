// Lyu Bingrong (YOIMIYA66) Custom 16-bit Pixel Art Companion & Diorama (96x96)
// Likeness: textured short black crop hair, dark-top/silver-rim thin glasses,
// iconic charcoal-cream-terracotta tartan flannel shirt with collar, coding at workstation desk.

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
      '6.5K★',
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
        }, 125);
      } else {
        this.scheduleBlink();
      }
    }, 2400 + Math.random() * 3200);
  }

  hop() {
    this.hopVy = -2.1;
    this.isHappy = true;

    this.bubbleText = this.quotes[this.quoteIndex % this.quotes.length];
    this.quoteIndex++;
    this.bubbleTimer = 2.4;

    clearTimeout(this.happyTimer);
    this.happyTimer = setTimeout(() => {
      this.isHappy = false;
    }, 1400);

    const colors = ['#E06B2F', '#38BDF8', '#4ADE80', '#F59E0B', '#FDBA74', '#FDE047'];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 1.1 + Math.random() * 1.5;
      this.particles.push({
        x: 61 + (Math.random() - 0.5) * 6,
        y: 42,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.9,
        color: colors[i % colors.length],
        life: 1.0,
        decay: 0.032 + Math.random() * 0.02
      });
    }
  }

  update(dt) {
    const rect = this.canvas.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.44;
    const centerY = rect.top + rect.height * 0.42;
    const dx = this.mouseX - centerX;
    const dy = this.mouseY - centerY;

    this.lookX = dx > 45 ? 1 : (dx < -45 ? -1 : 0);
    this.lookY = dy > 35 ? 1 : (dy < -35 ? -1 : 0);

    if (this.hopY < 0 || this.hopVy !== 0) {
      this.hopY += this.hopVy;
      this.hopVy += 0.30;
      if (this.hopY < -4) {
        this.hopY = -4;
        this.hopVy = 0;
      }
      if (this.hopY >= 0) {
        this.hopY = 0;
        this.hopVy = 0;
      }
    }

    this.breathTimer += dt * 2.6;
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

    // Authentic 4-tone tartan flannel pattern (Charcoal + Cream White + Terracotta Orange)
    const plaidColor = (px, py) => {
      const gx = ((px % 6) + 6) % 6;
      const gy = ((py % 6) + 6) % 6;
      const isWhiteX = gx === 0;
      const isOrangeX = gx === 3;
      const isWhiteY = gy === 0;
      const isOrangeY = gy === 3;

      if (isOrangeX && isOrangeY) return '#B94514'; // rich burnt rust intersection
      if (isWhiteX && isWhiteY) return '#FAF8F3';   // bright cream intersection
      if (isOrangeX || isOrangeY) return (isWhiteX || isWhiteY) ? '#EE8B53' : '#DF6A2E';
      if (isWhiteX || isWhiteY) return (gx === 1 || gx === 5 || gy === 1 || gy === 5) ? '#E7E2D9' : '#D5CFC5';
      if (gx === 2 || gy === 2) return '#424854';   // mid charcoal weave
      return '#2C303A';                             // deep charcoal base
    };

    const fillPlaid = (x, y, w, h, offsetY = 0) => {
      for (let yy = 0; yy < h; yy++) {
        for (let xx = 0; xx < w; xx++) {
          pixel(x + xx, y + yy, plaidColor(x + xx, y + yy - offsetY));
        }
      }
    };

    const cx = 48;
    const cy = 48;
    const R = 43;
    const R2 = R * R;
    const groundY = 76;

    // --- 1. Authentic 16-bit Stepped Pixel Circle Aperture ---
    for (let y = 5; y <= 91; y++) {
      const dy = y - cy;
      const maxHalfW = Math.floor(Math.sqrt(Math.max(0, R2 - dy * dy)));
      if (maxHalfW <= 0) continue;

      const leftX = cx - maxHalfW;
      const rightX = cx + maxHalfW;
      const width = rightX - leftX + 1;

      if (y < groundY - 2) {
        rect(leftX, y, width, 1, '#EDE6D8');
      } else if (y < groundY) {
        rect(leftX, y, width, 1, '#DFD5C3'); // studio wall baseboard
      } else if (y === groundY) {
        rect(leftX, y, width, 1, '#1F1E1D'); // crisp horizon line
      } else {
        rect(leftX, y, width, 1, (y % 4 === 0) ? '#D1C2AA' : '#D9CCB6'); // subtle floor planks
      }

      pixel(leftX, y, '#1F1E1D');
      pixel(rightX, y, '#1F1E1D');
    }

    // Top & bottom cap outline pixels
    for (let dx = -2; dx <= 2; dx++) {
      pixel(cx + dx, 5, '#1F1E1D');
      pixel(cx + dx, 91, '#1F1E1D');
    }

    // Subtle twinkling pixel stars in upper backdrop
    const starBlink = Math.sin(this.starTick) > 0;
    if (starBlink) {
      pixel(22, 22, '#FFFDF8');
      pixel(23, 22, '#CBD5E1');
      pixel(72, 21, '#FFFDF8');
      pixel(71, 21, '#CBD5E1');
    } else {
      pixel(22, 22, '#B6AFA1');
      pixel(72, 21, '#B6AFA1');
    }

    const breath = Math.sin(this.breathTimer) > 0.45 ? 1 : 0;
    const curHop = Math.round(this.hopY);
    const bodyY = curHop - breath;

    // --- 2. Ground Shadows ---
    rect(24, 76, 17, 2, 'rgba(31, 30, 29, 0.22)');
    rect(42, 76, 11, 2, 'rgba(31, 30, 29, 0.22)');
    rect(57, 76, 7, 2, 'rgba(31, 30, 29, 0.22)');
    rect(75, 76, 7, 2, 'rgba(31, 30, 29, 0.22)');

    // --- 3. Ergonomic Office Chair ---
    // Backrest spine & mesh frame
    rect(23, 41 + bodyY, 6, 18, '#171C26');
    rect(24, 42 + bodyY, 4, 16, '#2A3343');
    pixel(25, 45 + bodyY, '#475569');
    pixel(25, 50 + bodyY, '#475569');
    pixel(25, 54 + bodyY, '#475569');
    rect(26, 56 + bodyY, 2, 4, '#0F172A');
    // Seat cushion
    rect(25, 59 + bodyY, 18, 4, '#1A202C');
    rect(26, 60 + bodyY, 16, 2, '#2D3748');
    // Gas lift & casters
    rect(32, 63, 3, 10, '#334155');
    pixel(33, 65, '#64748B');
    rect(26, 73, 15, 2, '#1E293B');
    rect(25, 74, 3, 2, '#0F172A');
    rect(39, 74, 3, 2, '#0F172A');

    // --- 4. Seated Developer Lower Body (Dark Indigo Jeans & Retro Sneakers) ---
    rect(29, 57 + bodyY, 16, 5, '#1E293B');
    rect(31, 58 + bodyY, 12, 2, '#334155');
    rect(41, 61 + bodyY, 6, 12, '#1E293B');
    rect(42, 62 + bodyY, 4, 10, '#334155');
    // White sneakers with terracotta stripe
    rect(42, 72, 10, 4, '#1A1D24');
    rect(43, 73, 8, 2, '#F8FAFC');
    rect(43, 75, 8, 1, '#94A3B8');
    rect(45, 73, 4, 1, '#DF6A2E');

    // --- 5. Workstation Desk & Hanging Sony Studio Headphones ---
    // Desk top (warm walnut)
    rect(49, 59, 34, 3, '#4A3425');
    rect(49, 59, 34, 1, '#8D6A52');
    rect(49, 61, 34, 1, '#2B1C13');
    // Desk legs
    rect(59, 62, 2, 14, '#2B3342');
    rect(58, 75, 4, 1, '#10141D');
    rect(77, 62, 3, 14, '#2B3342');
    rect(76, 75, 5, 1, '#10141D');

    // Sleek matte-black & champagne-gold over-ear headphones hanging on right desk hook
    rect(81, 61, 3, 1, '#64748B'); // desk hook
    rect(81, 62, 4, 2, '#222630'); // headband loop
    rect(80, 64, 5, 5, '#151821'); // earcup shell
    rect(81, 65, 3, 3, '#2B303D'); // earcup cushion highlight
    pixel(82, 66, '#D4AF37');      // iconic champagne-gold accent

    // --- 6. Torso: Authentic 4-Tone Charcoal / Cream / Terracotta Plaid Flannel Shirt ---
    rect(29, 44 + bodyY, 17, 15, '#151821'); // outer outline
    fillPlaid(30, 45 + bodyY, 15, 13, bodyY);

    // Central button placket with subtle dark matte buttons (like photo)
    rect(39, 46 + bodyY, 2, 12, '#353A45');
    pixel(39, 46 + bodyY, '#DF6A2E');
    pixel(40, 48 + bodyY, '#14161C'); // dark button 1
    pixel(40, 52 + bodyY, '#14161C'); // dark button 2
    pixel(40, 56 + bodyY, '#14161C'); // dark button 3

    // Folded plaid shirt collar around open v-neck
    rect(34, 44 + bodyY, 11, 2, '#151821');
    rect(35, 44 + bodyY, 3, 2, '#F3EFE8');
    pixel(36, 45 + bodyY, '#DF6A2E');
    rect(41, 44 + bodyY, 3, 2, '#F3EFE8');
    pixel(42, 45 + bodyY, '#DF6A2E');
    // Subtle skin triangle at open shirt collar
    rect(38, 44 + bodyY, 3, 2, '#E5BA9F');
    pixel(39, 46 + bodyY, '#F5D6C1');

    // Chest pocket detail on left front
    rect(31, 50 + bodyY, 5, 4, '#242832');
    fillPlaid(32, 51 + bodyY, 3, 2, bodyY + 1);
    rect(31, 50 + bodyY, 5, 1, '#F3EFE8');

    // --- 7. Head, Authentic Haircut, Features & Signature Half-Rim Wireframe Glasses ---
    const headY = bodyY;

    // Neck with clean chin shadow
    rect(36, 41 + headY, 7, 4, '#F5D6C1');
    rect(36, 41 + headY, 7, 1, '#D3A286'); // chin cast shadow
    pixel(36, 42 + headY, '#E1B296');
    pixel(42, 42 + headY, '#E1B296');

    // Ears (visible, natural proportions like photo)
    // Left ear
    rect(28, 32 + headY, 2, 5, '#1A1D24');
    rect(29, 33 + headY, 2, 3, '#F5D6C1');
    pixel(29, 34 + headY, '#DDA98C');
    // Right ear
    rect(49, 32 + headY, 2, 5, '#1A1D24');
    rect(48, 33 + headY, 2, 3, '#F5D6C1');
    pixel(49, 34 + headY, '#DDA98C');

    // Face contour (tapered natural oval silhouette matching photo)
    rect(30, 26 + headY, 19, 13, '#1A1D24');
    rect(31, 38 + headY, 17, 2, '#1A1D24');
    rect(33, 40 + headY, 13, 2, '#1A1D24');
    rect(35, 41 + headY, 9, 2, '#1A1D24');

    // Face base skin fill
    rect(31, 27 + headY, 17, 11, '#F5D6C1');
    rect(32, 38 + headY, 15, 2, '#F5D6C1');
    rect(34, 40 + headY, 11, 1, '#F5D6C1');
    rect(36, 41 + headY, 7, 1, '#E5B99E'); // subtle jaw shading

    // Subtle natural forehead/nose lighting & soft jawline definition
    rect(36, 29 + headY, 7, 1, '#FBE6D8');
    pixel(39, 35 + headY, '#FBE6D8'); // nose bridge highlight
    pixel(31, 37 + headY, '#E5B99E');
    pixel(47, 37 + headY, '#E5B99E');
    pixel(33, 39 + headY, '#E5B99E');
    pixel(45, 39 + headY, '#E5B99E');

    // Natural arched dark eyebrows (defined near bridge, tapering softly outward)
    rect(33, 30 + headY, 5, 1, '#1A1D24');
    pixel(32, 31 + headY, '#2C303A');
    pixel(34, 31 + headY, '#2C303A');
    rect(41, 30 + headY, 5, 1, '#1A1D24');
    pixel(46, 31 + headY, '#2C303A');
    pixel(44, 31 + headY, '#2C303A');

    // Clear expressive eyes behind thin lenses
    if (this.isBlinking) {
      rect(34, 34 + headY, 3, 1, '#1A1D24');
      rect(42, 34 + headY, 3, 1, '#1A1D24');
    } else if (this.isHappy) {
      pixel(33, 35 + headY, '#1A1D24');
      rect(34, 34 + headY, 2, 1, '#1A1D24');
      pixel(36, 35 + headY, '#1A1D24');

      pixel(42, 35 + headY, '#1A1D24');
      rect(43, 34 + headY, 2, 1, '#1A1D24');
      pixel(45, 35 + headY, '#1A1D24');
    } else {
      // Sclera
      rect(33, 33 + headY, 4, 2, '#FFFDF8');
      rect(42, 33 + headY, 4, 2, '#FFFDF8');
      // Subtle upper eyelid line
      rect(33, 33 + headY, 4, 1, '#2D303A');
      rect(42, 33 + headY, 4, 1, '#2D303A');
      // Iris & pupils tracking cursor smoothly
      const pxShift = this.lookX > 0 ? 1 : (this.lookX < 0 ? 0 : 1);
      const pyShift = this.lookY > 0 ? 1 : 0;
      rect(33 + pxShift, 33 + headY + pyShift, 2, 2, '#14171F');
      rect(42 + pxShift, 33 + headY + pyShift, 2, 2, '#14171F');
      // Crisp 1px catchlight
      pixel(33 + pxShift, 33 + headY + pyShift, '#FFFDF8');
      pixel(42 + pxShift, 33 + headY + pyShift, '#FFFDF8');
    }

    // Subtle nose tip shadow
    pixel(39, 36 + headY, '#DFB095');
    pixel(40, 36 + headY, '#E6BDA4');

    // Signature thin half-rim/wireframe glasses from photo:
    // Dark gunmetal upper browline + thin silver sides & bottom rims
    // Subtle translucent glass fill inside lenses
    rect(33, 33 + headY, 5, 4, 'rgba(219, 234, 254, 0.22)');
    rect(41, 33 + headY, 5, 4, 'rgba(219, 234, 254, 0.22)');
    // Top dark gunmetal rim
    rect(32, 32 + headY, 7, 1, '#2D323E');
    rect(41, 32 + headY, 7, 1, '#2D323E');
    // Silver bottom & vertical wire rims
    rect(32, 33 + headY, 1, 3, '#A9B6C4');
    rect(38, 33 + headY, 1, 3, '#A9B6C4');
    rect(33, 36 + headY, 5, 1, '#C2CDD9');
    rect(41, 33 + headY, 1, 3, '#A9B6C4');
    rect(47, 33 + headY, 1, 3, '#A9B6C4');
    rect(42, 36 + headY, 5, 1, '#C2CDD9');
    // Thin silver nose bridge & dark temple arms
    rect(39, 33 + headY, 2, 1, '#CBD5E1');
    rect(30, 33 + headY, 2, 1, '#3A404D');
    rect(47, 33 + headY, 2, 1, '#3A404D');
    // Lens corner glint
    pixel(33, 33 + headY, 'rgba(255, 255, 255, 0.85)');
    pixel(42, 33 + headY, 'rgba(255, 255, 255, 0.85)');

    // Calm composed mouth / cheerful smile on click
    if (this.isHappy) {
      rect(37, 38 + headY, 5, 3, '#1A1D24');
      rect(38, 39 + headY, 3, 2, '#D9665B');
      rect(38, 38 + headY, 3, 1, '#FFFDF8');
    } else {
      rect(37, 39 + headY, 5, 1, '#C88275');
      pixel(42, 38 + headY, '#D7988B');
      pixel(38, 40 + headY, '#DFB095'); // soft lower lip shadow
    }

    // Authentic textured short black crop hair (rounded + subtle natural fringe & crown tufts)
    rect(33, 21 + headY, 13, 2, '#14171F');
    rect(31, 22 + headY, 17, 3, '#14171F');
    rect(29, 24 + headY, 21, 5, '#14171F');
    // Subtle natural spiky crown texture (matches photo's crisp short crop)
    pixel(35, 20 + headY, '#14171F');
    pixel(39, 20 + headY, '#14171F');
    pixel(43, 20 + headY, '#14171F');
    pixel(32, 21 + headY, '#262B37');
    pixel(46, 21 + headY, '#262B37');
    // Clean tapered sides above ears
    rect(29, 28 + headY, 2, 4, '#14171F');
    rect(48, 28 + headY, 2, 4, '#14171F');
    pixel(30, 32 + headY, '#14171F');
    pixel(48, 32 + headY, '#14171F');
    // Feathered short bangs (natural textured edge, not chunky blocks)
    rect(31, 28 + headY, 2, 1, '#14171F');
    rect(34, 28 + headY, 3, 1, '#14171F');
    pixel(35, 29 + headY, '#14171F');
    rect(38, 28 + headY, 4, 1, '#14171F');
    pixel(40, 29 + headY, '#14171F');
    rect(43, 28 + headY, 3, 1, '#14171F');
    pixel(44, 29 + headY, '#14171F');
    pixel(47, 28 + headY, '#14171F');
    // Soft dark-graphite hair sheen highlights
    rect(35, 23 + headY, 6, 1, '#2D3342');
    rect(33, 25 + headY, 4, 1, '#252A36');
    rect(42, 24 + headY, 4, 1, '#252A36');

    // --- 8. Plaid Arm & Animated Typing Hands on Mechanical Keyboard ---
    rect(39, 50 + bodyY, 10, 5, '#151821');
    fillPlaid(40, 51 + bodyY, 8, 3, bodyY);
    // Rolled cuff
    rect(47, 52 + bodyY, 3, 3, '#F3EFE8');
    pixel(48, 53 + bodyY, '#DF6A2E');

    // Mechanical keyboard on desk
    rect(51, 57, 13, 3, '#1E293B');
    const typeTick = Math.floor(this.typeTimer) % 2;
    pixel(52, 57, '#DF6A2E'); // Terracotta ESC key
    pixel(54, 57, typeTick === 0 ? '#FFFFFF' : '#CBD5E1');
    pixel(56, 57, '#94A3B8');
    pixel(58, 57, typeTick === 1 ? '#FFFFFF' : '#CBD5E1');
    pixel(60, 57, '#94A3B8');
    pixel(62, 57, '#38BDF8');

    // Live tapping hands
    const leftHandY = 55 + bodyY + (typeTick === 0 ? 0 : 1);
    const rightHandY = 55 + bodyY + (typeTick === 1 ? 0 : 1);
    rect(50, leftHandY, 3, 2, '#F5D6C1');
    rect(55, rightHandY, 3, 2, '#F5D6C1');
    pixel(51, leftHandY, '#E1B296');
    pixel(56, rightHandY, '#E1B296');

    // --- 9. Workstation Monitor with Streaming Terminal ---
    rect(67, 57, 7, 2, '#334155');
    rect(69, 49, 3, 8, '#475569');

    rect(60, 29, 22, 20, '#0F172A');
    rect(61, 30, 20, 18, '#1E293B');
    rect(62, 31, 18, 16, '#020617');

    const codeTick = Math.floor(this.codeTimer) % 4;
    // Line 1: prompt + def eval_llm()
    pixel(63, 33, '#38BDF8');
    rect(65, 33, 4, 1, '#C084FC');
    rect(70, 33, 8, 1, '#38BDF8');
    // Line 2: safety checks
    rect(64, 35, 5, 1, '#4ADE80');
    pixel(70, 35, '#FDBA74');
    rect(72, 35, 6, 1, '#4ADE80');
    // Line 3: return score
    rect(64, 37, 4, 1, '#FBBF24');
    rect(69, 37, 7, 1, '#34D399');
    // Line 4: live animation line
    if (codeTick % 2 === 0) {
      rect(63, 39, 9, 1, '#38BDF8');
      pixel(73, 39, '#4ADE80');
    } else {
      rect(63, 39, 10, 1, '#F59E0B');
    }
    // Line 5: status OK
    rect(64, 41, 8, 1, '#34D399');
    rect(73, 41, 4, 1, '#60A5FA');

    if (Math.floor(this.codeTimer * 2) % 2 === 0) {
      pixel(63 + (codeTick % 5) * 3, 44, '#FDE047');
    }
    pixel(79, 47, '#10B981'); // power LED

    // Soft cyan monitor bounce glow on desk
    rect(56, 59, 20, 1, 'rgba(56, 189, 248, 0.32)');

    // --- 10. Steaming Terracotta Coffee Mug ---
    rect(76, 54, 4, 5, '#D97757');
    rect(76, 54, 4, 1, '#FAF9F5');
    rect(77, 54, 2, 1, '#FEF3C7');
    pixel(75, 55, '#B5593B');
    pixel(75, 56, '#B5593B');
    pixel(75, 57, '#B5593B');

    const steamWave = Math.sin(this.steamTick);
    const steamX = 77 + (steamWave > 0 ? 1 : 0);
    pixel(steamX, 52, 'rgba(250, 249, 245, 0.75)');
    pixel(77 + (steamWave < -0.2 ? -1 : 0), 50, 'rgba(250, 249, 245, 0.45)');
    pixel(steamX, 48, 'rgba(250, 249, 245, 0.25)');

    // --- 11. Interactive Speech Bubble with Crisp 4x5 Pixel Font ---
    const showBubble = (this.isHovered && !this.isHappy) || this.bubbleTimer > 0;
    const textToShow = this.bubbleTimer > 0 ? this.bubbleText : (this.isHovered ? 'IN FLOW' : '');
    if (showBubble && textToShow) {
      const GLYPHS_4X5 = {
        'A': [0b0110, 0b1001, 0b1111, 0b1001, 0b1001],
        'B': [0b1110, 0b1001, 0b1110, 0b1001, 0b1110],
        'C': [0b0111, 0b1000, 0b1000, 0b1000, 0b0111],
        'D': [0b1110, 0b1001, 0b1001, 0b1001, 0b1110],
        'E': [0b1111, 0b1000, 0b1110, 0b1000, 0b1111],
        'F': [0b1111, 0b1000, 0b1110, 0b1000, 0b1000],
        'G': [0b0111, 0b1000, 0b1011, 0b1001, 0b0111],
        'H': [0b1001, 0b1001, 0b1111, 0b1001, 0b1001],
        'I': [0b1110, 0b0100, 0b0100, 0b0100, 0b1110],
        'J': [0b0011, 0b0001, 0b0001, 0b1001, 0b0110],
        'K': [0b1001, 0b1010, 0b1100, 0b1010, 0b1001],
        'L': [0b1000, 0b1000, 0b1000, 0b1000, 0b1111],
        'M': [0b1001, 0b1111, 0b1111, 0b1001, 0b1001],
        'N': [0b1001, 0b1101, 0b1011, 0b1001, 0b1001],
        'O': [0b0110, 0b1001, 0b1001, 0b1001, 0b0110],
        'P': [0b1110, 0b1001, 0b1110, 0b1000, 0b1000],
        'Q': [0b0110, 0b1001, 0b1001, 0b1010, 0b0101],
        'R': [0b1110, 0b1001, 0b1110, 0b1010, 0b1001],
        'S': [0b0111, 0b1000, 0b0110, 0b0001, 0b1110],
        'T': [0b1111, 0b0100, 0b0100, 0b0100, 0b0100],
        'U': [0b1001, 0b1001, 0b1001, 0b1001, 0b0110],
        'V': [0b1001, 0b1001, 0b1001, 0b0110, 0b0110],
        'W': [0b1001, 0b1001, 0b1111, 0b1111, 0b1001],
        'X': [0b1001, 0b0110, 0b0110, 0b0110, 0b1001],
        'Y': [0b1001, 0b1001, 0b0110, 0b0100, 0b0100],
        'Z': [0b1111, 0b0010, 0b0100, 0b1000, 0b1111],
        '0': [0b0110, 0b1001, 0b1001, 0b1001, 0b0110],
        '1': [0b0100, 0b1100, 0b0100, 0b0100, 0b1110],
        '2': [0b1110, 0b0001, 0b0110, 0b1000, 0b1111],
        '3': [0b1110, 0b0001, 0b0110, 0b0001, 0b1110],
        '4': [0b1001, 0b1001, 0b1111, 0b0001, 0b0001],
        '5': [0b1111, 0b1000, 0b1110, 0b0001, 0b1110],
        '6': [0b0111, 0b1000, 0b1110, 0b1001, 0b0110],
        '7': [0b1111, 0b0001, 0b0010, 0b0100, 0b0100],
        '8': [0b0110, 0b1001, 0b0110, 0b1001, 0b0110],
        '9': [0b0110, 0b1001, 0b0111, 0b0001, 0b1110],
        '!': [0b0100, 0b0100, 0b0100, 0b0000, 0b0100],
        '.': [0b0000, 0b0000, 0b0000, 0b0000, 0b0100],
        '★': [0b0100, 0b1110, 0b0100, 0b1010, 0b0000],
        '✓': [0b0000, 0b0001, 0b0010, 0b1010, 0b0100],
        ' ': [0b0000, 0b0000, 0b0000, 0b0000, 0b0000]
      };
      const CHAR_W = { 'I': 3, '!': 2, '.': 2, '★': 3, ' ': 3 };

      const chars = Array.from(textToShow.toUpperCase());
      let totalTextW = 0;
      chars.forEach((ch, idx) => {
        totalTextW += (CHAR_W[ch] || 4) + (idx < chars.length - 1 ? 1 : 0);
      });

      const bubbleW = Math.max(26, totalTextW + 6);
      const bubbleX = Math.round(cx - bubbleW / 2);
      const bubbleY = 10;

      rect(bubbleX, bubbleY, bubbleW, 9, '#151821');
      rect(bubbleX + 1, bubbleY + 1, bubbleW - 2, 7, '#FFFDF8');
      // Bubble tail pointing to developer head
      rect(40, bubbleY + 9, 3, 1, '#151821');
      rect(40, bubbleY + 10, 2, 1, '#151821');

      let cursorX = bubbleX + Math.round((bubbleW - totalTextW) / 2);
      for (const ch of chars) {
        const rows = GLYPHS_4X5[ch] || GLYPHS_4X5[' '];
        const w = CHAR_W[ch] || 4;
        const color = (ch === '★' || ch === '✓') ? '#DF6A2E' : (ch === '!' ? '#2563EB' : '#151821');
        for (let r = 0; r < 5; r++) {
          const rowVal = rows[r];
          if ((rowVal & 0b1000) !== 0) pixel(cursorX, bubbleY + 2 + r, color);
          if ((rowVal & 0b0100) !== 0) pixel(cursorX + 1, bubbleY + 2 + r, color);
          if ((rowVal & 0b0010) !== 0) pixel(cursorX + 2, bubbleY + 2 + r, color);
          if ((rowVal & 0b0001) !== 0) pixel(cursorX + 3, bubbleY + 2 + r, color);
        }
        cursorX += w + 1;
      }
    }

    // --- 12. Click Particle Sparks ---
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
