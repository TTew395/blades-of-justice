// Carbot-inspired cartoon vector renderer for StarCrafts: Blades of Justice
window.Sprites = (() => {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawZealot(ctx, p, time) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;

    // Blinking invulnerability
    if (p.invulnTimer > 0 && Math.floor(time * 20) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    ctx.translate(cx, cy);
    ctx.scale(p.facing, 1);

    // Subtle squash & stretch
    const bob = p.onGround && Math.abs(p.vx) > 20 ? Math.sin(time * 18) * 2 : 0;
    const lean = p.dashing ? 0.18 : p.wallSliding ? -0.1 : (p.vx / 340) * 0.08;
    ctx.rotate(lean);

    // Protoss Shield aura shimmer if shield > 0
    if (p.shield > 0 && (p.shieldFlash > 0 || p.diveSlam)) {
      ctx.save();
      ctx.strokeStyle = p.diveSlam ? 'rgba(56, 232, 255, 0.9)' : 'rgba(56, 232, 255, 0.45)';
      ctx.lineWidth = p.diveSlam ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w * 0.72, p.h * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Legs (stubby Carbot walk)
    const legSwing = p.onGround && Math.abs(p.vx) > 20 ? Math.sin(time * 18) * 6 : 0;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#141824';

    // Back leg
    ctx.fillStyle = '#2d4b8e';
    roundRect(ctx, -9 - legSwing * 0.6, 10, 8, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Front leg
    ctx.fillStyle = '#3b64b8';
    roundRect(ctx, 1 + legSwing * 0.6, 10, 8, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Torso / Protoss Gold Armor
    ctx.fillStyle = '#e7b94a';
    roundRect(ctx, -13, -10 + bob, 26, 23, 8);
    ctx.fill();
    ctx.stroke();

    // Chest gem
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.arc(3, 1 + bob, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shoulder pads
    ctx.fillStyle = '#f5ce69';
    roundRect(ctx, -16, -12 + bob, 11, 11, 5);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 5, -12 + bob, 11, 11, 5);
    ctx.fill();
    ctx.stroke();

    // Head / Helmet
    ctx.fillStyle = '#f2c75c';
    roundRect(ctx, -11, -24 + bob, 22, 18, 8);
    ctx.fill();
    ctx.stroke();

    // Dark face plate
    ctx.fillStyle = '#1b2438';
    roundRect(ctx, -5, -20 + bob, 14, 10, 4);
    ctx.fill();

    // Angry Carbot glowing cyan eyes
    ctx.fillStyle = '#52f2ff';
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(0, -15 + bob, 2.5, 2, -0.2, 0, Math.PI * 2);
    ctx.ellipse(6.5, -15 + bob, 2.5, 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Angry brow line
    ctx.strokeStyle = '#e7b94a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, -18 + bob);
    ctx.lineTo(3, -16.5 + bob);
    ctx.lineTo(9, -18 + bob);
    ctx.stroke();

    // Psi-blades!
    const attacking = p.attackTimer > 0;
    const bladeLen = attacking ? 26 : 15;
    ctx.save();
    ctx.translate(11, -1 + bob);
    if (p.diveSlam) {
      ctx.rotate(Math.PI / 2.2);
    } else if (attacking) {
      const progress = 1 - p.attackTimer / p.attackDuration;
      const swingAngle = p.attackCombo % 2 === 0 ? -1.1 + progress * 2.2 : 1.0 - progress * 2.0;
      ctx.rotate(swingAngle);
    } else {
      ctx.rotate(0.25);
    }

    ctx.fillStyle = '#9ef9ff';
    ctx.strokeStyle = '#38e8ff';
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(bladeLen, 0);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Slash arc VFX
    if (attacking && !p.diveSlam) {
      const prog = 1 - p.attackTimer / p.attackDuration;
      ctx.save();
      ctx.strokeStyle = `rgba(110, 245, 255, ${1 - prog})`;
      ctx.lineWidth = 5 * (1 - prog * 0.5);
      ctx.beginPath();
      ctx.arc(10, -2, 32, -1.1, 1.1);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMarine(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);

    if (e.hitFlash > 0) {
      ctx.filter = 'brightness(2.2)';
    }

    const walk = Math.abs(e.vx) > 5 ? Math.sin(time * 14) * 4 : 0;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#141824';

    // Legs
    ctx.fillStyle = '#3f5f8c';
    roundRect(ctx, -8 - walk * 0.5, 9, 7, 10, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 1 + walk * 0.5, 9, 7, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Chubby Carbot Marine body
    ctx.fillStyle = '#537bb5';
    roundRect(ctx, -13, -12, 26, 24, 10);
    ctx.fill();
    ctx.stroke();

    // Helmet visor
    ctx.fillStyle = '#1c2a42';
    roundRect(ctx, -4, -10, 14, 10, 4);
    ctx.fill();
    ctx.stroke();

    // Visor glare
    ctx.fillStyle = '#73d7ff';
    roundRect(ctx, 2, -8, 6, 3, 1.5);
    ctx.fill();

    // Shoulder pauldrons
    ctx.fillStyle = '#658fd0';
    ctx.beginPath();
    ctx.arc(-11, -3, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gauss rifle
    const recoil = e.shootFlash > 0 ? -3 : 0;
    ctx.fillStyle = '#2d3748';
    roundRect(ctx, 4 + recoil, -1, 17, 7, 2);
    ctx.fill();
    ctx.stroke();

    if (e.shootFlash > 0) {
      ctx.fillStyle = '#ffe566';
      ctx.beginPath();
      ctx.arc(24, 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawMarauder(ctx, e, time) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.scale(e.facing, 1);

    if (e.hitFlash > 0) {
      ctx.filter = 'brightness(2.2)';
    }

    const walk = Math.abs(e.vx) > 5 ? Math.sin(time * 9) * 3 : 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#141824';

    // Heavy legs
    ctx.fillStyle = '#3d4c63';
    roundRect(ctx, -12 - walk * 0.4, 12, 10, 12, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 2 + walk * 0.4, 12, 10, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Bulky torso
    ctx.fillStyle = '#4e6f9e';
    roundRect(ctx, -18, -15, 36, 30, 10);
    ctx.fill();
    ctx.stroke();

    // Red/orange Terran stripe
    ctx.fillStyle = '#e05b47';
    roundRect(ctx, -14, -10, 28, 5, 2);
    ctx.fill();

    // Small head/visor
    ctx.fillStyle = '#1c2433';
    roundRect(ctx, -4, -18, 15, 10, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff6d4d';
    roundRect(ctx, 2, -15, 7, 3, 1);
    ctx.fill();

    // Big grenade launcher arm
    const recoil = e.shootFlash > 0 ? -4 : 0;
    ctx.fillStyle = '#2d3748';
    roundRect(ctx, 8 + recoil, -3, 18, 12, 3);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawLiberator(ctx, e, time) {
    ctx.save();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2 + Math.sin(time * 4 + e.x * 0.05) * 4;
    ctx.translate(cx, cy);

    if (e.hitFlash > 0) {
      ctx.filter = 'brightness(2.2)';
    }

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#141824';

    // Wings
    ctx.fillStyle = '#4a6b9c';
    ctx.beginPath();
    ctx.moveTo(-26, -4);
    ctx.lineTo(-10, -14);
    ctx.lineTo(10, -14);
    ctx.lineTo(26, -4);
    ctx.lineTo(18, 8);
    ctx.lineTo(-18, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit
    ctx.fillStyle = '#6f96cf';
    roundRect(ctx, -11, -10, 22, 16, 7);
    ctx.fill();
    ctx.stroke();

    // Glowing eye
    ctx.fillStyle = e.lockTimer > 0 ? '#ff4d4d' : '#ffaa33';
    ctx.beginPath();
    ctx.arc(0, -2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Thrusters
    ctx.fillStyle = '#52f2ff';
    ctx.beginPath();
    ctx.arc(-14, 10, 3.5 + Math.sin(time * 25) * 1, 0, Math.PI * 2);
    ctx.arc(14, 10, 3.5 + Math.cos(time * 25) * 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Defender Mode targeting zone
    if (e.lockTimer > 0 && e.targetZone) {
      const z = e.targetZone;
      const pct = 1 - e.lockTimer / e.lockDuration;
      ctx.save();
      ctx.strokeStyle = pct > 0.75 ? '#ff3b3b' : '#ff9933';
      ctx.fillStyle = `rgba(255, 60, 60, ${0.08 + pct * 0.22})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner shrinking ring
      ctx.beginPath();
      ctx.arc(z.x, z.y, Math.max(4, z.r * (1 - pct)), 0, Math.PI * 2);
      ctx.stroke();

      // Laser beam from Liberator to zone
      ctx.strokeStyle = 'rgba(255, 80, 80, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 8);
      ctx.lineTo(z.x, z.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBoss(ctx, b, time) {
    ctx.save();
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    ctx.translate(cx, cy);
    ctx.scale(b.facing, 1);

    if (b.hitFlash > 0) {
      ctx.filter = 'brightness(2.0)';
    }

    const stomp = Math.abs(b.vx) > 5 ? Math.sin(time * 8) * 3 : 0;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#141824';

    // Massive Thor legs
    ctx.fillStyle = '#38465c';
    roundRect(ctx, -28 - stomp, 22, 18, 26, 5);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 10 + stomp, 22, 18, 26, 5);
    ctx.fill();
    ctx.stroke();

    // Shoulder Missile Pods
    ctx.fillStyle = '#c94c38';
    roundRect(ctx, -38, -40, 22, 22, 5);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 16, -40, 22, 22, 5);
    ctx.fill();
    ctx.stroke();

    // Main Chassis
    ctx.fillStyle = '#5373a3';
    roundRect(ctx, -32, -26, 64, 52, 12);
    ctx.fill();
    ctx.stroke();

    // Chest Reactor Core
    ctx.fillStyle = b.state === 'charge' ? '#ff4444' : '#ffae33';
    ctx.shadowColor = b.state === 'charge' ? '#ff4444' : '#ffae33';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(6, -2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Cockpit Head
    ctx.fillStyle = '#1c2433';
    roundRect(ctx, -10, -38, 24, 16, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing angry visor
    ctx.fillStyle = '#ff5252';
    roundRect(ctx, -2, -33, 12, 5, 2);
    ctx.fill();

    // Arm Cannons
    const recoil = b.shootFlash > 0 ? -6 : 0;
    ctx.fillStyle = '#2d3748';
    roundRect(ctx, 20 + recoil, -8, 24, 16, 4);
    ctx.fill();
    ctx.stroke();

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
    ctx.moveTo(0, -11);
    ctx.lineTo(8, -2);
    ctx.lineTo(5, 10);
    ctx.lineTo(-5, 10);
    ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Highlight facet
    ctx.fillStyle = '#c4fbff';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(4, -2);
    ctx.lineTo(0, 5);
    ctx.lineTo(-3, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPylon(ctx, cp, time) {
    const cx = cp.x + cp.w / 2;
    const cy = cp.y + cp.h / 2;
    ctx.save();
    ctx.translate(cx, cy);

    // Power field if active
    if (cp.active) {
      ctx.fillStyle = `rgba(56, 232, 255, ${0.12 + Math.sin(time * 4) * 0.04})`;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    const floatY = Math.sin(time * 3) * 3;
    ctx.strokeStyle = '#141824';
    ctx.lineWidth = 2.5;

    // Crystal
    ctx.fillStyle = cp.active ? '#52f2ff' : '#4a6178';
    ctx.beginPath();
    ctx.moveTo(0, -22 + floatY);
    ctx.lineTo(12, -2 + floatY);
    ctx.lineTo(0, 18 + floatY);
    ctx.lineTo(-12, -2 + floatY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold base
    ctx.fillStyle = '#e7b94a';
    roundRect(ctx, -14, 16, 28, 8, 3);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawWarpGate(ctx, g, time) {
    const cx = g.x + g.w / 2;
    const cy = g.y + g.h / 2;
    ctx.save();
    ctx.translate(cx, cy);

    // Swirl
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = `rgba(56, 232, 255, ${0.25 + Math.sin(time * 6) * 0.1})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Protoss arch
    ctx.strokeStyle = '#e7b94a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    ctx.restore();
  }

  return {
    drawZealot,
    drawMarine,
    drawMarauder,
    drawLiberator,
    drawBoss,
    drawMineral,
    drawPylon,
    drawWarpGate,
  };
})();
