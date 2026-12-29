(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  let cachedVoice = null;
  let voicesLoaded = false;

  function pickPortugueseVoice() {
    if (!('speechSynthesis' in root)) return null;
    const voices = root.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;

    // Prefer native pt-BR voices (Luciana, Felipe, Google português do Brasil, Microsoft Francisca/Antonio)
    const ptBR = voices.filter((v) => /pt[-_]BR/i.test(v.lang));
    if (ptBR.length) {
      const preferred =
        ptBR.find((v) => /luciana|google|francisca|maria|antonio|felipe|enhanced|premium/i.test(v.name)) ||
        ptBR[0];
      return preferred;
    }

    // Fallback to any Portuguese voice
    const anyPt = voices.find((v) => /^pt/i.test(v.lang));
    return anyPt || null;
  }

  function initVoices() {
    if (!('speechSynthesis' in root)) return;
    cachedVoice = pickPortugueseVoice();
    voicesLoaded = true;
    if (typeof root.speechSynthesis.addEventListener === 'function') {
      root.speechSynthesis.addEventListener('voiceschanged', () => {
        cachedVoice = pickPortugueseVoice();
        voicesLoaded = true;
      });
    } else {
      root.speechSynthesis.onvoiceschanged = () => {
        cachedVoice = pickPortugueseVoice();
        voicesLoaded = true;
      };
    }
  }

  initVoices();

  function cleanForSpeech(text) {
    return String(text || '')
      .replace(/\(m\s*\/\s*f:.*?\)/gi, '')
      .replace(/\.\.\./g, '')
      .replace(/\s*\/\s*/g, ', ')
      .trim();
  }

  function speak(text, options = {}) {
    const { slow = false, onStart, onEnd } = options;
    const cleaned = cleanForSpeech(text);
    if (!cleaned) return false;

    const statusEl = document.getElementById('audio-live-status');
    if (statusEl) {
      statusEl.textContent = `Playing Brazilian Portuguese (${slow ? 'slow' : 'normal'}): ${cleaned}`;
    }

    if (!('speechSynthesis' in root) || typeof root.SpeechSynthesisUtterance !== 'function') {
      if (onStart) onStart();
      setTimeout(() => {
        if (onEnd) onEnd();
      }, 600);
      return false;
    }

    try {
      root.speechSynthesis.cancel();
      if (!voicesLoaded || !cachedVoice) {
        cachedVoice = pickPortugueseVoice();
      }
      const utter = new root.SpeechSynthesisUtterance(cleaned);
      utter.lang = 'pt-BR';
      if (cachedVoice) utter.voice = cachedVoice;
      utter.rate = slow ? 0.68 : 0.94;
      utter.pitch = 1.0;

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (onEnd) onEnd();
      };

      utter.onstart = () => {
        if (onStart) onStart();
      };
      utter.onend = done;
      utter.onerror = done;

      // Safety fallback in case a headless browser never fires onend
      setTimeout(done, slow ? 6500 : 4500);
      root.speechSynthesis.speak(utter);
      return true;
    } catch (_err) {
      if (onEnd) onEnd();
      return false;
    }
  }

  function stop() {
    recordingToken += 1;
    if ('speechSynthesis' in root) {
      try {
        root.speechSynthesis.cancel();
      } catch (_err) {
        // Ignore
      }
    }
    stopLevelMonitor();
  }

  function getVoiceInfo() {
    if (!('speechSynthesis' in root)) {
      return { supported: false, label: 'Audio unavailable in this browser' };
    }
    if (!cachedVoice) cachedVoice = pickPortugueseVoice();
    if (cachedVoice) {
      return { supported: true, label: `${cachedVoice.name} (${cachedVoice.lang})` };
    }
    return { supported: true, label: 'Browser pt-BR speech synthesis' };
  }

  // Optional progressive enhancement: pronunciation check with Web Speech Recognition
  function supportsSpeechRecognition() {
    return Boolean(root.SpeechRecognition || root.webkitSpeechRecognition);
  }

  function listenPortuguese(onResult, onError, onEnd) {
    const Rec = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!Rec) {
      if (onError) onError('Speech recognition is not supported in this browser.');
      return null;
    }
    const rec = new Rec();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    rec.maxAlternatives = 3;

    rec.onresult = (event) => {
      const alts = [];
      for (let i = 0; i < event.results[0].length; i += 1) {
        alts.push(event.results[0][i].transcript);
      }
      if (onResult) onResult(alts);
    };
    rec.onerror = (event) => {
      if (onError) onError(event.error || 'Could not capture audio.');
    };
    rec.onend = () => {
      if (onEnd) onEnd();
    };
    try {
      rec.start();
    } catch (err) {
      if (onError) onError(err.message || 'Microphone error');
    }
    return rec;
  }

  // Accent-insensitive normalizer for comparing typed/spoken Brazilian Portuguese
  function normalizePt(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[¡!¿?.,;:"'()\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Voice Recording & Playback (Record yourself & compare side-by-side with Brazilian model!)
  let mediaRecorder = null;
  let recordedChunks = [];
  let lastRecordingUrl = null;
  let activeStream = null;
  let recordingToken = 0;
  let monitorCtx = null;
  let monitorAnalyser = null;
  let monitorSource = null;
  let monitorRaf = null;
  let monitorData = null;

  function stopLevelMonitor() {
    if (monitorRaf !== null && typeof root.cancelAnimationFrame === 'function') {
      try {
        root.cancelAnimationFrame(monitorRaf);
      } catch (_e) {
        // ignore
      }
      monitorRaf = null;
    }
    if (monitorSource) {
      try {
        monitorSource.disconnect();
      } catch (_e) {
        // ignore
      }
      monitorSource = null;
    }
    if (monitorAnalyser) {
      try {
        monitorAnalyser.disconnect();
      } catch (_e) {
        // ignore
      }
      monitorAnalyser = null;
    }
    if (monitorCtx) {
      try {
        if (monitorCtx.state !== 'closed' && typeof monitorCtx.close === 'function') {
          monitorCtx.close().catch(() => {});
        }
      } catch (_e) {
        // ignore
      }
      monitorCtx = null;
    }
    monitorData = null;
  }

  function startLevelMonitor(onLevel) {
    stopLevelMonitor();
    const AudioCtx = root.AudioContext || root.webkitAudioContext;
    if (!activeStream || typeof AudioCtx !== 'function' || typeof root.requestAnimationFrame !== 'function') {
      return false;
    }
    try {
      const ctx = new AudioCtx();
      if (typeof ctx.createAnalyser !== 'function' || typeof ctx.createMediaStreamSource !== 'function') {
        if (typeof ctx.close === 'function') ctx.close().catch(() => {});
        return false;
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      const source = ctx.createMediaStreamSource(activeStream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);

      monitorCtx = ctx;
      monitorSource = source;
      monitorAnalyser = analyser;
      monitorData = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!monitorAnalyser || !monitorData || !activeStream) {
          stopLevelMonitor();
          return;
        }
        monitorAnalyser.getByteTimeDomainData(monitorData);
        let sumSq = 0;
        for (let i = 0; i < monitorData.length; i += 1) {
          const norm = (monitorData[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / monitorData.length);
        const level = Math.min(1, Math.max(0, rms * 2.8));
        if (typeof onLevel === 'function') {
          try {
            onLevel(level);
          } catch (_e) {
            // Isolate callback errors
          }
        }
        monitorRaf = root.requestAnimationFrame(tick);
      };

      monitorRaf = root.requestAnimationFrame(tick);
      return true;
    } catch (_err) {
      stopLevelMonitor();
      return false;
    }
  }

  function supportsRecording() {
    return Boolean(
      root.navigator &&
        root.navigator.mediaDevices &&
        typeof root.navigator.mediaDevices.getUserMedia === 'function' &&
        typeof root.MediaRecorder === 'function'
    );
  }

  async function startRecording(onStop, onError) {
    if (!supportsRecording()) {
      if (onError) onError('Microphone recording is not available in this browser.');
      return false;
    }
    let myToken = 0;
    try {
      stopRecording();
      myToken = recordingToken;
      const stream = await root.navigator.mediaDevices.getUserMedia({ audio: true });
      if (myToken !== recordingToken) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      activeStream = stream;
      recordedChunks = [];
      const mr = new root.MediaRecorder(stream);
      mediaRecorder = mr;

      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
      };

      mr.onstop = () => {
        stopLevelMonitor();
        if (lastRecordingUrl) {
          try {
            root.URL.revokeObjectURL(lastRecordingUrl);
          } catch (_e) {
            // ignore
          }
        }
        const blob = new Blob(recordedChunks, { type: mr.mimeType || 'audio/webm' });
        lastRecordingUrl = root.URL.createObjectURL(blob);
        if (activeStream) {
          activeStream.getTracks().forEach((t) => t.stop());
          activeStream = null;
        }
        mediaRecorder = null;
        if (onStop) onStop(lastRecordingUrl);
      };

      mr.start();
      return true;
    } catch (err) {
      stopLevelMonitor();
      if (myToken === recordingToken && onError) {
        onError((err && err.message) || 'Microphone permission denied.');
      }
      return false;
    }
  }

  function stopRecording() {
    recordingToken += 1;
    stopLevelMonitor();
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
      } catch (_e) {
        // ignore
      }
    }
  }

  function hasRecording() {
    return Boolean(lastRecordingUrl);
  }

  function playRecording(onEnd) {
    if (!lastRecordingUrl) {
      if (onEnd) onEnd();
      return false;
    }
    try {
      const audioEl = new root.Audio(lastRecordingUrl);
      audioEl.onended = () => {
        if (onEnd) onEnd();
      };
      audioEl.onerror = () => {
        if (onEnd) onEnd();
      };
      audioEl.play();
      return true;
    } catch (_err) {
      if (onEnd) onEnd();
      return false;
    }
  }

  function compareNativeThenMe(text, onDone) {
    speak(text, {
      slow: false,
      onEnd: () => {
        setTimeout(() => {
          playRecording(onDone);
        }, 350);
      }
    });
  }

  FB.Audio = {
    speak,
    stop,
    getVoiceInfo,
    supportsSpeechRecognition,
    listenPortuguese,
    supportsRecording,
    startRecording,
    stopRecording,
    startLevelMonitor,
    stopLevelMonitor,
    hasRecording,
    playRecording,
    compareNativeThenMe,
    normalizePt
  };
})(window);
