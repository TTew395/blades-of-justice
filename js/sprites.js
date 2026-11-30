// Carbot StarCrafts: Blades of Justice — Individual-Frame PNG Sprite Renderer
window.Sprites = (() => {
  const bust = Date.now();
  const images = {};
  const anims = {};
  let metalPattern = null;

  function loadPNG(name) {
    const img = new Image();
    img.src = `assets/${name}.png?v=${bust}`;
    images[name] = img;
    return img;
  }

  function loadAnim(name, count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const img = new Image();
      img.src = `assets/frames/${name}_${i}.png?v=${bust}`;
      arr.push(img);
    }
    anims[name] = arr;
    return arr;
  }

  [
    'zealot',
    'blade_arc',
    'zealot_portrait',
    'marine',
    'marauder',
    'liberator',
    'zergling',
    'boss',
    'mineral',
    'pylon',
    'shield_battery',
    'xelnaga_artifact',
    'warpgate',
    'barrels',
    'metal_wall',
    'galaxy',
  ].forEach(loadPNG);

  loadAnim('zealot_run_right', 8);
  loadAnim('zealot_run_left', 8);
  loadAnim('zealot_attack_right', 10);
  loadAnim('zealot_attack_left', 10);
  loadAnim('zealot_idle', 24);
  loadAnim('marine_die_right', 8);
  loadAnim('marine_die_left', 8);
  loadAnim('marine_shoot_right', 2);
  loadAnim('marine_shoot_left', 2);
  loadAnim('marine_walk_right', 7);
  loadAnim('marine_walk_left', 7);
  loadAnim('zergling_run_right', 4);
  loadAnim('zergling_run_left', 4);
  loadAnim('zergling_attack_right', 4);
  loadAnim('zergling_attack_left', 4);
  loadAnim('zergling_die_right', 7);
  loadAnim('zergling_die_left', 7);

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function drawAnimFrame(ctx, animName, frameIdx, cx, bottomY, scale = 0.5, align = 'center') {
    const arr = anims[animName];
    if (!arr || arr.length === 0) return false;
    const idx = ((frameIdx % arr.length) + arr.length) % arr.length;
    const img = arr[idx];
    if (!ready(img)) return false;
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    let dx = Math.round(cx - dw / 2);
    if (align === 'left') dx = Math.round(cx - 22);
    else if (align === 'right') dx = Math.round(cx - dw + 22);
    ctx.drawImage(img, dx, Math.round(bottomY - dh), dw, dh);
    return true;
  }

  function getMetalPattern(ctx) {
    if (metalPattern) return metalPattern;
    const img = images.metal_wall;
    if (ready(img)) {
      metalPattern = ctx.createPattern(img, 'repeat');
      return metalPattern;
    }
    return '#85878d';
  }

  function drawBackground(ctx, W, H, cameraX, level, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, level.bgTop || '#040717');
    grad.addColorStop(1, level.bgBottom || '#0a102b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (ready(images.galaxy)) {
      ctx.save();
      const gx = 240 - ((cameraX * 0.08) % 140);
      const gy = H - 155;
      ctx.translate(gx, gy);
      ctx.rotate(-0.22 + Math.sin(time * 0.15) * 0.03);
      ctx.drawImage(images.galaxy, -210, -100, 420, 200);
      ctx.restore();
    }

    for (let i = 0; i < 38; i++) {
      const hashX = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const hashY = Math.abs(Math.sin(i * 78.233) * 19341.123) % 1;
      const sx = ((hashX * W - cameraX * 0.12) % W + W) % W;
      const sy = 18 + hashY * (H * 0.72);
      const twinkle = 0.65 + Math.sin(time * 2.5 + i) * 0.3;
      ctx.fillStyle = `rgba(76, 200, 255, ${0.22 * twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(225, 248, 255, ${0.9 * twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    for (let i = 0; i < 8; i++) {
      const mx = ((i * 340 - cameraX * 0.35) % (W + 380) + (W + 380)) % (W + 380) - 190;
      const mh = 150 + (i % 3) * 70;
      const my = H - mh;

      ctx.fillStyle = '#25272d';
      ctx.strokeStyle = '#14161b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(mx, my, 120, mh);
      ctx.strokeRect(mx, my, 120, mh);

      ctx.strokeStyle = '#2f323a';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(mx + 120, my + 45);
      ctx.quadraticCurveTo(mx + 185, my + 45, mx + 185, my + 120);
      ctx.stroke();

      ctx.strokeStyle = '#14161b';
      ctx.lineWidth = 2;
      ctx.strokeRect(mx + 16, my + 18, 34, 24);
    }
    ctx.restore();
  }

  function drawStructures(ctx, level) {
    if (!level.structures) return;
    level.structures.forEach((s) => {
      if (s.type === 'interior') {
        ctx.save();
        ctx.fillStyle = '#24252a';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.strokeStyle = '#17181c';
        ctx.lineWidth = 2;
        for (let wx = s.x + 48; wx < s.x + s.w - 50; wx += 150) {
          ctx.fillStyle = '#05091d';
          ctx.fillRect(wx, s.y + 36, 28, 120);
          ctx.fillRect(wx + 36, s.y + 36, 28, 120);
          ctx.strokeRect(wx, s.y + 36, 28, 120);
          ctx.strokeRect(wx + 36, s.y + 36, 28, 120);

          ctx.fillStyle = '#9ee8ff';
          ctx.beginPath();
          ctx.arc(wx + 14, s.y + 72, 1.8, 0, Math.PI * 2);
          ctx.arc(wx + 50, s.y + 115, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (s.type === 'pillar') {
        ctx.save();
        ctx.fillStyle = '#404249';
        ctx.strokeStyle = '#1b1d22';
        ctx.lineWidth = 2.5;
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.strokeRect(s.x, s.y, s.w, s.h);
        ctx.fillStyle = '#565962';
        ctx.fillRect(s.x + 4, s.y, 6, s.h);
        ctx.restore();
      } else if (s.type === 'barrels' && ready(images.barrels)) {
        ctx.drawImage(images.barrels, s.x, s.y - 44, 68, 44);
      }
    });
  }

  function drawPlatform(ctx, plat, time = 0) {
    if (plat.isBarrier) {
      ctx.fillStyle = 'rgba(255, 70, 70, 0.35)';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      return;
    }

    ctx.save();
    // Base hull texture
    ctx.fillStyle = getMetalPattern(ctx);
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.strokeStyle = '#181a20';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

    // Style by graphic type: hull | catwalk | bunker | wall
    const style = plat.style || (plat.h <= 34 ? 'catwalk' : plat.w <= 60 ? 'wall' : 'hull');
    const seed = Math.abs(Math.sin(plat.x * 0.13 + plat.y * 0.37));

    if (style === 'catwalk') {
      // Steel under-truss girders
      ctx.strokeStyle = '#363b47';
      ctx.lineWidth = 2;
      for (let gx = plat.x + 12; gx < plat.x + plat.w - 18; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, plat.y + 14);
        ctx.lineTo(gx + 16, plat.y + plat.h - 2);
        ctx.lineTo(gx + 32, plat.y + 14);
        ctx.stroke();
      }
    }

    // Top beveled blue-grey walkway slab with edge highlight & etched seams
    const deckH = Math.min(18, plat.h);
    ctx.fillStyle = style === 'bunker' ? '#8c99ad' : '#9aa8bf';
    ctx.fillRect(plat.x - 2, plat.y, plat.w + 4, deckH * 0.58);
    ctx.fillStyle = '#6c7b91';
    ctx.fillRect(plat.x - 2, plat.y + deckH * 0.58, plat.w + 4, deckH * 0.42);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(plat.x - 2, plat.y, plat.w + 4, 2);

    ctx.strokeStyle = '#1b2029';
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x - 2, plat.y, plat.w + 4, deckH);

    // Varied deck panel seams & caution trim
    ctx.strokeStyle = '#4e5b70';
    ctx.lineWidth = 1.5;
    for (let sx = plat.x + 40; sx < plat.x + plat.w - 16; sx += 58) {
      ctx.beginPath();
      ctx.moveTo(sx, plat.y + 2);
      ctx.lineTo(sx, plat.y + deckH - 2);
      ctx.moveTo(sx + 8, plat.y + 5);
      ctx.lineTo(sx + 24, plat.y + 5);
      ctx.stroke();
    }

    if (style === 'bunker') {
      // Gold/black hazard stripe under bunker roof/parapet
      ctx.fillStyle = '#d4a64a';
      ctx.fillRect(plat.x + 6, plat.y + deckH - 4, Math.min(48, plat.w - 12), 4);
    }

    if (style === 'wall' && plat.h >= 140) {
      // Vertical grip rungs & glowing conduit along wall-jump shafts
      ctx.fillStyle = '#474c57';
      for (let ry = plat.y + 34; ry < plat.y + plat.h - 24; ry += 38) {
        ctx.fillRect(plat.x + 4, ry, plat.w - 8, 6);
        ctx.strokeStyle = '#1b1d22';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(plat.x + 4, ry, plat.w - 8, 6);
      }
    }

    // Non-repetitive hull details seeded by block position
    if (plat.h >= 110 && plat.w >= 130) {
      const boxX = plat.x + 22 + Math.floor(seed * Math.max(10, plat.w - 110));
      const boxY = plat.y + 38 + Math.floor(((seed * 7) % 1) * Math.min(45, plat.h - 100));
      ctx.fillStyle = '#4f525a';
      ctx.strokeStyle = '#22242a';
      ctx.lineWidth = 2;
      ctx.fillRect(boxX, boxY, 48, 44);
      ctx.strokeRect(boxX, boxY, 48, 44);

      // Small blinking Terran status LED
      const blink = Math.sin(time * 3 + seed * 10) > 0;
      ctx.fillStyle = blink ? '#38e8ff' : '#24667a';
      ctx.fillRect(boxX + 8, boxY + 8, 6, 4);
      ctx.fillStyle = '#ff9933';
      ctx.fillRect(boxX + 18, boxY + 8, 6, 4);

      // Horizontal conduit pipe
      if (plat.w >= 260) {
        ctx.fillStyle = '#3a3d45';
        ctx.fillRect(plat.x + 12, plat.y + plat.h - 32, plat.w - 24, 10);
        ctx.strokeRect(plat.x + 12, plat.y + plat.h - 32, plat.w - 24, 10);
      }
    }
    ctx.restore();
  }

  function drawLevelGraphics(ctx, level, time) {
    drawStructures(ctx, level);
    const items = level.graphics || level.platforms || [];
    items.forEach((g) => drawPlatform(ctx, g, time));
  }

  function drawZealot(ctx, p, time) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const bottomY = p.y + p.h;
    if (p.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) ctx.globalAlpha = 0.42;

    if (p.shield > 0 && (p.shieldFlash > 0 || p.diveSlam)) {
      ctx.save();
      ctx.strokeStyle = p.diveSlam ? '#6bf4ff' : 'rgba(56, 232, 255, 0.55)';
      ctx.lineWidth = p.diveSlam ? 3.5 : 2;
      ctx.beginPath();
      ctx.ellipse(cx, p.y + p.h / 2, p.w * 0.8, p.h * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    let drawn = false;
    if (p.attackAnimActive && !p.diveSlam) {
      const frame = Math.floor(p.attackAnimTime / 0.04) % 10;
      const anim = p.facing >= 0 ? 'zealot_attack_right' : 'zealot_attack_left';
      const align = p.facing >= 0 ? 'left' : 'right';
      drawn = drawAnimFrame(ctx, anim, frame, cx, bottomY, 0.70, align);
    } else if (Math.abs(p.vx) > 25 || !p.onGround) {
      const frame = p.onGround ? Math.floor(time * 15) : 2;
      const anim = p.facing >= 0 ? 'zealot_run_right' : 'zealot_run_left';
      drawn = drawAnimFrame(ctx, anim, frame, cx, bottomY, 0.44);
    } else {
      // Zealot idle animation only plays after ~10 seconds without user input
      const frame = p.idleTime >= 10 ? Math.floor((p.idleTime - 10) * 10) : 0;
      drawn = drawAnimFrame(ctx, 'zealot_idle', frame, cx, bottomY, 0.66);
    }

    if (!drawn && ready(images.zealot)) {
      ctx.translate(cx, p.y + p.h / 2);
      ctx.scale(p.facing, 1);
      ctx.drawImage(images.zealot, -32, -33, 64, 64);
    }

    ctx.restore();
  }

  function drawZealotPortrait(ctx, x, y) {
    if (!ready(images.zealot_portrait)) return;
    ctx.drawImage(images.zealot_portrait, x - 18, y - 20, 36, 40);
  }

  function drawZergling(ctx, e, time) {
    ctx.save();
    if (e.hitFlash > 0) ctx.filter = 'brightness(4)';
    const cx = e.x + e.w / 2;
    const bottomY = e.y + e.h;
    const anim = e.attackTimer > 0
      ? (e.facing >= 0 ? 'zergling_attack_right' : 'zergling_attack_left')
      : (e.facing >= 0 ? 'zergling_run_right' : 'zergling_run_left');
    const phase = Math.floor((e.id || 0) * 10);
    const frame = (Math.floor(time * 12) + phase) % 4;
    if (!drawAnimFrame(ctx, anim, frame, cx, bottomY, 0.62)) {
      if (ready(images.zergling)) ctx.drawImage(images.zergling, cx - 24, bottomY - 40, 48, 40);
    }
    ctx.restore();
  }

  function drawDyingZergling(ctx, d) {
    const prog = 1 - d.life / d.maxLife;
    const frame = Math.min(6, Math.floor(prog * 7));
    const anim = d.facing >= 0 ? 'zergling_die_right' : 'zergling_die_left';
    ctx.save();
    if (d.life < 0.15) ctx.globalAlpha = d.life / 0.15;
    drawAnimFrame(ctx, anim, frame, d.x + d.w / 2, d.y + d.h, 0.62);
    ctx.restore();
  }

  function drawMarine(ctx, e, time) {
    ctx.save();
    const cx = e.x + e.w / 2;
    const bottomY = e.y + e.h;
    if (e.hitFlash > 0) ctx.filter = 'brightness(5)';

    let drawn = false;
    const locked = (e.aggroTimer || 0) > 0;
    if (e.shootFlash > 0) {
      const shootAnim = e.facing >= 0 ? 'marine_shoot_right' : 'marine_shoot_left';
      const frame = Math.floor((e.shootAnimTime || 0) / 0.05) % 2;
      drawn = drawAnimFrame(ctx, shootAnim, frame, cx, bottomY, 0.52);
    } else if (locked) {
      const standAnim = e.facing >= 0 ? 'marine_walk_right' : 'marine_walk_left';
      drawn = drawAnimFrame(ctx, standAnim, 0, cx, bottomY, 0.52);
    } else {
      const walkAnim = e.vx >= 0 ? 'marine_walk_right' : 'marine_walk_left';
      const phase = Math.floor((e.id || 0) * 10);
      const frame = Math.abs(e.vx) > 5 ? (Math.floor(time * 12) + phase) % 7 : 0;
      drawn = drawAnimFrame(ctx, walkAnim, frame, cx, bottomY, 0.52);
    }

    if (!drawn && ready(images.marine)) {
      ctx.translate(cx, e.y + e.h / 2);
      ctx.scale(e.facing, 1);
      ctx.drawImage(images.marine, -24, -24, 48, 48);
    }
    ctx.restore();
  }

  function drawDyingMarine(ctx, d) {
    const prog = 1 - d.life / d.maxLife;
    const frame = Math.min(7, Math.floor(prog * 8));
    const anim = d.facing >= 0 ? 'marine_die_right' : 'marine_die_left';
    ctx.save();
    if (d.life < 0.15) ctx.globalAlpha = d.life / 0.15;
    drawAnimFrame(ctx, anim, frame, d.x + d.w / 2, d.y + d.h, 0.50);
    ctx.restore();
  }

  function drawMarauder(ctx, e, time) {
    if (!ready(images.marauder)) return;
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);
    const walk = Math.abs(e.vx) > 5 ? Math.abs(Math.sin(time * 9)) * -2 : 0;
    if (e.hitFlash > 0) ctx.filter = 'brightness(5)';
    ctx.drawImage(images.marauder, -28, -28 + walk, 56, 56);
    ctx.restore();
  }

  function drawLiberator(ctx, e, time) {
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2 + Math.sin(time * 3.5 + e.x * 0.05) * 3;

    if (e.lockTimer > 0 && e.targetZone) {
      const z = e.targetZone;
      const pct = 1 - e.lockTimer / e.lockDuration;
      ctx.save();
      ctx.strokeStyle = pct > 0.78 ? '#ff2b2b' : '#9c1414';
      ctx.lineWidth = pct > 0.78 ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy + 28);
      ctx.lineTo(z.x, z.y);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 45, 45, ${0.15 + pct * 0.25})`;
      ctx.strokeStyle = pct > 0.78 ? '#ff3b3b' : '#c93030';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    if (ready(images.liberator)) {
      ctx.save();
      ctx.translate(cx, cy);
      if (e.hitFlash > 0) ctx.filter = 'brightness(4)';
      ctx.drawImage(images.liberator, -44, -26, 88, 64);
      ctx.restore();
    }
  }

  function drawBoss(ctx, b, time) {
    if (!ready(images.boss)) return;
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.scale(b.facing, 1);
    const stomp = Math.abs(b.vx) > 5 ? Math.abs(Math.sin(time * 8)) * -3 : 0;
    if (b.hitFlash > 0) ctx.filter = 'brightness(3)';
    ctx.drawImage(images.boss, -48, -56 + stomp, 96, 112);
    ctx.restore();
  }

  function drawMineral(ctx, m, time) {
    if (!ready(images.mineral)) return;
    const bob = Math.sin(time * 5 + m.x * 0.1) * 3;
    ctx.drawImage(images.mineral, m.x - 3, m.y - 3 + bob, 24, 28);
  }

  function drawPylon(ctx, cp, time) {
    if (!ready(images.pylon)) return;
    const cx = cp.x + cp.w / 2;
    const cy = cp.y + cp.h / 2;
    ctx.save();
    if (cp.active) {
      ctx.fillStyle = `rgba(56, 232, 255, ${0.14 + Math.sin(time * 4) * 0.04})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 36, 0, Math.PI * 2);
      ctx.fill();
    }
    const floatY = Math.sin(time * 3) * 2.5;
    ctx.drawImage(images.pylon, cp.x - 2, cp.y - 2 + floatY, 36, 56);
    ctx.restore();
  }

  function drawShieldBattery(ctx, sb, time) {
    if (!ready(images.shield_battery)) return;
    const cx = sb.x + sb.w / 2;
    const cy = sb.y + sb.h / 2;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, sb.recharging ? 64 : 46);
    grad.addColorStop(0, `rgba(56, 232, 255, ${sb.recharging ? 0.45 : 0.22 + pulse * 0.12})`);
    grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, sb.recharging ? 64 : 46, 0, Math.PI * 2);
    ctx.fill();

    if (sb.recharging) {
      ctx.strokeStyle = `rgba(110, 248, 255, ${0.4 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 38 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.drawImage(images.shield_battery, sb.x, sb.y, sb.w, sb.h);
    ctx.restore();
  }

  function drawArtifact(ctx, art, time) {
    if (!ready(images.xelnaga_artifact)) return;
    const bob = Math.sin(time * 3.5 + art.x * 0.05) * 4;
    const cx = art.x + art.w / 2;
    const cy = art.y + art.h / 2 + bob;
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 30);
    grad.addColorStop(0, 'rgba(76, 255, 136, 0.35)');
    grad.addColorStop(1, 'rgba(76, 255, 136, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(images.xelnaga_artifact, art.x - 4, art.y - 4 + bob, art.w + 8, art.h + 8);
    ctx.restore();
  }

  function drawWarpGate(ctx, g, time, unlocked = true) {
    if (!ready(images.warpgate)) return;
    ctx.save();
    if (!unlocked) ctx.globalAlpha = 0.45;
    ctx.drawImage(images.warpgate, g.x - 9, g.y - 6, 64, 80);
    ctx.restore();
  }

  function drawEnemyHealthBar(ctx, e) {
    if (e.hp <= 0 || e.hp >= e.maxHp) return;
    const bw = Math.max(32, e.w);
    const bh = 5;
    const bx = e.x + e.w / 2 - bw / 2;
    const by = e.y - 12;
    const pct = Math.max(0, e.hp / e.maxHp);

    ctx.save();
    ctx.fillStyle = '#141824';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#2d1418';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = pct > 0.5 ? '#49d46a' : pct > 0.25 ? '#f6d586' : '#ff4d4d';
    ctx.fillRect(bx, by, bw * pct, bh);
    ctx.restore();
  }

  return {
    drawBackground,
    drawStructures,
    drawPlatform,
    drawLevelGraphics,
    drawZealot,
    drawZealotPortrait,
    drawZergling,
    drawDyingZergling,
    drawMarine,
    drawDyingMarine,
    drawMarauder,
    drawLiberator,
    drawBoss,
    drawEnemyHealthBar,
    drawMineral,
    drawPylon,
    drawShieldBattery,
    drawArtifact,
    drawWarpGate,
  };
})();
