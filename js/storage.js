(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const STORAGE_KEY = 'fala_brasil_state_v1';

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return 999;
    const a = new Date(isoA + 'T00:00:00');
    const b = new Date(isoB + 'T00:00:00');
    return Math.round((b - a) / (1000 * 60 * 60 * 24));
  }

  function defaultState() {
    return {
      xp: 0,
      dailyXp: 0,
      dailyGoal: 50,
      streak: 0,
      lastActiveDate: null,
      completedUnits: {},     // unitId -> { bestScore, attempts, lastCompleted }
      completedDialogues: {}, // dialogueId -> true
      homeworkSolved: {},     // itemId -> true (Ser/Estar, Pronouns, Crie Frases, Cognates)
      customCards: [],        // User's own weekly tutor notes/vocab cards
      drafts: {
        bioText: '',
        bioGender: 'm',
        codyKelly: ''
      },
      fasttrack: {
        bestBlitzScore: 0,
        sprintsCompleted: 0,
        totalAnswers: 0,
        totalRecallMs: 0,
        weakIds: {}           // itemId -> miss/slow count
      },
      bookmarks: {},          // itemId -> true
      srs: {},                // itemId -> { box, ease, intervalDays, nextReview, reviews, lapses }
      preferences: {
        autoPlayAudio: false,
        flashcardDirection: 'pt-en',
        speechSlowDefault: false,
        streetBrazilHints: true,
        sfxEnabled: true,
        flashcardMode: 'standard', // 'standard' | 'audio-first' | 'cloze'
        earFirstUnits: false
      },
      streakFreezes: 1,
      lastFreezeGrantedStreak: 0,
      lastFreezeUsedDate: null,
      dailyQuest: {
        date: null,
        reviewDone: false,
        drillDone: false,
        speakDone: false,
        bonusClaimed: false
      },
      tutorPins: {},          // itemId -> true
      soundLab: {
        minimalPairCorrect: 0,
        minimalPairTotal: 0,
        connectedChecked: {}  // id -> true
      },
      thinkCompleted: {},     // trackId -> true
      arcade: {
        alchemistBest: 0,
        matchBest: 0,
        rioSurvived: false,
        bombsDefusedTotal: 0
      },
      comboBest: 0
    };
  }

  function sanitizeCustomCards(rawCards) {
    if (!Array.isArray(rawCards)) return [];
    const out = [];
    rawCards.forEach((c, idx) => {
      if (!c || typeof c !== 'object' || Array.isArray(c)) return;
      const pt = typeof c.pt === 'string' || typeof c.pt === 'number' ? String(c.pt).trim() : '';
      const en = typeof c.en === 'string' || typeof c.en === 'number' ? String(c.en).trim() : '';
      if (!pt || !en) return;
      const rawId = typeof c.id === 'string' ? c.id.trim() : '';
      out.push({
        id: rawId || `cust-imp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        pt,
        en,
        phonetic: typeof c.phonetic === 'string' && c.phonetic.trim() ? c.phonetic.trim() : 'Tap Listen for pt-BR audio',
        literal: typeof c.literal === 'string' && c.literal.trim() ? c.literal.trim() : 'Added from tutor lesson',
        tip: typeof c.tip === 'string' && c.tip.trim() ? c.tip.trim() : 'Personal note from your Brazilian Portuguese tutor.',
        examplePt: typeof c.examplePt === 'string' && c.examplePt.trim() ? c.examplePt.trim() : pt,
        exampleEn: typeof c.exampleEn === 'string' && c.exampleEn.trim() ? c.exampleEn.trim() : en,
        unitId: typeof c.unitId === 'string' && c.unitId.trim() ? c.unitId.trim() : 'custom-tutor',
        unitTitle: typeof c.unitTitle === 'string' && c.unitTitle.trim() ? c.unitTitle.trim() : 'My Tutor Notes',
        unitIcon: typeof c.unitIcon === 'string' && c.unitIcon.trim() ? c.unitIcon.trim() : '👩‍🏫',
        level: typeof c.level === 'string' && c.level.trim() ? c.level.trim() : 'Tutor Note',
        isCustom: true
      });
    });
    return out;
  }

  function mergeIncomingState(incoming) {
    const base = defaultState();
    const parsed = incoming && typeof incoming === 'object' ? incoming : {};
    const parsedSoundLab = parsed.soundLab && typeof parsed.soundLab === 'object' ? parsed.soundLab : {};
    const parsedQuest = parsed.dailyQuest && typeof parsed.dailyQuest === 'object' ? parsed.dailyQuest : {};
    const parsedFasttrack = parsed.fasttrack && typeof parsed.fasttrack === 'object' ? parsed.fasttrack : {};
    const g = Number(parsed.dailyGoal);

    return {
      ...base,
      ...parsed,
      dailyGoal: Number.isFinite(g) && g > 0 ? Math.min(200, Math.max(20, Math.round(g))) : base.dailyGoal,
      completedUnits: { ...(parsed.completedUnits || {}) },
      completedDialogues: { ...(parsed.completedDialogues || {}) },
      homeworkSolved: { ...(parsed.homeworkSolved || {}) },
      customCards: sanitizeCustomCards(parsed.customCards),
      drafts: { ...base.drafts, ...(parsed.drafts || {}) },
      fasttrack: {
        ...base.fasttrack,
        ...parsedFasttrack,
        weakIds: { ...(parsedFasttrack.weakIds || {}) }
      },
      bookmarks: { ...(parsed.bookmarks || {}) },
      srs: { ...(parsed.srs || {}) },
      preferences: { ...base.preferences, ...(parsed.preferences || {}) },
      streakFreezes:
        typeof parsed.streakFreezes === 'number' && !Number.isNaN(parsed.streakFreezes)
          ? Math.max(0, Math.min(2, parsed.streakFreezes))
          : base.streakFreezes,
      lastFreezeGrantedStreak:
        typeof parsed.lastFreezeGrantedStreak === 'number' && !Number.isNaN(parsed.lastFreezeGrantedStreak)
          ? Math.max(0, parsed.lastFreezeGrantedStreak)
          : 0,
      lastFreezeUsedDate: parsed.lastFreezeUsedDate || null,
      dailyQuest: {
        ...base.dailyQuest,
        ...parsedQuest,
        reviewDone: Boolean(parsedQuest.reviewDone),
        drillDone: Boolean(parsedQuest.drillDone),
        speakDone: Boolean(parsedQuest.speakDone),
        bonusClaimed: Boolean(parsedQuest.bonusClaimed)
      },
      tutorPins: { ...(parsed.tutorPins || {}) },
      soundLab: {
        minimalPairCorrect: Number(parsedSoundLab.minimalPairCorrect) || 0,
        minimalPairTotal: Number(parsedSoundLab.minimalPairTotal) || 0,
        connectedChecked: { ...(parsedSoundLab.connectedChecked || {}) }
      },
      thinkCompleted: { ...(parsed.thinkCompleted || {}) },
      arcade: { ...base.arcade, ...((parsed.arcade && typeof parsed.arcade === 'object') ? parsed.arcade : {}) },
      comboBest:
        typeof parsed.comboBest === 'number' && !Number.isNaN(parsed.comboBest)
          ? Math.max(0, parsed.comboBest)
          : 0
    };
  }

  function persistRawState(targetState) {
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(targetState));
    } catch (_err) {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  function reconcileDateState(targetState, persistIfChanged = false) {
    if (!targetState || typeof targetState !== 'object') return false;
    const today = todayISO();
    let changed = false;

    if (!targetState.dailyQuest || targetState.dailyQuest.date !== today) {
      targetState.dailyQuest = {
        date: today,
        reviewDone: false,
        drillDone: false,
        speakDone: false,
        bonusClaimed: false
      };
      changed = true;
    }

    if (targetState.lastActiveDate && targetState.lastActiveDate !== today) {
      if (targetState.dailyXp !== 0) {
        targetState.dailyXp = 0;
        changed = true;
      }
      const gap = daysBetween(targetState.lastActiveDate, today);
      if (gap === 2) {
        if ((targetState.streak || 0) > 0 && targetState.lastFreezeUsedDate !== today) {
          if ((targetState.streakFreezes || 0) > 0) {
            targetState.streakFreezes -= 1;
            targetState.lastFreezeUsedDate = today;
            changed = true;
          } else {
            targetState.streak = 0;
            targetState.lastFreezeGrantedStreak = 0;
            changed = true;
          }
        }
      } else if (gap > 2) {
        if ((targetState.streak || 0) !== 0 || (targetState.lastFreezeGrantedStreak || 0) !== 0) {
          targetState.streak = 0;
          targetState.lastFreezeGrantedStreak = 0;
          changed = true;
        }
      }
    }

    if (changed && persistIfChanged) {
      if (state && targetState === state) {
        save();
      } else {
        persistRawState(targetState);
      }
    }
    return changed;
  }

  let state = null;

  function loadState() {
    try {
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = defaultState();
        reconcileDateState(fresh, false);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      const merged = mergeIncomingState(parsed);
      reconcileDateState(merged, true);
      return merged;
    } catch (_err) {
      const fresh = defaultState();
      reconcileDateState(fresh, false);
      return fresh;
    }
  }

  state = loadState();
  const listeners = new Set();

  function save() {
    persistRawState(state);
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (_e) {
        // Isolate listener errors
      }
    });
  }

  function touchActivity() {
    reconcileDateState(state, false);
    const today = todayISO();
    if (state.lastActiveDate !== today) {
      const gap = state.lastActiveDate ? daysBetween(state.lastActiveDate, today) : 999;
      if (state.lastActiveDate && (gap === 1 || (gap === 2 && state.lastFreezeUsedDate === today))) {
        state.streak = (state.streak || 0) + 1;
      } else if (!state.lastActiveDate) {
        state.streak = Math.max(1, state.streak || 1);
      } else {
        state.streak = 1;
        state.lastFreezeGrantedStreak = 0;
      }
      state.dailyXp = 0;
      state.lastActiveDate = today;
    } else if (state.streak === 0) {
      state.streak = 1;
      state.lastFreezeGrantedStreak = 0;
    }

    if (
      state.streak > 0 &&
      state.streak % 3 === 0 &&
      state.streak > (state.lastFreezeGrantedStreak || 0)
    ) {
      state.streakFreezes = Math.min(2, (state.streakFreezes || 0) + 1);
      state.lastFreezeGrantedStreak = state.streak;
    }
  }

  function applyQuestStepInternal(stepKey) {
    reconcileDateState(state, false);
    const q = state.dailyQuest;
    let changed = false;
    if (stepKey === 'reviewDone' || stepKey === 'drillDone' || stepKey === 'speakDone') {
      if (!q[stepKey]) {
        q[stepKey] = true;
        changed = true;
      }
    }
    const allDone = Boolean(q.reviewDone && q.drillDone && q.speakDone);
    let bonusAwarded = false;
    if (allDone && !q.bonusClaimed) {
      q.bonusClaimed = true;
      touchActivity();
      state.xp += 25;
      state.dailyXp += 25;
      bonusAwarded = true;
      changed = true;
    }
    return { allDone, bonusAwarded, changed };
  }

  function addXp(amount) {
    if (!amount || amount <= 0) return;
    touchActivity();
    state.xp += amount;
    state.dailyXp += amount;
    save();
  }

  function recordUnitQuiz(unitId, correctCount, totalCount) {
    touchActivity();
    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const prev = state.completedUnits[unitId] || { bestScore: 0, attempts: 0 };
    state.completedUnits[unitId] = {
      bestScore: Math.max(prev.bestScore, score),
      attempts: prev.attempts + 1,
      lastCompleted: todayISO()
    };
    const earned = Math.max(10, correctCount * 5 + (score >= 80 ? 15 : 0));
    state.xp += earned;
    state.dailyXp += earned;
    applyQuestStepInternal('speakDone');
    save();
    return { score, earned };
  }

  function recordDialogueComplete(dialogueId) {
    touchActivity();
    const firstTime = !state.completedDialogues[dialogueId];
    state.completedDialogues[dialogueId] = true;
    const earned = firstTime ? 25 : 10;
    state.xp += earned;
    state.dailyXp += earned;
    applyQuestStepInternal('speakDone');
    save();
    return earned;
  }

  function markHomeworkSolved(itemId, xpAmount = 5) {
    touchActivity();
    const firstTime = !state.homeworkSolved[itemId];
    state.homeworkSolved[itemId] = true;
    const earned = firstTime ? xpAmount : 0;
    if (earned > 0) {
      state.xp += earned;
      state.dailyXp += earned;
    }
    applyQuestStepInternal('drillDone');
    save();
    return earned;
  }

  function recordSpeedAnswer(itemId, wasCorrect, elapsedMs) {
    touchActivity();
    const clampedMs = Math.max(300, Math.min(20000, Number(elapsedMs) || 3000));
    state.fasttrack.totalAnswers = (state.fasttrack.totalAnswers || 0) + 1;
    state.fasttrack.totalRecallMs = (state.fasttrack.totalRecallMs || 0) + clampedMs;

    if (!wasCorrect) {
      state.fasttrack.weakIds[itemId] = (state.fasttrack.weakIds[itemId] || 0) + 2;
    } else if (clampedMs > 6000) {
      state.fasttrack.weakIds[itemId] = Math.max(1, state.fasttrack.weakIds[itemId] || 1);
    } else if (clampedMs <= 3500 && state.fasttrack.weakIds[itemId]) {
      state.fasttrack.weakIds[itemId] -= 1;
      if (state.fasttrack.weakIds[itemId] <= 0) delete state.fasttrack.weakIds[itemId];
    }

    if (itemId && !itemId.startsWith('blitz-')) {
      recordQuizItemResult(itemId, wasCorrect);
    } else {
      save();
    }
  }

  function recordBlitzResult(score) {
    touchActivity();
    const isRecord = score > (state.fasttrack.bestBlitzScore || 0);
    if (isRecord) state.fasttrack.bestBlitzScore = score;
    const earned = Math.max(10, score * 3);
    state.xp += earned;
    state.dailyXp += earned;
    applyQuestStepInternal('drillDone');
    save();
    return { isRecord, earned, best: state.fasttrack.bestBlitzScore };
  }

  function recordSprintComplete(correctCount, totalCount) {
    touchActivity();
    state.fasttrack.sprintsCompleted = (state.fasttrack.sprintsCompleted || 0) + 1;
    const earned = Math.max(15, correctCount * 4 + (correctCount === totalCount ? 15 : 0));
    state.xp += earned;
    state.dailyXp += earned;
    applyQuestStepInternal('drillDone');
    save();
    return earned;
  }

  function toggleBookmark(itemId) {
    if (state.bookmarks[itemId]) {
      delete state.bookmarks[itemId];
    } else {
      state.bookmarks[itemId] = true;
    }
    save();
    return Boolean(state.bookmarks[itemId]);
  }

  // Lightweight SM-2 / Leitner spaced repetition rating: 1=Again, 2=Hard, 3=Good, 4=Easy
  function rateCard(itemId, quality) {
    touchActivity();
    const now = Date.now();
    const cur = state.srs[itemId] || {
      box: 0,
      ease: 2.5,
      intervalDays: 0,
      nextReview: now,
      reviews: 0,
      lapses: 0
    };

    let { box, ease, intervalDays, reviews, lapses } = cur;
    reviews += 1;

    if (quality === 1) {
      box = 0;
      intervalDays = 0; // Due immediately again
      lapses += 1;
      ease = Math.max(1.3, ease - 0.2);
    } else if (quality === 2) {
      box = Math.max(1, box);
      intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
      ease = Math.max(1.3, ease - 0.1);
    } else if (quality === 3) {
      box = box + 1;
      if (box === 1) intervalDays = 1;
      else if (box === 2) intervalDays = 3;
      else intervalDays = Math.round(Math.max(3, intervalDays) * ease);
    } else {
      box = box + 2;
      intervalDays = Math.max(4, Math.round(Math.max(2, intervalDays) * ease * 1.3));
      ease = Math.min(3.0, ease + 0.15);
    }

    const nextReview = intervalDays === 0 ? now : now + intervalDays * 24 * 60 * 60 * 1000;
    state.srs[itemId] = { box, ease, intervalDays, nextReview, reviews, lapses };
    state.xp += quality === 1 ? 2 : 5;
    state.dailyXp += quality === 1 ? 2 : 5;
    applyQuestStepInternal('reviewDone');
    save();
    return state.srs[itemId];
  }

  function recordQuizItemResult(itemId, wasCorrect) {
    const now = Date.now();
    const cur = state.srs[itemId];
    if (!cur) {
      state.srs[itemId] = {
        box: wasCorrect ? 1 : 0,
        ease: 2.5,
        intervalDays: wasCorrect ? 1 : 0,
        nextReview: wasCorrect ? now + 24 * 60 * 60 * 1000 : now,
        reviews: 1,
        lapses: wasCorrect ? 0 : 1
      };
    } else if (!wasCorrect) {
      cur.box = 0;
      cur.intervalDays = 0;
      cur.nextReview = now;
      cur.lapses += 1;
      cur.reviews += 1;
    } else {
      cur.box = Math.max(1, cur.box + 1);
      cur.intervalDays = Math.max(1, cur.intervalDays * 2 || 2);
      cur.nextReview = now + cur.intervalDays * 24 * 60 * 60 * 1000;
      cur.reviews += 1;
    }
    save();
  }

  function updatePreference(key, value) {
    state.preferences[key] = value;
    save();
  }

  function setDailyGoal(goal) {
    state.dailyGoal = Math.max(20, Math.min(200, Number(goal) || 50));
    save();
  }

  function getStats(allItems) {
    const now = Date.now();
    let mastered = 0;
    let dueCount = 0;
    let seen = 0;

    allItems.forEach((item) => {
      const rec = state.srs[item.id];
      if (rec) {
        seen += 1;
        if (rec.box >= 2) mastered += 1;
        if (rec.nextReview <= now) dueCount += 1;
      }
    });

    return {
      xp: state.xp,
      dailyXp: state.dailyXp,
      dailyGoal: state.dailyGoal,
      streak: state.streak,
      mastered,
      seen,
      dueCount,
      bookmarkCount: Object.keys(state.bookmarks).length,
      completedUnitCount: Object.keys(state.completedUnits).length
    };
  }

  function resetAll() {
    state = defaultState();
    reconcileDateState(state, false);
    save();
  }

  function addCustomCard({ pt, en, phonetic = '', tip = '', examplePt = '', exampleEn = '' }) {
    const cleanPt = String(pt || '').trim();
    const cleanEn = String(en || '').trim();
    if (!cleanPt || !cleanEn) return null;
    const card = {
      id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pt: cleanPt,
      en: cleanEn,
      phonetic: String(phonetic || '').trim() || 'Tap Listen for pt-BR audio',
      literal: 'Added from tutor lesson',
      tip: String(tip || '').trim() || 'Personal note from your Brazilian Portuguese tutor.',
      examplePt: String(examplePt || '').trim() || cleanPt,
      exampleEn: String(exampleEn || '').trim() || cleanEn,
      unitId: 'custom-tutor',
      unitTitle: 'My Tutor Notes',
      unitIcon: '👩‍🏫',
      level: 'Tutor Note',
      isCustom: true
    };
    state.customCards.unshift(card);
    state.srs[card.id] = {
      box: 0,
      ease: 2.5,
      intervalDays: 0,
      nextReview: Date.now(),
      reviews: 0,
      lapses: 0
    };
    save();
    return card;
  }

  function bulkAddCustomCards(rawText) {
    const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let added = 0;
    lines.forEach((line) => {
      const parts = line.split(/\s*(?:=|\||—|–| - )\s*/);
      if (parts.length >= 2 && parts[0] && parts[1]) {
        if (addCustomCard({ pt: parts[0], en: parts[1], tip: parts[2] || '' })) {
          added += 1;
        }
      }
    });
    return added;
  }

  function removeCustomCard(cardId) {
    state.customCards = (state.customCards || []).filter((c) => c.id !== cardId);
    delete state.srs[cardId];
    delete state.bookmarks[cardId];
    if (state.tutorPins) delete state.tutorPins[cardId];
    save();
  }

  function saveDraft(key, value) {
    state.drafts = state.drafts || {};
    state.drafts[key] = value;
    save();
  }

  function getMergedItems(baseItems) {
    return [...(state.customCards || []), ...(baseItems || [])];
  }

  function exportBackupJson() {
    return JSON.stringify(
      {
        app: 'Fala Brasil',
        version: 1,
        exportedAt: new Date().toISOString(),
        state
      },
      null,
      2
    );
  }

  function importBackupJson(jsonStr) {
    try {
      const parsed = JSON.parse(String(jsonStr || ''));
      const incoming = parsed && parsed.state ? parsed.state : parsed;
      if (!incoming || typeof incoming !== 'object' || typeof incoming.xp !== 'number') {
        return { ok: false, error: 'Not a valid Fala Brasil backup file.' };
      }
      state = mergeIncomingState(incoming);
      reconcileDateState(state, false);
      save();
      return { ok: true };
    } catch (_err) {
      return { ok: false, error: 'Could not read JSON file. Please pick a valid Fala Brasil backup.' };
    }
  }

  // Additive API methods (Wave 1)
  function completeQuestStep(stepKey) {
    const res = applyQuestStepInternal(stepKey);
    if (res.changed) save();
    return { allDone: res.allDone, bonusAwarded: res.bonusAwarded };
  }

  function toggleTutorPin(itemId) {
    if (!itemId) return false;
    state.tutorPins = state.tutorPins || {};
    if (state.tutorPins[itemId]) {
      delete state.tutorPins[itemId];
    } else {
      state.tutorPins[itemId] = true;
    }
    save();
    return Boolean(state.tutorPins[itemId]);
  }

  function recordMinimalPair(wasCorrect) {
    touchActivity();
    state.soundLab = state.soundLab || { minimalPairCorrect: 0, minimalPairTotal: 0, connectedChecked: {} };
    state.soundLab.minimalPairTotal = (state.soundLab.minimalPairTotal || 0) + 1;
    let earned = 0;
    if (wasCorrect) {
      state.soundLab.minimalPairCorrect = (state.soundLab.minimalPairCorrect || 0) + 1;
      earned = 5;
      state.xp += earned;
      state.dailyXp += earned;
    }
    applyQuestStepInternal('reviewDone');
    save();
    return { earned, correct: state.soundLab.minimalPairCorrect, total: state.soundLab.minimalPairTotal };
  }

  function markConnectedSpeech(id) {
    if (!id) return 0;
    state.soundLab = state.soundLab || { minimalPairCorrect: 0, minimalPairTotal: 0, connectedChecked: {} };
    state.soundLab.connectedChecked = state.soundLab.connectedChecked || {};
    const firstTime = !state.soundLab.connectedChecked[id];
    state.soundLab.connectedChecked[id] = true;
    let earned = 0;
    if (firstTime) {
      touchActivity();
      earned = 5;
      state.xp += earned;
      state.dailyXp += earned;
    }
    save();
    return earned;
  }

  function recordCombo(comboCount) {
    const n = Math.max(0, Number(comboCount) || 0);
    if (n > (state.comboBest || 0)) {
      state.comboBest = n;
      save();
    }
    return state.comboBest || 0;
  }

  function getQuestStatus() {
    reconcileDateState(state, true);
    const q = state.dailyQuest || {
      date: todayISO(),
      reviewDone: false,
      drillDone: false,
      speakDone: false,
      bonusClaimed: false
    };
    const completedCount = (q.reviewDone ? 1 : 0) + (q.drillDone ? 1 : 0) + (q.speakDone ? 1 : 0);
    return {
      date: q.date,
      reviewDone: Boolean(q.reviewDone),
      drillDone: Boolean(q.drillDone),
      speakDone: Boolean(q.speakDone),
      bonusClaimed: Boolean(q.bonusClaimed),
      completedCount
    };
  }

  function getLeeches(allItems) {
    return (allItems || []).filter((item) => state.srs[item.id] && state.srs[item.id].lapses >= 2);
  }

  function markThinkTrackDone(trackId) {
    touchActivity();
    state.thinkCompleted = state.thinkCompleted || {};
    const first = !state.thinkCompleted[trackId];
    state.thinkCompleted[trackId] = true;
    const earned = first ? 25 : 10;
    state.xp += earned;
    state.dailyXp += earned;
    applyQuestStepInternal('drillDone');
    save();
    return earned;
  }

  function recordArcadeScore(metricKey, score, xpEarned, bombsDefused = 0) {
    touchActivity();
    state.arcade = state.arcade || { alchemistBest: 0, matchBest: 0, rioSurvived: false, bombsDefusedTotal: 0 };
    if (score > (state.arcade[metricKey] || 0)) state.arcade[metricKey] = score;
    if (bombsDefused > 0) state.arcade.bombsDefusedTotal = (state.arcade.bombsDefusedTotal || 0) + bombsDefused;
    const xp = Math.max(5, Number(xpEarned) || 15);
    state.xp += xp;
    state.dailyXp += xp;
    applyQuestStepInternal('drillDone');
    save();
    return xp;
  }

  function recordRioSurvived() {
    touchActivity();
    state.arcade = state.arcade || { alchemistBest: 0, matchBest: 0, rioSurvived: false, bombsDefusedTotal: 0 };
    state.arcade.rioSurvived = true;
    state.xp += 35;
    state.dailyXp += 35;
    applyQuestStepInternal('speakDone');
    save();
    return 35;
  }

  FB.Storage = {
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    addXp,
    recordUnitQuiz,
    recordDialogueComplete,
    markHomeworkSolved,
    recordSpeedAnswer,
    recordBlitzResult,
    recordSprintComplete,
    addCustomCard,
    bulkAddCustomCards,
    removeCustomCard,
    saveDraft,
    getMergedItems,
    exportBackupJson,
    importBackupJson,
    toggleBookmark,
    rateCard,
    recordQuizItemResult,
    updatePreference,
    setDailyGoal,
    getStats,
    resetAll,
    completeQuestStep,
    toggleTutorPin,
    recordMinimalPair,
    markConnectedSpeech,
    recordCombo,
    getQuestStatus,
    getLeeches,
    markThinkTrackDone,
    recordArcadeScore,
    recordRioSurvived
  };
})(window);
