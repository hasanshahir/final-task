import { CONFIG } from './config.js';
import { Storage } from './storage.js';
import { audio } from './audio.js';
import { LoungeScene } from './scenes/lounge.js';
import { LoungeHUD } from './ui/hud.js';
import { AiOrNotGame } from './minigames/ai-or-not.js';
import { SpotTheLieGame } from './minigames/spot-the-lie.js';
import { LinkUpGame } from './minigames/link-up.js';
import { LevelClimbGame } from './minigames/level-climb.js';
import { BaithakCupGame } from './minigames/baithak-cup.js';

const GAME_MAP = {
  learn: AiOrNotGame,
  build: SpotTheLieGame,
  connect: LinkUpGame,
  grow: LevelClimbGame,
  cup: BaithakCupGame,
};

class App {
  constructor() {
    this.state = 'title'; // title | tutorial | lounge | minigame | results | pause
    this.keys = {};
    this.joyVec = { x: 0, y: 0 };
    this.activeGame = null;
    this.activeGameConfig = null;
    this.activeInteractable = null;

    const save = Storage.load();
    audio.setMuted(!!save.muted);

    this.lounge = new LoungeScene(document.getElementById('game-canvas'));
    this.hud = new LoungeHUD(this.lounge);

    this.bindUI();
    this.bindInputs();
    this.bindMobileJoystick();
    this.updateMuteLabel();

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindUI() {
    document.getElementById('btn-play').addEventListener('click', () => {
      audio.unlock();
      audio.playInteract();
      document.getElementById('title-screen').classList.remove('active');
      const save = Storage.load();
      if (!save.tutorialSeen) {
        this.state = 'tutorial';
        document.getElementById('tutorial-modal').classList.add('active');
      } else {
        this.enterLounge();
      }
    });

    document.getElementById('btn-tutorial-go').addEventListener('click', () => {
      audio.playInteract();
      const save = Storage.load();
      save.tutorialSeen = true;
      Storage.save(save);
      document.getElementById('tutorial-modal').classList.remove('active');
      this.enterLounge();
    });

    document.getElementById('interact-prompt').addEventListener('click', () => this.tryInteract());
    document.getElementById('btn-mobile-action').addEventListener('click', () => this.tryInteract());
    document.getElementById('btn-mobile-emote').addEventListener('click', () => this.triggerEmote());
    document.getElementById('btn-quick-mute').addEventListener('click', () => {
      audio.unlock();
      this.toggleMute();
    });
    document.getElementById('btn-quick-menu').addEventListener('click', () => {
      if (this.state === 'lounge') this.togglePause(true);
    });

    document.getElementById('btn-mg-retry').addEventListener('click', () => {
      if (this.activeGameConfig) this.startMiniGame(this.activeGameConfig);
    });
    document.getElementById('btn-mg-exit').addEventListener('click', () => this.exitMiniGame());

    document.getElementById('btn-res-retry').addEventListener('click', () => {
      document.getElementById('results-overlay').classList.remove('active');
      if (this.activeGameConfig) this.startMiniGame(this.activeGameConfig);
    });
    document.getElementById('btn-res-lounge').addEventListener('click', () => {
      document.getElementById('results-overlay').classList.remove('active');
      this.enterLounge();
    });

    document.getElementById('btn-pause-resume').addEventListener('click', () => this.togglePause(false));
    document.getElementById('btn-pause-mute').addEventListener('click', () => this.toggleMute());
    document.getElementById('btn-pause-help').addEventListener('click', () => {
      this.togglePause(false);
      this.state = 'tutorial';
      document.getElementById('tutorial-modal').classList.add('active');
    });
    document.getElementById('btn-pause-reset').addEventListener('click', () => {
      localStorage.removeItem('ai_baithak_arcade_save_v1');
      this.hud.refreshBadges();
      this.hud.renderChat();
      this.togglePause(false);
      this.hud.showSpeech('SYSTEM', 'Save data reset! Fresh arcade run started.');
    });
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyM') {
        audio.unlock();
        this.toggleMute();
      }
      if (e.code === 'Escape') {
        if (this.state === 'lounge' || this.state === 'pause') {
          this.togglePause(this.state === 'lounge');
        } else if (this.state === 'minigame') {
          this.exitMiniGame();
        }
      }
      if (this.state === 'lounge') {
        if (e.code === 'KeyE') this.tryInteract();
        if (e.code === 'Space') {
          e.preventDefault();
          this.triggerEmote();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Auto-pause on tab blur
    window.addEventListener('blur', () => {
      this.keys = {};
      if (this.state === 'lounge') this.togglePause(true);
    });
  }

  bindMobileJoystick() {
    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    let dragging = false;
    const maxR = 34;

    const updateJoy = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.joyVec.x = dx / maxR;
      this.joyVec.y = dy / maxR;
    };

    zone.addEventListener('pointerdown', (e) => {
      audio.unlock();
      dragging = true;
      zone.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (dragging) updateJoy(e.clientX, e.clientY);
    });
    const endJoy = () => {
      dragging = false;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      knob.style.transform = 'translate(-50%, -50%)';
    };
    zone.addEventListener('pointerup', endJoy);
    zone.addEventListener('pointercancel', endJoy);
  }

  enterLounge() {
    this.state = 'lounge';
    this.lounge.setZoomTarget(null);
    document.getElementById('lounge-hud').classList.remove('hidden');
    this.hud.refreshBadges();
    this.hud.renderChat();
  }

  togglePause(paused) {
    if (paused) {
      this.state = 'pause';
      document.getElementById('pause-overlay').classList.add('active');
    } else {
      document.getElementById('pause-overlay').classList.remove('active');
      this.state = 'lounge';
    }
  }

  toggleMute() {
    const muted = audio.toggleMute();
    const save = Storage.load();
    save.muted = muted;
    Storage.save(save);
    this.updateMuteLabel();
  }

  updateMuteLabel() {
    const btn = document.getElementById('btn-quick-mute');
    if (btn) btn.textContent = audio.muted ? '🔇' : '🔊';
  }

  triggerEmote() {
    audio.unlock();
    audio.playEmote();
    this.lounge.triggerEmote();
    this.hud.addChatMessage(CONFIG.brand.playerId, '✨ Sent a high-five emote!', 'all');
  }

  tryInteract() {
    if (this.state !== 'lounge') return;
    const target = this.lounge.getNearestInteractable();
    if (!target) return;
    audio.unlock();
    audio.playInteract();

    if (target.type === 'npc' || target.type === 'info') {
      this.hud.showSpeech(target.speaker, target.speech);
      this.hud.addChatMessage(target.speaker, target.speech, 'tips');
      return;
    }

    if (target.type === 'cup') {
      const badges = Storage.getBadgeCount();
      if (badges < 4) {
        this.hud.showSpeech('BAITHAK CUP', `Locked! Collect all 4 pillar badges first (${badges}/4 earned).`);
        return;
      }
      this.lounge.setZoomTarget(target);
      this.startMiniGame(CONFIG.finalCup);
      return;
    }

    if (target.type === 'minigame') {
      this.lounge.setZoomTarget(target);
      this.startMiniGame(target.pillar);
    }
  }

  startMiniGame(cfg) {
    if (this.activeGame) this.activeGame.end();
    this.state = 'minigame';
    this.activeGameConfig = cfg;

    document.getElementById('lounge-hud').classList.add('hidden');
    document.getElementById('minigame-overlay').classList.add('active');
    document.getElementById('mg-pillar-tag').textContent = cfg.pillar;
    document.getElementById('mg-game-title').textContent = cfg.gameTitle;
    document.getElementById('mg-subtitle').textContent = cfg.shortDesc;

    const GameClass = GAME_MAP[cfg.id];
    this.activeGame = new GameClass();
    this.activeGame.start({
      container: document.getElementById('mg-stage'),
      config: cfg,
      onHudUpdate: ({ score, goal, hp, maxHp, timeLeft, combo }) => {
        document.getElementById('mg-goal').textContent = `${score} / ${goal}`;
        document.getElementById('mg-hp').textContent = '♥'.repeat(Math.max(0, hp)) + '♡'.repeat(Math.max(0, maxHp - hp));
        document.getElementById('mg-time').textContent = `${timeLeft.toFixed(1)}s`;
        document.getElementById('mg-combo').textContent = `x${combo}`;
      },
      onFinish: ({ score, won }) => this.showResults(cfg, score, won),
    });
  }

  exitMiniGame() {
    if (this.activeGame) {
      this.activeGame.end();
      this.activeGame = null;
    }
    document.getElementById('minigame-overlay').classList.remove('active');
    this.enterLounge();
  }

  showResults(cfg, score, won) {
    this.state = 'results';
    document.getElementById('minigame-overlay').classList.remove('active');

    const stars = score >= cfg.goal * 1.4 ? 3 : won ? 2 : score >= cfg.goal * 0.5 ? 1 : 0;
    let save = Storage.recordResult(cfg.id, score, won, stars);

    if (cfg.id === 'cup') {
      save = Storage.addLeaderboardEntry(CONFIG.brand.playerId, score);
    }

    if (won) audio.playWin();
    else audio.playLose();

    document.getElementById('res-pillar').textContent = cfg.pillar;
    document.getElementById('res-title').textContent = won ? 'STAGE CLEAR!' : 'TRY AGAIN!';
    document.getElementById('res-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    document.getElementById('res-score').textContent = score;
    document.getElementById('res-best').textContent = save.bestScores[cfg.id] || score;

    const badgeBanner = document.getElementById('res-badge-banner');
    if (won && cfg.id !== 'cup') {
      badgeBanner.textContent = `🏅 Earned: ${cfg.badgeName}! (${Storage.getBadgeCount(save)}/4 Badges)`;
      badgeBanner.classList.remove('hidden');
      this.hud.addChatMessage('SYSTEM', `Earned ${cfg.badgeName}! Score: ${score}`, 'system');
    } else if (cfg.id === 'cup') {
      badgeBanner.textContent = won ? '🏆 BAITHAK CUP CHAMPION!' : '🏆 Baithak Cup Score Recorded!';
      badgeBanner.classList.remove('hidden');
    } else {
      badgeBanner.classList.add('hidden');
    }

    const lbEl = document.getElementById('res-leaderboard');
    if (cfg.id === 'cup') {
      lbEl.innerHTML = '<strong>🏆 BAITHAK CUP LEADERBOARD</strong><br/>' +
        save.leaderboard.map((e, i) => `${i + 1}. ${e.name} — <strong>${e.score}</strong>`).join('<br/>');
      lbEl.classList.remove('hidden');
    } else {
      lbEl.classList.add('hidden');
    }

    document.getElementById('results-overlay').classList.add('active');
  }

  getMoveVector() {
    let x = this.joyVec.x;
    let y = this.joyVec.y;
    if (this.keys.KeyA || this.keys.ArrowLeft) x -= 1;
    if (this.keys.KeyD || this.keys.ArrowRight) x += 1;
    if (this.keys.KeyW || this.keys.ArrowUp) y -= 1;
    if (this.keys.KeyS || this.keys.ArrowDown) y += 1;
    return { x, y };
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.state === 'lounge') {
      this.lounge.update(dt, this.getMoveVector());
      const nearest = this.lounge.getNearestInteractable();
      this.hud.setInteractPrompt(nearest);
      this.hud.update(dt, true);
    } else {
      this.lounge.update(dt, { x: 0, y: 0 });
      this.hud.update(dt, false);
    }

    if (this.state === 'minigame' && this.activeGame) {
      this.activeGame.update(dt);
    }

    this.lounge.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}

new App();
