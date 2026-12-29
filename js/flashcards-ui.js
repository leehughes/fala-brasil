(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { CURRICULUM, GRAMMAR_PACK, Storage, Audio, SFX } = FB;

  const FUNCTION_WORDS = new Set([
    'para', 'como', 'esta', 'estava', 'esteve', 'estou', 'estamos', 'estao',
    'voce', 'voces', 'muito', 'muita', 'muitos', 'muitas', 'tudo', 'aqui',
    'agora', 'mais', 'menos', 'depois', 'antes', 'onde', 'quando', 'quem',
    'qual', 'quais', 'porque', 'pela', 'pelo', 'pelas', 'pelos', 'sobre',
    'entre', 'esse', 'essa', 'esses', 'essas', 'este', 'isto', 'isso',
    'aquilo', 'aquele', 'aquela', 'meu', 'minha', 'meus', 'minhas',
    'seu', 'sua', 'seus', 'suas', 'nosso', 'nossa', 'dele', 'dela',
    'deles', 'delas', 'eles', 'elas', 'gente', 'somos', 'sao', 'com',
    'sem', 'por', 'uma', 'uns', 'umas', 'nao'
  ]);

  let configuredDeps = {
    render: null,
    updateChrome: null,
    showToast: null,
    openTutorNotes: null
  };

  const fcUi = {
    filter: 'all',
    deckIds: [],
    index: 0,
    flipped: false,
    done: false,
    combo: 0,
    deckNonce: 0,
    lastAutoPlayedKey: null,
    swipeBoundEl: null
  };

  let swipeStart = null;

  function esc(str) {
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

  function audioIconSvg() {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  }

  function starIconSvg(filled) {
    return `<svg viewBox="0 0 24 24" width="18" height="18" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  }

  function getAllVocab() {
    if (Storage && typeof Storage.getMergedItems === 'function') {
      return Storage.getMergedItems(CURRICULUM.ALL_ITEMS);
    }
    return CURRICULUM.ALL_ITEMS.slice();
  }

  function normalizePt(str) {
    if (Audio && typeof Audio.normalizePt === 'function') {
      return Audio.normalizePt(str);
    }
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[¡!¿?.,;:"'()\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function resolveCtx(ctx) {
    return {
      render: (ctx && ctx.render) || configuredDeps.render || function () {},
      updateChrome: (ctx && ctx.updateChrome) || configuredDeps.updateChrome || function () {},
      showToast: (ctx && ctx.showToast) || configuredDeps.showToast || function () {},
      openTutorNotes: (ctx && ctx.openTutorNotes) || configuredDeps.openTutorNotes || null
    };
  }

  function normalizeFilterValue(val) {
    if (!val) return 'all';
    if (val === 'custom-tutor') return 'custom';
    if (val === 'bookmarks') return 'bookmarked';
    return val;
  }

  function streetHintHtml(itemId) {
    const state = Storage.getState();
    if (!GRAMMAR_PACK || !GRAMMAR_PACK.STREET_BRAZIL_MAP || !state.preferences.streetBrazilHints) return '';
    const street = GRAMMAR_PACK.STREET_BRAZIL_MAP[itemId];
    if (!street) return '';
    return `<span class="street-pill">🇧🇷 Street Brazil: <strong lang="pt-BR">${esc(street)}</strong></span>`;
  }

  /**
   * Builds a normalized string while mapping every character in the normalized
   * stream back to original character start/end indices in `orig`.
   */
  function buildNormalizedOffsetMap(orig) {
    const src = String(orig || '');
    const normChars = [];
    const origStarts = [];
    const origEnds = [];

    for (let i = 0; i < src.length; i += 1) {
      const ch = src[i];
      const base = ch.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const isSep = !base || /^[¡!¿?.,;:"'()\-\s]$/.test(base);
      if (isSep) {
        if (normChars.length > 0 && normChars[normChars.length - 1] !== ' ') {
          normChars.push(' ');
          origStarts.push(i);
          origEnds.push(i + 1);
        }
      } else {
        for (let k = 0; k < base.length; k += 1) {
          const c = base[k];
          if (/[¡!¿?.,;:"'()\-\s]/.test(c)) {
            if (normChars.length > 0 && normChars[normChars.length - 1] !== ' ') {
              normChars.push(' ');
              origStarts.push(i);
              origEnds.push(i + 1);
            }
          } else {
            normChars.push(c);
            origStarts.push(i);
            origEnds.push(i + 1);
          }
        }
      }
    }

    if (normChars.length > 0 && normChars[normChars.length - 1] === ' ') {
      normChars.pop();
      origStarts.pop();
      origEnds.pop();
    }

    return {
      norm: normChars.join(''),
      origStarts,
      origEnds
    };
  }

  function findWholeNormalizedSpan(normMap, needle) {
    const query = String(needle || '').trim();
    if (!query || !normMap.norm) return null;
    const hay = normMap.norm;
    let searchFrom = 0;

    while (searchFrom <= hay.length - query.length) {
      const idx = hay.indexOf(query, searchFrom);
      if (idx === -1) return null;
      const endIdx = idx + query.length;
      const leftOk = idx === 0 || hay[idx - 1] === ' ';
      const rightOk = endIdx === hay.length || hay[endIdx] === ' ';
      if (leftOk && rightOk) {
        return {
          start: normMap.origStarts[idx],
          end: normMap.origEnds[endIdx - 1]
        };
      }
      searchFrom = idx + 1;
    }
    return null;
  }

  /**
   * Pure Cloze extraction helper with offset preservation & graceful fallback.
   * Matches inside `card.examplePt` in strict priority:
   *  (a) exact normalized `card.pt`
   *  (b) article-stripped stem (`o /a /os /as /um /uma `)
   *  (c) longest content token (>= 4 chars, excluding common function words)
   */
  function extractClozePrompt(card) {
    if (!card || typeof card !== 'object') {
      return {
        isCloze: false,
        fallback: true,
        reason: 'empty',
        promptEn: '',
        answer: '',
        span: null,
        examplePt: '',
        exampleEn: ''
      };
    }

    const pt = String(card.pt || '').trim();
    const examplePt = String(card.examplePt || '').trim();
    const exampleEn = String(card.exampleEn || '').trim();
    const promptEn = String(card.en || '').trim();

    if (!pt || !examplePt) {
      return {
        isCloze: false,
        fallback: true,
        reason: 'empty',
        promptEn,
        answer: pt,
        span: null,
        examplePt: examplePt || pt,
        exampleEn
      };
    }

    if (pt.includes('...')) {
      return {
        isCloze: false,
        fallback: true,
        reason: 'ellipsis',
        promptEn,
        answer: pt,
        span: null,
        examplePt,
        exampleEn
      };
    }

    const normPt = normalizePt(pt);
    const normEx = normalizePt(examplePt);

    if (!normPt || !normEx || normEx === normPt) {
      return {
        isCloze: false,
        fallback: true,
        reason: 'identical',
        promptEn,
        answer: pt,
        span: null,
        examplePt,
        exampleEn
      };
    }

    const map = buildNormalizedOffsetMap(examplePt);

    let matchedSpan = null;
    let matchType = null;

    // (a) Exact normalized card.pt
    matchedSpan = findWholeNormalizedSpan(map, normPt);
    if (matchedSpan) {
      matchType = 'exact';
    }

    // (b) Article-stripped stem (o /a /os /as /um /uma )
    if (!matchedSpan) {
      const stripped = normPt.replace(/^(?:o|a|os|as|um|uma)\s+/, '').trim();
      if (stripped && stripped !== normPt) {
        matchedSpan = findWholeNormalizedSpan(map, stripped);
        if (matchedSpan) {
          matchType = 'stem';
        }
      }
    }

    // (c) Longest content token (>= 4 chars, excluding common function words)
    if (!matchedSpan) {
      const cleanedForTokens = pt
        .replace(/\([^)]*\)/g, ' ')
        .replace(/\//g, ' ');
      const tokens = normalizePt(cleanedForTokens)
        .split(' ')
        .filter((t) => t.length >= 4 && !FUNCTION_WORDS.has(t));

      // Deduplicate and sort longest-first (tie-break: earlier appearance)
      const uniqueTokens = [];
      tokens.forEach((t) => {
        if (!uniqueTokens.includes(t)) uniqueTokens.push(t);
      });
      uniqueTokens.sort((a, b) => b.length - a.length);

      for (let i = 0; i < uniqueTokens.length; i += 1) {
        const candidateSpan = findWholeNormalizedSpan(map, uniqueTokens[i]);
        if (candidateSpan) {
          matchedSpan = candidateSpan;
          matchType = 'token';
          break;
        }
      }
    }

    if (!matchedSpan) {
      return {
        isCloze: false,
        fallback: true,
        reason: 'no-match',
        promptEn,
        answer: pt,
        span: null,
        examplePt,
        exampleEn
      };
    }

    const before = examplePt.slice(0, matchedSpan.start);
    const answer = examplePt.slice(matchedSpan.start, matchedSpan.end);
    const after = examplePt.slice(matchedSpan.end);

    // Never blank the entire card (leaving only punctuation/whitespace)
    const remainingText = (before + after).replace(/[¡!¿?.,;:"'()\-\s]/g, '');
    if (!remainingText) {
      return {
        isCloze: false,
        fallback: true,
        reason: 'identical',
        promptEn,
        answer: pt,
        span: null,
        examplePt,
        exampleEn
      };
    }

    return {
      isCloze: true,
      fallback: false,
      matchType,
      promptPt: `${before}_____${after}`,
      before,
      after,
      answer,
      span: { start: matchedSpan.start, end: matchedSpan.end },
      start: matchedSpan.start,
      end: matchedSpan.end,
      examplePt,
      exampleEn
    };
  }

  function configure(deps = {}) {
    configuredDeps = {
      ...configuredDeps,
      ...deps
    };
  }

  function getDueCount() {
    const state = Storage.getState();
    const now = Date.now();
    return getAllVocab().filter((it) => {
      const rec = state.srs[it.id];
      return rec && rec.nextReview <= now;
    }).length;
  }

  function getLeechCount() {
    const allVocab = getAllVocab();
    if (typeof Storage.getLeeches === 'function') {
      return Storage.getLeeches(allVocab).length;
    }
    const state = Storage.getState();
    return allVocab.filter((it) => state.srs[it.id] && state.srs[it.id].lapses >= 2).length;
  }

  function buildDeck(filter) {
    if (filter !== undefined) {
      fcUi.filter = normalizeFilterValue(filter);
    } else {
      fcUi.filter = normalizeFilterValue(fcUi.filter);
    }

    const state = Storage.getState();
    const now = Date.now();
    let list = getAllVocab();

    if (fcUi.filter === 'due') {
      list = list.filter((it) => {
        const rec = state.srs[it.id];
        return rec && rec.nextReview <= now;
      });
    } else if (fcUi.filter === 'leeches') {
      list =
        typeof Storage.getLeeches === 'function'
          ? Storage.getLeeches(list)
          : list.filter((it) => state.srs[it.id] && state.srs[it.id].lapses >= 2);
    } else if (fcUi.filter === 'bookmarked') {
      list = list.filter((it) => Boolean(state.bookmarks[it.id]));
    } else if (fcUi.filter === 'custom') {
      list = state.customCards || [];
    } else if (fcUi.filter !== 'all') {
      list = list.filter((it) => it.unitId === fcUi.filter);
    }

    fcUi.deckIds = list.map((it) => it.id);
    fcUi.index = 0;
    fcUi.flipped = false;
    fcUi.done = false;
    fcUi.combo = 0;
    fcUi.deckNonce += 1;
    fcUi.lastAutoPlayedKey = null;
  }

  function speakCard(card, slow = false) {
    if (!card || !Audio) return;
    Audio.speak(card.pt, { slow: Boolean(slow) });
  }

  function scheduleCardShowAudio(card, mode) {
    if (!card || fcUi.flipped || fcUi.done) return;
    const state = Storage.getState();
    const shouldAuto = mode === 'audio-first' || Boolean(state.preferences.autoPlayAudio);
    if (!shouldAuto) return;

    const key = `${fcUi.deckNonce}:${fcUi.index}:${card.id}:${mode}`;
    if (fcUi.lastAutoPlayedKey === key) return;
    fcUi.lastAutoPlayedKey = key;

    setTimeout(() => {
      if (!fcUi.flipped && !fcUi.done && fcUi.deckIds[fcUi.index] === card.id) {
        Audio.speak(card.pt, { slow: Boolean(state.preferences.speechSlowDefault) });
      }
    }, 140);
  }

  function rateCurrentCard(quality, ctx) {
    const { render, updateChrome, showToast } = resolveCtx(ctx);
    const currentId = fcUi.deckIds[fcUi.index];
    if (!currentId) return;

    Storage.rateCard(currentId, quality);

    if (quality === 1) {
      fcUi.combo = 0;
      if (SFX) SFX.playWrong();
      // Re-queue near end of current session for intra-session reinforcement
      fcUi.deckIds.push(currentId);
    } else {
      fcUi.combo += 1;
      if (typeof Storage.recordCombo === 'function') {
        Storage.recordCombo(fcUi.combo);
      }
      if (fcUi.combo >= 3) {
        if (SFX) SFX.playCombo(fcUi.combo);
        showToast(`🔥 ${fcUi.combo}x Recall Combo!`);
      } else if (SFX) {
        SFX.playCorrect();
      }
    }

    if (typeof Storage.completeQuestStep === 'function') {
      const qRes = Storage.completeQuestStep('reviewDone');
      if (qRes && qRes.bonusAwarded) {
        if (SFX) SFX.playCelebration();
        showToast('Daily Quest Complete! +25 Bonus XP 🎉');
      }
    }

    fcUi.flipped = false;
    if (fcUi.index + 1 < fcUi.deckIds.length) {
      fcUi.index += 1;
    } else {
      fcUi.done = true;
      if (SFX) SFX.playCelebration();
      showToast('Flashcard session complete! ⭐');
    }

    render();
    updateChrome();
  }

  function bindSwipeListener(ctx) {
    if (typeof document === 'undefined') return;
    setTimeout(() => {
      const el = document.querySelector('[data-fc-swipe-zone]');
      if (!el || el.dataset.fcSwipeBound === '1') return;
      el.dataset.fcSwipeBound = '1';
      fcUi.swipeBoundEl = el;

      const onStart = (x, y) => {
        swipeStart = { x, y, time: Date.now() };
      };

      const onEnd = (x, y) => {
        if (!swipeStart) return;
        const dx = x - swipeStart.x;
        const dy = y - swipeStart.y;
        swipeStart = null;

        const state = Storage.getState();
        const mode = state.preferences.flashcardMode || 'standard';
        const dir = state.preferences.flashcardDirection || 'pt-en';
        const inRecall = fcUi.flipped || mode === 'cloze' || mode === 'audio-first' || dir === 'en-pt';
        if (!inRecall || fcUi.done || !fcUi.deckIds.length) return;

        // Strict horizontal dominance guard prevents vertical scroll from accidentally rating cards
        if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          rateCurrentCard(dx < 0 ? 1 : 3, ctx);
        }
      };

      el.addEventListener(
        'touchstart',
        (ev) => {
          if (ev.touches && ev.touches[0]) {
            onStart(ev.touches[0].clientX, ev.touches[0].clientY);
          }
        },
        { passive: true }
      );

      el.addEventListener(
        'touchend',
        (ev) => {
          if (ev.changedTouches && ev.changedTouches[0]) {
            onEnd(ev.changedTouches[0].clientX, ev.changedTouches[0].clientY);
          }
        },
        { passive: true }
      );

      el.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'touch' && !swipeStart) {
          onStart(ev.clientX, ev.clientY);
        }
      });

      el.addEventListener('pointerup', (ev) => {
        if (ev.pointerType === 'touch' && swipeStart) {
          onEnd(ev.clientX, ev.clientY);
        }
      });
    }, 0);
  }

  function renderFlashcardsView(ctx) {
    const resolvedCtx = resolveCtx(ctx);
    const state = Storage.getState();
    const allVocab = getAllVocab();
    const stats = Storage.getStats(allVocab);
    const customCount = (state.customCards || []).length;
    const leechCount = getLeechCount();
    const dir = state.preferences.flashcardDirection || 'pt-en';
    const mode = state.preferences.flashcardMode || 'standard';
    const autoPlay = Boolean(state.preferences.autoPlayAudio);

    if (!fcUi.deckIds.length && fcUi.filter === 'all' && allVocab.length > 0 && !fcUi.done) {
      buildDeck('all');
    }

    const filterOptions = `
      <option value="all" ${fcUi.filter === 'all' ? 'selected' : ''}>All Phrases (${allVocab.length})</option>
      <option value="due" ${fcUi.filter === 'due' ? 'selected' : ''}>Due for Review (${stats.dueCount})</option>
      <option value="leeches" ${fcUi.filter === 'leeches' ? 'selected' : ''}>🩹 Needs Rescue · Leeches (${leechCount})</option>
      <option value="custom" ${fcUi.filter === 'custom' ? 'selected' : ''}>👩‍🏫 My Tutor Notes (${customCount})</option>
      <option value="bookmarked" ${fcUi.filter === 'bookmarked' ? 'selected' : ''}>★ Saved Bookmarks (${stats.bookmarkCount})</option>
      ${CURRICULUM.UNITS.map(
        (u) => `<option value="${esc(u.id)}" ${fcUi.filter === u.id ? 'selected' : ''}>Unit ${u.order}: ${esc(u.title)}</option>`
      ).join('')}
    `;

    const quickChips = [
      { id: 'due', label: `Due (${stats.dueCount})` },
      { id: 'all', label: `All (${allVocab.length})` },
      { id: 'leeches', label: `🩹 Leeches (${leechCount})` },
      { id: 'custom', label: `👩‍🏫 Tutor Notes (${customCount})` },
      { id: 'bookmarked', label: `★ Bookmarked (${stats.bookmarkCount})` }
    ];

    const chipsHtml = quickChips
      .map(
        (ch) => `
        <button
          type="button"
          class="filter-chip ${fcUi.filter === ch.id ? 'is-active' : ''}"
          data-fc-action="filter"
          data-fc-filter="${ch.id}"
          aria-pressed="${fcUi.filter === ch.id ? 'true' : 'false'}"
        >${ch.label}</button>`
      )
      .join('');

    const modeButtonsHtml = [
      { id: 'standard', label: '🃏 Standard' },
      { id: 'audio-first', label: '👂 Audio-First' },
      { id: 'cloze', label: '🧩 Context Cloze' }
    ]
      .map(
        (m) => `
        <button
          type="button"
          class="toggle-chip ${mode === m.id ? 'is-active' : ''}"
          data-fc-action="mode"
          data-mode="${m.id}"
          aria-pressed="${mode === m.id ? 'true' : 'false'}"
        >${m.label}</button>`
      )
      .join('');

    let stageHtml = '';

    if (!fcUi.deckIds.length) {
      let emptyTitle = 'No cards in this filter yet';
      let emptyBody = 'Bookmark any phrase from the Learning Path or Phrasebook, or switch back to All Phrases.';
      if (fcUi.filter === 'due') {
        emptyTitle = 'All caught up! 🎉';
        emptyBody = 'You have zero overdue review cards right now. Practice all phrases or take a unit quiz to add more cards to your spaced-repetition queue.';
      } else if (fcUi.filter === 'leeches') {
        emptyTitle = 'Zero Leech Cards! 💪';
        emptyBody = 'Any card missed twice or more (lapses ≥ 2) appears here for focused rescue. Keep up the clean recall!';
      } else if (fcUi.filter === 'custom') {
        emptyTitle = 'No Tutor Notes yet';
        emptyBody = 'Add weekly phrases from your Portuguese tutor in Homework Studio → My Tutor Notes to drill them here.';
      }

      stageHtml = `
        <div class="empty-state">
          <h2>${emptyTitle}</h2>
          <p>${emptyBody}</p>
          <div class="hero-actions" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-fc-action="filter" data-fc-filter="all">
              Practice All ${allVocab.length} Phrases
            </button>
            ${fcUi.filter === 'custom'
              ? '<button type="button" class="btn btn-soft-teal" data-fc-action="open-tutor-notes">Add Tutor Notes →</button>'
              : ''}
          </div>
        </div>
      `;
    } else if (fcUi.done) {
      stageHtml = `
        <div class="empty-state">
          <h2>Deck Session Complete! ⭐</h2>
          <p>Awesome focus — your spaced-repetition schedule has been updated so tough cards return sooner and easy ones stay fresh.</p>
          <div class="hero-actions" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-fc-action="restart">Practice Deck Again</button>
            <button type="button" class="btn btn-secondary" data-action="go-view" data-target="learn">Back to Learning Path</button>
          </div>
        </div>
      `;
    } else {
      const currentId = fcUi.deckIds[fcUi.index];
      const card = allVocab.find((it) => it.id === currentId) || allVocab[0];
      const saved = Boolean(state.bookmarks[card.id]);
      const pinned = Boolean(state.tutorPins && state.tutorPins[card.id]);
      const rec = state.srs[card.id];
      const lapses = rec ? rec.lapses || 0 : 0;
      const isLeech = lapses >= 2;
      const masteryLabel = !rec
        ? 'New Card'
        : rec.box >= 3
        ? 'Mastered'
        : rec.box >= 1
        ? 'Learning'
        : 'Needs Review';

      let frontBadge = dir === 'pt-en' ? 'Brazilian Portuguese' : 'English';
      let frontBodyHtml = '';

      if (mode === 'audio-first') {
        frontBadge = '👂 Audio-First (Ear Decoding)';
        frontBodyHtml = `
          <div class="flashcard-main-word" style="font-size:1.35rem;color:var(--teal-ink);">Listen &amp; decode by ear!</div>
          <p style="font-size:0.9rem;color:var(--ink-muted);max-width:42ch;">
            Portuguese spelling and phonetics are hidden so your ear locks onto Brazilian rhythm first.
          </p>
          <div class="audio-controls" style="margin-top:8px;">
            <button type="button" class="btn btn-teal" data-fc-action="speak" data-text="${esc(card.pt)}">${audioIconSvg()} Replay Audio</button>
            <button type="button" class="btn btn-secondary" data-fc-action="slow" data-text="${esc(card.pt)}">🐢 0.7x Slow</button>
          </div>
        `;
      } else if (mode === 'cloze') {
        const cloze = extractClozePrompt(card);
        if (cloze.isCloze) {
          frontBadge = '🧩 Context Cloze';
          frontBodyHtml = `
            <div class="flashcard-main-word fc-cloze-prompt" lang="pt-BR" style="font-size:clamp(1.25rem,2.6vw,1.65rem);">
              ${esc(cloze.before)}<span class="fc-cloze-blank" aria-label="blank">_____</span>${esc(cloze.after)}
            </div>
            ${cloze.exampleEn ? `<div style="font-size:0.95rem;font-weight:600;color:var(--green-ink);">“${esc(cloze.exampleEn)}”</div>` : ''}
            <span class="badge badge-neutral">Fill the blank in Brazilian Portuguese</span>
          `;
        } else {
          frontBadge = '🧩 Context Recall';
          frontBodyHtml = `
            <span class="badge badge-gold">Context Recall (EN → PT)</span>
            <div class="flashcard-main-word">${esc(card.en)}</div>
            <span class="badge badge-neutral">Recall the full Brazilian Portuguese phrase</span>
          `;
        }
      } else {
        const frontMain = dir === 'pt-en' ? card.pt : card.en;
        const frontLang = dir === 'pt-en' ? 'lang="pt-BR"' : '';
        const frontSub =
          dir === 'pt-en'
            ? `<div class="phonetic-pill">🗣 ${esc(card.phonetic)}</div>`
            : '<span class="badge badge-neutral">Translate to Brazilian Portuguese</span>';

        frontBodyHtml = `
          <div class="flashcard-main-word" ${frontLang}>${esc(frontMain)}</div>
          ${frontSub}
          ${dir === 'pt-en' ? `
            <div class="audio-controls" style="margin-top:8px;">
              <button type="button" class="btn-audio" data-fc-action="speak" data-text="${esc(card.pt)}">${audioIconSvg()} Listen</button>
              <button type="button" class="btn-audio btn-audio-slow" data-fc-action="slow" data-text="${esc(card.pt)}">🐢 Slow</button>
            </div>
          ` : ''}
        `;
      }

      const leechBannerHtml = isLeech
        ? `
          <div class="quiz-feedback is-wrong" style="margin:0 0 12px;padding:10px 14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <strong>🩹 Leech Rescue (${lapses} lapses) — Anchor this mnemonic:</strong>
              <button type="button" class="btn btn-soft-green btn-sm" data-fc-action="leech-reset" data-item-id="${esc(card.id)}">Mark Rescued ✓</button>
            </div>
            <span style="font-size:0.86rem;">${esc(card.tip)}</span>
          </div>
        `
        : '';

      stageHtml = `
        <div class="flashcard-stage">
          <div class="flashcard-counter">
            <span>Card ${fcUi.index + 1} of ${fcUi.deckIds.length} · ${esc(card.unitIcon)} ${esc(card.unitTitle)}</span>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${fcUi.combo >= 2 ? `<span class="badge badge-gold fc-combo-pill">🔥 ${fcUi.combo}x Combo</span>` : ''}
              ${isLeech ? `<span class="badge badge-coral">🩹 ${lapses} lapses</span>` : ''}
              <span class="badge ${masteryLabel === 'Mastered' ? 'badge-green' : masteryLabel === 'Needs Review' ? 'badge-coral' : 'badge-neutral'}">${masteryLabel}</span>
            </div>
          </div>

          ${leechBannerHtml}

          <div class="flashcard-perspective" data-fc-swipe-zone="1">
            <div class="flashcard-3d ${fcUi.flipped ? 'is-flipped' : ''}">
              <!-- FRONT -->
              <div class="flashcard-face flashcard-front" aria-hidden="${fcUi.flipped ? 'true' : 'false'}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span class="badge badge-teal">${frontBadge}</span>
                  <div style="display:flex;gap:6px;align-items:center;">
                    <button
                      type="button"
                      class="btn-icon-outline ${pinned ? 'is-bookmarked' : ''}"
                      data-fc-action="pin-tutor"
                      data-item-id="${esc(card.id)}"
                      title="${pinned ? 'Pinned for next tutor class' : 'Pin for next tutor class'}"
                      aria-label="${pinned ? 'Unpin from tutor list' : 'Pin for tutor'}"
                      aria-pressed="${pinned ? 'true' : 'false'}"
                    >📌</button>
                    <button
                      type="button"
                      class="btn-icon-outline ${saved ? 'is-bookmarked' : ''}"
                      data-fc-action="bookmark"
                      data-item-id="${esc(card.id)}"
                      aria-label="${saved ? 'Remove bookmark' : 'Bookmark phrase'}"
                      aria-pressed="${saved ? 'true' : 'false'}"
                    >${starIconSvg(saved)}</button>
                  </div>
                </div>

                <div class="flashcard-center">
                  ${frontBodyHtml}
                </div>

                <div style="display:flex;justify-content:center;">
                  <button type="button" class="btn btn-primary" data-fc-action="flip" style="min-width: 210px;">
                    Show Answer (Space)
                  </button>
                </div>
              </div>

              <!-- BACK -->
              <div class="flashcard-face flashcard-back" aria-hidden="${fcUi.flipped ? 'false' : 'true'}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="badge badge-green">Answer &amp; Context</span>
                  <div class="audio-controls">
                    <button type="button" class="btn-audio" data-fc-action="speak" data-text="${esc(card.pt)}">${audioIconSvg()} Listen</button>
                    <button type="button" class="btn-audio btn-audio-slow" data-fc-action="slow" data-text="${esc(card.pt)}">🐢 Slow</button>
                    <button
                      type="button"
                      class="btn-icon-outline ${pinned ? 'is-bookmarked' : ''}"
                      data-fc-action="pin-tutor"
                      data-item-id="${esc(card.id)}"
                      aria-label="${pinned ? 'Unpin from tutor list' : 'Pin for tutor'}"
                      aria-pressed="${pinned ? 'true' : 'false'}"
                    >📌</button>
                  </div>
                </div>

                <div class="flashcard-center" style="margin: 10px 0;">
                  <div class="flashcard-main-word" lang="pt-BR" style="font-size:1.7rem;margin:0;">${esc(card.pt)}</div>
                  <div style="font-size:1.1rem;font-weight:700;color:var(--green-ink);">${esc(card.en)}</div>
                  <div class="phonetic-pill">🗣 ${esc(card.phonetic)}</div>
                  ${streetHintHtml(card.id)}
                  <p style="font-size:0.85rem;color:var(--ink-muted);max-width:48ch;">${esc(card.tip)}</p>
                  <div style="font-size:0.85rem;background:var(--green-soft);padding:8px 14px;border-radius:10px;color:var(--ink);">
                    <strong lang="pt-BR">${esc(card.examplePt)}</strong> — ${esc(card.exampleEn)}
                  </div>
                </div>

                <div style="display:flex;justify-content:center;">
                  <button type="button" class="btn btn-secondary btn-sm" data-fc-action="flip">Flip Back</button>
                </div>
              </div>
            </div>
          </div>

          ${fcUi.flipped ? `
            <div class="srs-rating-grid" role="group" aria-label="Rate how well you remembered this card">
              <button type="button" class="srs-btn srs-again" data-fc-action="rate" data-quality="1">
                1 · Again <span>Review soon</span>
              </button>
              <button type="button" class="srs-btn srs-hard" data-fc-action="rate" data-quality="2">
                2 · Hard <span>1 day</span>
              </button>
              <button type="button" class="srs-btn srs-good" data-fc-action="rate" data-quality="3">
                3 · Good <span>+3 days</span>
              </button>
              <button type="button" class="srs-btn srs-easy" data-fc-action="rate" data-quality="4">
                4 · Easy <span>+5 days</span>
              </button>
            </div>
          ` : `
            <div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:10px;">
              <button type="button" class="btn btn-secondary btn-sm" data-fc-action="prev" ${fcUi.index === 0 ? 'disabled' : ''}>← Previous</button>
              <button type="button" class="btn btn-secondary btn-sm" data-fc-action="shuffle">🔀 Shuffle Deck</button>
              <button type="button" class="btn btn-secondary btn-sm" data-fc-action="next">Skip →</button>
            </div>
          `}

          <p class="kbd-hints">
            Shortcuts: <kbd>Space</kbd> Flip · <kbd>A</kbd> Listen · <kbd>S</kbd> Slow · <kbd>1</kbd>–<kbd>4</kbd> Rate · Mobile swipe: ← Again / Good →
          </p>
        </div>
      `;

      scheduleCardShowAudio(card, mode);
      bindSwipeListener(resolvedCtx);
    }

    return `
      <div class="section-header">
        <div>
          <h1>Spaced-Repetition Flashcards</h1>
          <p class="section-sub">Train with Standard 3D flip, Audio-First ear decoding, or Context Cloze, plus Leech Rescue for tricky phrases.</p>
        </div>
        <button type="button" class="btn btn-soft-teal btn-sm" data-fc-action="open-tutor-notes">
          👩‍🏫 Manage Tutor Notes
        </button>
      </div>

      <div class="toolbar-card" style="flex-direction:column;align-items:stretch;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div class="filter-group">
            <label for="fc-filter-select" class="form-label">Deck</label>
            <select id="fc-filter-select" class="select-input">
              ${filterOptions}
            </select>
          </div>

          <div class="filter-group fc-mode-tabs" role="group" aria-label="Flashcard study mode">
            ${modeButtonsHtml}
          </div>

          <div class="filter-group">
            <button type="button" class="toggle-chip" data-fc-action="direction" aria-pressed="${dir === 'en-pt' ? 'true' : 'false'}" ${mode !== 'standard' ? 'title="Applies in Standard mode"' : ''}>
              ${dir === 'pt-en' ? 'PT → EN' : 'EN → PT'}
            </button>
            <button type="button" class="toggle-chip" data-fc-action="swap" title="Swap front/back direction">
              ⇄ Swap
            </button>
            <button type="button" class="toggle-chip" data-fc-action="autoplay" aria-pressed="${autoPlay ? 'true' : 'false'}">
              ${autoPlay ? '🔊 Auto-Audio On' : '🔇 Auto-Audio Off'}
            </button>
          </div>
        </div>

        <div class="chip-scroll" style="margin-bottom:0;" role="group" aria-label="Quick deck filters">
          ${chipsHtml}
        </div>
      </div>

      ${stageHtml}
    `;
  }

  function handleClick(actionOrBtn, btnOrCtx, maybeCtx) {
    let action = actionOrBtn;
    let btn = btnOrCtx;
    let ctx = maybeCtx;

    if (typeof actionOrBtn === 'object' && actionOrBtn !== null && actionOrBtn.dataset) {
      ctx = btnOrCtx;
      btn = actionOrBtn;
      action = btn.dataset.fcAction || (btn.dataset.fcFilter ? 'filter' : btn.dataset.action);
    }

    const resolved = resolveCtx(ctx);
    const { render, updateChrome, showToast, openTutorNotes } = resolved;

    if (btn && btn.dataset && btn.dataset.fcFilter && (!action || action === 'filter' || action === 'fc-set-filter')) {
      buildDeck(btn.dataset.fcFilter);
      render();
      return true;
    }

    if (action === 'filter' || action === 'fc-set-filter') {
      const targetFilter = (btn && (btn.dataset.fcFilter || btn.dataset.filter)) || 'all';
      buildDeck(targetFilter);
      render();
      return true;
    }

    if (action === 'mode') {
      const nextMode = (btn && btn.dataset && btn.dataset.mode) || 'standard';
      Storage.updatePreference('flashcardMode', nextMode);
      fcUi.flipped = false;
      fcUi.lastAutoPlayedKey = null;
      render();
      return true;
    }

    if (action === 'direction' || action === 'swap' || action === 'fc-toggle-dir') {
      const cur = Storage.getState().preferences.flashcardDirection || 'pt-en';
      Storage.updatePreference('flashcardDirection', cur === 'pt-en' ? 'en-pt' : 'pt-en');
      fcUi.flipped = false;
      render();
      return true;
    }

    if (action === 'autoplay' || action === 'fc-toggle-autoplay') {
      const cur = Boolean(Storage.getState().preferences.autoPlayAudio);
      Storage.updatePreference('autoPlayAudio', !cur);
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

    if (action === 'slow') {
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

    if (action === 'flip' || action === 'fc-flip') {
      fcUi.flipped = !fcUi.flipped;
      if (SFX) SFX.playFlip();
      const card = getAllVocab().find((it) => it.id === fcUi.deckIds[fcUi.index]);
      const mode = Storage.getState().preferences.flashcardMode || 'standard';
      if (fcUi.flipped && card && (Storage.getState().preferences.autoPlayAudio || mode === 'cloze')) {
        Audio.speak(card.pt);
      }
      render();
      return true;
    }

    if (action === 'rate' || action === 'fc-rate') {
      const quality = Number((btn && btn.dataset && btn.dataset.quality) || 3);
      rateCurrentCard(quality, resolved);
      return true;
    }

    if (action === 'prev' || action === 'fc-prev') {
      if (fcUi.index > 0) {
        fcUi.index -= 1;
        fcUi.flipped = false;
        fcUi.lastAutoPlayedKey = null;
        render();
      }
      return true;
    }

    if (action === 'next' || action === 'fc-next') {
      fcUi.flipped = false;
      fcUi.lastAutoPlayedKey = null;
      if (fcUi.index + 1 < fcUi.deckIds.length) fcUi.index += 1;
      else fcUi.index = 0;
      render();
      return true;
    }

    if (action === 'shuffle' || action === 'fc-shuffle') {
      fcUi.deckIds = shuffle(fcUi.deckIds);
      fcUi.index = 0;
      fcUi.flipped = false;
      fcUi.deckNonce += 1;
      fcUi.lastAutoPlayedKey = null;
      showToast('Deck shuffled');
      render();
      return true;
    }

    if (action === 'restart' || action === 'fc-restart') {
      buildDeck(fcUi.filter);
      render();
      return true;
    }

    if (action === 'bookmark') {
      const itemId = btn && btn.dataset && btn.dataset.itemId;
      if (itemId) {
        const saved = Storage.toggleBookmark(itemId);
        showToast(saved ? 'Saved to Bookmarks ★' : 'Removed from Bookmarks');
        render();
        updateChrome();
      }
      return true;
    }

    if (action === 'pin-tutor') {
      const itemId = btn && btn.dataset && btn.dataset.itemId;
      if (itemId && typeof Storage.toggleTutorPin === 'function') {
        const pinned = Storage.toggleTutorPin(itemId);
        showToast(pinned ? 'Pinned for next tutor class 📌' : 'Removed tutor pin');
        render();
        updateChrome();
      }
      return true;
    }

    if (action === 'leech-reset') {
      const itemId = (btn && btn.dataset && btn.dataset.itemId) || fcUi.deckIds[fcUi.index];
      const state = Storage.getState();
      if (itemId && state.srs[itemId]) {
        state.srs[itemId].lapses = 0;
        Storage.recordQuizItemResult(itemId, true);
        if (SFX) SFX.playCorrect();
        showToast('Leech rescued! Scheduled for fresh review ✓');
        if (fcUi.filter === 'leeches') {
          buildDeck('leeches');
        }
        render();
        updateChrome();
      }
      return true;
    }

    if (action === 'open-tutor-notes') {
      if (typeof openTutorNotes === 'function') {
        openTutorNotes();
      } else {
        if (FB.HomeworkUI && typeof FB.HomeworkUI.openTab === 'function') {
          FB.HomeworkUI.openTab('sentences', resolved);
        }
        const hwNav = document.querySelector('.nav-item[data-view="homework"]');
        if (hwNav) hwNav.click();
      }
      return true;
    }

    return false;
  }

  function handleChange(target, ctx) {
    if (!target || target.id !== 'fc-filter-select') return false;
    const { render } = resolveCtx(ctx);
    buildDeck(target.value);
    render();
    return true;
  }

  function handleKeydown(e, ctx) {
    if (!e) return false;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    if (!fcUi.deckIds.length || fcUi.done) return false;

    const resolved = resolveCtx(ctx);
    const { render } = resolved;
    const card = getAllVocab().find((it) => it.id === fcUi.deckIds[fcUi.index]);
    if (!card) return false;

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      fcUi.flipped = !fcUi.flipped;
      if (SFX) SFX.playFlip();
      const mode = Storage.getState().preferences.flashcardMode || 'standard';
      if (fcUi.flipped && (Storage.getState().preferences.autoPlayAudio || mode === 'cloze')) {
        Audio.speak(card.pt);
      }
      render();
      return true;
    }

    const key = String(e.key || '').toLowerCase();
    if (key === 'a') {
      e.preventDefault();
      speakCard(card, false);
      return true;
    }

    if (key === 's') {
      e.preventDefault();
      speakCard(card, true);
      return true;
    }

    if (fcUi.flipped && ['1', '2', '3', '4'].includes(key)) {
      e.preventDefault();
      rateCurrentCard(Number(key), resolved);
      return true;
    }

    return false;
  }

  FB.FlashcardsUI = {
    configure,
    buildDeck,
    renderFlashcardsView,
    handleClick,
    handleChange,
    handleKeydown,
    getDueCount,
    extractClozePrompt
  };
})(window);
