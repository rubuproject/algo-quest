/* ============================================================
   ALGO QUEST — STATE (localStorage, progression, gamification)
   ============================================================ */
window.AQ_STATE = (function () {
  const KEY = 'algoquest_save_v1';
  const D = window.AQ_DATA;
  let s = null;

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function fresh() {
    const stages = {};
    D.STAGES.forEach(st => {
      stages[st.id] = { material: false, sim: false, quest: false, boss: false, unlocked: st.id === 1, completed: false };
    });
    return {
      player: {
        name: '', avatar: 'heroIdle', color: '#facc15',
        hat: null, outfit: null, pet: null,
        xp: 0, coins: 0, streak: 0, lastActive: null, createdAt: Date.now()
      },
      stages,
      inventory: [],
      achievements: [],
      stats: { bosses: 0, stages: 0, materials: 0, questsCorrect: 0, history: [] },
      daily: { date: todayKey(), index: 0, progress: 0, claimed: false },
      settings: { sound: true, music: false }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const base = fresh();
      parsed.player = Object.assign(base.player, parsed.player || {});
      parsed.stages = Object.assign(base.stages, parsed.stages || {});
      parsed.stats = Object.assign(base.stats, parsed.stats || {});
      parsed.daily = Object.assign(base.daily, parsed.daily || {});
      parsed.settings = Object.assign(base.settings, parsed.settings || {});
      parsed.achievements = parsed.achievements || [];
      parsed.inventory = parsed.inventory || [];
      return parsed;
    } catch (e) { return null; }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }

  function init() {
    s = load() || fresh();
    const today = todayKey();
    if (s.player.lastActive !== today) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      const yKey = yesterday.getFullYear() + '-' + String(yesterday.getMonth() + 1).padStart(2, '0') + '-' + String(yesterday.getDate()).padStart(2, '0');
      s.player.streak = (s.player.lastActive === yKey) ? (s.player.streak || 0) + 1 : 1;
      s.player.lastActive = today;
    }
    if (s.daily.date !== today) {
      s.daily = { date: today, index: (s.daily.index + 1) % D.DAILY_QUESTS.length, progress: 0, claimed: false };
    }
    save();
    return s;
  }

  function get() { return s; }
  function hasSave() { const x = load(); return !!(x && x.player && x.player.name); }

  function levelInfo() {
    const xp = s.player.xp;
    let cur = D.LEVELS[0], next = null;
    for (let i = 0; i < D.LEVELS.length; i++) {
      if (xp >= D.LEVELS[i].min) cur = D.LEVELS[i];
      else { next = D.LEVELS[i]; break; }
    }
    const floor = cur.min;
    const ceil = next ? next.min : cur.min + 700;
    return {
      level: cur.level, title: cur.title,
      current: xp - floor, needed: ceil - floor,
      percent: Math.min(100, Math.round(((xp - floor) / (ceil - floor)) * 100)),
      nextTitle: next ? next.title : 'Level Maksimum'
    };
  }

  function addXP(amount) {
    const before = levelInfo().level;
    s.player.xp += amount;
    const after = levelInfo().level;
    save();
    return { leveledUp: after > before, from: before, to: after };
  }

  function addCoins(amount) { s.player.coins += amount; save(); }

  function spendCoins(amount) {
    if (s.player.coins < amount) return false;
    s.player.coins -= amount; save(); return true;
  }

  function completePart(stageId, part) {
    const st = s.stages[stageId];
    if (!st || st[part]) return false;
    st[part] = true;
    if (st.material && st.sim && st.quest && st.boss) {
      st.completed = true;
      s.stats.stages = Object.values(s.stages).filter(x => x.completed).length;
      const next = s.stages[stageId + 1];
      if (next) next.unlocked = true;
      addHistory('Menyelesaikan stage ' + stageId + ' — bonus +100 XP!');
      addXP(100);
      addCoins(60);
    }
    save();
    return true;
  }

  function isUnlocked(id) { return !!(s.stages[id] && s.stages[id].unlocked); }

  function stagePercent(id) {
    const st = s.stages[id];
    if (!st) return 0;
    return Math.round(([st.material, st.sim, st.quest, st.boss].filter(Boolean).length / 4) * 100);
  }

  function overallMastery() {
    const vals = D.STAGES.map(st => stagePercent(st.id));
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  function addHistory(text) {
    s.stats.history.unshift({ text, time: Date.now() });
    if (s.stats.history.length > 40) s.stats.history.length = 40;
    save();
  }

  function logAction(text, xp, coins) {
    addHistory(text);
    if (xp) addXP(xp);
    if (coins) addCoins(coins);
  }

  function achievementMet(id) {
    switch (id) {
      case 'first_step': return !!s.stages[1].material;
      case 'logic_master': return !!s.stages[2].completed;
      case 'flowchart_explorer': return !!s.stages[3].completed;
      case 'loop_survivor': return !!s.stages[5].completed;
      case 'boss_slayer': return s.stats.bosses >= 3;
      case 'algorithm_legend': return D.STAGES.every(st => s.stages[st.id].completed);
      default: return false;
    }
  }

  function checkAchievements() {
    const unlocked = [];
    D.ACHIEVEMENTS.forEach(a => {
      if (!s.achievements.includes(a.id) && achievementMet(a.id)) {
        s.achievements.push(a.id);
        unlocked.push(a);
      }
    });
    if (unlocked.length) save();
    return unlocked;
  }

  function dailyQuest() {
    const q = {
      text: D.DAILY_QUESTS[s.daily.index],
      key: ['sim', 'quest', 'boss', 'material', 'coins'][s.daily.index],
      target: [1, 3, 1, 1, 50][s.daily.index],
      progress: s.daily.progress,
      claimed: s.daily.claimed
    };
    return q;
  }

  function dailyAdvance(key, amount) {
    const q = dailyQuest();
    if (q.claimed || q.key !== key) return false;
    s.daily.progress = Math.min(q.target, s.daily.progress + (amount || 1));
    save();
    return s.daily.progress >= q.target;
  }

  function claimDaily() {
    if (s.daily.claimed || s.daily.progress < dailyQuest().target) return false;
    s.daily.claimed = true;
    addXP(60); addCoins(40);
    addHistory('Menyelesaikan Daily Quest — +60 XP, +40 koin');
    save();
    return true;
  }

  function reset() { s = fresh(); save(); }

  init();

  return {
    get, save, reset, hasSave, levelInfo, addXP, addCoins, spendCoins,
    completePart, isUnlocked, stagePercent, overallMastery, checkAchievements,
    addHistory, logAction, dailyQuest, dailyAdvance, claimDaily, todayKey
  };
})();
