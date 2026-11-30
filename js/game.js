(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const W = 960;
  const H = 540;
  const GRAVITY = 1550;
  const MAX_FALL = 820;

  // =========================================================================
  // CONFIGURABLE CONTROLS
  // =========================================================================
  const DEFAULT_CONTROLS = {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    down: 'ArrowDown',
    jump: 'KeyZ',
    attack: 'KeyX',
    dash: 'ShiftLeft',
    pause: 'KeyP',
    restart: 'KeyR',
  };

  const CONTROL_LABELS = {
    left: 'Move Left',
    right: 'Move Right',
    down: 'Down / Dive-Slam',
    jump: 'Jump & Wall-Jump',
    attack: 'Psi-Blade Slash',
    dash: 'Zealot Charge (Dash)',
    pause: 'Pause / Resume',
    restart: 'Restart Stage',
  };

  function loadControls() {
    try {
      const saved = JSON.parse(localStorage.getItem('boj_controls') || 'null');
      return saved ? { ...DEFAULT_CONTROLS, ...saved } : { ...DEFAULT_CONTROLS };
    } catch {
      return { ...DEFAULT_CONTROLS };
    }
  }

  let controls = loadControls();
  let listeningAction = null;

  function formatKeyCode(code) {
    if (!code) return '?';
    if (code === 'Mouse0') return 'LMB';
    if (code === 'Mouse1') return 'MMB';
    if (code === 'Mouse2') return 'RMB';
    if (code.startsWith('Mouse')) return 'Mouse ' + (Number(code.slice(5)) + 1);
    if (code === 'Space') return 'Space';
    if (code === 'ArrowLeft') return '←';
    if (code === 'ArrowRight') return '→';
    if (code === 'ArrowUp') return '↑';
    if (code === 'ArrowDown') return '↓';
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
    if (code === 'Slash') return '/';
    if (code === 'Period') return '.';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    return code;
  }

  function renderControlsFooter() {
    const footer = document.getElementById('controls-footer');
    if (!footer) return;
    footer.innerHTML = `
      <div class="control-group"><kbd>${formatKeyCode(controls.left)}</kbd><kbd>${formatKeyCode(controls.right)}</kbd> Move</div>
      <div class="control-group"><kbd>${formatKeyCode(controls.jump)}</kbd> Jump &amp; Wall-Jump</div>
      <div class="control-group"><kbd>${formatKeyCode(controls.attack)}</kbd> Psi-Blade</div>
      <div class="control-group"><kbd>${formatKeyCode(controls.down)}</kbd> + <kbd>${formatKeyCode(controls.attack)}</kbd> (Air) Dive-Slam</div>
      <div class="control-group"><kbd>${formatKeyCode(controls.dash)}</kbd> Zealot Charge</div>
      <div class="control-group"><kbd>${formatKeyCode(controls.pause)}</kbd> Pause · <kbd>${formatKeyCode(controls.restart)}</kbd> Retry</div>
    `;
  }

  function renderKeybindModal() {
    const list = document.getElementById('keybind-list');
    if (!list) return;
    list.innerHTML = '';
    Object.keys(CONTROL_LABELS).forEach((action) => {
      const row = document.createElement('div');
      row.className = 'keybind-row';
      const label = document.createElement('span');
      label.textContent = CONTROL_LABELS[action];

      const btn = document.createElement('button');
      btn.className = 'keybind-btn' + (listeningAction === action ? ' listening' : '');
      btn.textContent = listeningAction === action ? 'Key or Mouse...' : formatKeyCode(controls[action]);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        listeningAction = action;
        renderKeybindModal();
      });

      row.appendChild(label);
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  const controlsModal = document.getElementById('controls-modal');
  function openControlsModal() {
    listeningAction = null;
    if (state === 'playing') state = 'paused';
    renderKeybindModal();
    controlsModal.classList.remove('hidden');
  }
  function closeControlsModal() {
    listeningAction = null;
    controlsModal.classList.add('hidden');
  }

  document.getElementById('btn-controls').addEventListener('click', openControlsModal);
  document.getElementById('btn-close-controls').addEventListener('click', closeControlsModal);
  document.getElementById('btn-done-controls').addEventListener('click', closeControlsModal);
  document.getElementById('btn-reset-controls').addEventListener('click', () => {
    controls = { ...DEFAULT_CONTROLS };
    localStorage.setItem('boj_controls', JSON.stringify(controls));
    listeningAction = null;
    renderKeybindModal();
    renderControlsFooter();
  });

  renderControlsFooter();

  // =========================================================================
  // GAME STATE & INPUT
  // =========================================================================
  let unlockedStage = Number(localStorage.getItem('boj_unlocked') || '1');
  let bestScore = Number(localStorage.getItem('boj_best_score') || '0');

  let state = 'title'; // title | stages | playing | paused | gameover | stageclear | victory
  let currentLevelIdx = 0;
  let level = null;
  let time = 0;
  let score = 0;
  let shakeTimer = 0;
  let shakeMag = 0;

  let player = null;
  let enemies = [];
  let dyingEnemies = [];
  let projectiles = [];
  let particles = [];
  let floatingTexts = [];
  let minerals = [];
  let checkpoints = [];
  let shieldBatteries = [];
  let artifacts = [];
  let boss = null;
  let bossActive = false;
  let bossWarnTimer = 0;
  let gateUnlockNotified = false;
  let gateHintCooldown = 0;
  let playerUpgrades = { atk: 0, def: 0, hp: 0 };
  let camera = { x: 0, y: 0 };

  const keys = {};
  const justPressed = {};

  function actionCodes(action) {
    // Primary configured key + convenient secondary defaults if unbound
    const primary = controls[action];
    if (action === 'left') return [primary, 'KeyA'].filter(Boolean);
    if (action === 'right') return [primary, 'KeyD'].filter(Boolean);
    if (action === 'down') return [primary, 'KeyS'].filter(Boolean);
    if (action === 'jump') return [primary, 'Space', 'Slash'].filter(Boolean);
    if (action === 'attack') return [primary, 'Period', 'KeyJ'].filter(Boolean);
    if (action === 'dash') return [primary, 'ShiftRight', 'KeyC'].filter(Boolean);
    return [primary];
  }

  // If user customized a key, prioritize exact match without conflicting with another action
  function isActionDown(action) {
    if (keys[controls[action]]) return true;
    // Allow WASD/Space aliases only if not assigned to another action
    const assigned = new Set(Object.values(controls));
    return actionCodes(action).some((c) => c !== controls[action] && !assigned.has(c) && keys[c]);
  }

  function isActionJust(action) {
    if (justPressed[controls[action]]) return true;
    const assigned = new Set(Object.values(controls));
    return actionCodes(action).some((c) => c !== controls[action] && !assigned.has(c) && justPressed[c]);
  }

  window.addEventListener('keydown', (e) => {
    if (listeningAction) {
      e.preventDefault();
      if (e.code !== 'Escape') {
        controls[listeningAction] = e.code;
        localStorage.setItem('boj_controls', JSON.stringify(controls));
        renderControlsFooter();
      }
      listeningAction = null;
      renderKeybindModal();
      return;
    }

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Slash'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys[e.code]) justPressed[e.code] = true;
    keys[e.code] = true;

    if (isActionJust('pause') || e.code === 'Escape') {
      if (!controlsModal.classList.contains('hidden')) {
        closeControlsModal();
      } else if (state === 'playing') state = 'paused';
      else if (state === 'paused') state = 'playing';
    }
    if (isActionJust('restart') && (state === 'playing' || state === 'gameover' || state === 'paused')) {
      loadLevel(currentLevelIdx, false);
    }
    if (e.code === 'KeyU' && state === 'stages') {
      unlockedStage = LEVELS.length;
      localStorage.setItem('boj_unlocked', String(unlockedStage));
      AudioFX.pickup();
    }
  });

  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  window.addEventListener('mousedown', (e) => {
    const mCode = 'Mouse' + e.button;
    if (listeningAction) {
      e.preventDefault();
      controls[listeningAction] = mCode;
      localStorage.setItem('boj_controls', JSON.stringify(controls));
      renderControlsFooter();
      listeningAction = null;
      renderKeybindModal();
      return;
    }
    if (e.target === canvas && state === 'playing') {
      if (!keys[mCode]) justPressed[mCode] = true;
      keys[mCode] = true;
      if (isActionJust('pause')) state = 'paused';
      if (isActionJust('restart')) loadLevel(currentLevelIdx);
    }
  });

  window.addEventListener('mouseup', (e) => {
    keys['Mouse' + e.button] = false;
  });

  canvas.addEventListener('contextmenu', (e) => {
    if (state === 'playing' || listeningAction) e.preventDefault();
  });

  document.getElementById('btn-stages').addEventListener('click', () => {
    closeControlsModal();
    playerUpgrades = { atk: 0, def: 0, hp: 0 };
    state = 'stages';
  });
  const muteBtn = document.getElementById('btn-mute');
  muteBtn.addEventListener('click', () => {
    const m = AudioFX.toggleMute();
    muteBtn.textContent = m ? '🔇 Sound: OFF' : '🔊 Sound: ON';
  });
  document.getElementById('btn-restart').addEventListener('click', () => {
    closeControlsModal();
    if (level) loadLevel(currentLevelIdx, false);
    else loadLevel(0, false);
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;

    if (state === 'title') {
      if (mx >= W / 2 - 140 && mx <= W / 2 + 140) {
        if (my >= 305 && my <= 355) { score = 0; loadLevel(0, false); }
        else if (my >= 375 && my <= 425) { playerUpgrades = { atk: 0, def: 0, hp: 0 }; state = 'stages'; }
      }
    } else if (state === 'stages') {
      LEVELS.forEach((lvl, idx) => {
        const bx = 130 + (idx % 2) * 360;
        const by = 130 + Math.floor(idx / 2) * 105;
        if (mx >= bx && mx <= bx + 320 && my >= by && my <= by + 82 && idx + 1 <= unlockedStage) {
          score = 0;
          loadLevel(idx, false);
        }
      });
      if (mx >= W / 2 - 110 && mx <= W / 2 + 110 && my >= 460 && my <= 498) {
        unlockedStage = LEVELS.length;
        localStorage.setItem('boj_unlocked', String(unlockedStage));
        AudioFX.pickup();
      }
    } else if (state === 'gameover') {
      loadLevel(currentLevelIdx, false);
    } else if (state === 'stageclear') {
      if (currentLevelIdx + 1 < LEVELS.length) loadLevel(currentLevelIdx + 1, true);
      else { playerUpgrades = { atk: 0, def: 0, hp: 0 }; state = 'victory'; }
    } else if (state === 'victory') {
      playerUpgrades = { atk: 0, def: 0, hp: 0 };
      state = 'title';
    }
  });

  function shake(mag = 6, dur = 0.18) {
    shakeMag = Math.max(shakeMag, mag);
    shakeTimer = Math.max(shakeTimer, dur);
  }

  function spawnParticles(x, y, color, count = 10, speed = 180, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
        r: 2 + Math.random() * 3.5, color, life, maxLife: life,
      });
    }
  }

  function addFloatText(x, y, text, color = '#fff') {
    floatingTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
  }

  function isGateUnlocked() {
    return !boss || boss.hp <= 0;
  }

  function createPlayer(x, y) {
    const maxHp = 100 + playerUpgrades.hp * 20;
    const maxShield = 60 + playerUpgrades.hp * 20;
    return {
      x, y, w: 28, h: 42, vx: 0, vy: 0, facing: 1,
      onGround: false, wallSliding: false, wallDir: 0, coyoteTimer: 0, jumpBuffer: 0,
      hp: maxHp, maxHp, shield: maxShield, maxShield, shieldRegenDelay: 0, shieldFlash: 0, invulnTimer: 0,
      attackTimer: 0, attackDuration: 0.18, attackCooldown: 0, attackCombo: 0, attackHitIds: new Set(),
      attackAnimActive: false, attackAnimTime: 0, idleTime: 0,
      diveSlam: false, dashing: false, dashTimer: 0, dashCooldown: 0, afterimages: [],
      respawnX: x, respawnY: y,
    };
  }

  function createEnemy(spec, stageUpgrades = { atk: 0, def: 0, hp: 0 }) {
    const up = spec.upgrades || stageUpgrades || { atk: 0, def: 0, hp: 0 };
    const atk = Math.min(3, up.atk || 0);
    const def = Math.min(3, up.def || 0);
    const hpLvl = Math.min(3, up.hp || 0);

    if (spec.type === 'zergling') {
      const maxHp = 4 + hpLvl * 2;
      return {
        id: Math.random(), type: 'zergling', x: spec.x, y: spec.y, w: 30, h: 28,
        vx: 115, vy: 0, facing: -1, hp: maxHp, maxHp, atk, def, patrol: spec.patrol, hitFlash: 0, attackTimer: 0,
      };
    }
    if (spec.type === 'marine') {
      const maxHp = 8 + hpLvl * 3;
      return {
        id: Math.random(), type: 'marine', x: spec.x, y: spec.y, w: 28, h: 40,
        vx: 55, vy: 0, facing: -1, hp: maxHp, maxHp, atk, def, patrol: spec.patrol,
        shootTimer: 1.0 + Math.random() * 0.8, shootFlash: 0, shootAnimTime: 0, hitFlash: 0, burstLeft: 0, burstTimer: 0,
      };
    }
    if (spec.type === 'marauder') {
      const maxHp = 16 + hpLvl * 5;
      return {
        id: Math.random(), type: 'marauder', x: spec.x, y: spec.y, w: 36, h: 48,
        vx: 38, vy: 0, facing: -1, hp: maxHp, maxHp, atk, def, patrol: spec.patrol,
        shootTimer: 1.4 + Math.random() * 0.7, shootFlash: 0, hitFlash: 0,
      };
    }
    if (spec.type === 'liberator') {
      const maxHp = 12 + hpLvl * 3;
      return {
        id: Math.random(), type: 'liberator', x: spec.x, y: spec.y, w: 44, h: 32,
        vx: 60, vy: 0, facing: 1, hp: maxHp, maxHp, atk, def, patrol: spec.patrol,
        lockTimer: 0, lockDuration: 1.35, cooldownTimer: 1.2 + Math.random() * 0.8, targetZone: null, hitFlash: 0,
      };
    }
    return null;
  }

  function loadLevel(idx, keepUpgrades = false) {
    if (!keepUpgrades) {
      playerUpgrades = { atk: 0, def: 0, hp: 0 };
    }
    currentLevelIdx = idx;
    level = LEVELS[idx];
    player = createPlayer(level.spawn.x, level.spawn.y);
    const stageUps = level.enemyUpgrades || { atk: 0, def: 0, hp: 0 };
    enemies = level.enemies.map((spec) => createEnemy(spec, stageUps)).filter(Boolean);
    dyingEnemies = [];
    projectiles = [];
    particles = [];
    floatingTexts = [];
    minerals = level.minerals.map((m) => ({ x: m.x, y: m.y, w: 18, h: 22, collected: false }));
    checkpoints = level.checkpoints.map((c) => ({ ...c, active: false }));
    shieldBatteries = (level.shieldBatteries || []).map((sb) => ({ ...sb, recharging: false }));
    artifacts = (level.artifacts || []).map((a) => ({ ...a, collected: false }));
    boss = level.boss ? { ...level.boss, vx: 0, vy: 0, facing: -1, state: 'idle', stateTimer: 1.1, shootFlash: 0, hitFlash: 0, onGround: true } : null;
    bossActive = false;
    bossWarnTimer = 0;
    gateUnlockNotified = false;
    gateHintCooldown = 0;
    camera.x = 0;
    camera.y = 0;
    state = 'playing';
  }

  const aabb = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  // Segment-vs-AABB intersection for enemy Line of Sight
  function segmentIntersectsRect(x1, y1, x2, y2, r) {
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const checks = [
      [-dx, x1 - r.x],
      [dx, r.x + r.w - x1],
      [-dy, y1 - r.y],
      [dy, r.y + r.h - y1],
    ];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-8) {
        if (q < 0) return false;
      } else {
        const t = q / p;
        if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
        else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2, plats) {
    for (const plat of plats) {
      if (segmentIntersectsRect(x1, y1, x2, y2, plat)) return false;
    }
    return true;
  }

  function getActivePlatforms() {
    const base = level.colliders || level.platforms || [];
    if (bossActive && boss && boss.hp > 0 && level.bossArenaX) {
      return [...base, { x: level.bossArenaX - 18, y: 120, w: 18, h: level.height - 120, isBarrier: true }];
    }
    return base;
  }

  function damagePlayer(amount, knockDir = 0) {
    if (player.invulnTimer > 0 || state !== 'playing') return;
    amount = Math.max(1, amount - playerUpgrades.def * 2);
    player.invulnTimer = 0.85;
    player.shieldRegenDelay = 3.5;
    player.shieldFlash = 0.3;

    if (player.shield > 0) {
      const absorbed = Math.min(player.shield, amount);
      player.shield -= absorbed;
      amount -= absorbed;
      if (player.shield <= 0) {
        AudioFX.shieldBreak();
        spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#38e8ff', 14, 210);
      } else AudioFX.playerHurt();
    } else AudioFX.playerHurt();

    if (amount > 0) player.hp = Math.max(0, player.hp - amount);
    if (knockDir !== 0) { player.vx = knockDir * 220; player.vy = -240; }
    shake(7, 0.2);
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff5c5c', 10, 170);
    if (player.hp <= 0) state = 'gameover';
  }

  function damageEnemy(e, dmg, knockX = 0) {
    const effectiveDmg = Math.max(1, dmg - (e.def || 0));
    e.hp -= effectiveDmg;
    e.hitFlash = 0.12;
    if (e.type !== 'liberator' && e !== boss) e.vx += knockX;
    AudioFX.hitEnemy();
    spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#70f4ff', 8, 160);
    addFloatText(e.x + e.w / 2, e.y - 6, `-${effectiveDmg}`, '#9ef9ff');

    if (e.hp <= 0) {
      AudioFX.enemyDie();
      spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ffae42', 14, 220, 0.5);
      if (e.type === 'marine' || e.type === 'zergling') {
        dyingEnemies.push({ type: e.type, x: e.x, y: e.y, w: e.w, h: e.h, facing: e.facing, life: 0.55, maxLife: 0.55 });
      }
      score += e === boss ? 2000 : e.type === 'marauder' ? 250 : e.type === 'zergling' ? 100 : 150;
      if (score > bestScore) { bestScore = score; localStorage.setItem('boj_best_score', String(bestScore)); }
      if (e === boss) {
        shake(14, 0.45);
        AudioFX.victory();
        addFloatText(e.x + e.w / 2, e.y, 'MEGA-THOR DESTROYED!', '#f6d586');
      }
    }
  }

  function triggerDiveSlamImpact() {
    player.diveSlam = false;
    AudioFX.diveSlam();
    shake(9, 0.22);
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h;
    spawnParticles(cx, cy, '#38e8ff', 22, 270, 0.5);
    const slamBox = { x: cx - 72, y: cy - 48, w: 144, h: 64 };
    dyingEnemies.forEach((d) => {
      if (d.type === 'zergling') Sprites.drawDyingZergling(ctx, d);
      else Sprites.drawDyingMarine(ctx, d);
    });
    enemies.forEach((e) => {
      if (e.hp > 0 && aabb(slamBox, e)) damageEnemy(e, 3, (e.x + e.w / 2 >= cx ? 1 : -1) * 180);
    });
    if (boss && bossActive && boss.hp > 0 && aabb(slamBox, boss)) damageEnemy(boss, 3, 0);
  }

  function updatePlayer(dt) {
    const p = player;
    const plats = getActivePlatforms();
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.shieldFlash > 0) p.shieldFlash -= dt;
    if (p.attackTimer > 0) p.attackTimer -= dt;
    if (p.attackCooldown > 0) p.attackCooldown -= dt;
    if (p.attackAnimActive) {
      if (!isActionDown('attack')) {
        p.attackAnimActive = false;
      } else {
        p.attackAnimTime += dt;
        if (p.attackAnimTime >= 10 * 0.04) p.attackAnimTime = 0;
      }
    }
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
    if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
    if (gateHintCooldown > 0) gateHintCooldown -= dt;

    if (p.shield < p.maxShield) {
      if (p.shieldRegenDelay > 0) p.shieldRegenDelay -= dt;
      else {
        const wasZero = p.shield <= 0;
        p.shield = Math.min(p.maxShield, p.shield + 18 * dt);
        if (wasZero && p.shield > 1) AudioFX.shieldRecharge();
      }
    }

    const rawMoveDir = (isActionDown('right') ? 1 : 0) - (isActionDown('left') ? 1 : 0);
    // Attacking and moving are mutually exclusive
    const moveDir = p.attackAnimActive ? 0 : rawMoveDir;
    if (moveDir !== 0 && !p.dashing) p.facing = moveDir;

    const hasInput =
      rawMoveDir !== 0 ||
      isActionDown('jump') ||
      isActionDown('attack') ||
      isActionDown('dash') ||
      isActionDown('down');
    if (hasInput || !p.onGround || p.attackAnimActive) {
      p.idleTime = 0;
    } else {
      p.idleTime += dt;
    }

    // Dash (Zealot Charge) — blocked while attacking
    if (isActionJust('dash') && !p.attackAnimActive && p.dashCooldown <= 0 && !p.dashing) {
      p.dashing = true; p.dashTimer = 0.16; p.dashCooldown = 0.45;
      p.vx = p.facing * 560; p.vy = 0; AudioFX.dash();
    }

    if (p.dashing) {
      p.dashTimer -= dt;
      p.afterimages.push({ x: p.x, y: p.y, life: 0.16 });
      if (p.dashTimer <= 0) p.dashing = false;
    } else if (p.attackAnimActive && p.onGround) {
      p.vx = 0;
    } else {
      const targetVx = moveDir * 275;
      const accel = p.onGround ? 2400 : 1650;
      if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
      else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
    }

    if (isActionJust('jump')) p.jumpBuffer = 0.11;

    if (!p.dashing) {
      p.vy = Math.min(MAX_FALL, p.vy + (p.diveSlam ? GRAVITY * 1.65 : GRAVITY) * dt);
      if (p.wallSliding && p.vy > 130) p.vy = 130;
    }

    p.x += p.vx * dt;
    p.wallSliding = false; p.wallDir = 0;
    for (const plat of plats) {
      if (aabb(p, plat)) {
        if (p.vx > 0) {
          p.x = plat.x - p.w; p.vx = 0;
          if (!p.onGround && moveDir > 0 && p.vy > 0) { p.wallSliding = true; p.wallDir = 1; }
        } else if (p.vx < 0) {
          p.x = plat.x + plat.w; p.vx = 0;
          if (!p.onGround && moveDir < 0 && p.vy > 0) { p.wallSliding = true; p.wallDir = -1; }
        }
      }
    }
    p.x = Math.max(0, Math.min(level.width - p.w, p.x));

    const wasOnGround = p.onGround;
    p.onGround = false;
    p.y += p.vy * dt;
    for (const plat of plats) {
      if (aabb(p, plat)) {
        if (p.vy > 0) {
          p.y = plat.y - p.h; p.vy = 0; p.onGround = true; p.coyoteTimer = 0.1;
          if (p.diveSlam) triggerDiveSlamImpact();
        } else if (p.vy < 0) {
          p.y = plat.y + plat.h; p.vy = 0;
        }
      }
    }
    if (wasOnGround && !p.onGround && p.vy >= 0) p.coyoteTimer = 0.1;

    if (p.jumpBuffer > 0) {
      if (p.coyoteTimer > 0) {
        p.vy = -565; p.onGround = false; p.coyoteTimer = 0; p.jumpBuffer = 0; p.diveSlam = false;
        AudioFX.jump();
        spawnParticles(p.x + p.w / 2, p.y + p.h, '#9ef9ff', 6, 110, 0.25);
      } else if (p.wallSliding) {
        p.vy = -540; p.vx = -p.wallDir * 320; p.facing = -p.wallDir;
        p.wallSliding = false; p.jumpBuffer = 0; p.diveSlam = false;
        AudioFX.wallJump();
        spawnParticles(p.wallDir > 0 ? p.x + p.w : p.x, p.y + p.h / 2, '#f6d586', 8, 140, 0.3);
      }
    }

    if (!isActionDown('jump') && p.vy < -220) p.vy *= 0.88;

    if (isActionDown('attack') && p.attackCooldown <= 0) {
      if (!p.onGround && isActionDown('down')) {
        p.diveSlam = true; p.vy = Math.max(p.vy, 520);
        p.attackTimer = 0.25; p.attackCooldown = 0.28; AudioFX.slash(2);
      } else {
        p.attackTimer = p.attackDuration; p.attackCooldown = 0.24;
        if (!p.attackAnimActive) {
          p.attackAnimActive = true;
          p.attackAnimTime = 0;
        }
        p.attackCombo = (p.attackCombo + 1) % 3; p.attackHitIds.clear();
        AudioFX.slash(p.attackCombo);
      }
    }

    if (p.attackTimer > 0 && !p.diveSlam) {
      const hitBox = { x: p.facing > 0 ? p.x + p.w - 4 : p.x - 42, y: p.y - 4, w: 46, h: p.h + 8 };
      const dmg = (p.attackCombo === 2 ? 3 : 2) + playerUpgrades.atk;
      enemies.forEach((e) => {
        if (e.hp > 0 && !p.attackHitIds.has(e.id) && aabb(hitBox, e)) {
          p.attackHitIds.add(e.id);
          damageEnemy(e, dmg, p.facing * 120);
        }
      });
      if (boss && bossActive && boss.hp > 0 && !p.attackHitIds.has('boss') && aabb(hitBox, boss)) {
        p.attackHitIds.add('boss');
        damageEnemy(boss, dmg, 0);
      }
      projectiles.forEach((proj) => {
        if (proj.fromEnemy && proj.destructible && aabb(hitBox, proj)) {
          proj.dead = true;
          spawnParticles(proj.x, proj.y, '#52f2ff', 5, 110, 0.2);
        }
      });
    }

    if (p.diveSlam) {
      dyingEnemies.forEach((d) => {
      if (d.type === 'zergling') Sprites.drawDyingZergling(ctx, d);
      else Sprites.drawDyingMarine(ctx, d);
    });
    enemies.forEach((e) => {
        if (e.hp > 0 && aabb(p, e)) { p.vy = -340; triggerDiveSlamImpact(); }
      });
      if (boss && bossActive && boss.hp > 0 && aabb(p, boss)) { p.vy = -360; triggerDiveSlamImpact(); }
    }

    p.afterimages = p.afterimages.filter((a) => { a.life -= dt; return a.life > 0; });

    if (p.y > level.height + 80) {
      damagePlayer(35, 0);
      if (state === 'playing') { p.x = p.respawnX; p.y = p.respawnY; p.vx = 0; p.vy = 0; }
    }

    checkpoints.forEach((cp) => {
      if (!cp.active && aabb(p, cp)) {
        cp.active = true; p.respawnX = cp.x; p.respawnY = cp.y - 10;
        p.shield = p.maxShield; p.hp = Math.min(p.maxHp, p.hp + 25);
        AudioFX.checkpoint();
        addFloatText(cp.x + 16, cp.y - 12, 'PYLON CHECKPOINT!', '#52f2ff');
      }
    });

    // Shield Batteries — glow and restore shields when in range
    shieldBatteries.forEach((sb) => {
      const d = Math.hypot(
        p.x + p.w / 2 - (sb.x + sb.w / 2),
        p.y + p.h / 2 - (sb.y + sb.h / 2)
      );
      if (d < 95 && p.shield < p.maxShield) {
        if (!sb.recharging) AudioFX.shieldRecharge();
        sb.recharging = true;
        p.shield = Math.min(p.maxShield, p.shield + 45 * dt);
        p.shieldFlash = 0.15;
      } else {
        sb.recharging = false;
      }
    });

    // Xel'Naga Artifacts (Secondary Objective — 1st: +1 ATK, 2nd: +1 DEF, 3rd: +1 HP)
    artifacts.forEach((art) => {
      if (!art.collected && aabb(p, art)) {
        art.collected = true;
        const found = artifacts.filter((a) => a.collected).length;
        const total = artifacts.length;
        let rewardText = '';
        if (found === 1) {
          playerUpgrades.atk++;
          rewardText = '+1 ATK!';
        } else if (found === 2) {
          playerUpgrades.def++;
          rewardText = '+1 DEF!';
        } else {
          playerUpgrades.hp++;
          p.maxHp += 20;
          p.maxShield += 20;
          p.hp = Math.min(p.maxHp, p.hp + 20);
          p.shield = Math.min(p.maxShield, p.shield + 20);
          rewardText = '+1 HP!';
        }
        score += found === total ? 800 : 300;
        if (score > bestScore) { bestScore = score; localStorage.setItem('boj_best_score', String(bestScore)); }
        AudioFX.checkpoint();
        spawnParticles(art.x + art.w / 2, art.y + art.h / 2, '#4cff88', 16, 190, 0.5);
        addFloatText(
          art.x + art.w / 2,
          art.y - 10,
          `ARTIFACT (${found}/${total}) ${rewardText}`,
          '#4cff88'
        );
      }
    });

    minerals.forEach((m) => {
      if (!m.collected && aabb(p, m)) {
        m.collected = true;
        p.shield = Math.min(p.maxShield, p.shield + 20);
        p.hp = Math.min(p.maxHp, p.hp + 15);
        score += 100;
        if (score > bestScore) { bestScore = score; localStorage.setItem('boj_best_score', String(bestScore)); }
        AudioFX.pickup();
        spawnParticles(m.x + 9, m.y + 11, '#4de8ff', 10, 140, 0.35);
        addFloatText(m.x + 9, m.y - 8, '+100', '#4de8ff');
      }
    });

    if (boss && !bossActive && p.x >= level.bossArenaX + 60) {
      bossActive = true; bossWarnTimer = 1.6; AudioFX.bossWarn();
    }

    // Goal (Warp Gate) — open on normal stages, or after Boss on Stage 5
    if (isGateUnlocked() && aabb(p, level.goal)) {
      score += 500;
      if (score > bestScore) { bestScore = score; localStorage.setItem('boj_best_score', String(bestScore)); }
      if (currentLevelIdx + 1 >= unlockedStage && currentLevelIdx + 1 < LEVELS.length) {
        unlockedStage = currentLevelIdx + 2;
        localStorage.setItem('boj_unlocked', String(unlockedStage));
      }
      AudioFX.victory();
      state = currentLevelIdx + 1 < LEVELS.length ? 'stageclear' : 'victory';
    }
  }

  function updateEnemies(dt) {
    const p = player;
    const plats = getActivePlatforms();
    dyingEnemies.forEach((d) => {
      if (d.type === 'zergling') Sprites.drawDyingZergling(ctx, d);
      else Sprites.drawDyingMarine(ctx, d);
    });
    enemies.forEach((e) => {
      if (e.hp <= 0) return;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.attackTimer > 0) e.attackTimer -= dt;
      if (e.shootFlash > 0) {
        e.shootFlash -= dt;
        e.shootAnimTime = (e.shootAnimTime || 0) + dt;
      }
      const dist = Math.hypot(p.x - e.x, p.y - e.y);

      if (e.type === 'zergling' || e.type === 'marine' || e.type === 'marauder') {
        const ex = e.x + e.w / 2, ey = e.y + e.h * 0.4;
        const px = p.x + p.w / 2, py = p.y + p.h * 0.4;
        const inRange = dist < 440;
        const los = inRange && hasLineOfSight(ex, ey, px, py, plats);

        if (los) {
          e.aggroTimer = 1.5; // Stay locked on for 1.5s after losing LOS
        } else if ((e.aggroTimer || 0) > 0) {
          e.aggroTimer -= dt;
        }

        const locked = (e.aggroTimer || 0) > 0;
        if (locked) {
          // Stop moving and turn towards player
          e.facing = p.x >= e.x ? 1 : -1;
        } else {
          // Normal patrol movement
          e.x += e.vx * dt;
          if (e.x < e.patrol[0]) { e.x = e.patrol[0]; e.vx = Math.abs(e.vx); }
          else if (e.x + e.w > e.patrol[1]) { e.x = e.patrol[1] - e.w; e.vx = -Math.abs(e.vx); }
          e.facing = e.vx >= 0 ? 1 : -1;
        }

        e.vy = Math.min(MAX_FALL, e.vy + GRAVITY * dt);
        e.y += e.vy * dt;
        for (const plat of plats) {
          if (aabb(e, plat) && e.vy > 0) { e.y = plat.y - e.h; e.vy = 0; }
        }

        if (e.type === 'zergling' && Math.abs(p.x - e.x) < 54 && Math.abs(p.y - e.y) < 42) {
          e.facing = p.x >= e.x ? 1 : -1;
          e.attackTimer = 0.25;
        }

        if (locked && e.type === 'marine') {
          if (e.burstLeft > 0) {
            e.burstTimer -= dt;
            if (e.burstTimer <= 0) {
              e.burstLeft--; e.burstTimer = 0.10; e.shootFlash = 0.10; e.shootAnimTime = 0;
              AudioFX.marineShot();
              projectiles.push({
                x: e.x + e.w / 2 + e.facing * 16, y: e.y + 18, w: 10, h: 5,
                vx: e.facing * 390, vy: 0, dmg: 12 + (e.atk || 0) * 3, color: '#ffe066', fromEnemy: true, destructible: true,
              });
            }
          } else {
            e.shootTimer -= dt;
            if (e.shootTimer <= 0) { e.burstLeft = 5; e.burstTimer = 0; e.shootTimer = 0.95; }
          }
        } else if (locked && e.type === 'marauder') {
          e.shootTimer -= dt;
          if (e.shootTimer <= 0) {
            e.shootTimer = 1.15; e.shootFlash = 0.14; AudioFX.marauderShot();
            projectiles.push({
              x: e.x + e.w / 2 + e.facing * 18, y: e.y + 20, w: 14, h: 10,
              vx: e.facing * 270, vy: -90, gravity: 340, dmg: 22 + (e.atk || 0) * 4, color: '#ff6d4d', fromEnemy: true, destructible: false,
            });
          }
        }
      } else if (e.type === 'liberator') {
        const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
        const px = p.x + p.w / 2, py = p.y + p.h / 2;
        const los = dist < 480 && hasLineOfSight(ex, ey, px, py, plats);
        if (los) e.aggroTimer = 1.5;
        else if ((e.aggroTimer || 0) > 0) e.aggroTimer -= dt;

        if ((e.aggroTimer || 0) <= 0 && e.lockTimer <= 0) {
          e.x += e.vx * dt;
          if (e.x < e.patrol[0]) { e.x = e.patrol[0]; e.vx = Math.abs(e.vx); }
          else if (e.x + e.w > e.patrol[1]) { e.x = e.patrol[1] - e.w; e.vx = -Math.abs(e.vx); }
        }

        if (e.lockTimer > 0) {
          e.lockTimer -= dt;
          if (e.lockTimer <= 0 && e.targetZone) {
            AudioFX.liberatorBlast(); shake(6, 0.16);
            spawnParticles(e.targetZone.x, e.targetZone.y, '#ff5533', 20, 240, 0.45);
            if (Math.hypot(p.x + p.w / 2 - e.targetZone.x, p.y + p.h / 2 - e.targetZone.y) <= e.targetZone.r + 12) {
              damagePlayer(28 + (e.atk || 0) * 4, p.x >= e.targetZone.x ? 1 : -1);
            }
            e.targetZone = null; e.cooldownTimer = 2.0;
          }
        } else if (los) {
          e.cooldownTimer -= dt;
          if (e.cooldownTimer <= 0) {
            e.lockTimer = e.lockDuration;
            const tx = p.x + p.w / 2;
            let ty = p.y + p.h;
            for (const plat of plats) {
              if (tx >= plat.x && tx <= plat.x + plat.w && plat.y >= p.y + p.h - 10) {
                ty = Math.min(ty, plat.y);
              }
            }
            e.targetZone = { x: tx, y: ty, r: 52 };
            AudioFX.liberatorLock();
          }
        }
      }

      if (!p.diveSlam && aabb(p, e)) damagePlayer(14 + (e.atk || 0) * 2, p.x >= e.x ? 1 : -1);
    });
    enemies = enemies.filter((e) => e.hp > 0);
  }

  function updateBoss(dt) {
    if (!boss || !bossActive || boss.hp <= 0) return;
    const b = boss, p = player;
    if (b.hitFlash > 0) b.hitFlash -= dt;
    if (b.shootFlash > 0) b.shootFlash -= dt;

    const enraged = b.hp <= b.maxHp * 0.5;
    b.facing = p.x + p.w / 2 >= b.x + b.w / 2 ? 1 : -1;
    b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * dt);
    b.x += b.vx * dt; b.y += b.vy * dt;

    const minX = level.bossArenaX + 6, maxX = level.width - 38 - b.w;
    if (b.x < minX) { b.x = minX; b.vx = 0; }
    else if (b.x > maxX) { b.x = maxX; b.vx = 0; }

    const floorY = level.bossFloorY || 500;
    if (b.y + b.h >= floorY) {
      const wasAir = !b.onGround;
      b.y = floorY - b.h; b.vy = 0; b.onGround = true;
      if (wasAir) {
        shake(10, 0.25); AudioFX.diveSlam();
        spawnParticles(b.x + b.w / 2, floorY, '#f6d586', 20, 260, 0.45);
        projectiles.push(
          { x: b.x, y: floorY - 16, w: 18, h: 16, vx: -310, vy: 0, dmg: 18, color: '#ffae33', fromEnemy: true },
          { x: b.x + b.w - 18, y: floorY - 16, w: 18, h: 16, vx: 310, vy: 0, dmg: 18, color: '#ffae33', fromEnemy: true }
        );
      }
    }

    b.stateTimer -= dt;
    if (b.stateTimer <= 0) {
      const roll = Math.random();
      if (roll < 0.38) {
        b.state = 'shoot'; b.stateTimer = enraged ? 0.9 : 1.25; b.vx = 0; b.shootFlash = 0.2;
        AudioFX.marauderShot();
        for (let i = -1; i <= 1; i++) {
          projectiles.push({
            x: b.x + b.w / 2 + b.facing * 26, y: b.y + 38, w: 14, h: 10,
            vx: b.facing * (340 + i * 40), vy: i * 65, dmg: 18, color: '#ff5252', fromEnemy: true, destructible: false,
          });
        }
      } else if (roll < 0.72) {
        b.state = 'jump'; b.stateTimer = enraged ? 1.15 : 1.5; b.onGround = false;
        b.vy = -590; b.vx = b.facing * 210; AudioFX.jump();
      } else {
        b.state = 'charge'; b.stateTimer = 0.85; b.vx = b.facing * (enraged ? 340 : 270); AudioFX.dash();
      }
    }

    if (!p.diveSlam && aabb(p, b)) damagePlayer(20, p.x >= b.x ? 1 : -1);
  }

  function updateProjectiles(dt) {
    const p = player, plats = getActivePlatforms();
    projectiles.forEach((proj) => {
      if (proj.dead) return;
      if (proj.gravity) proj.vy += proj.gravity * dt;
      proj.x += proj.vx * dt; proj.y += proj.vy * dt;
      for (const plat of plats) {
        if (aabb(proj, plat)) { proj.dead = true; spawnParticles(proj.x, proj.y, proj.color, 5, 90, 0.2); break; }
      }
      if (!proj.dead && proj.fromEnemy && aabb(proj, p)) {
        proj.dead = true; damagePlayer(proj.dmg, proj.vx >= 0 ? 1 : -1);
      }
      if (proj.x < 0 || proj.x > level.width || proj.y > level.height + 50) proj.dead = true;
    });
    projectiles = projectiles.filter((proj) => !proj.dead);
  }

  function updateParticles(dt) {
    dyingEnemies.forEach((d) => { d.life -= dt; });
    dyingEnemies = dyingEnemies.filter((d) => d.life > 0);
    particles.forEach((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 400 * dt; pt.life -= dt; });
    particles = particles.filter((pt) => pt.life > 0);
    floatingTexts.forEach((ft) => { ft.y -= 32 * dt; ft.life -= dt; });
    floatingTexts = floatingTexts.filter((ft) => ft.life > 0);
  }

  function updateCamera() {
    const lookAhead = player.facing * 70;
    const targetX = player.x + player.w / 2 + lookAhead - W * 0.45;
    const targetY = player.y + player.h / 2 - H * 0.55;
    camera.x += (targetX - camera.x) * 0.14;
    camera.y += (targetY - camera.y) * 0.12;
    camera.x = Math.max(0, Math.min(level.width - W, camera.x));
    camera.y = Math.max(0, Math.min(level.height - H, camera.y));
  }

  function drawWorld() {
    Sprites.drawBackground(ctx, W, H, camera.x, level, time);

    ctx.save();
    let ox = -camera.x, oy = -camera.y;
    if (shakeTimer > 0) {
      ox += (Math.random() - 0.5) * shakeMag * 2;
      oy += (Math.random() - 0.5) * shakeMag * 2;
    }
    ctx.translate(ox, oy);

    Sprites.drawLevelGraphics(ctx, level, time);
    if (bossActive && boss && boss.hp > 0 && level.bossArenaX) {
      Sprites.drawPlatform(ctx, { x: level.bossArenaX - 18, y: 120, w: 18, h: level.height - 120, isBarrier: true }, time);
    }
    checkpoints.forEach((cp) => Sprites.drawPylon(ctx, cp, time));
    shieldBatteries.forEach((sb) => Sprites.drawShieldBattery(ctx, sb, time));
    Sprites.drawWarpGate(ctx, level.goal, time, isGateUnlocked());
    minerals.forEach((m) => { if (!m.collected) Sprites.drawMineral(ctx, m, time); });
    artifacts.forEach((art) => { if (!art.collected) Sprites.drawArtifact(ctx, art, time); });

    player.afterimages.forEach((a) => {
      ctx.fillStyle = `rgba(56, 232, 255, ${a.life * 2.5})`;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(a.x, a.y, player.w, player.h, 8);
      else ctx.rect(a.x, a.y, player.w, player.h);
      ctx.fill();
    });

    dyingEnemies.forEach((d) => {
      if (d.type === 'zergling') Sprites.drawDyingZergling(ctx, d);
      else Sprites.drawDyingMarine(ctx, d);
    });
    enemies.forEach((e) => {
      if (e.type === 'zergling') Sprites.drawZergling(ctx, e, time);
      else if (e.type === 'marine') Sprites.drawMarine(ctx, e, time);
      else if (e.type === 'marauder') Sprites.drawMarauder(ctx, e, time);
      else if (e.type === 'liberator') Sprites.drawLiberator(ctx, e, time);
      Sprites.drawEnemyHealthBar(ctx, e);
    });
    if (boss && boss.hp > 0) Sprites.drawBoss(ctx, boss, time);

    Sprites.drawZealot(ctx, player, time);

    projectiles.forEach((proj) => {
      ctx.fillStyle = proj.color;
      ctx.strokeStyle = '#141824';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(proj.x, proj.y, proj.w, proj.h, 3);
      else ctx.rect(proj.x, proj.y, proj.w, proj.h);
      ctx.fill(); ctx.stroke();
    });

    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawHUD() {
    // Video-accurate Top-Left HUD: Bob's lavender head icon + angled gold-framed cyan bar!
    const barX = 44;
    const barY = 20;
    const barW = 210;
    const barH = 16;

    // Angled gold outer frame
    ctx.save();
    ctx.fillStyle = '#181c26';
    ctx.strokeStyle = '#e8a818';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(barX, barY + 4);
    ctx.lineTo(barX + barW, barY);
    ctx.lineTo(barX + barW - 10, barY + barH);
    ctx.lineTo(barX, barY + barH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Combined HP + Shield fill in bright cyan (with green/red tint if shield depleted)
    const totalPct = (player.hp + player.shield) / (player.maxHp + player.maxShield);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = player.shield > 0 ? '#32a8ff' : (player.hp > 30 ? '#49d46a' : '#ff4d4d');
    ctx.fillRect(barX, barY, barW * totalPct, barH);
    ctx.restore();

    // Bob's head icon overlapping left end
    Sprites.drawZealotPortrait(ctx, 28, 30);
    ctx.restore();

    // Primary & Secondary Objectives below the health bar
    ctx.save();
    ctx.textAlign = 'left';
    const primaryText = boss && boss.hp > 0 ? 'OBJECTIVE: Defeat THOR & Reach Warp Gate' : 'OBJECTIVE: Get to the Warp Gate';
    const foundArt = artifacts.filter((a) => a.collected).length;
    const totalArt = artifacts.length;
    const allArt = totalArt > 0 && foundArt === totalArt;
    const secondaryText = totalArt > 0
      ? `BONUS: Collect Xel'Naga Artifacts (${foundArt}/${totalArt})${allArt ? ' ✓' : ''}`
      : '';

    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillText(primaryText, 23, 55);
    ctx.fillStyle = '#f6d586';
    ctx.fillText(primaryText, 22, 54);

    if (secondaryText) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillText(secondaryText, 23, 71);
      ctx.fillStyle = allArt ? '#4cff88' : '#7bf5a8';
      ctx.fillText(secondaryText, 22, 70);
    }
    const upText = `UPGRADES: ATK ${playerUpgrades.atk} · DEF ${playerUpgrades.def} · HP ${playerUpgrades.hp}`;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillText(upText, 23, 87);
    ctx.fillStyle = '#38e8ff';
    ctx.fillText(upText, 22, 86);
    ctx.restore();

    // Top-center Stage + Score pill
    ctx.fillStyle = 'rgba(10, 16, 30, 0.78)';
    ctx.strokeStyle = 'rgba(212, 166, 74, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W / 2 - 155, 14, 310, 34, 8);
    else ctx.rect(W / 2 - 155, 14, 310, 34);
    ctx.fill(); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6d586';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.fillText(`${level.name.toUpperCase()}  ·  SCORE ${score}`, W / 2, 35);

    // Boss HP bar
    if (boss && bossActive && boss.hp > 0) {
      ctx.fillStyle = 'rgba(10, 16, 30, 0.85)';
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W - 274, 14, 260, 48, 8);
      else ctx.rect(W - 274, 14, 260, 48);
      ctx.fill(); ctx.stroke();

      ctx.textAlign = 'right';
      ctx.fillStyle = '#ff8585';
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.fillText(boss.name, W - 26, 32);

      ctx.fillStyle = '#2a1216';
      ctx.fillRect(W - 262, 40, 236, 12);
      ctx.fillStyle = '#ff4d4d';
      ctx.fillRect(W - 262, 40, 236 * (boss.hp / boss.maxHp), 12);
    }

    if (bossWarnTimer > 0) {
      ctx.fillStyle = `rgba(200, 30, 30, ${0.4 + Math.sin(time * 24) * 0.25})`;
      ctx.fillRect(0, H / 2 - 42, W, 84);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = '900 28px Segoe UI, sans-serif';
      ctx.fillText('⚠ WARNING: MEGA-THOR DETECTED ⚠', W / 2, H / 2 + 10);
    }
  }

  function drawTitle() {
    Sprites.drawBackground(ctx, W, H, time * 20, { bgTop: '#040717', bgBottom: '#0a102b' }, time);

    const demoZealot = createPlayer(W / 2 - 14, 200);
    demoZealot.facing = 1;
    demoZealot.vx = 180;
    demoZealot.onGround = true;
    Sprites.drawZealot(ctx, demoZealot, time);

    const demoZerg = { id: 0.1, x: W / 2 - 145, y: 214, w: 30, h: 28, facing: 1, hitFlash: 0, attackTimer: 0 };
    Sprites.drawZergling(ctx, demoZerg, time);

    const demoMarine = { id: 0.2, x: W / 2 + 115, y: 202, w: 28, h: 40, facing: -1, vx: -55, shootFlash: 0, hitFlash: 0 };
    Sprites.drawMarine(ctx, demoMarine, time);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6d586';
    ctx.font = '900 50px Segoe UI, sans-serif';
    ctx.fillText('BLADES OF JUSTICE', W / 2, 108);

    ctx.fillStyle = '#38e8ff';
    ctx.font = 'bold 16px Segoe UI, sans-serif';
    ctx.fillText('STARCRAFTS PLATFORMER  ·  RELEASE DATE: APRIL 1, 2073', W / 2, 142);

    ctx.fillStyle = '#1b3159';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W / 2 - 140, 305, 280, 50, 10);
    else ctx.rect(W / 2 - 140, 305, 280, 50);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Segoe UI, sans-serif';
    ctx.fillText('▶  PLAY CAMPAIGN', W / 2, 337);

    ctx.fillStyle = '#152340';
    ctx.strokeStyle = '#d4a64a';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W / 2 - 140, 375, 280, 50, 10);
    else ctx.rect(W / 2 - 140, 375, 280, 50);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#f6d586';
    ctx.fillText('STAGE SELECT', W / 2, 407);

    ctx.fillStyle = '#8ea3c7';
    ctx.font = '14px Segoe UI, sans-serif';
    ctx.fillText(`Best Score: ${bestScore}   ·   Press ENTER or Click to Start`, W / 2, 475);

    if (isJust(['Enter', 'Space'])) { score = 0; loadLevel(0); }
  }

  function isJust(codes) {
    return codes.some((c) => justPressed[c]);
  }

  function drawStageSelect() {
    ctx.fillStyle = '#070b1c';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6d586';
    ctx.font = '900 32px Segoe UI, sans-serif';
    ctx.fillText('SELECT MISSION', W / 2, 74);

    LEVELS.forEach((lvl, idx) => {
      const bx = 130 + (idx % 2) * 360;
      const by = 130 + Math.floor(idx / 2) * 105;
      const unlocked = idx + 1 <= unlockedStage;

      ctx.fillStyle = unlocked ? '#16284a' : '#101726';
      ctx.strokeStyle = unlocked ? '#38e8ff' : '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, 320, 82, 10);
      else ctx.rect(bx, by, 320, 82);
      ctx.fill(); ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = unlocked ? '#ffffff' : '#64748b';
      ctx.font = 'bold 18px Segoe UI, sans-serif';
      ctx.fillText(lvl.name, bx + 18, by + 34);

      ctx.fillStyle = unlocked ? '#8ea3c7' : '#475569';
      ctx.font = '13px Segoe UI, sans-serif';
      ctx.fillText(unlocked ? lvl.subtitle : '🔒 Locked — Complete previous stage', bx + 18, by + 58);
    });

    ctx.fillStyle = '#1b2944';
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W / 2 - 110, 460, 220, 38, 8);
    else ctx.rect(W / 2 - 110, 460, 220, 38);
    ctx.fill(); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6d586';
    ctx.font = 'bold 14px Segoe UI, sans-serif';
    ctx.fillText('Unlock All Stages [U]', W / 2, 484);
  }

  function drawOverlay(title, sub, color) {
    ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = '900 44px Segoe UI, sans-serif';
    ctx.fillText(title, W / 2, H / 2 - 20);
    ctx.fillStyle = '#e9f1ff';
    ctx.font = '18px Segoe UI, sans-serif';
    ctx.fillText(sub, W / 2, H / 2 + 26);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    time += dt;
    if (shakeTimer > 0) shakeTimer -= dt;
    if (bossWarnTimer > 0) bossWarnTimer -= dt;

    if (state === 'title') {
      drawTitle();
    } else if (state === 'stages') {
      drawStageSelect();
    } else if (state === 'playing') {
      updatePlayer(dt);
      updateEnemies(dt);
      updateBoss(dt);
      updateProjectiles(dt);
      updateParticles(dt);
      updateCamera();
      drawWorld();
      drawHUD();
    } else if (state === 'paused') {
      drawWorld(); drawHUD();
      drawOverlay('PAUSED', 'Press P or ESC to Resume  ·  R to Restart', '#f6d586');
    } else if (state === 'gameover') {
      drawWorld(); drawHUD();
      drawOverlay('MY LIFE FOR AIUR...!', 'Click or Press R to Retry Stage', '#ff5c5c');
      if (isJust(['Enter', 'Space'])) loadLevel(currentLevelIdx, false);
    } else if (state === 'stageclear') {
      drawWorld(); drawHUD();
      drawOverlay('MISSION COMPLETE!', `Score: ${score}  ·  Click or Press ENTER for Next Stage`, '#38e8ff');
      if (isJust(['Enter', 'Space'])) loadLevel(currentLevelIdx + 1, true);
    } else if (state === 'victory') {
      drawWorld(); drawHUD();
      drawOverlay('BLADES OF JUSTICE VICTORY!', `Mega-Thor Defeated! Final Score: ${score}  ·  Click to Return`, '#f6d586');
      if (isJust(['Enter', 'Space'])) { playerUpgrades = { atk: 0, def: 0, hp: 0 }; state = 'title'; }
    }

    for (const k in justPressed) delete justPressed[k];
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
