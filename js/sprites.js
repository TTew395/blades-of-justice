// Carbot StarCrafts: Blades of Justice — Multi-frame Sprite Strip & PNG Asset Renderer
window.Sprites = (() => {
  const bust = Date.now();
  const images = {};
  let metalPattern = null;

  function loadPNG(name) {
    const img = new Image();
    img.src = `assets/${name}.png?v=${bust}`;
    images[name] = img;
    return img;
  }

  [
    'zealot',
    'zealot_idle',
    'zealot_run',
    'zealot_attack',
    'zealot_jump',
    'blade_arc',
    'zealot_portrait',
    'marine',
    'marine_walk',
    'marine_shoot',
    'marauder',
    'liberator',
    'zergling',
    'zergling_run',
    'boss',
    'mineral',
    'pylon',
    'warpgate',
    'barrels',
    'metal_wall',
    'galaxy',
  ].forEach(loadPNG);

  function ready(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function drawFrame(ctx, img, cellW, cellH, frameIdx, dx, dy, dw, dh) {
    const totalFrames = Math.max(1, Math.floor(img.naturalWidth / cellW));
    const idx = ((frameIdx % totalFrames) + totalFrames) % totalFrames;
    ctx.drawImage(img, idx * cellW, 0, cellW, cellH, dx, dy, dw, dh);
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

  function drawPlatform(ctx, plat) {
    if (plat.isBarrier) {
      ctx.fillStyle = 'rgba(255, 70, 70, 0.35)';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      return;
    }

    ctx.save();
    ctx.fillStyle = getMetalPattern(ctx);
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.strokeStyle = '#1d1f24';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

    const deckH = Math.min(18, plat.h);
    ctx.fillStyle = '#9aa8bf';
    ctx.fillRect(plat.x - 2, plat.y, plat.w + 4, deckH * 0.6);
    ctx.fillStyle = '#738299';
    ctx.fillRect(plat.x - 2, plat.y + deckH * 0.6, plat.w + 4, deckH * 0.4);

    ctx.strokeStyle = '#1d222c';
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x - 2, plat.y, plat.w + 4, deckH);

    ctx.strokeStyle = '#536075';
    ctx.lineWidth = 1.5;
    for (let sx = plat.x + 44; sx < plat.x + plat.w - 16; sx += 64) {
      ctx.beginPath();
      ctx.moveTo(sx, plat.y + 2);
      ctx.lineTo(sx, plat.y + deckH - 2);
      ctx.moveTo(sx + 10, plat.y + 5);
      ctx.lineTo(sx + 26, plat.y + 5);
      ctx.stroke();
    }

    if (plat.h >= 120 && plat.w >= 140) {
      ctx.fillStyle = '#54565c';
      ctx.strokeStyle = '#25272c';
      ctx.lineWidth = 2;
      ctx.fillRect(plat.x + 18, plat.y + 38, 42, 46);
      ctx.strokeRect(plat.x + 18, plat.y + 38, 42, 46);
    }
    ctx.restore();
  }

  function drawZealot(ctx, p, time) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    if (p.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) ctx.globalAlpha = 0.42;

    ctx.translate(cx, cy);
    ctx.scale(p.facing, 1);

    const lean = p.dashing ? 0.22 : p.wallSliding ? -0.14 : 0;
    ctx.rotate(lean);

    if (p.shield > 0 && (p.shieldFlash > 0 || p.diveSlam)) {
      ctx.save();
      ctx.strokeStyle = p.diveSlam ? '#6bf4ff' : 'rgba(56, 232, 255, 0.55)';
      ctx.lineWidth = p.diveSlam ? 3.5 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w * 0.8, p.h * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (p.attackTimer > 0 && !p.diveSlam && ready(images.zealot_attack)) {
      const prog = 1 - p.attackTimer / p.attackDuration;
      const frame = Math.min(5, Math.floor(prog * 6));
      drawFrame(ctx, images.zealot_attack, 80, 64, frame, -40, -39, 80, 64);
      if (ready(images.blade_arc)) {
        ctx.save();
        ctx.globalAlpha *= Math.max(0, 1 - prog * 0.75);
        ctx.drawImage(images.blade_arc, 4, -18, 66, 36);
        ctx.restore();
      }
    } else if (!p.onGround && ready(images.zealot_jump)) {
      const frame = p.vy < -150 ? 0 : p.vy < 150 ? 1 : 2;
      drawFrame(ctx, images.zealot_jump, 64, 64, frame, -32, -39, 64, 64);
    } else if (Math.abs(p.vx) > 25 && ready(images.zealot_run)) {
      const frame = Math.floor(time * 14);
      drawFrame(ctx, images.zealot_run, 64, 64, frame, -32, -39, 64, 64);
    } else if (ready(images.zealot_idle)) {
      const frame = Math.floor(time * 5);
      drawFrame(ctx, images.zealot_idle, 64, 64, frame, -32, -39, 64, 64);
    } else if (ready(images.zealot)) {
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
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);
    if (e.hitFlash > 0) ctx.filter = 'brightness(4)';
    if (ready(images.zergling_run)) {
      const frame = Math.floor(time * 14 + e.x * 0.1);
      drawFrame(ctx, images.zergling_run, 48, 48, frame, -24, -32, 48, 48);
    } else if (ready(images.zergling)) {
      ctx.drawImage(images.zergling, -24, -20, 48, 40);
    }
    ctx.restore();
  }

  function drawMarine(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);
    if (e.hitFlash > 0) ctx.filter = 'brightness(5)';

    if ((e.shootFlash > 0 || e.burstLeft > 0) && ready(images.marine_shoot)) {
      const frame = Math.floor(time * 16);
      drawFrame(ctx, images.marine_shoot, 48, 48, frame, -24, -26, 48, 48);
    } else if (ready(images.marine_walk)) {
      const frame = Math.abs(e.vx) > 5 ? Math.floor(time * 10 + e.x * 0.05) : 0;
      drawFrame(ctx, images.marine_walk, 48, 48, frame, -24, -26, 48, 48);
    } else if (ready(images.marine)) {
      ctx.drawImage(images.marine, -24, -24, 48, 48);
    }

    if (e.shootFlash > 0) {
      ctx.fillStyle = '#ffe566';
      ctx.beginPath();
      ctx.arc(23, 3, 5, 0, Math.PI * 2);
      ctx.fill();
    }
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

  function drawWarpGate(ctx, g, time, unlocked = true) {
    if (!ready(images.warpgate)) return;
    ctx.save();
    if (!unlocked) ctx.globalAlpha = 0.45;
    ctx.drawImage(images.warpgate, g.x - 9, g.y - 6, 64, 80);
    ctx.restore();
  }

  return {
    drawBackground,
    drawStructures,
    drawPlatform,
    drawZealot,
    drawZealotPortrait,
    drawZergling,
    drawMarine,
    drawMarauder,
    drawLiberator,
    drawBoss,
    drawMineral,
    drawPylon,
    drawWarpGate,
  };
})();
