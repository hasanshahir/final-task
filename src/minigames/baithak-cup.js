import { AiOrNotGame } from './ai-or-not.js';
import { SpotTheLieGame } from './spot-the-lie.js';
import { LinkUpGame } from './link-up.js';
import { LevelClimbGame } from './level-climb.js';

export class BaithakCupGame {
  constructor() {
    this.active = false;
    this.currentSub = null;
  }

  start({ container, config, onHudUpdate, onFinish }) {
    this.container = container;
    this.config = config;
    this.onHudUpdate = onHudUpdate;
    this.onFinish = onFinish;

    this.stages = [
      { name: 'ROUND 1/4: AI OR NOT?', Game: AiOrNotGame, duration: 14, hp: 3, goal: 60 },
      { name: 'ROUND 2/4: SPOT THE LIE', Game: SpotTheLieGame, duration: 14, hp: 3, goal: 60 },
      { name: 'ROUND 3/4: LINK UP', Game: LinkUpGame, duration: 16, hp: 5, goal: 80 },
      { name: 'ROUND 4/4: LEVEL CLIMB', Game: LevelClimbGame, duration: 16, hp: 3, goal: 80 },
    ];
    this.stageIdx = 0;
    this.totalScore = 0;
    this.active = true;

    this.launchStage();
  }

  launchStage() {
    if (!this.active) return;
    const st = this.stages[this.stageIdx];
    const subtitleEl = document.getElementById('mg-subtitle');
    if (subtitleEl) subtitleEl.textContent = st.name;

    this.currentSub = new st.Game();
    this.currentSub.start({
      container: this.container,
      config: { duration: st.duration, hp: st.hp, goal: this.config.goal },
      onHudUpdate: (hud) => {
        this.onHudUpdate({
          score: this.totalScore + hud.score,
          goal: this.config.goal,
          hp: hud.hp,
          maxHp: hud.maxHp,
          timeLeft: hud.timeLeft,
          combo: hud.combo,
        });
      },
      onFinish: ({ score }) => {
        this.totalScore += score;
        this.stageIdx += 1;
        if (this.stageIdx < this.stages.length && this.active) {
          this.launchStage();
        } else {
          const finalScore = this.totalScore;
          const won = finalScore >= this.config.goal;
          this.end();
          this.onFinish({ score: finalScore, won });
        }
      },
    });
  }

  update(dt) {
    if (this.active && this.currentSub) {
      this.currentSub.update(dt);
    }
  }

  end() {
    this.active = false;
    if (this.currentSub) {
      this.currentSub.end();
      this.currentSub = null;
    }
  }
}
