(() => {
  const ROUTES = {
    '1': './cv-julien/',
    julien: './cv-julien/',
    '2': './cv-delphine/',
    delphine: './cv-delphine/',
    v1: './cv-delphine/',
    '3': './cv-delphineV2/',
    v2: './cv-delphineV2/',
    admin: './cv-delphineV2/',
    '4': './surprise/',
    surprise: './surprise/'
  };

  const els = {
    canvas: document.getElementById('hud-canvas'),
    reticle: document.getElementById('cursor-reticle'),
    bootOverlay: document.getElementById('boot-overlay'),
    bootLog: document.getElementById('boot-log'),
    bootProgress: document.getElementById('boot-progress'),
    btnSkipBoot: document.getElementById('btn-skip-boot'),
    coords: document.getElementById('hud-coords'),
    uptime: document.getElementById('hud-uptime'),
    clock: document.getElementById('hud-clock'),
    btnAudio: document.getElementById('btn-audio'),
    btnTheme: document.getElementById('btn-theme'),
    btnReboot: document.getElementById('btn-reboot'),
    arcReactor: document.getElementById('arc-reactor'),
    reactorCode: document.getElementById('reactor-code'),
    reactorStatus: document.getElementById('reactor-status'),
    jarvisSpeech: document.getElementById('jarvis-speech'),
    voiceBars: document.getElementById('voice-bars'),
    valCore: document.getElementById('val-core'),
    valNet: document.getElementById('val-net'),
    termOutput: document.getElementById('terminal-output'),
    termForm: document.getElementById('terminal-form'),
    termInput: document.getElementById('terminal-input'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    cards: document.querySelectorAll('.project-card')
  };

  /* ===== MOTEUR AUDIO WEB AUDIO (SYNTHÈSE PURE) ===== */
  let audioEnabled = false;
  let audioCtx = null;

  function playTone(freq, duration = 0.06, type = 'sine', gainPeak = 0.045) {
    if (!audioEnabled) return;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function playScanSound() {
    playTone(320, 0.14, 'sine', 0.05);
    setTimeout(() => playTone(640, 0.16, 'triangle', 0.04), 70);
    setTimeout(() => playTone(960, 0.18, 'sine', 0.035), 140);
  }

  function toggleAudio() {
    audioEnabled = !audioEnabled;
    els.btnAudio.classList.toggle('is-active', audioEnabled);
    els.btnAudio.setAttribute('aria-pressed', String(audioEnabled));
    els.btnAudio.innerHTML = `<span class="btn-led"></span>AUDIO: ${audioEnabled ? 'ON' : 'OFF'}`;
    if (audioEnabled) {
      playScanSound();
      speak('Synthèse sonore HUD activée.');
    } else {
      speak('Synthèse sonore désactivée.');
    }
  }

  /* ===== DIALOGUE J.A.R.V.I.S. & TERMINAL ===== */
  let speechTimer = null;

  function speak(message) {
    els.jarvisSpeech.textContent = `« ${message} »`;
    els.voiceBars.classList.add('is-speaking');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => els.voiceBars.classList.remove('is-speaking'), 1600);
  }

  function appendLog(text, tone = '', isHtml = false) {
    const line = document.createElement('div');
    line.className = `term-line ${tone}`.trim();

    const prompt = document.createElement('span');
    prompt.className = 'term-prompt';
    prompt.textContent = '>';
    line.appendChild(prompt);

    if (isHtml) {
      const content = document.createElement('span');
      content.innerHTML = ` ${text}`;
      line.appendChild(content);
    } else {
      line.appendChild(document.createTextNode(` ${text}`));
    }

    els.termOutput.appendChild(line);
    els.termOutput.scrollTop = els.termOutput.scrollHeight;
  }

  /* ===== SÉQUENCE DE BOOT ===== */
  const BOOT_STEPS = [
    '[OK] CHARGEMENT NOYAU J.A.R.V.I.S. MK-VII',
    '[OK] CALIBRAGE MATRICE HOLOGRAPHIQUE',
    '[OK] MONTAGE MOD-01 -> /cv-julien/',
    '[OK] MONTAGE MOD-02 -> /cv-delphine/',
    '[OK] MONTAGE MOD-03 -> /cv-delphineV2/',
    '[OK] MONTAGE MOD-04 -> /surprise/',
    '[OK] TOUS LES SYSTÈMES OPÉRATIONNELS'
  ];

  let bootTimers = [];

  function finishBoot() {
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    els.bootOverlay.classList.add('is-hidden');
    sessionStorage.setItem('jarvis-booted', '1');
  }

  function runBootSequence() {
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    els.bootOverlay.classList.remove('is-hidden');
    els.bootLog.innerHTML = '';
    els.bootProgress.style.width = '0%';

    BOOT_STEPS.forEach((step, idx) => {
      const timer = setTimeout(() => {
        const row = document.createElement('div');
        row.textContent = step;
        els.bootLog.appendChild(row);
        els.bootProgress.style.width = `${Math.round(((idx + 1) / BOOT_STEPS.length) * 100)}%`;
        playTone(460 + idx * 75, 0.04, 'sine', 0.03);
      }, idx * 170);
      bootTimers.push(timer);
    });

    bootTimers.push(setTimeout(finishBoot, BOOT_STEPS.length * 170 + 360));
  }

  if (sessionStorage.getItem('jarvis-booted') === '1') {
    els.bootOverlay.classList.add('is-hidden');
  } else {
    runBootSequence();
  }

  els.btnSkipBoot.addEventListener('click', finishBoot);
  els.bootOverlay.addEventListener('click', (e) => {
    if (e.target === els.bootOverlay) finishBoot();
  });

  /* ===== THÈME CYAN / AMBRE MK-85 ===== */
  function toggleTheme() {
    const isAmber = document.body.classList.toggle('theme-amber');
    els.btnTheme.textContent = `MODE: ${isAmber ? 'MK-85' : 'CYAN'}`;
    playTone(isAmber ? 520 : 760, 0.09, 'triangle', 0.045);
    const label = isAmber ? 'Protocole Armure Mark 85 activé.' : 'Interface Holographique Cyan MK-VII restaurée.';
    speak(label);
    appendLog(label, 'term-accent');
  }

  /* ===== SCAN HOLOGRAPHIQUE ===== */
  function triggerScan() {
    const wave = document.createElement('div');
    wave.className = 'scan-wave';
    document.body.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove());

    els.arcReactor.classList.add('is-boosted');
    els.reactorStatus.textContent = 'SCANNING...';
    playScanSound();
    speak('Scan périmétrique en cours. 4 modules en ligne, aucune anomalie détectée.');
    appendLog('SCAN PÉRIMÉTRIQUE : 4/4 MODULES NOMINAUX', 'term-accent');

    setTimeout(() => {
      els.arcReactor.classList.remove('is-boosted');
      els.reactorStatus.textContent = 'ONLINE';
    }, 1150);
  }

  /* ===== HORLOGE & TÉLÉMÉTRIE ===== */
  const startTime = Date.now();
  const pad = (n) => String(n).padStart(2, '0');

  function updateTelemetry() {
    const now = new Date();
    els.clock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const h = Math.floor(elapsed / 3600);
    const m = Math.floor((elapsed % 3600) / 60);
    const s = elapsed % 60;
    els.uptime.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;

    els.valCore.textContent = `${97 + (elapsed % 3)}%`;
    els.valNet.textContent = `${(99.1 + ((elapsed * 3) % 8) * 0.1).toFixed(1)}%`;
  }

  updateTelemetry();
  setInterval(updateTelemetry, 1000);

  /* ===== FILTRES DE MODULES ===== */
  function applyFilter(category) {
    els.filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    els.cards.forEach((card) => {
      const show = category === 'all' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !show);
    });

    playTone(620, 0.05, 'sine', 0.035);
  }

  els.filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  /* ===== INTERACTIONS CARTES (TILT 3D + VERROUILLAGE CIBLE) ===== */
  els.cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      els.arcReactor.classList.add('is-boosted');
      els.reactorCode.textContent = card.dataset.code;
      els.reactorStatus.textContent = 'TARGET LOCK';
      els.reticle.classList.add('is-locked');
      playTone(840, 0.045, 'sine', 0.035);
      speak(card.dataset.speech);
    });

    card.addEventListener('mouseleave', () => {
      els.arcReactor.classList.remove('is-boosted');
      els.reactorCode.textContent = 'ARK-VII';
      els.reactorStatus.textContent = 'STANDBY';
      els.reticle.classList.remove('is-locked');
      card.style.transform = '';
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`;
    });
  });

  /* ===== COMMANDES TERMINAL ===== */
  function handleCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    appendLog(`J.A.R.V.I.S.> ${raw.trim()}`, 'term-muted');
    const [action, arg] = cmd.split(/\s+/);

    if (action === 'help' || action === '?') {
      appendLog('COMMANDES : <code>open julien|delphine|v2|surprise</code>, <code>scan</code>, <code>theme</code>, <code>audio</code>, <code>reboot</code>, <code>clear</code>', 'term-accent', true);
      speak('Liste des commandes affichée dans le terminal.');
    } else if (action === 'scan') {
      triggerScan();
    } else if (action === 'theme') {
      toggleTheme();
    } else if (action === 'audio' || action === 'sound') {
      toggleAudio();
    } else if (action === 'reboot') {
      runBootSequence();
    } else if (action === 'clear') {
      els.termOutput.innerHTML = '';
      appendLog('CONSOLE PURGÉE', 'term-muted');
    } else if (action === 'open' && ROUTES[arg]) {
      appendLog(`LANCEMENT DE ${ROUTES[arg]}...`, 'term-accent');
      playScanSound();
      setTimeout(() => { window.location.href = ROUTES[arg]; }, 220);
    } else if (ROUTES[cmd]) {
      appendLog(`LANCEMENT DE ${ROUTES[cmd]}...`, 'term-accent');
      playScanSound();
      setTimeout(() => { window.location.href = ROUTES[cmd]; }, 220);
    } else {
      appendLog(`COMMANDE INCONNUE : "${raw.trim()}" (tapez help)`, 'term-warn');
      playTone(210, 0.1, 'sawtooth', 0.03);
      speak('Commande non reconnue. Tapez help pour consulter le protocole.');
    }
  }

  els.termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleCommand(els.termInput.value);
    els.termInput.value = '';
  });

  /* ===== BOUTONS HUD & RACCOURCIS CLAVIER ===== */
  els.btnAudio.addEventListener('click', toggleAudio);
  els.btnTheme.addEventListener('click', toggleTheme);
  els.btnReboot.addEventListener('click', runBootSequence);
  els.arcReactor.addEventListener('click', triggerScan);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.bootOverlay.classList.contains('is-hidden')) {
      finishBoot();
      return;
    }

    if (document.activeElement === els.termInput) return;

    if (ROUTES[e.key]) {
      playScanSound();
      window.location.href = ROUTES[e.key];
    } else if (e.key.toLowerCase() === 's') {
      triggerScan();
    } else if (e.key.toLowerCase() === 't') {
      toggleTheme();
    }
  });

  /* ===== RÉSEAU DE PARTICULES HOLOGRAPHIQUE (CANVAS) ===== */
  const ctx = els.canvas.getContext('2d');
  const mouse = { x: -999, y: -999 };
  let particles = [];
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    width = els.canvas.width = window.innerWidth;
    height = els.canvas.height = window.innerHeight;
    const count = Math.min(72, Math.max(28, Math.floor((width * height) / 22000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 0.8
    }));
  }

  function getAccentRgb() {
    return document.body.classList.contains('theme-amber') ? '255, 159, 28' : '0, 229, 255';
  }

  function drawCanvas() {
    ctx.clearRect(0, 0, width, height);
    const rgb = getAccentRgb();

    // Grille subtile de fond
    ctx.strokeStyle = `rgba(${rgb}, 0.045)`;
    ctx.lineWidth = 1;
    const step = 64;
    ctx.beginPath();
    for (let x = 0; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Particules & connexions
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      const mdx = mouse.x - p.x;
      const mdy = mouse.y - p.y;
      const mdist = Math.hypot(mdx, mdy);
      if (mdist < 150 && mdist > 0) {
        ctx.strokeStyle = `rgba(${rgb}, ${(1 - mdist / 150) * 0.35})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 130) {
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 130) * 0.16})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = `rgba(${rgb}, 0.65)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(drawCanvas);
  }

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    els.coords.textContent = `${String(e.clientX).padStart(4, '0')} : ${String(e.clientY).padStart(4, '0')}`;
    els.reticle.style.left = `${e.clientX}px`;
    els.reticle.style.top = `${e.clientY}px`;
    els.reticle.classList.add('is-visible');
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = -999;
    mouse.y = -999;
    els.reticle.classList.remove('is-visible');
  });

  resizeCanvas();
  drawCanvas();
})();
