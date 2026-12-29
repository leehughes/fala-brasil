(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const {
    CURRICULUM,
    GRAMMAR_PACK,
    RESEARCH_PACK,
    Storage,
    Audio,
    SFX,
    FlashcardsUI,
    SoundLabUI
  } = FB;

  function getAllVocab() {
    return Storage.getMergedItems(CURRICULUM.ALL_ITEMS);
  }

  function streetHintHtml(itemId) {
    if (!GRAMMAR_PACK || !Storage.getState().preferences.streetBrazilHints) return '';
    const street = GRAMMAR_PACK.STREET_BRAZIL_MAP[itemId];
    if (!street) return '';
    return `<span class="street-pill">🇧🇷 Street Brazil: <strong lang="pt-BR">${escapeHtml(street)}</strong></span>`;
  }

  const DAILY_TIPS = [
    'Say <strong lang="pt-BR">Tudo bem?</strong> to greet anyone warmly — and reply <strong lang="pt-BR">Tudo bem!</strong> right back.',
    'In most of Brazil, <strong lang="pt-BR">di</strong> sounds like "jee" and <strong lang="pt-BR">ti</strong> sounds like "chee" (<em lang="pt-BR">Bom dia</em> = bohm JEE-ah).',
    'Start a word with <strong lang="pt-BR">R</strong>? Breathe it like an English "H"! <em lang="pt-BR">Rio</em> sounds like "HEE-oo".',
    'Men say <strong lang="pt-BR">obrigado</strong> and women say <strong lang="pt-BR">obrigada</strong> — it matches the speaker!',
    'Use <strong lang="pt-BR">a gente</strong> for "we" in everyday Brazil — it takes the easy <em lang="pt-BR">você</em> verb form!',
    'At cafés, add <strong lang="pt-BR">sem açúcar</strong> if you want your coffee or fresh juice unsweetened.'
  ];

  // App UI state
  const ui = {
    view: 'learn',
    activeUnitId: null,
    // Unit Study Ear-First state
    unitListened: {},
    unitRevealed: {},
    // Quiz state
    quiz: null,
    // Dialogues state
    activeDialogueId: CURRICULUM.DIALOGUES[0].id,
    dialogueStep: 1,
    dialogueShowEn: true,
    dialogueShowStreet: true,
    dialogueAnsweredChoices: {},
    dialogueWrongChoice: null,
    dialoguePlayingAll: false,
    dialoguePlayTimer: null,
    // Phrasebook state
    pbQuery: '',
    pbFilter: 'all', // 'all' | 'custom-tutor' | 'pinned' | 'power-chunks' | 'cognates'
    pbUnit: 'all',   // 'all' | unitId
    pbOnlyBookmarked: false,
    pbShowStreet: true,
    // Today Hero Live Hack Demo state
    heroHackIdx: 0,
    heroHackRevealed: false,
    // Settings & Playbook modals
    confirmReset: false,
    lastFocusBeforeModal: null
  };

  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function announce(msg) {
    const el = document.getElementById('app-live-status');
    if (el) el.textContent = msg;
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function speakWithFeedback(text, btn, slow = false) {
    if (btn) btn.classList.add('is-speaking');
    Audio.speak(text, {
      slow,
      onEnd: () => {
        if (btn) btn.classList.remove('is-speaking');
      }
    });
  }

  function audioIconSvg() {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  }

  function starIconSvg(filled) {
    return `<svg viewBox="0 0 24 24" width="18" height="18" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  }

  function playSfx(method, arg) {
    if (SFX && typeof SFX[method] === 'function') {
      SFX[method](arg);
    }
  }

  function getActionHelpers() {
    return { render, updateChrome, showToast, openTutorNotes };
  }

  function openTutorNotes() {
    if (FB.HomeworkUI && typeof FB.HomeworkUI.openTab === 'function') {
      FB.HomeworkUI.openTab('custom-notes');
    }
    setView('homework');
  }

  // Update header stats, SFX button & sidebar badges
  function updateChrome() {
    const state = Storage.getState();
    const stats = Storage.getStats(getAllVocab());
    const streakEl = document.getElementById('stat-streak-val');
    const xpEl = document.getElementById('stat-xp-val');
    const dailyText = document.getElementById('stat-daily-text');
    const dailyBar = document.getElementById('stat-daily-bar');
    const dailyFill = document.getElementById('stat-daily-fill');
    const dueBadge = document.getElementById('nav-due-badge');
    const sfxBtn = document.getElementById('toggle-sfx-btn');

    if (streakEl) streakEl.textContent = String(stats.streak);
    if (xpEl) xpEl.textContent = String(stats.xp);
    if (dailyText) dailyText.textContent = `${stats.dailyXp} / ${stats.dailyGoal} XP today`;
    const pct = Math.min(100, Math.round((stats.dailyXp / Math.max(1, stats.dailyGoal)) * 100));
    if (dailyBar) {
      dailyBar.setAttribute('aria-valuemax', String(stats.dailyGoal));
      dailyBar.setAttribute('aria-valuenow', String(Math.min(stats.dailyXp, stats.dailyGoal)));
    }
    if (dailyFill) dailyFill.style.width = `${pct}%`;

    const dueCount = FlashcardsUI && typeof FlashcardsUI.getDueCount === 'function'
      ? FlashcardsUI.getDueCount()
      : stats.dueCount;

    if (dueBadge) {
      if (dueCount > 0) {
        dueBadge.textContent = String(dueCount);
        dueBadge.hidden = false;
      } else {
        dueBadge.hidden = true;
      }
    }

    if (sfxBtn) {
      const sfxOn = state.preferences.sfxEnabled !== false;
      sfxBtn.setAttribute('aria-pressed', sfxOn ? 'true' : 'false');
      sfxBtn.setAttribute('title', sfxOn ? 'Sound effects On (click to mute)' : 'Sound effects Muted (click to unmute)');
      sfxBtn.setAttribute('aria-label', sfxOn ? 'Mute sound effects' : 'Enable sound effects');
      sfxBtn.innerHTML = `<span aria-hidden="true">${sfxOn ? '🔔' : '🔕'}</span>`;
      sfxBtn.classList.toggle('is-muted', !sfxOn);
    }

    // Highlight active nav tab
    const navTarget = ui.view === 'unit-study' || ui.view === 'unit-quiz' ? 'learn' : ui.view;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const active = btn.dataset.view === navTarget;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function stopBackgroundAudio() {
    if (SoundLabUI && typeof SoundLabUI.stopAudio === 'function') {
      SoundLabUI.stopAudio();
    }
    if (FB.FastTrackUI && typeof FB.FastTrackUI.stopTimers === 'function') {
      FB.FastTrackUI.stopTimers();
    }
    if (FB.ArcadeUI && typeof FB.ArcadeUI.stopTimers === 'function') {
      FB.ArcadeUI.stopTimers();
    }
    if (FB.ChatUI && typeof FB.ChatUI.stopStoryAudio === 'function') {
      FB.ChatUI.stopStoryAudio();
    }
    Audio.stop();
    ui.dialoguePlayingAll = false;
    if (ui.dialoguePlayTimer) {
      clearTimeout(ui.dialoguePlayTimer);
      ui.dialoguePlayTimer = null;
    }
  }

  function setView(viewName, opts = {}) {
    stopBackgroundAudio();
    ui.view = viewName;
    if (opts.unitId !== undefined) ui.activeUnitId = opts.unitId;
    if (viewName === 'fasttrack' && opts && opts.mode && FB.FastTrackUI && typeof FB.FastTrackUI.openMode === 'function') {
      FB.FastTrackUI.openMode(opts.mode);
    }
    if (viewName === 'flashcards' && FlashcardsUI) {
      if (opts.filter) {
        FlashcardsUI.buildDeck(opts.filter);
      } else {
        FlashcardsUI.buildDeck();
      }
    }
    render();
    updateChrome();
    const main = document.getElementById('main-content');
    if (main) {
      main.scrollTop = 0;
      root.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  /* =========================================================
     HELPERS: MASTERY RING, CHUNKS, COGNATES, STREET REDUCTIONS
     ========================================================= */
  function isItemMastered(itemId, unitDone, srsMap) {
    if (unitDone) return true;
    const rec = srsMap && srsMap[itemId];
    if (!rec) return false;
    return Boolean(rec.reps >= 1 || rec.reviews >= 1 || rec.box >= 1 || rec.interval >= 1 || rec.intervalDays >= 1);
  }

  function renderUnitMasteryRing(mastered, total) {
    const safeTotal = Math.max(1, total);
    const ratio = Math.max(0, Math.min(1, mastered / safeTotal));
    const pct = Math.round(ratio * 100);
    const r = 18;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - ratio);

    return `
      <div class="unit-ring-wrap" title="${mastered}/${total} phrases practiced (${pct}%)" aria-label="Unit mastery ${pct}%">
        <svg class="unit-ring-svg" viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
          <circle class="unit-ring-track" cx="22" cy="22" r="${r}" />
          <circle
            class="unit-ring-fill ${pct === 100 ? 'is-complete' : ''}"
            cx="22"
            cy="22"
            r="${r}"
            stroke-dasharray="${circ.toFixed(2)}"
            stroke-dashoffset="${offset.toFixed(2)}"
          />
        </svg>
        <span class="unit-ring-text">${pct}%</span>
      </div>
    `;
  }

  function isPowerChunkId(itemId) {
    const ids = (RESEARCH_PACK && RESEARCH_PACK.POWER_CHUNK_IDS) || [];
    return ids.includes(itemId);
  }

  function isCognateItem(item) {
    const ids = (RESEARCH_PACK && RESEARCH_PACK.COGNATE_ITEM_IDS) || [];
    if (ids.includes(item.id)) return true;
    if (RESEARCH_PACK && typeof RESEARCH_PACK.isCognateText === 'function') {
      return RESEARCH_PACK.isCognateText(item.pt);
    }
    return false;
  }

  function getStreetEquivalentForText(ptText, itemId) {
    if (itemId && GRAMMAR_PACK && GRAMMAR_PACK.STREET_BRAZIL_MAP && GRAMMAR_PACK.STREET_BRAZIL_MAP[itemId]) {
      return GRAMMAR_PACK.STREET_BRAZIL_MAP[itemId];
    }
    const raw = String(ptText || '');
    if (!raw) return '';
    let out = raw;
    out = out.replace(/\bEu estou\b/g, 'Tô').replace(/\beu estou\b/g, 'tô');
    out = out.replace(/\bEstou\b/g, 'Tô').replace(/\bestou\b/g, 'tô');
    out = out.replace(/\bVocê está\b/g, 'Cê tá').replace(/\bvocê está\b/g, 'cê tá');
    out = out.replace(/\bEstá\b/g, 'Tá').replace(/\bestá\b/g, 'tá');
    out = out.replace(/\bpara o\b/gi, 'pro');
    out = out.replace(/\bpara a\b/gi, 'pra');
    out = out.replace(/\bpara você\b/gi, 'pra você');
    out = out.replace(/\bnão é\?/gi, 'né?');
    out = out.replace(/\bMuito obrigado\b/g, 'Brigado / Valeu');
    out = out.replace(/\bMuito obrigada\b/g, 'Brigada / Valeu');
    out = out.replace(/\bVamos lá!\b/g, 'Bora!');
    out = out.replace(/\bDe onde você é\?/g, 'De onde cê é?');
    return out !== raw ? out : '';
  }

  /* =========================================================
     VIEW 1: LEARN PATH + DAILY 3-STEP QUEST + PLAYBOOK
     ========================================================= */
  function renderDailyQuestCard(stats) {
    const state = Storage.getState();
    const quest = typeof Storage.getQuestStatus === 'function'
      ? Storage.getQuestStatus()
      : { reviewDone: false, drillDone: false, speakDone: false, bonusClaimed: false, completedCount: 0 };

    const freezes = typeof state.streakFreezes === 'number' ? state.streakFreezes : 1;
    const pct = Math.round((quest.completedCount / 3) * 100);
    const step1Target = stats.dueCount > 0 ? 'open-due-cards' : 'go-view';
    const step1View = stats.dueCount > 0 ? '' : 'data-target="sounds"';

    const steps = [
      {
        num: 1,
        title: 'Ear & Memory',
        desc: stats.dueCount > 0
          ? `Review due flashcards (${stats.dueCount} waiting) or train Sound Lab ears`
          : 'Practice Flashcards or Sound Lab Minimal-Pair Ear Trainer',
        done: quest.reviewDone,
        btnAttr: stats.dueCount > 0 ? 'data-action="open-due-cards"' : 'data-action="go-view" data-target="flashcards"',
        altAttr: 'data-action="go-view" data-target="sounds"',
        altLabel: 'Sound Lab'
      },
      {
        num: 2,
        title: 'Active Output',
        desc: 'Complete a 5-Min Fast-Track Sprint, Reflex Blitz, or Tutor Homework item',
        done: quest.drillDone,
        btnAttr: 'data-action="go-view" data-target="fasttrack"',
        altAttr: 'data-action="go-view" data-target="homework"',
        altLabel: 'Homework'
      },
      {
        num: 3,
        title: 'Real Brazilian',
        desc: 'Chat with Tutor Ana, play a 60s Mini-Story, or finish a Unit Quiz',
        done: quest.speakDone,
        btnAttr: 'data-action="open-chat"',
        altAttr: 'data-action="open-stories"',
        altLabel: '60s Stories'
      }
    ];

    return `
      <section class="quest-card" aria-labelledby="daily-quest-heading">
        <div class="quest-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge ${quest.completedCount === 3 ? 'badge-green' : 'badge-gold'}">
                ${quest.completedCount === 3 ? '🎉 Quest Complete (+25 XP Claimed)' : `Daily 3-Step Quest · ${quest.completedCount}/3`}
              </span>
              <span class="freeze-pill" title="Protects your streak if you miss 1 day">
                🧊 ${freezes} ${freezes === 1 ? 'Freeze' : 'Freezes'} ready
              </span>
            </div>
            <h2 id="daily-quest-heading">Today's 10-Minute Brazilian Loop</h2>
            <p class="section-sub">Complete all 3 steps today to earn an automatic <strong>+25 XP</strong> quest bonus.</p>
          </div>
          <div class="quest-meter-box">
            <span class="quest-meter-label">${quest.completedCount} / 3 steps</span>
            <div class="quest-meter-track" role="progressbar" aria-label="Daily 3-Step Quest progress" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${quest.completedCount}">
              <div class="quest-meter-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="quest-steps-grid">
          ${steps
            .map(
              (s) => `
            <div class="quest-step ${s.done ? 'is-done' : ''}">
              <div class="quest-step-top">
                <span class="quest-step-num">${s.done ? '✓' : s.num}</span>
                <strong>${escapeHtml(s.title)}</strong>
                <span class="badge ${s.done ? 'badge-green' : 'badge-neutral'}">${s.done ? 'Done' : '+XP'}</span>
              </div>
              <p class="quest-step-desc">${escapeHtml(s.desc)}</p>
              <div class="quest-step-actions">
                <button type="button" class="btn ${s.done ? 'btn-soft-green' : 'btn-primary'} btn-sm" ${s.btnAttr}>
                  ${s.done ? 'Practice More →' : 'Go →'}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" ${s.altAttr}>
                  ${escapeHtml(s.altLabel)}
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>
    `;
  }

  function renderFluencyFocusCard() {
    const model = RESEARCH_PACK && RESEARCH_PACK.FLUENCY_FOCUS_MODEL;
    if (!model || !Array.isArray(model.levers)) return '';

    const leverActionMap = {
      hacks: 'data-action="open-fasttrack-mode" data-ft-mode="hacks"',
      patterns: 'data-action="open-fasttrack-mode" data-ft-mode="patterns"',
      sounds: 'data-action="go-view" data-target="sounds"',
      flashcards: 'data-action="go-view" data-target="flashcards"'
    };

    const leversHtml = model.levers
      .map((lev) => {
        const attr = leverActionMap[lev.targetAction] || 'data-action="open-fasttrack-mode" data-ft-mode="hacks"';
        return `
          <button type="button" class="fluency-lever-pill" ${attr}>
            <span class="fluency-lever-head">
              <span class="fluency-lever-rank">Lever ${lev.rank}</span>
              <strong class="fluency-lever-title">${escapeHtml(lev.title)}</strong>
            </span>
            <span class="fluency-lever-why">${escapeHtml(lev.whyItBeatsRote)}</span>
          </button>
        `;
      })
      .join('');

    return `
      <section class="fluency-focus-card" aria-labelledby="fluency-focus-heading">
        <div class="fluency-focus-head">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge badge-teal">Why This Works</span>
              <span class="badge badge-gold" lang="pt-BR">⚡ -LY → -MENTE · normally → normalmente</span>
            </div>
            <h2 id="fluency-focus-heading">Why This Works: ${escapeHtml(model.headline)}</h2>
            <p class="section-sub">${escapeHtml(model.subheadline)}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-fasttrack-mode" data-ft-mode="hacks">
            ⚡ Open 500-Word Hack Lab
          </button>
        </div>

        <div class="fluency-levers-grid">
          ${leversHtml}
        </div>
      </section>
    `;
  }

  function renderLearnView() {
    const state = Storage.getState();
    const allVocab = getAllVocab();
    const stats = Storage.getStats(allVocab);

    const nextUnit =
      CURRICULUM.UNITS.find((u) => !state.completedUnits[u.id]) || CURRICULUM.UNITS[0];

    const unitsHtml = CURRICULUM.UNITS.map((unit) => {
      const done = state.completedUnits[unit.id];
      const statusBadge = done
        ? `<span class="badge badge-green">✓ Best ${done.bestScore}%</span>`
        : `<span class="badge badge-neutral">Unit ${unit.order} · ${escapeHtml(unit.level)}</span>`;

      const masteredInUnit = unit.items.filter((it) =>
        isItemMastered(it.id, Boolean(done), state.srs)
      ).length;

      return `
        <article class="unit-card" data-accent="${escapeHtml(unit.accent)}">
          <div class="unit-card-top">
            <div class="unit-icon" aria-hidden="true">${unit.icon}</div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
              ${statusBadge}
              ${renderUnitMasteryRing(masteredInUnit, unit.items.length)}
            </div>
          </div>
          <div>
            <h3 class="unit-title">${escapeHtml(unit.title)}</h3>
            <div class="unit-pt-title" lang="pt-BR">${escapeHtml(unit.ptTitle)}</div>
            <p class="unit-desc">${escapeHtml(unit.description)}</p>
          </div>
          <div class="unit-meta">
            <span>${unit.items.length} phrases</span>
            <span>${masteredInUnit}/${unit.items.length} mastered</span>
          </div>
          <div class="unit-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="study-unit" data-unit-id="${escapeHtml(unit.id)}">
              Study Phrases
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-action="quiz-unit" data-unit-id="${escapeHtml(unit.id)}">
              Take Quiz
            </button>
          </div>
        </article>
      `;
    }).join('');

    const dialoguesPreviewHtml = CURRICULUM.DIALOGUES.map((dlg) => {
      const completed = Boolean(state.completedDialogues[dlg.id]);
      return `
        <article class="unit-card" data-accent="teal">
          <div class="unit-card-top">
            <div class="unit-icon" aria-hidden="true">${dlg.icon}</div>
            ${completed ? '<span class="badge badge-green">✓ Completed</span>' : '<span class="badge badge-teal">Roleplay</span>'}
          </div>
          <div>
            <h3 class="unit-title">${escapeHtml(dlg.title)}</h3>
            <div class="unit-pt-title" lang="pt-BR">${escapeHtml(dlg.ptTitle)}</div>
            <p class="unit-desc">${escapeHtml(dlg.setting)} · ${dlg.lines.length} lines with audio.</p>
          </div>
          <div class="unit-actions" style="grid-template-columns: 1fr;">
            <button type="button" class="btn btn-soft-teal btn-sm" data-action="open-dialogue" data-dialogue-id="${escapeHtml(dlg.id)}">
              Practice Conversation →
            </button>
          </div>
        </article>
      `;
    }).join('');

    const HERO_HACKS = [
      { en: 'normally', rule: '-LY → -MENTE', pt: 'normalmente', phonetic: 'nohr-mow-MEHN-chee', tip: 'Final "-te" softens to "chee" in Brazil!', exPt: 'Normalmente eu tomo café da manhã.', exEn: 'Normally I have breakfast.' },
      { en: 'completely', rule: '-LY → -MENTE', pt: 'completamente', phonetic: 'kohm-pleh-tah-MEHN-chee', tip: '1 rule unlocks 300+ Brazilian adverbs instantly!', exPt: 'Eu entendi completamente!', exEn: 'I understood completely!' },
      { en: 'opportunity', rule: '-TY → -DADE', pt: 'a oportunidade', phonetic: 'ah oh-pohr-too-nee-DAH-jee', tip: 'Every -dade noun is feminine ("a") and ends in soft "jee"!', exPt: 'Essa oportunidade é incrível!', exEn: 'This opportunity is incredible!' },
      { en: 'information', rule: '-TION → -ÇÃO', pt: 'a informação', phonetic: 'ah eeng-fohr-mah-SOWNG', tip: 'Nasal "-ção" is always feminine ("a informação")!', exPt: 'Eu preciso de informação, por favor.', exEn: 'I need information, please.' },
      { en: 'organize', rule: '-IZE → -IZAR', pt: 'organizar', phonetic: 'ohr-gah-nee-ZAHR', tip: 'Pair with "Eu quero" or "Eu vou" — zero conjugation needed!', exPt: 'Eu quero organizar tudo hoje.', exEn: 'I want to organize everything today.' },
      { en: 'incredible', rule: '-BLE → -VEL', pt: 'incrível', phonetic: 'eeng-KREE-vew', tip: 'Final "L" sounds like "w/oo" — never changes for m/f!', exPt: 'O Rio de Janeiro é incrível!', exEn: 'Rio de Janeiro is incredible!' }
    ];
    const hh = HERO_HACKS[ui.heroHackIdx % HERO_HACKS.length];
    const hourNow = new Date().getHours();
    const brGreeting = hourNow < 12 ? 'Bom dia!' : hourNow < 18 ? 'Boa tarde!' : 'Boa noite!';
    const thinkDone = Object.keys(state.thinkCompleted || {}).length;
    const alchBest = (state.arcade && state.arcade.alchemistBest) || 0;
    const rioWon = Boolean(state.arcade && state.arcade.rioSurvived);

    return `
      <section class="hero-banner v2-hero-banner" aria-label="Welcome to Fala Brasil">
        <div class="hero-grid v2-hero-grid">
          <div>
            <div class="hero-eyebrow">🇧🇷 Fala Brasil V2 · Think, Play &amp; Speak pt-BR</div>
            <h1><span lang="pt-BR">${brGreeting}</span> Stop memorizing isolated words — build real Brazilian Portuguese.</h1>
            <p class="hero-lead">
              Convert English patterns you already know into <strong>500+ Brazilian words</strong>, play games that wire reflexes, and crush your personal tutor's homework.
            </p>
            <div class="hero-actions">
              <button type="button" class="btn hero-btn-sun" data-action="go-view" data-target="think">
                🧠 Start Think in PT (${thinkDone}/6) →
              </button>
              <button type="button" class="btn hero-btn-ghost" data-action="go-view" data-target="arcade">
                🎮 Open Gamify Arena
              </button>
              <button type="button" class="btn hero-btn-ghost" data-action="go-view" data-target="homework">
                📝 My Tutor Homework
              </button>
              ${stats.dueCount > 0 ? `<button type="button" class="btn hero-btn-ghost" data-action="open-due-cards">Review ${stats.dueCount} Due</button>` : ''}
            </div>
          </div>

          <div class="hero-hack-card" aria-label="Try a 15-second Portuguese hack">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <span class="badge badge-gold">⚡ Try a 15-Second Hack</span>
              <span style="font-size:0.76rem;font-weight:700;color:rgba(255,255,255,0.85);">${(ui.heroHackIdx % HERO_HACKS.length) + 1} / ${HERO_HACKS.length} · ${escapeHtml(hh.rule)}</span>
            </div>

            <div class="hero-hack-en">English: <strong>${escapeHtml(hh.en)}</strong></div>

            ${!ui.heroHackRevealed ? `
              <p style="font-size:0.84rem;color:rgba(255,255,255,0.88);margin:8px 0 14px;">
                Apply <strong>${escapeHtml(hh.rule)}</strong> in your head — then tap to hear Brazil!
              </p>
              <button type="button" class="btn hero-btn-sun" style="width:100%;" data-action="hero-hack-reveal">
                ⚡ Transform to Brazilian Portuguese 🔊
              </button>
            ` : `
              <div class="hero-hack-result">
                <div class="hero-hack-pt" lang="pt-BR">${escapeHtml(hh.pt)}</div>
                <div class="hero-hack-phon">🗣 ${escapeHtml(hh.phonetic)}</div>
                <div style="font-size:0.8rem;color:rgba(255,255,255,0.9);margin-top:4px;">${escapeHtml(hh.tip)}</div>
                <div class="hero-hack-ex">
                  <strong lang="pt-BR">${escapeHtml(hh.exPt)}</strong>
                  <span>${escapeHtml(hh.exEn)}</span>
                </div>
              </div>
              <div style="display:flex;gap:8px;margin-top:10px;">
                <button type="button" class="btn hero-btn-ghost btn-sm" style="flex:1;" data-action="speak" data-text="${escapeHtml(hh.exPt)}">🔊 Hear Sentence</button>
                <button type="button" class="btn hero-btn-sun btn-sm" style="flex:1;" data-action="hero-hack-next">Next Word →</button>
              </div>
            `}
          </div>
        </div>

        <svg class="hero-wave" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,20 Q75,0 150,20 T300,20 T450,20 T600,20 T750,20 T900,20 T1050,20 T1200,20 L1200,40 L0,40 Z" fill="#FFFFFF"/>
        </svg>
      </section>

      <section class="v2-launch-grid" aria-label="Core Brazilian Portuguese experiences">
        <button type="button" class="v2-launch-card is-think" data-action="go-view" data-target="think">
          <div class="v2-launch-top">
            <span class="v2-launch-icon" aria-hidden="true">🧠</span>
            <span class="badge badge-green">${thinkDone}/6 Tracks</span>
          </div>
          <h3>Think in Portuguese</h3>
          <p>6 guided Language-Transfer tracks: construct real Brazilian sentences from English with zero rote memorization.</p>
          <span class="v2-launch-cta">Start Track ${Math.min(6, thinkDone + 1)} →</span>
        </button>

        <button type="button" class="v2-launch-card is-gamify" data-action="open-arcade-tab" data-arc-tab="alchemist">
          <div class="v2-launch-top">
            <span class="v2-launch-icon" aria-hidden="true">⚗️</span>
            <span class="badge badge-gold">${alchBest > 0 ? `Best ${alchBest} pts` : '🎮 GAMIFY'}</span>
          </div>
          <h3>Word Alchemist Arcade</h3>
          <p>Mutate English into 500 Brazil words against a combo multiplier — and slam Defuse on 💣 False-Friend Bombs!</p>
          <span class="v2-launch-cta">Play Arcade →</span>
        </button>

        <button type="button" class="v2-launch-card is-rio" data-action="open-arcade-tab" data-arc-tab="rio">
          <div class="v2-launch-top">
            <span class="v2-launch-icon" aria-hidden="true">🌴</span>
            <span class="badge ${rioWon ? 'badge-green' : 'badge-teal'}">${rioWon ? '🏆 Survivor' : '❤️❤️❤️ 5 Scenes'}</span>
          </div>
          <h3>24 Hours in Rio</h3>
          <p>Survive Galeão Airport, an Ipanema padaria, street directions, Copacabana &amp; dinner with real Brazilian audio.</p>
          <span class="v2-launch-cta">Enter Rio →</span>
        </button>

        <button type="button" class="v2-launch-card is-tutor" data-action="go-view" data-target="homework">
          <div class="v2-launch-top">
            <span class="v2-launch-icon" aria-hidden="true">📝</span>
            <span class="badge badge-coral">Personal Tutor</span>
          </div>
          <h3>My Tutor Homework</h3>
          <p>All 47 Ser/Estar blanks, Pronomes, 26 Foods, Crie Frases coach, My Tutor Notes &amp; 1-click Pre-Class Export.</p>
          <span class="v2-launch-cta">Open Homework →</span>
        </button>
      </section>

      ${renderDailyQuestCard(stats)}

      <section aria-labelledby="path-heading">
        <div class="section-header">
          <div>
            <h2 id="path-heading">12-Unit Beginner Phrase Library</h2>
            <p class="section-sub">${CURRICULUM.UNITS.length} units (${stats.mastered}/${allVocab.length} practiced) — study ear-first, spot 80/20 power chunks, then test yourself.</p>
          </div>
          <button type="button" class="btn btn-soft-teal btn-sm" data-action="open-arcade-tab" data-arc-tab="match">
            ⚡ Play 60s Speed Match
          </button>
        </div>
        <div class="units-grid">
          ${unitsHtml}
        </div>
      </section>

      <section aria-labelledby="dialogues-preview-heading">
        <div class="section-header">
          <div>
            <h2 id="dialogues-preview-heading">Real-Life Brazilian Dialogues</h2>
            <p class="section-sub">Step into everyday scenes in São Paulo and Rio de Janeiro with interactive reply choices and Street Brazil spoken forms.</p>
          </div>
        </div>
        <div class="units-grid">
          ${dialoguesPreviewHtml}
        </div>
      </section>
    `;
  }

  /* =========================================================
     VIEW 2: UNIT STUDY (EAR-FIRST + 80/20 CHUNKS + TUTOR PIN)
     ========================================================= */
  function renderUnitStudyView() {
    const unit = CURRICULUM.UNITS.find((u) => u.id === ui.activeUnitId) || CURRICULUM.UNITS[0];
    const state = Storage.getState();
    const earFirst = Boolean(state.preferences.earFirstUnits);

    const cardsHtml = unit.items.map((item) => {
      const saved = Boolean(state.bookmarks[item.id]);
      const pinned = Boolean(state.tutorPins && state.tutorPins[item.id]);
      const isPowerChunk = isPowerChunkId(item.id);
      const listened = Boolean(ui.unitListened[item.id]);
      const revealed = !earFirst || Boolean(ui.unitRevealed[item.id]);

      return `
        <article class="phrase-card ${isPowerChunk ? 'is-power-chunk' : ''}">
          <div class="phrase-card-head">
            <div style="flex:1;min-width:180px;">
              ${isPowerChunk ? '<span class="badge badge-gold" style="margin-bottom:6px;">⚡ 80/20 Chunk</span>' : ''}
              ${revealed ? `
                <h2 class="phrase-pt" lang="pt-BR">${escapeHtml(item.pt)}</h2>
                <div class="phrase-en">${escapeHtml(item.en)}</div>
              ` : `
                <div class="ear-first-mask">
                  <span class="badge badge-teal">👂 Ear-First Hidden</span>
                  <p>Tap <strong>Listen</strong> first, decode by ear, then tap <strong>Reveal</strong>.</p>
                </div>
              `}
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button
                type="button"
                class="btn-icon-outline ${pinned ? 'is-bookmarked' : ''}"
                data-action="toggle-pin"
                data-item-id="${escapeHtml(item.id)}"
                title="${pinned ? 'Pinned for next tutor class' : 'Pin for next tutor class'}"
                aria-label="${pinned ? 'Unpin' : 'Pin'} ${escapeHtml(item.pt)} for tutor"
                aria-pressed="${pinned ? 'true' : 'false'}"
              >📌</button>
              <button
                type="button"
                class="btn-icon-outline ${saved ? 'is-bookmarked' : ''}"
                data-action="toggle-bookmark"
                data-item-id="${escapeHtml(item.id)}"
                aria-label="${saved ? 'Remove bookmark for' : 'Bookmark'} ${escapeHtml(item.pt)}"
                aria-pressed="${saved ? 'true' : 'false'}"
              >
                ${starIconSvg(saved)}
              </button>
            </div>
          </div>

          ${revealed ? `
            <div class="phonetic-pill" title="English-friendly pronunciation guide">
              🗣 ${escapeHtml(item.phonetic)}
            </div>
            ${streetHintHtml(item.id)}
          ` : ''}

          <div class="audio-controls">
            <button type="button" class="btn-audio" data-action="unit-listen" data-item-id="${escapeHtml(item.id)}" data-text="${escapeHtml(item.pt)}" aria-label="Listen to ${escapeHtml(item.pt)}">
              ${audioIconSvg()} Listen
            </button>
            <button type="button" class="btn-audio btn-audio-slow" data-action="unit-listen-slow" data-item-id="${escapeHtml(item.id)}" data-text="${escapeHtml(item.pt)}" aria-label="Listen slowly to ${escapeHtml(item.pt)}">
              🐢 Slow
            </button>
            ${earFirst && !revealed ? `
              <button type="button" class="btn btn-primary btn-sm" data-action="unit-reveal" data-item-id="${escapeHtml(item.id)}">
                ${listened ? '👁 Reveal Phrase' : '👁 Listen & Reveal'}
              </button>
            ` : ''}
          </div>

          ${revealed ? `
            <div class="phrase-literal">
              <strong>Literally:</strong> ${escapeHtml(item.literal)}
            </div>

            <div class="phrase-tip">
              <strong>Brazil tip:</strong> ${escapeHtml(item.tip)}
            </div>

            <div class="phrase-example">
              <div>
                <div class="phrase-example-pt" lang="pt-BR">${escapeHtml(item.examplePt)}</div>
                <div class="phrase-example-en">${escapeHtml(item.exampleEn)}</div>
              </div>
              <button type="button" class="btn-icon-outline" data-action="speak" data-text="${escapeHtml(item.examplePt)}" aria-label="Listen to example: ${escapeHtml(item.examplePt)}">
                ${audioIconSvg()}
              </button>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    return `
      <div class="back-bar">
        <button type="button" class="btn btn-secondary btn-sm" data-action="go-view" data-target="learn">
          ← Back to Learning Path
        </button>
        <div class="audio-controls">
          <button type="button" class="toggle-chip" data-action="toggle-ear-first-units" aria-pressed="${earFirst ? 'true' : 'false'}">
            ${earFirst ? '👂 Ear-First Mode: ON' : '👂 Ear-First Study'}
          </button>
          <button type="button" class="btn btn-soft-teal btn-sm" data-action="flashcards-unit" data-unit-id="${escapeHtml(unit.id)}">
            Practice Flashcards
          </button>
          <button type="button" class="btn btn-primary btn-sm" data-action="quiz-unit" data-unit-id="${escapeHtml(unit.id)}">
            Take Unit Quiz →
          </button>
        </div>
      </div>

      <header class="unit-study-header">
        <div>
          <span class="badge badge-green" style="margin-bottom: 8px;">Unit ${unit.order} · ${escapeHtml(unit.level)}</span>
          <h1>${unit.icon} ${escapeHtml(unit.title)}</h1>
          <p class="section-sub"><span lang="pt-BR" style="font-weight:700;color:var(--green-ink);">${escapeHtml(unit.ptTitle)}</span> — ${escapeHtml(unit.description)}</p>
        </div>
        <button type="button" class="btn btn-primary" data-action="quiz-unit" data-unit-id="${escapeHtml(unit.id)}">
          Start 8-Question Quiz →
        </button>
      </header>

      <div class="phrase-cards-grid">
        ${cardsHtml}
      </div>
    `;
  }

  /* =========================================================
     VIEW 3: INTERACTIVE 4-MODE QUIZ ENGINE (+ COMBO & ZERO-HINT)
     ========================================================= */
  function startUnitQuiz(unitId) {
    const unit = CURRICULUM.UNITS.find((u) => u.id === unitId) || CURRICULUM.UNITS[0];
    const items = shuffle(unit.items).slice(0, Math.min(8, unit.items.length));

    const questions = items.map((item, idx) => {
      const wordCount = item.pt.replace(/[!?.,]/g, '').trim().split(/\s+/).length;
      const modeCycle = idx % 4;
      let type = 'en-pt';
      if (modeCycle === 0) type = 'listen-en';
      else if (modeCycle === 1) type = 'en-pt';
      else if (modeCycle === 2 && wordCount >= 2 && wordCount <= 6) type = 'build';
      else if (modeCycle === 3 && item.pt.length <= 24 && !item.pt.includes('...')) type = 'type';
      else type = idx % 2 === 0 ? 'listen-en' : 'en-pt';

      const pool = unit.items.filter((other) => other.id !== item.id);
      const distractors = shuffle(pool).slice(0, 3);
      const options = shuffle([item, ...distractors]);

      const cleanTokens = item.pt
        .replace(/\.\.\./g, '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const distractorToken = (distractors[0]?.pt || 'muito')
        .replace(/[!?.,]/g, '')
        .split(/\s+/)[0];
      const tileBank = shuffle(
        [...cleanTokens, distractorToken].map((word, tIdx) => ({
          id: `t-${idx}-${tIdx}`,
          word
        }))
      );

      return {
        item,
        type,
        options,
        tileBank,
        expectedTokens: cleanTokens
      };
    });

    ui.quiz = {
      unitId: unit.id,
      unitTitle: unit.title,
      questions,
      index: 0,
      correctCount: 0,
      combo: 0,
      bestCombo: 0,
      zeroHint: false,
      missedItems: [],
      checked: false,
      isCorrect: false,
      selectedOptionId: null,
      placedTileIds: [],
      typedValue: '',
      showHint: false,
      finished: false,
      summary: null
    };

    ui.activeUnitId = unit.id;
    setView('unit-quiz', { unitId: unit.id });

    const firstQ = ui.quiz.questions[0];
    if (firstQ && firstQ.type === 'listen-en') {
      setTimeout(() => Audio.speak(firstQ.item.pt), 260);
    }
  }

  function renderQuizView() {
    const qz = ui.quiz;
    if (!qz) return renderLearnView();

    if (qz.finished && qz.summary) {
      const msg =
        qz.summary.score >= 85
          ? 'Incrível! (Incredible!) You nailed this unit!'
          : qz.summary.score >= 60
          ? 'Muito bem! (Very good!) Keep practicing to master every phrase.'
          : 'Bom começo! (Good start!) Any missed phrases are now queued in your Flashcards.';

      const missedHtml = qz.missedItems.length
        ? `
          <div class="quiz-missed-recap">
            <h3>Missed Phrases Recap (${qz.missedItems.length})</h3>
            <div class="quiz-missed-list">
              ${qz.missedItems
                .map(
                  (it) => `
                <div class="quiz-missed-row">
                  <div>
                    <strong lang="pt-BR">${escapeHtml(it.pt)}</strong>
                    <span class="quiz-missed-en">${escapeHtml(it.en)}</span>
                    <span class="phonetic-pill" style="margin-top:4px;">🗣 ${escapeHtml(it.phonetic)}</span>
                  </div>
                  <div class="audio-controls">
                    <button type="button" class="btn-audio" data-action="speak" data-text="${escapeHtml(it.pt)}">${audioIconSvg()} Listen</button>
                    <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${escapeHtml(it.pt)}">🐢</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
        : '';

      return `
        <div class="quiz-shell">
          <div class="quiz-result-card">
            <span class="badge badge-gold">Unit Quiz Complete</span>
            <h1 style="margin-top: 12px;">${escapeHtml(qz.unitTitle)}</h1>
            <div class="quiz-result-score">${qz.summary.score}%</div>
            <p class="section-sub" style="margin-bottom: 10px;">
              ${qz.correctCount} of ${qz.questions.length} correct · <strong>+${qz.summary.earned} XP earned</strong>
              ${qz.bestCombo >= 2 ? ` · 🔥 Best Combo: x${qz.bestCombo}` : ''}
            </p>
            <p style="margin-bottom: 20px; color: var(--ink); font-weight: 600;">${msg}</p>
            ${missedHtml}
            <div class="hero-actions" style="justify-content: center;margin-top:18px;">
              <button type="button" class="btn btn-primary" data-action="go-view" data-target="learn">
                Back to Learning Path
              </button>
              <button type="button" class="btn btn-soft-teal" data-action="quiz-unit" data-unit-id="${escapeHtml(qz.unitId)}">
                Try Quiz Again
              </button>
              <button type="button" class="btn btn-secondary" data-action="flashcards-unit" data-unit-id="${escapeHtml(qz.unitId)}">
                Review Flashcards
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const q = qz.questions[qz.index];
    const progressPct = Math.round(((qz.index + (qz.checked ? 1 : 0)) / qz.questions.length) * 100);
    const comboPillHtml = qz.combo >= 1
      ? `<span class="combo-pill ${qz.combo >= 3 ? 'is-hot' : ''}">🔥 x${qz.combo} Combo!</span>`
      : '';

    let bodyHtml = '';

    if (q.type === 'listen-en') {
      bodyHtml = `
        <span class="badge badge-teal quiz-type-badge">Listen &amp; Understand</span>
        <h1 class="quiz-prompt">What did you hear in Brazilian Portuguese?</h1>
        <p class="quiz-subprompt">Play at normal or slow speed, then pick the matching English meaning.</p>
        <div class="audio-controls" style="margin-bottom: 20px;">
          <button type="button" class="btn btn-teal" data-action="speak" data-text="${escapeHtml(q.item.pt)}">
            ${audioIconSvg()} Play Audio
          </button>
          <button type="button" class="btn btn-secondary" data-action="speak-slow" data-text="${escapeHtml(q.item.pt)}">
            🐢 Play Slowly
          </button>
          ${!qz.zeroHint ? `
            <button type="button" class="btn btn-secondary btn-sm" data-action="quiz-toggle-hint">
              ${qz.showHint ? 'Hide Text Hint' : 'Show Text Hint'}
            </button>
          ` : ''}
        </div>
        ${!qz.zeroHint && qz.showHint ? `<div class="phonetic-pill" style="margin-bottom: 16px;"><span lang="pt-BR">${escapeHtml(q.item.pt)}</span> · ${escapeHtml(q.item.phonetic)}</div>` : ''}
        <div class="quiz-options" role="group" aria-label="Answer choices">
          ${q.options.map((opt) => {
            const isSel = qz.selectedOptionId === opt.id;
            let cls = 'quiz-option';
            if (qz.checked) {
              if (opt.id === q.item.id) cls += ' is-correct';
              else if (isSel) cls += ' is-wrong';
            } else if (isSel) {
              cls += ' is-selected';
            }
            return `
              <button type="button" class="${cls}" data-action="quiz-select-opt" data-opt-id="${escapeHtml(opt.id)}" ${qz.checked ? 'disabled' : ''}>
                <span>${escapeHtml(opt.en)}</span>
                ${qz.checked && opt.id === q.item.id ? '<span aria-hidden="true">✓</span>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'en-pt') {
      bodyHtml = `
        <span class="badge badge-green quiz-type-badge">Translate to Brazilian Portuguese</span>
        <h1 class="quiz-prompt">“${escapeHtml(q.item.en)}”</h1>
        <p class="quiz-subprompt">${qz.zeroHint ? 'Zero-Hint Mode: phonetic clues hidden — rely on pure Portuguese recall!' : 'Choose the natural Brazilian Portuguese phrase.'}</p>
        <div class="quiz-options" role="group" aria-label="Portuguese answer choices">
          ${q.options.map((opt) => {
            const isSel = qz.selectedOptionId === opt.id;
            let cls = 'quiz-option';
            if (qz.checked) {
              if (opt.id === q.item.id) cls += ' is-correct';
              else if (isSel) cls += ' is-wrong';
            } else if (isSel) {
              cls += ' is-selected';
            }
            return `
              <button type="button" class="${cls}" data-action="quiz-select-opt" data-opt-id="${escapeHtml(opt.id)}" ${qz.checked ? 'disabled' : ''}>
                <div>
                  <div lang="pt-BR">${escapeHtml(opt.pt)}</div>
                  ${!qz.zeroHint ? `<div class="quiz-option-phonetic">${escapeHtml(opt.phonetic)}</div>` : ''}
                </div>
                ${qz.checked && opt.id === q.item.id ? '<span aria-hidden="true">✓</span>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'build') {
      const placedTiles = qz.placedTileIds
        .map((tid) => q.tileBank.find((t) => t.id === tid))
        .filter(Boolean);

      bodyHtml = `
        <span class="badge badge-gold quiz-type-badge">Build the Phrase</span>
        <h1 class="quiz-prompt">“${escapeHtml(q.item.en)}”</h1>
        <p class="quiz-subprompt">Tap the Brazilian Portuguese words in the right order (one extra distractor is mixed in!).</p>

        <div class="tile-answer-zone" aria-label="Your assembled phrase">
          ${placedTiles.length
            ? placedTiles
                .map(
                  (t) => `
                <button type="button" class="word-tile is-placed" lang="pt-BR" data-action="quiz-remove-tile" data-tile-id="${escapeHtml(t.id)}" ${qz.checked ? 'disabled' : ''}>
                  ${escapeHtml(t.word)}
                </button>`
                )
                .join('')
            : '<span class="tile-placeholder">Tap words below to build your Portuguese sentence…</span>'}
        </div>

        <div class="tile-bank" aria-label="Word bank">
          ${q.tileBank
            .map((t) => {
              const used = qz.placedTileIds.includes(t.id);
              return `
                <button type="button" class="word-tile ${used ? 'is-used' : ''}" lang="pt-BR" data-action="quiz-add-tile" data-tile-id="${escapeHtml(t.id)}" ${used || qz.checked ? 'disabled' : ''}>
                  ${escapeHtml(t.word)}
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else {
      const hintWords = q.item.pt
        .split(' ')
        .map((w) => (w.length > 2 ? `${w.slice(0, 2)}${'_'.repeat(Math.min(4, w.length - 2))}` : w))
        .join(' ');
      bodyHtml = `
        <span class="badge badge-coral quiz-type-badge">Type in Portuguese</span>
        <h1 class="quiz-prompt">“${escapeHtml(q.item.en)}”</h1>
        <p class="quiz-subprompt">Type the Portuguese phrase below. Accents are encouraged (use the bar!) but gentle accent tolerance is enabled.</p>

        <div class="quiz-input-wrap">
          <label for="quiz-type-input" class="form-label" style="display:block;margin-bottom:6px;">Your Portuguese answer</label>
          <input
            type="text"
            id="quiz-type-input"
            class="text-input"
            lang="pt-BR"
            autocomplete="off"
            spellcheck="false"
            placeholder="Type in Brazilian Portuguese…"
            value="${escapeHtml(qz.typedValue)}"
            ${qz.checked ? 'disabled' : ''}
          >
          <div class="accent-bar" aria-label="Portuguese accent characters">
            ${CURRICULUM.ACCENT_CHARS.map(
              (ch) => `<button type="button" class="accent-key" data-action="insert-accent" data-char="${escapeHtml(ch)}" ${qz.checked ? 'disabled' : ''} aria-label="Insert ${ch}">${ch}</button>`
            ).join('')}
          </div>
        </div>

        ${!qz.zeroHint ? `
          <div style="margin-bottom: 16px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="quiz-toggle-hint" ${qz.checked ? 'disabled' : ''}>
              ${qz.showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            ${qz.showHint ? `<span class="phonetic-pill" style="margin-left:10px;">${escapeHtml(hintWords)} · (${escapeHtml(q.item.phonetic)})</span>` : ''}
          </div>
        ` : `<p class="section-sub" style="font-size:0.84rem;margin-bottom:14px;">Zero-Hint Recall Mode active — no letter or phonetic clues!</p>`}
      `;
    }

    const canCheck =
      !qz.checked &&
      ((q.type === 'listen-en' || q.type === 'en-pt')
        ? Boolean(qz.selectedOptionId)
        : q.type === 'build'
        ? qz.placedTileIds.length > 0
        : qz.typedValue.trim().length > 0);

    const feedbackHtml = qz.checked
      ? `
        <div class="quiz-feedback ${qz.isCorrect ? 'is-correct' : 'is-wrong'}" role="status">
          <strong>${qz.isCorrect ? (qz.combo >= 2 ? `✓ Muito bem! 🔥 ${qz.combo}x Combo!` : '✓ Muito bem! Correct!') : 'Not quite — here is the Brazilian phrasing:'}</strong>
          <div>
            <strong lang="pt-BR">${escapeHtml(q.item.pt)}</strong>
            <span style="font-family:var(--font-mono);font-size:0.84rem;"> (${escapeHtml(q.item.phonetic)})</span>
            — ${escapeHtml(q.item.en)}
          </div>
          <div style="font-size:0.86rem;">${escapeHtml(q.item.tip)}</div>
          <div class="audio-controls" style="margin-top:4px;">
            <button type="button" class="btn-audio" data-action="speak" data-text="${escapeHtml(q.item.pt)}">${audioIconSvg()} Hear Phrase</button>
            <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${escapeHtml(q.item.pt)}">🐢 Slow</button>
          </div>
        </div>
      `
      : '';

    return `
      <div class="back-bar">
        <button type="button" class="btn btn-secondary btn-sm" data-action="study-unit" data-unit-id="${escapeHtml(qz.unitId)}">
          ← Exit Quiz
        </button>
        <div class="filter-group">
          ${comboPillHtml}
          <button type="button" class="toggle-chip" data-action="quiz-toggle-zero-hint" aria-pressed="${qz.zeroHint ? 'true' : 'false'}">
            ${qz.zeroHint ? '🎯 Zero-Hint Recall: ON' : '🎯 Zero-Hint Mode'}
          </button>
          <span class="badge badge-neutral">${escapeHtml(qz.unitTitle)}</span>
        </div>
      </div>

      <section class="quiz-shell" aria-label="Unit quiz">
        <div class="quiz-progress-row">
          <div class="quiz-track" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${qz.questions.length}" aria-valuenow="${qz.index + (qz.checked ? 1 : 0)}">
            <div class="quiz-fill" style="width:${progressPct}%"></div>
          </div>
          <span class="quiz-step-text">Question ${qz.index + 1} / ${qz.questions.length}</span>
        </div>

        ${bodyHtml}
        ${feedbackHtml}

        <div class="quiz-footer">
          <span style="font-size:0.86rem;font-weight:700;color:var(--ink-muted);">Score so far: ${qz.correctCount}/${qz.index + (qz.checked ? 1 : 0)}</span>
          ${!qz.checked
            ? `<button type="button" class="btn btn-primary" data-action="quiz-check" ${canCheck ? '' : 'disabled'}>Check Answer</button>`
            : `<button type="button" class="btn btn-primary" data-action="quiz-next">${qz.index + 1 < qz.questions.length ? 'Next Question →' : 'Finish Quiz →'}</button>`}
        </div>
      </section>
    `;
  }

  function checkQuizAnswer() {
    const qz = ui.quiz;
    if (!qz || qz.checked) return;
    const q = qz.questions[qz.index];
    let correct = false;

    if (q.type === 'listen-en' || q.type === 'en-pt') {
      correct = qz.selectedOptionId === q.item.id;
    } else if (q.type === 'build') {
      const built = qz.placedTileIds
        .map((id) => q.tileBank.find((t) => t.id === id)?.word || '')
        .join(' ');
      correct = Audio.normalizePt(built) === Audio.normalizePt(q.expectedTokens.join(' '));
    } else {
      const expected = Audio.normalizePt(q.item.pt);
      const actual = Audio.normalizePt(qz.typedValue);
      correct = actual.length > 0 && actual === expected;
    }

    qz.checked = true;
    qz.isCorrect = correct;

    if (correct) {
      qz.correctCount += 1;
      qz.combo += 1;
      qz.bestCombo = Math.max(qz.bestCombo, qz.combo);
      if (typeof Storage.recordCombo === 'function') {
        Storage.recordCombo(qz.combo);
      }
      if (qz.combo >= 2) {
        playSfx('playCombo', qz.combo);
      } else {
        playSfx('playCorrect');
      }
    } else {
      qz.combo = 0;
      playSfx('playWrong');
      if (!qz.missedItems.some((m) => m.id === q.item.id)) {
        qz.missedItems.push(q.item);
      }
    }

    Storage.recordQuizItemResult(q.item.id, correct);
    Audio.speak(q.item.pt);
    announce(correct ? 'Correct!' : `Incorrect. The answer is ${q.item.pt}`);
    render();
    updateChrome();
  }

  function nextQuizQuestion() {
    const qz = ui.quiz;
    if (!qz) return;
    if (qz.index + 1 < qz.questions.length) {
      qz.index += 1;
      qz.checked = false;
      qz.isCorrect = false;
      qz.selectedOptionId = null;
      qz.placedTileIds = [];
      qz.typedValue = '';
      qz.showHint = false;
      render();
      const nextQ = qz.questions[qz.index];
      if (nextQ.type === 'listen-en') {
        setTimeout(() => Audio.speak(nextQ.item.pt), 240);
      } else if (nextQ.type === 'type') {
        const inp = document.getElementById('quiz-type-input');
        if (inp) inp.focus();
      }
    } else {
      qz.summary = Storage.recordUnitQuiz(qz.unitId, qz.correctCount, qz.questions.length);
      if (typeof Storage.completeQuestStep === 'function') {
        Storage.completeQuestStep('speakDone');
      }
      qz.finished = true;
      playSfx('playCelebration');
      showToast(`Quiz complete! +${qz.summary.earned} XP`);
      render();
      updateChrome();
    }
  }

  /* =========================================================
     VIEW 5: INTERACTIVE DIALOGUES (+ STREET BRAZIL TOGGLE)
     ========================================================= */
  function renderDialoguesView() {
    const state = Storage.getState();
    const dlg = CURRICULUM.DIALOGUES.find((d) => d.id === ui.activeDialogueId) || CURRICULUM.DIALOGUES[0];
    const visibleLines = dlg.lines.slice(0, ui.dialogueStep);
    const nextLine = dlg.lines[ui.dialogueStep];
    const isComplete = ui.dialogueStep >= dlg.lines.length;

    const tabsHtml = CURRICULUM.DIALOGUES.map((d) => {
      const active = d.id === dlg.id;
      const done = Boolean(state.completedDialogues[d.id]);
      return `
        <button type="button" class="dialogue-tab ${active ? 'is-active' : ''}" data-action="select-dialogue" data-dialogue-id="${escapeHtml(d.id)}" aria-pressed="${active ? 'true' : 'false'}">
          <span style="font-size:1.5rem;" aria-hidden="true">${d.icon}</span>
          <div>
            <div style="font-weight:800;font-size:0.96rem;color:var(--ink);">${escapeHtml(d.title)}</div>
            <div style="font-size:0.8rem;color:var(--ink-muted);">${done ? '✓ Completed' : escapeHtml(d.ptTitle)}</div>
          </div>
        </button>
      `;
    }).join('');

    const bubblesHtml = visibleLines.map((line) => {
      const streetForm = ui.dialogueShowStreet ? getStreetEquivalentForText(line.pt) : '';
      return `
        <div class="chat-bubble role-${line.role}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span class="chat-speaker">${escapeHtml(line.speaker)}</span>
            <div class="audio-controls">
              <button type="button" class="btn-audio" style="min-height:36px;padding:4px 10px;font-size:0.78rem;" data-action="speak" data-text="${escapeHtml(line.pt)}" aria-label="Listen to ${escapeHtml(line.speaker)}">
                ${audioIconSvg()} Play
              </button>
              <button type="button" class="btn-audio btn-audio-slow" style="min-height:36px;padding:4px 10px;font-size:0.78rem;" data-action="speak-slow" data-text="${escapeHtml(line.pt)}" aria-label="Listen slowly to ${escapeHtml(line.speaker)}">
                🐢
              </button>
            </div>
          </div>
          <div class="chat-pt" lang="pt-BR">${escapeHtml(line.pt)}</div>
          ${streetForm ? `
            <div class="dialogue-street-line">
              <span class="street-pill">🇧🇷 Street Spoken: <strong lang="pt-BR">${escapeHtml(streetForm)}</strong></span>
              <button type="button" class="btn-audio" style="min-height:32px;padding:2px 9px;font-size:0.75rem;" data-action="speak" data-text="${escapeHtml(streetForm)}" aria-label="Hear Street Spoken form">
                ${audioIconSvg()}
              </button>
            </div>
          ` : ''}
          <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--teal-ink);">${escapeHtml(line.phonetic)}</div>
          ${ui.dialogueShowEn ? `<div class="chat-en">${escapeHtml(line.en)}</div>` : ''}
        </div>
      `;
    }).join('');

    let actionAreaHtml = '';
    if (isComplete) {
      actionAreaHtml = `
        <div class="quiz-feedback is-correct" style="margin-top:16px;">
          <strong>✓ Conversa concluída! (Conversation complete!)</strong>
          <span>Try hiding English translations and toggling Street Spoken forms to train real Brazilian rhythm.</span>
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-primary btn-sm" data-action="dialogue-restart">Replay Scenario</button>
          </div>
        </div>
      `;
    } else if (nextLine && nextLine.choices) {
      actionAreaHtml = `
        <div class="dialogue-choice-box">
          <div style="font-weight:800;margin-bottom:8px;color:var(--gold-ink);">Your Turn! Choose the best reply in Brazilian Portuguese:</div>
          <div class="quiz-options" style="margin-bottom:8px;">
            ${nextLine.choices
              .map(
                (ch, cIdx) => `
              <button type="button" class="quiz-option ${ui.dialogueWrongChoice === cIdx ? 'is-wrong' : ''}" data-action="dialogue-choose" data-choice-idx="${cIdx}">
                <div>
                  <div lang="pt-BR">${escapeHtml(ch.pt)}</div>
                  ${ui.dialogueShowEn ? `<div style="font-size:0.82rem;font-weight:600;color:var(--ink-muted);">${escapeHtml(ch.en)}</div>` : ''}
                </div>
              </button>`
              )
              .join('')}
          </div>
          ${ui.dialogueWrongChoice !== null ? '<p style="font-size:0.86rem;font-weight:700;color:var(--coral-ink);">Almost! That reply doesn\'t match this moment — try the other phrase.</p>' : ''}
        </div>
      `;
    } else {
      actionAreaHtml = `
        <div style="display:flex;justify-content:flex-end;margin-top:12px;">
          <button type="button" class="btn btn-primary" data-action="dialogue-next">
            Next Line (${ui.dialogueStep}/${dlg.lines.length}) →
          </button>
        </div>
      `;
    }

    return `
      ${FB.ChatUI ? '' : `
      <div class="section-header">
        <div>
          <h1>Interactive Real-Life Dialogues</h1>
          <p class="section-sub">Practice realistic everyday Brazilian conversations step-by-step with native audio and reply choices.</p>
        </div>
      </div>`}

      <div class="dialogue-tabs" role="group" aria-label="Choose a conversation scenario">
        ${tabsHtml}
      </div>

      <section class="dialogue-stage" aria-label="${escapeHtml(dlg.title)}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--bg-subtle);">
          <div>
            <h2 style="font-size:1.3rem;">${dlg.icon} ${escapeHtml(dlg.title)}</h2>
            <p class="section-sub">${escapeHtml(dlg.setting)}</p>
          </div>
          <div class="filter-group">
            <button type="button" class="toggle-chip" data-action="dialogue-toggle-street" aria-pressed="${ui.dialogueShowStreet ? 'true' : 'false'}">
              ${ui.dialogueShowStreet ? '🇧🇷 Street Spoken: ON' : '🇧🇷 Show Street Spoken'}
            </button>
            <button type="button" class="toggle-chip" data-action="dialogue-toggle-en" aria-pressed="${ui.dialogueShowEn ? 'true' : 'false'}">
              ${ui.dialogueShowEn ? '👁 English Visible' : '🙈 English Hidden'}
            </button>
            <button type="button" class="btn btn-soft-teal btn-sm" data-action="dialogue-play-all">
              ${ui.dialoguePlayingAll ? '⏹ Stop Playback' : '▶ Play Revealed Lines'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="dialogue-restart">
              ↺ Restart
            </button>
          </div>
        </div>

        <div class="dialogue-chat">
          ${bubblesHtml}
        </div>

        ${actionAreaHtml}
      </section>
    `;
  }

  /* =========================================================
     VIEW 8: SEARCHABLE PHRASEBOOK (+ FILTERS, STREET, PIN, QUEUE)
     ========================================================= */
  function renderPhrasebookView() {
    const state = Storage.getState();
    const allVocab = getAllVocab();
    const customCount = (state.customCards || []).length;
    const pinnedCount = allVocab.filter((it) => Boolean(state.tutorPins && state.tutorPins[it.id])).length;
    const chunkCount = allVocab.filter((it) => isPowerChunkId(it.id)).length;
    const cognateCount = allVocab.filter((it) => isCognateItem(it)).length;
    const qNorm = Audio.normalizePt(ui.pbQuery);

    const filtered = allVocab.filter((item) => {
      if (ui.pbFilter === 'custom-tutor' && item.unitId !== 'custom-tutor') return false;
      if (ui.pbFilter === 'pinned' && !(state.tutorPins && state.tutorPins[item.id])) return false;
      if (ui.pbFilter === 'power-chunks' && !isPowerChunkId(item.id)) return false;
      if (ui.pbFilter === 'cognates' && !isCognateItem(item)) return false;
      if (ui.pbUnit !== 'all' && item.unitId !== ui.pbUnit) return false;
      if (ui.pbOnlyBookmarked && !state.bookmarks[item.id]) return false;
      if (!qNorm) return true;
      const hay = Audio.normalizePt(`${item.pt} ${item.en} ${item.phonetic} ${item.unitTitle}`);
      return hay.includes(qNorm);
    });

    const filterChips = [
      { id: 'all', label: `All (${allVocab.length})` },
      { id: 'custom-tutor', label: `👩‍🏫 My Tutor Notes (${customCount})` },
      { id: 'pinned', label: `📌 Pinned for Tutor (${pinnedCount})` },
      { id: 'power-chunks', label: `⚡ Power Chunks (${chunkCount})` },
      { id: 'cognates', label: `🔤 Cognate Bridges (${cognateCount})` }
    ];

    const chipsHtml = filterChips
      .map(
        (ch) => `
        <button
          type="button"
          class="filter-chip ${ui.pbFilter === ch.id ? 'is-active' : ''}"
          data-action="pb-filter"
          data-filter="${escapeHtml(ch.id)}"
          aria-pressed="${ui.pbFilter === ch.id ? 'true' : 'false'}"
        >${ch.label}</button>`
      )
      .join('');

    const now = Date.now();
    const rowsHtml = filtered.length
      ? filtered
          .map((item) => {
            const saved = Boolean(state.bookmarks[item.id]);
            const pinned = Boolean(state.tutorPins && state.tutorPins[item.id]);
            const isChunk = isPowerChunkId(item.id);
            const isCog = isCognateItem(item);
            const srsRec = state.srs && state.srs[item.id];
            const isQueuedDue = Boolean(srsRec && srsRec.nextReview <= now);
            const streetText = ui.pbShowStreet ? getStreetEquivalentForText(item.pt, item.id) : '';

            return `
              <article class="phrase-row">
                <div class="phrase-row-main">
                  <div class="phrase-row-pt" lang="pt-BR">${escapeHtml(item.pt)}</div>
                  <div class="phrase-row-en">${escapeHtml(item.en)}</div>
                  <div class="phrase-row-meta">
                    <span class="phonetic-pill">🗣 ${escapeHtml(item.phonetic)}</span>
                    ${streetText ? `<span class="street-pill">🇧🇷 Street: <strong lang="pt-BR">${escapeHtml(streetText)}</strong></span>` : ''}
                    ${isChunk ? '<span class="badge badge-gold">⚡ Power Chunk</span>' : ''}
                    ${isCog ? '<span class="badge badge-teal">🔤 Cognate</span>' : ''}
                    <span class="badge badge-neutral">${escapeHtml(item.unitIcon)} ${escapeHtml(item.unitTitle)}</span>
                  </div>
                </div>
                <div class="audio-controls">
                  <button type="button" class="btn-audio" data-action="speak" data-text="${escapeHtml(item.pt)}" aria-label="Listen to ${escapeHtml(item.pt)}">
                    ${audioIconSvg()} Listen
                  </button>
                  <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${escapeHtml(item.pt)}" aria-label="Listen slowly to ${escapeHtml(item.pt)}">
                    🐢 Slow
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm ${isQueuedDue ? 'btn-soft-green' : 'btn-secondary'}"
                    data-action="pb-queue-srs"
                    data-item-id="${escapeHtml(item.id)}"
                    title="${isQueuedDue ? 'Queued as due in SRS Flashcards' : 'Queue this phrase in SRS Flashcards'}"
                  >${isQueuedDue ? '✓ Due' : '🧠 Queue'}</button>
                  <button
                    type="button"
                    class="btn-icon-outline ${pinned ? 'is-bookmarked' : ''}"
                    data-action="toggle-pin"
                    data-item-id="${escapeHtml(item.id)}"
                    title="${pinned ? 'Pinned for next tutor class' : 'Pin for next tutor class'}"
                    aria-label="${pinned ? 'Unpin' : 'Pin'} ${escapeHtml(item.pt)} for tutor"
                    aria-pressed="${pinned ? 'true' : 'false'}"
                  >📌</button>
                  <button
                    type="button"
                    class="btn-icon-outline ${saved ? 'is-bookmarked' : ''}"
                    data-action="toggle-bookmark"
                    data-item-id="${escapeHtml(item.id)}"
                    aria-label="${saved ? 'Remove bookmark for' : 'Bookmark'} ${escapeHtml(item.pt)}"
                    aria-pressed="${saved ? 'true' : 'false'}"
                  >${starIconSvg(saved)}</button>
                </div>
              </article>
            `;
          })
          .join('')
      : `<div class="empty-state"><h2>No matching phrases</h2><p>Try a simpler keyword like "coffee", "obrigado", or "beach", or clear active filters.</p></div>`;

    return `
      <div class="section-header">
        <div>
          <h1>Brazilian Phrasebook</h1>
          <p class="section-sub">Search all ${allVocab.length} beginner phrases, filter Power Chunks or Cognates, compare Street vs. Textbook, pin items for your tutor, or queue cards into SRS.</p>
        </div>
      </div>

      <div class="toolbar-card" style="display:block;">
        <div class="search-bar-row">
          <div class="search-input-wrap">
            <label for="pb-search-input" class="sr-only">Search phrases in English or Portuguese</label>
            <input
              type="search"
              id="pb-search-input"
              class="text-input"
              placeholder="Search e.g. coffee, obrigado, beach, tudo bem, nao…"
              value="${escapeHtml(ui.pbQuery)}"
            >
          </div>

          <div class="filter-group">
            <label for="pb-unit-select" class="sr-only">Filter by unit</label>
            <select id="pb-unit-select" class="select-input" aria-label="Filter by unit">
              <option value="all" ${ui.pbUnit === 'all' ? 'selected' : ''}>All Units</option>
              ${CURRICULUM.UNITS.map(
                (u) => `<option value="${u.id}" ${ui.pbUnit === u.id ? 'selected' : ''}>Unit ${u.order}: ${escapeHtml(u.title)}</option>`
              ).join('')}
            </select>

            <button type="button" class="toggle-chip" data-action="pb-toggle-street" aria-pressed="${ui.pbShowStreet ? 'true' : 'false'}">
              🇧🇷 Street Forms
            </button>

            <button type="button" class="toggle-chip" data-action="pb-toggle-bookmarks" aria-pressed="${ui.pbOnlyBookmarked ? 'true' : 'false'}">
              ★ Bookmarked Only
            </button>
          </div>
        </div>

        <div class="chip-scroll" role="group" aria-label="Filter by category">
          ${chipsHtml}
        </div>

        <div style="font-size:0.84rem;font-weight:700;color:var(--ink-muted);">
          Showing ${filtered.length} of ${allVocab.length} phrases
        </div>
      </div>

      <div class="phrasebook-list">
        ${rowsHtml}
      </div>
    `;
  }

  /* =========================================================
     PLAYBOOK MODAL (7 LEARNING SCIENCE & HACKS CARDS)
     ========================================================= */
  function renderPlaybookModal() {
    const body = document.getElementById('playbook-modal-body');
    if (!body) return;
    const cards = (RESEARCH_PACK && RESEARCH_PACK.PLAYBOOK_CARDS) || [];

    body.innerHTML = `
      <p class="section-sub">Seven high-leverage cognitive shortcuts built directly into Fala Brasil for English speakers learning <strong lang="pt-BR">português brasileiro</strong> with a tutor.</p>
      <div class="playbook-grid">
        ${cards
          .map(
            (card) => `
          <article class="playbook-card">
            <span class="badge badge-teal">${escapeHtml(card.badge)}</span>
            <h3>${escapeHtml(card.title)}</h3>
            <p>${escapeHtml(card.summary)}</p>
            <div class="playbook-where"><strong>Try it:</strong> ${escapeHtml(card.where)}</div>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  }

  function openPlaybookModal() {
    const modal = document.getElementById('playbook-modal');
    if (!modal) return;
    ui.lastFocusBeforeModal = document.activeElement;
    renderPlaybookModal();
    modal.hidden = false;
    const closeBtn = document.getElementById('close-playbook-btn');
    if (closeBtn) closeBtn.focus();
  }

  function closePlaybookModal() {
    const modal = document.getElementById('playbook-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (ui.lastFocusBeforeModal && typeof ui.lastFocusBeforeModal.focus === 'function') {
      ui.lastFocusBeforeModal.focus();
    }
  }

  /* =========================================================
     SETTINGS MODAL (ACCESSIBLE WITH FOCUS MANAGEMENT)
     ========================================================= */
  function renderSettingsModal() {
    const state = Storage.getState();
    const voice = Audio.getVoiceInfo();
    const body = document.getElementById('settings-modal-body');
    if (!body) return;
    const sfxEnabled = state.preferences.sfxEnabled !== false;
    const fcMode = state.preferences.flashcardMode || 'standard';
    const freezes = typeof state.streakFreezes === 'number' ? state.streakFreezes : 1;

    body.innerHTML = `
      <div class="setting-row">
        <div>
          <label for="daily-goal-select" style="font-weight:800;display:block;">Daily XP Goal</label>
          <span style="font-size:0.84rem;color:var(--ink-muted);">Keep a comfortable daily rhythm</span>
        </div>
        <select id="daily-goal-select" class="select-input">
          <option value="30" ${state.dailyGoal === 30 ? 'selected' : ''}>30 XP / day (Casual)</option>
          <option value="50" ${state.dailyGoal === 50 ? 'selected' : ''}>50 XP / day (Steady)</option>
          <option value="100" ${state.dailyGoal === 100 ? 'selected' : ''}>100 XP / day (Intensive)</option>
        </select>
      </div>

      <div class="setting-row">
        <div>
          <div style="font-weight:800;">Sound Effects (Chimes &amp; Combos)</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Gentle Web Audio synth chimes on correct answers, combos, and celebrations.</div>
        </div>
        <button type="button" class="toggle-chip" data-action="settings-toggle-sfx" aria-pressed="${sfxEnabled ? 'true' : 'false'}">
          ${sfxEnabled ? 'On 🔔' : 'Muted 🔕'}
        </button>
      </div>

      <div class="setting-row">
        <div>
          <label for="fc-default-mode-select" style="font-weight:800;display:block;">Flashcard Default Mode</label>
          <span style="font-size:0.84rem;color:var(--ink-muted);">Choose how flashcard decks start by default</span>
        </div>
        <select id="fc-default-mode-select" class="select-input">
          <option value="standard" ${fcMode === 'standard' ? 'selected' : ''}>🃏 Standard 3D Flip</option>
          <option value="audio-first" ${fcMode === 'audio-first' ? 'selected' : ''}>👂 Audio-First (Ear Decoding)</option>
          <option value="cloze" ${fcMode === 'cloze' ? 'selected' : ''}>🧩 Context Cloze</option>
        </select>
      </div>

      <div class="setting-row">
        <div>
          <div style="font-weight:800;">🧊 Streak Freeze Buffer</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Earn +1 Freeze every 3-day streak milestone (max 2) to protect against a 1-day miss.</div>
        </div>
        <span class="freeze-pill">🧊 ${freezes} / 2 ready</span>
      </div>

      <div class="setting-row" style="flex-direction:column;align-items:stretch;gap:10px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-weight:800;">🔊 Brazilian Portuguese Voice Quality</div>
            <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">
              Active: <strong>${escapeHtml(voice.label)}</strong>
              ${voice.quality === 'studio'
                ? '<span class="badge badge-green" style="margin-left:6px;">★ Studio / Cloud</span>'
                : voice.quality === 'enhanced'
                ? '<span class="badge badge-teal" style="margin-left:6px;">Enhanced</span>'
                : '<span class="badge badge-coral" style="margin-left:6px;">Basic Compact Voice</span>'}
            </div>
          </div>
          <button type="button" class="btn btn-soft-teal btn-sm" data-action="speak" data-text="Oi! Tudo bem? Normalmente eu gosto muito de pão de queijo e café!">
            Test Voice 🔊
          </button>
        </div>

        ${(() => {
          const voices = typeof Audio.getAvailablePortugueseVoices === 'function' ? Audio.getAvailablePortugueseVoices() : [];
          const storedName = typeof Audio.getStoredVoiceName === 'function' ? Audio.getStoredVoiceName() : '';
          const hasGemini = Boolean((() => { try { return root.localStorage.getItem('fala_brasil_gemini_key_v1'); } catch (_e) { return ''; } })());
          const neuralOn = typeof Audio.isNeuralTtsEnabled === 'function' && Audio.isNeuralTtsEnabled();
          return `
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <label for="voice-picker-select" class="form-label">Browser Voice:</label>
              <select id="voice-picker-select" class="select-input" style="flex:1;min-width:210px;">
                <option value="" ${!storedName ? 'selected' : ''}>Auto-Pick Highest Quality (${voices[0] ? `${escapeHtml(voices[0].name)} · ${escapeHtml(voices[0].tier)}` : 'Default'})</option>
                ${voices.map((v) => `<option value="${escapeHtml(v.name)}" ${storedName === v.name ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(v.lang)} · ${escapeHtml(v.tier)})</option>`).join('')}
              </select>
            </div>
            <div style="background:var(--surface-warm);border:1px solid var(--border);border-radius:12px;padding:11px 13px;font-size:0.8rem;color:var(--ink-muted);">
              <strong>Want a human-grade Brazilian voice?</strong><br>
              1. <strong>Free on Chrome:</strong> Auto-picks <em>Google português do Brasil</em> (much warmer than basic macOS Luciana).<br>
              2. <strong>Free on Mac (offline!):</strong> Open <em>System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → Portuguese (Brazil)</em> and download <strong>Luciana (Premium)</strong> or <strong>Felipe (Enhanced)</strong>, then reload.<br>
              3. <strong>Studio Neural Voice (Gemini Aoede):</strong> ${hasGemini
                ? `<button type="button" class="toggle-chip" style="min-height:34px;padding:4px 10px;margin-top:6px;" data-action="settings-toggle-neural" aria-pressed="${neuralOn ? 'true' : 'false'}">${neuralOn ? '★ Studio Neural Voice ON' : 'Studio Neural Voice OFF'}</button>`
                : 'Add a free Gemini API key in <em>Conversar → Optional Live AI</em> to unlock hyper-natural neural Brazilian audio across the whole app!'}
            </div>
          `;
        })()}
      </div>

      <div class="setting-row">
        <div>
          <div style="font-weight:800;">Street Brazil Hints (Tô / Cê / Pra)</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Show casual spoken Brazilian equivalents alongside textbook phrases.</div>
        </div>
        <button type="button" class="toggle-chip" data-action="settings-toggle-street" aria-pressed="${state.preferences.streetBrazilHints ? 'true' : 'false'}">
          ${state.preferences.streetBrazilHints ? 'On 🇧🇷' : 'Off'}
        </button>
      </div>

      <div class="setting-row">
        <div>
          <div style="font-weight:800;">Backup &amp; Sync Progress (.json)</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Export XP, SRS schedule, homework, and custom tutor cards to move across browsers or devices.</div>
        </div>
        <div class="audio-controls">
          <button type="button" class="btn btn-secondary btn-sm" data-action="export-backup">Export</button>
          <label for="import-backup-file" class="btn btn-soft-teal btn-sm" style="cursor:pointer;">Import</label>
          <input type="file" id="import-backup-file" accept=".json,application/json" class="sr-only">
        </div>
      </div>

      <div class="setting-row">
        <div>
          <div style="font-weight:800;">📱 Offline PWA &amp; Phone Access</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);">
            Offline caching is enabled via Service Worker. To open on your phone over home Wi-Fi, run <code>node server.mjs --lan</code> in Terminal and open the Wi-Fi URL on your phone, then tap <em>Add to Home Screen</em>.
          </div>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
        <div>
          <div style="font-weight:800;color:var(--coral-ink);">Reset Local Progress</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Clears XP, streak, bookmarks, and review history.</div>
        </div>
        ${!ui.confirmReset
          ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="ask-reset">Reset Progress</button>`
          : `<div style="display:flex;gap:8px;">
               <button type="button" class="btn btn-secondary btn-sm" data-action="cancel-reset">Cancel</button>
               <button type="button" class="btn btn-danger-outline btn-sm" data-action="confirm-reset">Yes, Clear All</button>
             </div>`}
      </div>
    `;
  }

  function openSettingsModal() {
    const modal = document.getElementById('settings-modal');
    if (!modal) return;
    ui.lastFocusBeforeModal = document.activeElement;
    ui.confirmReset = false;
    renderSettingsModal();
    modal.hidden = false;
    const closeBtn = document.getElementById('close-settings-btn');
    if (closeBtn) closeBtn.focus();
  }

  function closeSettingsModal() {
    const modal = document.getElementById('settings-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    ui.confirmReset = false;
    if (ui.lastFocusBeforeModal && typeof ui.lastFocusBeforeModal.focus === 'function') {
      ui.lastFocusBeforeModal.focus();
    }
  }

  /* =========================================================
     MASTER RENDER
     ========================================================= */
  function render() {
    const main = document.getElementById('main-content');
    if (!main) return;
    const helpers = getActionHelpers();

    let html = '';
    if (ui.view === 'learn') html = renderLearnView();
    else if (ui.view === 'think' && FB.ThinkUI) html = FB.ThinkUI.renderThinkView();
    else if (ui.view === 'arcade' && FB.ArcadeUI) html = FB.ArcadeUI.renderArcadeView();
    else if (ui.view === 'fasttrack' && FB.FastTrackUI) html = FB.FastTrackUI.renderFastTrackView();
    else if (ui.view === 'homework' && FB.HomeworkUI) html = FB.HomeworkUI.renderHomeworkView();
    else if (ui.view === 'unit-study') html = renderUnitStudyView();
    else if (ui.view === 'unit-quiz') html = renderQuizView();
    else if (ui.view === 'flashcards' && FlashcardsUI) html = FlashcardsUI.renderFlashcardsView(helpers);
    else if (ui.view === 'dialogues') {
      if (FB.ChatUI) {
        const sub = FB.ChatUI.getSubView();
        const inner =
          sub === 'chat'
            ? FB.ChatUI.renderChatPanel()
            : sub === 'stories'
            ? FB.ChatUI.renderStoriesPanel()
            : renderDialoguesView();
        html = FB.ChatUI.renderConversarHeader() + inner;
      } else {
        html = renderDialoguesView();
      }
    }
    else if (ui.view === 'sounds' && SoundLabUI) html = SoundLabUI.renderSoundsView();
    else if (ui.view === 'grammar' && FB.GrammarUI) html = FB.GrammarUI.renderGrammarView();
    else if (ui.view === 'phrasebook') html = renderPhrasebookView();

    main.innerHTML = html;
  }

  /* =========================================================
     INTERACTION & EVENT DELEGATION
     ========================================================= */
  function playDialogueSequence(dlg, startIdx) {
    if (!ui.dialoguePlayingAll) return;
    if (startIdx >= ui.dialogueStep || startIdx >= dlg.lines.length) {
      ui.dialoguePlayingAll = false;
      render();
      return;
    }
    const line = dlg.lines[startIdx];
    Audio.speak(line.pt, {
      onEnd: () => {
        if (!ui.dialoguePlayingAll) return;
        ui.dialoguePlayTimer = setTimeout(() => {
          playDialogueSequence(dlg, startIdx + 1);
        }, 420);
      }
    });
  }

  function queuePhraseInSrs(itemId) {
    if (!itemId) return;
    const state = Storage.getState();
    const now = Date.now();
    const existing = state.srs[itemId];
    if (existing) {
      existing.nextReview = now;
    } else {
      state.srs[itemId] = {
        box: 0,
        ease: 2.5,
        intervalDays: 0,
        nextReview: now,
        reviews: 0,
        lapses: 0
      };
    }
    // Persist full state cleanly via Storage API without overwriting user drafts or altering reps/box
    Storage.updatePreference('streetBrazilHints', Boolean(state.preferences.streetBrazilHints));
  }

  function handleActionClick(btn) {
    const action = btn.dataset.action;
    if (!action) return;

    if (action === 'go-view') {
      setView(btn.dataset.target || 'learn');
      return;
    }

    if (action === 'open-arcade-tab') {
      if (FB.ArcadeUI && typeof FB.ArcadeUI.openTab === 'function') {
        FB.ArcadeUI.openTab(btn.dataset.arcTab || 'alchemist');
      }
      setView('arcade');
      return;
    }

    if (action === 'hero-hack-reveal') {
      ui.heroHackRevealed = true;
      const HERO_WORDS = ['normalmente', 'completamente', 'a oportunidade', 'a informação', 'organizar', 'incrível'];
      const spoken = HERO_WORDS[ui.heroHackIdx % HERO_WORDS.length];
      playSfx('playCorrect');
      Audio.speak(spoken);
      render();
      return;
    }

    if (action === 'hero-hack-next') {
      ui.heroHackIdx = (ui.heroHackIdx + 1) % 6;
      ui.heroHackRevealed = false;
      render();
      return;
    }

    if (action === 'open-fasttrack-mode') {
      const mode = btn.dataset.ftMode || 'hacks';
      setView('fasttrack', { mode });
      return;
    }

    if (action === 'open-playbook') {
      openPlaybookModal();
      return;
    }

    if (action === 'open-due-cards') {
      setView('flashcards', { filter: 'due' });
      return;
    }

    if (action === 'study-unit') {
      setView('unit-study', { unitId: btn.dataset.unitId });
      return;
    }

    if (action === 'quiz-unit') {
      startUnitQuiz(btn.dataset.unitId);
      return;
    }

    if (action === 'flashcards-unit') {
      setView('flashcards', { filter: btn.dataset.unitId });
      return;
    }

    if (action === 'open-dialogue') {
      ui.activeDialogueId = btn.dataset.dialogueId;
      ui.dialogueStep = 1;
      ui.dialogueWrongChoice = null;
      if (FB.ChatUI) FB.ChatUI.setSubView('dialogues');
      setView('dialogues');
      return;
    }

    if (action === 'open-chat') {
      if (FB.ChatUI) FB.ChatUI.setSubView('chat');
      setView('dialogues');
      return;
    }

    if (action === 'open-stories') {
      if (FB.ChatUI) FB.ChatUI.setSubView('stories');
      setView('dialogues');
      return;
    }

    if (action === 'speak') {
      speakWithFeedback(btn.dataset.text, btn, false);
      return;
    }

    if (action === 'speak-slow') {
      speakWithFeedback(btn.dataset.text, btn, true);
      return;
    }

    if (action === 'toggle-bookmark') {
      const saved = Storage.toggleBookmark(btn.dataset.itemId);
      showToast(saved ? 'Saved to Bookmarks ★' : 'Removed from Bookmarks');
      render();
      updateChrome();
      return;
    }

    if (action === 'toggle-pin') {
      if (typeof Storage.toggleTutorPin === 'function') {
        const pinned = Storage.toggleTutorPin(btn.dataset.itemId);
        showToast(pinned ? 'Pinned for next tutor class 📌' : 'Removed tutor pin');
        render();
        updateChrome();
      }
      return;
    }

    // Unit Study Ear-First actions
    if (action === 'toggle-ear-first-units') {
      const cur = Boolean(Storage.getState().preferences.earFirstUnits);
      Storage.updatePreference('earFirstUnits', !cur);
      ui.unitListened = {};
      ui.unitRevealed = {};
      showToast(!cur ? 'Ear-First Study On 👂' : 'Ear-First Study Off');
      render();
      return;
    }

    if (action === 'unit-listen' || action === 'unit-listen-slow') {
      const itemId = btn.dataset.itemId;
      if (itemId) ui.unitListened[itemId] = true;
      speakWithFeedback(btn.dataset.text, btn, action === 'unit-listen-slow');
      render();
      return;
    }

    if (action === 'unit-reveal') {
      const itemId = btn.dataset.itemId;
      if (itemId) {
        if (!ui.unitListened[itemId]) {
          const item = getAllVocab().find((it) => it.id === itemId);
          if (item) Audio.speak(item.pt);
          ui.unitListened[itemId] = true;
        }
        ui.unitRevealed[itemId] = true;
        playSfx('playFlip');
        render();
      }
      return;
    }

    // Quiz actions
    if (action === 'quiz-toggle-zero-hint' && ui.quiz) {
      ui.quiz.zeroHint = !ui.quiz.zeroHint;
      if (ui.quiz.zeroHint) ui.quiz.showHint = false;
      showToast(ui.quiz.zeroHint ? 'Zero-Hint Recall Mode On 🎯' : 'Hints enabled');
      render();
      return;
    }

    if (action === 'quiz-select-opt' && ui.quiz && !ui.quiz.checked) {
      ui.quiz.selectedOptionId = btn.dataset.optId;
      render();
      return;
    }

    if (action === 'quiz-add-tile' && ui.quiz && !ui.quiz.checked) {
      const tid = btn.dataset.tileId;
      if (!ui.quiz.placedTileIds.includes(tid)) {
        ui.quiz.placedTileIds.push(tid);
        render();
      }
      return;
    }

    if (action === 'quiz-remove-tile' && ui.quiz && !ui.quiz.checked) {
      const tid = btn.dataset.tileId;
      ui.quiz.placedTileIds = ui.quiz.placedTileIds.filter((id) => id !== tid);
      render();
      return;
    }

    if (action === 'insert-accent' && ui.quiz && !ui.quiz.checked) {
      const ch = btn.dataset.char || '';
      const inp = document.getElementById('quiz-type-input');
      if (inp) {
        const start = inp.selectionStart ?? ui.quiz.typedValue.length;
        const end = inp.selectionEnd ?? ui.quiz.typedValue.length;
        ui.quiz.typedValue = ui.quiz.typedValue.slice(0, start) + ch + ui.quiz.typedValue.slice(end);
        inp.value = ui.quiz.typedValue;
        inp.focus();
        inp.setSelectionRange(start + ch.length, start + ch.length);
        const checkBtn = document.querySelector('[data-action="quiz-check"]');
        if (checkBtn) checkBtn.disabled = ui.quiz.typedValue.trim().length === 0;
      }
      return;
    }

    if (action === 'quiz-toggle-hint' && ui.quiz) {
      ui.quiz.showHint = !ui.quiz.showHint;
      render();
      return;
    }

    if (action === 'quiz-check') {
      checkQuizAnswer();
      return;
    }

    if (action === 'quiz-next') {
      nextQuizQuestion();
      return;
    }

    // Dialogues actions
    if (action === 'select-dialogue') {
      stopBackgroundAudio();
      ui.activeDialogueId = btn.dataset.dialogueId;
      ui.dialogueStep = 1;
      ui.dialogueWrongChoice = null;
      render();
      return;
    }

    if (action === 'dialogue-toggle-en') {
      ui.dialogueShowEn = !ui.dialogueShowEn;
      render();
      return;
    }

    if (action === 'dialogue-toggle-street') {
      ui.dialogueShowStreet = !ui.dialogueShowStreet;
      render();
      return;
    }

    if (action === 'dialogue-restart') {
      stopBackgroundAudio();
      ui.dialogueStep = 1;
      ui.dialogueWrongChoice = null;
      render();
      return;
    }

    if (action === 'dialogue-next') {
      const dlg = CURRICULUM.DIALOGUES.find((d) => d.id === ui.activeDialogueId);
      if (dlg && ui.dialogueStep < dlg.lines.length) {
        ui.dialogueStep += 1;
        ui.dialogueWrongChoice = null;
        const latest = dlg.lines[ui.dialogueStep - 1];
        if (latest) Audio.speak(latest.pt);
        if (ui.dialogueStep >= dlg.lines.length) {
          const earned = Storage.recordDialogueComplete(dlg.id);
          if (typeof Storage.completeQuestStep === 'function') {
            Storage.completeQuestStep('speakDone');
          }
          playSfx('playCelebration');
          showToast(`Dialogue complete! +${earned} XP`);
          updateChrome();
        }
        render();
      }
      return;
    }

    if (action === 'dialogue-choose') {
      const dlg = CURRICULUM.DIALOGUES.find((d) => d.id === ui.activeDialogueId);
      const nextLine = dlg && dlg.lines[ui.dialogueStep];
      const idx = Number(btn.dataset.choiceIdx);
      if (nextLine && nextLine.choices && nextLine.choices[idx]) {
        if (nextLine.choices[idx].correct) {
          ui.dialogueStep += 1;
          ui.dialogueWrongChoice = null;
          playSfx('playCorrect');
          Audio.speak(nextLine.pt);
          if (ui.dialogueStep >= dlg.lines.length) {
            const earned = Storage.recordDialogueComplete(dlg.id);
            if (typeof Storage.completeQuestStep === 'function') {
              Storage.completeQuestStep('speakDone');
            }
            playSfx('playCelebration');
            showToast(`Dialogue complete! +${earned} XP`);
            updateChrome();
          }
        } else {
          ui.dialogueWrongChoice = idx;
          playSfx('playWrong');
        }
        render();
      }
      return;
    }

    if (action === 'dialogue-play-all') {
      const dlg = CURRICULUM.DIALOGUES.find((d) => d.id === ui.activeDialogueId);
      if (!dlg) return;
      if (ui.dialoguePlayingAll) {
        stopBackgroundAudio();
        render();
      } else {
        ui.dialoguePlayingAll = true;
        render();
        playDialogueSequence(dlg, 0);
      }
      return;
    }

    // Phrasebook actions
    if (action === 'pb-filter') {
      ui.pbFilter = btn.dataset.filter || 'all';
      render();
      return;
    }

    if (action === 'pb-toggle-bookmarks') {
      ui.pbOnlyBookmarked = !ui.pbOnlyBookmarked;
      render();
      return;
    }

    if (action === 'pb-toggle-street') {
      ui.pbShowStreet = !ui.pbShowStreet;
      render();
      return;
    }

    if (action === 'pb-queue-srs') {
      const itemId = btn.dataset.itemId;
      if (itemId) {
        queuePhraseInSrs(itemId);
        playSfx('playCorrect');
        showToast('Queued in SRS Flashcards 🧠');
        render();
        updateChrome();
      }
      return;
    }

    // Settings actions
    if (action === 'settings-toggle-sfx') {
      const cur = Storage.getState().preferences.sfxEnabled !== false;
      Storage.updatePreference('sfxEnabled', !cur);
      if (!cur) playSfx('playCorrect');
      renderSettingsModal();
      updateChrome();
      showToast(!cur ? 'Sound effects On 🔔' : 'Sound effects Muted 🔕');
      return;
    }

    if (action === 'settings-toggle-street') {
      const cur = Boolean(Storage.getState().preferences.streetBrazilHints);
      Storage.updatePreference('streetBrazilHints', !cur);
      renderSettingsModal();
      render();
      showToast(!cur ? 'Street Brazil hints On 🇧🇷' : 'Street Brazil hints Off');
      return;
    }

    if (action === 'settings-toggle-neural') {
      if (typeof Audio.isNeuralTtsEnabled === 'function' && typeof Audio.setNeuralTtsEnabled === 'function') {
        const next = !Audio.isNeuralTtsEnabled();
        Audio.setNeuralTtsEnabled(next);
        renderSettingsModal();
        showToast(next ? 'Studio Neural Brazilian Voice ON ★' : 'Using ranked Browser Voice');
      }
      return;
    }

    if (action === 'export-backup') {
      const json = Storage.exportBackupJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `fala-brasil-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Backup exported! 💾');
      return;
    }

    if (action === 'ask-reset') {
      ui.confirmReset = true;
      renderSettingsModal();
      return;
    }

    if (action === 'cancel-reset') {
      ui.confirmReset = false;
      renderSettingsModal();
      return;
    }

    if (action === 'confirm-reset') {
      Storage.resetAll();
      ui.confirmReset = false;
      if (FlashcardsUI) FlashcardsUI.buildDeck('all');
      closeSettingsModal();
      showToast('Progress reset cleanly');
      setView('learn');
    }
  }

  function handleModalKeydown(e, modal, closeFn) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeFn();
      return true;
    }
    if (e.key === 'Tab') {
      const focusables = modal.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([disabled])');
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return true;
    }
    return false;
  }

  function setupEvents() {
    const helpers = getActionHelpers();

    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        setView(btn.dataset.view || 'learn');
      });
    });

    // Topbar SFX & Playbook buttons
    document.getElementById('toggle-sfx-btn')?.addEventListener('click', () => {
      const cur = Storage.getState().preferences.sfxEnabled !== false;
      Storage.updatePreference('sfxEnabled', !cur);
      if (!cur) playSfx('playCorrect');
      updateChrome();
      showToast(!cur ? 'Sound effects On 🔔' : 'Sound effects Muted 🔕');
    });

    document.getElementById('open-playbook-btn')?.addEventListener('click', openPlaybookModal);
    document.getElementById('close-playbook-btn')?.addEventListener('click', closePlaybookModal);
    const playbookModal = document.getElementById('playbook-modal');
    playbookModal?.addEventListener('click', (e) => {
      if (e.target === playbookModal) closePlaybookModal();
    });

    // Settings modal controls
    document.getElementById('open-settings-btn')?.addEventListener('click', openSettingsModal);
    document.getElementById('close-settings-btn')?.addEventListener('click', closeSettingsModal);
    const settingsModal = document.getElementById('settings-modal');
    settingsModal?.addEventListener('click', (e) => {
      if (e.target === settingsModal) closeSettingsModal();
      const btn = e.target.closest('[data-action]');
      if (btn) handleActionClick(btn);
    });
    settingsModal?.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'daily-goal-select') {
        Storage.setDailyGoal(Number(e.target.value));
        updateChrome();
        showToast(`Daily goal set to ${e.target.value} XP`);
      } else if (e.target && e.target.id === 'voice-picker-select') {
        if (typeof Audio.setPreferredVoiceName === 'function') {
          Audio.setPreferredVoiceName(e.target.value);
          renderSettingsModal();
          Audio.speak('Oi! Tudo bem? Bem-vindo ao Fala Brasil!');
          showToast(e.target.value ? `Voice set to ${e.target.value}` : 'Voice set to Auto-Pick Best');
        }
      } else if (e.target && e.target.id === 'fc-default-mode-select') {
        Storage.updatePreference('flashcardMode', e.target.value || 'standard');
        showToast(`Default flashcard mode: ${e.target.value}`);
        if (ui.view === 'flashcards') render();
      } else if (e.target && e.target.id === 'import-backup-file') {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = Storage.importBackupJson(reader.result);
          if (res.ok) {
            closeSettingsModal();
            if (FlashcardsUI) FlashcardsUI.buildDeck();
            updateChrome();
            render();
            showToast('Backup imported cleanly! ✓');
          } else {
            showToast(res.error || 'Import failed');
          }
        };
        reader.readAsText(file);
      }
    });

    // Global delegated clicks inside main content
    const main = document.getElementById('main-content');
    main?.addEventListener('click', (e) => {
      const tkBtn = e.target.closest('[data-tk-action]');
      if (tkBtn && FB.ThinkUI) {
        FB.ThinkUI.handleClick(tkBtn, helpers);
        return;
      }
      const arcBtn = e.target.closest('[data-arc-action]');
      if (arcBtn && FB.ArcadeUI) {
        FB.ArcadeUI.handleClick(arcBtn, helpers);
        return;
      }
      const fcBtn = e.target.closest('[data-fc-action], [data-fc-filter]');
      if (fcBtn && FlashcardsUI) {
        FlashcardsUI.handleClick(fcBtn, helpers);
        return;
      }
      const slBtn = e.target.closest('[data-sl-action]');
      if (slBtn && SoundLabUI) {
        SoundLabUI.handleClick(slBtn, helpers);
        return;
      }
      const ftBtn = e.target.closest('[data-ft-action]');
      if (ftBtn && FB.FastTrackUI) {
        FB.FastTrackUI.handleClick(ftBtn, helpers);
        return;
      }
      const chBtn = e.target.closest('[data-ch-action]');
      if (chBtn && FB.ChatUI) {
        FB.ChatUI.handleClick(chBtn, helpers);
        return;
      }
      const grBtn = e.target.closest('[data-gr-action]');
      if (grBtn && FB.GrammarUI) {
        FB.GrammarUI.handleClick(grBtn, helpers);
        return;
      }
      const hwBtn = e.target.closest('[data-hw-action]');
      if (hwBtn && FB.HomeworkUI) {
        FB.HomeworkUI.handleClick(hwBtn, helpers);
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (btn) handleActionClick(btn);
    });

    // Delegated inputs / selects inside main content
    main?.addEventListener('input', (e) => {
      const target = e.target;
      if (!target) return;
      if ((ui.view === 'fasttrack' || ui.view === 'arcade') && FB.FastTrackUI && typeof FB.FastTrackUI.handleInput === 'function') {
        if (FB.FastTrackUI.handleInput(target, helpers)) return;
      }
      if (FB.ChatUI && FB.ChatUI.handleInput(target)) return;
      if (FB.HomeworkUI && FB.HomeworkUI.handleInput(target)) return;
      if (target.id === 'quiz-type-input' && ui.quiz) {
        ui.quiz.typedValue = target.value;
        const checkBtn = main.querySelector('[data-action="quiz-check"]');
        if (checkBtn) checkBtn.disabled = target.value.trim().length === 0;
      } else if (target.id === 'pb-search-input') {
        ui.pbQuery = target.value;
        const pos = target.selectionStart;
        render();
        const fresh = document.getElementById('pb-search-input');
        if (fresh) {
          fresh.focus();
          if (typeof pos === 'number') fresh.setSelectionRange(pos, pos);
        }
      }
    });

    main?.addEventListener('change', (e) => {
      const target = e.target;
      if (!target) return;
      if (FlashcardsUI && FlashcardsUI.handleChange(target, helpers)) return;
      if (FB.FastTrackUI && FB.FastTrackUI.handleChange(target, helpers)) return;
      if (FB.HomeworkUI && FB.HomeworkUI.handleChange(target, helpers)) return;
      if (target.id === 'pb-unit-select') {
        ui.pbUnit = target.value || 'all';
        render();
      }
    });

    // Keyboard shortcuts (Escape for modals, Enter in quiz, Fast-Track & Flashcards delegation)
    document.addEventListener('keydown', (e) => {
      const openSettings = document.getElementById('settings-modal');
      if (openSettings && !openSettings.hidden) {
        handleModalKeydown(e, openSettings, closeSettingsModal);
        return;
      }

      const openPlaybook = document.getElementById('playbook-modal');
      if (openPlaybook && !openPlaybook.hidden) {
        handleModalKeydown(e, openPlaybook, closePlaybookModal);
        return;
      }

      const tag = (e.target && e.target.tagName) || '';
      const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (ui.view === 'unit-quiz' && ui.quiz && !ui.quiz.finished && e.key === 'Enter') {
        if (ui.quiz.checked) {
          e.preventDefault();
          nextQuizQuestion();
        } else if (inField && ui.quiz.typedValue.trim().length > 0) {
          e.preventDefault();
          checkQuizAnswer();
        }
        return;
      }

      if (ui.view === 'dialogues' && e.key === 'Enter' && e.target && e.target.id === 'ch-msg-input' && FB.ChatUI) {
        e.preventDefault();
        FB.ChatUI.sendChatMessage(e.target.value, helpers);
        return;
      }

      if (ui.view === 'homework' && e.key === 'Enter') {
        if (e.target && e.target.id === 'hw-food-input') {
          e.preventDefault();
          const b = document.querySelector('[data-hw-action="food-quiz-check"]:not([disabled])') || document.querySelector('[data-hw-action="food-quiz-next"]');
          if (b && FB.HomeworkUI) FB.HomeworkUI.handleClick(b, helpers);
        } else if (e.target && e.target.id === 'hw-cf-input') {
          e.preventDefault();
          const b = document.querySelector('[data-hw-action="cf-check"]');
          if (b && FB.HomeworkUI) FB.HomeworkUI.handleClick(b, helpers);
        }
        return;
      }

      if (ui.view === 'fasttrack' && FB.FastTrackUI && typeof FB.FastTrackUI.handleKeydown === 'function') {
        if (FB.FastTrackUI.handleKeydown(e, helpers)) return;
      }

      if (ui.view === 'flashcards' && FlashcardsUI && typeof FlashcardsUI.handleKeydown === 'function') {
        FlashcardsUI.handleKeydown(e, helpers);
      }
    });
  }

  function init() {
    const tipEl = document.getElementById('sidebar-daily-tip');
    if (tipEl) {
      const idx = new Date().getDate() % DAILY_TIPS.length;
      tipEl.innerHTML = DAILY_TIPS[idx];
    }
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    if (FlashcardsUI && typeof FlashcardsUI.configure === 'function') {
      FlashcardsUI.configure(getActionHelpers());
    }
    setupEvents();
    Storage.subscribe(updateChrome);
    if (FlashcardsUI && typeof FlashcardsUI.buildDeck === 'function') {
      FlashcardsUI.buildDeck();
    }
    render();
    updateChrome();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
