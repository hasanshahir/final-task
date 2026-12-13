import { CONFIG } from '../config.js';
import { Storage } from '../storage.js';

export class LoungeHUD {
  constructor(loungeScene) {
    this.loungeScene = loungeScene;
    this.tagsRoot = document.getElementById('floating-tags');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');
    this.interactEl = document.getElementById('interact-prompt');
    this.interactLabelEl = document.getElementById('interact-label');
    this.speechToastEl = document.getElementById('speech-toast');
    this.speechSpeakerEl = document.getElementById('speech-speaker');
    this.speechTextEl = document.getElementById('speech-text');
    this.speechTimer = 0;

    this.tagNodes = new Map();
    this.initFloatingTags();
    this.refreshBadges();
  }

  initFloatingTags() {
    this.tagsRoot.innerHTML = '';
    for (const ent of this.loungeScene.floatingEntities) {
      const el = document.createElement('div');
      el.className = 'char-tag';
      // Keep tags minimal: hosts show pillar pill, player shows emote pill on Space, others just clean name
      const statusHtml = ent.isHost
        ? `<div class="char-status-pill host">${ent.status.split('•')[0].trim()}</div>`
        : ent.isPlayer
          ? `<div class="char-status-pill emote hidden">✨</div>`
          : '';
      el.innerHTML = `${statusHtml}<div class="char-name-row">${ent.name}</div>`;
      this.tagsRoot.appendChild(el);
      this.tagNodes.set(ent.id, { el, ent, statusEl: el.querySelector('.char-status-pill') });
    }
  }

  addChatMessage() {}
  renderChat() {}

  refreshBadges() {
    const save = Storage.load();
    const count = Storage.getBadgeCount(save);
    document.querySelectorAll('.badge-slot').forEach((slot) => {
      const id = slot.dataset.badge;
      if (id === 'cup') {
        slot.classList.toggle('unlocked', count >= 4);
        slot.classList.toggle('earned', (save.bestScores.cup || 0) >= CONFIG.finalCup.goal);
      } else {
        slot.classList.toggle('earned', !!save.badges[id]);
      }
    });
  }

  showSpeech(speaker, text) {
    this.speechSpeakerEl.textContent = speaker;
    this.speechTextEl.textContent = text;
    this.speechToastEl.classList.remove('hidden');
    this.speechTimer = 4.2;
  }

  setInteractPrompt(item) {
    if (!item) {
      this.interactEl.classList.add('hidden');
      return;
    }
    if (item.type === 'cup') {
      const count = Storage.getBadgeCount();
      this.interactLabelEl.textContent = count >= 4
        ? 'Enter BAITHAK CUP!'
        : `BAITHAK CUP (${count}/4 Badges)`;
    } else {
      this.interactLabelEl.textContent = item.label;
    }
    this.interactEl.classList.remove('hidden');
  }

  update(dt, showTags) {
    if (this.speechTimer > 0) {
      this.speechTimer -= dt;
      if (this.speechTimer <= 0) this.speechToastEl.classList.add('hidden');
    }

    this.tagsRoot.style.display = showTags ? 'block' : 'none';
    if (showTags) {
      for (const [, node] of this.tagNodes) {
        const pos = node.ent.getPos();
        const proj = this.loungeScene.projectToScreen(pos);
        if (!proj.visible) {
          node.el.style.display = 'none';
        } else {
          node.el.style.display = 'flex';
          node.el.style.left = `${proj.x}px`;
          node.el.style.top = `${proj.y}px`;
        }
        if (node.ent.isPlayer && node.statusEl) {
          node.statusEl.classList.toggle('hidden', this.loungeScene.emoteTimer <= 0);
        }
      }
    }

    this.drawMinimap();
  }

  drawMinimap() {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    const { halfW, halfD } = CONFIG.lounge;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#180c2e';
    ctx.fillRect(0, 0, w, h);

    // Center hub circle
    const toX = (x) => ((x + halfW) / (halfW * 2)) * (w - 16) + 8;
    const toY = (z) => ((z + halfD) / (halfD * 2)) * (h - 16) + 8;

    ctx.strokeStyle = 'rgba(255,198,41,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(toX(0), toY(-1.5), 14, 0, Math.PI * 2);
    ctx.stroke();

    // Pillar cabinets
    for (const p of CONFIG.pillars) {
      ctx.fillStyle = p.color;
      ctx.fillRect(toX(p.pos.x) - 4, toY(p.pos.z) - 4, 8, 8);
    }

    // Social NPCs
    ctx.fillStyle = '#b983ff';
    for (const s of CONFIG.socialNpcs) {
      ctx.beginPath();
      ctx.arc(toX(s.pos.x), toY(s.pos.z), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player dot
    const px = this.loungeScene.playerGroup.position.x;
    const pz = this.loungeScene.playerGroup.position.z;
    ctx.fillStyle = '#FFC629';
    ctx.beginPath();
    ctx.arc(toX(px), toY(pz), 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}
