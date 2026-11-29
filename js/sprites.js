// Carbot StarCrafts: Blades of Justice — Video-accurate textures & sprites
window.Sprites = (() => {
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  // Pre-rendered seamless Carbot riveted metal plate texture (matches screenshots)
  let metalPattern = null;
  function getMetalPattern(ctx) {
    if (metalPattern) return metalPattern;
    const tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    const t = tile.getContext('2d');

    // Base medium grey metal
    t.fillStyle = '#85878d';
    t.fillRect(0, 0, 128, 128);

    // Overlapping asymmetrical Carbot armor plates
    t.fillStyle = '#7b7d83';
    t.fillRect(4, 6, 56, 48);
    t.fillRect(68, 58, 54, 64);

    t.fillStyle = '#919399';
    t.fillRect(64, 4, 58, 46);
    t.fillRect(6, 62, 54, 58);

    // Hand-drawn dark panel seam lines
    t.strokeStyle = '#33353b';
    t.lineWidth = 2;
    t.strokeRect(4, 6, 56, 48);
    t.strokeRect(64, 4, 58, 46);
    t.strokeRect(6, 62, 54, 58);
    t.strokeRect(68, 58, 54, 64);

    // Tiny square rivets/bolts in plate corners
    t.fillStyle = '#484a52';
    const rivets = [
      [10, 12], [52, 12], [10, 46], [52, 46],
      [70, 10], [114, 10], [70, 42], [114, 42],
      [12, 68], [52, 68], [12, 112], [52, 112],
      [74, 64], [114, 64], [74, 114], [114, 114],
    ];
    rivets.forEach(([rx, ry]) => {
      t.fillRect(rx, ry, 4, 4);
    });

    // Subtle hand-drawn scratch marks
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

  // Deep space + swirling blue spiral galaxy + dark base pipes/windows (matches screenshots)
  function drawBackground(ctx, W, H, cameraX, level, time) {
    // Deep midnight space sky
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, level.bgTop || '#040717');
    grad.addColorStop(1, level.bgBottom || '#0a102b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Swirling blue spiral galaxy in lower-left parallax
    ctx.save();
    const gx = 240 - ((cameraX * 0.08) % 120);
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

    // Spiral arms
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

    // Glowing cyan-rimmed cartoon stars
    for (let i = 0; i < 32; i++) {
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

    // Midground dark-grey Terran base machinery & pipes (matches screenshots)
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const mx = ((i * 340 - cameraX * 0.35) % (W + 360) + (W + 360)) % (W + 360) - 180;
      const mh = 150 + (i % 3) * 70;
      const my = H - mh;

      // Dark machinery block
      ctx.fillStyle = '#25272d';
      ctx.strokeStyle = '#14161b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(mx, my, 120, mh);
      ctx.strokeRect(mx, my, 120, mh);

      // Curved pipe connecting out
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

  // Ground & platform blocks with riveted grey wall texture + beveled blue-grey top deck
  function drawPlatform(ctx, plat) {
    if (plat.isBarrier) {
      ctx.fillStyle = 'rgba(255, 70, 70, 0.35)';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = '#ff4d4d';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      return;
    }

    // Main body: Carbot riveted metal plate pattern
    ctx.save();
    ctx.fillStyle = getMetalPattern(ctx);
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.strokeStyle = '#1d1f24';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

    // Top beveled blue-grey walkway slab (matches screenshots)
    const deckH = Math.min(18, plat.h);
    ctx.fillStyle = '#9aa8bf';
    ctx.fillRect(plat.x - 2, plat.y, plat.w + 4, deckH * 0.6);
    ctx.fillStyle = '#738299';
    ctx.fillRect(plat.x - 2, plat.y + deckH * 0.6, plat.w + 4, deckH * 0.4);

    ctx.strokeStyle = '#1d222c';
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x - 2, plat.y, plat.w + 4, deckH);

    // Etched sci-fi deck seam lines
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

    // Decorative dark-grey wall box on tall walls (like Screenshot 1 & 4)
    if (plat.h >= 120 && plat.w >= 140) {
      ctx.fillStyle = '#54565c';
      ctx.strokeStyle = '#25272c';
      ctx.lineWidth = 2;
      ctx.fillRect(plat.x + 18, plat.y + 38, 42, 46);
      ctx.strokeRect(plat.x + 18, plat.y + 38, 42, 46);
    }
    ctx.restore();
  }

  // Bob the Zealot — exact match to screenshots:
  // tall smooth pale-lavender egg head, cyan eye-mask, golden-yellow stubby body, white/cyan psi-blades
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

    // Shield shimmer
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

    // Stubby golden-yellow Carbot legs
    const legSwing = running ? Math.sin(time * 16) * 7 : (!p.onGround ? 4 : 0);
    ctx.fillStyle = '#d9a41e';
    rr(ctx, -9 - legSwing * 0.65, 10, 8, 12, 4);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#f2bf26';
    rr(ctx, 1 + legSwing * 0.65, 10, 8, 12, 4);
    ctx.fill(); ctx.stroke();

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

    // Golden-yellow Protoss body
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = '#f2bf26';
    rr(ctx, -11, -7 + bob, 22, 20, 8);
    ctx.fill(); ctx.stroke();

    // Small cyan chest dot
    ctx.fillStyle = '#4ce8ff';
    ctx.beginPath();
    ctx.arc(4, 1 + bob, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Tall smooth pale-lavender egg-shaped Protoss head (matches screenshots!)
    ctx.fillStyle = '#c7c9e6';
    ctx.beginPath();
    ctx.ellipse(0, -17 + bob, 11, 14, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iconic bright-cyan Carbot angry eye-mask (M-shaped visor)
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

    // Front Psi-Blade (white core + cyan glow)
    const attacking = p.attackTimer > 0;
    const bladeLen = attacking ? 30 : 17;
    ctx.save();
    ctx.translate(10, 0 + bob);
    if (p.diveSlam) ctx.rotate(Math.PI / 2.1);
    else if (attacking) {
      const prog = 1 - p.attackTimer / p.attackDuration;
      ctx.rotate(p.attackCombo % 2 === 0 ? -1.2 + prog * 2.4 : 1.1 - prog * 2.2);
    } else ctx.rotate(0.2);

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

    // Wide white-and-cyan crescent slash wave (matches Screenshot 1 & 3!)
    if (attacking && !p.diveSlam) {
      const prog = 1 - p.attackTimer / p.attackDuration;
      ctx.save();
      ctx.strokeStyle = `rgba(56, 232, 255, ${1 - prog * 0.8})`;
      ctx.lineWidth = 9 * (1 - prog * 0.4);
      ctx.beginPath();
      ctx.arc(10, -1, 34, -0.95, 0.95);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${1 - prog * 0.7})`;
      ctx.lineWidth = 4.5 * (1 - prog * 0.4);
      ctx.beginPath();
      ctx.arc(12, -1, 34, -0.85, 0.85);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Bob's lavender head icon for the top-left HUD (matches all 4 screenshots!)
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

  // Carbot Zergling
  function drawZergling(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);
    if (e.hitFlash > 0) ctx.filter = 'brightness(3)';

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

  // Carbot Marine — exact match to screenshots:
  // round bright-blue suit, huge pure-white rounded visor, stubby dark gun, white hit-flash
  function drawMarine(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);

    const walk = Math.abs(e.vx) > 5 ? Math.sin(time * 14) * 4 : 0;
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#141824';

    // Pure white hit-flash silhouette (like Screenshot 3)
    if (e.hitFlash > 0) {
      ctx.fillStyle = '#ffffff';
      rr(ctx, -14, -15, 28, 34, 12);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Stubby blue legs
    ctx.fillStyle = '#2474c9';
    rr(ctx, -8 - walk * 0.5, 9, 7, 10, 3); ctx.fill(); ctx.stroke();
    rr(ctx, 1 + walk * 0.5, 9, 7, 10, 3); ctx.fill(); ctx.stroke();

    // Round bright-blue Carbot Marine body
    ctx.fillStyle = '#2f8be8';
    rr(ctx, -13, -14, 26, 26, 12);
    ctx.fill(); ctx.stroke();

    // Huge pure-white rounded visor
    ctx.fillStyle = '#ffffff';
    rr(ctx, -1, -12, 13, 16, 6);
    ctx.fill(); ctx.stroke();

    // Stubby dark Gauss rifle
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

  // Carbot Marauder — exact match to Screenshot 3 top-right:
  // huge dark-charcoal rounded shoulders/arms, bright blue chest/face, angry eyes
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

    // Stubby dark legs
    ctx.fillStyle = '#2a2c32';
    rr(ctx, -11 - walk * 0.4, 12, 9, 11, 3); ctx.fill(); ctx.stroke();
    rr(ctx, 2 + walk * 0.4, 12, 9, 11, 3); ctx.fill(); ctx.stroke();

    // Back huge dark shoulder sphere
    ctx.fillStyle = '#32343b';
    ctx.beginPath();
    ctx.arc(-13, -2, 11, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Blue Marauder torso
    ctx.fillStyle = '#2678d6';
    rr(ctx, -14, -14, 28, 28, 10);
    ctx.fill(); ctx.stroke();

    // Dark helmet cap + angry eyes
    ctx.fillStyle = '#32343b';
    ctx.beginPath();
    ctx.arc(2, -12, 9, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#141824';
    ctx.beginPath();
    ctx.arc(5, -9, 2, 0, Math.PI * 2);
    ctx.fill();

    // Front huge dark-charcoal arm cannon sphere
    const recoil = e.shootFlash > 0 ? -4 : 0;
    ctx.fillStyle = '#32343b';
    ctx.beginPath();
    ctx.arc(12 + recoil, 1, 11, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // Carbot Liberator — exact match to Screenshot 2:
  // grey angular gunship + hanging turret + thin red laser targeting beam
  function drawLiberator(ctx, e, time) {
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2 + Math.sin(time * 4 + e.x * 0.05) * 3;

    // Red laser targeting beam (drawn behind hull)
    if (e.lockTimer > 0 && e.targetZone) {
      const z = e.targetZone;
      const pct = 1 - e.lockTimer / e.lockDuration;
      ctx.save();
      ctx.strokeStyle = pct > 0.75 ? '#ff3333' : '#a81c1c';
      ctx.lineWidth = pct > 0.75 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(z.x, z.y);
      ctx.stroke();

      ctx.strokeStyle = pct > 0.75 ? '#ff3b3b' : '#ff6644';
      ctx.fillStyle = `rgba(255, 50, 50, ${0.1 + pct * 0.22})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.5)';

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#141824';

    // Hanging turret pod
    ctx.fillStyle = '#9aa0a8';
    rr(ctx, -6, 6, 12, 15, 4);
    ctx.fill(); ctx.stroke();

    // Angular grey gunship hull
    ctx.fillStyle = '#7c8087';
    ctx.beginPath();
    ctx.moveTo(-28, -4);
    ctx.lineTo(-10, -15);
    ctx.lineTo(14, -15);
    ctx.lineTo(28, -2);
    ctx.lineTo(18, 9);
    ctx.lineTo(-18, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#52f2ff';
    ctx.beginPath();
    ctx.arc(-14, 10, 3, 0, Math.PI * 2);
    ctx.arc(14, 10, 3, 0, Math.PI * 2);
    ctx.fill();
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

  function drawWarpGate(ctx, g, time, unlocked = true) {
    ctx.save();
    ctx.translate(g.x + g.w / 2, g.y + g.h / 2);

    ctx.strokeStyle = unlocked ? '#38e8ff' : '#ff4d4d';
    ctx.lineWidth = 3;
    ctx.shadowColor = unlocked ? '#38e8ff' : '#ff4d4d';
    ctx.shadowBlur = unlocked ? 14 : 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = unlocked
      ? `rgba(56, 232, 255, ${0.25 + Math.sin(time * 6) * 0.1})`
      : 'rgba(255, 60, 60, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = unlocked ? '#e7b94a' : '#64748b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    if (!unlocked) {
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 16px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔒', 0, 6);
    }
    ctx.restore();
  }

  return {
    drawBackground,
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
