import itemsData from '../data/ai-or-not.json';
import { audio } from '../audio.js';

export class AiOrNotGame {
  constructor() {
    this.active = false;
    this.keyHandler = null;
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
    this.deck = [...itemsData].sort(() => Math.random() - 0.5);
    this.idx = 0;

    this.container.innerHTML = `
      <div class="choice-card" id="aon-card">
        <div class="item-emoji" id="aon-emoji">🧮</div>
        <h4 class="item-name" id="aon-name">Pocket Calculator</h4>
        <p class="item-hint">Fixed Rules or Pattern-Based AI?</p>
      </div>
      <div class="split-btns">
        <button class="tap-btn left" id="aon-left">◀ NOT AI (Fixed Rules)</button>
        <button class="tap-btn right" id="aon-right">AI (Pattern-Based) ▶</button>
      </div>
      <div class="feedback-pill" id="aon-feedback">Tap Left / Right or use Arrow Keys!</div>
    `;

    this.cardEl = this.container.querySelector('#aon-card');
    this.emojiEl = this.container.querySelector('#aon-emoji');
    this.nameEl = this.container.querySelector('#aon-name');
    this.feedbackEl = this.container.querySelector('#aon-feedback');

    this.container.querySelector('#aon-left').addEventListener('click', () => this.answer(false));
    this.container.querySelector('#aon-right').addEventListener('click', () => this.answer(true));

    this.keyHandler = (e) => {
      if (!this.active) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.answer(false);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.answer(true);
    };
    window.addEventListener('keydown', this.keyHandler);

    this.showCurrent();
    this.pushHud();
  }

  showCurrent() {
    const item = this.deck[this.idx % this.deck.length];
    this.emojiEl.textContent = item.emoji;
    this.nameEl.textContent = item.name;
  }

  answer(choseAI) {
    if (!this.active) return;
    const item = this.deck[this.idx % this.deck.length];
    const correct = item.isAI === choseAI;

    this.cardEl.classList.remove('flash-good', 'flash-bad');
    void this.cardEl.offsetWidth;

    if (correct) {
      const pts = 10 * Math.min(this.combo, 4);
      this.score += pts;
      this.combo += 1;
      audio.playGood(this.combo);
      this.cardEl.classList.add('flash-good');
      this.feedbackEl.style.color = '#39FF14';
      this.feedbackEl.textContent = `+${pts}! ${item.why}`;
    } else {
      this.hp -= 1;
      this.combo = 1;
      audio.playBad();
      this.cardEl.classList.add('flash-bad');
      this.feedbackEl.style.color = '#FF3B5C';
      this.feedbackEl.textContent = `Oops! ${item.why}`;
    }

    this.idx += 1;
    this.pushHud();

    if (this.hp <= 0) {
      this.finish();
    } else {
      this.showCurrent();
    }
  }

  update(dt) {
    if (!this.active) return;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.pushHud();
    if (this.timeLeft <= 0) {
      this.finish();
    }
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
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }
}
