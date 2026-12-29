(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  let ctx = null;

  function isEnabled() {
    try {
      if (FB.Storage && typeof FB.Storage.getState === 'function') {
        const st = FB.Storage.getState();
        if (st && st.preferences && st.preferences.sfxEnabled === false) {
          return false;
        }
      }
    } catch (_err) {
      // Default to enabled if storage check fails
    }
    return true;
  }

  function getContext() {
    if (!isEnabled()) return null;
    const AudioCtx = root.AudioContext || root.webkitAudioContext;
    if (typeof AudioCtx !== 'function') return null;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (_err) {
      return null;
    }
  }

  function playTone(audioCtx, freq, delaySec, durationSec, type = 'sine', peakGain = 0.08) {
    try {
      const now = audioCtx.currentTime + (delaySec || 0);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch (_err) {
      // Ignore synthesis errors
    }
  }

  function playCorrect() {
    const audioCtx = getContext();
    if (!audioCtx) return false;
    playTone(audioCtx, 523.25, 0, 0.12, 'sine', 0.075);    // C5
    playTone(audioCtx, 659.25, 0.07, 0.18, 'sine', 0.085); // E5
    return true;
  }

  function playWrong() {
    const audioCtx = getContext();
    if (!audioCtx) return false;
    playTone(audioCtx, 240, 0, 0.12, 'triangle', 0.06);
    playTone(audioCtx, 196, 0.08, 0.16, 'triangle', 0.055);
    return true;
  }

  function playCombo(streak) {
    const audioCtx = getContext();
    if (!audioCtx) return false;
    const step = Math.min(8, Math.max(1, Number(streak) || 1));
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const baseFreq = scale[step - 1] || 783.99;
    playTone(audioCtx, baseFreq, 0, 0.11, 'sine', 0.075);
    playTone(audioCtx, baseFreq * 1.25, 0.06, 0.16, 'triangle', 0.07);
    return true;
  }

  function playCelebration() {
    const audioCtx = getContext();
    if (!audioCtx) return false;
    playTone(audioCtx, 523.25, 0, 0.14, 'sine', 0.075);     // C5
    playTone(audioCtx, 659.25, 0.08, 0.14, 'sine', 0.075);  // E5
    playTone(audioCtx, 783.99, 0.16, 0.14, 'sine', 0.08);   // G5
    playTone(audioCtx, 1046.5, 0.24, 0.3, 'triangle', 0.09); // C6
    return true;
  }

  function playFlip() {
    const audioCtx = getContext();
    if (!audioCtx) return false;
    playTone(audioCtx, 420, 0, 0.05, 'triangle', 0.035);
    return true;
  }

  FB.SFX = {
    playCorrect,
    playWrong,
    playCombo,
    playCelebration,
    playFlip
  };
})(window);
