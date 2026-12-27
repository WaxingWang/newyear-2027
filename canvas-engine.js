/**
 * Dual-mode Retina Canvas Engine:
 * 1) 2026 Phase: Earth Online Cyber HUD Grid, telemetry particles, neon digital fireworks
 * 2) Midnight Transition: Cyber overload -> Makoto Shinkai splitting dual-tail comet -> Starburst bloom
 * 3) 2027 Phase: Makoto Shinkai twilight-to-starry sky, glowing rim-lit cumulus clouds,
 *    shooting stars, shimmering horizon water, drifting cherry-snow petals, physics fireworks
 */

export class SkyCanvasEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.phase = '2026'; // '2026' | 'transition' | '2027'
    this.paused = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;

    // Transition animation clock (0 -> 3.8s)
    this.transTime = 0;
    this.transActive = false;
    this.transCometBurstFired = false;

    // Scene entities
    this.stars = [];
    this.shootingStars = [];
    this.clouds = [];
    this.petals = [];
    this.cyberNodes = [];
    this.rockets = [];
    this.particles = [];
    this.sparkles = [];
    this.skyFlash = 0;
    this.autoFireworkTimer = 0;
    this.shootingStarTimer = 1.6;
    this.parallaxX = 0;
    this.parallaxY = 0;

    this.resize();
    this.initScene();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect.width));
    this.height = Math.max(480, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.initClouds();
  }

  initScene() {
    // Twinkling stars
    this.stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.76,
      r: 0.5 + Math.random() * 1.7,
      phase: Math.random() * Math.PI * 2,
      speed: 1.0 + Math.random() * 2.4,
      hue: Math.random() < 0.25 ? '#ffe7b8' : Math.random() < 0.5 ? '#c7e8ff' : '#ffffff',
    }));

    // Floating cyber telemetry particles for 2026
    const labels = ['2026', 'SDU', '100%', 'EXP+', 'SYNC', '0x27', '★'];
    this.cyberNodes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: -(0.015 + Math.random() * 0.03),
      size: 1.5 + Math.random() * 2.5,
      alpha: 0.25 + Math.random() * 0.45,
      label: i % 4 === 0 ? labels[i % labels.length] : null,
      color: i % 3 === 0 ? '#57f2ff' : i % 3 === 1 ? '#a78bfa' : '#f472b6',
    }));

    // Drifting sakura-snow petals & golden dust for 2027
    this.petals = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.012 - Math.random() * 0.022,
      vy: 0.02 + Math.random() * 0.035,
      size: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.2,
      swayPhase: Math.random() * Math.PI * 2,
      type: i % 3 === 0 ? 'gold' : 'petal',
    }));

    this.initClouds();
  }

  initClouds() {
    // Painterly Shinkai cumulus puffs layered across lower-mid sky
    const w = this.width;
    const h = this.height;
    this.clouds = [];
    const layers = [
      { yBase: h * 0.66, count: 6, speed: 5, scale: 1.05, alpha: 0.55 },
      { yBase: h * 0.74, count: 7, speed: 9, scale: 1.25, alpha: 0.72 },
    ];
    for (const layer of layers) {
      for (let i = 0; i < layer.count; i++) {
        const cx = (w / layer.count) * i + Math.random() * 60;
        const puffs = Array.from({ length: 5 }, (_, p) => ({
          ox: (p - 2) * 32 * layer.scale + (Math.random() - 0.5) * 18,
          oy: (Math.random() - 0.5) * 22 - (p === 2 ? 16 : 0),
          rx: (34 + Math.random() * 26) * layer.scale,
          ry: (22 + Math.random() * 16) * layer.scale,
        }));
        this.clouds.push({
          x: cx,
          y: layer.yBase + (Math.random() - 0.5) * 26,
          speed: layer.speed,
          alpha: layer.alpha,
          puffs,
        });
      }
    }
  }

  setParallax(nx, ny) {
    this.parallaxX = Math.max(-1, Math.min(1, nx));
    this.parallaxY = Math.max(-1, Math.min(1, ny));
  }

  setPhase(phase) {
    this.phase = phase;
    if (phase === 'transition') {
      this.transActive = true;
      this.transTime = 0;
      this.transCometBurstFired = false;
    } else {
      this.transActive = false;
    }
  }

  setPaused(paused) {
    this.paused = paused;
    if (!paused && !this.rafId) {
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /** Launch firework toward (tx, ty) */
  launchFirework(tx, ty, options = {}) {
    const x = tx ?? this.width * (0.18 + Math.random() * 0.64);
    const y = ty ?? this.height * (0.14 + Math.random() * 0.34);
    const isCyber = options.isCyber ?? (this.phase === '2026');
    const style = options.style ?? (isCyber ? 'cyber' : ['peony', 'willow', 'ring', 'heart'][Math.floor(Math.random() * 4)]);
    const startX = x + (Math.random() - 0.5) * 60;
    const startY = this.height + 10;

    if (options.instant) {
      this.explodeFirework(x, y, style, isCyber);
      return;
    }

    this.rockets.push({
      x: startX,
      y: startY,
      tx: x,
      ty: y,
      vx: (x - startX) / 0.42,
      vy: (y - startY) / 0.42,
      t: 0,
      dur: 0.42,
      style,
      isCyber,
      trail: [],
    });
  }

  /** Grand firework salvo for Midnight reveal or Gift Box 100% open */
  triggerGrandSalvo() {
    const points = [
      [0.24, 0.22, 'willow'],
      [0.76, 0.2, 'peony'],
      [0.5, 0.16, 'heart'],
      [0.32, 0.3, 'ring'],
      [0.68, 0.28, 'willow'],
    ];
    points.forEach(([px, py, st], idx) => {
      window.setTimeout(() => {
        this.launchFirework(this.width * px, this.height * py, { style: st, isCyber: false });
      }, idx * 210);
    });
  }

  /** Burst cute star/heart sparkles around a screen tap point */
  spawnTapSparkles(x, y, warm = true) {
    const colors = warm
      ? ['#ffd98a', '#ff9bbd', '#fff7e6', '#9ed8ff']
      : ['#57f2ff', '#a78bfa', '#f472b6', '#ffffff'];
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 95;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        size: 2 + Math.random() * 3,
        color: colors[i % colors.length],
      });
    }
  }

  explodeFirework(x, y, style, isCyber) {
    // Soft ambient sky flash (gentle, well within WCAG flash safety)
    this.skyFlash = Math.min(0.22, this.skyFlash + 0.14);

    const palettes = isCyber
      ? [
          ['#57f2ff', '#a78bfa', '#ffffff'],
          ['#38bdf8', '#f472b6', '#e0f2fe'],
        ]
      : [
          ['#ffd98a', '#ff9bbd', '#fff5dc'],
          ['#9ed8ff', '#ffd98a', '#ffffff'],
          ['#ff9bbd', '#ffb385', '#ffe9c6'],
          ['#ffd166', '#f78fb3', '#a2d2ff'],
        ];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const count = this.reducedMotion ? 24 : (style === 'willow' ? 68 : 56);

    for (let i = 0; i < count; i++) {
      let vx, vy;
      const t = (Math.PI * 2 * i) / count;
      if (style === 'heart') {
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const sc = 7.5 + Math.random() * 1.4;
        vx = hx * sc;
        vy = hy * sc;
      } else if (style === 'ring') {
        const spd = 128 + (Math.random() - 0.5) * 14;
        vx = Math.cos(t) * spd;
        vy = Math.sin(t) * spd;
      } else {
        const ang = Math.random() * Math.PI * 2;
        const spd = (style === 'willow' ? 65 : 50) + Math.random() * 120;
        vx = Math.cos(ang) * spd;
        vy = Math.sin(ang) * spd;
      }

      this.particles.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        gravity: style === 'willow' ? 92 : 68,
        drag: style === 'willow' ? 0.965 : 0.952,
        life: 0,
        maxLife: (style === 'willow' ? 1.55 : 1.15) + Math.random() * 0.45,
        size: isCyber ? 2.4 : (1.8 + Math.random() * 1.9),
        color: palette[i % palette.length],
        isCyber,
        twinkle: Math.random() < 0.4,
      });
    }
  }

  loop(now) {
    if (this.paused) {
      this.rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  update(dt) {
    if (this.skyFlash > 0) {
      this.skyFlash = Math.max(0, this.skyFlash - dt * 0.55);
    }

    if (this.transActive) {
      this.transTime += dt;
      // Trigger dramatic comet shatter burst at t=2.25s
      if (!this.transCometBurstFired && this.transTime >= 2.25) {
        this.transCometBurstFired = true;
        this.explodeFirework(this.width * 0.62, this.height * 0.34, 'willow', false);
        this.explodeFirework(this.width * 0.36, this.height * 0.24, 'peony', false);
      }
    }

    // Gentle ambient fireworks in 2027 mode
    if (this.phase === '2027' && !this.reducedMotion) {
      this.autoFireworkTimer += dt;
      if (this.autoFireworkTimer >= 4.4) {
        this.autoFireworkTimer = 0;
        this.launchFirework();
      }
    }

    // Occasional Makoto Shinkai shooting star
    if (this.phase === '2027' && !this.reducedMotion) {
      this.shootingStarTimer -= dt;
      if (this.shootingStarTimer <= 0) {
        this.shootingStarTimer = 3.2 + Math.random() * 4.5;
        this.shootingStars.push({
          x: this.width * (0.2 + Math.random() * 0.7),
          y: this.height * (0.04 + Math.random() * 0.22),
          vx: -260 - Math.random() * 140,
          vy: 120 + Math.random() * 80,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.3,
        });
      }
    }

    // Update shooting stars
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life >= s.maxLife) this.shootingStars.splice(i, 1);
    }

    // Update clouds
    if (!this.reducedMotion) {
      for (const c of this.clouds) {
        c.x += c.speed * dt;
        if (c.x - 160 > this.width) c.x = -160;
      }
    }

    // Update cyber nodes
    if (this.phase !== '2027' && !this.reducedMotion) {
      for (const n of this.cyberNodes) {
        n.y += n.vy * dt;
        if (n.y < -0.05) {
          n.y = 1.05;
          n.x = Math.random();
        }
      }
    }

    // Update drifting petals
    if (this.phase === '2027' && !this.reducedMotion) {
      for (const p of this.petals) {
        p.x += (p.vx + Math.sin(this.elapsed * 1.4 + p.swayPhase) * 0.008) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > 1.06 || p.x < -0.08) {
          p.y = -0.05;
          p.x = 0.1 + Math.random() * 1.05;
        }
      }
    }

    // Update rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.t += dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.t >= r.dur) {
        this.explodeFirework(r.tx, r.ty, r.style, r.isCyber);
        this.rockets.splice(i, 1);
      }
    }

    // Update firework particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.px = p.x;
      p.py = p.y;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Update tap sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.vy += 90 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    if (this.phase === '2026') {
      this.renderCyberBackground(ctx, w, h);
    } else if (this.phase === 'transition') {
      // Smooth blend from cyber into Shinkai twilight as comet streaks across!
      const blend = Math.max(0, Math.min(1, (this.transTime - 1.1) / 1.4));
      this.renderCyberBackground(ctx, w, h);
      if (blend > 0) {
        ctx.save();
        ctx.globalAlpha = blend;
        this.renderShinkaiBackground(ctx, w, h);
        ctx.restore();
      }
      this.renderTransitionComet(ctx, w, h);
    } else {
      this.renderShinkaiBackground(ctx, w, h);
      this.renderPetals(ctx, w, h);
    }

    this.renderFireworks(ctx);
    this.renderSparkles(ctx);

    // Subtle illumination glow on firework bursts
    if (this.skyFlash > 0.005) {
      ctx.save();
      ctx.fillStyle = this.phase === '2026'
        ? `rgba(87, 242, 255, ${this.skyFlash * 0.45})`
        : `rgba(255, 224, 178, ${this.skyFlash * 0.65})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  renderCyberBackground(ctx, w, h) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#040817');
    grad.addColorStop(0.55, '#0b1433');
    grad.addColorStop(1, '#141138');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle stars
    for (const s of this.stars) {
      const tw = 0.35 + 0.65 * Math.sin(this.elapsed * s.speed + s.phase);
      ctx.globalAlpha = tw * 0.55;
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h * 0.72, s.r * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Perspective synth horizon grid
    const horizonY = h * 0.64;
    ctx.save();
    ctx.strokeStyle = 'rgba(87, 242, 255, 0.14)';
    ctx.lineWidth = 1;

    // Horizontal depth lines scrolling forward
    const scroll = this.reducedMotion ? 0 : (this.elapsed * 0.35) % 1;
    for (let i = 0; i < 12; i++) {
      const p = Math.pow((i + scroll) / 12, 1.85);
      const y = horizonY + p * (h - horizonY);
      ctx.globalAlpha = 0.08 + p * 0.32;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Converging perspective rays
    const cx = w * 0.5 + this.parallaxX * 18;
    for (let i = -8; i <= 8; i++) {
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.moveTo(cx + i * 22, horizonY);
      ctx.lineTo(cx + i * 115, h + 10);
      ctx.stroke();
    }

    // Horizon glow line
    const hGlow = ctx.createLinearGradient(0, horizonY - 26, 0, horizonY + 26);
    hGlow.addColorStop(0, 'rgba(87, 242, 255, 0)');
    hGlow.addColorStop(0.5, 'rgba(167, 139, 250, 0.24)');
    hGlow.addColorStop(1, 'rgba(87, 242, 255, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, horizonY - 26, w, 52);

    // Floating cyber telemetry particles
    ctx.font = '600 10px ui-monospace, Consolas, monospace';
    for (const n of this.cyberNodes) {
      const x = n.x * w;
      const y = n.y * h;
      ctx.globalAlpha = n.alpha;
      ctx.fillStyle = n.color;
      if (n.label) {
        ctx.fillText(n.label, x, y);
      } else {
        ctx.fillRect(x, y, n.size, n.size);
      }
    }
    ctx.restore();
  }

  renderShinkaiBackground(ctx, w, h) {
    // Iconic Makoto Shinkai twilight-to-midnight sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0.0, '#0a1438');
    sky.addColorStop(0.24, '#1b245c');
    sky.addColorStop(0.48, '#4a3073');
    sky.addColorStop(0.68, '#a64d79');
    sky.addColorStop(0.84, '#eb8c75');
    sky.addColorStop(0.95, '#ffd79b');
    sky.addColorStop(1.0, '#ffe8b8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft diagonal Milky Way stardust band
    ctx.save();
    ctx.translate(w * 0.52, h * 0.28);
    ctx.rotate(-0.42);
    const milky = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.85);
    milky.addColorStop(0, 'rgba(196, 224, 255, 0.2)');
    milky.addColorStop(0.45, 'rgba(255, 195, 224, 0.1)');
    milky.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = milky;
    ctx.scale(1.6, 0.42);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling Shinkai stars
    const px = this.parallaxX * 12;
    const py = this.parallaxY * 8;
    for (const s of this.stars) {
      const tw = 0.35 + 0.65 * Math.sin(this.elapsed * s.speed + s.phase);
      const sx = s.x * w + px * 0.4;
      const sy = s.y * h + py * 0.4;
      ctx.globalAlpha = tw * (1 - s.y * 0.65);
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
      // Subtle 4-point cross sparkle on bright stars
      if (s.r > 1.75 && tw > 0.72) {
        ctx.strokeStyle = s.hue;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy);
        ctx.lineTo(sx + 5, sy);
        ctx.moveTo(sx, sy - 5);
        ctx.lineTo(sx, sy + 5);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Crescent moon & warm halo top-right
    const mx = w * 0.82 + px * 0.6;
    const my = h * 0.14 + py * 0.6;
    const moonHalo = ctx.createRadialGradient(mx, my, 4, mx, my, 68);
    moonHalo.addColorStop(0, 'rgba(255, 245, 214, 0.42)');
    moonHalo.addColorStop(0.5, 'rgba(255, 214, 170, 0.12)');
    moonHalo.addColorStop(1, 'rgba(255, 214, 170, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(mx, my, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.arc(mx, my, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141e4d';
    ctx.beginPath();
    ctx.arc(mx + 6, my - 3, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Shooting stars
    for (const s of this.shootingStars) {
      const prog = s.life / s.maxLife;
      const alpha = Math.sin(prog * Math.PI);
      ctx.save();
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.22, s.y - s.vy * 0.22);
      grad.addColorStop(0, `rgba(255, 250, 232, ${alpha})`);
      grad.addColorStop(0.4, `rgba(174, 224, 255, ${alpha * 0.65})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.22, s.y - s.vy * 0.22);
      ctx.stroke();
      ctx.restore();
    }

    // Painterly rim-lit Shinkai cumulus clouds
    for (const c of this.clouds) {
      ctx.save();
      const cx = c.x + px * 1.2;
      const cy = c.y + py * 0.8;
      // Warm glowing upper rim
      ctx.globalAlpha = c.alpha * 0.85;
      ctx.fillStyle = '#ffd6b0';
      for (const p of c.puffs) {
        ctx.beginPath();
        ctx.ellipse(cx + p.ox, cy + p.oy - 4, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rosy violet cloud body
      ctx.globalAlpha = c.alpha * 0.9;
      const bodyGrad = ctx.createLinearGradient(cx, cy - 35, cx, cy + 36);
      bodyGrad.addColorStop(0, '#f4a4b4');
      bodyGrad.addColorStop(0.55, '#8c5389');
      bodyGrad.addColorStop(1, '#3b2b63');
      ctx.fillStyle = bodyGrad;
      for (const p of c.puffs) {
        ctx.beginPath();
        ctx.ellipse(cx + p.ox, cy + p.oy + 2, p.rx * 0.96, p.ry * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Distant twilight hillside & shimmering lake horizon
    const waterY = h * 0.86;
    ctx.save();
    ctx.fillStyle = '#1f1c47';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.quadraticCurveTo(w * 0.22, waterY - 26, w * 0.48, waterY - 8);
    ctx.quadraticCurveTo(w * 0.76, waterY - 30, w, waterY - 6);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Lake reflection band
    const lake = ctx.createLinearGradient(0, waterY, 0, h);
    lake.addColorStop(0, 'rgba(255, 198, 158, 0.28)');
    lake.addColorStop(0.5, 'rgba(130, 74, 134, 0.42)');
    lake.addColorStop(1, 'rgba(20, 18, 52, 0.88)');
    ctx.fillStyle = lake;
    ctx.fillRect(0, waterY, w, h - waterY);

    // Shimmering sunset ripples
    ctx.strokeStyle = 'rgba(255, 232, 184, 0.26)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) {
      const ry = waterY + 10 + i * ((h - waterY - 12) / 8);
      const rw = 36 + Math.sin(this.elapsed * 1.8 + i) * 14 + i * 10;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - rw, ry);
      ctx.lineTo(w * 0.5 + rw, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderTransitionComet(ctx, w, h) {
    // Makoto Shinkai Dual-Tail Comet from t=0.8s to t=2.45s
    if (this.transTime < 0.75 || this.transTime > 2.85) return;
    const p = Math.min(1, Math.max(0, (this.transTime - 0.75) / 1.55));
    const cx = w * (-0.08 + p * 0.76);
    const cy = h * (0.08 + p * 0.28);

    ctx.save();
    // Dual glowing comet tails (cyan-blue + rose-magenta)
    const tailLen = 190 * (0.4 + p * 0.7);
    const tx = cx - tailLen * 0.88;
    const ty = cy - tailLen * 0.34;

    const grad1 = ctx.createLinearGradient(cx, cy, tx, ty - 14);
    grad1.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad1.addColorStop(0.25, 'rgba(130, 230, 255, 0.85)');
    grad1.addColorStop(1, 'rgba(130, 230, 255, 0)');
    ctx.strokeStyle = grad1;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty - 14);
    ctx.stroke();

    const grad2 = ctx.createLinearGradient(cx, cy, tx + 16, ty + 16);
    grad2.addColorStop(0, 'rgba(255, 240, 210, 0.9)');
    grad2.addColorStop(0.3, 'rgba(255, 138, 190, 0.75)');
    grad2.addColorStop(1, 'rgba(255, 138, 190, 0)');
    ctx.strokeStyle = grad2;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx + 16, ty + 16);
    ctx.stroke();

    // Luminous comet core + lens flare ring
    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 42);
    core.addColorStop(0, 'rgba(255, 255, 255, 1)');
    core.addColorStop(0.35, 'rgba(255, 224, 178, 0.8)');
    core.addColorStop(1, 'rgba(255, 155, 189, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();

    // Gentle expanding shockwave bloom at burst (t=2.25 -> 2.85)
    if (this.transTime > 2.2) {
      const bp = (this.transTime - 2.2) / 0.65;
      const radius = bp * Math.max(w, h) * 0.72;
      ctx.globalAlpha = Math.max(0, (1 - bp) * 0.65);
      ctx.strokeStyle = '#ffe7b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderPetals(ctx, w, h) {
    ctx.save();
    for (const p of this.petals) {
      const x = p.x * w;
      const y = p.y * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot);
      if (p.type === 'gold') {
        ctx.fillStyle = 'rgba(255, 232, 168, 0.78)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255, 214, 226, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  renderFireworks(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Rockets ascending
    for (const r of this.rockets) {
      for (let i = 0; i < r.trail.length; i++) {
        const pt = r.trail[i];
        const alpha = (i + 1) / r.trail.length;
        ctx.fillStyle = r.isCyber
          ? `rgba(87, 242, 255, ${alpha * 0.85})`
          : `rgba(255, 226, 168, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.5 + alpha * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Firework burst particles with glowing streaks
    for (const p of this.particles) {
      const ratio = 1 - p.life / p.maxLife;
      const flicker = p.twinkle ? (0.55 + 0.45 * Math.sin(this.elapsed * 24 + p.x)) : 1;
      const alpha = Math.max(0, ratio * flicker);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color;
      ctx.fillStyle = p.color;
      ctx.lineWidth = p.size * (0.45 + ratio * 0.65);
      ctx.lineCap = 'round';

      if (p.isCyber) {
        ctx.fillRect(p.x - p.size * 0.6, p.y - p.size * 0.6, p.size * 1.3, p.size * 1.3);
      } else {
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  renderSparkles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.sparkles) {
      const alpha = 1 - s.life / s.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
