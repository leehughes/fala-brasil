(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { HOMEWORK, CURRICULUM, RESEARCH_PACK, Storage, Audio, SFX } = FB;

  const SER_FORMS = ['sou', 'é', 'somos', 'são'];
  const ESTAR_FORMS = ['estou', 'está', 'estamos', 'estão'];
  const PRONOUN_CHOICES = ['Eu', 'Ele', 'Ela', 'Nós', 'Eles', 'Elas'];

  const hwUi = {
    tab: 'ser-estar', // 'ser-estar' | 'pronouns' | 'food' | 'sentences' | 'about-dialogue' | 'custom-notes' | 'cognates'
    showRefCard: true,
    // Tutor-Prep Checklist & 1-Click Export state
    showTutorPrep: false,
    prepChecks: {
      bio: false,
      cody: false,
      notes: false,
      pins: false,
      weak: false
    },
    // Ser/Estar state
    activeWorksheetId: HOMEWORK.SER_ESTAR_WORKSHEETS[0].id, // or 'conjugation'
    seMode: 'guided', // 'guided' | 'type'
    seIdx: 0,
    seChosenVerb: null,
    seChosenForm: null,
    seTypedInputs: {},
    seTypedChecked: {},
    conjInputs: {}, // 'estar-Eu' / 'ser-Eu' -> value
    conjChecked: false,
    // Pronouns state
    prFilter: 'all',
    prPicked: {}, // id -> chosen pronoun
    // Food state
    foodSub: 'study', // 'study' | 'quiz' | 'qa'
    foodQuizOrder: [],
    foodQuizIdx: 0,
    foodQuizInput: '',
    foodQuizChecked: false,
    foodQuizCorrect: false,
    foodQuizScore: 0,
    qaFood: 'pão de queijo',
    qaDrink: 'café com leite',
    qaDislike: 'pimenta',
    qaMealPref: 'café da manhã',
    qaPancake: 'mel e frutas',
    // Crie Frases state
    cfCategory: 'all',
    cfActiveId: HOMEWORK.CRIE_FRASES_PROMPTS[0].id,
    cfInput: '',
    cfResult: null,
    cfShowSample: false,
    aboutName: '',
    aboutCountry: 'da Inglaterra',
    aboutCity: 'Londres',
    aboutHobby: 'música e viajar',
    aboutFood: 'pão de queijo e café',
    aboutFeeling: 'animado',
    // Custom tutor deck form state
    customPt: '',
    customEn: '',
    customPhonetic: '',
    customTip: '',
    bulkText: '',
    // Cognates & False Friends state
    cogInputs: {},
    cogChecked: {},
    ffSearch: '',
    ffFilter: 'all', // 'all' | 'unsolved' | 'solved'
    ffPicked: {}     // id -> optionIndex
  };

  function getBioGender() {
    const state = Storage.getState ? Storage.getState() : {};
    const drafts = (state && state.drafts) || {};
    return drafts.bioGender === 'f' ? 'f' : 'm';
  }

  function playSfx(kind) {
    if (!SFX) return;
    if (kind === 'correct' && typeof SFX.playCorrect === 'function') SFX.playCorrect();
    else if (kind === 'wrong' && typeof SFX.playWrong === 'function') SFX.playWrong();
    else if (kind === 'celebration' && typeof SFX.playCelebration === 'function') SFX.playCelebration();
  }

  function copyTextToClipboard(text, fallbackElId) {
    const val = String(text || '');
    if (!val) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(val).catch(() => {});
      return true;
    }
    if (fallbackElId) {
      const el = document.getElementById(fallbackElId);
      if (el && typeof el.select === 'function') {
        el.select();
        try {
          document.execCommand('copy');
        } catch (_err) {
          // ignore
        }
      }
    }
    return true;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function audioSvg() {
    return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  }

  function initFoodQuiz(dianaOnly = false) {
    const pool = dianaOnly
      ? HOMEWORK.TUTOR_FOODS.filter((f) => f.dianaNum).sort((a, b) => a.dianaNum - b.dianaNum)
      : HOMEWORK.TUTOR_FOODS.slice().sort(() => Math.random() - 0.5);
    hwUi.foodQuizOrder = pool.map((f) => f.id);
    hwUi.foodQuizIdx = 0;
    hwUi.foodQuizInput = '';
    hwUi.foodQuizChecked = false;
    hwUi.foodQuizCorrect = false;
    hwUi.foodQuizScore = 0;
  }

  function getHomeworkProgress() {
    const solved = Storage.getState().homeworkSolved || {};
    const totalSe = HOMEWORK.SER_ESTAR_WORKSHEETS.reduce((acc, w) => acc + w.items.length, 0);
    const doneSe = HOMEWORK.SER_ESTAR_WORKSHEETS.reduce(
      (acc, w) => acc + w.items.filter((it) => solved[it.id]).length,
      0
    );
    const donePr = HOMEWORK.PRONOUN_EXERCISES.filter((p) => solved[p.id]).length;
    const doneCf = HOMEWORK.CRIE_FRASES_PROMPTS.filter((c) => solved[c.id]).length;
    const ffList = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
    const doneFf = ffList.filter((item) => solved['ff-' + item.id]).length;
    return {
      totalSe,
      doneSe,
      totalPr: HOMEWORK.PRONOUN_EXERCISES.length,
      donePr,
      totalCf: HOMEWORK.CRIE_FRASES_PROMPTS.length,
      doneCf,
      totalFf: ffList.length,
      doneFf,
      totalAll: totalSe + HOMEWORK.PRONOUN_EXERCISES.length + HOMEWORK.CRIE_FRASES_PROMPTS.length,
      doneAll: doneSe + donePr + doneCf
    };
  }

  function resolvePinnedTutorItems() {
    const state = Storage.getState();
    const pins = state.tutorPins || {};
    const pinIds = Object.keys(pins).filter((id) => pins[id]);
    if (!pinIds.length) return [];
    const merged = Storage.getMergedItems(CURRICULUM.ALL_ITEMS);
    const byId = new Map();
    merged.forEach((item) => {
      byId.set(item.id, item);
    });
    return pinIds
      .map((id) => byId.get(id))
      .filter(Boolean);
  }

  function getWeakHomeworkSummaryItems() {
    const state = Storage.getState();
    const solved = state.homeworkSolved || {};
    const weakMap = (state.fasttrack && state.fasttrack.weakIds) || {};
    const merged = Storage.getMergedItems(CURRICULUM.ALL_ITEMS);
    const byId = new Map();
    merged.forEach((item) => byId.set(item.id, item));

    const weakFasttrack = Object.keys(weakMap)
      .filter((id) => weakMap[id] > 0 && byId.has(id))
      .sort((a, b) => (weakMap[b] || 0) - (weakMap[a] || 0))
      .slice(0, 6)
      .map((id) => {
        const it = byId.get(id);
        return `${it.pt} (${it.en}) [misses: ${weakMap[id]}]`;
      });

    const unsolvedSe = [];
    HOMEWORK.SER_ESTAR_WORKSHEETS.forEach((ws) => {
      ws.items.forEach((it) => {
        if (!solved[it.id] && unsolvedSe.length < 5) {
          unsolvedSe.push(`${it.before} ___ ${it.after} (${it.answers[0]})`);
        }
      });
    });

    const ffList = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
    const unsolvedFf = ffList
      .filter((item) => !solved['ff-' + item.id])
      .slice(0, 4)
      .map((item) => `${item.pt} = ${item.realMeaning} (not ${item.looksLike})`);

    return { weakFasttrack, unsolvedSe, unsolvedFf };
  }

  function buildTutorPrepExportText() {
    const state = Storage.getState();
    const drafts = state.drafts || {};
    const customCards = state.customCards || [];
    const pinnedItems = resolvePinnedTutorItems();
    const weak = getWeakHomeworkSummaryItems();

    const bio = (drafts.bioText || '').trim() || buildGeneratedBio();
    const cody = (drafts.codyKelly || '').trim() || defaultCodyKelly();

    const lines = [
      '=== FALA BRASIL · PRE-CLASS TUTOR PREP ===',
      '',
      '1) ABOUT ME (Fale sobre você)',
      bio,
      '',
      '2) CODY & KELLY DIALOGUE',
      cody,
      '',
      `3) MY TUTOR NOTES / CUSTOM CARDS (${customCards.length})`,
      customCards.length
        ? customCards.map((c) => `- ${c.pt} = ${c.en}${c.tip ? ` (${c.tip})` : ''}`).join('\n')
        : '- (No custom cards added yet)',
      '',
      `4) PINNED PHRASEBOOK ITEMS (${pinnedItems.length})`,
      pinnedItems.length
        ? pinnedItems.map((p) => `- ${p.pt} — ${p.en}`).join('\n')
        : '- (No pinned items yet — pin phrases with 📌 in Phrasebook or Units)',
      '',
      '5) WEAK SPOTS & HOMEWORK TO REVIEW IN CLASS'
    ];

    if (weak.weakFasttrack.length) {
      lines.push('• Fast-Track / SRS Weak Phrases:');
      weak.weakFasttrack.forEach((w) => lines.push(`  - ${w}`));
    }
    if (weak.unsolvedSe.length) {
      lines.push('• Ser/Estar Blanks Still To Finish:');
      weak.unsolvedSe.forEach((s) => lines.push(`  - ${s}`));
    }
    if (weak.unsolvedFf.length) {
      lines.push('• False Friends Watchlist:');
      weak.unsolvedFf.forEach((f) => lines.push(`  - ${f}`));
    }
    if (!weak.weakFasttrack.length && !weak.unsolvedSe.length && !weak.unsolvedFf.length) {
      lines.push('- All tracked homework & weak spots cleared!');
    }

    return lines.join('\n');
  }

  function renderTutorPrepPanel() {
    const state = Storage.getState();
    const customCount = (state.customCards || []).length;
    const pinnedItems = resolvePinnedTutorItems();
    const weak = getWeakHomeworkSummaryItems();
    const weakTotal = weak.weakFasttrack.length + weak.unsolvedSe.length;
    const checkItems = [
      { key: 'bio', label: 'Self-intro (Fale sobre você) ready', tab: 'about-dialogue' },
      { key: 'cody', label: 'Cody & Kelly dialogue practiced', tab: 'about-dialogue' },
      { key: 'notes', label: `Custom tutor notes updated (${customCount})`, tab: 'custom-notes' },
      { key: 'pins', label: `Pinned phrasebook items reviewed (${pinnedItems.length})`, tab: null },
      { key: 'weak', label: `Weak homework & false friends checked (${weakTotal} items)`, tab: 'cognates' }
    ];
    const doneChecks = checkItems.filter((c) => Boolean(hwUi.prepChecks[c.key])).length;

    if (!hwUi.showTutorPrep) {
      return `
        <div class="hw-ref-collapsed" aria-label="Tutor-Prep Checklist and 1-Click Export">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="badge badge-teal">📋 Pre-Class Prep · ${doneChecks}/${checkItems.length}</span>
            <span style="font-size:0.86rem;color:var(--ink-muted);">
              Bio + Cody/Kelly + ${customCount} Notes + ${pinnedItems.length} Pinned + ${weakTotal} Weak items
            </span>
          </div>
          <div class="audio-controls">
            <button type="button" class="btn btn-primary btn-sm" data-hw-action="prep-copy">📋 1-Click Tutor Export</button>
            <button type="button" class="btn btn-secondary btn-sm" data-hw-action="prep-toggle">Checklist &amp; Preview ▾</button>
          </div>
        </div>
      `;
    }

    const exportText = buildTutorPrepExportText();
    return `
      <section class="hw-ref-card" aria-label="Instant Tutor-Prep Checklist and Export">
        <div class="hw-ref-head" style="margin-bottom:14px;">
          <div>
            <span class="badge badge-teal">Pre-Class Readiness · ${doneChecks}/${checkItems.length} Checked</span>
            <h2 style="margin-top:6px;">Tutor-Prep Checklist &amp; 1-Click Export</h2>
            <p class="section-sub">Check off your prep and copy one formatted summary (Bio, Cody/Kelly, Custom Notes, Pinned Phrasebook, and Weak Homework) for your tutor.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-hw-action="prep-toggle">Collapse ▴</button>
        </div>

        <div class="hw-ref-grid">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${checkItems
              .map((c) => {
                const isChecked = Boolean(hwUi.prepChecks[c.key]);
                return `
                  <div class="hw-row-card ${isChecked ? 'is-ok' : ''}" style="padding:10px 12px;">
                    <button type="button" class="mini-check-btn ${isChecked ? 'is-correct' : ''}" style="flex:1;display:flex;align-items:center;gap:8px;" data-hw-action="prep-check" data-prep-key="${esc(c.key)}" aria-pressed="${isChecked ? 'true' : 'false'}">
                      <span>${isChecked ? '☑' : '☐'}</span>
                      <span>${esc(c.label)}</span>
                    </button>
                    ${c.tab ? `<button type="button" class="btn btn-secondary btn-sm" data-hw-action="tab" data-tab="${esc(c.tab)}">Open →</button>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <label for="hw-tutor-prep-export" class="form-label">Formatted Tutor Summary Preview</label>
            <textarea id="hw-tutor-prep-export" class="textarea-input" rows="8" readonly style="font-size:0.82rem;font-family:var(--font-mono);">${esc(exportText)}</textarea>
            <div class="audio-controls">
              <button type="button" class="btn btn-primary" data-hw-action="prep-copy">📋 Copy Full Tutor Summary (1-Click)</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* =========================================================
     SUB-TAB 1: SER vs ESTAR (2-DECISION METHOD + 47 BLANKS + CONJ)
     ========================================================= */
  function renderQuickRefCard() {
    if (!hwUi.showRefCard) {
      return `
        <div class="hw-ref-collapsed">
          <span><strong>Quick Reference:</strong> Two decisions — 1. SER vs. ESTAR → 2. Match person/thing</span>
          <button type="button" class="btn btn-secondary btn-sm" data-hw-action="toggle-ref">Show Cheat Sheet</button>
        </div>
      `;
    }

    return `
      <section class="hw-ref-card" aria-label="Ser or Estar Two-Decision Cheat Sheet">
        <div class="hw-ref-head">
          <div>
            <span class="badge badge-teal">Your Tutor's Quick Reference</span>
            <h2 style="margin-top:6px;">SER or ESTAR? Two decisions. Always in this order.</h2>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-hw-action="toggle-ref">Hide Sheet (Test Yourself)</button>
        </div>

        <div class="ser-estar-cols" style="margin:14px 0;">
          <div class="ser-box">
            <h3>1. SER = Who / what</h3>
            <p style="font-size:0.88rem;margin-bottom:8px;">Identity, profession, origin, lasting characteristics, fixed geography.</p>
            <div style="font-weight:800;" lang="pt-BR">Eu sou inglês. <span style="font-weight:500;color:var(--ink-muted);">(I am English.)</span></div>
          </div>
          <div class="estar-box">
            <h3>1. ESTAR = How / where</h3>
            <p style="font-size:0.88rem;margin-bottom:8px;">Feelings, temporary conditions, current locations of people &amp; objects.</p>
            <div style="font-weight:800;" lang="pt-BR">Eu estou cansado. <span style="font-weight:500;color:var(--ink-muted);">(I am tired.)</span></div>
          </div>
        </div>

        <div class="hw-ref-grid">
          <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.86rem;">
              <thead><tr><th>2. Who / What</th><th>SER</th><th>ESTAR</th></tr></thead>
              <tbody>
                <tr><td>Eu — I</td><td lang="pt-BR"><strong>sou</strong></td><td lang="pt-BR"><strong>estou</strong></td></tr>
                <tr><td>Ele / Ela / Você · One thing (O/A) · A gente</td><td lang="pt-BR"><strong>é</strong></td><td lang="pt-BR"><strong>está</strong></td></tr>
                <tr><td>Nós — We</td><td lang="pt-BR"><strong>somos</strong></td><td lang="pt-BR"><strong>estamos</strong></td></tr>
                <tr><td>Vocês / Eles / Elas · Multiple things (Os/As)</td><td lang="pt-BR"><strong>são</strong></td><td lang="pt-BR"><strong>estão</strong></td></tr>
              </tbody>
            </table>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <div style="background:var(--surface-warm);border:1px solid var(--border);border-radius:12px;padding:12px;">
              <div style="font-weight:800;font-size:0.86rem;margin-bottom:4px;">Adjective Endings: -o, -a, -os, -as</div>
              <div style="font-size:0.83rem;color:var(--ink-muted);">
                <strong lang="pt-BR">cansado</strong> (1 male) · <strong lang="pt-BR">cansada</strong> (1 female) · <strong lang="pt-BR">cansados</strong> (men / mixed) · <strong lang="pt-BR">cansadas</strong> (women only).<br>
                <em>Invariant:</em> <strong lang="pt-BR">com fome, com sede, com calor, com frio, com sono</strong> NEVER change!
              </div>
            </div>
            <div style="background:var(--green-soft);border-radius:12px;padding:12px;font-size:0.84rem;color:var(--green-ink);">
              <strong>Homework Shortcut:</strong> Hungry, thirsty, tired, sleepy, sick, late, hot/cold right now → <strong>ESTAR</strong>!<br>
              <span lang="pt-BR">Eu estou com sede. / O avião está atrasado.</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderConjugationDrill() {
    let correctCount = 0;
    const total = HOMEWORK.CONJUGATION_DRILL_ROWS.length * 2;

    const rowsHtml = HOMEWORK.CONJUGATION_DRILL_ROWS.map((row) => {
      const estarKey = `estar-${row.pronoun}`;
      const serKey = `ser-${row.pronoun}`;
      const eVal = hwUi.conjInputs[estarKey] || '';
      const sVal = hwUi.conjInputs[serKey] || '';

      const eOk = Audio.normalizePt(eVal) === Audio.normalizePt(row.estar);
      const sOk = Audio.normalizePt(sVal) === Audio.normalizePt(row.ser);
      if (hwUi.conjChecked && eOk) correctCount += 1;
      if (hwUi.conjChecked && sOk) correctCount += 1;

      return `
        <tr>
          <td lang="pt-BR" style="font-weight:800;">${esc(row.pronoun)}</td>
          <td>
            <label for="conj-${estarKey}" class="sr-only">ESTAR for ${esc(row.pronoun)}</label>
            <input
              type="text"
              id="conj-${estarKey}"
              aria-label="ESTAR for ${esc(row.pronoun)}"
              class="conj-input ${hwUi.conjChecked ? (eOk ? 'is-ok' : 'is-err') : ''}"
              data-hw-conj="${estarKey}"
              lang="pt-BR"
              autocomplete="off"
              spellcheck="false"
              placeholder="estar…"
              value="${esc(eVal)}"
            >
            ${hwUi.conjChecked && !eOk ? `<span class="conj-hint" lang="pt-BR">→ ${esc(row.estar)}</span>` : ''}
          </td>
          <td>
            <label for="conj-${serKey}" class="sr-only">SER for ${esc(row.pronoun)}</label>
            <input
              type="text"
              id="conj-${serKey}"
              aria-label="SER for ${esc(row.pronoun)}"
              class="conj-input ${hwUi.conjChecked ? (sOk ? 'is-ok' : 'is-err') : ''}"
              data-hw-conj="${serKey}"
              lang="pt-BR"
              autocomplete="off"
              spellcheck="false"
              placeholder="ser…"
              value="${esc(sVal)}"
            >
            ${hwUi.conjChecked && !sOk ? `<span class="conj-hint" lang="pt-BR">→ ${esc(row.ser)}</span>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="grammar-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <h2>Conjugate ESTAR &amp; SER in the Present (HW 4)</h2>
            <p class="section-sub">Fill every blank from memory just like your worksheet, then click Check Table! (Accents like <strong lang="pt-BR">é / está / são / estão</strong> are encouraged, and accent-tolerant matching works too.)</p>
          </div>
          ${hwUi.conjChecked ? `<span class="badge ${correctCount === total ? 'badge-green' : 'badge-gold'}">Score: ${correctCount} / ${total}</span>` : ''}
        </div>

        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Pronoun</th>
                <th>1) ESTAR (Presente)</th>
                <th>2) SER (Presente)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>

        <div class="audio-controls" style="margin-top:16px;">
          <button type="button" class="btn btn-primary" data-hw-action="conj-check">Check Table</button>
          <button type="button" class="btn btn-secondary" data-hw-action="conj-reveal">Show Answers</button>
          <button type="button" class="btn btn-secondary" data-hw-action="conj-clear">Clear &amp; Try Again</button>
        </div>
      </div>
    `;
  }

  function renderSerEstarTab() {
    const solved = Storage.getState().homeworkSolved || {};

    const wsTabs = [
      ...HOMEWORK.SER_ESTAR_WORKSHEETS.map((ws) => {
        const done = ws.items.filter((i) => solved[i.id]).length;
        return `
          <button type="button" class="filter-chip ${hwUi.activeWorksheetId === ws.id ? 'is-active' : ''}" data-hw-action="select-ws" data-ws-id="${esc(ws.id)}">
            ${esc(ws.title.split('·')[0].trim())} (${done}/${ws.items.length})
          </button>
        `;
      }),
      `<button type="button" class="filter-chip ${hwUi.activeWorksheetId === 'conjugation' ? 'is-active' : ''}" data-hw-action="select-ws" data-ws-id="conjugation">
        Conjugate SER &amp; ESTAR (HW 4)
      </button>`
    ].join('');

    if (hwUi.activeWorksheetId === 'conjugation') {
      return `
        ${renderQuickRefCard()}
        <div class="chip-scroll" role="group" aria-label="Select Ser and Estar worksheet">${wsTabs}</div>
        ${renderConjugationDrill()}
      `;
    }

    const ws =
      HOMEWORK.SER_ESTAR_WORKSHEETS.find((w) => w.id === hwUi.activeWorksheetId) ||
      HOMEWORK.SER_ESTAR_WORKSHEETS[0];

    let bodyHtml = '';

    if (hwUi.seMode === 'guided') {
      const idx = Math.max(0, Math.min(hwUi.seIdx, ws.items.length - 1));
      const item = ws.items[idx];
      const acceptedVerbs = [item.verb, ...(item.alsoAcceptVerb ? [item.alsoAcceptVerb] : [])];
      const verbCorrect = hwUi.seChosenVerb && acceptedVerbs.includes(hwUi.seChosenVerb);
      const validForms = [...item.answers, ...(item.alsoAcceptAnswers || [])];
      const formCorrect = hwUi.seChosenForm && validForms.includes(hwUi.seChosenForm);
      const fullSentence = `${item.before} ${item.answers[0]} ${item.after}`;

      const formOptions = hwUi.seChosenVerb === 'estar' ? ESTAR_FORMS : SER_FORMS;

      bodyHtml = `
        <div class="quiz-shell" style="max-width:100%;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <span class="badge badge-neutral">${esc(ws.title)} · Item ${esc(item.label)} (${idx + 1}/${ws.items.length})</span>
            <div style="display:flex;gap:8px;align-items:center;">
              ${solved[item.id] ? '<span class="badge badge-green">✓ Mastered</span>' : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-hw-action="se-prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
              <button type="button" class="btn btn-secondary btn-sm" data-hw-action="se-next" ${idx >= ws.items.length - 1 ? 'disabled' : ''}>Next →</button>
            </div>
          </div>

          <div class="hw-sentence-box">
            <div class="hw-sentence-pt" lang="pt-BR">
              ${esc(item.before)}
              <span class="hw-blank ${formCorrect ? 'is-filled' : ''}">${esc(hwUi.seChosenForm || '______')}</span>
              ${esc(item.after)}
            </div>
            <div class="hw-sentence-en">${esc(item.en)}</div>
            <div style="font-size:0.82rem;color:var(--ink-soft);margin-top:4px;">Subject: <strong>${esc(item.subject)}</strong></div>
          </div>

          <!-- DECISION 1 -->
          <div style="margin-top:18px;">
            <div class="hw-step-label">Decision 1: Is this Who/What (SER) or How/Where right now (ESTAR)?</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
              <button type="button" class="quiz-option ${hwUi.seChosenVerb === 'ser' ? (verbCorrect ? 'is-correct' : 'is-wrong') : ''}" data-hw-action="se-pick-verb" data-verb="ser">
                <span><strong>SER</strong> <small style="font-weight:600;color:var(--ink-muted);">(who / what / trait / origin)</small></span>
                ${hwUi.seChosenVerb === 'ser' ? (verbCorrect ? '✓' : '✗') : ''}
              </button>
              <button type="button" class="quiz-option ${hwUi.seChosenVerb === 'estar' ? (verbCorrect ? 'is-correct' : 'is-wrong') : ''}" data-hw-action="se-pick-verb" data-verb="estar">
                <span><strong>ESTAR</strong> <small style="font-weight:600;color:var(--ink-muted);">(how / where / state now)</small></span>
                ${hwUi.seChosenVerb === 'estar' ? (verbCorrect ? '✓' : '✗') : ''}
              </button>
            </div>
          </div>

          ${hwUi.seChosenVerb && !verbCorrect ? `
            <div class="quiz-feedback is-wrong" style="margin-top:14px;">
              <strong>Not ${hwUi.seChosenVerb.toUpperCase()} here!</strong>
              <span>Think: "${esc(item.en)}" — is that a permanent identity/trait (SER) or a current feeling/location (ESTAR)? Try the other verb!</span>
            </div>
          ` : ''}

          <!-- DECISION 2 -->
          ${verbCorrect ? `
            <div style="margin-top:18px;">
              <div class="hw-step-label">Decision 2: Match "${esc(item.subject)}" with the right ${hwUi.seChosenVerb.toUpperCase()} form:</div>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
                ${formOptions.map((f) => {
                  const isSel = hwUi.seChosenForm === f;
                  let cls = 'quiz-option';
                  if (isSel) cls += formCorrect ? ' is-correct' : ' is-wrong';
                  return `<button type="button" class="${cls}" style="justify-content:center;" lang="pt-BR" data-hw-action="se-pick-form" data-form="${esc(f)}">${esc(f)}</button>`;
                }).join('')}
              </div>
            </div>
          ` : ''}

          ${hwUi.seChosenForm ? `
            <div class="quiz-feedback ${formCorrect ? 'is-correct' : 'is-wrong'}" style="margin-top:16px;">
              <strong>${formCorrect ? '✓ Perfeito!' : `Close! Check who/what "${esc(item.subject)}" is:`}</strong>
              <span>${formCorrect ? esc(item.why) : `Match "${esc(item.subject)}" to the table: Eu, Ele/Ela/Você/1 thing, Nós, or Eles/Elas/Vocês/multiple things.`}</span>
              ${formCorrect ? `
                <div class="audio-controls" style="margin-top:6px;">
                  <button type="button" class="btn-audio" data-action="speak" data-text="${esc(fullSentence)}">${audioSvg()} Hear "${esc(fullSentence)}"</button>
                  <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${esc(fullSentence)}">🐢 Slow</button>
                  ${idx < ws.items.length - 1 ? `<button type="button" class="btn btn-primary btn-sm" data-hw-action="se-next">Next Sentence →</button>` : ''}
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;
    } else {
      // Full Worksheet Type Mode (just like their paper homework!)
      const rows = ws.items.map((item) => {
        const val = hwUi.seTypedInputs[item.id] || '';
        const checked = Boolean(hwUi.seTypedChecked[item.id]);
        const valid = [...item.answers, ...(item.alsoAcceptAnswers || [])];
        const ok = valid.some((ans) => Audio.normalizePt(ans) === Audio.normalizePt(val));
        const fullSentence = `${item.before} ${item.answers[0]} ${item.after}`;
        return `
          <div class="hw-row-card ${checked ? (ok ? 'is-ok' : 'is-err') : ''}">
            <div class="hw-row-main">
              <div style="font-size:0.98rem;font-weight:700;" lang="pt-BR">
                <span class="badge badge-neutral" style="margin-right:6px;">${esc(item.label)}</span>
                ${esc(item.before)}
                <label for="se-in-${esc(item.id)}" class="sr-only">Fill blank for ${esc(item.before)} ${esc(item.after)}</label>
                <input
                  type="text"
                  id="se-in-${esc(item.id)}"
                  aria-label="Fill blank ${esc(item.label)}: ${esc(item.before)} ___ ${esc(item.after)}"
                  class="inline-blank-input"
                  data-hw-se-input="${esc(item.id)}"
                  lang="pt-BR"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="___"
                  value="${esc(val)}"
                >
                ${esc(item.after)}
              </div>
              <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:4px;">${esc(item.en)}</div>
              ${checked ? `<div style="font-size:0.82rem;margin-top:6px;font-weight:600;color:${ok ? 'var(--green-ink)' : 'var(--coral-ink)'};">${ok ? '✓ ' : `→ ${esc(item.answers[0])}. `}${esc(item.why)}</div>` : ''}
            </div>
            <div class="audio-controls">
              <button type="button" class="btn btn-secondary btn-sm" data-hw-action="se-check-one" data-item-id="${esc(item.id)}">Check</button>
              <button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(fullSentence)}" aria-label="Listen to ${esc(fullSentence)}">${audioSvg()}</button>
            </div>
          </div>
        `;
      }).join('');

      bodyHtml = `
        <div class="grammar-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <div>
              <h2>${esc(ws.title)}</h2>
              <p class="section-sub">${esc(ws.subtitle)} · Type <strong lang="pt-BR">sou / é / somos / são</strong> or <strong lang="pt-BR">estou / está / estamos / estão</strong>.</p>
            </div>
            <div class="audio-controls">
              <button type="button" class="btn btn-primary btn-sm" data-hw-action="se-check-all">Check All Blanks</button>
              <button type="button" class="btn btn-secondary btn-sm" data-hw-action="se-clear-all">Clear</button>
            </div>
          </div>
          <div style="display:grid;gap:10px;">${rows}</div>
        </div>
      `;
    }

    return `
      ${renderQuickRefCard()}

      <div class="toolbar-card">
        <div class="chip-scroll" style="margin-bottom:0;" role="group" aria-label="Choose worksheet">${wsTabs}</div>
        <div class="filter-group">
          <button type="button" class="toggle-chip" data-hw-action="se-mode" data-mode="guided" aria-pressed="${hwUi.seMode === 'guided' ? 'true' : 'false'}">
            🎯 2-Step Guided
          </button>
          <button type="button" class="toggle-chip" data-hw-action="se-mode" data-mode="type" aria-pressed="${hwUi.seMode === 'type' ? 'true' : 'false'}">
            ✍️ Full Worksheet Fill
          </button>
        </div>
      </div>

      ${bodyHtml}
    `;
  }

  /* =========================================================
     SUB-TAB 2: PRONOMES PESSOAIS (19 TUTOR EXERCISES)
     ========================================================= */
  function renderPronounsTab() {
    const sets = ['all', ...Array.from(new Set(HOMEWORK.PRONOUN_EXERCISES.map((p) => p.set)))];
    const items = HOMEWORK.PRONOUN_EXERCISES.filter((p) => hwUi.prFilter === 'all' || p.set === hwUi.prFilter);

    const cardsHtml = items.map((item) => {
      const picked = hwUi.prPicked[item.id];
      const ok = picked === item.answer;
      return `
        <article class="phrase-card" style="gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="badge badge-neutral">${esc(item.set)}</span>
            ${picked ? `<span class="badge ${ok ? 'badge-green' : 'badge-coral'}">${ok ? '✓ Correct' : 'Try again'}</span>` : ''}
          </div>
          <div style="font-family:var(--font-display);font-size:1.15rem;font-weight:800;">${esc(item.prompt)}</div>
          <div style="font-size:0.86rem;color:var(--ink-muted);">${esc(item.sub)}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px;">
            ${PRONOUN_CHOICES.map((ch) => {
              let cls = 'mini-check-btn';
              if (picked === ch) cls += ok ? ' is-correct' : ' is-wrong';
              return `<button type="button" class="${cls}" style="text-align:center;font-weight:800;" lang="pt-BR" data-hw-action="pr-pick" data-pr-id="${esc(item.id)}" data-choice="${esc(ch)}">${esc(ch)}</button>`;
            }).join('')}
          </div>
          ${picked ? `
            <div style="font-size:0.84rem;padding:10px 12px;border-radius:10px;background:${ok ? 'var(--green-soft)' : 'var(--coral-soft)'};color:${ok ? 'var(--green-ink)' : 'var(--coral-ink)'};display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span>${ok ? `<strong>${esc(item.fullPt)}</strong> — ${esc(item.why)}` : `Not "${picked}" — check who is in the group (singular/plural, mixed gender = Eles, anyone + I = Nós)!`}</span>
              ${ok ? `<button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(item.fullPt)}" aria-label="Hear ${esc(item.fullPt)}">${audioSvg()}</button>` : ''}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <h2>Pronomes Pessoais (Personal Pronouns — From Your Tutor's Slide)</h2>
        <div class="ser-estar-cols" style="margin:12px 0 0;">
          <div class="ser-box">
            <h3>People Pronouns</h3>
            <ul class="point-list">
              <li><strong lang="pt-BR">Eu</strong> (I) · <strong lang="pt-BR">Você / Tu</strong> (You)</li>
              <li><strong lang="pt-BR">Ele</strong> (He) · <strong lang="pt-BR">Ela</strong> (She)</li>
              <li><strong lang="pt-BR">Nós</strong> (We — anyone + <em>Eu</em>!)</li>
              <li><strong lang="pt-BR">Eles</strong> (Men OR <strong>mixed group</strong> like <em>Pedro e Carla</em>!)</li>
              <li><strong lang="pt-BR">Elas</strong> (Women ONLY, like <em>Joana e Camila</em>)</li>
            </ul>
          </div>
          <div class="estar-box">
            <h3>Objects &amp; Animals (No "It"!)</h3>
            <ul class="point-list">
              <li><strong lang="pt-BR">O = ele</strong> (masculine singular): <em>O carro é branco. <strong>Ele</strong> é lindo.</em></li>
              <li><strong lang="pt-BR">A = ela</strong> (feminine singular): <em>A casa é branca. <strong>Ela</strong> é linda.</em></li>
              <li><strong lang="pt-BR">Os = eles</strong> (masc. plural) · <strong lang="pt-BR">As = elas</strong> (fem. plural)</li>
              <li><em>As casas são brancas. <strong>Elas</strong> são lindas.</em></li>
            </ul>
          </div>
        </div>
      </section>

      <div class="chip-scroll" role="group" aria-label="Filter pronoun exercises">
        ${sets.map((s) => `<button type="button" class="filter-chip ${hwUi.prFilter === s ? 'is-active' : ''}" data-hw-action="pr-filter" data-set="${esc(s)}">${s === 'all' ? `All (${HOMEWORK.PRONOUN_EXERCISES.length})` : esc(s)}</button>`).join('')}
      </div>

      <div class="phrase-cards-grid">${cardsHtml}</div>
    `;
  }

  /* =========================================================
     SUB-TAB 3: CAFÉ DA MANHÃ & COMIDAS (26 FOODS + QUIZ + Q&A)
     ========================================================= */
  function renderFoodTab() {
    const subTabs = `
      <div class="toolbar-card">
        <div class="filter-group">
          <button type="button" class="toggle-chip" data-hw-action="food-sub" data-sub="study" aria-pressed="${hwUi.foodSub === 'study' ? 'true' : 'false'}">
            🥐 Study All 26 Foods
          </button>
          <button type="button" class="toggle-chip" data-hw-action="food-sub" data-sub="quiz" aria-pressed="${hwUi.foodSub === 'quiz' ? 'true' : 'false'}">
            ✍️ Spelling Quiz &amp; Diana's List
          </button>
          <button type="button" class="toggle-chip" data-hw-action="food-sub" data-sub="qa" aria-pressed="${hwUi.foodSub === 'qa' ? 'true' : 'false'}">
            💬 Tutor Q&amp;A Builder
          </button>
        </div>
        <span class="badge badge-gold">Breakfast = Café da manhã · Snack = Café da tarde</span>
      </div>
    `;

    if (hwUi.foodSub === 'study') {
      const cards = HOMEWORK.TUTOR_FOODS.map((f) => `
        <article class="food-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:2rem;" aria-hidden="true">${f.icon}</span>
            ${f.dianaNum ? `<span class="badge badge-teal">Diana #${f.dianaNum}</span>` : `<span class="badge badge-neutral" lang="pt-BR">${esc(f.article)} …</span>`}
          </div>
          <div>
            <div style="font-family:var(--font-display);font-size:1.18rem;font-weight:800;" lang="pt-BR">
              <span style="color:var(--ink-soft);font-weight:600;">${esc(f.article)}</span> ${esc(f.pt)}
            </div>
            <div style="font-weight:700;color:var(--green-ink);font-size:0.92rem;">${esc(f.en)}</div>
            <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-muted);margin-top:3px;">${esc(f.phonetic)}</div>
          </div>
          <div class="audio-controls" style="margin-top:auto;">
            <button type="button" class="btn-audio" style="min-height:38px;padding:5px 11px;font-size:0.8rem;" data-action="speak" data-text="${esc(`${f.article} ${f.pt}`)}">${audioSvg()} Hear</button>
            <button type="button" class="btn-audio btn-audio-slow" style="min-height:38px;padding:5px 10px;font-size:0.8rem;" data-action="speak-slow" data-text="${esc(f.pt)}">🐢</button>
          </div>
        </article>
      `).join('');

      return `${subTabs}<div class="food-grid">${cards}</div>`;
    }

    if (hwUi.foodSub === 'quiz') {
      if (!hwUi.foodQuizOrder.length) initFoodQuiz(false);
      const finished = hwUi.foodQuizIdx >= hwUi.foodQuizOrder.length;

      if (finished) {
        return `
          ${subTabs}
          <div class="quiz-shell">
            <div class="quiz-result-card">
              <span class="badge badge-gold">Food Recall Complete!</span>
              <div class="quiz-result-score">${hwUi.foodQuizScore} / ${hwUi.foodQuizOrder.length}</div>
              <p class="section-sub" style="margin-bottom:20px;">You are ready to name every item on your tutor's picture worksheets!</p>
              <div class="hero-actions" style="justify-content:center;">
                <button type="button" class="btn btn-primary" data-hw-action="food-quiz-start" data-mode="all">Practice All 26 Again</button>
                <button type="button" class="btn btn-soft-teal" data-hw-action="food-quiz-start" data-mode="diana">Practice Diana's 13-Item List</button>
              </div>
            </div>
          </div>
        `;
      }

      const f = HOMEWORK.TUTOR_FOODS.find((item) => item.id === hwUi.foodQuizOrder[hwUi.foodQuizIdx]) || HOMEWORK.TUTOR_FOODS[0];
      return `
        ${subTabs}
        <div class="quiz-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            <span class="badge badge-teal">Item ${hwUi.foodQuizIdx + 1} of ${hwUi.foodQuizOrder.length}${f.dianaNum ? ` · Diana Shopping List #${f.dianaNum}` : ''}</span>
            <div class="audio-controls">
              <button type="button" class="btn btn-secondary btn-sm" data-hw-action="food-quiz-start" data-mode="diana">Diana's 1–13 List</button>
              <button type="button" class="btn btn-secondary btn-sm" data-hw-action="food-quiz-start" data-mode="all">All 26 Shuffled</button>
            </div>
          </div>

          <div style="text-align:center;margin:14px 0 20px;">
            <div style="font-size:4rem;line-height:1.1;" aria-hidden="true">${f.icon}</div>
            <h2 style="font-size:1.5rem;margin-top:8px;">${esc(f.en)}</h2>
            <p class="section-sub">Write the name of this food in Brazilian Portuguese:</p>
          </div>

          <div class="quiz-input-wrap">
            <label for="hw-food-input" class="form-label" style="display:block;margin-bottom:6px;">Portuguese name</label>
            <input
              type="text"
              id="hw-food-input"
              class="text-input"
              lang="pt-BR"
              autocomplete="off"
              spellcheck="false"
              placeholder="e.g. pão, queijo, manteiga…"
              value="${esc(hwUi.foodQuizInput)}"
              ${hwUi.foodQuizChecked ? 'disabled' : ''}
            >
            <div class="accent-bar" aria-label="Portuguese accents">
              ${CURRICULUM.ACCENT_CHARS.map((ch) => `<button type="button" class="accent-key" data-hw-action="insert-char" data-target="hw-food-input" data-char="${ch}" ${hwUi.foodQuizChecked ? 'disabled' : ''}>${ch}</button>`).join('')}
            </div>
          </div>

          ${hwUi.foodQuizChecked ? `
            <div class="quiz-feedback ${hwUi.foodQuizCorrect ? 'is-correct' : 'is-wrong'}">
              <strong>${hwUi.foodQuizCorrect ? '✓ Perfeito!' : `Answer: ${esc(f.article)} ${esc(f.pt)}`}</strong>
              <span><strong lang="pt-BR">${esc(f.article)} ${esc(f.pt)}</strong> (${esc(f.phonetic)})${f.alt ? ` · also "${esc(f.alt)}"` : ''}</span>
              <div class="audio-controls" style="margin-top:4px;">
                <button type="button" class="btn-audio" data-action="speak" data-text="${esc(`${f.article} ${f.pt}`)}">${audioSvg()} Hear Word</button>
              </div>
            </div>
          ` : ''}

          <div class="quiz-footer">
            <span style="font-weight:700;color:var(--ink-muted);">Score: ${hwUi.foodQuizScore}/${hwUi.foodQuizIdx + (hwUi.foodQuizChecked ? 1 : 0)}</span>
            ${!hwUi.foodQuizChecked
              ? `<button type="button" class="btn btn-primary" data-hw-action="food-quiz-check" ${hwUi.foodQuizInput.trim() ? '' : 'disabled'}>Check Spelling</button>`
              : `<button type="button" class="btn btn-primary" data-hw-action="food-quiz-next">Next Food →</button>`}
          </div>
        </div>
      `;
    }

    // Tutor Q&A Builder (Exact conversation questions from your 3 food worksheets!)
    const eatOpts = ['pão de queijo', 'torrada com manteiga', 'pão com queijo e presunto', 'ovos e bacon', 'panqueca', 'bolo', 'iogurte com frutas', 'cereal'];
    const drinkOpts = ['café', 'café com leite', 'suco de laranja', 'chá', 'leite', 'água'];
    const dislikeOpts = ['pimenta', 'bacon', 'café', 'chá', 'leite', 'manteiga', 'rosquinha'];
    const pancakeOpts = ['mel e frutas', 'manteiga e mel', 'frutas e iogurte', 'manteiga'];

    const dislikeDrinks = ['café', 'chá', 'leite'];
    const dislikeVerb = dislikeDrinks.includes(hwUi.qaDislike) ? 'beber' : 'comer';
    const ans1 = `Eu gostaria de comer ${hwUi.qaFood} e beber ${hwUi.qaDrink}.`;
    const ans2 = `No ${hwUi.qaMealPref}, eu gosto de comer ${hwUi.qaFood} e beber ${hwUi.qaDrink}.`;
    const ans3 = `Eu não gosto de ${dislikeVerb} ${hwUi.qaDislike} no café da manhã.`;
    const ans4 = `Eu gosto de colocar ${hwUi.qaPancake} na minha panqueca.`;

    return `
      ${subTabs}
      <div class="grammar-card" style="margin-bottom:18px;">
        <h2>Rehearse Your Tutor's Exact Food Homework Questions</h2>
        <p class="section-sub" style="margin-bottom:16px;">Pick your real favorite foods below — the app builds natural Brazilian Portuguese answers you can listen to and practice aloud before class!</p>

        <div class="ser-estar-cols" style="margin-top:0;">
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label for="qa-food-sel" class="form-label" style="display:block;margin-bottom:4px;">Favorite food to eat</label>
              <select id="qa-food-sel" class="select-input" style="width:100%;" data-hw-qa="qaFood">
                ${eatOpts.map((o) => `<option value="${esc(o)}" ${hwUi.qaFood === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label for="qa-drink-sel" class="form-label" style="display:block;margin-bottom:4px;">Favorite drink</label>
              <select id="qa-drink-sel" class="select-input" style="width:100%;" data-hw-qa="qaDrink">
                ${drinkOpts.map((o) => `<option value="${esc(o)}" ${hwUi.qaDrink === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label for="qa-dislike-sel" class="form-label" style="display:block;margin-bottom:4px;">Something you don't like for breakfast</label>
              <select id="qa-dislike-sel" class="select-input" style="width:100%;" data-hw-qa="qaDislike">
                ${dislikeOpts.map((o) => `<option value="${esc(o)}" ${hwUi.qaDislike === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label for="qa-pancake-sel" class="form-label" style="display:block;margin-bottom:4px;">What you like on your pancake</label>
              <select id="qa-pancake-sel" class="select-input" style="width:100%;" data-hw-qa="qaPancake">
                ${pancakeOpts.map((o) => `<option value="${esc(o)}" ${hwUi.qaPancake === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div style="display:grid;gap:12px;margin-top:16px;">
          ${[
            { q: 'O que você gostaria de comer e beber agora?', qEn: 'What would you like to eat and drink now?', a: ans1 },
            { q: 'O que você gosta de comer no café da manhã / café da tarde?', qEn: 'What do you like to eat for breakfast / afternoon snack?', a: ans2 },
            { q: 'O que você não gosta de comer e beber no café da manhã?', qEn: "What don't you like to eat and drink for breakfast?", a: ans3 },
            { q: 'O que você gosta de colocar na panqueca?', qEn: 'What do you like to put on your pancake?', a: ans4 }
          ].map((row) => `
            <div class="phrase-row">
              <div class="phrase-row-main">
                <div style="font-size:0.84rem;font-weight:700;color:var(--ink-muted);" lang="pt-BR">Tutor asks: ${esc(row.q)} <span style="font-weight:500;">(${esc(row.qEn)})</span></div>
                <div style="font-family:var(--font-display);font-size:1.08rem;font-weight:800;color:var(--green-ink);margin-top:4px;" lang="pt-BR">${esc(row.a)}</div>
              </div>
              <div class="audio-controls">
                <button type="button" class="btn-audio" data-action="speak" data-text="${esc(row.a)}">${audioSvg()} Hear Answer</button>
                <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${esc(row.a)}">🐢 Slow</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* =========================================================
     SUB-TAB 4: CRIE FRASES (SENTENCE BUILDER COACH — 29 WORDS)
     ========================================================= */
  function evaluateSentence(text, promptObj) {
    const raw = String(text || '').trim();
    if (!raw) return { ok: false, title: 'Write a short sentence first!', notes: ['Start with a subject (Eu, Ela, Nós, O café…) + SER/ESTAR + the word.'] };

    const norm = Audio.normalizePt(raw);
    const words = norm.split(' ').filter(Boolean);

    const serNorm = ['sou', 'e', 'es', 'somos', 'sao', 'sois'];
    const estarNorm = ['estou', 'esta', 'estas', 'estamos', 'estao', 'estais'];

    const foundSer = words.find((w) => serNorm.includes(w));
    const foundEstar = words.find((w) => estarNorm.includes(w));
    const notes = [];
    let ok = true;

    // 1. Verb present?
    if (!foundSer && !foundEstar) {
      ok = false;
      notes.push('Include a present-tense form of SER (sou, é, somos, são) or ESTAR (estou, está, estamos, estão).');
    } else {
      // 2. Right verb choice for this prompt?
      if (promptObj.expectedVerb === 'estar' && !foundEstar && foundSer) {
        ok = false;
        notes.push(`For "${promptObj.word}" (${promptObj.en}), use ESTAR (estou / está / estamos / estão) rather than SER!`);
      } else if (promptObj.expectedVerb === 'ser' && !foundSer && foundEstar) {
        notes.push(`Note: "${promptObj.word}" usually uses SER (sou / é / somos / são), though ESTAR can occasionally mean "acting/feeling like that right now".`);
      }

      // 3. Subject-verb agreement check for common leading subjects
      const first = words[0];
      const firstTwo = words.slice(0, 2).join(' ');
      if (first === 'eu') {
        if (foundSer && foundSer !== 'sou') { ok = false; notes.push('With "Eu", SER must be "sou" (Eu sou…).'); }
        if (foundEstar && foundEstar !== 'estou') { ok = false; notes.push('With "Eu", ESTAR must be "estou" (Eu estou…).'); }
      } else if (first === 'nos') {
        if (foundSer && foundSer !== 'somos') { ok = false; notes.push('With "Nós", SER must be "somos" (Nós somos…).'); }
        if (foundEstar && foundEstar !== 'estamos') { ok = false; notes.push('With "Nós", ESTAR must be "estamos" (Nós estamos…).'); }
      } else if (['ele', 'ela', 'voce'].includes(first) || firstTwo === 'a gente') {
        if (foundSer && foundSer !== 'e') { ok = false; notes.push(`With "${raw.split(' ')[0]}", SER must be "é".`); }
        if (foundEstar && foundEstar !== 'esta') { ok = false; notes.push(`With "${raw.split(' ')[0]}", ESTAR must be "está".`); }
      } else if (['eles', 'elas', 'voces'].includes(first)) {
        if (foundSer && foundSer !== 'sao') { ok = false; notes.push(`With "${raw.split(' ')[0]}", SER must be "são".`); }
        if (foundEstar && foundEstar !== 'estao') { ok = false; notes.push(`With "${raw.split(' ')[0]}", ESTAR must be "estão".`); }
      }
    }

    // 4. Prompt word included?
    const hasWord = promptObj.forms.some((f) => norm.includes(Audio.normalizePt(f)));
    if (!hasWord) {
      ok = false;
      notes.push(`Make sure your sentence includes "${promptObj.forms.join(' / ')}".`);
    }

    if (ok && notes.length === 0) {
      notes.push('Great subject + verb + target word! Tap "Hear My Sentence" to practice saying it naturally.');
    }
    return {
      ok,
      title: ok ? '✓ Ótima frase! (Great Brazilian sentence!)' : 'Almost there — quick tutor check:',
      notes
    };
  }

  function renderSentencesTab() {
    const solved = Storage.getState().homeworkSolved || {};
    const cats = ['all', 'Feelings & States (ESTAR)', 'Traits & Identity (SER)', 'Places, Origin & Time'];
    const list = HOMEWORK.CRIE_FRASES_PROMPTS.filter((p) => hwUi.cfCategory === 'all' || p.category === hwUi.cfCategory);
    const active = HOMEWORK.CRIE_FRASES_PROMPTS.find((p) => p.id === hwUi.cfActiveId) || list[0];

    const starters = ['Eu ', 'Você ', 'Ele ', 'Ela ', 'Nós ', 'Eles ', 'Elas ', 'O café ', 'A casa '];

    return `
      <div class="chip-scroll" role="group" aria-label="Filter sentence words">
        ${cats.map((c) => `<button type="button" class="filter-chip ${hwUi.cfCategory === c ? 'is-active' : ''}" data-hw-action="cf-cat" data-cat="${esc(c)}">${c === 'all' ? `All ${HOMEWORK.CRIE_FRASES_PROMPTS.length} Homework Words` : esc(c)}</button>`).join('')}
      </div>

      <div class="cf-layout">
        <div class="cf-word-list" role="group" aria-label="Select a homework prompt word">
          ${list.map((p) => {
            const isSel = p.id === active.id;
            const isDone = Boolean(solved[p.id]);
            return `
              <button type="button" class="cf-word-pill ${isSel ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-hw-action="cf-select" data-cf-id="${esc(p.id)}">
                <span lang="pt-BR"><strong>${esc(p.word)}</strong></span>
                <small>${esc(p.en)} ${isDone ? '✓' : ''}</small>
              </button>
            `;
          }).join('')}
        </div>

        <section class="grammar-card cf-editor" aria-label="Sentence builder coach">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
            <div>
              <span class="badge ${active.expectedVerb === 'estar' ? 'badge-teal' : active.expectedVerb === 'ser' ? 'badge-green' : 'badge-gold'}">
                ${active.expectedVerb === 'both' ? 'SER or ESTAR' : `Use ${active.expectedVerb.toUpperCase()}`}
              </span>
              <h2 style="margin-top:6px;" lang="pt-BR">${esc(active.word)} <span style="font-weight:500;color:var(--ink-muted);font-size:1rem;">(${esc(active.en)})</span></h2>
            </div>
            <button type="button" class="btn-audio" data-action="speak" data-text="${esc(active.forms[0])}">${audioSvg()} Hear Word</button>
          </div>

          <div class="phrase-tip" style="margin-bottom:14px;">
            <strong>Tutor coaching note:</strong> ${esc(active.note)}
          </div>

          <div style="margin-bottom:10px;">
            <div style="font-size:0.82rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;">Quick subject starters (tap to begin):</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${starters.map((st) => `<button type="button" class="accent-key" style="padding:0 12px;font-size:0.84rem;" lang="pt-BR" data-hw-action="cf-starter" data-starter="${esc(st)}">${esc(st.trim())}</button>`).join('')}
            </div>
          </div>

          <div class="quiz-input-wrap">
            <label for="hw-cf-input" class="form-label" style="display:block;margin-bottom:6px;">Write your sentence in Brazilian Portuguese</label>
            <input
              type="text"
              id="hw-cf-input"
              class="text-input"
              lang="pt-BR"
              autocomplete="off"
              spellcheck="false"
              placeholder="Example: Eu estou cansado hoje."
              value="${esc(hwUi.cfInput)}"
            >
            <div class="accent-bar" aria-label="Portuguese accents">
              ${CURRICULUM.ACCENT_CHARS.map((ch) => `<button type="button" class="accent-key" data-hw-action="insert-char" data-target="hw-cf-input" data-char="${ch}">${ch}</button>`).join('')}
            </div>
          </div>

          <div class="audio-controls" style="margin-bottom:14px;">
            <button type="button" class="btn btn-primary" data-hw-action="cf-check">Check My Sentence</button>
            ${hwUi.cfInput.trim() ? `<button type="button" class="btn btn-soft-teal" data-action="speak" data-text="${esc(hwUi.cfInput)}">${audioSvg()} Hear My Sentence</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" data-hw-action="cf-toggle-sample">
              ${hwUi.cfShowSample ? 'Hide Model Example' : 'Show Model Example'}
            </button>
          </div>

          ${hwUi.cfShowSample ? `
            <div class="phrase-example" style="margin-bottom:14px;">
              <div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--green-ink);text-transform:uppercase;">Tutor Model Example</div>
                <div class="phrase-example-pt" lang="pt-BR">${esc(active.sample)}</div>
              </div>
              <button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(active.sample)}" aria-label="Hear model example">${audioSvg()}</button>
            </div>
          ` : ''}

          ${hwUi.cfResult ? `
            <div class="quiz-feedback ${hwUi.cfResult.ok ? 'is-correct' : 'is-wrong'}" style="margin-bottom:0;">
              <strong>${esc(hwUi.cfResult.title)}</strong>
              ${hwUi.cfResult.notes.map((n) => `<span>• ${esc(n)}</span>`).join('')}
            </div>
          ` : ''}
        </section>
      </div>
    `;
  }

  /* =========================================================
     SUB-TAB 5: TELL ME ABOUT YOU & CODY/KELLY DIALOGUE (HOMEWORK)
     ========================================================= */
  function buildGeneratedBio() {
    const f = getBioGender() === 'f';
    const name = hwUi.aboutName.trim() || 'Lee';
    const natMap = {
      'da Inglaterra': f ? 'inglesa' : 'inglês',
      'dos Estados Unidos': f ? 'americana' : 'americano',
      'do Canadá': 'canadense',
      'da Austrália': f ? 'australiana' : 'australiano',
      'do Brasil': f ? 'brasileira' : 'brasileiro'
    };
    const feelMap = {
      animado: f ? 'animada' : 'animado',
      feliz: 'feliz',
      cansado: f ? 'cansada' : 'cansado',
      tranquilo: f ? 'tranquila' : 'tranquilo'
    };
    const nat = natMap[hwUi.aboutCountry] || (f ? 'inglesa' : 'inglês');
    const feel = feelMap[hwUi.aboutFeeling] || (f ? 'animada' : 'animado');
    const city = hwUi.aboutCity.trim() || 'Londres';
    const hobby = hwUi.aboutHobby.trim() || 'música e viajar';
    const food = hwUi.aboutFood.trim() || 'pão de queijo e café';

    return `Oi! Tudo bem? Meu nome é ${name}. Eu sou ${nat}, ${hwUi.aboutCountry}, e eu moro em ${city}. Eu gosto muito de ${hobby}. No café da manhã, eu gosto de ${food}. Hoje eu estou ${feel} porque estou aprendendo português brasileiro!`;
  }

  function defaultCodyKelly() {
    return [
      'Cody: Oi, Kelly! Tudo bem?',
      'Kelly: Oi, Cody! Tudo ótimo, e você? Como você está hoje?',
      'Cody: Eu estou muito bem, mas estou com fome!',
      'Kelly: Eu também estou com fome e com sede! Vamos na padaria?',
      'Cody: Beleza! Eu quero um pão de queijo e um café com leite.',
      'Kelly: Que legal! Eu gostaria de um suco de laranja e uma torrada. Vamos lá!'
    ].join('\n');
  }

  function renderAboutDialogueTab() {
    const drafts = Storage.getState().drafts || {};
    const currentGender = getBioGender();
    const bioDraft = drafts.bioText || buildGeneratedBio();
    const codyDraft = drafts.codyKelly || defaultCodyKelly();

    return `
      <section class="grammar-card" style="margin-bottom:22px;" aria-labelledby="about-you-heading">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="badge badge-teal" style="margin-bottom:6px;">Free-Writing Worksheet · Part 1</span>
            <h2 id="about-you-heading">1) Tell Me About You (<span lang="pt-BR">Fale sobre você</span>)</h2>
            <p class="section-sub">Fill in your details below to auto-build a natural Brazilian introduction (with accurate masculine/feminine agreement), edit it freely, and rehearse it aloud!</p>
          </div>
          <div class="filter-group">
            <button type="button" class="toggle-chip" data-hw-action="bio-gender" data-gender="m" aria-pressed="${currentGender === 'm' ? 'true' : 'false'}">Masculine (-o)</button>
            <button type="button" class="toggle-chip" data-hw-action="bio-gender" data-gender="f" aria-pressed="${currentGender === 'f' ? 'true' : 'false'}">Feminine (-a)</button>
          </div>
        </div>

        <div class="ser-estar-cols" style="margin-top:0;">
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div>
              <label for="hw-bio-name" class="form-label" style="display:block;margin-bottom:4px;">Your Name</label>
              <input type="text" id="hw-bio-name" class="text-input" data-hw-bio="aboutName" placeholder="e.g. Lee" value="${esc(hwUi.aboutName)}">
            </div>
            <div>
              <label for="hw-bio-country" class="form-label" style="display:block;margin-bottom:4px;">Where are you from?</label>
              <select id="hw-bio-country" class="select-input" style="width:100%;" data-hw-bio-sel="aboutCountry">
                <option value="da Inglaterra" ${hwUi.aboutCountry === 'da Inglaterra' ? 'selected' : ''}>England (da Inglaterra)</option>
                <option value="dos Estados Unidos" ${hwUi.aboutCountry === 'dos Estados Unidos' ? 'selected' : ''}>USA (dos Estados Unidos)</option>
                <option value="do Canadá" ${hwUi.aboutCountry === 'do Canadá' ? 'selected' : ''}>Canada (do Canadá)</option>
                <option value="da Austrália" ${hwUi.aboutCountry === 'da Austrália' ? 'selected' : ''}>Australia (da Austrália)</option>
                <option value="do Brasil" ${hwUi.aboutCountry === 'do Brasil' ? 'selected' : ''}>Brazil (do Brasil)</option>
              </select>
            </div>
            <div>
              <label for="hw-bio-city" class="form-label" style="display:block;margin-bottom:4px;">City you live in</label>
              <input type="text" id="hw-bio-city" class="text-input" data-hw-bio="aboutCity" placeholder="e.g. Londres / Nova York" value="${esc(hwUi.aboutCity)}">
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <div>
              <label for="hw-bio-hobby" class="form-label" style="display:block;margin-bottom:4px;">Things you like (Eu gosto de…)</label>
              <input type="text" id="hw-bio-hobby" class="text-input" lang="pt-BR" data-hw-bio="aboutHobby" placeholder="e.g. música, esporte e viajar" value="${esc(hwUi.aboutHobby)}">
            </div>
            <div>
              <label for="hw-bio-food" class="form-label" style="display:block;margin-bottom:4px;">Favorite breakfast foods</label>
              <input type="text" id="hw-bio-food" class="text-input" lang="pt-BR" data-hw-bio="aboutFood" placeholder="e.g. pão de queijo e café" value="${esc(hwUi.aboutFood)}">
            </div>
            <div>
              <label for="hw-bio-feeling" class="form-label" style="display:block;margin-bottom:4px;">How you feel today (ESTAR)</label>
              <select id="hw-bio-feeling" class="select-input" style="width:100%;" data-hw-bio-sel="aboutFeeling">
                <option value="animado" ${hwUi.aboutFeeling === 'animado' ? 'selected' : ''}>Excited (animado/a)</option>
                <option value="feliz" ${hwUi.aboutFeeling === 'feliz' ? 'selected' : ''}>Happy (feliz)</option>
                <option value="tranquilo" ${hwUi.aboutFeeling === 'tranquilo' ? 'selected' : ''}>Relaxed (tranquilo/a)</option>
                <option value="cansado" ${hwUi.aboutFeeling === 'cansado' ? 'selected' : ''}>Tired (cansado/a)</option>
              </select>
            </div>
          </div>
        </div>

        <div style="margin-bottom:12px;">
          <button type="button" class="btn btn-soft-green btn-sm" data-hw-action="bio-generate">✨ Refresh Paragraph From Fields</button>
        </div>

        <label for="hw-bio-textarea" class="form-label" style="display:block;margin-bottom:6px;">Your Saved Brazilian Portuguese Self-Introduction (Editable)</label>
        <textarea id="hw-bio-textarea" class="textarea-input" lang="pt-BR" rows="4" data-hw-draft="bioText">${esc(bioDraft)}</textarea>

        <div class="audio-controls" style="margin-top:12px;">
          <button type="button" class="btn btn-teal" data-action="speak" data-text="${esc(bioDraft)}">${audioSvg()} Hear My Intro (1x)</button>
          <button type="button" class="btn btn-secondary" data-action="speak-slow" data-text="${esc(bioDraft)}">🐢 Hear Slowly</button>
          <button type="button" class="btn btn-primary btn-sm" data-hw-action="copy-text" data-copy-target="hw-bio-textarea">📋 Copy for Tutor</button>
        </div>
      </section>

      <section class="grammar-card" aria-labelledby="cody-kelly-heading">
        <span class="badge badge-gold" style="margin-bottom:6px;">Free-Writing Worksheet · Part 2</span>
        <h2 id="cody-kelly-heading">2) Write Dialogue Between Cody and Kelly</h2>
        <p class="section-sub" style="margin-bottom:14px;">Edit the starter conversation or write your own dialogue using <strong>Ser / Estar</strong>, greetings, and food words — then play it out loud in Brazilian Portuguese!</p>

        <label for="hw-cody-textarea" class="form-label" style="display:block;margin-bottom:6px;">Cody &amp; Kelly Dialogue Script (auto-saved)</label>
        <textarea id="hw-cody-textarea" class="textarea-input" lang="pt-BR" rows="7" data-hw-draft="codyKelly">${esc(codyDraft)}</textarea>

        <div class="audio-controls" style="margin-top:12px;">
          <button type="button" class="btn btn-teal" data-hw-action="speak-cody">${audioSvg()} Play Full Dialogue</button>
          <button type="button" class="btn btn-secondary btn-sm" data-hw-action="reset-cody">↺ Load Starter Template</button>
          <button type="button" class="btn btn-primary btn-sm" data-hw-action="copy-text" data-copy-target="hw-cody-textarea">📋 Copy Dialogue</button>
        </div>
      </section>
    `;
  }

  /* =========================================================
     SUB-TAB 6: MY TUTOR NOTES (+ ADD CUSTOM WEEKLY CARDS!)
     ========================================================= */
  function renderCustomDeckTab() {
    const customCards = Storage.getState().customCards || [];

    const listHtml = customCards.length
      ? customCards
          .map(
            (c) => `
          <article class="phrase-row">
            <div class="phrase-row-main">
              <div class="phrase-row-pt" lang="pt-BR">${esc(c.pt)}</div>
              <div class="phrase-row-en">${esc(c.en)}</div>
              <div class="phrase-row-meta">
                ${c.phonetic ? `<span class="phonetic-pill">🗣 ${esc(c.phonetic)}</span>` : ''}
                ${c.tip ? `<span class="badge badge-neutral">${esc(c.tip)}</span>` : ''}
              </div>
            </div>
            <div class="audio-controls">
              <button type="button" class="btn-audio" data-action="speak" data-text="${esc(c.pt)}">${audioSvg()} Hear</button>
              <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${esc(c.pt)}">🐢</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-hw-action="custom-delete" data-card-id="${esc(c.id)}" aria-label="Delete ${esc(c.pt)}">Delete</button>
            </div>
          </article>`
          )
          .join('')
      : `<div class="empty-state"><h3>No custom tutor cards yet</h3><p>After your next tutor lesson, add any new words or corrections above — they automatically flow into Flashcards, Audio Shadowing, Phrasebook, and Smart Sprint!</p></div>`;

    return `
      <div class="grammar-grid" style="margin-bottom:22px;">
        <section class="grammar-card" aria-labelledby="add-single-heading">
          <span class="badge badge-green" style="margin-bottom:6px;">Instant Add</span>
          <h2 id="add-single-heading">Add a Word or Phrase From Your Tutor</h2>
          <p class="section-sub" style="margin-bottom:14px;">Every card you add is queued immediately in Flashcards, Phrasebook, and Audio Shadowing.</p>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <div>
              <label for="hw-cust-pt" class="form-label" style="display:block;margin-bottom:4px;">Brazilian Portuguese *</label>
              <input type="text" id="hw-cust-pt" class="text-input" lang="pt-BR" placeholder="e.g. A geladeira está cheia" data-hw-cust="customPt" value="${esc(hwUi.customPt)}">
              <div class="accent-bar" aria-label="Portuguese accents">
                ${CURRICULUM.ACCENT_CHARS.map((ch) => `<button type="button" class="accent-key" data-hw-action="insert-char" data-target="hw-cust-pt" data-char="${ch}">${ch}</button>`).join('')}
              </div>
            </div>
            <div>
              <label for="hw-cust-en" class="form-label" style="display:block;margin-bottom:4px;">English Meaning *</label>
              <input type="text" id="hw-cust-en" class="text-input" placeholder="e.g. The fridge is full" data-hw-cust="customEn" value="${esc(hwUi.customEn)}">
            </div>
            <div>
              <label for="hw-cust-tip" class="form-label" style="display:block;margin-bottom:4px;">Tutor Note / Phonetic (optional)</label>
              <input type="text" id="hw-cust-tip" class="text-input" placeholder="e.g. Use ESTAR because it's full right now" data-hw-cust="customTip" value="${esc(hwUi.customTip)}">
            </div>
            <div class="audio-controls" style="margin-top:4px;">
              <button type="button" class="btn btn-primary" data-hw-action="custom-add">+ Save to My Deck</button>
              ${hwUi.customPt.trim() ? `<button type="button" class="btn btn-soft-teal btn-sm" data-action="speak" data-text="${esc(hwUi.customPt)}">${audioSvg()} Preview Audio</button>` : ''}
            </div>
          </div>
        </section>

        <section class="grammar-card" aria-labelledby="bulk-add-heading">
          <span class="badge badge-teal" style="margin-bottom:6px;">Fast Weekly Import</span>
          <h2 id="bulk-add-heading">Bulk Paste From Tutor Notes</h2>
          <p class="section-sub" style="margin-bottom:14px;">Paste one pair per line using <code>=</code> or <code>-</code> (e.g., <em>Portuguese = English</em>) to import an entire week's lesson in 2 seconds!</p>

          <label for="hw-bulk-text" class="form-label" style="display:block;margin-bottom:4px;">Word List (one per line)</label>
          <textarea id="hw-bulk-text" class="textarea-input" rows="6" data-hw-cust="bulkText" placeholder="A geladeira = The fridge&#10;O celular = The cell phone&#10;Estou aprendendo português = I am learning Portuguese">${esc(hwUi.bulkText)}</textarea>

          <div class="audio-controls" style="margin-top:12px;">
            <button type="button" class="btn btn-teal" data-hw-action="custom-bulk-add">Import All Lines →</button>
          </div>
        </section>
      </div>

      <section aria-labelledby="custom-list-heading">
        <div class="section-header">
          <div>
            <h2 id="custom-list-heading">My Saved Tutor Cards (${customCards.length})</h2>
            <p class="section-sub">Automatically synced into Flashcards ("My Tutor Notes"), Phrasebook, and Audio Shadowing.</p>
          </div>
          ${customCards.length ? `<button type="button" class="btn btn-primary btn-sm" data-action="flashcards-unit" data-unit-id="custom-tutor">Practice in Flashcards →</button>` : ''}
        </div>
        <div class="phrasebook-list">${listHtml}</div>
      </section>
    `;
  }

  /* =========================================================
     SUB-TAB 7: COGNATES & BRAZIL vs. PORTUGAL TRAP GUARD
     ========================================================= */
  function getFilteredFalseFriends() {
    const ffList = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
    const solved = Storage.getState().homeworkSolved || {};
    const q = Audio.normalizePt(hwUi.ffSearch || '');
    return ffList.filter((item) => {
      const isSolved = Boolean(solved['ff-' + item.id]);
      if (hwUi.ffFilter === 'solved' && !isSolved) return false;
      if (hwUi.ffFilter === 'unsolved' && isSolved) return false;
      if (!q) return true;
      const hay = Audio.normalizePt(
        `${item.pt} ${item.looksLike} ${item.realMeaning} ${item.trapWarning} ${item.examplePt} ${item.exampleEn}`
      );
      return hay.includes(q);
    });
  }

  function renderFalseFriendsCardsHtml() {
    const solved = Storage.getState().homeworkSolved || {};
    const items = getFilteredFalseFriends();
    if (!items.length) {
      return `<div class="empty-state" style="grid-column:1 / -1;"><h3>No matching false friends</h3><p>Try clearing the search box or switching the filter chip above.</p></div>`;
    }

    return items
      .map((item) => {
        const isCrushed = Boolean(solved['ff-' + item.id]);
        const pickedIdx = hwUi.ffPicked[item.id];
        const hasPicked = typeof pickedIdx === 'number';
        const isRight = hasPicked && pickedIdx === item.quizAnswer;

        return `
          <article class="sound-card" style="border-color:${isCrushed ? 'rgba(11, 110, 70, 0.35)' : '#F0C9A8'};background:${isCrushed ? '#F8FDF9' : '#FFFFFF'};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge ${isCrushed ? 'badge-green' : 'badge-coral'}">${isCrushed ? '✓ Crushed (+8 XP)' : '🚨 Falso Cognato'}</span>
              <button type="button" class="btn-audio" style="min-height:36px;padding:4px 10px;font-size:0.8rem;" data-action="speak" data-text="${esc(item.pt)}">
                ${audioSvg()} <span lang="pt-BR">${esc(item.pt)}</span>
              </button>
            </div>

            <div>
              <h3 style="font-size:1.25rem;margin-bottom:4px;" lang="pt-BR">${esc(item.pt)}</h3>
              <div style="font-size:0.85rem;color:var(--coral-ink);font-weight:700;">
                ✗ Looks like: <em>${esc(item.looksLike)}</em>
              </div>
              <div style="font-size:0.9rem;color:var(--green-ink);font-weight:800;margin-top:2px;">
                ✓ Real pt-BR: ${esc(item.realMeaning)}
              </div>
            </div>

            <div class="phrase-tip" style="margin:0;">
              ${esc(item.trapWarning)}
            </div>

            <div class="phrase-example">
              <div>
                <div class="phrase-example-pt" lang="pt-BR">${esc(item.examplePt)}</div>
                <div class="phrase-example-en">${esc(item.exampleEn)}</div>
              </div>
              <div class="audio-controls">
                <button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(item.examplePt)}" aria-label="Hear ${esc(item.examplePt)}">${audioSvg()}</button>
                <button type="button" class="btn-icon-outline" data-action="speak-slow" data-text="${esc(item.examplePt)}" aria-label="Hear slowly ${esc(item.examplePt)}">🐢</button>
              </div>
            </div>

            <div class="mini-check">
              <div class="mini-check-q">${esc(item.quizPrompt)}</div>
              <div class="mini-check-opts">
                ${item.quizOptions
                  .map((opt, idx) => {
                    let cls = 'mini-check-btn';
                    if (hasPicked) {
                      if (idx === item.quizAnswer && (isRight || pickedIdx === idx)) cls += ' is-correct';
                      else if (idx === pickedIdx && !isRight) cls += ' is-wrong';
                    }
                    return `
                      <button type="button" class="${cls}" data-hw-action="ff-pick" data-ff-id="${esc(item.id)}" data-opt-idx="${idx}">
                        ${esc(opt)}
                      </button>
                    `;
                  })
                  .join('')}
              </div>
              ${hasPicked ? `
                <div style="margin-top:8px;font-size:0.83rem;font-weight:700;color:${isRight ? 'var(--green-ink)' : 'var(--coral-ink)'};">
                  ${isRight ? '✓ Crushed! ' : 'Watch out! '}${esc(item.why)}
                </div>
              ` : ''}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCognatesTab() {
    const ffList = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
    const solved = Storage.getState().homeworkSolved || {};
    const doneFf = ffList.filter((item) => solved['ff-' + item.id]).length;

    const trapsHtml = HOMEWORK.BR_VS_PT_TRAPS.map((t) => `
      <tr>
        <td style="font-weight:700;">${esc(t.en)}</td>
        <td>
          <button type="button" class="btn-audio" style="min-height:36px;padding:4px 10px;font-size:0.82rem;" data-action="speak" data-text="${esc(t.br)}">
            ${audioSvg()} <span lang="pt-BR">${esc(t.br)}</span>
          </button>
        </td>
        <td style="color:var(--coral-ink);text-decoration:line-through;font-size:0.86rem;">${esc(t.pt)}</td>
      </tr>
    `).join('');

    const cardsHtml = HOMEWORK.COGNATE_PATTERNS.map((pat) => {
      const val = hwUi.cogInputs[pat.id] || '';
      const checked = Boolean(hwUi.cogChecked[pat.id]);
      const ok = Audio.normalizePt(val) === Audio.normalizePt(pat.quiz.pt);
      return `
        <article class="sound-card">
          <div>
            <span class="badge badge-green">${esc(pat.enRule)} → ${esc(pat.ptRule)}</span>
            <p style="font-size:0.84rem;color:var(--ink-muted);margin-top:6px;">${esc(pat.genderTip)}</p>
          </div>
          <div class="example-chips">
            ${pat.examples.map((ex) => `
              <button type="button" class="example-chip" style="min-height:52px;" data-action="speak" data-text="${esc(ex.pt)}">
                <strong lang="pt-BR">🔊 ${esc(ex.pt)}</strong>
                <small>${esc(ex.en)}</small>
              </button>
            `).join('')}
          </div>
          <div class="mini-check">
            <label for="cog-in-${esc(pat.id)}" class="mini-check-q" style="display:block;">Convert to Portuguese: <strong>"${esc(pat.quiz.en)}"</strong></label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input
                type="text"
                id="cog-in-${esc(pat.id)}"
                class="text-input"
                style="min-height:42px;font-size:0.92rem;"
                lang="pt-BR"
                autocomplete="off"
                placeholder="Type Portuguese word…"
                data-hw-cog-input="${esc(pat.id)}"
                value="${esc(val)}"
              >
              <button type="button" class="btn btn-primary btn-sm" data-hw-action="cog-check" data-cog-id="${esc(pat.id)}">Check</button>
            </div>
            ${checked ? `
              <div style="margin-top:6px;font-size:0.84rem;font-weight:700;color:${ok ? 'var(--green-ink)' : 'var(--coral-ink)'};">
                ${ok ? `✓ Exatamente! "${esc(pat.quiz.pt)}" (+5 XP)` : `Answer: "${esc(pat.quiz.pt)}" — tap to try another!`}
              </div>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');

    const suffixRules = (RESEARCH_PACK && RESEARCH_PACK.SUFFIX_HACK_RULES) || [];
    const lyRule = suffixRules.find((r) => r.id === 'rule-ly-mente') || {
      enRule: '-LY',
      ptRule: '-MENTE',
      formula: 'English adjective + -ly → Portuguese adjective + -mente',
      genderTip: 'Invariable adverbs — NEVER changes for gender or plural!',
      pronunciationTip: 'In pt-BR, the final "-te" softens cleanly to "-chee" (nor-mow-MEHN-chee).',
      examples: [
        { en: 'normally', pt: 'normalmente' },
        { en: 'completely', pt: 'completamente' },
        { en: 'exactly', pt: 'exatamente' },
        { en: 'directly', pt: 'diretamente' }
      ]
    };

    return `
      <section class="grammar-card" style="margin-bottom:22px;border-color:#9ED6BA;background:linear-gradient(135deg,#F3FBF6 0%,#FFFFFF 60%,#FFFBF0 100%);" aria-labelledby="ly-mente-spotlight-heading">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="badge badge-green" style="margin-bottom:6px;">⚡ 1 Rule = 500 Words · ${esc(lyRule.enRule)} → ${esc(lyRule.ptRule)}</span>
            <h2 id="ly-mente-spotlight-heading"><code>-LY → -MENTE</code> Generative Spotlight</h2>
            <p class="section-sub">${esc(lyRule.formula)}. ${esc(lyRule.genderTip)}</p>
          </div>
          <button type="button" class="btn btn-primary" data-action="open-fasttrack-mode" data-ft-mode="hacks">Open Interactive 500-Word Hack Lab →</button>
        </div>

        <div class="example-chips" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));margin-bottom:12px;">
          ${(lyRule.examples || [])
            .map(
              (ex) => `
            <button type="button" class="example-chip" style="min-height:58px;" data-action="speak" data-text="${esc(ex.pt)}">
              <strong lang="pt-BR">🔊 ${esc(ex.en)} → ${esc(ex.pt)}</strong>
              <small>Tap to hear pt-BR (-te → -chee)</small>
            </button>`
            )
            .join('')}
        </div>

        <div class="phrase-tip" style="margin:0;">
          <strong>Brazilian Pronunciation Hack (-te → -chee):</strong> ${esc(lyRule.pronunciationTip)}
        </div>
      </section>

      ${ffList.length ? `
        <section class="grammar-card" style="margin-bottom:22px;border-color:#F0C9A8;background:linear-gradient(180deg,#FFFFFF 0%,#FFF9F0 100%);" aria-labelledby="ff-crusher-heading">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <div>
              <span class="badge badge-coral" style="margin-bottom:6px;">False-Friend Armor · <span id="hw-ff-count">${doneFf}/${ffList.length}</span> crushed</span>
              <h2 id="ff-crusher-heading">False-Friend (<em>Falsos Cognatos</em>) Crusher</h2>
              <p class="section-sub">Don't order <em>pasta</em> thinking it's spaghetti, or push a door marked <em>PUXE</em>! Listen to each trap and crush the quick test (+8 XP each).</p>
            </div>
          </div>

          <div class="search-bar-row" style="margin-bottom:16px;">
            <div class="search-input-wrap">
              <label for="hw-ff-search" class="sr-only">Search false friends</label>
              <input
                type="search"
                id="hw-ff-search"
                class="text-input"
                placeholder="Search false friends (e.g. pasta, puxar, library)…"
                data-hw-ff-search="1"
                value="${esc(hwUi.ffSearch)}"
              >
            </div>
            <div class="filter-group" role="group" aria-label="Filter false friends">
              <button type="button" class="filter-chip ${hwUi.ffFilter === 'all' ? 'is-active' : ''}" data-hw-action="ff-filter" data-filter="all">All (${ffList.length})</button>
              <button type="button" class="filter-chip ${hwUi.ffFilter === 'unsolved' ? 'is-active' : ''}" data-hw-action="ff-filter" data-filter="unsolved">To Crush (${ffList.length - doneFf})</button>
              <button type="button" class="filter-chip ${hwUi.ffFilter === 'solved' ? 'is-active' : ''}" data-hw-action="ff-filter" data-filter="solved">Crushed (${doneFf})</button>
            </div>
          </div>

          <div id="hw-ff-grid" class="rules-grid" style="margin-bottom:0;">
            ${renderFalseFriendsCardsHtml()}
          </div>
        </section>
      ` : ''}

      <section class="grammar-card" style="margin-bottom:22px;border-color:#F0C9A8;background:linear-gradient(180deg,#FFFFFF 0%,#FFF9F0 100%);">
        <span class="badge badge-coral" style="margin-bottom:8px;">⚠️ Important Catch from Your Study PDFs</span>
        <h2>Brazil (pt-BR) vs. Portugal (pt-PT) Watch-Out!</h2>
        <p class="section-sub" style="margin-bottom:14px;">
          The two <em>Portuguese with Carla</em> PDFs you shared are written in <strong>European Portuguese (🇵🇹)</strong>, while your personal tutor teaches <strong>Brazilian Portuguese (🇧🇷)</strong>! Use the <strong>Brazil</strong> column below so your homework and speech sound 100% Brazilian:
        </p>
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>English</th><th>🇧🇷 Use This in Brazil (Tap to Hear)</th><th>🇵🇹 Avoid (European PDF)</th></tr>
            </thead>
            <tbody>${trapsHtml}</tbody>
          </table>
        </div>
      </section>

      <div class="section-header">
        <div>
          <h2>Cognate Supercharger — 12 Instant Vocabulary Patterns</h2>
          <p class="section-sub">Turn hundreds of English words you already know into Brazilian Portuguese (with BR spellings fixed!). Tap any word to hear it.</p>
        </div>
      </div>

      <div class="rules-grid">${cardsHtml}</div>
    `;
  }

  /* =========================================================
     MASTER HOMEWORK VIEW RENDERER & HANDLERS
     ========================================================= */
  function renderHomeworkView() {
    const prog = getHomeworkProgress();
    const customCount = (Storage.getState().customCards || []).length;

    const tabs = [
      { id: 'ser-estar', label: `Ser vs. Estar (${prog.doneSe}/${prog.totalSe})` },
      { id: 'pronouns', label: `Pronomes (${prog.donePr}/${prog.totalPr})` },
      { id: 'food', label: 'Café da Manhã (26)' },
      { id: 'sentences', label: `Crie Frases (${prog.doneCf}/${prog.totalCf})` },
      { id: 'about-dialogue', label: 'About You & Cody/Kelly' },
      { id: 'custom-notes', label: `👩‍🏫 My Tutor Notes (${customCount})` },
      { id: 'cognates', label: 'Cognates & BR vs. PT' }
    ];

    let body = '';
    if (hwUi.tab === 'ser-estar') body = renderSerEstarTab();
    else if (hwUi.tab === 'pronouns') body = renderPronounsTab();
    else if (hwUi.tab === 'food') body = renderFoodTab();
    else if (hwUi.tab === 'sentences') body = renderSentencesTab();
    else if (hwUi.tab === 'about-dialogue') body = renderAboutDialogueTab();
    else if (hwUi.tab === 'custom-notes') body = renderCustomDeckTab();
    else if (hwUi.tab === 'cognates') body = renderCognatesTab();

    return `
      <div class="section-header">
        <div>
          <span class="badge badge-gold" style="margin-bottom:6px;">Personal Tutor Homework Pack · ${prog.doneAll}/${prog.totalAll} items practiced</span>
          <h1>My Tutor Homework Studio</h1>
          <p class="section-sub">Every worksheet from your tutor — interactive 2-step Ser/Estar drills, Pronomes Pessoais, Café da Manhã foods, Crie Frases sentence coach, and Brazil-checked cognates.</p>
        </div>
      </div>

      <div class="hw-subnav" role="tablist" aria-label="Homework sections">
        ${tabs
          .map(
            (t) => `
          <button type="button" role="tab" class="verb-tab ${hwUi.tab === t.id ? 'is-active' : ''}" aria-selected="${hwUi.tab === t.id ? 'true' : 'false'}" data-hw-action="tab" data-tab="${esc(t.id)}">
            ${esc(t.label)}
          </button>`
          )
          .join('')}
      </div>

      ${renderTutorPrepPanel()}

      ${body}
    `;
  }

  function handleClick(btn, helpers) {
    const act = btn.dataset.hwAction;
    if (!act) return false;
    const { render, updateChrome, showToast } = helpers;

    if (act === 'prep-toggle') {
      hwUi.showTutorPrep = !hwUi.showTutorPrep;
      render();
      return true;
    }

    if (act === 'prep-check') {
      const key = btn.dataset.prepKey;
      if (key) {
        hwUi.prepChecks[key] = !hwUi.prepChecks[key];
        render();
      }
      return true;
    }

    if (act === 'prep-copy') {
      const summary = buildTutorPrepExportText();
      copyTextToClipboard(summary, 'hw-tutor-prep-export');
      showToast('Full tutor prep copied to clipboard! 📋');
      return true;
    }

    if (act === 'tab') {
      hwUi.tab = btn.dataset.tab || 'ser-estar';
      render();
      return true;
    }

    if (act === 'toggle-ref') {
      hwUi.showRefCard = !hwUi.showRefCard;
      render();
      return true;
    }

    if (act === 'select-ws') {
      hwUi.activeWorksheetId = btn.dataset.wsId;
      hwUi.seIdx = 0;
      hwUi.seChosenVerb = null;
      hwUi.seChosenForm = null;
      render();
      return true;
    }

    if (act === 'se-mode') {
      hwUi.seMode = btn.dataset.mode || 'guided';
      render();
      return true;
    }

    if (act === 'se-prev') {
      hwUi.seIdx = Math.max(0, hwUi.seIdx - 1);
      hwUi.seChosenVerb = null;
      hwUi.seChosenForm = null;
      render();
      return true;
    }

    if (act === 'se-next') {
      const ws = HOMEWORK.SER_ESTAR_WORKSHEETS.find((w) => w.id === hwUi.activeWorksheetId);
      if (ws) hwUi.seIdx = Math.min(ws.items.length - 1, hwUi.seIdx + 1);
      hwUi.seChosenVerb = null;
      hwUi.seChosenForm = null;
      render();
      return true;
    }

    if (act === 'se-pick-verb') {
      hwUi.seChosenVerb = btn.dataset.verb;
      hwUi.seChosenForm = null;
      render();
      return true;
    }

    if (act === 'se-pick-form') {
      const ws = HOMEWORK.SER_ESTAR_WORKSHEETS.find((w) => w.id === hwUi.activeWorksheetId);
      const item = ws && ws.items[hwUi.seIdx];
      hwUi.seChosenForm = btn.dataset.form;
      if (item) {
        const valid = [...item.answers, ...(item.alsoAcceptAnswers || [])];
        if (valid.includes(hwUi.seChosenForm)) {
          const xp = Storage.markHomeworkSolved(item.id, 5);
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
          Audio.speak(`${item.before} ${hwUi.seChosenForm} ${item.after}`);
          if (xp > 0) showToast(`Perfeito! +${xp} XP`);
          updateChrome();
        } else {
          playSfx('wrong');
        }
      }
      render();
      return true;
    }

    if (act === 'se-check-one') {
      const id = btn.dataset.itemId;
      const ws = HOMEWORK.SER_ESTAR_WORKSHEETS.find((w) => w.id === hwUi.activeWorksheetId);
      const item = ws && ws.items.find((i) => i.id === id);
      if (item) {
        hwUi.seTypedChecked[id] = true;
        const val = hwUi.seTypedInputs[id] || '';
        const valid = [...item.answers, ...(item.alsoAcceptAnswers || [])];
        if (valid.some((a) => Audio.normalizePt(a) === Audio.normalizePt(val))) {
          const xp = Storage.markHomeworkSolved(id, 5);
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
          Audio.speak(`${item.before} ${item.answers[0]} ${item.after}`);
          if (xp > 0) showToast(`Correct! +${xp} XP`);
          updateChrome();
        } else {
          playSfx('wrong');
        }
      }
      render();
      return true;
    }

    if (act === 'se-check-all') {
      const ws = HOMEWORK.SER_ESTAR_WORKSHEETS.find((w) => w.id === hwUi.activeWorksheetId);
      let gained = 0;
      let okCount = 0;
      if (ws) {
        ws.items.forEach((item) => {
          hwUi.seTypedChecked[item.id] = true;
          const val = hwUi.seTypedInputs[item.id] || '';
          const valid = [...item.answers, ...(item.alsoAcceptAnswers || [])];
          if (valid.some((a) => Audio.normalizePt(a) === Audio.normalizePt(val))) {
            okCount += 1;
            gained += Storage.markHomeworkSolved(item.id, 5);
          }
        });
        if (okCount === ws.items.length) {
          Storage.completeQuestStep('drillDone');
          playSfx('celebration');
        } else if (okCount > 0) {
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
        } else {
          playSfx('wrong');
        }
      }
      if (gained > 0) showToast(`Worksheet checked! +${gained} XP`);
      updateChrome();
      render();
      return true;
    }

    if (act === 'se-clear-all') {
      const ws = HOMEWORK.SER_ESTAR_WORKSHEETS.find((w) => w.id === hwUi.activeWorksheetId);
      if (ws) {
        ws.items.forEach((item) => {
          delete hwUi.seTypedInputs[item.id];
          delete hwUi.seTypedChecked[item.id];
        });
      }
      render();
      return true;
    }

    // Conjugation table
    if (act === 'conj-check') {
      hwUi.conjChecked = true;
      let okCount = 0;
      HOMEWORK.CONJUGATION_DRILL_ROWS.forEach((r) => {
        if (Audio.normalizePt(hwUi.conjInputs[`estar-${r.pronoun}`]) === Audio.normalizePt(r.estar)) okCount += 1;
        if (Audio.normalizePt(hwUi.conjInputs[`ser-${r.pronoun}`]) === Audio.normalizePt(r.ser)) okCount += 1;
      });
      if (okCount === HOMEWORK.CONJUGATION_DRILL_ROWS.length * 2) {
        const xp = Storage.markHomeworkSolved('hw-conj-table', 25);
        Storage.completeQuestStep('drillDone');
        playSfx('celebration');
        showToast(xp > 0 ? `All 16 conjugations nailed! +${xp} XP` : 'All 16 conjugations nailed! ✓');
        updateChrome();
      } else if (okCount > 0) {
        playSfx('correct');
      } else {
        playSfx('wrong');
      }
      render();
      return true;
    }

    if (act === 'conj-reveal') {
      HOMEWORK.CONJUGATION_DRILL_ROWS.forEach((r) => {
        hwUi.conjInputs[`estar-${r.pronoun}`] = r.estar;
        hwUi.conjInputs[`ser-${r.pronoun}`] = r.ser;
      });
      hwUi.conjChecked = true;
      render();
      return true;
    }

    if (act === 'conj-clear') {
      hwUi.conjInputs = {};
      hwUi.conjChecked = false;
      render();
      return true;
    }

    // Pronouns
    if (act === 'pr-filter') {
      hwUi.prFilter = btn.dataset.set || 'all';
      render();
      return true;
    }

    if (act === 'pr-pick') {
      const id = btn.dataset.prId;
      const choice = btn.dataset.choice;
      const item = HOMEWORK.PRONOUN_EXERCISES.find((p) => p.id === id);
      hwUi.prPicked[id] = choice;
      if (item && choice === item.answer) {
        const xp = Storage.markHomeworkSolved(id, 5);
        Storage.completeQuestStep('drillDone');
        playSfx('correct');
        Audio.speak(item.fullPt);
        if (xp > 0) showToast(`Certo! +${xp} XP`);
        updateChrome();
      } else {
        playSfx('wrong');
      }
      render();
      return true;
    }

    // Food sub-tabs
    if (act === 'food-sub') {
      hwUi.foodSub = btn.dataset.sub || 'study';
      if (hwUi.foodSub === 'quiz' && !hwUi.foodQuizOrder.length) initFoodQuiz(false);
      render();
      return true;
    }

    if (act === 'food-quiz-start') {
      initFoodQuiz(btn.dataset.mode === 'diana');
      render();
      return true;
    }

    if (act === 'food-quiz-check') {
      const f = HOMEWORK.TUTOR_FOODS.find((item) => item.id === hwUi.foodQuizOrder[hwUi.foodQuizIdx]);
      if (f) {
        const actual = Audio.normalizePt(hwUi.foodQuizInput).replace(/^(o|a|os|as)\s+/, '');
        const accepted = [f.pt, f.alt, f.plural].filter(Boolean).map((s) => Audio.normalizePt(s));
        const ok = accepted.includes(actual);
        hwUi.foodQuizChecked = true;
        hwUi.foodQuizCorrect = ok;
        if (ok) {
          hwUi.foodQuizScore += 1;
          Storage.addXp(5);
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
          updateChrome();
        } else {
          playSfx('wrong');
        }
        Audio.speak(`${f.article} ${f.pt}`);
      }
      render();
      return true;
    }

    if (act === 'food-quiz-next') {
      hwUi.foodQuizIdx += 1;
      hwUi.foodQuizInput = '';
      hwUi.foodQuizChecked = false;
      hwUi.foodQuizCorrect = false;
      if (hwUi.foodQuizIdx >= hwUi.foodQuizOrder.length) {
        playSfx('celebration');
      }
      render();
      const inp = document.getElementById('hw-food-input');
      if (inp) inp.focus();
      return true;
    }

    // Crie Frases
    if (act === 'cf-cat') {
      hwUi.cfCategory = btn.dataset.cat || 'all';
      const first = HOMEWORK.CRIE_FRASES_PROMPTS.find((p) => hwUi.cfCategory === 'all' || p.category === hwUi.cfCategory);
      if (first) {
        hwUi.cfActiveId = first.id;
        hwUi.cfInput = '';
        hwUi.cfResult = null;
        hwUi.cfShowSample = false;
      }
      render();
      return true;
    }

    if (act === 'cf-select') {
      hwUi.cfActiveId = btn.dataset.cfId;
      hwUi.cfInput = '';
      hwUi.cfResult = null;
      hwUi.cfShowSample = false;
      render();
      return true;
    }

    if (act === 'cf-starter') {
      hwUi.cfInput = btn.dataset.starter || '';
      hwUi.cfResult = null;
      render();
      const inp = document.getElementById('hw-cf-input');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
      return true;
    }

    if (act === 'cf-toggle-sample') {
      hwUi.cfShowSample = !hwUi.cfShowSample;
      render();
      return true;
    }

    if (act === 'cf-check') {
      const promptObj = HOMEWORK.CRIE_FRASES_PROMPTS.find((p) => p.id === hwUi.cfActiveId);
      if (promptObj) {
        hwUi.cfResult = evaluateSentence(hwUi.cfInput, promptObj);
        if (hwUi.cfResult.ok) {
          const xp = Storage.markHomeworkSolved(promptObj.id, 10);
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
          Audio.speak(hwUi.cfInput);
          if (xp > 0) showToast(`Ótima frase! +${xp} XP`);
          updateChrome();
        } else {
          playSfx('wrong');
        }
      }
      render();
      return true;
    }

    // Insert Portuguese accent into any homework input
    if (act === 'insert-char') {
      const targetId = btn.dataset.target;
      const ch = btn.dataset.char || '';
      const inp = document.getElementById(targetId);
      if (inp) {
        const start = inp.selectionStart ?? inp.value.length;
        const end = inp.selectionEnd ?? inp.value.length;
        const nextVal = inp.value.slice(0, start) + ch + inp.value.slice(end);
        inp.value = nextVal;
        if (targetId === 'hw-food-input') {
          hwUi.foodQuizInput = nextVal;
          const checkBtn = document.querySelector('[data-hw-action="food-quiz-check"]');
          if (checkBtn) checkBtn.disabled = !nextVal.trim();
        } else if (targetId === 'hw-cf-input') {
          hwUi.cfInput = nextVal;
        } else if (targetId === 'hw-cust-pt') {
          hwUi.customPt = nextVal;
        }
        inp.focus();
        inp.setSelectionRange(start + ch.length, start + ch.length);
      }
      return true;
    }

    // About You & Cody/Kelly Dialogue handlers
    if (act === 'bio-gender') {
      const nextGender = btn.dataset.gender === 'f' ? 'f' : 'm';
      Storage.saveDraft('bioGender', nextGender);
      Storage.saveDraft('bioText', buildGeneratedBio());
      render();
      return true;
    }

    if (act === 'bio-generate') {
      Storage.saveDraft('bioText', buildGeneratedBio());
      showToast('Self-introduction updated!');
      render();
      return true;
    }

    if (act === 'speak-cody') {
      const ta = document.getElementById('hw-cody-textarea');
      const raw = (ta && ta.value) || defaultCodyKelly();
      const spoken = raw
        .split(/\r?\n/)
        .map((line) => line.replace(/^[A-Za-zÀ-ÿ\s]+:\s*/, '').trim())
        .filter(Boolean)
        .join(' ... ');
      Audio.speak(spoken);
      return true;
    }

    if (act === 'reset-cody') {
      Storage.saveDraft('codyKelly', defaultCodyKelly());
      showToast('Starter template restored');
      render();
      return true;
    }

    if (act === 'copy-text') {
      const targetId = btn.dataset.copyTarget;
      const ta = document.getElementById(targetId);
      if (ta && ta.value) {
        copyTextToClipboard(ta.value, targetId);
        showToast('Copied to clipboard for your tutor! 📋');
      }
      return true;
    }

    // Custom Tutor Notes handlers
    if (act === 'custom-add') {
      const card = Storage.addCustomCard({
        pt: hwUi.customPt,
        en: hwUi.customEn,
        tip: hwUi.customTip
      });
      if (!card) {
        showToast('Enter both Portuguese and English first!');
        return true;
      }
      hwUi.customPt = '';
      hwUi.customEn = '';
      hwUi.customTip = '';
      showToast(`Added "${card.pt}" to your Flashcards & Phrasebook!`);
      updateChrome();
      render();
      return true;
    }

    if (act === 'custom-bulk-add') {
      const count = Storage.bulkAddCustomCards(hwUi.bulkText);
      if (count === 0) {
        showToast('Use "Portuguese = English", one per line.');
        return true;
      }
      hwUi.bulkText = '';
      showToast(`Imported ${count} tutor cards into Flashcards & Shadowing!`);
      updateChrome();
      render();
      return true;
    }

    if (act === 'custom-delete') {
      Storage.removeCustomCard(btn.dataset.cardId);
      showToast('Card removed');
      updateChrome();
      render();
      return true;
    }

    // Cognate mini-check
    if (act === 'cog-check') {
      const id = btn.dataset.cogId;
      const pat = HOMEWORK.COGNATE_PATTERNS.find((p) => p.id === id);
      if (pat) {
        hwUi.cogChecked[id] = true;
        if (Audio.normalizePt(hwUi.cogInputs[id]) === Audio.normalizePt(pat.quiz.pt)) {
          const xp = Storage.markHomeworkSolved(id, 5);
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
          Audio.speak(pat.quiz.pt);
          if (xp > 0) showToast(`Exatamente! +${xp} XP`);
          updateChrome();
        } else {
          playSfx('wrong');
        }
      }
      render();
      return true;
    }

    // False-Friend Crusher handlers
    if (act === 'ff-filter') {
      hwUi.ffFilter = btn.dataset.filter || 'all';
      render();
      return true;
    }

    if (act === 'ff-pick') {
      const id = btn.dataset.ffId;
      const optIdx = Number(btn.dataset.optIdx);
      const ffList = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
      const item = ffList.find((entry) => entry.id === id);
      if (item && !Number.isNaN(optIdx)) {
        hwUi.ffPicked[id] = optIdx;
        if (optIdx === item.quizAnswer) {
          const xp = Storage.markHomeworkSolved('ff-' + item.id, 8);
          Storage.completeQuestStep('drillDone');
          playSfx('correct');
          Audio.speak(item.examplePt);
          if (xp > 0) showToast(`False friend crushed! +${xp} XP`);
          updateChrome();
        } else {
          playSfx('wrong');
        }
      }
      render();
      return true;
    }

    return false;
  }

  function handleInput(target) {
    if (!target) return false;
    if (target.dataset.hwFfSearch) {
      hwUi.ffSearch = target.value;
      const grid = document.getElementById('hw-ff-grid');
      if (grid) {
        grid.innerHTML = renderFalseFriendsCardsHtml();
      }
      return true;
    }
    if (target.dataset.hwSeInput) {
      hwUi.seTypedInputs[target.dataset.hwSeInput] = target.value;
      return true;
    }
    if (target.dataset.hwConj) {
      hwUi.conjInputs[target.dataset.hwConj] = target.value;
      return true;
    }
    if (target.id === 'hw-food-input') {
      hwUi.foodQuizInput = target.value;
      const checkBtn = document.querySelector('[data-hw-action="food-quiz-check"]');
      if (checkBtn) checkBtn.disabled = !target.value.trim();
      return true;
    }
    if (target.id === 'hw-cf-input') {
      hwUi.cfInput = target.value;
      return true;
    }
    if (target.dataset.hwCogInput) {
      hwUi.cogInputs[target.dataset.hwCogInput] = target.value;
      return true;
    }
    if (target.dataset.hwBio) {
      hwUi[target.dataset.hwBio] = target.value;
      return true;
    }
    if (target.dataset.hwDraft) {
      Storage.saveDraft(target.dataset.hwDraft, target.value);
      return true;
    }
    if (target.dataset.hwCust) {
      hwUi[target.dataset.hwCust] = target.value;
      return true;
    }
    return false;
  }

  function handleChange(target, helpers) {
    if (!target) return false;
    if (target.dataset.hwBioSel) {
      hwUi[target.dataset.hwBioSel] = target.value;
      Storage.saveDraft('bioText', buildGeneratedBio());
      helpers.render();
      return true;
    }
    if (!target.dataset.hwQa) return false;
    hwUi[target.dataset.hwQa] = target.value;
    helpers.render();
    return true;
  }

  function openTab(tabName) {
    if (tabName) hwUi.tab = tabName;
  }

  FB.HomeworkUI = {
    renderHomeworkView,
    handleClick,
    handleInput,
    handleChange,
    openTab,
    getHomeworkProgress
  };
})(window);
