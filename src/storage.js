const STORAGE_KEY = 'ai_baithak_arcade_save_v1';

const DEFAULT_SAVE = {
  badges: {},
  bestScores: {},
  stars: {},
  tutorialSeen: false,
  muted: false,
  leaderboard: [
    { name: 'BAITHAK_9040', score: 420 },
    { name: 'BAITHAK_2233', score: 360 },
    { name: 'BAITHAK_0108', score: 310 },
  ],
};

export const Storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        badges: { ...DEFAULT_SAVE.badges, ...(parsed.badges || {}) },
        bestScores: { ...DEFAULT_SAVE.bestScores, ...(parsed.bestScores || {}) },
        stars: { ...DEFAULT_SAVE.stars, ...(parsed.stars || {}) },
        leaderboard: Array.isArray(parsed.leaderboard) && parsed.leaderboard.length
          ? parsed.leaderboard
          : structuredClone(DEFAULT_SAVE.leaderboard),
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  },

  save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  },

  recordResult(gameId, score, won, starCount) {
    const data = this.load();
    if (won && gameId !== 'cup') {
      data.badges[gameId] = true;
    }
    if ((data.bestScores[gameId] || 0) < score) {
      data.bestScores[gameId] = score;
    }
    if ((data.stars[gameId] || 0) < starCount) {
      data.stars[gameId] = starCount;
    }
    this.save(data);
    return data;
  },

  addLeaderboardEntry(name, score) {
    const data = this.load();
    data.leaderboard.push({ name: name || 'BAITHAK_0001', score });
    data.leaderboard.sort((a, b) => b.score - a.score);
    data.leaderboard = data.leaderboard.slice(0, 6);
    this.save(data);
    return data;
  },

  getBadgeCount(data = this.load()) {
    return ['learn', 'build', 'connect', 'grow'].filter((k) => data.badges[k]).length;
  },
};
