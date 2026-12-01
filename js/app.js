/* ============================================================
   ALGO QUEST — APP (routing, rendering, interactions)
   ============================================================ */
(function () {
  'use strict';

  const S = window.AQ_STATE;
  const D = window.AQ_DATA;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const esc = str => String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let currentStageId = null;
  let currentStep = 0;
  let maxStep = 0;
  let simState = null;
  let quizState = null;
  let bossState = null;
  let activeTimer = null;
  let selectedAvatar = 'heroIdle';
  let selectedColor = D.COLORS[0];
  let heroFrame = 0;

  /* ---------------- PIXEL SPRITES ---------------- */
  function drawSprite(canvas, name, scale, frame) {
    const def = D.SPRITES[name];
    if (!def || !canvas) return;
    const pattern = def.frames[(frame || 0) % def.frames.length];
    const rows = pattern.length;
    const cols = Math.max.apply(null, pattern.map(r => r.length));
    canvas.width = cols * scale;
    canvas.height = rows * scale;
    canvas.style.width = canvas.width + 'px';
    canvas.style.height = canvas.height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < pattern[y].length; x++) {
        const ch = pattern[y][x];
        const color = def.palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }

  function paintSprites(root) {
    $$('canvas[data-sprite]', root || document).forEach(c => {
      drawSprite(c, c.dataset.sprite, parseInt(c.dataset.scale || '4', 10), heroFrame);
    });
  }

  setInterval(() => {
    heroFrame = (heroFrame + 1) % 2;
    $$('canvas[data-sprite="heroIdle"]').forEach(c => drawSprite(c, 'heroIdle', parseInt(c.dataset.scale || '4', 10), heroFrame));
  }, 480);

  /* ---------------- AUDIO ---------------- */
  const AudioFX = {
    ctx: null,
    musicTimer: null,
    noteIndex: 0,
    ensure() {
      if (!this.ctx) {
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type, vol, delay) {
      const ctx = this.ensure();
      if (!ctx || !S.get().settings.sound) return;
      const t = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.02);
    },
    sfx(kind) {
      if (!S.get().settings.sound) return;
      switch (kind) {
        case 'click': this.tone(520, 0.07, 'square', 0.045); break;
        case 'correct': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.13, 'square', 0.07, i * 0.075)); break;
        case 'wrong': this.tone(180, 0.22, 'sawtooth', 0.07); this.tone(120, 0.25, 'square', 0.05, 0.06); break;
        case 'coin': [988, 1319].forEach((f, i) => this.tone(f, 0.09, 'square', 0.06, i * 0.06)); break;
        case 'hit': this.tone(90, 0.18, 'sawtooth', 0.1); break;
        case 'victory': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'square', 0.075, i * 0.11)); break;
        case 'levelup': [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.08, i * 0.09)); break;
      }
    },
    toggleMusic() {
      const st = S.get();
      st.settings.music = !st.settings.music;
      S.save();
      if (st.settings.music) this.startMusic(); else this.stopMusic();
      updateHUD();
      toast(st.settings.music ? 'Musik latar ON ♫' : 'Musik latar OFF', 'good');
    },
    startMusic() {
      this.stopMusic();
      const notes = [262, 330, 392, 330, 294, 349, 440, 349, 262, 330, 392, 523];
      const play = () => {
        if (!S.get().settings.music) return;
        const ctx = this.ensure();
        if (!ctx) return;
        const f = notes[this.noteIndex % notes.length];
        this.noteIndex++;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.022, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.3);
      };
      play();
      this.musicTimer = setInterval(play, 320);
    },
    stopMusic() { if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; } }
  };

  /* ---------------- UI HELPERS ---------------- */
  function toast(msg, kind) {
    const root = $('#toast-root');
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 2800);
  }

  function openModal(html) {
    $('#modal-root').innerHTML = '<div class="modal-backdrop"><div class="modal">' + html + '</div></div>';
    const back = $('.modal-backdrop');
    back.addEventListener('click', e => { if (e.target === back) closeModal(); });
    $$('[data-close]').forEach(b => b.addEventListener('click', closeModal));
    AudioFX.sfx('click');
  }
  function closeModal() { $('#modal-root').innerHTML = ''; }

  function transitionTo(text, cb) {
    const tr = $('#stage-transition');
    $('#transition-text').textContent = text || 'LOADING...';
    tr.classList.add('show');
    setTimeout(() => {
      if (cb) cb();
      setTimeout(() => tr.classList.remove('show'), 220);
    }, 620);
  }

  function particles(x, y, emojis, count) {
    for (let i = 0; i < (count || 10); i++) {
      const p = document.createElement('div');
      p.className = 'fx-particle';
      p.textContent = emojis[i % emojis.length];
      p.style.left = (x + (Math.random() - 0.5) * 120) + 'px';
      p.style.top = (y + (Math.random() - 0.5) * 40) + 'px';
      p.style.animationDelay = (Math.random() * 0.25) + 's';
      $('#fx-layer').appendChild(p);
      setTimeout(() => p.remove(), 1500);
    }
  }

  function celebrate() {
    const flash = document.createElement('div');
    flash.className = 'levelup-flash';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1400);
    particles(window.innerWidth / 2, window.innerHeight / 2, ['★', '✦', '⬆', '✨'], 22);
  }

  function showAchievements(list) {
    list.forEach((a, i) => {
      setTimeout(() => {
        toast('Achievement terbuka: ' + a.name + ' ' + a.icon, 'good');
        AudioFX.sfx('coin');
      }, i * 400);
    });
  }

  function updateHUD() {
    const st = S.get();
    const li = S.levelInfo();
    $('#top-xp').textContent = st.player.xp;
    $('#top-coins').textContent = st.player.coins;
    $('#top-streak').textContent = st.player.streak;
    $('#top-level').textContent = 'Lv.' + li.level;
    $('#side-name').textContent = st.player.name || 'Petualang';
    $('#side-title').textContent = li.title;
    $('#side-xp-fill').style.width = li.percent + '%';
    $('#side-xp-text').textContent = li.current + ' / ' + li.needed + ' XP';
    $('#sound-btn').classList.toggle('off', !st.settings.sound);
    $('#music-btn').classList.toggle('off', !st.settings.music);
    $('#title-sound').classList.toggle('off', !st.settings.sound);
    $('#title-sound').textContent = st.settings.sound ? '♪ ON' : '♪ OFF';
    const info = $('#title-save-info');
    if (S.hasSave()) {
      info.innerHTML = 'Save ditemukan: <b>' + esc(st.player.name) + '</b> · Level ' + li.level + ' · ' + st.player.xp + ' XP';
    } else {
      info.textContent = 'Belum ada petualangan. Mulai petualangan pertamamu!';
    }
  }

  function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $('#' + id).classList.add('active');
    updateHUD();
  }

  function showView(name) {
    clearInterval(activeTimer); activeTimer = null;
    $$('.view').forEach(v => v.classList.remove('active'));
    $('#view-' + name).classList.add('active');
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === name));
    $('#sidebar').classList.remove('open');
    if (name === 'dashboard') renderDashboard();
    if (name === 'map') renderMap();
    if (name === 'inventory') renderInventory();
    if (name === 'achievement') renderAchievement();
    if (name === 'profile') renderProfile();
    paintSprites($('#view-' + name));
  }

  function enterGame() {
    transitionTo('MEMUAT DUNIA...', () => {
      showScreen('screen-game');
      showView('dashboard');
      if (!S.get().stats.history.length) {
        setTimeout(showHelp, 500);
      }
    });
  }

  /* ---------------- CREATE PLAYER ---------------- */
  function renderCreate() {
    const wrap = $('#avatar-picker');
    wrap.innerHTML = D.AVATARS.map(a =>
      '<button class="avatar-opt' + (a === selectedAvatar ? ' selected' : '') + '" data-avatar="' + a + '"><canvas data-sprite="' + a + '" data-scale="3"></canvas></button>'
    ).join('');
    const colors = $('#color-picker');
    colors.innerHTML = D.COLORS.map(c =>
      '<button class="color-opt' + (c === selectedColor ? ' selected' : '') + '" data-color="' + c + '" style="background:' + c + '"></button>'
    ).join('');
    $$('[data-avatar]', wrap).forEach(b => b.addEventListener('click', () => {
      selectedAvatar = b.dataset.avatar;
      $$('.avatar-opt', wrap).forEach(x => x.classList.toggle('selected', x === b));
      AudioFX.sfx('click'); paintSprites(wrap);
    }));
    $$('[data-color]', colors).forEach(b => b.addEventListener('click', () => {
      selectedColor = b.dataset.color;
      $$('.color-opt', colors).forEach(x => x.classList.toggle('selected', x === b));
      AudioFX.sfx('click');
    }));
    paintSprites(wrap);
  }

  /* ---------------- DASHBOARD ---------------- */
  function renderDashboard() {
    const st = S.get(), li = S.levelInfo();
    const activeStage = D.STAGES.find(s => S.isUnlocked(s.id) && !st.stages[s.id].completed) || D.STAGES[5];
    const daily = S.dailyQuest();
    const earned = st.achievements.length;
    $('#view-dashboard').innerHTML = `
      <div class="view-head">
        <div><div class="view-title">GAME WORLD</div><div class="view-desc">Selamat datang kembali di Algorithm Kingdom, ${esc(st.player.name)}!</div></div>
        <div class="subheading">HARI KE-${st.player.streak} · STREAK AKTIF ♨</div>
      </div>
      <div class="dash-grid">
        <div class="dash-hero pixel-panel">
          <canvas data-sprite="${esc(st.player.avatar)}" data-scale="7"></canvas>
          <div class="dash-hero-info">
            <div class="hello">SELAMAT DATANG, PETUALANG!</div>
            <div class="hero-name">${esc(st.player.name)}</div>
            <div class="hero-title">LV.${li.level} · ${li.title}</div>
            <div class="hero-xp-row">
              <div class="big-track"><div class="big-fill" style="width:${li.percent}%"></div><span>${st.player.xp} XP / LV ${li.level + 1}</span></div>
            </div>
          </div>
        </div>
        <div class="dash-card pixel-panel">
          <div class="card-title">STATUS PETUALANG</div>
          <div class="stat-row"><span class="stat-label">Level</span><span class="stat-value gold">${li.level} — ${li.title}</span></div>
          <div class="stat-row"><span class="stat-label">Total XP</span><span class="stat-value">${st.player.xp}</span></div>
          <div class="stat-row"><span class="stat-label">Koin</span><span class="stat-value gold">${st.player.coins} ◉</span></div>
          <div class="stat-row"><span class="stat-label">Stage Selesai</span><span class="stat-value green">${st.stats.stages} / 6</span></div>
          <div class="stat-row"><span class="stat-label">Boss Dikalahkan</span><span class="stat-value">${st.stats.bosses}</span></div>
          <div class="stat-row"><span class="stat-label">Achievement</span><span class="stat-value gold">${earned} / ${D.ACHIEVEMENTS.length}</span></div>
          <div class="badge-row">${D.ACHIEVEMENTS.map(a => `<div class="badge-mini${st.achievements.includes(a.id) ? ' earned' : ''}" title="${a.name}">${a.icon}</div>`).join('')}</div>
        </div>
        <div class="dash-card pixel-panel">
          <div class="card-title">MISI & QUEST</div>
          <div class="mission-box">
            <div class="mission-label">◆ CURRENT MISSION</div>
            <div class="mission-text">${st.stages[activeStage.id].completed ? 'Semua wilayah telah ditaklukkan! Kamu adalah Algorithm Legend.' : 'Masuki <b>' + activeStage.name + '</b> dan selesaikan seluruh tantangannya.'}</div>
          </div>
          <div class="daily-box">
            <div class="mission-label">◆ DAILY QUEST</div>
            <div class="mission-text">${daily.text}</div>
            <div class="progress-mini"><div style="width:${Math.round(daily.progress / daily.target * 100)}%"></div></div>
            <div class="daily-reward">Progres: ${daily.progress}/${daily.target} · Hadiah: +60 XP & +40 koin</div>
            <button class="btn btn-gold btn-sm" id="claim-daily" style="margin-top:12px" ${(daily.claimed || daily.progress < daily.target) ? 'disabled' : ''}>${daily.claimed ? 'SUDAH DIAMBIL ✓' : 'AMBIL HADIAH'}</button>
          </div>
        </div>
        <div class="quick-actions">
          <button class="btn btn-primary" id="dash-map">✦ BUKA LEARNING MAP</button>
          <button class="btn btn-secondary" id="dash-inv">▣ INVENTORY</button>
          <button class="btn btn-ghost" id="dash-help">? HOW TO PLAY</button>
        </div>
      </div>`;
    $('#claim-daily').addEventListener('click', () => {
      if (S.claimDaily()) { AudioFX.sfx('coin'); toast('Daily Quest selesai! +60 XP, +40 koin', 'good'); updateHUD(); renderDashboard(); }
    });
    $('#dash-map').addEventListener('click', () => { AudioFX.sfx('click'); showView('map'); });
    $('#dash-inv').addEventListener('click', () => { AudioFX.sfx('click'); showView('inventory'); });
    $('#dash-help').addEventListener('click', showHelp);
  }

  /* ---------------- LEARNING MAP ---------------- */
  function renderMap() {
    const html = D.STAGES.map(st => {
      const p = S.get().stages[st.id];
      const prog = S.stagePercent(st.id);
      const status = p.completed ? 'status-done' : (p.unlocked ? 'status-open' : 'status-locked');
      const statusText = p.completed ? 'SELESAI ✓' : (p.unlocked ? 'TERBUKA' : 'TERKUNCI 🔒');
      return `<div class="stage-card${p.unlocked ? '' : ' locked'}${p.completed ? ' completed' : ''}">
        <div class="stage-art"><span class="stage-num">STAGE ${st.id}</span><canvas data-sprite="${st.art}" data-scale="5"></canvas></div>
        <div class="stage-info">
          <h3>${st.name.toUpperCase()}</h3>
          <p>${st.indo} — ${st.desc}</p>
          <div class="stage-meta">
            <span class="tag diff-${st.difficulty}">${st.difficulty === 1 ? 'MUDAH' : st.difficulty === 2 ? 'SEDANG' : 'SULIT'}</span>
            <span class="tag ${status}">${statusText}</span>
            <span class="tag">${prog}% COMPLETE</span>
          </div>
          <div class="stage-bar"><div style="width:${prog}%"></div></div>
        </div>
        <div class="stage-action">
          ${p.unlocked
            ? `<button class="btn ${p.completed ? 'btn-gold' : 'btn-primary'}" data-enter="${st.id}">${p.completed ? 'MAIN LAGI' : 'ENTER STAGE ▶'}</button>`
            : `<button class="btn btn-sm" disabled>TERKUNCI</button><div class="lock-note">Selesaikan Stage ${st.id - 1} untuk membuka wilayah ini.</div>`}
        </div>
      </div>`;
    }).join('');
    $('#view-map').innerHTML = `
      <div class="view-head"><div><div class="view-title">LEARNING MAP</div><div class="view-desc">Pilih wilayah petualangan. Setiap stage membuka konsep algoritma baru.</div></div>
      <div class="subheading">PROGRES KESELURUHAN: ${S.overallMastery()}%</div></div>
      <div class="map-wrap"><div class="map-track"></div><div class="stage-list">${html}</div>
      <div class="map-legend"><span><i class="legend-dot" style="background:#16a34a"></i>Terbuka</span><span><i class="legend-dot" style="background:#facc15"></i>Selesai</span><span><i class="legend-dot" style="background:#475569"></i>Terkunci</span></div></div>`;
    $$('[data-enter]').forEach(b => b.addEventListener('click', () => { AudioFX.sfx('click'); openStage(parseInt(b.dataset.enter, 10)); }));
  }

  /* ---------------- STAGE FLOW ---------------- */
  const STEP_LABELS = [
    { ico: '📖', label: 'STORY' }, { ico: '📚', label: 'MATERIAL' }, { ico: '🎮', label: 'SIMULASI' },
    { ico: '❓', label: 'MINI QUEST' }, { ico: '⚔️', label: 'BOSS' }, { ico: '🏆', label: 'REWARD' }
  ];

  function openStage(id) {
    if (!S.isUnlocked(id)) { toast('Stage masih terkunci!', 'err'); return; }
    currentStageId = id;
    currentStep = 0;
    const p = S.get().stages[id];
    maxStep = 0;
    if (p.material) maxStep = 1;
    if (p.sim) maxStep = 2;
    if (p.quest) maxStep = 3;
    if (p.boss) maxStep = 4;
    if (p.completed) maxStep = 5;
    transitionTo('MEMASUKI ' + D.STAGES[id - 1].name.toUpperCase(), () => {
      showView('stage');
      renderStage();
    });
  }

  function renderStage() {
    const st = D.STAGES[currentStageId - 1];
    const p = S.get().stages[currentStageId];
    const pills = STEP_LABELS.map((l, i) => {
      const done = i === 0 ? true : (i === 5 ? p.completed : p[['', 'material', 'sim', 'quest', 'boss'][i]]);
      const cls = i === currentStep ? 'current' : done ? 'done' : 'locked';
      return `<button class="step-pill ${cls}" data-step="${i}" ${i <= maxStep ? '' : 'disabled'}><span class="step-ico">${l.ico}</span>${l.label}</button>`;
    }).join('');
    $('#view-stage').innerHTML = `
      <div class="stage-header">
        <button class="back-btn" id="stage-back">◀ KEMBALI</button>
        <div class="stage-header-text"><h2>STAGE ${st.id} — ${st.name.toUpperCase()}</h2><p>${st.indo} · ${st.desc}</p></div>
        <button class="btn btn-ghost btn-sm" id="stage-map">✦ PETA</button>
      </div>
      <div class="step-nav">${pills}</div>
      <div id="stage-panel" class="stage-panel pixel-panel"></div>`;
    $('#stage-back').addEventListener('click', () => { AudioFX.sfx('click'); showView('map'); });
    $('#stage-map').addEventListener('click', () => { AudioFX.sfx('click'); showView('map'); });
    $$('[data-step]').forEach(b => b.addEventListener('click', () => {
      const step = parseInt(b.dataset.step, 10);
      if (step > maxStep) return;
      clearInterval(activeTimer); activeTimer = null;
      currentStep = step; AudioFX.sfx('click'); renderStage();
    }));
    renderStep();
  }

  function renderStep() {
    clearInterval(activeTimer); activeTimer = null;
    switch (currentStep) {
      case 0: renderStory(); break;
      case 1: renderMaterial(); break;
      case 2: renderSimulation(); break;
      case 3: renderQuiz(); break;
      case 4: renderBoss(); break;
      case 5: renderBossVictory(true); break;
    }
  }

  function nextStep() {
    currentStep++;
    maxStep = Math.max(maxStep, currentStep);
    AudioFX.sfx('click');
    renderStage();
  }

  function awardPart(part, xp, coins, label, step) {
    const before = S.levelInfo().level;
    const first = S.completePart(currentStageId, part);
    if (!first) { nextStep(); return false; }
    S.logAction(label, xp, coins);
    if (coins) S.dailyAdvance('coins', coins);
    if (part !== 'quest') S.dailyAdvance(part, 1);
    showAchievements(S.checkAchievements());
    updateHUD();
    const after = S.levelInfo().level;
    if (after > before) { celebrate(); AudioFX.sfx('levelup'); toast('LEVEL UP! Kamu naik ke Level ' + after + ' — ' + S.levelInfo().title, 'good'); }
    if (step !== undefined) { currentStep = step; maxStep = Math.max(maxStep, step); renderStage(); }
    return true;
  }

  function renderStory() {
    const st = D.STAGES[currentStageId - 1];
    $('#stage-panel').innerHTML = `
      <div class="story-scene">
        <canvas data-sprite="${st.story.sprite}" data-scale="7"></canvas>
        <div class="story-text"><div class="quote">"Cerita dari ${st.indo}"</div><div class="dialogue">${st.story.text}</div></div>
      </div>
      <div class="tip-box">Di stage ini kamu akan belajar: <b>${st.desc}</b></div>
      <div class="panel-actions"><button class="btn btn-primary" id="story-next">LANJUT KE MATERI ▶</button></div>`;
    $('#story-next').addEventListener('click', nextStep);
    paintSprites($('#stage-panel'));
  }

  function renderMaterial() {
    const st = D.STAGES[currentStageId - 1];
    const p = S.get().stages[currentStageId];
    const blocks = st.material.map(b => {
      if (b.type === 'text') return `<div class="material-block"><h3>◆ ${b.title}</h3><p>${b.body}</p></div>`;
      if (b.type === 'list') return `<div class="material-block"><h3>◆ ${b.title}</h3><ul>${b.items.map(i => '<li>' + i + '</li>').join('')}</ul></div>`;
      if (b.type === 'code') return `<div class="material-block"><h3>◆ ${b.title}</h3><div class="code-box">${b.code}</div></div>`;
      if (b.type === 'tip') return `<div class="tip-box">${b.text}</div>`;
      return '';
    }).join('');
    $('#stage-panel').innerHTML = `<div class="card-title">MATERI PEMBELAJARAN</div>${blocks}
      <div class="panel-actions"><button class="btn ${p.material ? 'btn-green' : 'btn-primary'}" id="material-done">${p.material ? 'MATERI SELESAI ✓ · LANJUT' : 'SUDAH PAHAM · +30 XP ▶'}</button></div>`;
    $('#material-done').addEventListener('click', () => {
      AudioFX.sfx('click');
      awardPart('material', 30, 10, 'Menyelesaikan materi ' + st.name, 2);
      toast('Materi selesai! +30 XP', 'good');
    });
  }

  /* ---------------- SIMULATIONS ---------------- */
  function renderSimulation() {
    const sim = D.STAGES[currentStageId - 1].simulation;
    const p = S.get().stages[currentStageId];
    let body = '';
    if (sim.type === 'sequence' || sim.type === 'flowchart') body = renderDragSim(sim);
    else if (sim.type === 'logic') body = renderLogicSim(sim);
    else if (sim.type === 'loop') body = renderLoopSim(sim);
    $('#stage-panel').innerHTML = `<div class="card-title">${sim.title.toUpperCase()}</div><div class="sim-intro">${sim.intro}</div>${body}
      <div class="panel-actions"><button class="btn ${p.sim ? 'btn-green' : 'btn-ghost'}" id="sim-skip">${p.sim ? 'LANJUT KE MINI QUEST ▶' : 'LEWATI SIMULASI ▶'}</button></div>`;
    $('#sim-skip').addEventListener('click', () => { AudioFX.sfx('click'); nextStep(); });
    if (sim.type === 'sequence' || sim.type === 'flowchart') bindDragSim(sim);
    if (sim.type === 'logic') bindLogicSim(sim);
    if (sim.type === 'loop') bindLoopSim(sim);
  }

  function renderDragSim(sim) {
    const isFlow = sim.type === 'flowchart';
    simState = { slots: new Array(sim.correct.length).fill(null), solved: false };
    const pool = isFlow
      ? sim.symbols.map(sy => `<div class="flow-sym ${sy.type}" draggable="true" data-idx="${sy.id}" title="${sy.label}">${sy.label}</div>`).join('')
      : sim.items.map((it, i) => `<div class="drag-item" draggable="true" data-idx="${i}">${esc(it)}</div>`).join('');
    const slots = sim.correct.map((_, i) =>
      isFlow
        ? `<div class="flow-slot drop-slot" data-slot="${i}">${i + 1}</div>`
        : `<div class="drop-slot" data-slot="${i}"><span class="slot-num">${i + 1}.</span><span class="slot-label"></span></div>`
    ).join('');
    return `<div class="sim-workspace">
      <div class="sim-col"><h4>${isFlow ? 'KUMPULAN SIMBOL' : 'LANGKAH TERSEDIA'}</h4><div class="${isFlow ? 'flow-symbols' : 'drag-pool'}" id="sim-pool">${pool}</div></div>
      <div class="sim-col"><h4>URUTAN BENAR</h4><div class="drop-zone" id="sim-slots">${slots}</div></div>
    </div>
    <div class="sim-controls"><button class="btn btn-green btn-sm" id="sim-check">CEK JAWABAN</button><button class="btn btn-ghost btn-sm" id="sim-reset">↺ RESET</button></div>
    <div class="sim-result" id="sim-result">Seret item ke kotak urutan, atau klik item untuk menempatkannya.</div>`;
  }

  function bindDragSim(sim) {
    const isFlow = sim.type === 'flowchart';
    const labelOf = id => isFlow ? (sim.symbols.find(s => s.id === id) || {}).label : sim.items[parseInt(id, 10)];

    function renderSlots() {
      $$('.drop-slot').forEach(slot => {
        const i = parseInt(slot.dataset.slot, 10);
        const id = simState.slots[i];
        if (id) {
          slot.classList.add('filled');
          if (isFlow) {
            const sy = sim.symbols.find(s => s.id === id);
            slot.className = 'flow-sym flow-slot drop-slot filled ' + (sy ? sy.type : '');
            slot.innerHTML = labelOf(id);
          } else {
            slot.innerHTML = '<span class="slot-num">' + (i + 1) + '.</span><span class="slot-label">' + esc(labelOf(id)) + '</span>';
          }
        } else {
          slot.classList.remove('filled');
          if (isFlow) { slot.className = 'flow-slot drop-slot'; slot.textContent = (i + 1); }
          else slot.innerHTML = '<span class="slot-num">' + (i + 1) + '.</span><span class="slot-label"></span>';
        }
      });
      const pool = $('#sim-pool');
      $$('[data-idx]', pool).forEach(el => {
        const id = el.dataset.idx;
        el.style.display = simState.slots.indexOf(id) >= 0 ? 'none' : (isFlow ? 'grid' : 'block');
      });
    }

    function place(id, slotIndex) {
      const existing = simState.slots.indexOf(id);
      if (existing >= 0) simState.slots[existing] = null;
      let target = slotIndex;
      if (target === undefined || simState.slots[target]) target = simState.slots.indexOf(null);
      if (target < 0) return;
      simState.slots[target] = id;
      simState.solved = false;
      AudioFX.sfx('click');
      renderSlots();
    }

    $$('#sim-pool [data-idx]').forEach(el => {
      el.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', 'item:' + el.dataset.idx); el.classList.add('dragging'); });
      el.addEventListener('dragend', () => el.classList.remove('dragging'));
      el.addEventListener('click', () => place(el.dataset.idx));
    });
    $$('.drop-slot').forEach(slot => {
      slot.addEventListener('dragover', e => { e.preventDefault(); slot.classList.add('over'); });
      slot.addEventListener('dragleave', () => slot.classList.remove('over'));
      slot.addEventListener('drop', e => {
        e.preventDefault(); slot.classList.remove('over');
        const data = e.dataTransfer.getData('text/plain');
        if (data.indexOf('item:') === 0) place(data.slice(5), parseInt(slot.dataset.slot, 10));
      });
      slot.addEventListener('click', () => {
        const i = parseInt(slot.dataset.slot, 10);
        if (simState.slots[i]) { simState.slots[i] = null; AudioFX.sfx('click'); renderSlots(); }
      });
    });
    $('#sim-check').addEventListener('click', () => {
      if (simState.slots.indexOf(null) >= 0) { $('#sim-result').className = 'sim-result bad'; $('#sim-result').textContent = 'Belum semua kotak terisi. Lengkapi dulu ya!'; AudioFX.sfx('wrong'); return; }
      const got = simState.slots.map(id => isFlow ? id : parseInt(id, 10));
      const ok = JSON.stringify(got) === JSON.stringify(sim.correct);
      if (ok) {
        simState.solved = true;
        $('#sim-result').className = 'sim-result good';
        $('#sim-result').innerHTML = '<b>PAS! ' + sim.success + '</b>';
        AudioFX.sfx('correct');
        particles(window.innerWidth / 2, window.innerHeight / 2, ['✦', '★', '✨'], 12);
        awardPart('sim', 30, 15, 'Menyelesaikan simulasi ' + D.STAGES[currentStageId - 1].name, undefined);
        toast('Simulasi berhasil! +30 XP', 'good');
        const btn = $('#sim-skip'); if (btn) { btn.textContent = 'LANJUT KE MINI QUEST ▶'; btn.classList.add('btn-green'); }
      } else {
        $('#sim-result').className = 'sim-result bad';
        $('#sim-result').textContent = 'Urutan belum tepat. Coba pikirkan lagi langkahnya, lalu RESET dan susun ulang.';
        AudioFX.sfx('wrong');
      }
    });
    $('#sim-reset').addEventListener('click', () => {
      simState.slots = new Array(sim.correct.length).fill(null);
      $('#sim-result').className = 'sim-result';
      $('#sim-result').textContent = 'Seret item ke kotak urutan, atau klik item untuk menempatkannya.';
      AudioFX.sfx('click'); renderSlots();
    });
    renderSlots();
  }

  function renderLogicSim(sim) {
    simState = { idx: 0 };
    return `<div id="logic-case"></div><div class="sim-result" id="logic-result">Pilih jawaban yang paling tepat.</div>`;
  }

  function bindLogicSim(sim) {
    function showCase() {
      const c = sim.cases[simState.idx];
      if (!c) {
        $('#logic-case').innerHTML = '<div class="tip-box"><b>Semua gerbang terbuka! ' + sim.success + '</b></div>';
        $('#logic-result').className = 'sim-result good';
        $('#logic-result').textContent = 'Simulasi logika selesai!';
        awardPart('sim', 30, 15, 'Menyelesaikan simulasi Logic Forest', undefined);
        AudioFX.sfx('correct');
        const btn = $('#sim-skip'); if (btn) { btn.textContent = 'LANJUT KE MINI QUEST ▶'; btn.classList.add('btn-green'); }
        return;
      }
      $('#logic-case').innerHTML = `<div class="sim-col"><h4>TEKA-TEKI ${simState.idx + 1} / ${sim.cases.length}</h4>
        <div class="quiz-q" style="font-size:15px">${c.q}</div>
        <div class="logic-grid">${c.options.map((o, i) => `<button class="logic-btn" data-opt="${i}">${o.label}</button>`).join('')}</div></div>`;
      $$('[data-opt]').forEach(b => b.addEventListener('click', () => {
        const o = c.options[parseInt(b.dataset.opt, 10)];
        const res = $('#logic-result');
        if (o.correct) {
          b.classList.add('active'); res.className = 'sim-result good';
          res.textContent = 'BENAR! ' + o.explain;
          AudioFX.sfx('correct');
          setTimeout(() => { simState.idx++; showCase(); }, 900);
        } else {
          res.className = 'sim-result bad'; res.textContent = 'Belum tepat. ' + o.explain + ' Coba lagi!';
          AudioFX.sfx('wrong');
        }
      }));
    }
    showCase();
  }

  function renderLoopSim(sim) {
    simState = { run: false };
    return `<div class="sim-controls">
      <label>Jenis Loop:</label>
      <select id="loop-type"><option value="for">FOR</option><option value="while">WHILE</option><option value="dowhile">DO WHILE</option></select>
      <label>Jumlah putaran:</label><input id="loop-n" type="number" min="1" max="10" value="4">
      <button class="btn btn-primary btn-sm" id="loop-run">▶ JALANKAN</button>
    </div>
    <div class="sim-col"><h4>LOG EKSEKUSI</h4><div class="trace-box" id="loop-trace" style="height:170px">Tekan JALANKAN untuk melihat langkah eksekusi...</div></div>
    <div class="sim-result" id="loop-result">Perhatikan bagaimana variabel i berubah setiap putaran.</div>`;
  }

  function bindLoopSim(sim) {
    $('#loop-run').addEventListener('click', () => {
      const type = $('#loop-type').value;
      const n = Math.min(10, Math.max(1, parseInt($('#loop-n').value, 10) || 4));
      const trace = $('#loop-trace');
      const result = $('#loop-result');
      trace.textContent = '';
      let lines = [];
      lines.push('>> PROGRAM DIMULAI');
      lines.push('SET i = 1');
      if (type === 'for') {
        lines.push('FOR i = 1 TO ' + n);
        for (let i = 1; i <= n; i++) lines.push('  [putaran ' + i + '] OUTPUT "Naik tangga ' + i + '"');
        lines.push('NEXT i → i = ' + (n + 1) + ' (loop berhenti)');
      } else if (type === 'while') {
        lines.push('WHILE i <= ' + n + ' DO');
        for (let i = 1; i <= n; i++) { lines.push('  [cek] i=' + i + ' <= ' + n + ' → BENAR'); lines.push('    OUTPUT "Naik tangga ' + i + '"'); lines.push('    i = i + 1 → ' + (i + 1)); }
        lines.push('  [cek] i=' + (n + 1) + ' <= ' + n + ' → SALAH, keluar');
        lines.push('END WHILE');
      } else {
        lines.push('DO');
        let i = 1;
        do { lines.push('  OUTPUT "Naik tangga ' + i + '" (dijalankan dulu)'); i++; lines.push('  WHILE i <= ' + n + ' → ' + (i <= n ? 'BENAR, ulang' : 'SALAH, keluar')); } while (i <= n);
      }
      lines.push('>> PROGRAM SELESAI');
      let idx = 0;
      const timer = setInterval(() => {
        trace.textContent = lines.slice(0, ++idx).join('\n');
        trace.scrollTop = trace.scrollHeight;
        if (idx >= lines.length) {
          clearInterval(timer);
          simState.run = true;
          result.className = 'sim-result good';
          result.textContent = 'Selesai! ' + n + ' putaran berhasil dijalankan dengan ' + type.toUpperCase() + '. +30 XP';
          AudioFX.sfx('correct');
          awardPart('sim', 30, 15, 'Menyelesaikan simulasi Loop Mountain', undefined);
          toast('Simulasi berhasil! +30 XP', 'good');
          const btn = $('#sim-skip'); if (btn) { btn.textContent = 'LANJUT KE MINI QUEST ▶'; btn.classList.add('btn-green'); }
        }
      }, 110);
    });
  }

  /* ---------------- MINI QUEST ---------------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function renderQuiz() {
    const p = S.get().stages[currentStageId];
    if (!quizState || quizState.stageId !== currentStageId) quizState = { stageId: currentStageId, idx: 0, hearts: 3, answered: false };
    if (p.quest) { renderQuestDone(); return; }
    renderQuestion();
  }

  function renderQuestDone() {
    $('#stage-panel').innerHTML = `<div class="victory-wrap"><div class="victory-title">MINI QUEST SELESAI ✓</div>
      <p class="victory-sub">Kamu sudah menjawab semua pertanyaan Mini Quest di stage ini dengan benar.</p>
      <button class="btn btn-primary" id="quest-next">LANJUT KE BOSS BATTLE ▶</button></div>`;
    $('#quest-next').addEventListener('click', nextStep);
  }

  function renderQuestion() {
    const quests = D.STAGES[currentStageId - 1].quests;
    const q = quests[quizState.idx];
    if (!q) { finishQuiz(); return; }
    let opts = '';
    if (q.type === 'order') {
      quizState.order = { slots: new Array(q.items.length).fill(null), pool: shuffle(q.items.map((_, i) => i)) };
      opts = `<div class="sim-workspace">
        <div class="sim-col"><h4>PILIHAN (ACAK)</h4><div class="drag-pool" id="q-pool">${quizState.order.pool.map(i => `<div class="drag-item" draggable="true" data-idx="${i}">${esc(q.items[i])}</div>`).join('')}</div></div>
        <div class="sim-col"><h4>URUTAN JAWABAN</h4><div class="drop-zone" id="q-slots">${q.items.map((_, i) => `<div class="drop-slot" data-slot="${i}"><span class="slot-num">${i + 1}.</span><span class="slot-label"></span></div>`).join('')}</div></div>
      </div><div class="sim-controls"><button class="btn btn-green btn-sm" id="q-check">CEK JAWABAN</button></div>`;
    } else if (q.type === 'tf') {
      opts = `<div class="tf-row"><button class="quiz-opt" data-opt="1"><span class="opt-key">B</span> BENAR</button><button class="quiz-opt" data-opt="0"><span class="opt-key">S</span> SALAH</button></div>`;
    } else {
      opts = `<div class="quiz-options">${q.options.map((o, i) => `<button class="quiz-opt" data-opt="${i}"><span class="opt-key">${'ABCD'[i]}</span> ${esc(o)}</button>`).join('')}</div>`;
    }
    $('#stage-panel').innerHTML = `
      <div class="quiz-head"><div class="quiz-counter">MINI QUEST · SOAL ${quizState.idx + 1} / ${quests.length}</div>
      <div class="quiz-hearts">${'♥'.repeat(quizState.hearts)}${'♡'.repeat(3 - quizState.hearts)}</div></div>
      <div class="quiz-q">${q.q}</div>${opts}<div id="quiz-feedback"></div>`;

    if (q.type === 'order') bindOrderQuestion(q);
    else $$('[data-opt]').forEach(b => b.addEventListener('click', () => answerQuestion(q, parseInt(b.dataset.opt, 10), b)));
  }

  function bindOrderQuestion(q) {
    function render() {
      $$('#q-slots .drop-slot').forEach(slot => {
        const i = parseInt(slot.dataset.slot, 10);
        const id = quizState.order.slots[i];
        slot.classList.toggle('filled', id !== null);
        slot.innerHTML = '<span class="slot-num">' + (i + 1) + '.</span><span class="slot-label">' + (id !== null ? esc(q.items[id]) : '') + '</span>';
      });
      $$('#q-pool [data-idx]').forEach(el => { el.style.display = quizState.order.slots.indexOf(parseInt(el.dataset.idx, 10)) >= 0 ? 'none' : 'block'; });
    }
    function place(id, slotIndex) {
      const existing = quizState.order.slots.indexOf(id);
      if (existing >= 0) quizState.order.slots[existing] = null;
      let t = slotIndex;
      if (t === undefined || quizState.order.slots[t] !== null) t = quizState.order.slots.indexOf(null);
      if (t < 0) return;
      quizState.order.slots[t] = id; AudioFX.sfx('click'); render();
    }
    $$('#q-pool [data-idx]').forEach(el => {
      el.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', el.dataset.idx); el.classList.add('dragging'); });
      el.addEventListener('dragend', () => el.classList.remove('dragging'));
      el.addEventListener('click', () => place(parseInt(el.dataset.idx, 10)));
    });
    $$('#q-slots .drop-slot').forEach(slot => {
      slot.addEventListener('dragover', e => { e.preventDefault(); slot.classList.add('over'); });
      slot.addEventListener('dragleave', () => slot.classList.remove('over'));
      slot.addEventListener('drop', e => { e.preventDefault(); slot.classList.remove('over'); place(parseInt(e.dataTransfer.getData('text/plain'), 10), parseInt(slot.dataset.slot, 10)); });
      slot.addEventListener('click', () => { const i = parseInt(slot.dataset.slot, 10); if (quizState.order.slots[i] !== null) { quizState.order.slots[i] = null; AudioFX.sfx('click'); render(); } });
    });
    $('#q-check').addEventListener('click', () => {
      if (quizState.order.slots.indexOf(null) >= 0) { toast('Lengkapi semua urutan dulu!', 'err'); AudioFX.sfx('wrong'); return; }
      const ok = JSON.stringify(quizState.order.slots) === JSON.stringify(q.answer);
      if (ok) correctFeedback('Urutan tepat! ' + q.hint);
      else wrongFeedback(q.hint);
    });
    render();
  }

  function correctFeedback(extra) {
    $$('.quiz-opt').forEach(b => b.disabled = true);
    const fb = $('#quiz-feedback');
    fb.innerHTML = `<div class="quiz-feedback"><b>EXCELLENT! JAWABAN BENAR</b>${extra || 'Pertahankan semangatmu!'}</div>`;
    AudioFX.sfx('correct');
    S.addHistory('Menjawab benar mini quest di Stage ' + currentStageId);
    const dailyDone = S.dailyAdvance('quest', 1);
    if (dailyDone) toast('Daily Quest selesai! Ambil hadiahmu di Game World.', 'good');
    quizState.answered = true;
    setTimeout(() => { quizState.idx++; quizState.answered = false; renderQuestion(); }, 1100);
  }

  function wrongFeedback(hint) {
    quizState.hearts--;
    const fb = $('#quiz-feedback');
    fb.innerHTML = `<div class="quiz-feedback bad"><b>OOPS! COBA LAGI</b>Oops! Coba lagi. Pelajari petunjuk berikut: ${hint}</div>`;
    AudioFX.sfx('wrong');
    $('.stage-panel').classList.add('shake');
    setTimeout(() => $('.stage-panel') && $('.stage-panel').classList.remove('shake'), 420);
    if (quizState.hearts <= 0) {
      setTimeout(() => {
        $('#stage-panel').innerHTML = `<div class="victory-wrap"><div class="victory-title" style="color:#fca5a5">NYAWA HABIS!</div>
          <p class="victory-sub">Jangan menyerah. Pelajari kembali materinya, lalu coba mini quest lagi.</p>
          <button class="btn btn-primary" id="q-retry">↺ COBA LAGI</button> <button class="btn btn-ghost" id="q-material">BACA MATERI</button></div>`;
        $('#q-retry').addEventListener('click', () => { quizState = { stageId: currentStageId, idx: 0, hearts: 3, answered: false }; AudioFX.sfx('click'); renderQuestion(); });
        $('#q-material').addEventListener('click', () => { currentStep = 1; renderStage(); });
      }, 900);
    }
  }

  function answerQuestion(q, ans, btn) {
    if (quizState.answered) return;
    const correct = q.type === 'tf' ? ans === (q.answer ? 1 : 0) : ans === q.answer;
    if (correct) { btn.classList.add('correct'); correctFeedback('Jawaban benar! Pertahankan semangatmu!'); }
    else { btn.classList.add('wrong'); wrongFeedback(q.hint); }
  }

  function finishQuiz() {
    awardPart('quest', 50, 25, 'Menyelesaikan Mini Quest Stage ' + currentStageId, 4);
    toast('Mini Quest selesai! +50 XP', 'good');
    AudioFX.sfx('victory');
  }

  /* ---------------- BOSS BATTLE ---------------- */
  function renderBoss() {
    const st = D.STAGES[currentStageId - 1];
    const p = S.get().stages[currentStageId];
    if (p.boss) { renderBossVictory(false); return; }
    if (!p.material || !p.sim || !p.quest) {
      $('#stage-panel').innerHTML = `<div class="victory-wrap"><div class="victory-title" style="font-size:16px">BOSS BELUM TERBUKA</div>
        <p class="victory-sub">Selesaikan Material, Simulasi, dan Mini Quest terlebih dahulu sebelum menantang bos.</p>
        <button class="btn btn-primary" data-goto="1">📚 MATERIAL</button>
        <button class="btn btn-secondary" data-goto="2">🎮 SIMULASI</button>
        <button class="btn btn-ghost" data-goto="3">❓ MINI QUEST</button></div>`;
      $$('[data-goto]').forEach(b => b.addEventListener('click', () => { currentStep = parseInt(b.dataset.goto, 10); AudioFX.sfx('click'); renderStage(); }));
      return;
    }
    if (!bossState || bossState.stageId !== currentStageId) {
      bossState = { stageId: currentStageId, hp: 100, lives: 3, idx: 0, answered: false, time: 45 };
    }
    renderBossQuestion();
  }

  function renderBossQuestion() {
    const boss = D.STAGES[currentStageId - 1].boss;
    const q = boss.questions[bossState.idx];
    if (!q) { winBoss(); return; }
    $('#stage-panel').innerHTML = `
      <div class="boss-arena pixel-panel">
        <div class="boss-sky"></div>
        <div class="boss-stage">
          <div class="boss-top">
            <div><div class="boss-name">⚔ ${boss.name.toUpperCase()}</div><div class="boss-sub">${boss.intro}</div>
              <div class="hp-wrap"><div class="hp-label"><span>BOSS HP</span><span id="boss-hp-text">${bossState.hp}/100</span></div><div class="hp-track"><div class="hp-fill" id="boss-hp-fill" style="width:${bossState.hp}%"></div></div></div>
            </div>
            <div class="player-hp"><div class="hp-label"><span>NYAWAMU</span><span>${'♥'.repeat(bossState.lives)}</span></div><div class="hp-track"><div class="hp-fill" style="width:${bossState.lives / 3 * 100}%"></div></div></div>
          </div>
          <div class="boss-visual"><canvas class="hero-fighter" id="hero-fighter" data-sprite="heroIdle" data-scale="5"></canvas><canvas id="boss-sprite" data-sprite="${boss.sprite}" data-scale="8"></canvas></div>
          <div class="boss-question">
            <div class="quiz-head"><div class="quiz-counter">TANTANGAN ${bossState.idx + 1} / ${boss.questions.length}</div><div class="boss-timer">⏱ <span id="boss-timer">${bossState.time}</span> detik</div></div>
            <div class="quiz-q">${q.q}</div>
            <div class="quiz-options">${q.options.map((o, i) => `<button class="quiz-opt" data-opt="${i}"><span class="opt-key">${'ABCD'[i]}</span> ${esc(o)}</button>`).join('')}</div>
            <div id="boss-feedback"></div>
          </div>
        </div>
      </div>`;
    paintSprites($('#stage-panel'));
    clearInterval(activeTimer);
    activeTimer = setInterval(() => {
      if (bossState.answered) return;
      bossState.time--;
      const el = $('#boss-timer');
      if (el) el.textContent = Math.max(0, bossState.time);
      if (bossState.time <= 0) { clearInterval(activeTimer); activeTimer = null; bossAnswer(-1, null); }
    }, 1000);
    $$('[data-opt]').forEach(b => b.addEventListener('click', () => bossAnswer(parseInt(b.dataset.opt, 10), b)));
  }

  function bossAnswer(ans, btn) {
    if (bossState.answered) return;
    bossState.answered = true;
    clearInterval(activeTimer); activeTimer = null;
    const boss = D.STAGES[currentStageId - 1].boss;
    const q = boss.questions[bossState.idx];
    const correct = ans === q.answer;
    const fb = $('#boss-feedback');
    const bossSprite = $('#boss-sprite');
    const hero = $('#hero-fighter');
    $$('[data-opt]').forEach(b => b.disabled = true);
    if (correct) {
      if (btn) btn.classList.add('correct');
      if (hero) hero.classList.add('strike');
      setTimeout(() => { if (bossSprite) { bossSprite.classList.remove('hit'); void bossSprite.offsetWidth; bossSprite.classList.add('hit'); } }, 180);
      AudioFX.sfx('hit');
      bossState.hp = Math.max(0, bossState.hp - Math.ceil(100 / boss.questions.length));
      const fill = $('#boss-hp-fill'); if (fill) fill.style.width = bossState.hp + '%';
      const txt = $('#boss-hp-text'); if (txt) txt.textContent = bossState.hp + '/100';
      fb.innerHTML = '<div class="quiz-feedback"><b>DIRECT HIT!</b>' + q.hint + '</div>';
      particles(window.innerWidth / 2, window.innerHeight * 0.42, ['⚔️', '💥', '✦'], 10);
      setTimeout(() => {
        if (bossState.hp <= 0) winBoss();
        else { bossState.idx++; bossState.time = 45; bossState.answered = false; renderBossQuestion(); }
      }, 1100);
    } else {
      if (btn) btn.classList.add('wrong');
      if (bossSprite) bossSprite.classList.add('attack');
      $('#stage-panel').classList.add('shake');
      setTimeout(() => { const sp = $('#stage-panel'); if (sp) sp.classList.remove('shake'); }, 420);
      AudioFX.sfx('wrong');
      bossState.lives--;
      const hpText = $('.player-hp .hp-label span:last-child'); if (hpText) hpText.textContent = '♥'.repeat(Math.max(0, bossState.lives));
      const php = $('.player-hp .hp-fill'); if (php) php.style.width = Math.max(0, bossState.lives / 3 * 100) + '%';
      fb.innerHTML = `<div class="quiz-feedback bad"><b>DAMAGE!</b>Oops! ${ans < 0 ? 'Waktu habis!' : 'Jawaban salah.'} Petunjuk: ${q.hint}</div>`;
      setTimeout(() => {
        if (bossState.lives <= 0) loseBoss();
        else { bossState.idx++; bossState.time = 45; bossState.answered = false; renderBossQuestion(); }
      }, 1200);
    }
  }

  function winBoss() {
    clearInterval(activeTimer); activeTimer = null;
    const sprite = $('#boss-sprite'); if (sprite) sprite.classList.add('die');
    AudioFX.sfx('victory');
    setTimeout(() => {
      const before = S.levelInfo().level;
      const first = S.completePart(currentStageId, 'boss');
      S.get().stats.bosses++;
      S.logAction('Mengalahkan boss ' + D.STAGES[currentStageId - 1].boss.name, 150, 80);
      S.dailyAdvance('boss');
      showAchievements(S.checkAchievements());
      S.save(); updateHUD();
      const after = S.levelInfo().level;
      if (after > before) { celebrate(); AudioFX.sfx('levelup'); toast('LEVEL UP! Level ' + after, 'good'); }
      currentStep = 5; maxStep = 5;
      renderStage();
    }, 850);
  }

  function loseBoss() {
    clearInterval(activeTimer); activeTimer = null;
    $('#stage-panel').innerHTML = `<div class="victory-wrap"><div class="victory-title" style="color:#fca5a5">KALAH!</div>
      <p class="victory-sub">${D.STAGES[currentStageId - 1].boss.name} masih terlalu kuat. Pelajari materinya lagi dan coba lagi, pahlawan!</p>
      <button class="btn btn-primary" id="boss-retry">⚔ ULANGI PERTARUNGAN</button>
      <button class="btn btn-ghost" id="boss-material">📚 BACA MATERI</button></div>`;
    $('#boss-retry').addEventListener('click', () => { bossState = { stageId: currentStageId, hp: 100, lives: 3, idx: 0, answered: false, time: 45 }; AudioFX.sfx('click'); renderBossQuestion(); });
    $('#boss-material').addEventListener('click', () => { currentStep = 1; renderStage(); });
  }

  function renderBossVictory(animate) {
    const st = D.STAGES[currentStageId - 1];
    const next = D.STAGES[currentStageId];
    $('#stage-panel').innerHTML = `<div class="victory-wrap">
      <div class="victory-title">VICTORY!</div>
      <p class="victory-sub">Kamu mengalahkan <b>${st.boss.name}</b> dan menyelamatkan ${st.indo}!</p>
      <div class="reward-list">
        <div class="reward-chip">+150 XP</div><div class="reward-chip">+80 ◉ KOIN</div><div class="reward-chip">STAGE SELESAI ✓</div>
      </div>
      <p class="victory-sub">Progres wilayah: ${S.stagePercent(currentStageId)}% · Level saat ini: ${S.levelInfo().level}</p>
      <button class="btn btn-gold" id="victory-map">✦ KEMBALI KE PETA</button>
      ${next ? `<button class="btn btn-primary" id="victory-next">STAGE BERIKUTNYA ▶</button>` : `<button class="btn btn-primary" id="victory-profile">👑 LIHAT PROFIL</button>`}
    </div>`;
    $('#victory-map').addEventListener('click', () => { AudioFX.sfx('click'); showView('map'); });
    const nx = $('#victory-next'); if (nx) nx.addEventListener('click', () => openStage(currentStageId + 1));
    const pr = $('#victory-profile'); if (pr) pr.addEventListener('click', () => showView('profile'));
    if (animate) particles(window.innerWidth / 2, window.innerHeight / 2, ['🏆', '★', '✨', '🎉'], 18);
  }

  /* ---------------- INVENTORY ---------------- */
  function renderInventory() {
    const st = S.get();
    const owned = st.inventory;
    const items = D.SHOP.map(item => {
      const has = owned.includes(item.id);
      const equipped = st.player[item.slot] === item.id;
      return `<div class="item-cell shop-item${equipped ? ' equipped' : ''}${has ? '' : ' locked-item'}" data-buy="${item.id}">
        <span class="item-ico">${item.icon}</span><div class="item-name">${item.name}</div>
        <div class="item-price">${has ? (equipped ? 'DIPAKAI ✓' : 'KLIK UNTUK PAKAI') : item.price + ' ◉'}</div>
      </div>`;
    }).join('');
    const badges = D.ACHIEVEMENTS.map(a => `<div class="item-cell${st.achievements.includes(a.id) ? ' equipped' : ' locked-item'}"><span class="item-ico">${a.icon}</span><div class="item-name">${a.name}</div></div>`).join('');
    const trophies = D.STAGES.map(s => `<div class="trophy${st.stages[s.id].completed ? ' earned' : ''}" title="${s.name}">🏆</div>`).join('');
    $('#view-inventory').innerHTML = `
      <div class="view-head"><div><div class="view-title">INVENTORY</div><div class="view-desc">Kumpulkan hadiah dan tukarkan koinmu dengan item kosmetik.</div></div>
      <div class="subheading">${st.player.coins} ◉ KOIN</div></div>
      <div class="inv-grid">
        <div class="inv-card pixel-panel"><div class="card-title">TOKO ITEM</div><div class="item-grid">${items}</div></div>
        <div class="inv-card pixel-panel"><div class="card-title">PREVIEW KARAKTER</div>
          <div class="equip-preview"><canvas data-sprite="${esc(st.player.avatar)}" data-scale="7"></canvas>
          <div class="equip-badge">${st.player.hat ? (D.SHOP.find(i => i.id === st.player.hat) || {}).icon || '' : ''} ${st.player.outfit ? (D.SHOP.find(i => i.id === st.player.outfit) || {}).icon || '' : ''}</div></div>
          <p style="text-align:center;font-size:12px;color:#9fb3d9;margin-top:12px">Topeng, jubah, dan peliharaan yang sedang dipakai.</p>
        </div>
        <div class="inv-card pixel-panel"><div class="card-title">KOLEKSI BADGE</div><div class="item-grid">${badges}</div></div>
        <div class="inv-card pixel-panel"><div class="card-title">TROPHY STAGE</div><div class="trophy-row">${trophies}</div>
          <p style="font-size:12px;color:#9fb3d9;margin-top:16px">Kalahkan bos di setiap wilayah untuk mendapatkan trophy.</p></div>
      </div>`;
    $$('[data-buy]').forEach(el => el.addEventListener('click', () => {
      const item = D.SHOP.find(i => i.id === el.dataset.buy);
      if (!item) return;
      if (owned.includes(item.id)) {
        st.player[item.slot] = st.player[item.slot] === item.id ? null : item.id;
        S.save(); AudioFX.sfx('click'); toast(st.player[item.slot] ? item.name + ' dipakai!' : item.name + ' dilepas.', 'good');
      } else if (S.spendCoins(item.price)) {
        owned.push(item.id);
        st.player[item.slot] = item.id;
        S.save(); AudioFX.sfx('coin'); toast('Membeli ' + item.name + '! -' + item.price + ' koin', 'good');
      } else { AudioFX.sfx('wrong'); toast('Koin tidak cukup! Kumpulkan lebih banyak koin.', 'err'); }
      renderInventory(); updateHUD();
    }));
  }

  /* ---------------- ACHIEVEMENT ---------------- */
  function renderAchievement() {
    const st = S.get();
    $('#view-achievement').innerHTML = `
      <div class="view-head"><div><div class="view-title">ACHIEVEMENT</div><div class="view-desc">Bukti keberanian dan penguasaan algoritma kamu.</div></div>
      <div class="subheading">${st.achievements.length} / ${D.ACHIEVEMENTS.length} TERBUKA</div></div>
      <div class="ach-grid">${D.ACHIEVEMENTS.map(a => {
        const un = st.achievements.includes(a.id);
        return `<div class="ach-card${un ? ' unlocked' : ''}"><div class="ach-ico">${a.icon}</div><div><div class="ach-name">${a.name}</div>
          <div class="ach-desc">${a.desc}</div><div class="ach-status">${un ? '✓ TERBUKA' : '🔒 BELUM TERBUKA'}</div></div></div>`;
      }).join('')}</div>`;
  }

  /* ---------------- PROFILE ---------------- */
  function renderProfile() {
    const st = S.get(), li = S.levelInfo();
    const history = st.stats.history.slice(0, 12).map(h => {
      const d = new Date(h.time);
      const time = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      return `<div class="history-item"><span class="h-ico">✦</span><span>${esc(h.text)}</span><span class="h-time">${time}</span></div>`;
    }).join('') || '<div class="history-item">Belum ada aktivitas.</div>';
    $('#view-profile').innerHTML = `
      <div class="view-head"><div><div class="view-title">PROFILE PETUALANG</div><div class="view-desc">Catatan perjalananmu di Algorithm Kingdom.</div></div></div>
      <div class="profile-grid">
        <div class="profile-card pixel-panel"><div class="profile-avatar"><canvas data-sprite="${esc(st.player.avatar)}" data-scale="9"></canvas></div>
          <div class="profile-name">${esc(st.player.name)}</div><div class="profile-title">LV.${li.level} · ${li.title}</div>
          <div class="hero-xp-row" style="margin-top:18px"><div class="big-track"><div class="big-fill" style="width:${li.percent}%"></div><span>${st.player.xp} XP</span></div></div>
          <div style="margin-top:16px;color:#9fb3d9;font-size:12px">Bergabung sejak ${new Date(st.player.createdAt).toLocaleDateString('id-ID')}</div>
        </div>
        <div>
          <div class="profile-stat-grid">
            <div class="profile-stat"><div class="val">${st.player.xp}</div><div class="lbl">TOTAL XP</div></div>
            <div class="profile-stat"><div class="val">${st.stats.stages}/6</div><div class="lbl">STAGE SELESAI</div></div>
            <div class="profile-stat"><div class="val">${st.stats.bosses}</div><div class="lbl">BOSS DIKALAHKAN</div></div>
            <div class="profile-stat"><div class="val">${st.achievements.length}</div><div class="lbl">ACHIEVEMENT</div></div>
            <div class="profile-stat"><div class="val">${st.player.coins}</div><div class="lbl">KOIN</div></div>
            <div class="profile-stat"><div class="val">${st.player.streak}</div><div class="lbl">STREAK HARI</div></div>
          </div>
          <div class="inv-card pixel-panel" style="margin-bottom:18px"><div class="card-title">PENGUASAAAN MATERI — ${S.overallMastery()}%</div>
            ${D.STAGES.map(s => `<div class="mastery-row"><div class="m-top"><span>${s.name}</span><span>${S.stagePercent(s.id)}%</span></div><div class="progress-mini"><div style="width:${S.stagePercent(s.id)}%"></div></div></div>`).join('')}
          </div>
          <div class="inv-card pixel-panel"><div class="card-title">RIWAYAT PEMBELAJARAN</div><div class="history-list">${history}</div></div>
        </div>
      </div>`;
  }

  /* ---------------- MODALS ---------------- */
  function showHelp() {
    openModal(`<h2>HOW TO PLAY</h2>
      <div class="how-step"><div class="how-num">1</div><div><b>Buat karakter</b><p>Isi nama, pilih avatar, lalu mulai petualangan.</p></div></div>
      <div class="how-step"><div class="how-num">2</div><div><b>Buka Learning Map</b><p>Pilih wilayah yang terbuka. Stage berikutnya terbuka setelah stage sebelumnya selesai.</p></div></div>
      <div class="how-step"><div class="how-num">3</div><div><b>Enter Stage</b><p>Ikuti alur: Story → Material → Simulasi → Mini Quest → Boss Battle → Reward.</p></div></div>
      <div class="how-step"><div class="how-num">4</div><div><b>Kumpulkan XP</b><p>Materi +30 XP, Mini Quest +50 XP, Boss +150 XP, bonus stage +100 XP. XP naikkan levelmu!</p></div></div>
      <div class="how-step"><div class="how-num">5</div><div><b>Gunakan koin</b><p>Beli item kosmetik di Inventory dan lengkapi Achievement.</p></div></div>
      <p style="color:#93c5fd;font-size:12px">Progres tersimpan otomatis di browser (localStorage). Musik dan efek suara bisa diatur di pojok kanan atas.</p>
      <div class="modal-actions"><button class="btn btn-primary" data-close>MENGERTI ▶</button></div>`);
  }

  function showResetConfirm() {
    openModal(`<h2>RESET PROGRES?</h2><p>Seluruh XP, koin, stage, achievement, dan item akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
      <div class="modal-actions"><button class="btn btn-ghost" data-close>BATAL</button><button class="btn btn-red" id="confirm-reset">YA, HAPUS SEMUA</button></div>`);
    $('#confirm-reset').addEventListener('click', () => {
      S.reset(); closeModal(); updateHUD(); showScreen('screen-title');
      toast('Progres berhasil direset. Selamat memulai petualangan baru!', 'good');
      AudioFX.sfx('click');
    });
  }

  /* ---------------- EVENT BINDING ---------------- */
  function initStars() {
    const root = $('#title-stars');
    let html = '';
    for (let i = 0; i < 55; i++) {
      html += `<div class="star" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${Math.random() * 3}s"></div>`;
    }
    root.innerHTML = html;
  }

  function bindGlobal() {
    $('#btn-play').addEventListener('click', () => {
      AudioFX.ensure(); AudioFX.sfx('click');
      if (S.hasSave()) enterGame();
      else { renderCreate(); showScreen('screen-create'); }
    });
    $('#btn-continue').addEventListener('click', () => {
      AudioFX.ensure(); AudioFX.sfx('click');
      if (S.hasSave()) enterGame();
      else toast('Belum ada progres. Klik PLAY ADVENTURE untuk memulai!', 'err');
    });
    $('#btn-how').addEventListener('click', showHelp);
    $('#btn-help').addEventListener('click', showHelp);
    $('#btn-reset').addEventListener('click', showResetConfirm);
    $('#home-logo').addEventListener('click', () => showView('dashboard'));
    $('#nav-toggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
    $('#sound-btn').addEventListener('click', () => {
      S.get().settings.sound = !S.get().settings.sound; S.save();
      AudioFX.sfx('click'); updateHUD();
      toast('Efek suara ' + (S.get().settings.sound ? 'ON' : 'OFF'), 'good');
    });
    $('#title-sound').addEventListener('click', () => {
      S.get().settings.sound = !S.get().settings.sound; S.save(); AudioFX.sfx('click'); updateHUD();
    });
    $('#music-btn').addEventListener('click', () => { AudioFX.ensure(); AudioFX.toggleMusic(); });

    $('#btn-start-quest').addEventListener('click', () => {
      const name = $('#player-name').value.trim();
      const hint = $('#name-hint');
      if (name.length < 2) { hint.textContent = 'Nama minimal 2 karakter!'; hint.classList.add('error'); AudioFX.sfx('wrong'); return; }
      hint.textContent = 'Maksimal 16 karakter.'; hint.classList.remove('error');
      const st = S.get();
      st.player.name = name;
      st.player.avatar = selectedAvatar;
      st.player.color = selectedColor;
      S.save(); S.addHistory('Memulai petualangan sebagai ' + name);
      AudioFX.sfx('levelup');
      enterGame();
      setTimeout(() => {
        openModal(`<h2>SELAMAT DATANG, ${esc(name.toUpperCase())}!</h2>
          <p>Kamu baru saja memulai petualangan di Algorithm Kingdom. Ikuti alur ini:</p>
          <div class="how-step"><div class="how-num">1</div><div><b>Learning Map</b><p>Pilih Stage 1 — Algorithm Village untuk memulai.</p></div></div>
          <div class="how-step"><div class="how-num">2</div><div><b>Belajar sambil bermain</b><p>Baca materinya, mainkan simulasi, jawab mini quest, lalu kalahkan boss!</p></div></div>
          <div class="how-step"><div class="how-num">3</div><div><b>Level up!</b><p>Tiap tantangan memberi XP. Kumpulkan XP untuk naik level.</p></div></div>
          <div class="modal-actions"><button class="btn btn-primary" data-close>MULAI SEKARANG ▶</button></div>`);
      }, 1400);
    });

    $$('.nav-item').forEach(b => b.addEventListener('click', () => { AudioFX.sfx('click'); showView(b.dataset.view); }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

  function init() {
    initStars();
    paintSprites();
    bindGlobal();
    updateHUD();
    if (S.get().settings.music) AudioFX.startMusic();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
