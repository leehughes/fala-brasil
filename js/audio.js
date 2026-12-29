(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  const VOICE_PREF_KEY = 'fala_brasil_voice_name_v1';
  const NEURAL_PREF_KEY = 'fala_brasil_neural_tts_v1';
  const GEMINI_KEY_STORAGE = 'fala_brasil_gemini_key_v1';

  let cachedVoice = null;
  let voicesLoaded = false;
  let currentAudioEl = null;
  const neuralCache = new Map(); // cleanedText -> objectURL (WAV)

  function getStoredVoiceName() {
    try {
      return root.localStorage.getItem(VOICE_PREF_KEY) || '';
    } catch (_e) {
      return '';
    }
  }

  function setPreferredVoiceName(name) {
    try {
      const clean = String(name || '').trim();
      if (clean) root.localStorage.setItem(VOICE_PREF_KEY, clean);
      else root.localStorage.removeItem(VOICE_PREF_KEY);
    } catch (_e) {
      // ignore
    }
    cachedVoice = pickPortugueseVoice();
  }

  function isNeuralTtsEnabled() {
    try {
      const hasKey = Boolean(root.localStorage.getItem(GEMINI_KEY_STORAGE));
      if (!hasKey) return false;
      const pref = root.localStorage.getItem(NEURAL_PREF_KEY);
      return pref !== 'off'; // Default ON whenever user connects a Gemini key!
    } catch (_e) {
      return false;
    }
  }

  function setNeuralTtsEnabled(enabled) {
    try {
      root.localStorage.setItem(NEURAL_PREF_KEY, enabled ? 'on' : 'off');
    } catch (_e) {
      // ignore
    }
  }

  // Score pt-BR voices by actual acoustic quality — NEVER let compact macOS Luciana beat Google/Natural/Premium!
  function scorePortugueseVoice(v) {
    if (!v) return 0;
    const name = String(v.name || '');
    const lang = String(v.lang || '');
    if (!/^pt/i.test(lang)) return 0;

    let score = /pt[-_]BR/i.test(lang) ? 50 : 15; // Strongly prefer Brazil (pt-BR) over Portugal (pt-PT)

    // Penalize macOS cartoon novelty voices heavily
    if (/\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i.test(name)) {
      return 5;
    }

    if (/natural|neural|wavenet|studio/i.test(name)) score += 60;
    else if (/premium/i.test(name)) score += 55;
    else if (/google/i.test(name)) score += 48; // Chrome's cloud Google português do Brasil!
    else if (/francisca|antonio|thalita|brenda|donato|elza|fabio|giovanna|humberto|julio|leila|leticia|manuela|nicolau|valerio|yara/i.test(name)) score += 44;
    else if (/enhanced|aprimorad/i.test(name)) score += 40;
    else if (/felipe|fernanda|luciana|maria|joana/i.test(name)) score += 12;

    if (v.localService === false && /google|microsoft|online/i.test(name)) score += 6;
    return score;
  }

  function getAvailablePortugueseVoices() {
    if (!('speechSynthesis' in root)) return [];
    const voices = root.speechSynthesis.getVoices() || [];
    return voices
      .filter((v) => /^pt/i.test(v.lang))
      .map((v) => ({
        voice: v,
        name: v.name,
        lang: v.lang,
        score: scorePortugueseVoice(v),
        tier:
          scorePortugueseVoice(v) >= 95
            ? 'Studio / Cloud'
            : scorePortugueseVoice(v) >= 85
            ? 'Enhanced'
            : scorePortugueseVoice(v) <= 10
            ? 'Novelty (Avoid)'
            : 'Basic System'
      }))
      .sort((a, b) => b.score - a.score);
  }

  function pickPortugueseVoice() {
    const ranked = getAvailablePortugueseVoices();
    if (!ranked.length) return null;

    const savedName = getStoredVoiceName();
    if (savedName) {
      const manual = ranked.find((r) => r.name === savedName);
      if (manual) return manual.voice;
    }

    return ranked[0].voice;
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

  // Convert raw 24kHz 16-bit mono PCM from Gemini Studio TTS into a playable WAV Blob URL
  function pcm16Base64ToWavUrl(base64Pcm, sampleRate = 24000) {
    const binStr = root.atob(base64Pcm);
    const pcmLen = binStr.length;
    const buffer = new ArrayBuffer(44 + pcmLen);
    const view = new DataView(buffer);

    function writeStr(offset, s) {
      for (let i = 0; i < s.length; i += 1) view.setUint8(offset + i, s.charCodeAt(i));
    }

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + pcmLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, pcmLen, true);

    const bytes = new Uint8Array(buffer, 44);
    for (let i = 0; i < pcmLen; i += 1) bytes[i] = binStr.charCodeAt(i);
    return root.URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  }

  async function speakWithGeminiNeural(cleaned, { slow, onStart, onEnd }) {
    const apiKey = root.localStorage.getItem(GEMINI_KEY_STORAGE);
    if (!apiKey) return false;

    let wavUrl = neuralCache.get(cleaned);
    if (!wavUrl) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Speak naturally in warm Brazilian Portuguese (pt-BR): ${cleaned}` }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } }
            }
          }
        })
      });
      if (!res.ok) return false;
      const data = await res.json();
      const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline || !inline.data) return false;
      wavUrl = /audio\/(wav|mpeg|mp3|ogg)/i.test(inline.mimeType || '')
        ? `data:${inline.mimeType};base64,${inline.data}`
        : pcm16Base64ToWavUrl(inline.data, 24000);
      if (neuralCache.size > 80) {
        const oldestKey = neuralCache.keys().next().value;
        neuralCache.delete(oldestKey);
      }
      neuralCache.set(cleaned, wavUrl);
    }

    if (currentAudioEl) {
      try {
        currentAudioEl.pause();
      } catch (_e) {
        // ignore
      }
    }
    const audioEl = new root.Audio(wavUrl);
    currentAudioEl = audioEl;
    audioEl.playbackRate = slow ? 0.78 : 1.0;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (onEnd) onEnd();
    };
    audioEl.onplay = () => { if (onStart) onStart(); };
    audioEl.onended = done;
    audioEl.onerror = done;
    await audioEl.play();
    return true;
  }

  function speakBrowserTts(cleaned, { slow, onStart, onEnd }) {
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
      // 0.76 for slow avoids the warped/robotic artifacting of <0.7 on macOS compact voices
      utter.rate = slow ? 0.76 : 0.98;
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

      setTimeout(done, slow ? 7500 : 5200);
      root.speechSynthesis.speak(utter);
      return true;
    } catch (_err) {
      if (onEnd) onEnd();
      return false;
    }
  }

  function speak(text, options = {}) {
    const { slow = false, onStart, onEnd } = options;
    const cleaned = cleanForSpeech(text);
    if (!cleaned) return false;

    const statusEl = document.getElementById('audio-live-status');
    if (statusEl) {
      statusEl.textContent = `Playing Brazilian Portuguese (${slow ? 'slow' : 'normal'}): ${cleaned}`;
    }

    if (currentAudioEl) {
      try {
        currentAudioEl.pause();
      } catch (_e) {
        // ignore
      }
      currentAudioEl = null;
    }

    if (isNeuralTtsEnabled()) {
      speakWithGeminiNeural(cleaned, { slow, onStart, onEnd }).then((ok) => {
        if (!ok) speakBrowserTts(cleaned, { slow, onStart, onEnd });
      }).catch(() => {
        speakBrowserTts(cleaned, { slow, onStart, onEnd });
      });
      return true;
    }

    return speakBrowserTts(cleaned, { slow, onStart, onEnd });
  }

  function stop() {
    recordingToken += 1;
    if (currentAudioEl) {
      try {
        currentAudioEl.pause();
      } catch (_e) {
        // ignore
      }
      currentAudioEl = null;
    }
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
    if (isNeuralTtsEnabled()) {
      return { supported: true, quality: 'studio', label: 'Studio Neural Brazilian Voice (Gemini Aoede · pt-BR)' };
    }
    if (!('speechSynthesis' in root)) {
      return { supported: false, quality: 'none', label: 'Audio unavailable in this browser' };
    }
    if (!cachedVoice) cachedVoice = pickPortugueseVoice();
    if (cachedVoice) {
      const sc = scorePortugueseVoice(cachedVoice);
      const quality = sc >= 95 ? 'studio' : sc >= 85 ? 'enhanced' : 'basic';
      return { supported: true, quality, name: cachedVoice.name, label: `${cachedVoice.name} (${cachedVoice.lang})` };
    }
    return { supported: true, quality: 'basic', label: 'Browser pt-BR speech synthesis' };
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
    getAvailablePortugueseVoices,
    setPreferredVoiceName,
    getStoredVoiceName,
    isNeuralTtsEnabled,
    setNeuralTtsEnabled,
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
