(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { CURRICULUM, HOMEWORK, GRAMMAR_PACK, RESEARCH_PACK, Storage, Audio, SFX } = FB;

  // High-leverage confusable beginner pairs (Minimal-Pair Contrastive Training)
  const CONFUSABLE_PAIRS = [
    {
      id: 'cp-1',
      prompt: 'How do you say "I am IN Spain" (currently visiting)?',
      correct: 'Eu estou na Espanha.',
      wrong: 'Eu sou da Espanha.',
      why: '"estou na" = currently IN a place (ESTAR). "sou da" = FROM a place (SER).'
    },
    {
      id: 'cp-2',
      prompt: 'How do you say "Camila is FROM Spain" (nationality/origin)?',
      correct: 'Camila é da Espanha.',
      wrong: 'Camila está na Espanha.',
      why: 'Origin ("da Espanha") is permanent → SER ("é da").'
    },
    {
      id: 'cp-3',
      prompt: 'How do you say "I am BORED" (how you feel right now)?',
      correct: 'Eu estou entediado.',
      wrong: 'Eu sou chato.',
      why: '"estou entediado" = I am bored (feeling). "sou chato" = I am a boring/annoying person!'
    },
    {
      id: 'cp-4',
      prompt: 'How do you say "I am feeling HOT" (a person)?',
      correct: 'Eu estou com calor.',
      wrong: 'Eu estou quente.',
      why: 'People feel "com calor" (with heat). "quente" is for coffee, food, or weather!'
    },
    {
      id: 'cp-5',
      prompt: 'Which pronoun replaces "Pedro e Carla" (mixed gender)?',
      correct: 'Eles',
      wrong: 'Elas',
      why: 'In Portuguese, any mixed male + female group ALWAYS uses "Eles". "Elas" is women only!'
    },
    {
      id: 'cp-6',
      prompt: 'Which word is authentic BRAZILIAN Portuguese for "breakfast"?',
      correct: 'Café da manhã',
      wrong: 'Pequeno-almoço',
      why: 'Brazil says "café da manhã" (and "café da tarde" for snack). "Pequeno-almoço" is Portugal!'
    },
    {
      id: 'cp-7',
      prompt: 'How does a WOMAN say "Thank you"?',
      correct: 'Obrigada',
      wrong: 'Obrigado',
      why: '"Obrigado/a" matches the SPEAKER — women say "obrigada", men say "obrigado".'
    },
    {
      id: 'cp-8',
      prompt: 'How do you say "We are going out" using everyday Brazilian "a gente"?',
      correct: 'A gente vai sair.',
      wrong: 'A gente vamos sair.',
      why: '"A gente" means "we" in Brazil, but ALWAYS takes the singular você/ele verb form ("vai", "é", "está")!'
    },
    {
      id: 'cp-9',
      prompt: 'How do you say "The coffee is hot" right now?',
      correct: 'O café está quente.',
      wrong: 'O café é com calor.',
      why: 'Food & drinks use "estar quente" (or "gelado" for cold). Only people use "com calor"!'
    },
    {
      id: 'cp-10',
      prompt: 'Which word is BRAZILIAN Portuguese for "juice"?',
      correct: 'Suco',
      wrong: 'Sumo',
      why: 'Brazil says "suco" (e.g., suco de laranja). "Sumo" is European Portuguese.'
    }
  ];

  // Combinatorial Pattern Multiplier Data (Dynamic gender/plural agreement!)
  const SUBJECTS = [
    { id: 'eu-m', pt: 'Eu', en: 'I', enBe: 'I am', ser: 'sou', estar: 'estou', ir: 'vou', gostar: 'gosto', gostaria: 'gostaria', querer: 'quero', poder: 'posso', precisar: 'preciso', terQue: 'tenho que', adj: 'ms' },
    { id: 'eu-f', pt: 'Eu (f)', displayPt: 'Eu', en: 'I (female)', enBe: 'I am', ser: 'sou', estar: 'estou', ir: 'vou', gostar: 'gosto', gostaria: 'gostaria', querer: 'quero', poder: 'posso', precisar: 'preciso', terQue: 'tenho que', adj: 'fs' },
    { id: 'voce', pt: 'Você', en: 'You', enBe: 'You are', ser: 'é', estar: 'está', ir: 'vai', gostar: 'gosta', gostaria: 'gostaria', querer: 'quer', poder: 'pode', precisar: 'precisa', terQue: 'tem que', adj: 'ms' },
    { id: 'ele', pt: 'Ele', en: 'He', enBe: 'He is', ser: 'é', estar: 'está', ir: 'vai', gostar: 'gosta', gostaria: 'gostaria', querer: 'quer', poder: 'pode', precisar: 'precisa', terQue: 'tem que', adj: 'ms' },
    { id: 'ela', pt: 'Ela', en: 'She', enBe: 'She is', ser: 'é', estar: 'está', ir: 'vai', gostar: 'gosta', gostaria: 'gostaria', querer: 'quer', poder: 'pode', precisar: 'precisa', terQue: 'tem que', adj: 'fs' },
    { id: 'agente', pt: 'A gente', en: 'We (casual BR)', enBe: 'We are', ser: 'é', estar: 'está', ir: 'vai', gostar: 'gosta', gostaria: 'gostaria', querer: 'quer', poder: 'pode', precisar: 'precisa', terQue: 'tem que', adj: 'ms' },
    { id: 'nos', pt: 'Nós', en: 'We', enBe: 'We are', ser: 'somos', estar: 'estamos', ir: 'vamos', gostar: 'gostamos', gostaria: 'gostaríamos', querer: 'queremos', poder: 'podemos', precisar: 'precisamos', terQue: 'temos que', adj: 'mp' },
    { id: 'eles', pt: 'Eles', en: 'They (m/mixed)', enBe: 'They are', ser: 'são', estar: 'estão', ir: 'vão', gostar: 'gostam', gostaria: 'gostariam', querer: 'querem', poder: 'podem', precisar: 'precisam', terQue: 'têm que', adj: 'mp' },
    { id: 'elas', pt: 'Elas', en: 'They (f)', enBe: 'They are', ser: 'são', estar: 'estão', ir: 'vão', gostar: 'gostam', gostaria: 'gostariam', querer: 'querem', poder: 'podem', precisar: 'precisam', terQue: 'têm que', adj: 'fp' }
  ];

  const ESTAR_PREDICATES = [
    { id: 'cansado', forms: { ms: 'cansado', fs: 'cansada', mp: 'cansados', fp: 'cansadas' }, en: 'tired' },
    { id: 'animado', forms: { ms: 'animado', fs: 'animada', mp: 'animados', fp: 'animadas' }, en: 'excited' },
    { id: 'estressado', forms: { ms: 'estressado', fs: 'estressada', mp: 'estressados', fp: 'estressadas' }, en: 'stressed' },
    { id: 'atrasado', forms: { ms: 'atrasado', fs: 'atrasada', mp: 'atrasados', fp: 'atrasadas' }, en: 'late' },
    { id: 'fome', inv: 'com fome', en: 'hungry' },
    { id: 'sede', inv: 'com sede', en: 'thirsty' },
    { id: 'calor', inv: 'com calor', en: 'hot (feeling)' },
    { id: 'sono', inv: 'com sono', en: 'sleepy' },
    { id: 'casa', inv: 'em casa', en: 'at home' },
    { id: 'cinema', inv: 'no cinema', en: 'at the cinema' },
    { id: 'praia', inv: 'na praia', en: 'at the beach' }
  ];

  const SER_PREDICATES = [
    { id: 'ingles', forms: { ms: 'inglês', fs: 'inglesa', mp: 'ingleses', fp: 'inglesas' }, en: 'English' },
    { id: 'brasileiro', forms: { ms: 'brasileiro', fs: 'brasileira', mp: 'brasileiros', fp: 'brasileiras' }, en: 'Brazilian' },
    { id: 'legal', forms: { ms: 'legal', fs: 'legal', mp: 'legais', fp: 'legais' }, en: 'nice / cool' },
    { id: 'engracado', forms: { ms: 'engraçado', fs: 'engraçada', mp: 'engraçados', fp: 'engraçadas' }, en: 'funny' },
    { id: 'alto', forms: { ms: 'alto', fs: 'alta', mp: 'altos', fp: 'altas' }, en: 'tall' },
    { id: 'gentil', forms: { ms: 'gentil', fs: 'gentil', mp: 'gentis', fp: 'gentis' }, en: 'kind' },
    { id: 'brasil', inv: 'do Brasil', en: 'from Brazil' },
    { id: 'espanha', inv: 'da Espanha', en: 'from Spain' }
  ];

  const FOOD_ACTIONS = [
    { pt: 'comer pão de queijo', en: 'to eat cheese bread' },
    { pt: 'comer torrada com manteiga', en: 'to eat toast with butter' },
    { pt: 'comer panqueca com mel', en: 'to eat pancakes with honey' },
    { pt: 'comer bolo no café da tarde', en: 'to eat cake for afternoon snack' },
    { pt: 'beber café com leite', en: 'to drink coffee with milk' },
    { pt: 'beber suco de laranja', en: 'to drink orange juice' },
    { pt: 'beber chá sem açúcar', en: 'to drink tea without sugar' }
  ];

  const FUTURE_ACTIONS = [
    { pt: 'estudar português hoje', en: 'study Portuguese today' },
    { pt: 'ir para a praia amanhã', en: 'go to the beach tomorrow' },
    { pt: 'tomar um cafezinho', en: 'have a small coffee' },
    { pt: 'viajar para o Rio', en: 'travel to Rio' },
    { pt: 'falar com a minha tutora', en: 'talk with my tutor' },
    { pt: 'jantar no restaurante', en: 'have dinner at the restaurant' }
  ];

  const MODAL_VERBS = [
    { id: 'querer', label: 'querer (want)', key: 'querer', enBase: 'want to', en3: 'wants to' },
    { id: 'poder', label: 'poder (can)', key: 'poder', enBase: 'can', en3: 'can' },
    { id: 'precisar', label: 'precisar (need)', key: 'precisar', enBase: 'need to', en3: 'needs to' },
    { id: 'terQue', label: 'ter que (have to)', key: 'terQue', enBase: 'have to', en3: 'has to' }
  ];

  const MODAL_ACTIONS = [
    { pt: 'falar mais português', en: 'speak more Portuguese' },
    { pt: 'praticar para a aula', en: 'practice for class' },
    { pt: 'pedir um cafezinho', en: 'order a small coffee' },
    { pt: 'ir para o aeroporto', en: 'go to the airport' },
    { pt: 'ir para a praia', en: 'go to the beach' },
    { pt: 'pagar com cartão', en: 'pay by card' },
    { pt: 'descansar em casa', en: 'rest at home' }
  ];

  const STREET_FRAMES = [
    {
      textbook: 'Eu estou com fome agora.',
      street: 'Tô com fome agora.',
      en: "I'm hungry right now.",
      rule: 'Eu estou → Tô (drop "eu es-" in casual Brazilian talk)'
    },
    {
      textbook: 'Você vai para o Rio amanhã?',
      street: 'Cê vai pro Rio amanhã?',
      en: 'Are you going to Rio tomorrow?',
      rule: 'Você vai → Cê vai · para o → pro'
    },
    {
      textbook: 'Você vai para a praia hoje?',
      street: 'Cê vai pra praia hoje?',
      en: 'Are you going to the beach today?',
      rule: 'Você vai → Cê vai · para a → pra'
    },
    {
      textbook: 'Você está pronto para o café?',
      street: 'Cê tá pronto pro café?',
      en: 'Are you ready for coffee?',
      rule: 'Você está → Cê tá · para o → pro'
    },
    {
      textbook: 'Eu estou indo para a padaria.',
      street: 'Tô indo pra padaria.',
      en: "I'm heading to the bakery.",
      rule: 'Eu estou → Tô · para a → pra'
    },
    {
      textbook: 'O pão de queijo está bom, não é?',
      street: 'O pão de queijo tá bom, né?',
      en: 'The cheese bread is good, right?',
      rule: 'está → tá · não é? → né?'
    }
  ];

  const VALID_MODES = ['hacks', 'sprint', 'shadow', 'blitz', 'patterns', 'warmup'];
  const EXPANDING_STEPS = [2, 3, 5];

  const ft = {
    mode: 'sprint', // 'hacks' | 'sprint' | 'shadow' | 'blitz' | 'patterns' | 'warmup'
    // 0. 500-Word Generative Hacks Lab
    alchemistInput: 'normally',
    alchemistAddedMap: {},
    hackDrillQueue: [],
    hackDrillIdx: 0,
    hackDrillInput: '',
    hackDrillChecked: false,
    hackDrillCorrect: false,
    hackDrillScore: 0,
    hackDrillAttempts: 0,
    hackDrillShowHint: false,
    forgeFrameIdx: 1, // 'Eu preciso'
    forgeVerbIdx: 0,  // 'organizar isso'
    forgeAdverbIdx: 3, // 'diretamente'
    forgeSaidAloudKey: '',
    showSuffixRules: true,
    // 1. Smart Daily Sprint
    sprint: null,
    // 2. Hands-Free Audio Shadowing
    shadowPack: 'homework', // 'homework' | 'custom' | 'essentials' | 'food' | 'weak'
    shadowStyle: 'pimsleur', // 'pimsleur' | 'ear'
    shadowPauseMode: 'fixed', // 'fixed' | 'expanding'
    shadowPauseSec: 3,
    shadowExpandStepIdx: 0,
    shadowSlow: false,
    shadowRunning: false,
    shadowRecording: false,
    shadowRecError: null,
    shadowPhrasesCompleted: 0,
    shadowSpeakQuestMarked: false,
    shadowPhase: 'idle', // 'idle' | 'think' | 'listen' | 'echo'
    shadowDeck: [],
    shadowIdx: 0,
    shadowTimer: null,
    shadowCountdown: 0,
    shadowTickTimer: null,
    // 3. 60-Second Reflex Blitz
    blitzType: 'ser-estar', // 'ser-estar' | 'pronouns'
    blitzActive: false,
    blitzFinished: false,
    blitzSeconds: 60,
    blitzTimer: null,
    blitzQueue: [],
    blitzIdx: 0,
    blitzScore: 0,
    blitzStreak: 0,
    blitzBestStreak: 0,
    blitzAttempts: 0,
    blitzItemStart: 0,
    blitzTotalMs: 0,
    blitzMisses: [],
    blitzFlash: null, // { ok, msg }
    blitzResult: null,
    // 4. Pattern Multiplier
    patFrame: 'estar', // 'estar' | 'ser' | 'food' | 'future' | 'modal' | 'street'
    patSubIdx: 0,
    patPredIdx: 0,
    patFoodMode: 'gostaria', // 'gostaria' | 'gosto' | 'nao-gosto'
    patModalIdx: 0, // index in MODAL_VERBS
    patStreetMode: false, // live spoken compression toggle
    patChallengeHidden: false,
    patSaidAloudAwarded: false,
    // 5. Pre-Tutor Warmup
    warmupIdx: 0,
    warmupShowModel: false,
    readinessChecks: {
      warmup: false,
      weakSpots: false,
      homework: false,
      notes: false
    }
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function audioSvg() {
    return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  }

  function playSfx(method, arg) {
    if (SFX && typeof SFX[method] === 'function') {
      SFX[method](arg);
    }
  }

  function stopTimers() {
    ft.shadowRunning = false;
    ft.shadowPhase = 'idle';
    if (ft.shadowTimer) clearTimeout(ft.shadowTimer);
    if (ft.shadowTickTimer) clearInterval(ft.shadowTickTimer);
    ft.shadowTimer = null;
    ft.shadowTickTimer = null;

    if (typeof Audio.stopRecording === 'function') {
      Audio.stopRecording();
    }
    ft.shadowRecording = false;

    if (ft.blitzTimer) clearInterval(ft.blitzTimer);
    ft.blitzTimer = null;
    ft.blitzActive = false;
  }

  function applyStreetCompression(ptText) {
    return String(ptText || '')
      .replace(/\bEu estou\b/g, 'Tô')
      .replace(/\beu estou\b/g, 'tô')
      .replace(/\bVocê está\b/g, 'Cê tá')
      .replace(/\bvocê está\b/g, 'cê tá')
      .replace(/\bVocê vai\b/g, 'Cê vai')
      .replace(/\bvocê vai\b/g, 'cê vai')
      .replace(/\bVocê quer\b/g, 'Cê quer')
      .replace(/\bVocê pode\b/g, 'Cê pode')
      .replace(/\bVocê precisa\b/g, 'Cê precisa')
      .replace(/\bVocê tem que\b/g, 'Cê tem que')
      .replace(/\bVocê gostaria\b/g, 'Cê gostaria')
      .replace(/\bVocê gosta\b/g, 'Cê gosta')
      .replace(/\bVocê é\b/g, 'Cê é')
      .replace(/\bestá\b/g, 'tá')
      .replace(/\bestão\b/g, 'tão')
      .replace(/\bpara o\b/g, 'pro')
      .replace(/\bpara a\b/g, 'pra')
      .replace(/\bNão é\?/g, 'Né?')
      .replace(/\bnão é\?/g, 'né?');
  }

  /* =========================================================
     0. 500-WORD GENERATIVE HACK LAB (SUFFIX RULES + FORGE)
     ========================================================= */
  function buildHackDrillQueue() {
    const rules = (RESEARCH_PACK && RESEARCH_PACK.SUFFIX_HACK_RULES) || [];
    const queue = [];
    // Lead with the 4 core -LY -> -MENTE examples first
    const lyRule = rules[0];
    if (lyRule && Array.isArray(lyRule.examples)) {
      lyRule.examples.forEach((ex, i) => {
        queue.push({
          id: `hd-ly-${i}`,
          en: ex.en,
          pt: ex.pt,
          enRule: lyRule.enRule,
          ptRule: lyRule.ptRule,
          hint: lyRule.pronunciationTip,
          formula: lyRule.formula
        });
      });
    }
    // Follow with drills across all 12 suffix rules
    rules.forEach((r) => {
      if (!r.drill) return;
      const already = queue.some((q) => q.en === r.drill.en);
      if (!already) {
        queue.push({
          id: `hd-${r.id}`,
          en: r.drill.en,
          pt: r.drill.pt,
          enRule: r.enRule,
          ptRule: r.ptRule,
          hint: r.drill.hint || r.pronunciationTip,
          formula: r.formula
        });
      }
    });
    ft.hackDrillQueue = queue;
    ft.hackDrillIdx = 0;
  }

  function renderAlchemistResultHtml(wordInput) {
    if (!RESEARCH_PACK || typeof RESEARCH_PACK.convertEnglishWordToPtBr !== 'function') {
      return '<p class="section-sub">Word Alchemist data unavailable.</p>';
    }
    const raw = String(wordInput || '').trim();
    if (!raw) {
      return `
        <div class="hw-sentence-box" style="text-align:center;">
          <p class="section-sub" style="margin:0;">Type any English word above (e.g., <strong>normally</strong>, <strong>completely</strong>, <strong>information</strong>, <strong>organize</strong>) or tap a chip to convert it instantly.</p>
        </div>
      `;
    }
    const res = RESEARCH_PACK.convertEnglishWordToPtBr(raw);
    if (!res.ok) {
      return `
        <div class="quiz-feedback is-wrong" style="margin:0;">
          <strong>${esc(res.rule || 'No suffix match')}</strong>
          <span>${esc(res.warning || res.genderTip)}</span>
          ${res.pronunciationTip ? `<small style="opacity:0.85;">${esc(res.pronunciationTip)}</small>` : ''}
        </div>
      `;
    }

    const isFalseFriend = res.rule && res.rule.toLowerCase().includes('false-friend');
    const addedKey = `${res.en}->${res.pt}`;
    const alreadyAdded = Boolean(ft.alchemistAddedMap[addedKey]);

    return `
      <div class="hw-sentence-box" style="text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="badge ${isFalseFriend ? 'badge-coral' : 'badge-green'}">${esc(res.rule)}</span>
          <span class="badge badge-neutral">${res.isHeuristic ? 'Pattern Estimate' : 'Verified pt-BR'}</span>
        </div>

        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
          <div>
            <span style="font-size:0.9rem;color:var(--ink-muted);font-weight:700;">${esc(res.en)} →</span>
            <strong style="font-family:var(--font-display);font-size:clamp(1.55rem,3vw,2.1rem);color:var(--green-ink);margin-left:6px;" lang="pt-BR">${esc(res.pt)}</strong>
          </div>
          <div class="audio-controls">
            <button type="button" class="btn btn-teal btn-sm" data-action="speak" data-text="${esc(res.pt)}">${audioSvg()} Listen (pt-BR)</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="speak-slow" data-text="${esc(res.pt)}">🐢 0.7x</button>
            <button type="button" class="btn ${alreadyAdded ? 'btn-soft-green' : 'btn-primary'} btn-sm" data-ft-action="alchemist-add-srs" data-en="${esc(res.en)}" ${alreadyAdded ? 'disabled' : ''}>
              ${alreadyAdded ? '✓ Added to SRS Deck' : '+ Add to My SRS Deck'}
            </button>
          </div>
        </div>

        <div style="display:grid;gap:6px;font-size:0.9rem;margin-top:8px;">
          <div><strong>Gender / Form:</strong> ${esc(res.genderTip)}</div>
          <div><strong>Brazilian Pronunciation:</strong> ${esc(res.pronunciationTip)}</div>
          ${res.sentenceTemplate ? `
            <div class="phrase-example" style="margin-top:6px;">
              <div>
                <div style="font-size:0.75rem;font-weight:800;color:var(--green-ink);text-transform:uppercase;">Use It Right Away</div>
                <div class="phrase-example-pt" lang="pt-BR">${esc(res.sentenceTemplate)}</div>
              </div>
              <button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(res.sentenceTemplate)}" aria-label="Hear sample sentence">${audioSvg()}</button>
            </div>
          ` : ''}
          ${res.warning ? `
            <div class="chat-coach-tip" style="${isFalseFriend ? 'background:var(--coral-soft);border-color:rgba(190,63,39,0.35);color:var(--coral-ink);' : ''}">
              <strong>${isFalseFriend ? '⚠️ False-Friend Guard:' : '💡 Note:'}</strong> ${esc(res.warning)}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function buildForgeSentence() {
    const slots = (RESEARCH_PACK && RESEARCH_PACK.GENERATIVE_FORGE_SLOTS) || { frames: [], cognateVerbs: [], menteAdverbs: [] };
    const frame = slots.frames[ft.forgeFrameIdx % Math.max(1, slots.frames.length)] || { pt: 'Eu preciso', en: 'I need to' };
    const verb = slots.cognateVerbs[ft.forgeVerbIdx % Math.max(1, slots.cognateVerbs.length)] || { pt: 'organizar isso', en: 'organize this', rule: '-IZE → -IZAR' };
    const adv = slots.menteAdverbs[ft.forgeAdverbIdx % Math.max(1, slots.menteAdverbs.length)] || { pt: 'diretamente', en: 'directly' };
    return {
      frame,
      verb,
      adv,
      pt: `${frame.pt} ${verb.pt} ${adv.pt}!`,
      en: `${frame.en} ${verb.en} ${adv.en}!`,
      key: `${ft.forgeFrameIdx}-${ft.forgeVerbIdx}-${ft.forgeAdverbIdx}`
    };
  }

  function renderHacksPanel() {
    const examples = (RESEARCH_PACK && RESEARCH_PACK.SUFFIX_CONVERTER_EXAMPLES) || [];
    const rules = (RESEARCH_PACK && RESEARCH_PACK.SUFFIX_HACK_RULES) || [];
    const slots = (RESEARCH_PACK && RESEARCH_PACK.GENERATIVE_FORGE_SLOTS) || { frames: [], cognateVerbs: [], menteAdverbs: [] };
    if (!ft.hackDrillQueue.length) buildHackDrillQueue();

    const drill = ft.hackDrillQueue[ft.hackDrillIdx % Math.max(1, ft.hackDrillQueue.length)];
    const forge = buildForgeSentence();
    const forgeAwarded = ft.forgeSaidAloudKey === forge.key;

    return `
      <section class="grammar-card" style="margin-bottom:20px;" aria-labelledby="alchemist-heading">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="badge badge-gold">Rule 1 = 500 Words · Instant Pattern Engine</span>
            <h2 id="alchemist-heading" style="margin-top:6px;">1. Live English → pt-BR Word Alchemist</h2>
            <p class="section-sub">Stop memorizing transparent words one by one! Enter an English word ending in <strong>-ly, -tion, -ty, -ize, -fy, -ous, -able, -ive</strong> or tap a chip to generate authentic Brazilian Portuguese.</p>
          </div>
        </div>

        <div class="chip-scroll" role="group" aria-label="Quick suffix converter examples">
          ${examples.map((w) => `
            <button type="button" class="filter-chip ${ft.alchemistInput.trim().toLowerCase() === w ? 'is-active' : ''}" data-ft-action="alchemist-chip" data-word="${esc(w)}">
              ${esc(w)}
            </button>
          `).join('')}
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">
          <label for="ft-alchemist-input" class="sr-only">English word to convert to Brazilian Portuguese</label>
          <input
            type="text"
            id="ft-alchemist-input"
            class="text-input"
            style="flex:1;min-width:220px;"
            autocomplete="off"
            placeholder="Type an English word… e.g. normally, completely, organize, pasta"
            value="${esc(ft.alchemistInput)}"
          >
          <button type="button" class="btn btn-primary" data-ft-action="alchemist-convert">Convert ⚡</button>
        </div>

        <div id="ft-alchemist-result">
          ${renderAlchemistResultHtml(ft.alchemistInput)}
        </div>
      </section>

      <section class="grammar-card" style="margin-bottom:20px;" aria-labelledby="hack-drill-heading">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="badge badge-teal">Active Recall · Item ${(ft.hackDrillIdx % Math.max(1, ft.hackDrillQueue.length)) + 1} / ${ft.hackDrillQueue.length}</span>
            <h2 id="hack-drill-heading" style="margin-top:6px;">2. Active Suffix Speed-Drill</h2>
          </div>
          <span style="font-size:0.86rem;font-weight:800;color:var(--green-ink);">Score: ${ft.hackDrillScore} / ${ft.hackDrillAttempts} (+8 XP each)</span>
        </div>

        ${drill ? `
          <div class="drill-box">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="badge badge-gold">${esc(drill.enRule)} → ${esc(drill.ptRule)}</span>
              <span style="font-size:0.84rem;color:var(--ink-muted);">${esc(drill.formula)}</span>
            </div>
            <div style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-bottom:10px;">
              Convert to <span lang="pt-BR">pt-BR</span>: “${esc(drill.en)}”
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
              <label for="ft-hack-drill-input" class="sr-only">Type the Brazilian Portuguese conversion</label>
              <input
                type="text"
                id="ft-hack-drill-input"
                class="text-input"
                style="flex:1;min-width:210px;"
                lang="pt-BR"
                autocomplete="off"
                placeholder="Type the Portuguese word…"
                value="${esc(ft.hackDrillInput)}"
                ${ft.hackDrillChecked ? 'readonly' : ''}
              >
              ${!ft.hackDrillChecked ? `
                <button type="button" class="btn btn-primary" data-ft-action="hack-drill-check" ${ft.hackDrillInput.trim() ? '' : 'disabled'}>Check ✓</button>
                <button type="button" class="btn btn-secondary btn-sm" data-ft-action="hack-drill-hint">${ft.hackDrillShowHint ? 'Hide Hint' : '💡 Hint'}</button>
              ` : `
                <button type="button" class="btn btn-primary" data-ft-action="hack-drill-next">Next Word →</button>
              `}
            </div>

            ${ft.hackDrillShowHint && !ft.hackDrillChecked ? `
              <div style="font-size:0.85rem;font-weight:700;color:var(--teal-ink);margin-bottom:8px;">💡 ${esc(drill.hint)}</div>
            ` : ''}

            ${ft.hackDrillChecked ? `
              <div class="quiz-feedback ${ft.hackDrillCorrect ? 'is-correct' : 'is-wrong'}" style="margin:8px 0 0;">
                <strong>${ft.hackDrillCorrect ? `✓ Muito bem! "${drill.pt}" (+8 XP)` : `Expected: "${drill.pt}"`}</strong>
                <span>${esc(drill.hint)}</span>
                <div class="audio-controls" style="margin-top:6px;">
                  <button type="button" class="btn-audio" data-action="speak" data-text="${esc(drill.pt)}">${audioSvg()} Hear "${esc(drill.pt)}"</button>
                  <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${esc(drill.pt)}">🐢 Slow</button>
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </section>

      <section class="grammar-card" style="margin-bottom:20px;" aria-labelledby="forge-heading">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="badge badge-green">Frame × Cognate Verb × -MENTE Adverb</span>
            <h2 id="forge-heading" style="margin-top:6px;">3. Generative Sentence Forge</h2>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-ft-action="forge-random">🎲 Randomize Forge</button>
        </div>

        <div class="hw-sentence-box" style="text-align:center;margin-bottom:16px;">
          <div style="font-size:1.05rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;">“${esc(forge.en)}”</div>
          <div style="font-family:var(--font-display);font-size:clamp(1.45rem,2.8vw,1.95rem);font-weight:800;color:var(--green-ink);" lang="pt-BR">${esc(forge.pt)}</div>
          <div class="phonetic-pill" style="margin-top:8px;">[${esc(forge.frame.pt)}] + [${esc(forge.verb.pt)} (${esc(forge.verb.rule)})] + [${esc(forge.adv.pt)}]</div>
          <div class="audio-controls" style="justify-content:center;margin-top:14px;">
            <button type="button" class="btn btn-teal" data-action="speak" data-text="${esc(forge.pt)}">${audioSvg()} Hear 1x</button>
            <button type="button" class="btn btn-secondary" data-action="speak-slow" data-text="${esc(forge.pt)}">🐢 0.7x Slow</button>
            <button type="button" class="btn ${forgeAwarded ? 'btn-soft-green' : 'btn-primary'}" data-ft-action="forge-said-aloud">
              ${forgeAwarded ? '✓ Said It Aloud (+3 XP)' : 'I Said It Aloud ✓ (+3 XP)'}
            </button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
          <div>
            <div class="hw-step-label">1. Power Frame</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${slots.frames.map((f, idx) => `
                <button type="button" class="filter-chip ${ft.forgeFrameIdx === idx ? 'is-active' : ''}" lang="pt-BR" data-ft-action="forge-pick" data-slot="frame" data-idx="${idx}">${esc(f.pt)}</button>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="hw-step-label">2. Cognate Verb</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${slots.cognateVerbs.map((v, idx) => `
                <button type="button" class="filter-chip ${ft.forgeVerbIdx === idx ? 'is-active' : ''}" lang="pt-BR" data-ft-action="forge-pick" data-slot="verb" data-idx="${idx}">${esc(v.pt)}</button>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="hw-step-label">3. -MENTE Adverb</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${slots.menteAdverbs.map((a, idx) => `
                <button type="button" class="filter-chip ${ft.forgeAdverbIdx === idx ? 'is-active' : ''}" lang="pt-BR" data-ft-action="forge-pick" data-slot="adverb" data-idx="${idx}">${esc(a.pt)}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="grammar-card" aria-labelledby="suffix-strip-heading">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="badge badge-gold">12 Rules = Hundreds of Instant pt-BR Words</span>
            <h2 id="suffix-strip-heading" style="margin-top:6px;">4. 12 Suffix Rule Reference Strip</h2>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-ft-action="toggle-suffix-rules">
            ${ft.showSuffixRules ? 'Hide Rules ▲' : 'Show All 12 Rules ▼'}
          </button>
        </div>

        ${ft.showSuffixRules ? `
          <div class="grammar-grid" style="margin-bottom:0;">
            ${rules.map((r) => `
              <article class="drill-box" style="display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span class="badge badge-green">${esc(r.enRule)} → ${esc(r.ptRule)}</span>
                </div>
                <div style="font-size:0.84rem;font-weight:700;color:var(--ink);">${esc(r.formula)}</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${(r.examples || []).map((ex) => `
                    <button type="button" class="btn-audio" style="min-height:34px;padding:4px 10px;font-size:0.8rem;" data-action="speak" data-text="${esc(ex.pt)}">
                      ${audioSvg()} <span>${esc(ex.en)} → <strong lang="pt-BR">${esc(ex.pt)}</strong></span>
                    </button>
                  `).join('')}
                </div>
                <div style="font-size:0.8rem;color:var(--ink-muted);">${esc(r.genderTip)} · <em>${esc(r.pronunciationTip)}</em></div>
              </article>
            `).join('')}
          </div>
        ` : ''}
      </section>
    `;
  }

  /* =========================================================
     1. SMART 5-MINUTE DAILY SPRINT (Weakness-First + Speed Tracking)
     ========================================================= */
  function startSmartSprint(focusWeakOnly = false) {
    stopTimers();
    const state = Storage.getState();
    const weakMap = (state.fasttrack && state.fasttrack.weakIds) || {};
    const srs = state.srs || {};
    const now = Date.now();

    const cards = [];

    // Pool A: Ser/Estar blanks (tutor homework)
    const allSe = HOMEWORK.SER_ESTAR_WORKSHEETS.flatMap((w) => w.items);
    const prioritizedSe = allSe
      .slice()
      .sort((a, b) => (weakMap[b.id] || 0) - (weakMap[a.id] || 0));
    const pickedSe = focusWeakOnly
      ? prioritizedSe.filter((x) => weakMap[x.id] > 0).slice(0, 3)
      : shuffle(prioritizedSe.slice(0, 14)).slice(0, 3);

    pickedSe.forEach((item) => {
      const pool = item.verb === 'estar' ? ['estou', 'está', 'estamos', 'estão', 'sou', 'é'] : ['sou', 'é', 'somos', 'são', 'estou', 'está'];
      const wrongOpts = shuffle(pool.filter((f) => !item.answers.includes(f))).slice(0, 3);
      cards.push({
        id: item.id,
        kind: 'ser-estar',
        badge: '2-Decision Reflex',
        prompt: `${item.before} _____ ${item.after}`,
        sub: item.en,
        options: shuffle([item.answers[0], ...wrongOpts]),
        answer: item.answers[0],
        speakPt: `${item.before} ${item.answers[0]} ${item.after}`,
        why: item.why
      });
    });

    // Pool B: Audio-first blind listening (breaks reading dependency! Includes user's custom tutor cards!)
    const allVocab = Storage.getMergedItems(CURRICULUM.ALL_ITEMS);
    const prioritizedVocab = allVocab.slice().sort((a, b) => {
      const scoreA = (a.isCustom ? 4 : 0) + (weakMap[a.id] || 0) * 3 + (srs[a.id] && srs[a.id].nextReview <= now ? 2 : 0);
      const scoreB = (b.isCustom ? 4 : 0) + (weakMap[b.id] || 0) * 3 + (srs[b.id] && srs[b.id].nextReview <= now ? 2 : 0);
      return scoreB - scoreA;
    });
    const pickedAudio = shuffle(prioritizedVocab.slice(0, 20)).slice(0, 2);
    pickedAudio.forEach((item) => {
      const distractors = shuffle(allVocab.filter((x) => x.id !== item.id)).slice(0, 3);
      cards.push({
        id: item.id,
        kind: 'audio-blind',
        badge: 'Ear-First (No Peek!)',
        prompt: 'Listen first — what does this Brazilian phrase mean?',
        sub: 'Text is hidden until you answer so your ears build real-time comprehension.',
        options: shuffle([item.en, ...distractors.map((d) => d.en)]),
        answer: item.en,
        speakPt: item.pt,
        revealPt: item.pt,
        revealPhonetic: item.phonetic,
        why: `${item.pt} (${item.phonetic}) = "${item.en}". ${item.tip}`
      });
    });

    // Pool C: Confusable Minimal Pairs (biggest beginner traps)
    shuffle(CONFUSABLE_PAIRS).slice(0, 2).forEach((cp) => {
      cards.push({
        id: cp.id,
        kind: 'contrast',
        badge: 'Trap Crusher',
        prompt: cp.prompt,
        sub: 'Pick the natural Brazilian Portuguese — avoid the classic beginner trap!',
        options: shuffle([cp.correct, cp.wrong]),
        answer: cp.correct,
        speakPt: cp.correct,
        why: cp.why
      });
    });

    // Pool D: Tutor Pronouns rapid recall
    shuffle(HOMEWORK.PRONOUN_EXERCISES).slice(0, 2).forEach((pr) => {
      const wrongs = shuffle(['Eu', 'Ele', 'Ela', 'Nós', 'Eles', 'Elas'].filter((x) => x !== pr.answer)).slice(0, 3);
      cards.push({
        id: pr.id,
        kind: 'pronoun',
        badge: 'Pronoun Snap',
        prompt: pr.prompt,
        sub: pr.sub,
        options: shuffle([pr.answer, ...wrongs]),
        answer: pr.answer,
        speakPt: pr.fullPt,
        why: pr.why
      });
    });

    // Pool E: Power-Verb Chunk frames (RESEARCH_PACK.POWER_CHUNKS)
    const powerChunks = (RESEARCH_PACK && RESEARCH_PACK.POWER_CHUNKS) || [];
    const powerPool = powerChunks
      .slice()
      .sort((a, b) => (weakMap[b.id] || 0) - (weakMap[a.id] || 0));
    const pickedChunks = focusWeakOnly
      ? powerPool.filter((pc) => weakMap[pc.id] > 0).slice(0, 2)
      : shuffle(powerPool).slice(0, 2);
    pickedChunks.forEach((pc) => {
      const d = pc.drill && pc.drill[0];
      if (!d) return;
      cards.push({
        id: pc.id,
        kind: 'power-chunk',
        badge: '⚡ Power-Verb Chunk',
        prompt: d.prompt,
        sub: `${d.en} · ${pc.frame}`,
        options: shuffle(d.options),
        answer: d.answer,
        speakPt: (pc.examples && pc.examples[0] && pc.examples[0].pt) || d.prompt.replace('___', d.answer),
        why: d.why
      });
    });

    // Pool F: False-Friend Crusher (RESEARCH_PACK.FALSE_FRIENDS)
    const falseFriends = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
    const ffPool = falseFriends
      .slice()
      .sort((a, b) => (weakMap[b.id] || 0) - (weakMap[a.id] || 0));
    const pickedFF = focusWeakOnly
      ? ffPool.filter((ff) => weakMap[ff.id] > 0).slice(0, 2)
      : shuffle(ffPool).slice(0, 2);
    pickedFF.forEach((ff) => {
      const correctText = ff.quizOptions[ff.quizAnswer];
      cards.push({
        id: ff.id,
        kind: 'false-friend',
        badge: '🛡️ False-Friend Crusher',
        prompt: ff.quizPrompt,
        sub: `Watch out: "${ff.pt}" looks like "${ff.looksLike}"!`,
        options: shuffle(ff.quizOptions),
        answer: correctText,
        speakPt: ff.examplePt,
        why: ff.why
      });
    });

    const queue = shuffle(cards);
    ft.sprint = {
      queue,
      index: 0,
      correct: 0,
      fastCount: 0,
      sprintCombo: 0,
      sprintBestCombo: 0,
      checked: false,
      chosen: null,
      isCorrect: false,
      lastElapsedMs: 0,
      startedAt: Date.now(),
      requeuedIds: {},
      finished: false,
      earnedXp: 0
    };
  }

  function renderSprintPanel() {
    const state = Storage.getState();
    const ftStats = state.fasttrack || {};
    const weakCount = Object.keys(ftStats.weakIds || {}).length;
    const avgSec =
      ftStats.totalAnswers > 0
        ? (ftStats.totalRecallMs / ftStats.totalAnswers / 1000).toFixed(1)
        : '—';

    if (!ft.sprint) {
      return `
        <div class="ft-hero-card">
          <div>
            <span class="badge badge-gold" style="margin-bottom:8px;">Highest-ROI Method · Interleaved + Timed Active Recall</span>
            <h2>5-Minute Smart Daily Sprint</h2>
            <p class="section-sub" style="margin-top:6px;max-width:62ch;">
              Instead of slow single-topic repetition, this sprint mixes <strong>Ear-First listening</strong>, <strong>2-Decision Ser/Estar</strong>, <strong>Power-Verb Chunks</strong>, <strong>False-Friend Crushers</strong>, <strong>Trap Crushers</strong>, and <strong>Pronoun Snaps</strong> — and tracks your recall speed and live combo. Missed or slow cards automatically return 3 cards later!
            </p>
            <div class="audio-controls" style="margin-top:18px;">
              <button type="button" class="btn btn-primary" data-ft-action="sprint-start">
                ⚡ Start 5-Min Smart Sprint →
              </button>
              ${weakCount > 0 ? `<button type="button" class="btn btn-soft-teal" data-ft-action="sprint-start-weak">🎯 Drill My ${weakCount} Weak Spots</button>` : ''}
            </div>
          </div>
          <div class="ft-stats-box">
            <div class="ft-mini-metric">
              <strong>${avgSec}${avgSec !== '—' ? 's' : ''}</strong>
              <span>Avg Recall Speed</span>
            </div>
            <div class="ft-mini-metric">
              <strong>${ftStats.sprintsCompleted || 0}</strong>
              <span>Sprints Completed</span>
            </div>
            <div class="ft-mini-metric">
              <strong>${weakCount}</strong>
              <span>Active Weak Spots</span>
            </div>
            <div class="ft-mini-metric">
              <strong>${state.comboBest || 0}</strong>
              <span>Best Combo</span>
            </div>
          </div>
        </div>

        <div class="grammar-grid">
          <article class="grammar-card">
            <h3>1. Why Timing Matters</h3>
            <p class="section-sub" style="margin-top:6px;">
              In real conversation with your tutor, you have ~2 seconds to choose <strong lang="pt-BR">sou</strong> vs <strong lang="pt-BR">estou</strong>. Answering in <strong>&lt;3.5s</strong> marks a card <em>Automatic</em>; answering in <strong>&gt;6.0s</strong> flags it for extra speed reps!
            </p>
          </article>
          <article class="grammar-card">
            <h3>2. Intra-Session Spacing</h3>
            <p class="section-sub" style="margin-top:6px;">
              Miss a question? It quietly comes back <strong>3 cards later</strong> in the same sprint while the neural trace is still warm — the single fastest way to turn mistakes into permanent memory.
            </p>
          </article>
          <article class="grammar-card">
            <h3>3. Power Chunks &amp; Trap Armor</h3>
            <p class="section-sub" style="margin-top:6px;">
              High-leverage chunks (<strong lang="pt-BR">quero / posso / preciso / tenho que</strong>) and false-friend drills (<strong lang="pt-BR">pasta, puxar, pretender</strong>) prevent classic beginner slips.
            </p>
          </article>
        </div>
      `;
    }

    const sp = ft.sprint;
    if (sp.finished) {
      const pct = Math.round((sp.correct / Math.max(1, sp.queue.length)) * 100);
      return `
        <div class="quiz-shell">
          <div class="quiz-result-card">
            <span class="badge badge-gold">⚡ Smart Sprint Complete!</span>
            <div class="quiz-result-score">${pct}%</div>
            <p class="section-sub" style="margin-bottom:12px;">
              ${sp.correct} / ${sp.queue.length} correct · <strong>${sp.fastCount} automatic (&lt;3.5s)</strong> · Best Combo: <strong>🔥 x${sp.sprintBestCombo}</strong> · <strong>+${sp.earnedXp} XP</strong>
            </p>
            <p style="margin-bottom:22px;font-weight:600;color:var(--ink);">
              Your recall speed telemetry, daily quest, and spaced-repetition queue have been updated automatically!
            </p>
            <div class="hero-actions" style="justify-content:center;">
              <button type="button" class="btn btn-primary" data-ft-action="sprint-start">Run Another Sprint ⚡</button>
              <button type="button" class="btn btn-soft-teal" data-ft-action="mode" data-mode="shadow">Switch to Audio Shadowing 🎧</button>
              <button type="button" class="btn btn-secondary" data-ft-action="sprint-exit">Back to Overview</button>
            </div>
          </div>
        </div>
      `;
    }

    const card = sp.queue[sp.index];
    const progressPct = Math.round(((sp.index + (sp.checked ? 1 : 0)) / sp.queue.length) * 100);
    const speedTag =
      sp.checked && sp.isCorrect
        ? sp.lastElapsedMs <= 3500
          ? `<span class="badge badge-green">⚡ Automatic! (${(sp.lastElapsedMs / 1000).toFixed(1)}s)</span>`
          : sp.lastElapsedMs <= 6000
          ? `<span class="badge badge-teal">✓ Solid (${(sp.lastElapsedMs / 1000).toFixed(1)}s)</span>`
          : `<span class="badge badge-gold">🐢 Correct but slow (${(sp.lastElapsedMs / 1000).toFixed(1)}s — queued for speed rep!)</span>`
        : '';

    const comboPill = sp.sprintCombo > 0
      ? `<span class="badge badge-gold">🔥 x${sp.sprintCombo} Combo!</span>`
      : '';

    return `
      <div class="quiz-shell">
        <div class="quiz-progress-row">
          <div class="quiz-track" role="progressbar" aria-label="Sprint progress" aria-valuemin="0" aria-valuemax="${sp.queue.length}" aria-valuenow="${sp.index + (sp.checked ? 1 : 0)}">
            <div class="quiz-fill" style="width:${progressPct}%"></div>
          </div>
          <span class="quiz-step-text">${sp.index + 1} / ${sp.queue.length}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-ft-action="sprint-exit">Exit</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-teal">${esc(card.badge)}</span>
            ${comboPill}
          </div>
          ${speedTag}
        </div>

        <h2 class="quiz-prompt" ${card.kind === 'ser-estar' || card.kind === 'power-chunk' ? 'lang="pt-BR"' : ''}>${esc(card.prompt)}</h2>
        <p class="quiz-subprompt">${esc(card.sub)}</p>

        ${card.kind === 'audio-blind' ? `
          <div class="audio-controls" style="margin-bottom:18px;">
            <button type="button" class="btn btn-teal" data-action="speak" data-text="${esc(card.speakPt)}">${audioSvg()} Replay Brazil Audio</button>
            <button type="button" class="btn btn-secondary" data-action="speak-slow" data-text="${esc(card.speakPt)}">🐢 Slow (0.7x)</button>
          </div>
        ` : ''}

        <div class="quiz-options" role="group" aria-label="Sprint answer options">
          ${card.options.map((opt, idx) => {
            let cls = 'quiz-option';
            if (sp.checked) {
              if (opt === card.answer) cls += ' is-correct';
              else if (opt === sp.chosen) cls += ' is-wrong';
            }
            return `
              <button type="button" class="${cls}" data-ft-action="sprint-pick" data-opt="${esc(opt)}" ${sp.checked ? 'disabled' : ''}>
                <span style="display:flex;align-items:center;gap:10px;">
                  <kbd>${idx + 1}</kbd>
                  <span ${card.kind !== 'audio-blind' && card.kind !== 'false-friend' ? 'lang="pt-BR"' : ''}>${esc(opt)}</span>
                </span>
                ${sp.checked && opt === card.answer ? '✓' : ''}
              </button>
            `;
          }).join('')}
        </div>

        ${sp.checked ? `
          <div class="quiz-feedback ${sp.isCorrect ? 'is-correct' : 'is-wrong'}">
            <strong>${sp.isCorrect ? '✓ Muito bem!' : 'Re-queued for 3 cards later so it sticks!'}</strong>
            <span>${esc(card.why)}</span>
            <div class="audio-controls" style="margin-top:6px;">
              <button type="button" class="btn-audio" data-action="speak" data-text="${esc(card.speakPt)}">${audioSvg()} Hear "${esc(card.speakPt)}"</button>
              <button type="button" class="btn btn-primary btn-sm" data-ft-action="sprint-next">
                ${sp.index + 1 < sp.queue.length ? 'Next Card (Enter) →' : 'See Results (Enter) →'}
              </button>
            </div>
          </div>
        ` : ''}

        <div class="kbd-hints">
          Shortcuts: <kbd>1</kbd>–<kbd>${card.options.length}</kbd> pick answer · <kbd>Enter</kbd> next card
        </div>
      </div>
    `;
  }

  /* =========================================================
     2. HANDS-FREE AUDIO SHADOWING (PIMSLEUR SPEAK-OUT-LOUD LOOP)
     ========================================================= */
  function buildShadowDeck() {
    const state = Storage.getState();
    const weakMap = (state.fasttrack && state.fasttrack.weakIds) || {};
    let list = [];
    if (ft.shadowPack === 'custom') {
      list = (state.customCards || []).slice();
      if (!list.length) list = CURRICULUM.ALL_ITEMS.filter((i) => i.unitId === 'tutor-food' || i.unitId === 'tutor-states');
    } else if (ft.shadowPack === 'homework') {
      list = CURRICULUM.ALL_ITEMS.filter((i) => i.unitId === 'tutor-food' || i.unitId === 'tutor-states');
    } else if (ft.shadowPack === 'essentials') {
      list = CURRICULUM.ALL_ITEMS.filter((i) => ['greetings', 'introductions', 'food'].includes(i.unitId));
    } else if (ft.shadowPack === 'food') {
      list = HOMEWORK.TUTOR_FOODS.map((f) => ({
        id: f.id,
        pt: `${f.article} ${f.pt}`,
        en: f.en,
        phonetic: f.phonetic
      }));
    } else {
      list = Storage.getMergedItems(CURRICULUM.ALL_ITEMS).filter((i) => weakMap[i.id] > 0);
      if (!list.length) list = CURRICULUM.ALL_ITEMS.slice(0, 15);
    }
    ft.shadowDeck = list;
    ft.shadowIdx = 0;
  }

  function getActiveShadowPauseSec() {
    if (ft.shadowPauseMode === 'expanding') {
      return EXPANDING_STEPS[ft.shadowExpandStepIdx % EXPANDING_STEPS.length];
    }
    return ft.shadowPauseSec;
  }

  function markShadowPhraseDone(helpers) {
    ft.shadowPhrasesCompleted += 1;
    Storage.addXp(2);
    if (ft.shadowPhrasesCompleted >= 5 && !ft.shadowSpeakQuestMarked) {
      ft.shadowSpeakQuestMarked = true;
      const questRes = Storage.completeQuestStep('speakDone');
      playSfx('playCelebration');
      helpers.showToast(
        questRes.bonusAwarded
          ? '🎉 5 shadowed phrases + All 3 Daily Quest steps done! (+25 XP)'
          : '🗣️ 5 phrases shadowed — Daily Speak quest marked complete!'
      );
    }
    helpers.updateChrome();
  }

  function runShadowStep(helpers) {
    if (!ft.shadowRunning) return;
    if (!ft.shadowDeck.length) buildShadowDeck();
    const item = ft.shadowDeck[ft.shadowIdx];
    if (!item) {
      stopTimers();
      helpers.render();
      return;
    }

    if (ft.shadowStyle === 'pimsleur') {
      // Phase 1: Think & Say Out Loud BEFORE hearing answer!
      const pauseSec = getActiveShadowPauseSec();
      ft.shadowPhase = 'think';
      ft.shadowCountdown = pauseSec;
      helpers.render();

      if (ft.shadowTickTimer) clearInterval(ft.shadowTickTimer);
      ft.shadowTickTimer = setInterval(() => {
        if (!ft.shadowRunning) return;
        ft.shadowCountdown = Math.max(0, Number((ft.shadowCountdown - 0.5).toFixed(1)));
        const cdEl = document.getElementById('shadow-cd-val');
        if (cdEl) cdEl.textContent = `${ft.shadowCountdown.toFixed(1)}s`;
      }, 500);

      ft.shadowTimer = setTimeout(() => {
        if (!ft.shadowRunning) return;
        if (ft.shadowTickTimer) clearInterval(ft.shadowTickTimer);

        // Phase 2: Play Brazil Portuguese voice + Reveal
        ft.shadowPhase = 'listen';
        helpers.render();

        Audio.speak(item.pt, {
          slow: ft.shadowSlow,
          onEnd: () => {
            if (!ft.shadowRunning) return;
            // Phase 3: Echo / Shadow out loud!
            ft.shadowPhase = 'echo';
            helpers.render();
            ft.shadowTimer = setTimeout(() => {
              if (!ft.shadowRunning) return;
              markShadowPhraseDone(helpers);
              if (ft.shadowPauseMode === 'expanding') {
                ft.shadowExpandStepIdx = (ft.shadowExpandStepIdx + 1) % EXPANDING_STEPS.length;
              }
              ft.shadowIdx = (ft.shadowIdx + 1) % ft.shadowDeck.length;
              runShadowStep(helpers);
            }, 2400);
          }
        });
      }, pauseSec * 1000);
    } else {
      // Pure Ear Shadowing: Play PT-BR blindly -> reveal -> echo -> next
      ft.shadowPhase = 'listen';
      helpers.render();
      Audio.speak(item.pt, {
        slow: ft.shadowSlow,
        onEnd: () => {
          if (!ft.shadowRunning) return;
          ft.shadowPhase = 'echo';
          helpers.render();
          ft.shadowTimer = setTimeout(() => {
            if (!ft.shadowRunning) return;
            markShadowPhraseDone(helpers);
            ft.shadowIdx = (ft.shadowIdx + 1) % ft.shadowDeck.length;
            runShadowStep(helpers);
          }, 2600);
        }
      });
    }
  }

  function renderShadowPanel() {
    if (!ft.shadowDeck.length) buildShadowDeck();
    const item = ft.shadowDeck[ft.shadowIdx] || CURRICULUM.ALL_ITEMS[0];
    const revealPt = ft.shadowPhase === 'listen' || ft.shadowPhase === 'echo' || !ft.shadowRunning;
    const canRecord = Audio.supportsRecording();
    const hasClip = Audio.hasRecording();
    const pauseValue = ft.shadowPauseMode === 'expanding' ? 'expanding' : String(ft.shadowPauseSec);
    const activePause = getActiveShadowPauseSec();

    const phaseBanner =
      ft.shadowPhase === 'think'
        ? `<div class="shadow-phase is-think">1. SPEAK OUT LOUD IN PORTUGUESE NOW! <strong id="shadow-cd-val">${ft.shadowCountdown.toFixed(1)}s</strong>${ft.shadowPauseMode === 'expanding' ? ` <small>(Expanding step: ${activePause}s)</small>` : ''}</div>`
        : ft.shadowPhase === 'listen'
        ? `<div class="shadow-phase is-listen">2. LISTEN CAREFULLY TO BRAZILIAN CADENCE… 🔊</div>`
        : ft.shadowPhase === 'echo'
        ? `<div class="shadow-phase is-echo">3. SHADOW IT OUT LOUD RIGHT NOW! 🗣️</div>`
        : `<div class="shadow-phase is-idle">Press Start Loop — go hands-free and speak out loud!</div>`;

    return `
      <div class="toolbar-card">
        <div class="filter-group">
          <label for="ft-shadow-pack" class="form-label">Pack</label>
          <select id="ft-shadow-pack" class="select-input" data-ft-select="shadowPack">
            <option value="homework" ${ft.shadowPack === 'homework' ? 'selected' : ''}>Tutor Homework Pack (Foods &amp; Ser/Estar)</option>
            <option value="custom" ${ft.shadowPack === 'custom' ? 'selected' : ''}>My Tutor Notes (${(Storage.getState().customCards || []).length} custom cards)</option>
            <option value="essentials" ${ft.shadowPack === 'essentials' ? 'selected' : ''}>Survival Essentials (Units 1–3)</option>
            <option value="food" ${ft.shadowPack === 'food' ? 'selected' : ''}>All 26 Tutor Foods &amp; Drinks</option>
            <option value="weak" ${ft.shadowPack === 'weak' ? 'selected' : ''}>Weak Spots Priority</option>
          </select>

          <label for="ft-shadow-pause" class="form-label">Think Time</label>
          <select id="ft-shadow-pause" class="select-input" data-ft-select="shadowPauseSec">
            <option value="2" ${pauseValue === '2' ? 'selected' : ''}>2s (Fast)</option>
            <option value="3" ${pauseValue === '3' ? 'selected' : ''}>3s (Ideal)</option>
            <option value="5" ${pauseValue === '5' ? 'selected' : ''}>5s (Relaxed)</option>
            <option value="expanding" ${pauseValue === 'expanding' ? 'selected' : ''}>Expanding (2s → 3s → 5s)</option>
          </select>
        </div>

        <div class="filter-group">
          <button type="button" class="toggle-chip" data-ft-action="shadow-style" aria-pressed="${ft.shadowStyle === 'ear' ? 'true' : 'false'}">
            ${ft.shadowStyle === 'pimsleur' ? '🗣️ Recall → Hear → Echo' : '👂 Ear-First Shadowing'}
          </button>
          <button type="button" class="toggle-chip" data-ft-action="shadow-slow" aria-pressed="${ft.shadowSlow ? 'true' : 'false'}">
            ${ft.shadowSlow ? '🐢 Slow Voice (0.7x)' : '🇧🇷 Normal Speed'}
          </button>
        </div>
      </div>

      <div class="quiz-shell" style="text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <span class="badge badge-teal">Hands-Free Audio Loop · Phrase ${ft.shadowIdx + 1} / ${ft.shadowDeck.length}</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${ft.shadowPauseMode === 'expanding' ? `<span class="badge badge-gold">Expanding Pause: ${activePause}s (2→3→5)</span>` : ''}
            <span class="badge ${ft.shadowPhrasesCompleted >= 5 ? 'badge-green' : 'badge-neutral'}">🗣️ ${Math.min(ft.shadowPhrasesCompleted, 5)}/5 Shadowed for Daily Speak</span>
          </div>
        </div>

        ${phaseBanner}

        <div class="hw-sentence-box" style="margin:18px 0;min-height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;">
          <div style="font-size:1.18rem;font-weight:700;color:var(--ink-muted);">
            ${ft.shadowStyle === 'ear' && ft.shadowPhase === 'listen' ? 'Listen without peeking…' : esc(item.en)}
          </div>
          ${revealPt ? `
            <div style="font-family:var(--font-display);font-size:clamp(1.6rem,3vw,2.15rem);font-weight:800;color:var(--green-ink);" lang="pt-BR">${esc(item.pt)}</div>
            <div class="phonetic-pill">🗣 ${esc(item.phonetic)}</div>
          ` : `
            <div style="font-size:1.35rem;font-weight:800;color:var(--teal-ink);">Say it out loud before the reveal…</div>
          `}
        </div>

        <div class="hero-actions" style="justify-content:center;">
          <button type="button" class="btn ${ft.shadowRunning ? 'btn-danger-outline' : 'btn-primary'}" data-ft-action="shadow-toggle" style="min-width:190px;">
            ${ft.shadowRunning ? '⏸ Pause Auto-Loop' : '▶ Start Hands-Free Loop'}
          </button>
          <button type="button" class="btn btn-soft-teal" data-action="speak" data-text="${esc(item.pt)}">${audioSvg()} Replay</button>
          ${canRecord ? `
            <button type="button" class="btn ${ft.shadowRecording ? 'btn-danger-outline' : 'btn-secondary'}" data-ft-action="shadow-record">
              ${ft.shadowRecording ? '⏹ Stop Mic' : '🎙 Record Yourself on This Phrase'}
            </button>
          ` : ''}
          ${hasClip ? `
            <button type="button" class="btn btn-soft-green btn-sm" data-ft-action="shadow-play-rec">▶ My Voice</button>
            <button type="button" class="btn btn-soft-teal btn-sm" data-ft-action="shadow-compare" data-text="${esc(item.pt)}">🔁 Brazil → Me</button>
          ` : ''}
          <button type="button" class="btn btn-secondary" data-ft-action="shadow-skip">Skip →</button>
        </div>

        ${ft.shadowRecError ? `<div class="quiz-feedback is-wrong" style="margin-top:14px;text-align:left;"><strong>Microphone Notice</strong><span>${esc(ft.shadowRecError)}</span></div>` : ''}
      </div>
    `;
  }

  /* =========================================================
     3. 60-SECOND REFLEX BLITZ (AUTOMATE SER/ESTAR & PRONOUNS!)
     ========================================================= */
  function startBlitz(helpers) {
    stopTimers();
    let pool = [];
    if (ft.blitzType === 'ser-estar') {
      pool = HOMEWORK.SER_ESTAR_WORKSHEETS.flatMap((w) => w.items).map((item) => ({
        id: item.id,
        prompt: `${item.before} ____ ${item.after}`,
        en: item.en,
        answers: [...item.answers, ...(item.alsoAcceptAnswers || [])],
        why: item.why
      }));
    } else {
      pool = HOMEWORK.PRONOUN_EXERCISES.map((p) => ({
        id: p.id,
        prompt: p.prompt,
        en: p.sub,
        answers: [p.answer],
        why: p.why
      }));
    }

    ft.blitzQueue = shuffle(pool);
    ft.blitzIdx = 0;
    ft.blitzActive = true;
    ft.blitzFinished = false;
    ft.blitzSeconds = 60;
    ft.blitzScore = 0;
    ft.blitzStreak = 0;
    ft.blitzBestStreak = 0;
    ft.blitzAttempts = 0;
    ft.blitzTotalMs = 0;
    ft.blitzMisses = [];
    ft.blitzFlash = null;
    ft.blitzResult = null;
    ft.blitzItemStart = Date.now();

    ft.blitzTimer = setInterval(() => {
      if (!ft.blitzActive) return;
      ft.blitzSeconds -= 1;
      const timerEl = document.getElementById('blitz-timer-val');
      if (timerEl) timerEl.textContent = `${ft.blitzSeconds}s`;
      if (ft.blitzSeconds <= 0) {
        finishBlitz(helpers);
      }
    }, 1000);

    helpers.render();
  }

  function finishBlitz(helpers) {
    if (ft.blitzTimer) clearInterval(ft.blitzTimer);
    ft.blitzTimer = null;
    ft.blitzActive = false;
    ft.blitzFinished = true;
    ft.blitzResult = Storage.recordBlitzResult(ft.blitzScore);
    Storage.completeQuestStep('drillDone');
    playSfx('playCelebration');
    helpers.updateChrome();
    helpers.showToast(
      ft.blitzResult.isRecord
        ? `🔥 New Reflex PR: ${ft.blitzScore}! (+${ft.blitzResult.earned} XP)`
        : `Blitz done! Score ${ft.blitzScore} (+${ft.blitzResult.earned} XP)`
    );
    helpers.render();
  }

  function renderBlitzPanel() {
    const best = (Storage.getState().fasttrack && Storage.getState().fasttrack.bestBlitzScore) || 0;

    if (!ft.blitzActive && !ft.blitzFinished) {
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-coral" style="margin-bottom:10px;">⚡ Automaticity Trainer · Personal Best: ${best}</span>
          <h2>60-Second Grammar Reflex Blitz</h2>
          <p class="section-sub" style="margin:8px auto 20px;max-width:52ch;">
            Stop translating rules slowly in your head! Race a 60-second clock through your tutor's exact <strong>Ser/Estar</strong> and <strong>Pronomes Pessoais</strong> sentences until your fingers hit the right form automatically.
          </p>

          <div class="filter-group" style="justify-content:center;margin-bottom:20px;">
            <button type="button" class="toggle-chip" data-ft-action="blitz-type" data-type="ser-estar" aria-pressed="${ft.blitzType === 'ser-estar' ? 'true' : 'false'}">
              Ser vs. Estar (47 Tutor Sentences)
            </button>
            <button type="button" class="toggle-chip" data-ft-action="blitz-type" data-type="pronouns" aria-pressed="${ft.blitzType === 'pronouns' ? 'true' : 'false'}">
              Pronomes Pessoais (19 Tutor Items)
            </button>
          </div>

          <button type="button" class="btn btn-primary" data-ft-action="blitz-start" style="min-width:220px;">
            ⚡ Start 60-Second Blitz →
          </button>
        </div>
      `;
    }

    if (ft.blitzFinished) {
      const acc = ft.blitzAttempts > 0 ? Math.round((ft.blitzScore / ft.blitzAttempts) * 100) : 0;
      const avg = ft.blitzAttempts > 0 ? (ft.blitzTotalMs / ft.blitzAttempts / 1000).toFixed(2) : '—';
      return `
        <div class="quiz-shell">
          <div class="quiz-result-card">
            <span class="badge ${ft.blitzResult && ft.blitzResult.isRecord ? 'badge-gold' : 'badge-green'}">
              ${ft.blitzResult && ft.blitzResult.isRecord ? '🏆 NEW PERSONAL RECORD!' : '⚡ 60-Second Blitz Complete'}
            </span>
            <div class="quiz-result-score">${ft.blitzScore}</div>
            <p class="section-sub" style="margin-bottom:16px;">
              Accuracy: <strong>${acc}%</strong> · Best Combo: <strong>🔥 x${ft.blitzBestStreak}</strong> · Avg Speed: <strong>${avg}s/item</strong> · <strong>+${ft.blitzResult ? ft.blitzResult.earned : 10} XP</strong>
            </p>
            ${ft.blitzMisses.length ? `
              <div style="text-align:left;background:var(--coral-soft);border-radius:14px;padding:16px;margin-bottom:18px;">
                <strong style="color:var(--coral-ink);display:block;margin-bottom:8px;">Review Your ${ft.blitzMisses.length} Missed Reflexes (Biggest Speed Gains!):</strong>
                <ul class="point-list">
                  ${ft.blitzMisses.slice(0, 6).map((m) => `
                    <li>
                      <strong lang="pt-BR">${esc(m.prompt)}</strong> → <strong style="color:var(--green-ink);" lang="pt-BR">${esc(m.answers[0])}</strong>
                      <div style="font-size:0.8rem;color:var(--ink-muted);">${esc(m.why)}</div>
                    </li>
                  `).join('')}
                </ul>
              </div>
            ` : '<p style="font-weight:700;color:var(--green-ink);margin-bottom:18px;">Zero misses! Your reflex speed is getting seriously sharp! 🔥</p>'}
            <div class="hero-actions" style="justify-content:center;">
              <button type="button" class="btn btn-primary" data-ft-action="blitz-start">Beat Your Score (${ft.blitzScore}) ⚡</button>
              <button type="button" class="btn btn-secondary" data-ft-action="blitz-reset">Switch Drill Type</button>
            </div>
          </div>
        </div>
      `;
    }

    const item = ft.blitzQueue[ft.blitzIdx % ft.blitzQueue.length];
    const serKeys = ['sou', 'é', 'somos', 'são'];
    const estarKeys = ['estou', 'está', 'estamos', 'estão'];
    const pronounKeys = ['Eu', 'Ele', 'Ela', 'Nós', 'Eles', 'Elas'];

    return `
      <div class="quiz-shell">
        <div class="blitz-hud">
          <div class="blitz-hud-pill is-time">⏱ <strong id="blitz-timer-val">${ft.blitzSeconds}s</strong></div>
          <div class="blitz-hud-pill is-score">✓ Score: <strong>${ft.blitzScore}</strong></div>
          <div class="blitz-hud-pill is-streak">🔥 Combo: <strong>x${ft.blitzStreak}</strong> ${ft.blitzStreak >= 3 ? '⚡' : ''}</div>
          <button type="button" class="btn btn-secondary btn-sm" data-ft-action="blitz-stop">Stop</button>
        </div>

        <div class="hw-sentence-box" style="text-align:center;margin:16px 0;">
          <div class="hw-sentence-pt" lang="pt-BR">${esc(item.prompt)}</div>
          <div class="hw-sentence-en">${esc(item.en)}</div>
        </div>

        ${ft.blitzFlash ? `
          <div class="blitz-flash ${ft.blitzFlash.ok ? 'is-ok' : 'is-err'}" role="status">${esc(ft.blitzFlash.msg)}</div>
        ` : '<div style="min-height:36px;"></div>'}

        ${ft.blitzType === 'ser-estar' ? `
          <div style="font-size:0.78rem;font-weight:800;color:var(--green-ink);margin-bottom:6px;">SER — Who / What (identity, trait, origin) [Keys 1–4]</div>
          <div class="blitz-pad cols-4" style="margin-bottom:10px;">
            ${serKeys.map((val, idx) => `
              <button type="button" class="blitz-key blitz-ser" lang="pt-BR" data-ft-action="blitz-answer" data-val="${val}">
                <kbd style="font-size:0.68rem;margin-right:4px;">${idx + 1}</kbd>${val}
              </button>
            `).join('')}
          </div>
          <div style="font-size:0.78rem;font-weight:800;color:var(--teal-ink);margin-bottom:6px;">ESTAR — How / Where right now (feeling, state, location) [Keys 5–8]</div>
          <div class="blitz-pad cols-4">
            ${estarKeys.map((val, idx) => `
              <button type="button" class="blitz-key blitz-estar" lang="pt-BR" data-ft-action="blitz-answer" data-val="${val}">
                <kbd style="font-size:0.68rem;margin-right:4px;">${idx + 5}</kbd>${val}
              </button>
            `).join('')}
          </div>
        ` : `
          <div class="blitz-pad cols-3">
            ${pronounKeys.map((val, idx) => `
              <button type="button" class="blitz-key blitz-ser" lang="pt-BR" data-ft-action="blitz-answer" data-val="${esc(val)}">
                <kbd style="font-size:0.68rem;margin-right:4px;">${idx + 1}</kbd>${esc(val)}
              </button>
            `).join('')}
          </div>
        `}

        <div class="kbd-hints">
          Keyboard Blitz: press <kbd>1</kbd>–<kbd>${ft.blitzType === 'ser-estar' ? '8' : '6'}</kbd> for instant answers!
        </div>
      </div>
    `;
  }

  /* =========================================================
     4. PATTERN MULTIPLIER (6 HIGH-ROI FRAMES + STREET COMPRESSION)
     ========================================================= */
  function buildPatternOutput() {
    const subj = SUBJECTS[ft.patSubIdx] || SUBJECTS[0];
    const ptSubj = subj.displayPt || subj.pt;

    let rawPt = '';
    let en = '';
    let breakdown = '';

    if (ft.patFrame === 'estar') {
      const pred = ESTAR_PREDICATES[ft.patPredIdx % ESTAR_PREDICATES.length];
      const predPt = pred.inv || pred.forms[subj.adj];
      rawPt = `${ptSubj} ${subj.estar} ${predPt}.`;
      en = `${subj.enBe} ${pred.en}.`;
      breakdown = `[${ptSubj}] + [${subj.estar} (ESTAR)] + [${predPt}${pred.inv ? ' (invariant!)' : ` (${subj.adj} ending)`}]`;
    } else if (ft.patFrame === 'ser') {
      const pred = SER_PREDICATES[ft.patPredIdx % SER_PREDICATES.length];
      const predPt = pred.inv || pred.forms[subj.adj];
      rawPt = `${ptSubj} ${subj.ser} ${predPt}.`;
      en = `${subj.enBe} ${pred.en}.`;
      breakdown = `[${ptSubj}] + [${subj.ser} (SER)] + [${predPt}${pred.inv ? ' (origin)' : ` (${subj.adj} ending)`}]`;
    } else if (ft.patFrame === 'food') {
      const act = FOOD_ACTIONS[ft.patPredIdx % FOOD_ACTIONS.length];
      const verbPt =
        ft.patFoodMode === 'gostaria'
          ? `${subj.gostaria} de`
          : ft.patFoodMode === 'gosto'
          ? `${subj.gostar} de`
          : `não ${subj.gostar} de`;
      const verbEn =
        ft.patFoodMode === 'gostaria'
          ? 'would like'
          : ft.patFoodMode === 'gosto'
          ? (['ele', 'ela'].includes(subj.id) ? 'likes' : 'like')
          : (['ele', 'ela'].includes(subj.id) ? "doesn't like" : "don't like");
      rawPt = `${ptSubj} ${verbPt} ${act.pt}.`;
      en = `${subj.en} ${verbEn} ${act.en}.`;
      breakdown = `[${ptSubj}] + [${verbPt}] + [${act.pt}]`;
    } else if (ft.patFrame === 'modal') {
      const modal = MODAL_VERBS[ft.patModalIdx % MODAL_VERBS.length];
      const act = MODAL_ACTIONS[ft.patPredIdx % MODAL_ACTIONS.length];
      const verbForm = subj[modal.key];
      const isThird = ['ele', 'ela'].includes(subj.id);
      const enVerb = isThird ? modal.en3 : modal.enBase;
      rawPt = `${ptSubj} ${verbForm} ${act.pt}.`;
      en = `${subj.en} ${enVerb} ${act.en}.`;
      breakdown = `[${ptSubj}] + [${verbForm} (${modal.id === 'terQue' ? 'ter que' : modal.id})] + [${act.pt} (infinitive — zero extra ending!)]`;
    } else if (ft.patFrame === 'street') {
      const sf = STREET_FRAMES[ft.patPredIdx % STREET_FRAMES.length];
      rawPt = sf.textbook;
      en = sf.en;
      const compressed = sf.street;
      return {
        pt: ft.patStreetMode ? compressed : rawPt,
        textbookPt: rawPt,
        streetPt: compressed,
        hasCompression: rawPt !== compressed,
        en,
        breakdown: sf.rule
      };
    } else {
      // Future: Ir + Infinitive
      const fut = FUTURE_ACTIONS[ft.patPredIdx % FUTURE_ACTIONS.length];
      rawPt = `${ptSubj} ${subj.ir} ${fut.pt}.`;
      en = `${subj.enBe} going to ${fut.en}.`;
      breakdown = `[${ptSubj}] + [${subj.ir} (IR)] + [${fut.pt} (infinitive — zero extra conjugation!)]`;
    }

    const streetPt = applyStreetCompression(rawPt);
    const hasCompression = streetPt !== rawPt;
    return {
      pt: ft.patStreetMode ? streetPt : rawPt,
      textbookPt: rawPt,
      streetPt,
      hasCompression,
      en,
      breakdown
    };
  }

  function renderPatternsPanel() {
    const out = buildPatternOutput();
    const preds =
      ft.patFrame === 'estar'
        ? ESTAR_PREDICATES.map((p) => ({ label: p.inv || p.forms.ms, en: p.en }))
        : ft.patFrame === 'ser'
        ? SER_PREDICATES.map((p) => ({ label: p.inv || p.forms.ms, en: p.en }))
        : ft.patFrame === 'food'
        ? FOOD_ACTIONS.map((p) => ({ label: p.pt, en: p.en }))
        : ft.patFrame === 'modal'
        ? MODAL_ACTIONS.map((p) => ({ label: p.pt, en: p.en }))
        : ft.patFrame === 'street'
        ? STREET_FRAMES.map((p) => ({ label: p.street, en: p.en }))
        : FUTURE_ACTIONS.map((p) => ({ label: p.pt, en: p.en }));

    return `
      <div class="toolbar-card">
        <div class="filter-group" role="group" aria-label="Choose sentence frame">
          <button type="button" class="toggle-chip" data-ft-action="pat-frame" data-frame="estar" aria-pressed="${ft.patFrame === 'estar' ? 'true' : 'false'}">ESTAR (How/Where)</button>
          <button type="button" class="toggle-chip" data-ft-action="pat-frame" data-frame="ser" aria-pressed="${ft.patFrame === 'ser' ? 'true' : 'false'}">SER (Who/What)</button>
          <button type="button" class="toggle-chip" data-ft-action="pat-frame" data-frame="food" aria-pressed="${ft.patFrame === 'food' ? 'true' : 'false'}">Food &amp; Wants</button>
          <button type="button" class="toggle-chip" data-ft-action="pat-frame" data-frame="future" aria-pressed="${ft.patFrame === 'future' ? 'true' : 'false'}">Easy Future (Ir + Verb)</button>
          <button type="button" class="toggle-chip" data-ft-action="pat-frame" data-frame="modal" aria-pressed="${ft.patFrame === 'modal' ? 'true' : 'false'}">⚡ Power Modal</button>
          <button type="button" class="toggle-chip" data-ft-action="pat-frame" data-frame="street" aria-pressed="${ft.patFrame === 'street' ? 'true' : 'false'}">🇧🇷 Street Compression</button>
        </div>
        <div class="filter-group">
          <button type="button" class="toggle-chip" data-ft-action="pat-street-toggle" aria-pressed="${ft.patStreetMode ? 'true' : 'false'}">
            ${ft.patStreetMode ? '🇧🇷 Street Spoken: ON' : '📘 Street Compression'}
          </button>
          <button type="button" class="btn btn-primary btn-sm" data-ft-action="pat-random">🎲 Random Speak Challenge</button>
        </div>
      </div>

      <div class="grammar-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <span class="badge badge-gold">Combinatorial Fluency · Watch Verb &amp; Gender Auto-Adapt Live!</span>
          <button type="button" class="btn btn-secondary btn-sm" data-ft-action="pat-toggle-hide">
            ${ft.patChallengeHidden ? '👁 Reveal Portuguese' : '🙈 Hide Portuguese (Test Yourself)'}
          </button>
        </div>

        <div class="hw-sentence-box" style="text-align:center;">
          <div style="font-size:1.1rem;font-weight:700;color:var(--ink-muted);margin-bottom:8px;">“${esc(out.en)}”</div>
          ${!ft.patChallengeHidden ? `
            <div style="font-family:var(--font-display);font-size:clamp(1.5rem,3vw,2.05rem);font-weight:800;color:var(--green-ink);" lang="pt-BR">${esc(out.pt)}</div>
            ${out.hasCompression ? `
              <div style="margin-top:8px;">
                <span class="street-pill">
                  🇧🇷 ${ft.patStreetMode ? `Textbook: ${esc(out.textbookPt)}` : `Street Spoken: ${esc(out.streetPt)}`}
                </span>
              </div>
            ` : ''}
            <div class="phonetic-pill" style="margin-top:10px;">${esc(out.breakdown)}</div>
            <div class="audio-controls" style="justify-content:center;margin-top:14px;">
              <button type="button" class="btn btn-teal" data-action="speak" data-text="${esc(out.pt)}">${audioSvg()} Hear Natural Brazil Voice</button>
              <button type="button" class="btn btn-secondary" data-action="speak-slow" data-text="${esc(out.pt)}">🐢 Slow</button>
            </div>
          ` : `
            <div style="font-size:1.25rem;font-weight:800;color:var(--teal-ink);margin:14px 0;">Say this sentence out loud in Brazilian Portuguese, then reveal or self-check!</div>
            <div class="audio-controls" style="justify-content:center;">
              <button type="button" class="btn btn-primary" data-ft-action="pat-said-aloud">I Said It Aloud ✓ (+3 XP)</button>
              <button type="button" class="btn btn-secondary" data-ft-action="pat-toggle-hide">Reveal &amp; Hear Answer 🔊</button>
            </div>
          `}
        </div>

        ${ft.patFrame === 'street' ? `
          <div style="margin-top:18px;">
            <div class="hw-step-label">Tap any live Street Brazil contraction frame (Eu estou → Tô · Você vai → Cê vai · para o → pro · para a → pra)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
              ${STREET_FRAMES.map((sf, idx) => `
                <button type="button" class="filter-chip ${(ft.patPredIdx % STREET_FRAMES.length) === idx ? 'is-active' : ''}" style="text-align:left;height:auto;padding:10px 14px;display:block;" data-ft-action="pat-pred" data-idx="${idx}">
                  <span style="display:block;font-size:0.78rem;opacity:0.8;" lang="pt-BR">${esc(sf.textbook)}</span>
                  <span style="display:block;font-weight:800;" lang="pt-BR">→ ${esc(sf.street)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : `
          <div class="ser-estar-cols" style="margin-top:18px;margin-bottom:0;">
            <div>
              <div class="hw-step-label">1. Swap Subject (Who?)</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${SUBJECTS.map((s, idx) => `
                  <button type="button" class="filter-chip ${ft.patSubIdx === idx ? 'is-active' : ''}" lang="pt-BR" data-ft-action="pat-subj" data-idx="${idx}">${esc(s.pt)}</button>
                `).join('')}
              </div>
            </div>

            <div>
              <div class="hw-step-label">2. Swap ${ft.patFrame === 'modal' ? 'Power Modal &amp; Action' : 'Ending (What / Where / Feeling?)'}</div>
              ${ft.patFrame === 'food' ? `
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                  <button type="button" class="toggle-chip" data-ft-action="pat-food-mode" data-fmode="gostaria" aria-pressed="${ft.patFoodMode === 'gostaria' ? 'true' : 'false'}">would like (gostaria de)</button>
                  <button type="button" class="toggle-chip" data-ft-action="pat-food-mode" data-fmode="gosto" aria-pressed="${ft.patFoodMode === 'gosto' ? 'true' : 'false'}">like (gosto de)</button>
                  <button type="button" class="toggle-chip" data-ft-action="pat-food-mode" data-fmode="nao-gosto" aria-pressed="${ft.patFoodMode === 'nao-gosto' ? 'true' : 'false'}">don't like (não gosto de)</button>
                </div>
              ` : ''}
              ${ft.patFrame === 'modal' ? `
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                  ${MODAL_VERBS.map((m, mIdx) => `
                    <button type="button" class="toggle-chip" data-ft-action="pat-modal-verb" data-midx="${mIdx}" aria-pressed="${ft.patModalIdx === mIdx ? 'true' : 'false'}">${esc(m.label)}</button>
                  `).join('')}
                </div>
              ` : ''}
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${preds.map((p, idx) => `
                  <button type="button" class="filter-chip ${(ft.patPredIdx % preds.length) === idx ? 'is-active' : ''}" data-ft-action="pat-pred" data-idx="${idx}">
                    <span lang="pt-BR">${esc(p.label)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  }

  /* =========================================================
     5. 3-MINUTE PRE-TUTOR LIVE WARMUP & WEAK-SPOT REPORT
     ========================================================= */
  function buildWeakSpotSummary() {
    const state = Storage.getState();
    const weakMap = (state.fasttrack && state.fasttrack.weakIds) || {};
    const allSe = HOMEWORK.SER_ESTAR_WORKSHEETS.flatMap((w) => w.items);
    const allVocab = Storage.getMergedItems(CURRICULUM.ALL_ITEMS);
    const falseFriends = (RESEARCH_PACK && RESEARCH_PACK.FALSE_FRIENDS) || [];
    const powerChunks = (RESEARCH_PACK && RESEARCH_PACK.POWER_CHUNKS) || [];

    const weakEntries = Object.entries(weakMap)
      .sort((a, b) => b[1] - a[1])
      .map(([id, weight]) => {
        const se = allSe.find((x) => x.id === id);
        if (se) return { label: `Ser/Estar: "${se.before} ${se.answers[0]} ${se.after}" (${se.en})`, weight };
        const pr = HOMEWORK.PRONOUN_EXERCISES.find((x) => x.id === id);
        if (pr) return { label: `Pronoun: "${pr.prompt}" → ${pr.answer}`, weight };
        const vb = allVocab.find((x) => x.id === id);
        if (vb) return { label: `Phrase: "${vb.pt}" (${vb.en})`, weight };
        const cp = CONFUSABLE_PAIRS.find((x) => x.id === id);
        if (cp) return { label: `Trap: "${cp.correct}" (not "${cp.wrong}")`, weight };
        const ff = falseFriends.find((x) => x.id === id);
        if (ff) return { label: `False Friend: "${ff.pt}" = ${ff.realMeaning} (not ${ff.looksLike})`, weight };
        const pc = powerChunks.find((x) => x.id === id);
        if (pc) return { label: `Power Chunk: ${pc.frame}`, weight };
        return null;
      })
      .filter(Boolean);

    const tutorPinIds = Object.keys(state.tutorPins || {}).filter((id) => state.tutorPins[id]);
    const pinnedItems = tutorPinIds
      .map((id) => allVocab.find((x) => x.id === id))
      .filter(Boolean);

    const weakFfItems = falseFriends.filter((ff) => weakMap[ff.id] > 0);
    const watchFfList = weakFfItems.length ? weakFfItems : falseFriends.slice(0, 4);

    const hwProg = FB.HomeworkUI ? FB.HomeworkUI.getHomeworkProgress() : { doneAll: 0, totalAll: 0 };
    const ftStats = state.fasttrack || {};
    const avgSec = ftStats.totalAnswers > 0 ? `${(ftStats.totalRecallMs / ftStats.totalAnswers / 1000).toFixed(1)}s` : 'N/A';

    const reportLines = [
      '=== Fala Brasil — Pre-Class Update for My Tutor ===',
      `XP: ${state.xp} | Streak: ${state.streak} day(s) | Avg Recall Speed: ${avgSec}`,
      `Homework Practiced: ${hwProg.doneAll}/${hwProg.totalAll} | 60s Reflex Blitz Best: ${ftStats.bestBlitzScore || 0}`,
      `Custom Tutor Notes: ${(state.customCards || []).length} | Pinned for Tutor: ${pinnedItems.length}`,
      '',
      weakEntries.length
        ? 'Items I missed or hesitated on (>6s) and want to review in class:'
        : 'No flagged weak spots right now — ready for new material!',
      ...weakEntries.slice(0, 12).map((w, i) => `${i + 1}. ${w.label}`),
      '',
      pinnedItems.length
        ? 'Pinned Phrases I Want to Practice With You:'
        : 'Pinned Phrases: (none pinned yet — tap 📌 in Phrasebook to add)',
      ...pinnedItems.slice(0, 10).map((p, i) => `${i + 1}. ${p.pt} — ${p.en}`),
      '',
      weakFfItems.length
        ? 'False Friends I Flagged in Drills:'
        : 'False-Friend Watch List (Double-Checking Usage):',
      ...watchFfList.slice(0, 6).map((ff) => `• ${ff.pt} = ${ff.realMeaning} (NOT ${ff.looksLike})`)
    ];

    return { weakEntries, pinnedItems, reportText: reportLines.join('\n') };
  }

  function renderWarmupPanel() {
    const qs = (GRAMMAR_PACK && GRAMMAR_PACK.PRE_TUTOR_QUESTIONS) || [];
    const q = qs[ft.warmupIdx % qs.length] || qs[0];
    const { weakEntries, pinnedItems, reportText } = buildWeakSpotSummary();
    const state = Storage.getState();
    const hwProg = FB.HomeworkUI ? FB.HomeworkUI.getHomeworkProgress() : { doneAll: 0, totalAll: 0 };
    const customCount = (state.customCards || []).length;

    const checklistItems = [
      { key: 'warmup', label: 'Warmup Qs spoken aloud', detail: `${qs.length} live questions ready` },
      { key: 'weakSpots', label: 'Weak Spots reviewed', detail: `${weakEntries.length} flagged · ${pinnedItems.length} pinned` },
      { key: 'homework', label: 'Homework solved', detail: `${hwProg.doneAll}/${hwProg.totalAll} completed` },
      { key: 'notes', label: 'Custom notes synced', detail: `${customCount} tutor card(s) in deck` }
    ];
    const checkedCount = checklistItems.filter((c) => ft.readinessChecks[c.key]).length;

    return `
      <section class="grammar-card" style="margin-bottom:20px;" aria-labelledby="readiness-heading">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="badge ${checkedCount === checklistItems.length ? 'badge-green' : 'badge-teal'}">Pre-Class Readiness · ${checkedCount}/${checklistItems.length}</span>
            <h2 id="readiness-heading" style="margin-top:6px;">Pre-Class Readiness Checklist</h2>
          </div>
          <span style="font-size:0.84rem;font-weight:700;color:var(--ink-muted);">Tap each step as you finish prepping</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
          ${checklistItems.map((item) => {
            const done = Boolean(ft.readinessChecks[item.key]);
            return `
              <button type="button" class="toggle-chip" style="justify-content:space-between;width:100%;height:auto;padding:11px 14px;border-radius:12px;text-align:left;" data-ft-action="warmup-check" data-check-key="${item.key}" aria-pressed="${done ? 'true' : 'false'}">
                <span>
                  <strong style="display:block;font-size:0.9rem;">${done ? '✓ ' : '○ '}${esc(item.label)}</strong>
                  <small style="font-size:0.76rem;opacity:0.8;">${esc(item.detail)}</small>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <section class="grammar-card" style="margin-bottom:20px;" aria-labelledby="warmup-heading">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="badge badge-teal">Question ${ft.warmupIdx + 1} of ${qs.length}</span>
            <h2 id="warmup-heading" style="margin-top:6px;">3-Minute Pre-Tutor Live Warmup</h2>
          </div>
          <div class="audio-controls">
            <button type="button" class="btn btn-secondary btn-sm" data-ft-action="warmup-prev">← Prev</button>
            <button type="button" class="btn btn-primary btn-sm" data-ft-action="warmup-next">Next Question →</button>
          </div>
        </div>

        <div class="hw-sentence-box" style="margin-bottom:14px;">
          <div style="font-size:0.8rem;font-weight:800;text-transform:uppercase;color:var(--teal-ink);margin-bottom:4px;">Your Tutor Asks:</div>
          <div class="hw-sentence-pt" lang="pt-BR">“${esc(q.tutorPt)}”</div>
          <div class="hw-sentence-en">${esc(q.tutorEn)}</div>
          <div class="audio-controls" style="margin-top:12px;">
            <button type="button" class="btn btn-teal" data-action="speak" data-text="${esc(q.tutorPt)}">${audioSvg()} Hear Tutor Question</button>
            <button type="button" class="btn btn-secondary" data-action="speak-slow" data-text="${esc(q.tutorPt)}">🐢 Slow</button>
          </div>
        </div>

        <div class="phrase-tip" style="margin-bottom:12px;">
          <strong>Answer out loud first! Frame hint:</strong> ${esc(q.hint)}
        </div>

        <div class="audio-controls">
          <button type="button" class="btn btn-soft-green btn-sm" data-ft-action="warmup-toggle-model">
            ${ft.warmupShowModel ? 'Hide Model Reply' : 'Show Model Brazilian Reply'}
          </button>
        </div>

        ${ft.warmupShowModel ? `
          <div class="phrase-example" style="margin-top:12px;">
            <div>
              <div style="font-size:0.78rem;font-weight:800;color:var(--green-ink);text-transform:uppercase;">Sample Natural Reply</div>
              <div class="phrase-example-pt" lang="pt-BR">${esc(q.modelPt)}</div>
            </div>
            <button type="button" class="btn-icon-outline" data-action="speak" data-text="${esc(q.modelPt)}" aria-label="Hear model reply">${audioSvg()}</button>
          </div>
        ` : ''}
      </section>

      <section class="grammar-card" aria-labelledby="weak-report-heading">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <span class="badge badge-gold">Auto-Tracked · Weak Spots (${weakEntries.length}) · Pinned (${pinnedItems.length}) · False Friends</span>
            <h2 id="weak-report-heading" style="margin-top:6px;">Weak-Spot &amp; Tutor-Pin Report</h2>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-ft-action="copy-tutor-report">
            📋 Copy Summary for My Tutor
          </button>
        </div>

        <label for="ft-tutor-report-box" class="sr-only">Pre-class weak-spot summary for your tutor</label>
        <textarea id="ft-tutor-report-box" aria-label="Pre-class weak-spot summary for your tutor" class="textarea-input" rows="9" readonly>${esc(reportText)}</textarea>
      </section>
    `;
  }

  /* =========================================================
     MASTER VIEW & EVENT HANDLERS
     ========================================================= */
  function openMode(mode) {
    if (!VALID_MODES.includes(mode)) return false;
    stopTimers();
    ft.mode = mode;
    return true;
  }

  function renderModeTabs() {
    const modes = [
      { id: 'sprint', label: '⚡ 5-Min Smart Sprint' },
      { id: 'hacks', label: '⚡ 500-Word Hacks' },
      { id: 'shadow', label: '🎧 Audio Shadowing' },
      { id: 'blitz', label: '🔥 60s Reflex Blitz' },
      { id: 'patterns', label: '🧩 Pattern Multiplier' },
      { id: 'warmup', label: '👩‍🏫 Pre-Tutor Warmup' }
    ];

    return `
      <div class="hw-subnav" role="tablist" aria-label="Fast-Track modes">
        ${modes.map((m) => `
          <button type="button" role="tab" class="verb-tab ${ft.mode === m.id ? 'is-active' : ''}" aria-selected="${ft.mode === m.id ? 'true' : 'false'}" data-ft-action="mode" data-mode="${m.id}">
            ${esc(m.label)}
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderFastTrackView() {
    let panel = '';
    if (ft.mode === 'hacks') panel = renderHacksPanel();
    else if (ft.mode === 'sprint') panel = renderSprintPanel();
    else if (ft.mode === 'shadow') panel = renderShadowPanel();
    else if (ft.mode === 'blitz') panel = renderBlitzPanel();
    else if (ft.mode === 'patterns') panel = renderPatternsPanel();
    else if (ft.mode === 'warmup') panel = renderWarmupPanel();

    return `
      <div class="section-header">
        <div>
          <span class="badge badge-green" style="margin-bottom:6px;">Accelerated Fluency Engine</span>
          <h1>Fast-Track Brazilian Portuguese</h1>
          <p class="section-sub">Science-backed speed drills built around your tutor's syllabus: 500-word suffix conversion hacks, timed active recall, hands-free Pimsleur shadowing, 60-second grammar reflexes, and live sentence pattern remixing.</p>
        </div>
      </div>

      ${renderModeTabs()}

      ${panel}
    `;
  }

  function checkHackDrill(helpers) {
    if (!ft.hackDrillQueue.length) buildHackDrillQueue();
    const drill = ft.hackDrillQueue[ft.hackDrillIdx % Math.max(1, ft.hackDrillQueue.length)];
    if (!drill || ft.hackDrillChecked) return;
    const typed = ft.hackDrillInput.trim();
    if (!typed) return;

    const ok = Audio.normalizePt(typed) === Audio.normalizePt(drill.pt);
    ft.hackDrillChecked = true;
    ft.hackDrillCorrect = ok;
    ft.hackDrillAttempts += 1;
    if (ok) {
      ft.hackDrillScore += 1;
      Storage.addXp(8);
      Storage.completeQuestStep('drillDone');
      playSfx('playCorrect');
      helpers.showToast(`✓ "${drill.pt}"! +8 XP`);
    } else {
      playSfx('playWrong');
    }
    Audio.speak(drill.pt);
    helpers.updateChrome();
    helpers.render();
  }

  function nextHackDrill(helpers) {
    if (!ft.hackDrillQueue.length) buildHackDrillQueue();
    ft.hackDrillIdx = (ft.hackDrillIdx + 1) % Math.max(1, ft.hackDrillQueue.length);
    ft.hackDrillInput = '';
    ft.hackDrillChecked = false;
    ft.hackDrillCorrect = false;
    ft.hackDrillShowHint = false;
    helpers.render();
  }

  function handleSprintPick(opt, helpers) {
    const sp = ft.sprint;
    if (!sp || sp.checked) return;
    const { render, updateChrome } = helpers;
    const card = sp.queue[sp.index];
    const elapsed = Date.now() - sp.startedAt;

    sp.checked = true;
    sp.chosen = opt;
    sp.lastElapsedMs = elapsed;
    sp.isCorrect = opt === card.answer;

    if (sp.isCorrect) {
      sp.correct += 1;
      sp.sprintCombo = (sp.sprintCombo || 0) + 1;
      sp.sprintBestCombo = Math.max(sp.sprintBestCombo || 0, sp.sprintCombo);
      Storage.recordCombo(sp.sprintCombo);
      if (sp.sprintCombo >= 2) playSfx('playCombo', sp.sprintCombo);
      else playSfx('playCorrect');
      if (elapsed <= 3500) sp.fastCount += 1;
    } else {
      sp.sprintCombo = 0;
      playSfx('playWrong');
      if (!sp.requeuedIds[card.id]) {
        // Intra-session spacing: re-insert missed card 3 spots ahead!
        sp.requeuedIds[card.id] = true;
        const insertAt = Math.min(sp.queue.length, sp.index + 4);
        sp.queue.splice(insertAt, 0, { ...card, badge: `${card.badge} · Retry` });
      }
    }

    Storage.recordSpeedAnswer(card.id, sp.isCorrect, elapsed);
    Storage.completeQuestStep('drillDone');
    Audio.speak(card.speakPt);
    updateChrome();
    render();
  }

  function handleSprintNext(helpers) {
    const sp = ft.sprint;
    if (!sp) return;
    const { render, updateChrome, showToast } = helpers;
    if (sp.index + 1 < sp.queue.length) {
      sp.index += 1;
      sp.checked = false;
      sp.chosen = null;
      sp.isCorrect = false;
      sp.startedAt = Date.now();
      render();
      const nextCard = sp.queue[sp.index];
      if (nextCard && nextCard.kind === 'audio-blind') {
        setTimeout(() => Audio.speak(nextCard.speakPt), 220);
      }
    } else {
      sp.finished = true;
      sp.earnedXp = Storage.recordSprintComplete(sp.correct, sp.queue.length);
      Storage.completeQuestStep('drillDone');
      playSfx('playCelebration');
      showToast(`Smart Sprint complete! +${sp.earnedXp} XP`);
      updateChrome();
      render();
    }
  }

  function handleBlitzAnswer(val, helpers) {
    if (!ft.blitzActive) return;
    const { render, updateChrome } = helpers;
    const item = ft.blitzQueue[ft.blitzIdx % ft.blitzQueue.length];
    const elapsed = Date.now() - ft.blitzItemStart;
    const ok = item.answers.includes(val);

    ft.blitzAttempts += 1;
    ft.blitzTotalMs += elapsed;
    if (ok) {
      ft.blitzScore += 1;
      ft.blitzStreak += 1;
      ft.blitzBestStreak = Math.max(ft.blitzBestStreak, ft.blitzStreak);
      Storage.recordCombo(ft.blitzStreak);
      if (ft.blitzStreak >= 2) playSfx('playCombo', ft.blitzStreak);
      else playSfx('playCorrect');
      ft.blitzFlash = { ok: true, msg: `✓ ${item.answers[0]}! (${(elapsed / 1000).toFixed(1)}s)` };
    } else {
      ft.blitzStreak = 0;
      playSfx('playWrong');
      ft.blitzMisses.push(item);
      ft.blitzFlash = { ok: false, msg: `✗ It was "${item.answers[0]}" — ${item.why}` };
    }

    Storage.recordSpeedAnswer(item.id, ok, elapsed);
    Storage.completeQuestStep('drillDone');
    ft.blitzIdx += 1;
    ft.blitzItemStart = Date.now();
    updateChrome();
    render();
  }

  function handleClick(btn, helpers) {
    const act = btn.dataset.ftAction;
    if (!act) return false;
    const { render, updateChrome, showToast } = helpers;

    if (act === 'mode') {
      openMode(btn.dataset.mode || 'sprint');
      render();
      return true;
    }

    // 500-Word Generative Hacks Lab handlers
    if (act === 'alchemist-chip') {
      ft.alchemistInput = btn.dataset.word || '';
      render();
      if (RESEARCH_PACK && typeof RESEARCH_PACK.convertEnglishWordToPtBr === 'function') {
        const res = RESEARCH_PACK.convertEnglishWordToPtBr(ft.alchemistInput);
        if (res.ok && res.pt) Audio.speak(res.pt);
      }
      return true;
    }

    if (act === 'alchemist-convert') {
      const inp = document.getElementById('ft-alchemist-input');
      if (inp) ft.alchemistInput = inp.value;
      render();
      if (RESEARCH_PACK && typeof RESEARCH_PACK.convertEnglishWordToPtBr === 'function') {
        const res = RESEARCH_PACK.convertEnglishWordToPtBr(ft.alchemistInput);
        if (res.ok && res.pt) Audio.speak(res.pt);
      }
      return true;
    }

    if (act === 'alchemist-add-srs') {
      const word = btn.dataset.en || ft.alchemistInput;
      if (RESEARCH_PACK && typeof RESEARCH_PACK.convertEnglishWordToPtBr === 'function') {
        const res = RESEARCH_PACK.convertEnglishWordToPtBr(word);
        if (res.ok && res.pt) {
          const added = Storage.addCustomCard({
            pt: res.pt,
            en: res.en,
            tip: [res.rule, res.pronunciationTip, res.genderTip].filter(Boolean).join(' — '),
            examplePt: res.sentenceTemplate || res.pt,
            exampleEn: `Converted from "${res.en}" (${res.rule})`
          });
          if (added) {
            ft.alchemistAddedMap[`${res.en}->${res.pt}`] = true;
            playSfx('playCorrect');
            showToast(`Added "${res.pt}" to My SRS Deck!`);
            updateChrome();
            render();
          }
        }
      }
      return true;
    }

    if (act === 'hack-drill-check') {
      const inp = document.getElementById('ft-hack-drill-input');
      if (inp) ft.hackDrillInput = inp.value;
      checkHackDrill(helpers);
      return true;
    }

    if (act === 'hack-drill-hint') {
      ft.hackDrillShowHint = !ft.hackDrillShowHint;
      render();
      return true;
    }

    if (act === 'hack-drill-next') {
      nextHackDrill(helpers);
      return true;
    }

    if (act === 'forge-pick') {
      const slot = btn.dataset.slot;
      const idx = Number(btn.dataset.idx || 0);
      if (slot === 'frame') ft.forgeFrameIdx = idx;
      else if (slot === 'verb') ft.forgeVerbIdx = idx;
      else if (slot === 'adverb') ft.forgeAdverbIdx = idx;
      render();
      Audio.speak(buildForgeSentence().pt);
      return true;
    }

    if (act === 'forge-random') {
      const slots = (RESEARCH_PACK && RESEARCH_PACK.GENERATIVE_FORGE_SLOTS) || { frames: [], cognateVerbs: [], menteAdverbs: [] };
      ft.forgeFrameIdx = Math.floor(Math.random() * Math.max(1, slots.frames.length));
      ft.forgeVerbIdx = Math.floor(Math.random() * Math.max(1, slots.cognateVerbs.length));
      ft.forgeAdverbIdx = Math.floor(Math.random() * Math.max(1, slots.menteAdverbs.length));
      render();
      Audio.speak(buildForgeSentence().pt);
      return true;
    }

    if (act === 'forge-said-aloud') {
      const forge = buildForgeSentence();
      if (ft.forgeSaidAloudKey !== forge.key) {
        ft.forgeSaidAloudKey = forge.key;
        Storage.addXp(3);
        Storage.completeQuestStep('speakDone');
        playSfx('playCorrect');
        showToast('Ótimo! Forged sentence spoken aloud ✓ (+3 XP)');
        updateChrome();
        render();
      }
      Audio.speak(forge.pt);
      return true;
    }

    if (act === 'toggle-suffix-rules') {
      ft.showSuffixRules = !ft.showSuffixRules;
      render();
      return true;
    }

    // Sprint handlers
    if (act === 'sprint-start' || act === 'sprint-start-weak') {
      startSmartSprint(act === 'sprint-start-weak');
      render();
      const first = ft.sprint && ft.sprint.queue[0];
      if (first && first.kind === 'audio-blind') {
        setTimeout(() => Audio.speak(first.speakPt), 250);
      }
      return true;
    }

    if (act === 'sprint-exit') {
      ft.sprint = null;
      render();
      return true;
    }

    if (act === 'sprint-pick' && ft.sprint && !ft.sprint.checked) {
      handleSprintPick(btn.dataset.opt, helpers);
      return true;
    }

    if (act === 'sprint-next' && ft.sprint) {
      handleSprintNext(helpers);
      return true;
    }

    // Shadowing handlers
    if (act === 'shadow-toggle') {
      if (ft.shadowRunning) {
        stopTimers();
        Audio.stop();
        render();
      } else {
        stopTimers();
        if (typeof Audio.stopRecording === 'function') {
          Audio.stopRecording();
        }
        ft.shadowRecording = false;
        ft.shadowRunning = true;
        runShadowStep(helpers);
      }
      return true;
    }

    if (act === 'shadow-record') {
      ft.shadowRecError = null;
      if (ft.shadowRecording) {
        Audio.stopRecording();
        ft.shadowRecording = false;
        render();
      } else {
        // CRITICAL: Stop auto-loop & TTS before opening mic so TTS never fires into mic
        stopTimers();
        Audio.stop();
        ft.shadowRecording = true;
        render();
        Audio.startRecording(
          () => {
            ft.shadowRecording = false;
            markShadowPhraseDone(helpers);
            showToast('Recording saved! Tap My Voice or Brazil → Me 🔁');
            render();
          },
          (errMsg) => {
            ft.shadowRecording = false;
            ft.shadowRecError = errMsg;
            render();
          }
        );
      }
      return true;
    }

    if (act === 'shadow-play-rec') {
      stopTimers();
      Audio.stop();
      Audio.playRecording();
      return true;
    }

    if (act === 'shadow-compare') {
      stopTimers();
      Audio.compareNativeThenMe(btn.dataset.text || '');
      return true;
    }

    if (act === 'shadow-skip') {
      const wasRunning = ft.shadowRunning;
      stopTimers();
      Audio.stop();
      if (!ft.shadowDeck.length) buildShadowDeck();
      ft.shadowIdx = (ft.shadowIdx + 1) % ft.shadowDeck.length;
      if (wasRunning) {
        ft.shadowRunning = true;
        runShadowStep(helpers);
      } else {
        render();
      }
      return true;
    }

    if (act === 'shadow-style') {
      stopTimers();
      ft.shadowStyle = ft.shadowStyle === 'pimsleur' ? 'ear' : 'pimsleur';
      render();
      return true;
    }

    if (act === 'shadow-slow') {
      ft.shadowSlow = !ft.shadowSlow;
      render();
      return true;
    }

    // Blitz handlers
    if (act === 'blitz-type') {
      ft.blitzType = btn.dataset.type || 'ser-estar';
      render();
      return true;
    }

    if (act === 'blitz-start') {
      startBlitz(helpers);
      return true;
    }

    if (act === 'blitz-stop') {
      finishBlitz(helpers);
      return true;
    }

    if (act === 'blitz-reset') {
      stopTimers();
      ft.blitzFinished = false;
      render();
      return true;
    }

    if (act === 'blitz-answer' && ft.blitzActive) {
      handleBlitzAnswer(btn.dataset.val, helpers);
      return true;
    }

    // Pattern Multiplier handlers
    if (act === 'pat-frame') {
      ft.patFrame = btn.dataset.frame || 'estar';
      ft.patPredIdx = 0;
      ft.patChallengeHidden = false;
      ft.patSaidAloudAwarded = false;
      render();
      return true;
    }

    if (act === 'pat-street-toggle') {
      ft.patStreetMode = !ft.patStreetMode;
      render();
      if (!ft.patChallengeHidden) {
        Audio.speak(buildPatternOutput().pt);
      }
      return true;
    }

    if (act === 'pat-modal-verb') {
      ft.patModalIdx = Number(btn.dataset.midx || 0);
      ft.patChallengeHidden = false;
      ft.patSaidAloudAwarded = false;
      render();
      Audio.speak(buildPatternOutput().pt);
      return true;
    }

    if (act === 'pat-subj') {
      ft.patSubIdx = Number(btn.dataset.idx || 0);
      ft.patChallengeHidden = false;
      ft.patSaidAloudAwarded = false;
      render();
      Audio.speak(buildPatternOutput().pt);
      return true;
    }

    if (act === 'pat-pred') {
      ft.patPredIdx = Number(btn.dataset.idx || 0);
      ft.patChallengeHidden = false;
      ft.patSaidAloudAwarded = false;
      render();
      Audio.speak(buildPatternOutput().pt);
      return true;
    }

    if (act === 'pat-food-mode') {
      ft.patFoodMode = btn.dataset.fmode || 'gostaria';
      render();
      Audio.speak(buildPatternOutput().pt);
      return true;
    }

    if (act === 'pat-random') {
      ft.patSubIdx = Math.floor(Math.random() * SUBJECTS.length);
      ft.patPredIdx = Math.floor(Math.random() * 12);
      ft.patModalIdx = Math.floor(Math.random() * MODAL_VERBS.length);
      ft.patChallengeHidden = true;
      ft.patSaidAloudAwarded = false;
      render();
      return true;
    }

    if (act === 'pat-toggle-hide') {
      ft.patChallengeHidden = !ft.patChallengeHidden;
      render();
      if (!ft.patChallengeHidden) {
        Audio.speak(buildPatternOutput().pt);
      }
      return true;
    }

    if (act === 'pat-said-aloud') {
      ft.patChallengeHidden = false;
      if (!ft.patSaidAloudAwarded) {
        ft.patSaidAloudAwarded = true;
        Storage.addXp(3);
        playSfx('playCorrect');
        showToast('Ótimo! Said it aloud ✓ +3 XP');
        updateChrome();
      }
      render();
      Audio.speak(buildPatternOutput().pt);
      return true;
    }

    // Pre-Tutor Warmup handlers
    if (act === 'warmup-check') {
      const key = btn.dataset.checkKey;
      if (key && Object.prototype.hasOwnProperty.call(ft.readinessChecks, key)) {
        ft.readinessChecks[key] = !ft.readinessChecks[key];
        if (ft.readinessChecks[key]) playSfx('playCorrect');
        render();
      }
      return true;
    }

    if (act === 'warmup-prev') {
      const len = (GRAMMAR_PACK && GRAMMAR_PACK.PRE_TUTOR_QUESTIONS.length) || 5;
      ft.warmupIdx = (ft.warmupIdx - 1 + len) % len;
      ft.warmupShowModel = false;
      render();
      return true;
    }

    if (act === 'warmup-next') {
      const len = (GRAMMAR_PACK && GRAMMAR_PACK.PRE_TUTOR_QUESTIONS.length) || 5;
      ft.warmupIdx = (ft.warmupIdx + 1) % len;
      ft.warmupShowModel = false;
      render();
      return true;
    }

    if (act === 'warmup-toggle-model') {
      ft.warmupShowModel = !ft.warmupShowModel;
      render();
      return true;
    }

    if (act === 'copy-tutor-report') {
      const box = document.getElementById('ft-tutor-report-box');
      if (box && box.value) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(box.value).catch(() => {});
        }
        showToast('Pre-class report (weak spots + pins + false friends) copied! 📋');
      }
      return true;
    }

    return false;
  }

  function handleChange(target, helpers) {
    if (!target || !target.dataset.ftSelect) return false;
    const key = target.dataset.ftSelect;
    stopTimers();
    if (key === 'shadowPack') {
      ft.shadowPack = target.value;
      buildShadowDeck();
    } else if (key === 'shadowPauseSec') {
      if (target.value === 'expanding') {
        ft.shadowPauseMode = 'expanding';
        ft.shadowExpandStepIdx = 0;
      } else {
        ft.shadowPauseMode = 'fixed';
        ft.shadowPauseSec = Number(target.value) || 3;
      }
    }
    helpers.render();
    return true;
  }

  function handleInput(target, ctx = {}) {
    if (!target) return false;
    if (target.id === 'ft-alchemist-input') {
      ft.alchemistInput = target.value;
      const resultEl = document.getElementById('ft-alchemist-result');
      if (resultEl) {
        resultEl.innerHTML = renderAlchemistResultHtml(ft.alchemistInput);
      }
      return true;
    }
    if (target.id === 'ft-hack-drill-input') {
      ft.hackDrillInput = target.value;
      if (!ft.hackDrillChecked && typeof document.querySelector === 'function') {
        const checkBtn = document.querySelector('[data-ft-action="hack-drill-check"]');
        if (checkBtn) checkBtn.disabled = target.value.trim().length === 0;
      }
      return true;
    }
    return false;
  }

  function handleKeydown(e, ctx = {}) {
    if (!e || !e.key) return false;
    const helpers = {
      render: typeof ctx.render === 'function' ? ctx.render : () => {},
      updateChrome: typeof ctx.updateChrome === 'function' ? ctx.updateChrome : () => {},
      showToast: typeof ctx.showToast === 'function' ? ctx.showToast : () => {}
    };

    const target = e.target;
    if (target && e.key === 'Enter') {
      if (target.id === 'ft-alchemist-input') {
        e.preventDefault();
        ft.alchemistInput = target.value;
        const resultEl = document.getElementById('ft-alchemist-result');
        if (resultEl) resultEl.innerHTML = renderAlchemistResultHtml(ft.alchemistInput);
        if (RESEARCH_PACK && typeof RESEARCH_PACK.convertEnglishWordToPtBr === 'function') {
          const res = RESEARCH_PACK.convertEnglishWordToPtBr(ft.alchemistInput);
          if (res.ok && res.pt) Audio.speak(res.pt);
        }
        return true;
      }
      if (target.id === 'ft-hack-drill-input') {
        e.preventDefault();
        if (!ft.hackDrillChecked) {
          ft.hackDrillInput = target.value;
          checkHackDrill(helpers);
        } else {
          nextHackDrill(helpers);
        }
        return true;
      }
    }

    if (target) {
      const tag = target.tagName || '';
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable ||
        (typeof target.closest === 'function' && target.closest('input, textarea, select, [contenteditable="true"]'))
      ) {
        return false;
      }
    }

    if (ft.mode === 'sprint' && ft.sprint && !ft.sprint.finished) {
      const sp = ft.sprint;
      const card = sp.queue[sp.index];
      if (!sp.checked && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (card && card.options && card.options[idx] !== undefined) {
          e.preventDefault();
          handleSprintPick(card.options[idx], helpers);
          return true;
        }
      } else if (sp.checked && e.key === 'Enter') {
        e.preventDefault();
        handleSprintNext(helpers);
        return true;
      }
    }

    if (ft.mode === 'blitz' && ft.blitzActive) {
      const keys =
        ft.blitzType === 'ser-estar'
          ? ['sou', 'é', 'somos', 'são', 'estou', 'está', 'estamos', 'estão']
          : ['Eu', 'Ele', 'Ela', 'Nós', 'Eles', 'Elas'];
      const maxDigit = keys.length;
      if (/^[1-8]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < maxDigit) {
          e.preventDefault();
          handleBlitzAnswer(keys[idx], helpers);
          return true;
        }
      }
    }

    return false;
  }

  FB.FastTrackUI = {
    renderFastTrackView,
    renderHacksPanel,
    openMode,
    handleClick,
    handleInput,
    handleChange,
    handleKeydown,
    stopTimers
  };
})(window);
