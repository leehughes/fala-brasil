(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { CURRICULUM, GRAMMAR_PACK, STAGE2_PACK, RESEARCH_PACK, Storage, Audio, SFX } = FB;

  const grUi = {
    tab: 'ser-estar', // 'ser-estar' | 'regular' | 'past' | 'possessives' | 'contractions' | 'questions' | 'street'
    activeVerb: 'ser',
    activePowerChunkId: 'pc-querer',
    powerChunkPicked: {},
    drills: {
      ser: { idx: 0, score: 0, picked: null },
      regular: { idx: 0, score: 0, picked: null },
      past: { idx: 0, score: 0, picked: null },
      possessives: { idx: 0, score: 0, picked: null },
      contractions: { idx: 0, score: 0, picked: null },
      questions: { idx: 0, score: 0, picked: null },
      street: { idx: 0, score: 0, picked: null }
    }
  };

  function playSfx(kind) {
    if (!SFX) return;
    if (kind === 'correct' && typeof SFX.playCorrect === 'function') SFX.playCorrect();
    else if (kind === 'wrong' && typeof SFX.playWrong === 'function') SFX.playWrong();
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

  function getSpeakTextForDrillQuestion(q) {
    if (!q) return '';
    if (q.prompt && q.prompt.includes('___')) {
      return q.prompt.replace('___', q.answer).replace(/\s*\([^)]*\)\s*$/, '');
    }
    return q.answer || '';
  }

  function renderGenericDrill(drillKey, list, title) {
    if (!list || !list.length) return '';
    const st = grUi.drills[drillKey];
    const q = list[st.idx];
    const answered = st.picked !== null;
    const isRight = st.picked === q.answer;
    const speakFull = getSpeakTextForDrillQuestion(q);

    return `
      <div class="drill-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
          <span class="badge badge-gold">${esc(title)} · ${st.idx + 1}/${list.length}</span>
          <span style="font-size:0.85rem;font-weight:700;color:var(--ink-muted);">Score: ${st.score}/${list.length}</span>
        </div>

        <div style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;margin-bottom:4px;" lang="pt-BR">${esc(q.prompt)}</div>
        <div style="font-size:0.9rem;color:var(--ink-muted);margin-bottom:14px;">${esc(q.en)}</div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          ${q.options
            .map((opt) => {
              let cls = 'btn btn-secondary';
              if (answered) {
                if (opt === q.answer) cls = 'btn btn-soft-green';
                else if (opt === st.picked) cls = 'btn btn-danger-outline';
              }
              return `<button type="button" class="${cls}" lang="pt-BR" data-gr-action="drill-pick" data-drill="${drillKey}" data-opt="${esc(opt)}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
            })
            .join('')}
        </div>

        ${answered
          ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
               <span style="font-size:0.88rem;font-weight:700;color:${isRight ? 'var(--green-ink)' : 'var(--coral-ink)'};">
                 ${isRight ? '✓ Perfeito! ' : `Answer: "${esc(q.answer)}". `}${esc(q.why)}
               </span>
               <div class="audio-controls">
                 <button type="button" class="btn-audio" data-action="speak" data-text="${esc(speakFull)}">${audioSvg()} Hear</button>
                 <button type="button" class="btn btn-primary btn-sm" data-gr-action="drill-next" data-drill="${drillKey}">
                   ${st.idx + 1 < list.length ? 'Next →' : 'Restart ↺'}
                 </button>
               </div>
             </div>`
          : ''}
      </div>
    `;
  }

  function renderPowerChunksCard() {
    const chunks = (RESEARCH_PACK && RESEARCH_PACK.POWER_CHUNKS) || [];
    if (!chunks.length) return '';
    const activeIdx = Math.max(0, chunks.findIndex((c) => c.id === grUi.activePowerChunkId));
    const active = chunks[activeIdx] || chunks[0];
    const drillItem = active.drill && active.drill[0];
    const picked = grUi.powerChunkPicked[active.id] || null;
    const isRight = drillItem && picked === drillItem.answer;
    const drillSpeak = drillItem ? getSpeakTextForDrillQuestion(drillItem) : '';

    return `
      <section class="grammar-card" style="margin-bottom:22px;border-color:#E7D097;background:linear-gradient(180deg,#FFFFFF 0%,#FFFBF0 100%);" aria-labelledby="power-chunks-heading">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <div>
            <span class="badge badge-gold" style="margin-bottom:6px;">⚡ Pareto 80/20 Power-Verb Frames</span>
            <h2 id="power-chunks-heading">6 Carrier Verbs Unlock ~80% of Everyday Speech</h2>
            <p class="section-sub">Lock in these 6 frames and drop any infinitive (or <strong lang="pt-BR">a gente</strong>) right after — zero heavy conjugation tables needed.</p>
          </div>
        </div>

        <div class="verb-tabs" role="tablist" aria-label="Choose a power verb frame">
          ${chunks
            .map(
              (c) => `
            <button type="button" role="tab" class="verb-tab ${c.id === active.id ? 'is-active' : ''}" aria-selected="${c.id === active.id ? 'true' : 'false'}" data-gr-action="pc-select" data-pc-id="${esc(c.id)}" lang="pt-BR">
              ${esc(c.verb.split('(')[0].trim())}${grUi.powerChunkPicked[c.id] === (c.drill && c.drill[0] && c.drill[0].answer) ? ' ✓' : ''}
            </button>`
            )
            .join('')}
        </div>

        <div class="hw-sentence-box" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="badge badge-teal" lang="pt-BR">${esc(active.verb)}</span>
              <div style="font-family:var(--font-display);font-size:1.22rem;font-weight:800;color:var(--green-ink);margin-top:6px;" lang="pt-BR">${esc(active.frame)}</div>
              <div style="font-size:0.9rem;color:var(--ink-muted);margin-top:2px;">${esc(active.en)}</div>
            </div>
          </div>
          <div class="phrase-tip" style="margin-top:10px;">
            <strong>80/20 Shortcut:</strong> ${esc(active.tip)}
          </div>
        </div>

        <div class="phrase-cards-grid" style="margin-bottom:${drillItem ? '14px' : '0'};">
          ${(active.examples || [])
            .map(
              (ex) => `
            <div class="phrase-example" style="flex-direction:column;align-items:stretch;gap:8px;">
              <div>
                <div class="phrase-example-pt" lang="pt-BR">${esc(ex.pt)}</div>
                <div class="phrase-example-en">${esc(ex.en)}</div>
                <div class="phonetic-pill" style="margin-top:6px;">🗣 ${esc(ex.phonetic)}</div>
              </div>
              <div class="audio-controls">
                <button type="button" class="btn-audio" style="min-height:38px;padding:5px 11px;font-size:0.8rem;" data-action="speak" data-text="${esc(ex.pt)}">${audioSvg()} Hear</button>
                <button type="button" class="btn-audio btn-audio-slow" style="min-height:38px;padding:5px 10px;font-size:0.8rem;" data-action="speak-slow" data-text="${esc(ex.pt)}">🐢 Slow</button>
              </div>
            </div>`
            )
            .join('')}
        </div>

        ${drillItem
          ? `<div class="drill-box">
               <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
                 <span class="badge badge-gold">Power-Verb Quick Drill · ${activeIdx + 1}/${chunks.length}</span>
               </div>
               <div style="font-family:var(--font-display);font-size:1.15rem;font-weight:800;margin-bottom:3px;" lang="pt-BR">${esc(drillItem.prompt)}</div>
               <div style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:12px;">${esc(drillItem.en)}</div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                 ${drillItem.options
                   .map((opt) => {
                     let cls = 'btn btn-secondary';
                     if (picked !== null) {
                       if (opt === drillItem.answer) cls = 'btn btn-soft-green';
                       else if (opt === picked) cls = 'btn btn-danger-outline';
                     }
                     return `<button type="button" class="${cls}" lang="pt-BR" data-gr-action="pc-drill-pick" data-pc-id="${esc(active.id)}" data-opt="${esc(opt)}" ${picked !== null ? 'disabled' : ''}>${esc(opt)}</button>`;
                   })
                   .join('')}
               </div>
               ${picked !== null
                 ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                      <span style="font-size:0.86rem;font-weight:700;color:${isRight ? 'var(--green-ink)' : 'var(--coral-ink)'};">
                        ${isRight ? '✓ Perfeito! ' : `Answer: "${esc(drillItem.answer)}". `}${esc(drillItem.why)}
                      </span>
                      <div class="audio-controls">
                        <button type="button" class="btn-audio" data-action="speak" data-text="${esc(drillSpeak)}">${audioSvg()} Hear</button>
                        <button type="button" class="btn btn-primary btn-sm" data-gr-action="pc-next">Next Power Verb →</button>
                      </div>
                    </div>`
                 : ''}
             </div>`
          : ''}
      </section>
    `;
  }

  function renderSerEstarCoreTab() {
    const g = CURRICULUM.GRAMMAR_GUIDES;
    const se = g.serVsEstar;
    const activeVerbObj = g.verbs.find((v) => v.infinitive === grUi.activeVerb) || g.verbs[0];

    return `
      ${renderPowerChunksCard()}

      <section class="grammar-card" style="margin-bottom:22px;" aria-labelledby="ser-estar-heading">
        <h2 id="ser-estar-heading">${esc(se.title)}</h2>
        <p class="section-sub">${esc(se.summary)}</p>

        <div class="ser-estar-cols">
          <div class="ser-box">
            <h3>SER — Permanent / Identity</h3>
            <ul class="point-list">
              ${se.serPoints
                .map(
                  (p) => `<li><strong>${esc(p.label)}:</strong> <span lang="pt-BR">${esc(p.pt)}</span> <span style="color:var(--ink-muted);">(${esc(p.en)})</span></li>`
                )
                .join('')}
            </ul>
          </div>
          <div class="estar-box">
            <h3>ESTAR — Right Now / Mood / Location</h3>
            <ul class="point-list">
              ${se.estarPoints
                .map(
                  (p) => `<li><strong>${esc(p.label)}:</strong> <span lang="pt-BR">${esc(p.pt)}</span> <span style="color:var(--ink-muted);">(${esc(p.en)})</span></li>`
                )
                .join('')}
            </ul>
          </div>
        </div>

        ${renderGenericDrill('ser', se.drill, 'Interactive Ser/Estar Drill')}
      </section>

      <section class="grammar-card" style="margin-bottom:22px;" aria-labelledby="verbs-heading">
        <h2 id="verbs-heading">Top 6 Everyday Brazilian Verbs</h2>
        <p class="section-sub">Notice how <strong lang="pt-BR">você</strong> and <strong lang="pt-BR">a gente</strong> ("we" in spoken Brazil) share the exact same easy verb form!</p>

        <div class="verb-tabs" role="tablist" aria-label="Choose a verb">
          ${g.verbs
            .map(
              (v) => `
            <button type="button" role="tab" class="verb-tab ${v.infinitive === activeVerbObj.infinitive ? 'is-active' : ''}" aria-selected="${v.infinitive === activeVerbObj.infinitive ? 'true' : 'false'}" data-gr-action="select-verb" data-verb="${v.infinitive}" lang="pt-BR">
              ${esc(v.infinitive)}
            </button>`
            )
            .join('')}
        </div>

        <div style="margin-bottom:10px;font-weight:700;color:var(--green-ink);">
          <span lang="pt-BR" style="font-size:1.1rem;">${esc(activeVerbObj.infinitive)}</span> — ${esc(activeVerbObj.meaning)}
        </div>

        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Pronoun</th><th>Form</th><th>Real Example</th><th>Audio</th></tr>
            </thead>
            <tbody>
              ${activeVerbObj.rows
                .map(
                  (r) => `
                <tr>
                  <td lang="pt-BR" style="font-weight:600;color:var(--ink-muted);">${esc(r.pronoun)}</td>
                  <td lang="pt-BR" style="font-weight:800;color:var(--green-ink);">${esc(r.form)}</td>
                  <td lang="pt-BR">${esc(r.ex)}</td>
                  <td>
                    <button type="button" class="btn-audio" style="min-height:38px;padding:5px 10px;font-size:0.8rem;" data-action="speak" data-text="${esc(r.ex)}" aria-label="Listen to ${esc(r.ex)}">
                      ${audioSvg()} Hear
                    </button>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderRegularVerbsTab() {
    const groupsHtml = GRAMMAR_PACK.REGULAR_VERB_GROUPS.map((grp) => `
      <article class="grammar-card">
        <span class="badge ${grp.color === 'green' ? 'badge-green' : grp.color === 'teal' ? 'badge-teal' : 'badge-gold'}" style="margin-bottom:8px;">Regular ${esc(grp.ending)} Verbs</span>
        <h3 style="font-size:1.15rem;margin-bottom:4px;" lang="pt-BR">${esc(grp.model)}</h3>
        <p style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:12px;">Also works for: ${esc(grp.moreVerbs)}</p>
        <table class="data-table" style="font-size:0.86rem;">
          <thead><tr><th>Subject</th><th>Ending</th><th>Form</th><th>Audio</th></tr></thead>
          <tbody>
            ${grp.rows
              .map(
                (r) => `
              <tr>
                <td>${esc(r.pronoun)}</td>
                <td style="font-family:var(--font-mono);font-weight:800;color:var(--teal-ink);">${esc(r.suffix)}</td>
                <td lang="pt-BR"><strong>${esc(r.form)}</strong></td>
                <td>
                  <button type="button" class="btn-audio" style="min-height:34px;padding:3px 9px;font-size:0.76rem;" data-action="speak" data-text="${esc(r.ex)}" aria-label="Listen to ${esc(r.ex)}">${audioSvg()}</button>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </article>
    `).join('');

    return `
      ${renderPowerChunksCard()}

      <section class="grammar-card" style="margin-bottom:20px;">
        <h2>Unlock 100s of Verbs: Regular Present Tense (-AR / -ER / -IR)</h2>
        <p class="section-sub" style="margin-bottom:16px;">
          Drop the last two letters (<strong>-ar, -er, -ir</strong>) and snap on just 4 Brazilian endings! Notice your homework already uses <strong lang="pt-BR">jogar, gostar, comer, beber, estudar</strong>.
        </p>
        ${renderGenericDrill('regular', GRAMMAR_PACK.REGULAR_VERB_DRILL, 'Regular Verb Practice')}
      </section>

      <div class="grammar-grid">${groupsHtml}</div>
    `;
  }

  function renderPastTenseTab() {
    if (!STAGE2_PACK) return '';
    const groupsHtml = STAGE2_PACK.PAST_REGULAR_GROUPS.map((grp) => `
      <article class="grammar-card">
        <span class="badge ${grp.color === 'green' ? 'badge-green' : grp.color === 'teal' ? 'badge-teal' : 'badge-gold'}" style="margin-bottom:8px;">${esc(grp.ending)}</span>
        <h3 style="font-size:1.15rem;margin-bottom:4px;" lang="pt-BR">${esc(grp.model)}</h3>
        <p style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:12px;">Also works for: ${esc(grp.moreVerbs)}</p>
        <table class="data-table" style="font-size:0.86rem;">
          <thead><tr><th>Subject</th><th>Ending</th><th>Form</th><th>Audio</th></tr></thead>
          <tbody>
            ${grp.rows
              .map(
                (r) => `
              <tr>
                <td>${esc(r.pronoun)}</td>
                <td style="font-family:var(--font-mono);font-weight:800;color:var(--teal-ink);">${esc(r.suffix)}</td>
                <td lang="pt-BR"><strong>${esc(r.form)}</strong></td>
                <td>
                  <button type="button" class="btn-audio" style="min-height:34px;padding:3px 9px;font-size:0.76rem;" data-action="speak" data-text="${esc(r.ex)}" aria-label="Listen to ${esc(r.ex)}">${audioSvg()}</button>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </article>
    `).join('');

    const irregHtml = STAGE2_PACK.PAST_IRREGULAR_TOP4.map((v) => `
      <tr>
        <td lang="pt-BR"><strong>${esc(v.verb)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(v.note)}</div></td>
        <td lang="pt-BR"><strong>${esc(v.eu)}</strong></td>
        <td lang="pt-BR"><strong>${esc(v.voce)}</strong></td>
        <td lang="pt-BR"><strong>${esc(v.nos)}</strong></td>
        <td lang="pt-BR"><strong>${esc(v.eles)}</strong></td>
        <td>
          <button type="button" class="btn-audio" style="min-height:36px;padding:4px 10px;font-size:0.8rem;" data-action="speak" data-text="${esc(v.ex)}" aria-label="Listen to ${esc(v.ex)}">${audioSvg()} Hear</button>
        </td>
      </tr>
    `).join('');

    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <span class="badge badge-teal" style="margin-bottom:6px;">A1 → A2 Milestone</span>
        <h2>Simple Past Tense (<span lang="pt-BR">Pretérito Perfeito</span>) — Talk About Yesterday!</h2>
        <p class="section-sub" style="margin-bottom:16px;">
          Tell your tutor what you ate (<strong lang="pt-BR">comi</strong>), did (<strong lang="pt-BR">fiz</strong>), studied (<strong lang="pt-BR">estudei</strong>), and where you went (<strong lang="pt-BR">fui</strong>)!
        </p>
        ${renderGenericDrill('past', STAGE2_PACK.PAST_DRILL, 'Simple Past Drill')}
      </section>

      <div class="grammar-grid" style="margin-bottom:20px;">${groupsHtml}</div>

      <section class="grammar-card">
        <h3>Top 4 Must-Know Irregular Past Verbs</h3>
        <div style="overflow-x:auto;margin-top:12px;">
          <table class="data-table">
            <thead>
              <tr><th>Verb</th><th>Eu</th><th>Você / Ele / Ela / A gente</th><th>Nós</th><th>Vocês / Eles</th><th>Example</th></tr>
            </thead>
            <tbody>${irregHtml}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderPossessivesTab() {
    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <h2>Possessives (My, Your, His, Her, Our, Their)</h2>
        <p class="section-sub" style="margin-bottom:14px;">
          <strong>Rule #1:</strong> <strong lang="pt-BR">meu/minha</strong> matches the <em>thing owned</em> (not you!) — a man says <em lang="pt-BR">minha irmã</em> because "irmã" is feminine.<br>
          <strong>Rule #2 (Huge Brazil Tip!):</strong> Brazilians use <strong lang="pt-BR">seu/sua</strong> for <em>your</em>, and prefer <strong lang="pt-BR">dele / dela</strong> (after the noun) for <em>his / her</em> (<em lang="pt-BR">o nome dela é Teresa</em>)!
        </p>

        <div style="overflow-x:auto;margin-bottom:18px;">
          <table class="data-table">
            <thead><tr><th>English</th><th>Masculine</th><th>Feminine</th><th>Real Homework Examples</th></tr></thead>
            <tbody>
              ${GRAMMAR_PACK.POSSESSIVE_TABLE.map(
                (r) => `
                <tr>
                  <td style="font-weight:700;">${esc(r.owner)}</td>
                  <td lang="pt-BR" style="font-weight:800;color:var(--green-ink);">${esc(r.masc)}</td>
                  <td lang="pt-BR" style="font-weight:800;color:var(--teal-ink);">${esc(r.fem)}</td>
                  <td lang="pt-BR" style="font-size:0.86rem;color:var(--ink-muted);">${esc(r.ex)}</td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>

        ${renderGenericDrill('possessives', GRAMMAR_PACK.POSSESSIVE_DRILL, 'Possessives Drill')}
      </section>
    `;
  }

  function renderContractionsTab() {
    const g = CURRICULUM.GRAMMAR_GUIDES;
    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <h2>Preposition Contractions (no / na / do / da / pro / pra / em casa)</h2>
        <p class="section-sub" style="margin-bottom:14px;">
          In Brazilian Portuguese, <strong>em + o/a</strong> ALWAYS fuses into <strong lang="pt-BR">no / na</strong> ("in/at the"), and <strong>de + o/a</strong> fuses into <strong lang="pt-BR">do / da</strong> ("of/from the"). Exception: "at home" has NO article → <strong lang="pt-BR">em casa</strong>!
        </p>

        ${renderGenericDrill('contractions', GRAMMAR_PACK.CONTRACTION_DRILL, 'Contractions Drill (From Your Homework)')}
      </section>

      <div class="grammar-grid">
        <section class="grammar-card">
          <h3>Articles &amp; Gender</h3>
          <table class="data-table" style="margin-top:10px;">
            <thead><tr><th>Article</th><th>Meaning</th><th>Example</th></tr></thead>
            <tbody>
              ${g.articles
                .map(
                  (a) => `
                <tr>
                  <td lang="pt-BR" style="font-weight:800;color:var(--green-ink);">${esc(a.pt)}</td>
                  <td>${esc(a.en)}</td>
                  <td lang="pt-BR">${esc(a.ex)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </section>

        <section class="grammar-card">
          <h3>Everyday Fusion Table</h3>
          <table class="data-table" style="margin-top:10px;">
            <thead><tr><th>Fusion</th><th>Result</th><th>Hear Example</th></tr></thead>
            <tbody>
              ${g.contractions
                .map(
                  (c) => `
                <tr>
                  <td style="font-family:var(--font-mono);font-size:0.84rem;">${esc(c.formula)}</td>
                  <td lang="pt-BR" style="font-weight:800;color:var(--teal-ink);">${esc(c.result)}</td>
                  <td>
                    <button type="button" class="btn-audio" style="min-height:36px;padding:4px 10px;font-size:0.8rem;" data-action="speak" data-text="${esc(c.ex)}">
                      ${audioSvg()} <span lang="pt-BR">${esc(c.ex)}</span>
                    </button>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </section>
      </div>
    `;
  }

  function renderQuestionsTab() {
    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <h2>Question Words — Ask Your Tutor Back in Portuguese!</h2>
        <p class="section-sub" style="margin-bottom:14px;">
          Stop switching back to English when you have a question in class! Learn these 8 words and ask your tutor directly in Portuguese.
        </p>

        <div class="phrase-cards-grid" style="margin-bottom:20px;">
          ${GRAMMAR_PACK.QUESTION_WORDS.map(
            (qw) => `
            <article class="phrase-card" style="padding:16px;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:1.15rem;color:var(--green-ink);" lang="pt-BR">${esc(qw.pt)}</strong>
                <span class="badge badge-neutral">${esc(qw.en)}</span>
              </div>
              <div class="phonetic-pill">🗣 ${esc(qw.phonetic)}</div>
              <div class="phrase-example">
                <div>
                  <div class="phrase-example-pt" lang="pt-BR">${esc(qw.exPt)}</div>
                  <div class="phrase-example-en">${esc(qw.exEn)}</div>
                </div>
                <button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(qw.exPt)}" aria-label="Listen to ${esc(qw.exPt)}">${audioSvg()}</button>
              </div>
            </article>`
          ).join('')}
        </div>

        ${renderGenericDrill('questions', GRAMMAR_PACK.QUESTION_DRILL, 'Question Words Drill')}
      </section>
    `;
  }

  function renderStreetBrazilTab() {
    const enabled = Boolean(Storage.getState().preferences.streetBrazilHints);
    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="badge badge-gold" style="margin-bottom:6px;">Real Spoken Brazil Bridge</span>
            <h2>Street Brazil vs. Textbook Portuguese</h2>
            <p class="section-sub">Your tutor teaches clean textbook Portuguese (so you know the rules!). Here is how Brazilians naturally compress those exact phrases in everyday speech.</p>
          </div>
          <button type="button" class="toggle-chip" data-gr-action="toggle-street" aria-pressed="${enabled ? 'true' : 'false'}">
            ${enabled ? '🇧🇷 Street Hints On Across App' : 'Street Hints Off'}
          </button>
        </div>

        <div style="display:grid;gap:12px;margin-bottom:20px;">
          ${GRAMMAR_PACK.STREET_BRAZIL_GUIDE.map(
            (item) => `
            <div class="phrase-row">
              <div class="phrase-row-main">
                <div style="font-size:0.84rem;color:var(--ink-muted);">Textbook: <strong lang="pt-BR">${esc(item.textbook)}</strong> (${esc(item.en)})</div>
                <div style="font-family:var(--font-display);font-size:1.15rem;font-weight:800;color:var(--green-ink);margin-top:3px;" lang="pt-BR">
                  Street Brazil: ${esc(item.street)}
                </div>
                <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:4px;">${esc(item.tip)}</div>
              </div>
              <div class="audio-controls">
                <button type="button" class="btn-audio" data-action="speak" data-text="${esc(item.street)}">${audioSvg()} Hear Street</button>
                <button type="button" class="btn-audio btn-audio-slow" data-action="speak" data-text="${esc(item.textbook)}">Hear Textbook</button>
              </div>
            </div>`
          ).join('')}
        </div>

        ${RESEARCH_PACK && RESEARCH_PACK.STREET_BRAZIL_DRILL
          ? renderGenericDrill('street', RESEARCH_PACK.STREET_BRAZIL_DRILL, 'Street Brazil Quick-Check Drill')
          : ''}
      </section>
    `;
  }

  function renderGrammarView() {
    const tabs = [
      { id: 'ser-estar', label: 'Ser vs. Estar & Core' },
      { id: 'regular', label: '-AR / -ER / -IR Verbs' },
      { id: 'past', label: '⏪ Simple Past (Ontem)' },
      { id: 'possessives', label: 'Possessives (meu/dela)' },
      { id: 'contractions', label: 'Contractions (no/da)' },
      { id: 'questions', label: 'Question Words' },
      { id: 'street', label: '🇧🇷 Street Brazil' }
    ];

    let body = '';
    if (grUi.tab === 'ser-estar') body = renderSerEstarCoreTab();
    else if (grUi.tab === 'regular') body = renderRegularVerbsTab();
    else if (grUi.tab === 'past') body = renderPastTenseTab();
    else if (grUi.tab === 'possessives') body = renderPossessivesTab();
    else if (grUi.tab === 'contractions') body = renderContractionsTab();
    else if (grUi.tab === 'questions') body = renderQuestionsTab();
    else if (grUi.tab === 'street') body = renderStreetBrazilTab();

    return `
      <div class="section-header">
        <div>
          <h1>Bite-Sized Brazilian Grammar Studio</h1>
          <p class="section-sub">Every practical grammar bridge from Day 1 through real conversation — each with interactive drills and native audio.</p>
        </div>
      </div>

      <div class="hw-subnav" role="tablist" aria-label="Grammar topics">
        ${tabs
          .map(
            (t) => `
          <button type="button" role="tab" class="verb-tab ${grUi.tab === t.id ? 'is-active' : ''}" aria-selected="${grUi.tab === t.id ? 'true' : 'false'}" data-gr-action="tab" data-tab="${t.id}">
            ${esc(t.label)}
          </button>`
          )
          .join('')}
      </div>

      ${body}
    `;
  }

  function getDrillList(key) {
    if (key === 'ser') return CURRICULUM.GRAMMAR_GUIDES.serVsEstar.drill;
    if (key === 'regular') return GRAMMAR_PACK.REGULAR_VERB_DRILL;
    if (key === 'past') return STAGE2_PACK ? STAGE2_PACK.PAST_DRILL : [];
    if (key === 'possessives') return GRAMMAR_PACK.POSSESSIVE_DRILL;
    if (key === 'contractions') return GRAMMAR_PACK.CONTRACTION_DRILL;
    if (key === 'questions') return GRAMMAR_PACK.QUESTION_DRILL;
    if (key === 'street') return RESEARCH_PACK ? RESEARCH_PACK.STREET_BRAZIL_DRILL : [];
    return [];
  }

  function handleClick(btn, helpers) {
    const act = btn.dataset.grAction;
    if (!act) return false;
    const { render, updateChrome, showToast } = helpers;

    if (act === 'tab') {
      grUi.tab = btn.dataset.tab || 'ser-estar';
      render();
      return true;
    }

    if (act === 'select-verb') {
      grUi.activeVerb = btn.dataset.verb || 'ser';
      render();
      return true;
    }

    if (act === 'pc-select') {
      grUi.activePowerChunkId = btn.dataset.pcId || 'pc-querer';
      render();
      return true;
    }

    if (act === 'pc-next') {
      const chunks = (RESEARCH_PACK && RESEARCH_PACK.POWER_CHUNKS) || [];
      if (chunks.length) {
        const curIdx = Math.max(0, chunks.findIndex((c) => c.id === grUi.activePowerChunkId));
        const nextChunk = chunks[(curIdx + 1) % chunks.length];
        grUi.activePowerChunkId = nextChunk.id;
      }
      render();
      return true;
    }

    if (act === 'pc-drill-pick') {
      const id = btn.dataset.pcId;
      const opt = btn.dataset.opt;
      const chunks = (RESEARCH_PACK && RESEARCH_PACK.POWER_CHUNKS) || [];
      const chunk = chunks.find((c) => c.id === id);
      const drillItem = chunk && chunk.drill && chunk.drill[0];
      if (!drillItem) return true;
      grUi.powerChunkPicked[id] = opt;
      if (opt === drillItem.answer) {
        Storage.addXp(5);
        Storage.completeQuestStep('drillDone');
        playSfx('correct');
        Audio.speak(getSpeakTextForDrillQuestion(drillItem));
        showToast('80/20 Power Frame nailed! +5 XP');
        updateChrome();
      } else {
        playSfx('wrong');
      }
      render();
      return true;
    }

    if (act === 'toggle-street') {
      const cur = Boolean(Storage.getState().preferences.streetBrazilHints);
      Storage.updatePreference('streetBrazilHints', !cur);
      showToast(!cur ? 'Street Brazil hints enabled 🇧🇷' : 'Street Brazil hints hidden');
      render();
      return true;
    }

    if (act === 'drill-pick') {
      const key = btn.dataset.drill;
      const opt = btn.dataset.opt;
      const list = getDrillList(key);
      const st = grUi.drills[key];
      if (!st || !list.length) return true;
      const q = list[st.idx];
      st.picked = opt;
      if (opt === q.answer) {
        st.score += 1;
        Storage.addXp(5);
        Storage.completeQuestStep('drillDone');
        playSfx('correct');
        Audio.speak(getSpeakTextForDrillQuestion(q));
        updateChrome();
      } else {
        playSfx('wrong');
      }
      render();
      return true;
    }

    if (act === 'drill-next') {
      const key = btn.dataset.drill;
      const list = getDrillList(key);
      const st = grUi.drills[key];
      if (!st || !list.length) return true;
      if (st.idx + 1 < list.length) {
        st.idx += 1;
      } else {
        st.idx = 0;
        st.score = 0;
      }
      st.picked = null;
      render();
      return true;
    }

    return false;
  }

  FB.GrammarUI = {
    renderGrammarView,
    handleClick
  };
})(window);
