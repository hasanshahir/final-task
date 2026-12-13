import { audio } from '../audio.js';

const ICONS = [
  { id: 'ai', emoji: '🤖', label: 'AI' },
  { id: 'code', emoji: '💻', label: 'CODE' },
  { id: 'cloud', emoji: '☁️', label: 'CLOUD' },
  { id: 'chip', emoji: '🧠', label: 'NEURAL' },
  { id: 'rocket', emoji: '🚀', label: 'SHIP' },
  { id: 'spark', emoji: '⚡', label: 'SPARK' },
];

export class LinkUpGame {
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
    this.locked = false;
    this.flipped = [];
    this.matchedCount = 0;

    this.buildBoard();
    this.pushHud();
  }

  buildBoard() {
    const pairs = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
    this.cards = pairs.map((item, idx) => ({ ...item, idx, matched: false }));

    this.container.innerHTML = `
      <div class="memory-grid" id="lu-grid"></div>
      <div class="feedback-pill" id="lu-feedback">Match all 6 pairs to earn a clear bonus!</div>
    `;
    this.gridEl = this.container.querySelector('#lu-grid');
    this.feedbackEl = this.container.querySelector('#lu-feedback');

    this.cards.forEach((card, i) => {
      const btn = document.createElement('button');
      btn.className = 'mem-card';
      btn.innerHTML = '❓<span>LINK</span>';
      btn.addEventListener('click', () => this.flipCard(i, btn));
      card.el = btn;
      this.gridEl.appendChild(btn);
    });
  }

  flipCard(i, btn) {
    if (!this.active || this.locked) return;
    const card = this.cards[i];
    if (card.matched || this.flipped.includes(card)) return;

    audio.playBlip(this.combo);
    btn.classList.add('flipped');
    btn.innerHTML = `${card.emoji}<span>${card.label}</span>`;
    this.flipped.push(card);

    if (this.flipped.length === 2) {
      this.locked = true;
      const [a, b] = this.flipped;
      if (a.id === b.id) {
        a.matched = true;
        b.matched = true;
        a.el.classList.add('matched');
        b.el.classList.add('matched');
        const pts = 25 * Math.min(this.combo, 3);
        this.score += pts;
        this.combo += 1;
        this.matchedCount += 1;
        audio.playGood(this.combo);
        this.feedbackEl.style.color = '#39FF14';
        this.feedbackEl.textContent = `+${pts}! Linked ${a.label}!`;
        this.flipped = [];
        this.locked = false;
        this.pushHud();

        if (this.matchedCount === ICONS.length) {
          this.score += Math.round(this.timeLeft * 3);
          this.pushHud();
          setTimeout(() => this.finish(), 350);
        }
      } else {
        this.hp -= 1;
        this.combo = 1;
        audio.playBad();
        this.feedbackEl.style.color = '#FF3B5C';
        this.feedbackEl.textContent = 'Mismatch! Try again!';
        this.pushHud();
        setTimeout(() => {
          if (!this.active) return;
          a.el.classList.remove('flipped');
          b.el.classList.remove('flipped');
          a.el.innerHTML = '❓<span>LINK</span>';
          b.el.innerHTML = '❓<span>LINK</span>';
          this.flipped = [];
          this.locked = false;
          if (this.hp <= 0) this.finish();
        }, 480);
      }
    }
  }

  update(dt) {
    if (!this.active) return;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.pushHud();
    if (this.timeLeft <= 0) this.finish();
  }

  pushHud() {
    this.onHudUpdate({
      score: this.score,
      goal: this.config.goal,
      hp: this.hp,
      maxHp: this.config.hp,
      timeLeft: this.timeLeft,
      combo: this.combo,
    });
  }

  finish() {
    if (!this.active) return;
    const score = this.score;
    const won = score >= this.config.goal;
    this.end();
    this.onFinish({ score, won });
  }

  end() {
    this.active = false;
  }
}
