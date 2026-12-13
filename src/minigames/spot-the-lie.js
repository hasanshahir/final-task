import liesData from '../data/spot-the-lie.json';
import { audio } from '../audio.js';

export class SpotTheLieGame {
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
    this.deck = [...liesData].sort(() => Math.random() - 0.5);
    this.idx = 0;
    this.lieIndex = 0;

    this.container.innerHTML = `
      <div class="brand-pill outline" id="stl-topic" style="margin-bottom:10px;">TOPIC</div>
      <p style="margin:0 0 12px;font-size:13px;color:#cfc9e3;">Tap the <strong>FAKE FACT / BLUFF</strong> line!</p>
      <button class="lie-line-btn" id="stl-line-0"></button>
      <button class="lie-line-btn" id="stl-line-1"></button>
      <div class="feedback-pill" id="stl-feedback">Press 1 or 2, or tap the wrong line!</div>
    `;

    this.topicEl = this.container.querySelector('#stl-topic');
    this.btn0 = this.container.querySelector('#stl-line-0');
    this.btn1 = this.container.querySelector('#stl-line-1');
    this.feedbackEl = this.container.querySelector('#stl-feedback');

    this.btn0.addEventListener('click', () => this.pick(0));
    this.btn1.addEventListener('click', () => this.pick(1));

    this.keyHandler = (e) => {
      if (!this.active) return;
      if (e.code === 'Digit1' || e.code === 'ArrowUp') this.pick(0);
      if (e.code === 'Digit2' || e.code === 'ArrowDown') this.pick(1);
    };
    window.addEventListener('keydown', this.keyHandler);

    this.showCurrent();
    this.pushHud();
  }

  showCurrent() {
    const item = this.deck[this.idx % this.deck.length];
    this.topicEl.textContent = `AI ANSWER: ${item.topic}`;
    this.lieIndex = Math.random() < 0.5 ? 0 : 1;
    const lines = this.lieIndex === 0 ? [item.lie, item.truth] : [item.truth, item.lie];
    this.btn0.textContent = `1) ${lines[0]}`;
    this.btn1.textContent = `2) ${lines[1]}`;
  }

  pick(choice) {
    if (!this.active) return;
    const correct = choice === this.lieIndex;

    if (correct) {
      const pts = 15 * Math.min(this.combo, 3);
      this.score += pts;
      this.combo += 1;
      audio.playGood(this.combo);
      this.feedbackEl.style.color = '#39FF14';
      this.feedbackEl.textContent = `+${pts}! Nice catch — that was a confident bluff!`;
    } else {
      this.hp -= 1;
      this.combo = 1;
      audio.playBad();
      this.feedbackEl.style.color = '#FF3B5C';
      this.feedbackEl.textContent = 'Nope! That line was actually true!';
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
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }
}
