(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { CURRICULUM, RESEARCH_PACK, Storage, Audio, SFX } = FB;

  const SPEAK_PRACTICE_PHRASES = [
    { pt: 'Bom dia, tudo bem?', en: 'Good morning, how are you?', phonetic: 'bohm JEE-ah, TOO-doo bayng?' },
    { pt: 'Um cafezinho, por favor', en: 'A small coffee, please', phonetic: 'oom kah-feh-ZEE-nyoo, pohr fah-VOHR' },
    { pt: 'Pão de queijo', en: 'Brazilian cheese bread', phonetic: 'powng jee KAY-zhoo' },
    { pt: 'Onde fica a praia?', en: 'Where is the beach?', phonetic: 'OHN-jee FEE-kah ah PRAH-yah?' },
    { pt: 'Muito obrigado', en: 'Thank you very much', phonetic: 'MOOY-too oh-bree-GAH-doo' },
    { pt: 'Eu falo um pouco de português', en: 'I speak a little Portuguese', phonetic: 'eh-oo FAH-loo oom POH-koo jee pohr-too-GEHS' }
  ];

  const RUBRIC_ITEMS = [
    { key: 'dt', label: 'Did I soften di/ti (jee / chee)?' },
    { key: 'r', label: 'Did my initial or double R sound like H?' },
    { key: 'nasal', label: 'Did nasal ão / ãe ring cleanly through the nose?' }
  ];

  const slUi = {
    tab: 'rules', // 'rules' | 'minimal-pairs' | 'connected-speech' | 'studio'
    ruleQuizAnswers: {},
    // Minimal-Pair Ear Trainer
    mpIdx: 0,
    mpTargetSide: Math.random() < 0.5 ? 'a' : 'b',
    mpPicked: null,
    mpPlayedOnce: false,
    // Connected-Speech Decoder
    csAnswers: {},
    // Record & Compare Studio
    phraseIdx: 0,
    recording: false,
    listening: false,
    recError: null,
    feedback: null,
    activeRecognition: null,
    micLevel: 0,
    monitorSupported: true,
    rubricChecks: {}, // phraseIdx -> { dt, r, nasal, rewarded }
    hasRecordedCurrent: false
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function audioSvg() {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  }

  function cleanSpokenForTts(spokenText) {
    return String(spokenText || '')
      .replace(/\(fast:.*?\)/gi, '')
      .replace(/\(linked:.*?\)/gi, '')
      .replace(/\.\.\./g, '')
      .trim();
  }

  function pickRandomSide() {
    return Math.random() < 0.5 ? 'a' : 'b';
  }

  function resolveCtx(ctx) {
    return {
      render: (ctx && ctx.render) || function () {},
      updateChrome: (ctx && ctx.updateChrome) || function () {},
      showToast: (ctx && ctx.showToast) || function () {}
    };
  }

  function updateMicMeterDom(level) {
    slUi.micLevel = Math.max(0, Math.min(1, Number(level) || 0));
    if (typeof document === 'undefined') return;
    const pct = Math.round(slUi.micLevel * 100);
    const fillEl = document.getElementById('sl-mic-meter-fill');
    if (fillEl) {
      fillEl.style.width = `${Math.max(4, pct)}%`;
    }
    const bars = document.querySelectorAll('.sl-wave-bar');
    if (bars && bars.length) {
      const weights = [0.55, 0.85, 1.0, 0.78, 0.92, 0.65, 0.88, 0.5];
      bars.forEach((bar, i) => {
        const h = Math.max(18, Math.min(100, Math.round(18 + pct * 0.82 * (weights[i % weights.length]))));
        bar.style.height = `${h}%`;
      });
    }
  }

  function stopAudio() {
    if (Audio) {
      Audio.stop();
      Audio.stopRecording();
      if (typeof Audio.stopLevelMonitor === 'function') {
        Audio.stopLevelMonitor();
      }
    }
    if (slUi.activeRecognition) {
      try {
        slUi.activeRecognition.stop();
      } catch (_err) {
        // ignore
      }
      slUi.activeRecognition = null;
    }
    slUi.recording = false;
    slUi.listening = false;
    updateMicMeterDom(0);
  }

  /* =========================================================
     TAB 1: 7 SIGNATURE PRONUNCIATION RULES
     ========================================================= */
  function renderRulesTab() {
    const rulesHtml = CURRICULUM.PRONUNCIATION_RULES.map((rule) => {
      const answered = slUi.ruleQuizAnswers[rule.id];
      return `
        <article class="sound-card">
          <div>
            <span class="badge badge-teal" style="margin-bottom:8px;">${esc(rule.badge)}</span>
            <h2 class="sound-pattern">${esc(rule.pattern)}</h2>
            <div class="sound-like">Sounds like: ${esc(rule.soundLike)}</div>
          </div>

          <p style="font-size:0.9rem;color:var(--ink-muted);">${esc(rule.summary)}</p>

          <div class="example-chips" role="group" aria-label="Tap words to hear pronunciation">
            ${rule.examples
              .map(
                (ex) => `
              <button type="button" class="example-chip" data-sl-action="speak" data-text="${esc(ex.pt)}" aria-label="Hear ${esc(ex.pt)}">
                <strong lang="pt-BR">🔊 ${esc(ex.pt)}</strong>
                <span>${esc(ex.phonetic)}</span>
                <small>${esc(ex.en)}</small>
              </button>`
              )
              .join('')}
          </div>

          <div class="mini-check">
            <div class="mini-check-q">Quick Sound Check: ${esc(rule.quizQuestion)}</div>
            <div class="mini-check-opts">
              ${rule.quizOptions
                .map((opt, idx) => {
                  let cls = 'mini-check-btn';
                  if (answered !== undefined) {
                    if (idx === rule.quizAnswer) cls += ' is-correct';
                    else if (idx === answered) cls += ' is-wrong';
                  }
                  return `
                    <button type="button" class="${cls}" data-sl-action="sound-quiz" data-rule-id="${rule.id}" data-opt-idx="${idx}">
                      ${esc(opt)}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');

    return `
      <div class="rules-grid">
        ${rulesHtml}
      </div>

      <div class="toolbar-card" style="justify-content:space-between;">
        <div>
          <strong>Ready to test your Brazilian ear?</strong>
          <span style="display:block;font-size:0.86rem;color:var(--ink-muted);">Try blind minimal-pair ear discrimination, decode street connected speech, or record &amp; compare your own voice.</span>
        </div>
        <div class="audio-controls">
          <button type="button" class="btn btn-soft-teal btn-sm" data-sl-action="set-tab" data-tab="minimal-pairs">👂 Minimal-Pair Trainer →</button>
          <button type="button" class="btn btn-primary btn-sm" data-sl-action="set-tab" data-tab="studio">🎤 Record &amp; Compare →</button>
        </div>
      </div>
    `;
  }

  /* =========================================================
     TAB 2: MINIMAL-PAIR EAR TRAINER
     ========================================================= */
  function renderMinimalPairsTab() {
    const pairs = (RESEARCH_PACK && RESEARCH_PACK.MINIMAL_PAIRS) || [];
    if (!pairs.length) {
      return '<div class="empty-state"><h2>Minimal pairs loading…</h2></div>';
    }

    const state = Storage.getState();
    const slStats = state.soundLab || { minimalPairCorrect: 0, minimalPairTotal: 0 };
    const accuracy = slStats.minimalPairTotal > 0
      ? Math.round((slStats.minimalPairCorrect / slStats.minimalPairTotal) * 100)
      : 0;

    const pair = pairs[slUi.mpIdx] || pairs[0];
    const answered = slUi.mpPicked !== null;
    const isCorrect = answered && slUi.mpPicked === slUi.mpTargetSide;
    const playedItem = pair[slUi.mpTargetSide];

    const selectorHtml = pairs
      .map(
        (p, idx) => `
        <button
          type="button"
          class="filter-chip ${idx === slUi.mpIdx ? 'is-active' : ''}"
          data-sl-action="mp-select"
          data-idx="${idx}"
        >${idx + 1}. ${esc(p.a.pt)} / ${esc(p.b.pt)}</button>`
      )
      .join('');

    return `
      <section class="speak-studio sl-mp-card" aria-labelledby="mp-heading">
        <div class="section-header" style="margin-bottom:14px;">
          <div>
            <span class="badge badge-teal" style="margin-bottom:6px;">Ear Discrimination · Pair ${slUi.mpIdx + 1}/${pairs.length}</span>
            <h2 id="mp-heading">👂 Minimal-Pair Ear Trainer: ${esc(pair.category)}</h2>
            <p class="section-sub">Play the mystery Brazilian audio, then choose whether you heard Word A or Word B.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="badge badge-green">Score: ${slStats.minimalPairCorrect}/${slStats.minimalPairTotal} (${accuracy}%)</span>
          </div>
        </div>

        <div class="chip-scroll" role="group" aria-label="Choose minimal pair">
          ${selectorHtml}
        </div>

        <div style="background:var(--surface-warm);border:1px solid var(--border);border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div class="audio-controls">
              <button type="button" class="btn btn-teal" data-sl-action="mp-play">
                ${audioSvg()} Play Mystery Sound (1x)
              </button>
              <button type="button" class="btn btn-secondary" data-sl-action="mp-play-slow">
                🐢 Play Slowly (0.7x)
              </button>
            </div>
            <span style="font-size:0.84rem;font-weight:700;color:var(--ink-muted);">
              ${slUi.mpPlayedOnce ? '🔊 Audio played — pick A or B below!' : 'Tap Play first, then pick what you heard.'}
            </span>
          </div>

          <div class="quiz-options" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:0;" role="group" aria-label="Minimal pair choices">
            ${['a', 'b']
              .map((side, i) => {
                const opt = pair[side];
                let cls = 'quiz-option';
                if (answered) {
                  if (side === slUi.mpTargetSide) cls += ' is-correct';
                  else if (side === slUi.mpPicked) cls += ' is-wrong';
                }
                return `
                  <button
                    type="button"
                    class="${cls}"
                    data-sl-action="mp-pick"
                    data-side="${side}"
                    ${answered ? 'disabled' : ''}
                  >
                    <div>
                      <div style="font-size:1.3rem;" lang="pt-BR">${i === 0 ? 'A' : 'B'}. ${esc(opt.pt)}</div>
                      <div style="font-size:0.85rem;font-weight:600;color:var(--ink-muted);">${esc(opt.en)}</div>
                      ${answered ? `<div style="font-size:0.78rem;font-family:var(--font-mono);color:var(--teal-ink);margin-top:4px;">🗣 ${esc(opt.phonetic)}</div>` : ''}
                    </div>
                    ${answered && side === slUi.mpTargetSide ? '<span aria-hidden="true">✓</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>

          ${answered ? `
            <div class="quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}" style="margin:0;">
              <strong>${isCorrect ? '✓ Sharp ear! (+5 XP)' : `Not quite — that was "${esc(playedItem.pt)}" (${esc(playedItem.en)})`}</strong>
              <span>${esc(pair.contrastTip)}</span>
              <div class="audio-controls" style="margin-top:6px;">
                <button type="button" class="btn-audio" data-sl-action="speak" data-text="${esc(pair.a.pt)}">${audioSvg()} Hear A: ${esc(pair.a.pt)}</button>
                <button type="button" class="btn-audio" data-sl-action="speak" data-text="${esc(pair.b.pt)}">${audioSvg()} Hear B: ${esc(pair.b.pt)}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-sl-action="mp-replay">↺ New Mystery</button>
                <button type="button" class="btn btn-primary btn-sm" data-sl-action="mp-next">Next Pair →</button>
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* =========================================================
     TAB 3: CONNECTED-SPEECH DECODER
     ========================================================= */
  function renderConnectedSpeechTab() {
    const items = (RESEARCH_PACK && RESEARCH_PACK.CONNECTED_SPEECH) || [];
    const state = Storage.getState();
    const checkedMap = (state.soundLab && state.soundLab.connectedChecked) || {};
    const decodedCount = items.filter((it) => checkedMap[it.id]).length;

    const cardsHtml = items
      .map((item) => {
        const picked = slUi.csAnswers[item.id];
        const isDecoded = Boolean(checkedMap[item.id]);
        const spokenClean = cleanSpokenForTts(item.spoken);

        return `
          <article class="sound-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="badge ${isDecoded ? 'badge-green' : 'badge-gold'}">${isDecoded ? '✓ Decoded' : 'Spoken Reduction'}</span>
              <span style="font-size:0.82rem;font-weight:700;color:var(--ink-muted);">${esc(item.en)}</span>
            </div>

            <div style="background:var(--surface-warm);border:1px solid var(--border);border-radius:12px;padding:12px 14px;">
              <div style="font-size:0.78rem;font-weight:700;color:var(--ink-muted);text-transform:uppercase;">Textbook → Natural pt-BR</div>
              <div style="margin-top:4px;font-size:1.05rem;font-weight:700;" lang="pt-BR">
                <span style="color:var(--ink-muted);">${esc(item.textbook)}</span>
                <span style="margin:0 6px;">→</span>
                <strong style="color:var(--green-ink);font-size:1.15rem;">${esc(item.spoken)}</strong>
              </div>
              <div class="phonetic-pill" style="margin-top:8px;">🗣 ${esc(item.phoneticGuide)}</div>
            </div>

            <p style="font-size:0.86rem;color:var(--ink-muted);">${esc(item.tip)}</p>

            <div class="audio-controls">
              <button type="button" class="btn-audio btn-audio-slow" data-sl-action="speak-slow" data-text="${esc(item.textbook)}">
                🐢 Textbook
              </button>
              <button type="button" class="btn-audio" data-sl-action="speak" data-text="${esc(spokenClean)}">
                ${audioSvg()} Street Speed
              </button>
            </div>

            <div class="mini-check">
              <div class="mini-check-q">Quick Decode: How does this sound naturally in Brazil?</div>
              <div class="mini-check-opts">
                ${item.quizOptions
                  .map((opt, idx) => {
                    let cls = 'mini-check-btn';
                    if (picked !== undefined) {
                      if (idx === item.quizAnswer) cls += ' is-correct';
                      else if (idx === picked) cls += ' is-wrong';
                    }
                    return `
                      <button
                        type="button"
                        class="${cls}"
                        lang="pt-BR"
                        data-sl-action="cs-pick"
                        data-cs-id="${item.id}"
                        data-opt-idx="${idx}"
                      >${esc(opt)}</button>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <div class="toolbar-card" style="justify-content:space-between;">
        <div>
          <h2 style="font-size:1.15rem;">🗣️ Connected-Speech Decoder</h2>
          <span style="font-size:0.86rem;color:var(--ink-muted);">Compare slow textbook forms with how Brazilians actually link and compress everyday speech.</span>
        </div>
        <span class="badge badge-green">${decodedCount}/${items.length} Decoded</span>
      </div>

      <div class="rules-grid sl-cs-grid">
        ${cardsHtml}
      </div>
    `;
  }

  /* =========================================================
     TAB 4: UPGRADED RECORD & COMPARE STUDIO
     ========================================================= */
  function renderStudioTab() {
    const sp = SPEAK_PRACTICE_PHRASES[slUi.phraseIdx];
    const hasRec = Audio.supportsSpeechRecognition();
    const canRecord = Audio.supportsRecording();
    const hasClip = Audio.hasRecording();
    const rubric = slUi.rubricChecks[slUi.phraseIdx] || {};
    const checkedCount = RUBRIC_ITEMS.filter((r) => Boolean(rubric[r.key])).length;

    return `
      <section class="speak-studio" aria-labelledby="speak-studio-heading">
        <div class="section-header" style="margin-bottom:14px;">
          <div>
            <h2 id="speak-studio-heading">🎤 Record &amp; Compare — Pronunciation Studio</h2>
            <p class="section-sub">Hear the Brazilian model, record your own voice with live mic feedback, and score yourself with the 3-point A/B rubric.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-sl-action="speak-next-phrase">
            Next Practice Phrase →
          </button>
        </div>

        <div style="background:var(--surface-warm);border:1px solid var(--border);border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-neutral">Phrase ${slUi.phraseIdx + 1} / ${SPEAK_PRACTICE_PHRASES.length}</span>
            ${slUi.recording ? '<span class="badge badge-coral">● Recording Live…</span>' : ''}
          </div>

          <div style="font-family:var(--font-display);font-size:1.55rem;font-weight:800;" lang="pt-BR">${esc(sp.pt)}</div>
          <div style="font-weight:700;color:var(--green-ink);">${esc(sp.en)}</div>
          <div class="phonetic-pill">🗣 ${esc(sp.phonetic)}</div>

          <div class="audio-controls" style="margin-top:4px;">
            <button type="button" class="btn btn-teal" data-sl-action="speak" data-text="${esc(sp.pt)}">${audioSvg()} Hear Model (1x)</button>
            <button type="button" class="btn btn-secondary" data-sl-action="speak-slow" data-text="${esc(sp.pt)}">🐢 Slow (0.7x)</button>
            ${canRecord
              ? `<button type="button" class="btn ${slUi.recording ? 'btn-danger-outline' : 'btn-primary'}" data-sl-action="speak-toggle-record">${slUi.recording ? '⏹ Stop Recording' : '🎙 Record My Voice'}</button>`
              : ''}
            ${hasClip
              ? `<button type="button" class="btn btn-soft-green" data-sl-action="speak-play-rec">▶ Play My Voice</button>
                 <button type="button" class="btn btn-soft-teal" data-sl-action="speak-compare" data-text="${esc(sp.pt)}">🔁 Compare: Brazil → Me</button>`
              : ''}
            ${hasRec
              ? `<button type="button" class="btn btn-secondary btn-sm" data-sl-action="speak-check-mic" ${slUi.listening ? 'disabled' : ''}>${slUi.listening ? 'Listening in pt-BR…' : 'Check Speech-to-Text'}</button>`
              : ''}
          </div>

          ${slUi.recording ? `
            <div class="sl-mic-meter-wrap" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 14px;" aria-label="Microphone input level">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:0.82rem;font-weight:700;color:var(--coral-ink);">
                <span>🎙 Mic Level ${slUi.monitorSupported ? '(Live)' : '(Active)'}</span>
                <span>Speak clearly at a natural pace</span>
              </div>
              <div class="sl-mic-meter" style="height:10px;background:var(--bg-subtle);border-radius:999px;overflow:hidden;margin-bottom:10px;">
                <div id="sl-mic-meter-fill" class="sl-mic-meter-fill" style="height:100%;width:8%;background:linear-gradient(90deg,var(--green),var(--gold-bright));border-radius:999px;transition:width 0.08s linear;"></div>
              </div>
              <div class="sl-waveform" style="display:flex;align-items:flex-end;gap:5px;height:28px;" aria-hidden="true">
                ${[0, 1, 2, 3, 4, 5, 6, 7]
                  .map(() => '<span class="sl-wave-bar" style="flex:1;height:22%;background:var(--teal);border-radius:4px;opacity:0.78;"></span>')
                  .join('')}
              </div>
            </div>
          ` : ''}

          ${slUi.recError ? `<div class="quiz-feedback is-wrong" style="margin:4px 0 0;"><strong>Microphone Notice</strong><span>${esc(slUi.recError)}</span></div>` : ''}

          ${slUi.feedback
            ? `<div class="quiz-feedback ${slUi.feedback.ok ? 'is-correct' : 'is-wrong'}" style="margin:4px 0 0;">
                 <strong>${esc(slUi.feedback.title)}</strong>
                 <span>${esc(slUi.feedback.detail)}</span>
               </div>`
            : ''}

          <!-- 3-Point A/B Self-Check Rubric -->
          <div class="sl-rubric-box" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
              <strong style="font-size:0.94rem;">🎯 A/B Self-Check Rubric</strong>
              <span class="badge ${checkedCount === RUBRIC_ITEMS.length ? 'badge-green' : 'badge-neutral'}">${checkedCount}/${RUBRIC_ITEMS.length} Checked</span>
            </div>
            <div class="sl-rubric-list" style="display:flex;flex-direction:column;gap:8px;">
              ${RUBRIC_ITEMS.map((item) => {
                const isChecked = Boolean(rubric[item.key]);
                return `
                  <button
                    type="button"
                    class="mini-check-btn ${isChecked ? 'is-correct' : ''}"
                    data-sl-action="toggle-rubric"
                    data-key="${item.key}"
                    aria-pressed="${isChecked ? 'true' : 'false'}"
                  >
                    ${isChecked ? '✓' : '○'} ${esc(item.label)}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* =========================================================
     MASTER SOUND LAB RENDER
     ========================================================= */
  function renderSoundsView() {
    const state = Storage.getState();
    const slStats = state.soundLab || { minimalPairCorrect: 0, minimalPairTotal: 0, connectedChecked: {} };
    const csItems = (RESEARCH_PACK && RESEARCH_PACK.CONNECTED_SPEECH) || [];
    const decodedCount = csItems.filter((it) => slStats.connectedChecked && slStats.connectedChecked[it.id]).length;

    const tabs = [
      { id: 'rules', label: '🎯 7 Signature Sounds' },
      { id: 'minimal-pairs', label: `👂 Minimal-Pair Ear Trainer (${slStats.minimalPairCorrect}/${slStats.minimalPairTotal})` },
      { id: 'connected-speech', label: `🗣️ Connected-Speech (${decodedCount}/${csItems.length})` },
      { id: 'studio', label: '🎤 Record & Compare' }
    ];

    const subNavHtml = tabs
      .map(
        (t) => `
        <button
          type="button"
          class="filter-chip ${slUi.tab === t.id ? 'is-active' : ''}"
          data-sl-action="set-tab"
          data-tab="${t.id}"
          aria-pressed="${slUi.tab === t.id ? 'true' : 'false'}"
        >${t.label}</button>`
      )
      .join('');

    let bodyHtml = '';
    if (slUi.tab === 'minimal-pairs') bodyHtml = renderMinimalPairsTab();
    else if (slUi.tab === 'connected-speech') bodyHtml = renderConnectedSpeechTab();
    else if (slUi.tab === 'studio') bodyHtml = renderStudioTab();
    else bodyHtml = renderRulesTab();

    return `
      <div class="section-header">
        <div>
          <h1>Brazilian Sound Lab</h1>
          <p class="section-sub">Master Brazil's 7 signature sounds, train minimal pairs by ear, decode real connected speech, and compare your voice side-by-side.</p>
        </div>
      </div>

      <div class="hw-subnav" role="tablist" aria-label="Sound Lab sections">
        ${subNavHtml}
      </div>

      ${bodyHtml}
    `;
  }

  /* =========================================================
     INTERACTION HANDLER
     ========================================================= */
  function handleClick(actionOrBtn, btnOrCtx, maybeCtx) {
    let action = actionOrBtn;
    let btn = btnOrCtx;
    let ctx = maybeCtx;

    if (typeof actionOrBtn === 'object' && actionOrBtn !== null && actionOrBtn.dataset) {
      ctx = btnOrCtx;
      btn = actionOrBtn;
      action = btn.dataset.slAction || btn.dataset.action;
    }

    const { render, updateChrome, showToast } = resolveCtx(ctx);

    if (action === 'set-tab') {
      const nextTab = (btn && btn.dataset && btn.dataset.tab) || 'rules';
      if (slUi.recording && nextTab !== 'studio') {
        stopAudio();
      }
      slUi.tab = nextTab;
      render();
      return true;
    }

    if (action === 'speak') {
      const text = (btn && btn.dataset && btn.dataset.text) || '';
      if (btn) btn.classList.add('is-speaking');
      Audio.speak(text, {
        slow: false,
        onEnd: () => {
          if (btn) btn.classList.remove('is-speaking');
        }
      });
      return true;
    }

    if (action === 'speak-slow') {
      const text = (btn && btn.dataset && btn.dataset.text) || '';
      if (btn) btn.classList.add('is-speaking');
      Audio.speak(text, {
        slow: true,
        onEnd: () => {
          if (btn) btn.classList.remove('is-speaking');
        }
      });
      return true;
    }

    if (action === 'sound-quiz') {
      const ruleId = btn && btn.dataset && btn.dataset.ruleId;
      const optIdx = Number(btn && btn.dataset && btn.dataset.optIdx);
      const rule = CURRICULUM.PRONUNCIATION_RULES.find((r) => r.id === ruleId);
      if (!rule) return false;
      const wasUnanswered = slUi.ruleQuizAnswers[ruleId] === undefined;
      slUi.ruleQuizAnswers[ruleId] = optIdx;
      if (optIdx === rule.quizAnswer) {
        if (SFX) SFX.playCorrect();
        if (wasUnanswered) {
          Storage.addXp(5);
          showToast('Nice ear! +5 XP');
          updateChrome();
        }
      } else if (SFX) {
        SFX.playWrong();
      }
      render();
      return true;
    }

    // Minimal-Pair Ear Trainer actions
    if (action === 'mp-select') {
      const pairs = (RESEARCH_PACK && RESEARCH_PACK.MINIMAL_PAIRS) || [];
      const idx = Math.max(0, Math.min(pairs.length - 1, Number(btn && btn.dataset && btn.dataset.idx) || 0));
      slUi.mpIdx = idx;
      slUi.mpPicked = null;
      slUi.mpPlayedOnce = false;
      slUi.mpTargetSide = pickRandomSide();
      render();
      return true;
    }

    if (action === 'mp-play' || action === 'mp-play-slow') {
      const pairs = (RESEARCH_PACK && RESEARCH_PACK.MINIMAL_PAIRS) || [];
      const pair = pairs[slUi.mpIdx];
      if (!pair) return false;
      const target = pair[slUi.mpTargetSide];
      slUi.mpPlayedOnce = true;
      if (btn) btn.classList.add('is-speaking');
      Audio.speak(target.pt, {
        slow: action === 'mp-play-slow',
        onEnd: () => {
          if (btn) btn.classList.remove('is-speaking');
        }
      });
      render();
      return true;
    }

    if (action === 'mp-pick') {
      const pairs = (RESEARCH_PACK && RESEARCH_PACK.MINIMAL_PAIRS) || [];
      const pair = pairs[slUi.mpIdx];
      const side = btn && btn.dataset && btn.dataset.side;
      if (!pair || !side || slUi.mpPicked !== null) return false;

      slUi.mpPicked = side;
      const wasCorrect = side === slUi.mpTargetSide;
      const res = typeof Storage.recordMinimalPair === 'function'
        ? Storage.recordMinimalPair(wasCorrect)
        : { earned: wasCorrect ? 5 : 0 };

      if (wasCorrect) {
        if (SFX) SFX.playCorrect();
        showToast(`Sharp ear! +${res.earned || 5} XP`);
      } else if (SFX) {
        SFX.playWrong();
      }

      if (typeof Storage.completeQuestStep === 'function') {
        const qRes = Storage.completeQuestStep('reviewDone');
        if (qRes && qRes.bonusAwarded) {
          if (SFX) SFX.playCelebration();
          showToast('Daily Quest Complete! +25 Bonus XP 🎉');
        }
      }

      updateChrome();
      render();
      return true;
    }

    if (action === 'mp-replay') {
      slUi.mpPicked = null;
      slUi.mpPlayedOnce = false;
      slUi.mpTargetSide = pickRandomSide();
      render();
      return true;
    }

    if (action === 'mp-next') {
      const pairs = (RESEARCH_PACK && RESEARCH_PACK.MINIMAL_PAIRS) || [];
      if (pairs.length) {
        slUi.mpIdx = (slUi.mpIdx + 1) % pairs.length;
      }
      slUi.mpPicked = null;
      slUi.mpPlayedOnce = false;
      slUi.mpTargetSide = pickRandomSide();
      render();
      return true;
    }

    // Connected-Speech Decoder actions
    if (action === 'cs-pick') {
      const items = (RESEARCH_PACK && RESEARCH_PACK.CONNECTED_SPEECH) || [];
      const csId = btn && btn.dataset && btn.dataset.csId;
      const optIdx = Number(btn && btn.dataset && btn.dataset.optIdx);
      const item = items.find((it) => it.id === csId);
      if (!item) return false;

      slUi.csAnswers[csId] = optIdx;
      if (optIdx === item.quizAnswer) {
        const earned = typeof Storage.markConnectedSpeech === 'function'
          ? Storage.markConnectedSpeech(csId)
          : 0;
        if (SFX) SFX.playCorrect();
        if (earned > 0) {
          showToast(`Decoded! +${earned} XP`);
          updateChrome();
        }
      } else if (SFX) {
        SFX.playWrong();
      }
      render();
      return true;
    }

    // Record & Compare Studio actions
    if (action === 'speak-next-phrase') {
      if (slUi.recording) stopAudio();
      slUi.phraseIdx = (slUi.phraseIdx + 1) % SPEAK_PRACTICE_PHRASES.length;
      slUi.feedback = null;
      slUi.recError = null;
      slUi.hasRecordedCurrent = false;
      render();
      return true;
    }

    if (action === 'speak-toggle-record') {
      slUi.recError = null;
      if (slUi.recording) {
        if (typeof Audio.stopLevelMonitor === 'function') Audio.stopLevelMonitor();
        Audio.stopRecording();
        slUi.recording = false;
        updateMicMeterDom(0);
        render();
      } else {
        Audio.stop();
        slUi.recording = true;
        slUi.monitorSupported = true;
        render();
        Promise.resolve(
          Audio.startRecording(
            () => {
              if (typeof Audio.stopLevelMonitor === 'function') Audio.stopLevelMonitor();
              slUi.recording = false;
              slUi.hasRecordedCurrent = true;
              updateMicMeterDom(0);
              showToast('Recording saved! Tap Play or Compare 🔁');
              render();
            },
            (errMsg) => {
              if (typeof Audio.stopLevelMonitor === 'function') Audio.stopLevelMonitor();
              slUi.recording = false;
              slUi.recError = errMsg;
              updateMicMeterDom(0);
              render();
            }
          )
        ).then((started) => {
          if (started && slUi.recording && typeof Audio.startLevelMonitor === 'function') {
            const ok = Audio.startLevelMonitor((level) => {
              updateMicMeterDom(level);
            });
            slUi.monitorSupported = Boolean(ok);
          }
        });
      }
      return true;
    }

    if (action === 'speak-play-rec') {
      Audio.playRecording();
      return true;
    }

    if (action === 'speak-compare') {
      Audio.compareNativeThenMe((btn && btn.dataset && btn.dataset.text) || '');
      return true;
    }

    if (action === 'speak-check-mic') {
      const target = SPEAK_PRACTICE_PHRASES[slUi.phraseIdx];
      slUi.listening = true;
      slUi.feedback = null;
      render();
      slUi.activeRecognition = Audio.listenPortuguese(
        (alts) => {
          const expected = Audio.normalizePt(target.pt);
          const matched = alts.some((a) => {
            const norm = Audio.normalizePt(a);
            return norm === expected || norm.includes(expected) || expected.includes(norm);
          });
          if (matched) {
            Storage.addXp(10);
            if (SFX) SFX.playCorrect();
            updateChrome();
            slUi.feedback = {
              ok: true,
              title: `Muito bem! Heard: "${alts[0]}" (+10 XP)`,
              detail: 'Your Brazilian Portuguese matched cleanly!'
            };
          } else {
            if (SFX) SFX.playWrong();
            slUi.feedback = {
              ok: false,
              title: `Heard: "${alts[0]}"`,
              detail: `Target was "${target.pt}" (${target.phonetic}). Try listening slowly and repeating!`
            };
          }
        },
        (errMsg) => {
          slUi.feedback = {
            ok: false,
            title: 'Microphone could not capture speech',
            detail: `Reason: ${errMsg}. Make sure microphone permission is allowed, or practice by shadowing the audio buttons.`
          };
        },
        () => {
          slUi.listening = false;
          slUi.activeRecognition = null;
          render();
        }
      );
      return true;
    }

    if (action === 'toggle-rubric') {
      const key = btn && btn.dataset && btn.dataset.key;
      if (!key) return false;
      const cur = (slUi.rubricChecks[slUi.phraseIdx] = slUi.rubricChecks[slUi.phraseIdx] || {});
      cur[key] = !cur[key];
      const allChecked = RUBRIC_ITEMS.every((r) => Boolean(cur[r.key]));
      if (allChecked && !cur.rewarded) {
        cur.rewarded = true;
        Storage.addXp(5);
        if (SFX) SFX.playCelebration();
        showToast('Self-Check complete! +5 XP 🌟');
        updateChrome();
      }
      render();
      return true;
    }

    return false;
  }

  FB.SoundLabUI = {
    renderSoundsView,
    handleClick,
    stopAudio
  };
})(window);
