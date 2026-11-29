// Carbot StarCrafts: Blades of Justice — Video-accurate textures & sprites
window.Sprites = (() => {
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  let metalPattern = null;
  function getMetalPattern(ctx) {
    if (metalPattern) return metalPattern;
    const tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    const t = tile.getContext('2d');

    t.fillStyle = '#85878d';
    t.fillRect(0, 0, 128, 128);

    t.fillStyle = '#7b7d83';
    t.fillRect(4, 6, 56, 48);
    t.fillRect(68, 58, 54, 64);

    t.fillStyle = '#919399';
    t.fillRect(64, 4, 58, 46);
    t.fillRect(6, 62, 54, 58);

    t.strokeStyle = '#33353b';
    t.lineWidth = 2;
    t.strokeRect(4, 6, 56, 48);
    t.strokeRect(64, 4, 58, 46);
    t.strokeRect(6, 62, 54, 58);
    t.strokeRect(68, 58, 54, 64);

    t.fillStyle = '#484a52';
    [
      [10, 12], [52, 12], [10, 46], [52, 46],
      [70, 10], [114, 10], [70, 42], [114, 42],
      [12, 68], [52, 68], [12, 112], [52, 112],
      [74, 64], [114, 64], [74, 114], [114, 114],
    ].forEach(([rx, ry]) => t.fillRect(rx, ry, 4, 4));

    t.strokeStyle = 'rgba(40, 42, 48, 0.45)';
    t.lineWidth = 1.2;
    t.beginPath();
    t.moveTo(22, 24); t.lineTo(31, 20);
    t.moveTo(86, 80); t.lineTo(95, 86);
    t.moveTo(26, 92); t.lineTo(34, 89);
    t.stroke();

    metalPattern = ctx.createPattern(tile, 'repeat');
    return metalPattern;
  }

  function drawBackground(ctx, W, H, cameraX, level, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, level.bgTop || '#040717');
    grad.addColorStop(1, level.bgBottom || '#0a102b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Swirling blue spiral galaxy
    ctx.save();
    const gx = 240 - ((cameraX * 0.08) % 140);
    const gy = H - 155;
    ctx.translate(gx, gy);
    ctx.rotate(-0.22);
    const galGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 210);
    galGrad.addColorStop(0, 'rgba(135, 210, 255, 0.42)');
    galGrad.addColorStop(0.35, 'rgba(45, 110, 210, 0.24)');
    galGrad.addColorStop(1, 'rgba(10, 20, 60, 0)');
    ctx.fillStyle = galGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 210, 95, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(110, 185, 255, 0.22)';
    ctx.lineWidth = 10;
    for (let arm = 0; arm < 2; arm++) {
      ctx.beginPath();
      for (let a = 0; a < 3.6; a += 0.15) {
        const r = a * 42;
        const ang = a + arm * Math.PI + time * 0.04;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r * 0.44;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Glowing cyan-rimmed stars
    for (let i = 0; i < 34; i++) {
      const sx = ((i * 197 - cameraX * 0.12) % W + W) % W;
      const sy = (i * 89 + 22) % (H * 0.85);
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

    // Midground dark-grey Terran base machinery & curved pipes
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

  // Video-style world structures: dark interior walls with tall windows, support pillars, stacked barrels
  function drawStructures(ctx, level) {
    if (!level.structures) return;
    level.structures.forEach((s) => {
      if (s.type === 'interior') {
        // Dark charcoal riveted interior wall with tall vertical space windows (Screenshot 3)
        ctx.save();
        ctx.fillStyle = '#24252a';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.strokeStyle = '#17181c';
        ctx.lineWidth = 2;
        for (let wx = s.x + 48; wx < s.x + s.w - 50; wx += 150) {
          // Twin tall narrow windows showing dark space
          ctx.fillStyle = '#05091d';
          ctx.fillRect(wx, s.y + 36, 28, 120);
          ctx.fillRect(wx + 36, s.y + 36, 28, 120);
          ctx.strokeRect(wx, s.y + 36, 28, 120);
          ctx.strokeRect(wx + 36, s.y + 36, 28, 120);

          // Stars inside window
          ctx.fillStyle = '#9ee8ff';
          ctx.beginPath();
          ctx.arc(wx + 14, s.y + 72, 1.8, 0, Math.PI * 2);
          ctx.arc(wx + 50, s.y + 115, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (s.type === 'pillar') {
        // Support pillar under elevated catwalk (Screenshot 4)
        ctx.save();
        ctx.fillStyle = '#404249';
        ctx.strokeStyle = '#1b1d22';
        ctx.lineWidth = 2.5;
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.strokeRect(s.x, s.y, s.w, s.h);
        ctx.fillStyle = '#565962';
        ctx.fillRect(s.x + 4, s.y, 6, s.h);
        ctx.restore();
      } else if (s.type === 'barrels') {
        // Stacked dark-grey industrial barrels (Screenshot 2)
        ctx.save();
        ctx.strokeStyle = '#14161b';
        ctx.lineWidth = 2;
        const positions = [
          [0, -20], [22, -20], [44, -20], [11, -38], [33, -38],
        ];
        positions.forEach(([dx, dy]) => {
          ctx.fillStyle = '#383a40';
          rr(ctx, s.x + dx, s.y + dy, 20, 20, 4);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b4e57';
          ctx.fillRect(s.x + dx + 3, s.y + dy + 4, 14, 3);
        });
        ctx.restore();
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

  // Bob the Zealot — video-accurate tapered horizontal crescent blade arc!
  function drawZealot(ctx, p, time) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    if (p.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) ctx.globalAlpha = 0.42;

    ctx.translate(cx, cy);
    ctx.scale(p.facing, 1);

    const running = p.onGround && Math.abs(p.vx) > 25;
    const bob = running ? Math.abs(Math.sin(time * 16)) * -3 : Math.sin(time * 4) * 0.8;
    const lean = p.dashing ? 0.22 : p.wallSliding ? -0.14 : (p.vx / 350) * 0.1;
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

    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.4;

    const legSwing = running ? Math.sin(time * 16) * 7 : (!p.onGround ? 4 : 0);
    ctx.fillStyle = '#d9a41e';
    rr(ctx, -9 - legSwing * 0.65, 10, 8, 12, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2bf26';
    rr(ctx, 1 + legSwing * 0.65, 10, 8, 12, 4); ctx.fill(); ctx.stroke();

    // Back Psi-Blade
    ctx.save();
    ctx.translate(-8, 1 + bob);
    ctx.rotate(p.diveSlam ? 1.45 : -0.45);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -2.5); ctx.lineTo(13, 0); ctx.lineTo(0, 2.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Golden-yellow body
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = '#f2bf26';
    rr(ctx, -11, -7 + bob, 22, 20, 8);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#4ce8ff';
    ctx.beginPath();
    ctx.arc(4, 1 + bob, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Tall smooth pale-lavender egg head
    ctx.fillStyle = '#c7c9e6';
    ctx.beginPath();
    ctx.ellipse(0, -17 + bob, 11, 14, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bright cyan M-shaped eye-mask
    ctx.fillStyle = '#4ce8ff';
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -19 + bob);
    ctx.quadraticCurveTo(2, -16 + bob, 5, -19 + bob);
    ctx.quadraticCurveTo(10, -20 + bob, 10, -14 + bob);
    ctx.quadraticCurveTo(6, -10 + bob, 3, -12 + bob);
    ctx.quadraticCurveTo(0, -10 + bob, -3, -13 + bob);
    ctx.quadraticCurveTo(-5, -18 + bob, -2, -19 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front Psi-Blade
    const attacking = p.attackTimer > 0;
    const bladeLen = attacking ? 28 : 17;
    ctx.save();
    ctx.translate(10, 0 + bob);
    if (p.diveSlam) ctx.rotate(Math.PI / 2.1);
    else if (attacking) ctx.rotate(p.attackCombo % 2 === 0 ? -0.15 : 0.15);
    else ctx.rotate(0.2);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#38e8ff';
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.quadraticCurveTo(bladeLen * 0.6, -4.5, bladeLen, 0);
    ctx.quadraticCurveTo(bladeLen * 0.6, 4.5, 0, 3.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Video-accurate tapered horizontal crescent slash wave (Screenshots 1 & 3!)
    if (attacking && !p.diveSlam) {
      const prog = 1 - p.attackTimer / p.attackDuration;
      const alpha = Math.max(0, 1 - prog * 0.75);
      const flipY = p.attackCombo % 2 === 1 ? -1 : 1;
      ctx.save();
      ctx.translate(8, 0 + bob);
      ctx.scale(1, flipY);
      ctx.globalAlpha *= alpha;

      // Outer bright-cyan crescent
      ctx.fillStyle = '#38cfff';
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.quadraticCurveTo(28, -16, 56, -2);
      ctx.quadraticCurveTo(28, 14, -4, 10);
      ctx.quadraticCurveTo(24, 4, 34, -2);
      ctx.quadraticCurveTo(20, -8, -6, -12);
      ctx.closePath();
      ctx.fill();

      // Inner pure-white tapered swoosh
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(28, -11, 51, -2);
      ctx.quadraticCurveTo(28, 9, 2, 6);
      ctx.quadraticCurveTo(22, 2, 31, -2);
      ctx.quadraticCurveTo(18, -5, 0, -8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawZealotPortrait(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#c7c9e6';
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 16, -0.15, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#4ce8ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.quadraticCurveTo(0, -1, 4, -5);
    ctx.quadraticCurveTo(9, -5, 9, 2);
    ctx.quadraticCurveTo(4, 6, 1, 3);
    ctx.quadraticCurveTo(-3, 6, -6, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawZergling(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);
    if (e.hitFlash > 0) {
      ctx.fillStyle = '#ffffff';
      rr(ctx, -15, -13, 30, 26, 10);
      ctx.fill();
      ctx.restore();
      return;
    }

    const hop = Math.abs(Math.sin(time * 16 + e.x * 0.05)) * -4;
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#141824';

    ctx.fillStyle = '#c48cb3';
    ctx.beginPath();
    ctx.ellipse(-6, -9 + hop, 7, 4, -0.5 + Math.sin(time * 24) * 0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#6e3768';
    rr(ctx, -11, 6, 6, 8, 2); ctx.fill(); ctx.stroke();
    rr(ctx, 4, 6, 6, 8, 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#8b4584';
    rr(ctx, -14, -7 + hop, 28, 17, 8); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#9c5294';
    rr(ctx, 2, -12 + hop, 15, 13, 6); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath();
    ctx.ellipse(15, 1 + Math.sin(time * 14) * 1.5 + hop, 3.5, 5, 0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(9, -7 + hop, 3.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141824';
    ctx.beginPath();
    ctx.arc(10, -7 + hop, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMarine(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);

    if (e.hitFlash > 0) {
      ctx.fillStyle = '#ffffff';
      rr(ctx, -14, -15, 28, 34, 12);
      ctx.fill();
      ctx.restore();
      return;
    }

    const walk = Math.abs(e.vx) > 5 ? Math.sin(time * 14) * 4 : 0;
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#141824';

    ctx.fillStyle = '#2474c9';
    rr(ctx, -8 - walk * 0.5, 9, 7, 10, 3); ctx.fill(); ctx.stroke();
    rr(ctx, 1 + walk * 0.5, 9, 7, 10, 3); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2f8be8';
    rr(ctx, -13, -14, 26, 26, 12);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    rr(ctx, -1, -12, 13, 16, 6);
    ctx.fill(); ctx.stroke();

    const recoil = e.shootFlash > 0 ? -3 : 0;
    ctx.fillStyle = '#2b2e36';
    rr(ctx, 5 + recoil, 0, 15, 7, 2);
    ctx.fill(); ctx.stroke();

    if (e.shootFlash > 0) {
      ctx.fillStyle = '#ffe566';
      ctx.beginPath();
      ctx.arc(23, 3, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMarauder(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);

    if (e.hitFlash > 0) {
      ctx.fillStyle = '#ffffff';
      rr(ctx, -20, -18, 40, 40, 14);
      ctx.fill();
      ctx.restore();
      return;
    }

    const walk = Math.abs(e.vx) > 5 ? Math.sin(time * 9) * 3 : 0;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#141824';

    ctx.fillStyle = '#2a2c32';
    rr(ctx, -11 - walk * 0.4, 12, 9, 11, 3); ctx.fill(); ctx.stroke();
    rr(ctx, 2 + walk * 0.4, 12, 9, 11, 3); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#32343b';
    ctx.beginPath();
    ctx.arc(-13, -2, 11, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2678d6';
    rr(ctx, -14, -14, 28, 28, 10);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#32343b';
    ctx.beginPath();
    ctx.arc(2, -12, 9, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#141824';
    ctx.beginPath();
    ctx.arc(5, -9, 2, 0, Math.PI * 2);
    ctx.fill();

    const recoil = e.shootFlash > 0 ? -4 : 0;
    ctx.fillStyle = '#32343b';
    ctx.beginPath();
    ctx.arc(12 + recoil, 1, 11, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Video-accurate Carbot Liberator (Screenshot 2):
  // Large angular grey gunship, curved blue turret wire, hanging barrel pod, long thin red laser beam
  function drawLiberator(ctx, e, time) {
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2 + Math.sin(time * 3.5 + e.x * 0.05) * 3;

    // Long thin red targeting laser beam (drawn from turret pod to target point)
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

      // Subtle ground lock dot + warning ring
      ctx.fillStyle = `rgba(255, 45, 45, ${0.15 + pct * 0.25})`;
      ctx.strokeStyle = pct > 0.78 ? '#ff3b3b' : '#c93030';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.5)';

    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#141824';

    // Curved blue energy wire on turret
    ctx.strokeStyle = '#2fa8ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.quadraticCurveTo(-18, 22, -6, 28);
    ctx.stroke();

    // Hanging pivoting turret pod
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = '#aeb4bd';
    rr(ctx, -9, 10, 14, 22, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a4e57';
    ctx.fillRect(-5, 28, 6, 6);

    // Main large angular grey Liberator hull
    ctx.fillStyle = '#757980';
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(-14, -20);
    ctx.lineTo(22, -20);
    ctx.lineTo(38, -2);
    ctx.lineTo(24, 12);
    ctx.lineTo(-22, 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Wing armor plate detail
    ctx.fillStyle = '#8b9099';
    ctx.beginPath();
    ctx.moveTo(-20, -12);
    ctx.lineTo(14, -12);
    ctx.lineTo(24, 2);
    ctx.lineTo(-14, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function drawBoss(ctx, b, time) {
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.scale(b.facing, 1);
    if (b.hitFlash > 0) ctx.filter = 'brightness(2.2)';

    const stomp = Math.abs(b.vx) > 5 ? Math.sin(time * 8) * 3 : 0;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#141824';

    ctx.fillStyle = '#38465c';
    rr(ctx, -28 - stomp, 22, 18, 26, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 10 + stomp, 22, 18, 26, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#c94c38';
    rr(ctx, -38, -40, 22, 22, 5); ctx.fill(); ctx.stroke();
    rr(ctx, 16, -40, 22, 22, 5); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#5373a3';
    rr(ctx, -32, -26, 64, 52, 12); ctx.fill(); ctx.stroke();

    ctx.fillStyle = b.state === 'charge' ? '#ff4444' : '#ffae33';
    ctx.beginPath();
    ctx.arc(6, -2, 10, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1c2433';
    rr(ctx, -10, -38, 24, 16, 6); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ff5252';
    rr(ctx, -2, -33, 12, 5, 2); ctx.fill();

    const recoil = b.shootFlash > 0 ? -6 : 0;
    ctx.fillStyle = '#2d3748';
    rr(ctx, 20 + recoil, -8, 24, 16, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawMineral(ctx, m, time) {
    const bob = Math.sin(time * 5 + m.x * 0.1) * 3;
    ctx.save();
    ctx.translate(m.x + m.w / 2, m.y + m.h / 2 + bob);
    ctx.fillStyle = '#4de8ff';
    ctx.strokeStyle = '#0c2340';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.lineTo(8, -2); ctx.lineTo(5, 10); ctx.lineTo(-5, 10); ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  }

  function drawPylon(ctx, cp, time) {
    ctx.save();
    ctx.translate(cp.x + cp.w / 2, cp.y + cp.h / 2);
    if (cp.active) {
      ctx.fillStyle = `rgba(56, 232, 255, ${0.14 + Math.sin(time * 4) * 0.04})`;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
    }
    const floatY = Math.sin(time * 3) * 3;
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = cp.active ? '#52f2ff' : '#4a6178';
    ctx.beginPath();
    ctx.moveTo(0, -22 + floatY); ctx.lineTo(12, -2 + floatY); ctx.lineTo(0, 18 + floatY); ctx.lineTo(-12, -2 + floatY);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#e7b94a';
    rr(ctx, -14, 16, 28, 8, 3);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Clean Warp Gate — NO emojis!
  function drawWarpGate(ctx, g, time, unlocked = true) {
    ctx.save();
    ctx.translate(g.x + g.w / 2, g.y + g.h / 2);

    ctx.strokeStyle = unlocked ? '#38e8ff' : '#64748b';
    ctx.lineWidth = 3;
    ctx.shadowColor = unlocked ? '#38e8ff' : 'transparent';
    ctx.shadowBlur = unlocked ? 14 : 0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = unlocked
      ? `rgba(56, 232, 255, ${0.25 + Math.sin(time * 6) * 0.1})`
      : 'rgba(100, 116, 139, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = unlocked ? '#e7b94a' : '#475569';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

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
