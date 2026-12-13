import { audio } from '../audio.js';

export class LevelClimbGame {
  constructor() {
    this.active = false;
  }

  start({ container, config, onHudUpdate, onFinish }) {
    this.container = container;
    this.config = config;
    this.onHudUpdate = onHudUpdate;
    this.onFinish = onFinish;

    this.score = 0;
    this.hp = config.hp;
    this.timeLeft = config.duration;
    this.combo = 1;
    this.active = true;

    this.container.innerHTML = `
      <canvas class="runner-canvas" id="lc-canvas" width="600" height="290"></canvas>
      <div class="feedback-pill" id="lc-feedback">Press SPACE or TAP/HOLD to Jump & Glide! Collect yellow sparks, dodge red bugs!</div>
    `;

    this.canvas = this.container.querySelector('#lc-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.groundY = 238;

    this.player = {
      x: 92,
      y: this.groundY,
      vy: 0,
      w: 30,
      h: 34,
      grounded: true,
      coyote: 0,
      jumpBuf: 0,
      invuln: 0,
      scaleY: 1,
    };

    this.holding = false;
    this.speed = 250;
    this.spawnTimer = 0.8;
    this.sparkTimer = 0.5;
    this.obstacles = [];
    this.sparks = [];
    this.elapsed = 0;

    this.onDown = (e) => {
      if (e.type === 'keydown' && e.code !== 'Space' && e.code !== 'ArrowUp' && e.code !== 'KeyW') return;
      if (e.type === 'keydown') e.preventDefault();
      this.holding = true;
      this.player.jumpBuf = 0.14;
    };
    this.onUp = (e) => {
      if (e.type === 'keyup' && e.code !== 'Space' && e.code !== 'ArrowUp' && e.code !== 'KeyW') return;
      this.holding = false;
    };

    window.addEventListener('keydown', this.onDown);
    window.addEventListener('keyup', this.onUp);
    this.canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointerup', this.onUp);

    this.pushHud();
  }

  update(dt) {
    if (!this.active) return;
    this.elapsed += dt;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.speed = Math.min(440, 250 + this.elapsed * 5.2);

    const p = this.player;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.grounded) p.coyote = 0.12;
    else p.coyote = Math.max(0, p.coyote - dt);
    if (p.jumpBuf > 0) p.jumpBuf -= dt;

    // Jump with coyote time & input buffering
    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = -510;
      p.grounded = false;
      p.coyote = 0;
      p.jumpBuf = 0;
      p.scaleY = 1.25;
      audio.playJump();
    }

    // Gravity + glide when holding while falling
    const grav = this.holding && p.vy > 0 ? 420 : 1350;
    p.vy += grav * dt;
    p.y += p.vy * dt;

    if (p.y >= this.groundY) {
      if (!p.grounded) p.scaleY = 0.78;
      p.y = this.groundY;
      p.vy = 0;
      p.grounded = true;
    }
    p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 12);

    // Spawn bugs (obstacles)
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const tall = Math.random() < 0.35;
      this.obstacles.push({ x: 640, y: this.groundY, w: 28, h: tall ? 46 : 30 });
      this.spawnTimer = Math.max(0.75, 1.45 - this.elapsed * 0.015) + Math.random() * 0.4;
    }

    // Spawn sparks (pickups)
    this.sparkTimer -= dt;
    if (this.sparkTimer <= 0) {
      this.sparks.push({ x: 640, y: this.groundY - 35 - Math.random() * 95, r: 11 });
      this.sparkTimer = 0.7 + Math.random() * 0.45;
    }

    // Move & collide obstacles (forgiving hitbox)
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= this.speed * dt;
      if (o.x < -50) {
        this.obstacles.splice(i, 1);
        this.score += 5;
        continue;
      }
      if (
        p.invuln <= 0 &&
        p.x + p.w - 6 > o.x + 4 &&
        p.x + 6 < o.x + o.w - 4 &&
        p.y - 4 > o.y - o.h + 4 &&
        p.y - p.h + 6 < o.y
      ) {
        this.hp -= 1;
        this.combo = 1;
        p.invuln = 1.1;
        audio.playBad();
        this.obstacles.splice(i, 1);
      }
    }

    // Move & collide sparks (generous hitbox)
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x -= this.speed * dt;
      if (s.x < -30) {
        this.sparks.splice(i, 1);
        continue;
      }
      const dx = p.x + p.w / 2 - s.x;
      const dy = p.y - p.h / 2 - s.y;
      if (Math.hypot(dx, dy) < 28) {
        const pts = 12 * Math.min(this.combo, 3);
        this.score += pts;
        this.combo += 1;
        audio.playGood(this.combo);
        this.sparks.splice(i, 1);
      }
    }

    this.draw();
    this.pushHud();

    if (this.hp <= 0 || this.timeLeft <= 0) {
      this.finish();
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#0c081a';
    ctx.fillRect(0, 0, 600, 290);

    // Scrolling neon grid lines
    ctx.strokeStyle = 'rgba(155, 48, 255, 0.25)';
    ctx.lineWidth = 1;
    const offset = (this.elapsed * this.speed * 0.5) % 40;
    for (let x = -offset; x < 600; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.groundY);
      ctx.stroke();
    }

    // Ground
    ctx.fillStyle = '#240f3b';
    ctx.fillRect(0, this.groundY, 600, 52);
    ctx.fillStyle = '#39FF14';
    ctx.fillRect(0, this.groundY, 600, 3);

    // Sparks
    for (const s of this.sparks) {
      ctx.fillStyle = '#FFC629';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(s.x - 3, s.y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Obstacles (red bugs)
    for (const o of this.obstacles) {
      ctx.fillStyle = '#FF3B5C';
      ctx.fillRect(o.x, o.y - o.h, o.w, o.h);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(o.x + 5, o.y - o.h + 6, 5, 5);
      ctx.fillRect(o.x + 17, o.y - o.h + 6, 5, 5);
    }

    // Player
    const p = this.player;
    if (p.invuln <= 0 || Math.floor(this.elapsed * 16) % 2 === 0) {
      const h = p.h * p.scaleY;
      const w = p.w / p.scaleY;
      ctx.fillStyle = '#00F0FF';
      ctx.fillRect(p.x + (p.w - w) / 2, p.y - h, w, h);
      ctx.fillStyle = '#FFC629';
      ctx.fillRect(p.x + (p.w - w) / 2 + 4, p.y - h + 6, w - 8, 8);
    }
  }

  pushHud() {
    this.onHudUpdate({
      score: Math.floor(this.score),
      goal: this.config.goal,
      hp: this.hp,
      maxHp: this.config.hp,
      timeLeft: this.timeLeft,
      combo: this.combo,
    });
  }

  finish() {
    if (!this.active) return;
    const score = Math.floor(this.score);
    const won = score >= this.config.goal;
    this.end();
    this.onFinish({ score, won });
  }

  end() {
    this.active = false;
    window.removeEventListener('keydown', this.onDown);
    window.removeEventListener('keyup', this.onUp);
    window.removeEventListener('pointerup', this.onUp);
    if (this.canvas) this.canvas.removeEventListener('pointerdown', this.onDown);
  }
}
