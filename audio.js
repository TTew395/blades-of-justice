// Web Audio API synthesizer for retro arcade / StarCrafts SFX
window.AudioFX = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type = 'square', gainPeak = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(duration, gainPeak = 0.12, filterFreq = 900) {
    const c = ensureCtx();
    if (!c) return;
    const sampleCount = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = c.createGain();
    const now = c.currentTime;
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone(240, 560, 0.12, 'square', 0.09);
    },
    wallJump() {
      tone(320, 740, 0.11, 'triangle', 0.11);
    },
    dash() {
      tone(520, 180, 0.13, 'sawtooth', 0.09);
    },
    slash(combo = 0) {
      const base = 680 + combo * 120;
      tone(base, 220, 0.09, 'sawtooth', 0.11);
      noise(0.05, 0.06, 2400);
    },
    diveSlam() {
      tone(190, 55, 0.22, 'sawtooth', 0.15);
      noise(0.18, 0.14, 700);
    },
    hitEnemy() {
      tone(280, 110, 0.08, 'square', 0.1);
      noise(0.04, 0.08, 1600);
    },
    enemyDie() {
      tone(340, 70, 0.18, 'sawtooth', 0.11);
      noise(0.14, 0.11, 1100);
    },
    playerHurt() {
      tone(180, 75, 0.2, 'sawtooth', 0.15);
      noise(0.12, 0.12, 800);
    },
    shieldBreak() {
      tone(700, 140, 0.25, 'triangle', 0.13);
    },
    shieldRecharge() {
      tone(440, 880, 0.16, 'sine', 0.08);
    },
    marineShot() {
      tone(880, 260, 0.05, 'square', 0.05);
    },
    marauderShot() {
      tone(220, 85, 0.12, 'sawtooth', 0.08);
    },
    liberatorLock() {
      tone(620, 620, 0.08, 'sine', 0.07);
      tone(880, 880, 0.08, 'sine', 0.07, 0.1);
    },
    liberatorBlast() {
      tone(150, 45, 0.25, 'sawtooth', 0.14);
      noise(0.2, 0.13, 950);
    },
    pickup() {
      tone(660, 990, 0.08, 'sine', 0.09);
      tone(990, 1320, 0.1, 'sine', 0.09, 0.07);
    },
    checkpoint() {
      tone(523, 659, 0.1, 'triangle', 0.1);
      tone(659, 784, 0.12, 'triangle', 0.1, 0.09);
      tone(784, 1046, 0.18, 'triangle', 0.11, 0.18);
    },
    bossWarn() {
      for (let i = 0; i < 3; i++) {
        tone(340, 260, 0.18, 'sawtooth', 0.11, i * 0.24);
      }
    },
    victory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => {
        tone(n, n, 0.16, 'triangle', 0.11, idx * 0.12);
      });
    },
  };
})();
