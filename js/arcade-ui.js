(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { Storage, Audio, SFX } = FB;

  // 1. WORD ALCHEMIST ARCADE DECK (Real Cognate Transmutations + 💣 False-Friend Bombs!)
  const ALCHEMIST_CARDS = [
    // Real transmutations
    { id: 'alc-1', type: 'real', en: 'normally', rule: '-LY → -MENTE', answer: 'normalmente', wrong: ['normalação', 'normalidade'], phonetic: 'nohr-mow-MEHN-chee', tip: 'Swap -ly → -mente! Final -te sounds like "chee" in Brazil.' },
    { id: 'alc-2', type: 'real', en: 'completely', rule: '-LY → -MENTE', answer: 'completamente', wrong: ['completavel', 'completoso'], phonetic: 'kohm-pleh-tah-MEHN-chee', tip: 'complete + mente = completamente!' },
    { id: 'alc-3', type: 'real', en: 'exactly', rule: '-LY → -MENTE', answer: 'exatamente', wrong: ['exatidade', 'exatação'], phonetic: 'eh-zah-tah-MEHN-chee', tip: 'Drops silent c → exatamente!' },
    { id: 'alc-4', type: 'real', en: 'directly', rule: '-LY → -MENTE', answer: 'diretamente', wrong: ['diretavel', 'diretoso'], phonetic: 'jee-reh-tah-MEHN-chee', tip: 'Notice "di-" sounds like "jee" and "-te" sounds like "chee"!' },
    { id: 'alc-5', type: 'real', en: 'information', rule: '-TION → -ÇÃO', answer: 'informação', wrong: ['informidade', 'informavel'], phonetic: 'eeng-fohr-mah-SOWNG', tip: 'Every -ção noun is feminine ("a informação")!' },
    { id: 'alc-6', type: 'real', en: 'opportunity', rule: '-TY → -DADE', answer: 'oportunidade', wrong: ['oportunição', 'oportunoso'], phonetic: 'oh-pohr-too-nee-DAH-jee', tip: 'Every -dade noun is feminine ("a oportunidade")!' },
    { id: 'alc-7', type: 'real', en: 'incredible', rule: '-BLE → -VEL', answer: 'incrível', wrong: ['incrição', 'incrimen-te'], phonetic: 'eeng-KREE-vew', tip: 'Final L sounds like "w/oo" — same for masculine & feminine!' },
    { id: 'alc-8', type: 'real', en: 'organize', rule: '-IZE → -IZAR', answer: 'organizar', wrong: ['organidade', 'organisavel'], phonetic: 'ohr-gah-nee-ZAHR', tip: 'Regular -AR verb — snap right after "Eu quero" or "Eu vou"!' },
    { id: 'alc-9', type: 'real', en: 'curiosity', rule: '-TY → -DADE', answer: 'curiosidade', wrong: ['curiosação', 'curiosavel'], phonetic: 'koo-ree-oh-zee-DAH-jee', tip: '-ty → -dade = a curiosidade!' },
    { id: 'alc-10', type: 'real', en: 'delicious', rule: '-OUS → -OSO/A', answer: 'delicioso', wrong: ['delicição', 'delicidade'], phonetic: 'deh-lee-see-OH-zoo', tip: 'delicioso (m) / deliciosa (f) — great for Brazilian food!' },
    { id: 'alc-11', type: 'real', en: 'simplify', rule: '-FY → -FICAR', answer: 'simplificar', wrong: ['simplidade', 'simplimente'], phonetic: 'seem-plee-fee-KAHR', tip: 'Regular -AR verb! "Eu preciso simplificar."' },
    { id: 'alc-12', type: 'real', en: 'comfortable', rule: '-BLE → -VEL', answer: 'confortável', wrong: ['confortação', 'confortoso'], phonetic: 'kohm-fohr-TAH-vew', tip: 'Same for masculine & feminine!' },
    { id: 'alc-13', type: 'real', en: 'communication', rule: '-TION → -ÇÃO', answer: 'comunicação', wrong: ['comunidade', 'comunicavel'], phonetic: 'koh-moo-nee-kah-SOWNG', tip: 'Single "m" + -ção → a comunicação!' },
    { id: 'alc-14', type: 'real', en: 'rapidly', rule: '-LY → -MENTE', answer: 'rapidamente', wrong: ['rapidade', 'rapidavel'], phonetic: 'hah-pee-dah-MEHN-chee', tip: 'Initial R sounds like English "H"!' },
    { id: 'alc-15', type: 'real', en: 'message', rule: '-AGE → -AGEM', answer: 'mensagem', wrong: ['mensação', 'mensidade'], phonetic: 'mehn-SAH-zhehng', tip: 'Always feminine: "a mensagem"!' },

    // 💣 FALSE-FRIEND BOMBS! (Player must slam "💣 TRAP! Defuse Bomb!")
    { id: 'bomb-1', type: 'bomb', en: 'actually', rule: '💣 FALSE FRIEND!', trapWord: 'atualmente', wrong: ['atualmente', 'atualidade'], realPt: 'na verdade', tip: 'BOMB DEFUSED! "atualmente" means CURRENTLY — "actually" in Brazil is "na verdade"!' },
    { id: 'bomb-2', type: 'bomb', en: 'push (on a door!)', rule: '💣 FALSE FRIEND!', trapWord: 'puxar', wrong: ['puxar', 'puxamente'], realPt: 'empurrar', tip: 'BOMB DEFUSED! "puxar" on Brazilian doors means PULL! Push is "empurrar"!' },
    { id: 'bomb-3', type: 'bomb', en: 'pretend', rule: '💣 FALSE FRIEND!', trapWord: 'pretender', wrong: ['pretender', 'pretendizar'], realPt: 'fingir', tip: 'BOMB DEFUSED! "pretender" means TO INTEND — "pretend" is "fingir"!' },
    { id: 'bomb-4', type: 'bomb', en: 'parents', rule: '💣 FALSE FRIEND!', trapWord: 'parentes', wrong: ['parentes', 'parentidade'], realPt: 'pais', tip: 'BOMB DEFUSED! "parentes" means RELATIVES — your parents are "meus pais"!' },
    { id: 'bomb-5', type: 'bomb', en: 'pasta (food)', rule: '💣 FALSE FRIEND!', trapWord: 'pasta', wrong: ['pasta', 'pastação'], realPt: 'macarrão / massa', tip: 'BOMB DEFUSED! "pasta" means folder or toothpaste — Italian pasta is "macarrão / massa"!' },
    { id: 'bomb-6', type: 'bomb', en: 'lunch', rule: '💣 FALSE FRIEND!', trapWord: 'lanche', wrong: ['lanche', 'lanchar'], realPt: 'almoço', tip: 'BOMB DEFUSED! "lanche" means SNACK — lunch is "almoço"!' },
    { id: 'bomb-7', type: 'bomb', en: 'library', rule: '💣 FALSE FRIEND!', trapWord: 'livraria', wrong: ['livraria', 'libridade'], realPt: 'biblioteca', tip: 'BOMB DEFUSED! "livraria" is a BOOKSTORE — library is "biblioteca"!' },
    { id: 'bomb-8', type: 'bomb', en: 'college / university', rule: '💣 FALSE FRIEND!', trapWord: 'colégio', wrong: ['colégio', 'colegação'], realPt: 'faculdade / universidade', tip: 'BOMB DEFUSED! "colégio" means HIGH SCHOOL — college is "faculdade"!' }
  ];

  // 2. FIRST 24 HOURS IN RIO — 5-SCENE BRANCHING SURVIVAL ADVENTURE!
  const RIO_CHAPTERS = [
    {
      id: 'rio-1',
      num: 1,
      location: '✈️ Galeão International Airport · 09:00 AM',
      title: 'Clearing Arrivals & Meeting Your Driver',
      speaker: 'Motorista (Carlos)',
      icon: '✈️',
      npcPt: 'Bom dia! Bem-vindo ao Rio de Janeiro! Tudo bem? De onde você é?',
      npcEn: 'Good morning! Welcome to Rio de Janeiro! All good? Where are you from?',
      choices: [
        {
          pt: 'Bom dia! Tudo ótimo! Eu sou da Inglaterra e falo um pouco de português.',
          en: 'Good morning! Everything is great! I am from England and speak a little Portuguese.',
          ok: true,
          feedback: 'Carlos beams with a huge smile! Using SER ("sou da Inglaterra") + "falo um pouco de português" wins instant Brazilian warmth!',
          replyPt: 'Que massa! Seu português está muito legal! Vamos pro hotel!'
        },
        {
          pt: 'Boa noite! Eu estou da Inglaterra e quero um autocarro.',
          en: 'Good night! I am (estar) from England and want a European-Portuguese bus.',
          ok: false,
          feedback: 'Oops — three traps at once! At 9 AM say "Bom dia", origin uses SER ("sou da"), and in Brazil a bus is "ônibus" (not Portugal\'s "autocarro")!'
        },
        {
          pt: 'Tchau! A conta, por favor.',
          en: 'Bye! The check, please.',
          ok: false,
          feedback: 'You just arrived — save "Tchau" and "a conta" for leaving a restaurant!'
        }
      ]
    },
    {
      id: 'rio-2',
      num: 2,
      location: '☕ Corner Padaria in Ipanema · 10:15 AM',
      title: 'Surviving Your First Real Brazilian Padaria',
      speaker: 'Atendente (Juliana)',
      icon: '🥐',
      npcPt: 'Bom dia! Pois não? O que você gostaria de comer e beber?',
      npcEn: 'Good morning! How can I help you? What would you like to eat and drink?',
      choices: [
        {
          pt: 'Oi! Eu gostaria de um cafezinho sem açúcar e dois pães de queijo, por favor.',
          en: 'Hi! I would like a small coffee without sugar and two cheese breads, please.',
          ok: true,
          feedback: 'Nailed it! You decoded "Pois não?" (polite "How can I help?") and remembered "sem açúcar" so your coffee isn\'t pre-sweetened!',
          replyPt: 'Beleza! Já vou trazer quentinho pra você!'
        },
        {
          pt: 'Desculpa, eu quero um sumo no pequeno-almoço.',
          en: 'Sorry, I want a (PT-PT) juice at (PT-PT) breakfast.',
          ok: false,
          feedback: 'Careful! "Sumo" and "pequeno-almoço" are European Portuguese! In Rio, order "suco" and "café da manhã"!'
        },
        {
          pt: 'Não, obrigado — pois não significa "não", né?',
          en: 'No thanks — "pois não" means "no", right?',
          ok: false,
          feedback: 'Classic beginner trap! Even though "Pois não?" contains "não", in Brazilian shops it warmly means "Yes, how may I help you?"!'
        }
      ]
    },
    {
      id: 'rio-3',
      num: 3,
      location: '🗺️ Rua Visconde de Pirajá · 01:30 PM',
      title: 'Decoding Fast Street Directions',
      speaker: 'Local Carioca (Bruno)',
      icon: '🌴',
      npcPt: 'Opa, tranquilo! A praia é bem pertinho — siga sempre reto e vire à direita!',
      npcEn: 'Hey, no worries! The beach is really close — go straight ahead and turn right!',
      choices: [
        {
          pt: 'Sempre reto e à direita! Perfeito, muito obrigado — valeu!',
          en: 'Straight ahead and to the right! Perfect, thank you very much — thanks!',
          ok: true,
          feedback: 'You decoded "sempre reto" (straight ahead) + "à direita" (right) and dropped a smooth Brazilian "valeu!"',
          replyPt: 'Imagina! Boa praia pra você!'
        },
        {
          pt: 'Entendi: à esquerda e é muito longe, né?',
          en: 'Got it: to the left and it is very far, right?',
          ok: false,
          feedback: 'Wait — Bruno said "bem pertinho" (very close) and "à direita" (to the RIGHT, not esquerda/left)!'
        },
        {
          pt: 'Eu sou perdido agora!',
          en: 'I am (SER) lost right now!',
          ok: false,
          feedback: 'Being lost is temporary → always ESTAR ("Estou perdido / Tô perdido"), never SER!'
        }
      ]
    },
    {
      id: 'rio-4',
      num: 4,
      location: '🏖️ Copacabana Boardwalk · 03:45 PM',
      title: 'Beat the Rio Heat at a Beach Kiosk',
      speaker: 'Vendedora (Patrícia)',
      icon: '🥥',
      npcPt: 'E aí! Tá fazendo muito calor hoje, né? Cê tá com sede? Tenho água de coco bem gelada!',
      npcEn: "What's up! It's really hot today, right? Are you thirsty? I have ice-cold coconut water!",
      choices: [
        {
          pt: 'Nossa, tô com muito calor e com sede! Quanto custa? Aceita cartão?',
          en: 'Wow, I am really hot and thirsty! How much does it cost? Do you accept card?',
          ok: true,
          feedback: 'Pure Carioca energy! You used "com calor / com sede" (never "estou quente"!), decoded "cê tá", and checked card payment!',
          replyPt: 'Aceito cartão e Pix sim! Fica dez reais — aproveita!'
        },
        {
          pt: 'Sim, eu sou quente e sou com sedes!',
          en: 'Yes, I am (SER) hot and am with thirsts!',
          ok: false,
          feedback: 'Whoa — NEVER say "estou/sou quente" for a person feeling hot! Always "estou com calor" and invariant "com sede"!'
        },
        {
          pt: 'Hoje está chovendo e estou com muito frio!',
          en: 'Today it is raining and I am very cold!',
          ok: false,
          feedback: 'Patrícia just said "Tá fazendo muito calor" (it\'s really hot) — sunny Copacabana weather!'
        }
      ]
    },
    {
      id: 'rio-5',
      num: 5,
      location: '🍽️ Sunset Dinner in Botafogo · 07:30 PM',
      title: 'Dinner With Your New Brazilian Friends',
      speaker: 'Camila & Pedro',
      icon: '🌇',
      npcPt: 'E aí, o que você achou do primeiro dia no Rio? A comida está boa? O que a gente vai fazer amanhã?',
      npcEn: 'So, what did you think of your first day in Rio? Is the food good? What are we going to do tomorrow?',
      choices: [
        {
          pt: 'Foi incrível! A comida está uma delícia! Amanhã a gente vai explorar a cidade!',
          en: 'It was incredible! The food is delicious! Tomorrow we are going to explore the city!',
          ok: true,
          feedback: '🏆 BRAVO!! Past ("Foi incrível!"), ESTAR for tasting food ("está uma delícia!"), and "a gente vai + infinitive" for tomorrow — you survived 24 Hours in Rio!',
          replyPt: 'Aêêê! Saúde! Seu português está nota dez!'
        },
        {
          pt: 'Amanhã a gente vamos comer na biblioteca!',
          en: 'Tomorrow "a gente" + plural "vamos" eat in the library!',
          ok: false,
          feedback: 'Watch two details: "a gente" always takes singular "vai" (not "vamos"), and nobody eats dinner in a biblioteca!'
        },
        {
          pt: 'O dia fui muito chato e eu quero a pasta.',
          en: 'The day (I went) very boring and I want the folder.',
          ok: false,
          feedback: 'Two traps! "O dia" takes "foi" (not "fui"), and "pasta" is a false friend meaning folder/paste (not Italian pasta)!'
        }
      ]
    }
  ];

  const arc = {
    tab: 'alchemist', // 'alchemist' | 'match' | 'rio' | 'badges' | 'forge'
    // Word Alchemist Arcade state
    alcRunning: false,
    alcFinished: false,
    alcQueue: [],
    alcIdx: 0,
    alcHearts: 3,
    alcScore: 0,
    alcCombo: 0,
    alcMaxCombo: 0,
    alcBombsDefused: 0,
    alcAnswered: false,
    alcLastOk: false,
    alcLastMsg: '',
    alcCurrentOpts: [],
    // Speed Match Arena (60s Tap-to-Match Pairs!)
    matchRunning: false,
    matchFinished: false,
    matchSeconds: 60,
    matchTimer: null,
    matchScore: 0,
    matchCombo: 0,
    matchBoardsCleared: 0,
    matchLeft: [],      // [{ id, pt }]
    matchRight: [],     // [{ id, en }]
    matchCleared: {},   // id -> true
    matchSelLeft: null,
    matchSelRight: null,
    matchWrongPair: null,
    // 24 Hours in Rio state
    rioIdx: 0,
    rioHearts: 3,
    rioCred: 0,
    rioHardMode: false,
    rioPicked: null,
    rioComplete: false,
    rioFailed: false
  };

  function stopMatchTimer() {
    if (arc.matchTimer) {
      clearInterval(arc.matchTimer);
      arc.matchTimer = null;
    }
    arc.matchRunning = false;
  }

  function loadNextMatchBoard() {
    const all = (FB.CURRICULUM && FB.CURRICULUM.ALL_ITEMS) || [];
    const hacksPool = [
      { id: 'mp-h1', pt: 'Normalmente', en: 'Normally (-ly→-mente)' },
      { id: 'mp-h2', pt: 'Completamente', en: 'Completely' },
      { id: 'mp-h3', pt: 'Exatamente', en: 'Exactly' },
      { id: 'mp-h4', pt: 'A informação', en: 'Information' },
      { id: 'mp-h5', pt: 'A oportunidade', en: 'Opportunity' },
      { id: 'mp-h6', pt: 'Incrível', en: 'Incredible' },
      { id: 'mp-h7', pt: 'Estou com fome', en: 'I am hungry' },
      { id: 'mp-h8', pt: 'Estou com sede', en: 'I am thirsty' },
      { id: 'mp-h9', pt: 'Pão de queijo', en: 'Cheese bread' },
      { id: 'mp-h10', pt: 'A gente vai', en: 'We are going (BR)' },
      { id: 'mp-h11', pt: 'Na verdade', en: 'Actually (not atualmente!)' },
      { id: 'mp-h12', pt: 'Empurrar', en: 'Push (not puxar!)' }
    ];
    const pool = shuffle([...hacksPool, ...shuffle(all).slice(0, 14)]).slice(0, 5);
    arc.matchLeft = shuffle(pool.map((x) => ({ id: x.id, pt: x.pt })));
    arc.matchRight = shuffle(pool.map((x) => ({ id: x.id, en: x.en })));
    arc.matchCleared = {};
    arc.matchSelLeft = null;
    arc.matchSelRight = null;
    arc.matchWrongPair = null;
  }

  function startMatchArena(helpers) {
    stopMatchTimer();
    arc.matchRunning = true;
    arc.matchFinished = false;
    arc.matchSeconds = 60;
    arc.matchScore = 0;
    arc.matchCombo = 0;
    arc.matchBoardsCleared = 0;
    loadNextMatchBoard();

    arc.matchTimer = setInterval(() => {
      if (!arc.matchRunning) return;
      arc.matchSeconds -= 1;
      const el = document.getElementById('match-timer-val');
      if (el) el.textContent = `${arc.matchSeconds}s`;
      if (arc.matchSeconds <= 0) {
        finishMatchArena(helpers);
      }
    }, 1000);

    helpers.render();
  }

  function finishMatchArena(helpers) {
    stopMatchTimer();
    arc.matchFinished = true;
    const earned = Math.max(10, Math.round(arc.matchScore / 8));
    if (typeof Storage.recordArcadeScore === 'function') {
      Storage.recordArcadeScore('matchBest', arc.matchScore, earned);
    } else {
      Storage.addXp(earned);
    }
    if (typeof Storage.completeQuestStep === 'function') Storage.completeQuestStep('drill');
    if (SFX && SFX.playCelebration) SFX.playCelebration();
    helpers.showToast(`⚡ Speed Match: ${arc.matchScore} pts (+${earned} XP)`);
    helpers.updateChrome();
    helpers.render();
  }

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

  function buildAlchemistOptions(card) {
    if (card.type === 'real') {
      return shuffle([card.answer, ...card.wrong.slice(0, 2)]);
    }
    return shuffle([card.trapWord, ...card.wrong.filter((w) => w !== card.trapWord).slice(0, 1), `${card.trapWord}mente`]).slice(0, 3);
  }

  function startAlchemist() {
    const reals = shuffle(ALCHEMIST_CARDS.filter((c) => c.type === 'real')).slice(0, 8);
    const bombs = shuffle(ALCHEMIST_CARDS.filter((c) => c.type === 'bomb')).slice(0, 4);
    arc.alcQueue = shuffle([...reals, ...bombs]);
    arc.alcIdx = 0;
    arc.alcHearts = 3;
    arc.alcScore = 0;
    arc.alcCombo = 0;
    arc.alcMaxCombo = 0;
    arc.alcBombsDefused = 0;
    arc.alcRunning = true;
    arc.alcFinished = false;
    arc.alcAnswered = false;
    arc.alcLastOk = false;
    arc.alcLastMsg = '';
    arc.alcCurrentOpts = buildAlchemistOptions(arc.alcQueue[0]);
  }

  function resetRio() {
    arc.rioIdx = 0;
    arc.rioHearts = 3;
    arc.rioCred = 0;
    arc.rioPicked = null;
    arc.rioComplete = false;
    arc.rioFailed = false;
  }

  /* =========================================================
     GAME 1: WORD ALCHEMIST ARCADE
     ========================================================= */
  function renderAlchemistPanel() {
    const state = Storage.getState();
    const highScore = (state.arcade && state.arcade.alchemistBest) || 0;

    if (!arc.alcRunning && !arc.alcFinished) {
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-gold" style="margin-bottom:10px;">⚗️ High-Speed Cognate &amp; Trap Game · Best Score: ${highScore}</span>
          <h2>Word Alchemist Arcade</h2>
          <p class="section-sub" style="margin:8px auto 18px;max-width:56ch;">
            Transmute English words into authentic Brazilian Portuguese using suffix hacks (<strong>-LY → -MENTE</strong>, <strong>-TION → -ÇÃO</strong>, <strong>-TY → -DADE</strong>, <strong>-IZE → -IZAR</strong>, <strong>-BLE → -VEL</strong>) — but watch out for <strong>💣 False-Friend Bombs</strong> (<em>actually, push, pretend, parents, pasta, lunch</em>) and slam <strong>Defuse Bomb</strong> before they blow your hearts!
          </p>
          <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:22px;">
            <span class="badge badge-green">✅ Real Cognate: +15 × Combo</span>
            <span class="badge badge-coral">💣 Defuse False-Friend Bomb: +25 × Combo</span>
            <span class="badge badge-neutral">❤️❤️❤️ 3 Hearts</span>
          </div>
          <button type="button" class="btn btn-primary" data-arc-action="alc-start" style="min-width:230px;">
            ⚗️ Start Alchemist Run →
          </button>
        </div>
      `;
    }

    if (arc.alcFinished) {
      const survived = arc.alcHearts > 0;
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge ${survived ? 'badge-gold' : 'badge-coral'}">
            ${survived ? '🏆 Alchemist Run Complete!' : '💥 Out of Hearts — Great Practice!'}
          </span>
          <div class="quiz-result-score">${arc.alcScore} pts</div>
          <p class="section-sub" style="margin-bottom:18px;">
            Best Combo: <strong>${arc.alcMaxCombo}x</strong> · Bombs Defused: <strong>💣 ${arc.alcBombsDefused}</strong> · Best Record: <strong>${Math.max(highScore, arc.alcScore)}</strong>
          </p>
          <div class="hero-actions" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-arc-action="alc-start">Play Again ⚗️</button>
            <button type="button" class="btn btn-soft-teal" data-arc-action="tab" data-tab="rio">Try 24 Hours in Rio 🌴</button>
          </div>
        </div>
      `;
    }

    const card = arc.alcQueue[arc.alcIdx];
    const heartsStr = '❤️'.repeat(arc.alcHearts) + '🖤'.repeat(Math.max(0, 3 - arc.alcHearts));
    const mult = Math.min(4, 1 + Math.floor(arc.alcCombo / 2));

    return `
      <div class="quiz-shell">
        <div class="blitz-hud" style="margin-bottom:16px;">
          <div class="blitz-hud-pill is-time" aria-label="${arc.alcHearts} hearts left">${heartsStr}</div>
          <div class="blitz-hud-pill is-score">Score: <strong>${arc.alcScore}</strong></div>
          <div class="blitz-hud-pill is-streak">🔥 Combo: <strong>${arc.alcCombo} (${mult}x)</strong></div>
          <span class="quiz-step-text">Card ${arc.alcIdx + 1}/${arc.alcQueue.length}</span>
        </div>

        <div class="alchemist-stage">
          <span class="badge badge-neutral" style="margin-bottom:8px;">English Input Word — Real Cognate OR False-Friend Bomb?</span>
          <div class="alchemist-word">${esc(card.en)}</div>
        </div>

        <div class="quiz-options" style="margin-top:16px;" role="group" aria-label="Choose Brazilian Portuguese transmutation or defuse bomb">
          ${arc.alcCurrentOpts.map((opt) => {
            let cls = 'quiz-option';
            if (arc.alcAnswered && card.type === 'real' && opt === card.answer) cls += ' is-correct';
            return `
              <button type="button" class="${cls}" lang="pt-BR" data-arc-action="alc-pick" data-val="${esc(opt)}" ${arc.alcAnswered ? 'disabled' : ''}>
                <span>⚗️ ${esc(opt)}</span>
              </button>
            `;
          }).join('')}

          <button type="button" class="quiz-option alchemist-bomb-btn ${arc.alcAnswered && card.type === 'bomb' ? 'is-correct' : ''}" data-arc-action="alc-pick" data-val="__BOMB__" ${arc.alcAnswered ? 'disabled' : ''}>
            <span>💣 FALSE-FRIEND TRAP! Defuse Bomb!</span>
            <small>Don't convert this word!</small>
          </button>
        </div>

        ${arc.alcAnswered ? `
          <div class="quiz-feedback ${arc.alcLastOk ? 'is-correct' : 'is-wrong'}">
            <strong>${esc(arc.alcLastMsg)}</strong>
            <span>${esc(card.tip)}</span>
            <div class="audio-controls" style="margin-top:6px;">
              <button type="button" class="btn-audio" data-action="speak" data-text="${esc(card.type === 'real' ? card.answer : card.realPt)}">
                ${audioSvg()} Hear "${esc(card.type === 'real' ? card.answer : card.realPt)}"
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-arc-action="alc-next">
                ${arc.alcHearts <= 0 || arc.alcIdx + 1 >= arc.alcQueue.length ? 'See Final Score →' : 'Next Word →'}
              </button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* =========================================================
     GAME 2: FIRST 24 HOURS IN RIO (5-SCENE SURVIVAL MISSION)
     ========================================================= */
  function renderRioPanel() {
    const state = Storage.getState();
    const rioWon = Boolean(state.arcade && state.arcade.rioSurvived);

    if (arc.rioComplete) {
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-gold">🏆 Badge Unlocked: Sobrevivente do Rio!</span>
          <h1 style="margin-top:12px;">You Survived Your First 24 Hours in Rio! 🇧🇷</h1>
          <div class="quiz-result-score" style="font-size:2.4rem;">${arc.rioCred} Street Cred</div>
          <p class="section-sub" style="margin-bottom:20px;">
            Hearts remaining: ${'❤️'.repeat(arc.rioHearts)} · Now try toggling <strong>🙈 Portuguese Only (Hard Mode)</strong> for real-world immersion!
          </p>
          <div class="hero-actions" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-arc-action="rio-restart-hard">Play Again (Hard Mode — No English) 🌴</button>
            <button type="button" class="btn btn-secondary" data-arc-action="rio-restart">Replay Standard</button>
          </div>
        </div>
      `;
    }

    if (arc.rioFailed) {
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-coral">🖤 Out of Hearts in Rio!</span>
          <h2 style="margin-top:10px;">Tranquilo! Every mistake makes your Portuguese sharper.</h2>
          <p class="section-sub" style="margin:8px 0 20px;">Jump right back into Scene 1 — you'll breeze past the traps this time!</p>
          <button type="button" class="btn btn-primary" data-arc-action="rio-restart">Restart 24 Hours in Rio 🌴</button>
        </div>
      `;
    }

    const ch = RIO_CHAPTERS[arc.rioIdx];
    const heartsStr = '❤️'.repeat(arc.rioHearts) + '🖤'.repeat(Math.max(0, 3 - arc.rioHearts));
    const chosenObj = arc.rioPicked !== null ? ch.choices[arc.rioPicked] : null;

    return `
      <div class="quiz-shell">
        <div class="blitz-hud" style="margin-bottom:14px;">
          <div class="blitz-hud-pill is-time" aria-label="${arc.rioHearts} hearts remaining">${heartsStr}</div>
          <div class="blitz-hud-pill is-score">🇧🇷 Street Cred: <strong>${arc.rioCred}</strong></div>
          <span class="badge ${rioWon ? 'badge-green' : 'badge-teal'}">Scene ${ch.num}/${RIO_CHAPTERS.length}${rioWon ? ' · 🏆 Survivor' : ''}</span>
          <button type="button" class="toggle-chip" data-arc-action="rio-toggle-hard" aria-pressed="${arc.rioHardMode ? 'true' : 'false'}">
            ${arc.rioHardMode ? '🙈 Hard Mode (PT Only)' : '👁 English Hints On'}
          </button>
        </div>

        <div class="rio-scene-card">
          <div class="rio-scene-loc">${esc(ch.location)}</div>
          <h2 style="margin:4px 0 12px;font-size:1.3rem;">${ch.icon} ${esc(ch.title)}</h2>

          <div class="chat-bubble role-them" style="max-width:100%;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
              <span class="chat-speaker">${esc(ch.speaker)}</span>
              <div class="audio-controls">
                <button type="button" class="btn-audio" style="min-height:36px;padding:4px 10px;font-size:0.8rem;" data-action="speak" data-text="${esc(ch.npcPt)}">${audioSvg()} Hear</button>
                <button type="button" class="btn-audio btn-audio-slow" style="min-height:36px;padding:4px 9px;font-size:0.8rem;" data-action="speak-slow" data-text="${esc(ch.npcPt)}">🐢</button>
              </div>
            </div>
            <div class="chat-pt" lang="pt-BR">“${esc(ch.npcPt)}”</div>
            ${!arc.rioHardMode ? `<div class="chat-en">${esc(ch.npcEn)}</div>` : ''}
          </div>
        </div>

        <div style="font-weight:800;margin:16px 0 10px;color:var(--ink-muted);">Choose your Brazilian response:</div>
        <div class="quiz-options" role="group" aria-label="Choose your Rio survival reply">
          ${ch.choices.map((opt, idx) => {
            let cls = 'quiz-option';
            if (arc.rioPicked !== null) {
              if (opt.ok) cls += ' is-correct';
              else if (idx === arc.rioPicked) cls += ' is-wrong';
            }
            return `
              <button type="button" class="${cls}" data-arc-action="rio-pick" data-idx="${idx}" ${arc.rioPicked !== null ? 'disabled' : ''}>
                <div>
                  <div lang="pt-BR">${esc(opt.pt)}</div>
                  ${!arc.rioHardMode ? `<div style="font-size:0.82rem;font-weight:600;color:var(--ink-muted);margin-top:2px;">${esc(opt.en)}</div>` : ''}
                </div>
              </button>
            `;
          }).join('')}
        </div>

        ${chosenObj ? `
          <div class="quiz-feedback ${chosenObj.ok ? 'is-correct' : 'is-wrong'}">
            <strong>${chosenObj.ok ? '✓ Mandou bem! (You nailed it!)' : '💔 Lost 1 Heart!'}</strong>
            <span>${esc(chosenObj.feedback)}</span>
            ${chosenObj.ok && chosenObj.replyPt ? `<div style="margin-top:4px;font-weight:700;" lang="pt-BR">${esc(ch.speaker)}: “${esc(chosenObj.replyPt)}”</div>` : ''}
            <div class="audio-controls" style="margin-top:8px;">
              ${chosenObj.ok && chosenObj.replyPt ? `<button type="button" class="btn-audio" data-action="speak" data-text="${esc(chosenObj.replyPt)}">${audioSvg()} Hear Reaction</button>` : ''}
              <button type="button" class="btn btn-primary btn-sm" data-arc-action="rio-next">
                ${chosenObj.ok ? (arc.rioIdx + 1 < RIO_CHAPTERS.length ? `Continue to Scene ${arc.rioIdx + 2} →` : 'Claim Rio Survivor Badge 🏆') : 'Try Scene Again ↺'}
              </button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* =========================================================
     GAME 3: 60-SECOND SPEED MATCH ARENA
     ========================================================= */
  function renderMatchPanel() {
    const best = (Storage.getState().arcade && Storage.getState().arcade.matchBest) || 0;

    if (!arc.matchRunning && !arc.matchFinished) {
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-teal" style="margin-bottom:10px;">⚡ Tap-to-Match Pair Clear · Best Score: ${best}</span>
          <h2>Speed Match Arena (60 Seconds)</h2>
          <p class="section-sub" style="margin:8px auto 20px;max-width:54ch;">
            Tap a Brazilian Portuguese tile on the left and its English meaning on the right to blast pairs off the board! Clear 5 pairs to load a fresh board (+30 bonus) and build massive combo multipliers!
          </p>
          <button type="button" class="btn btn-primary" data-arc-action="match-start" style="min-width:220px;">
            ⚡ Start 60s Speed Match →
          </button>
        </div>
      `;
    }

    if (arc.matchFinished) {
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-gold">⚡ Speed Match Complete!</span>
          <div class="quiz-result-score">${arc.matchScore} pts</div>
          <p class="section-sub" style="margin-bottom:18px;">
            Boards Cleared: <strong>${arc.matchBoardsCleared}</strong> · Personal Best: <strong>${Math.max(best, arc.matchScore)} pts</strong>
          </p>
          <div class="hero-actions" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-arc-action="match-start">Beat Your Score ⚡</button>
            <button type="button" class="btn btn-soft-teal" data-arc-action="tab" data-tab="alchemist">Try Word Alchemist ⚗️</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="quiz-shell">
        <div class="blitz-hud" style="margin-bottom:16px;">
          <div class="blitz-hud-pill is-time">⏱ <strong id="match-timer-val">${arc.matchSeconds}s</strong></div>
          <div class="blitz-hud-pill is-score">Score: <strong>${arc.matchScore}</strong></div>
          <div class="blitz-hud-pill is-streak">🔥 Combo: <strong>${arc.matchCombo}</strong></div>
          <button type="button" class="btn btn-secondary btn-sm" data-arc-action="match-stop">Finish</button>
        </div>

        <div class="match-grid">
          <div class="match-col" role="group" aria-label="Brazilian Portuguese tiles">
            ${arc.matchLeft.map((item) => {
              const cleared = Boolean(arc.matchCleared[item.id]);
              const selected = arc.matchSelLeft === item.id;
              const wrong = arc.matchWrongPair && arc.matchWrongPair.left === item.id;
              return `
                <button
                  type="button"
                  class="match-tile ${cleared ? 'is-cleared' : ''} ${selected ? 'is-selected' : ''} ${wrong ? 'is-wrong' : ''}"
                  lang="pt-BR"
                  data-arc-action="match-left"
                  data-id="${esc(item.id)}"
                  ${cleared ? 'disabled' : ''}
                >${esc(item.pt)}</button>
              `;
            }).join('')}
          </div>

          <div class="match-col" role="group" aria-label="English meaning tiles">
            ${arc.matchRight.map((item) => {
              const cleared = Boolean(arc.matchCleared[item.id]);
              const selected = arc.matchSelRight === item.id;
              const wrong = arc.matchWrongPair && arc.matchWrongPair.right === item.id;
              return `
                <button
                  type="button"
                  class="match-tile ${cleared ? 'is-cleared' : ''} ${selected ? 'is-selected' : ''} ${wrong ? 'is-wrong' : ''}"
                  data-arc-action="match-right"
                  data-id="${esc(item.id)}"
                  ${cleared ? 'disabled' : ''}
                >${esc(item.en)}</button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================
     TAB 4: BRAZILIAN FLUENCY RANKS & UNLOCKABLE BADGES
     ========================================================= */
  function renderBadgesPanel() {
    const state = Storage.getState();
    const xp = state.xp || 0;
    const arcade = state.arcade || {};
    const thinkDone = Object.keys(state.thinkCompleted || {}).length;
    const hwDone = Object.keys(state.homeworkSolved || {}).length;

    const ranks = [
      { minXp: 0, title: 'Turista em Copacabana', icon: '🩴', desc: 'First hellos, padaria basics & cognate sparks' },
      { minXp: 100, title: 'Amigo da Padaria', icon: '☕', desc: 'Ordering confidently & crushing Ser vs. Estar' },
      { minXp: 250, title: 'Carioca em Treinamento', icon: '🌴', desc: 'Using a gente, Street Brazil & -MENTE hacks' },
      { minXp: 500, title: 'Mestre dos Atalhos', icon: '⚡', desc: 'Generating hundreds of Brazilian sentences fast' },
      { minXp: 1000, title: 'Fluente no Brasil!', icon: '🏆', desc: 'Conversational rhythm across past, present & future' }
    ];
    let currentRank = ranks[0];
    let nextRank = ranks[1];
    for (let i = 0; i < ranks.length; i += 1) {
      if (xp >= ranks[i].minXp) {
        currentRank = ranks[i];
        nextRank = ranks[i + 1] || null;
      }
    }
    const rankPct = nextRank
      ? Math.min(100, Math.round(((xp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) * 100))
      : 100;

    const badges = [
      { icon: '🧠', title: 'Think-in-PT Initiate', desc: 'Complete 1 Guided Think in PT track', unlocked: thinkDone >= 1 },
      { icon: '🎓', title: 'Language Hacker', desc: 'Complete 3+ Guided Think in PT tracks', unlocked: thinkDone >= 3 },
      { icon: '⚗️', title: 'Word Alchemist', desc: 'Score 100+ pts in Word Alchemist Arcade', unlocked: (arcade.alchemistBest || 0) >= 100 },
      { icon: '💣', title: 'Bomb Squad', desc: 'Defuse 3+ False-Friend Bombs', unlocked: (arcade.bombsDefusedTotal || 0) >= 3 },
      { icon: '🌴', title: 'Sobrevivente do Rio', desc: 'Survive all 5 scenes of 24 Hours in Rio', unlocked: Boolean(arcade.rioSurvived) },
      { icon: '⚡', title: 'Lightning Matcher', desc: 'Score 120+ pts in 60s Speed Match', unlocked: (arcade.matchBest || 0) >= 120 },
      { icon: '📝', title: 'Tutor Star Student', desc: 'Solve 10+ personal tutor homework items', unlocked: hwDone >= 10 },
      { icon: '🔥', title: 'Unstoppable Streak', desc: 'Reach a 3-day active study streak', unlocked: (state.streak || 0) >= 3 }
    ];

    return `
      <section class="grammar-card" style="margin-bottom:20px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="badge badge-gold">Current Brazilian Rank</span>
            <h2 style="margin-top:6px;">${currentRank.icon} ${esc(currentRank.title)}</h2>
            <p class="section-sub">${esc(currentRank.desc)}</p>
          </div>
          <div style="text-align:right;">
            <strong style="font-size:1.35rem;color:var(--green-ink);">${xp} XP</strong>
            <div style="font-size:0.82rem;color:var(--ink-muted);">${nextRank ? `${nextRank.minXp - xp} XP to ${nextRank.title}` : 'Max Rank Reached!'}</div>
          </div>
        </div>
        <div class="quiz-track" style="height:12px;">
          <div class="quiz-fill" style="width:${rankPct}%"></div>
        </div>
      </section>

      <div class="units-grid">
        ${badges.map((b) => `
          <article class="unit-card" style="${b.unlocked ? 'border-color:rgba(11,110,70,0.4);background:linear-gradient(180deg,#FFFFFF 0%,#F3FBF6 100%);' : 'opacity:0.75;'}">
            <div class="unit-card-top">
              <div class="unit-icon" aria-hidden="true">${b.icon}</div>
              <span class="badge ${b.unlocked ? 'badge-green' : 'badge-neutral'}">${b.unlocked ? '✓ Unlocked' : 'Locked'}</span>
            </div>
            <div>
              <h3 class="unit-title">${esc(b.title)}</h3>
              <p class="unit-desc">${esc(b.desc)}</p>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* =========================================================
     MASTER VIEW: GAMIFY ARCADE
     ========================================================= */
  function renderArcadeView() {
    const tabs = [
      { id: 'alchemist', label: '⚗️ Word Alchemist' },
      { id: 'match', label: '⚡ 60s Speed Match' },
      { id: 'rio', label: '🌴 24 Hours in Rio' },
      { id: 'badges', label: '🏆 Ranks & Badges' },
      { id: 'forge', label: '🔤 500-Word Live Converter' }
    ];

    let panel = '';
    if (arc.tab === 'alchemist') panel = renderAlchemistPanel();
    else if (arc.tab === 'match') panel = renderMatchPanel();
    else if (arc.tab === 'rio') panel = renderRioPanel();
    else if (arc.tab === 'badges') panel = renderBadgesPanel();
    else if (arc.tab === 'forge') {
      panel =
        FB.FastTrackUI && typeof FB.FastTrackUI.renderHacksPanel === 'function'
          ? FB.FastTrackUI.renderHacksPanel()
          : `<div class="grammar-card"><p>Open Fast-Track → 500-Word Hacks to use the live converter.</p></div>`;
    }

    return `
      <div class="section-header">
        <div>
          <span class="badge badge-gold" style="margin-bottom:6px;">🎮 Gamified Brazilian Portuguese · Fun That Actually Wires Fluency</span>
          <h1>Gamify Arena</h1>
          <p class="section-sub">Mutate English into 500 Brazilian words while dodging False-Friend Bombs, race 60s Speed Match boards, survive 24 Hours in Rio, and climb Brazilian Fluency Ranks!</p>
        </div>
      </div>

      <div class="hw-subnav" role="tablist" aria-label="Gamify arena modes">
        ${tabs.map((t) => `
          <button type="button" role="tab" class="verb-tab ${arc.tab === t.id ? 'is-active' : ''}" aria-selected="${arc.tab === t.id ? 'true' : 'false'}" data-arc-action="tab" data-tab="${t.id}">
            ${esc(t.label)}
          </button>
        `).join('')}
      </div>

      ${panel}
    `;
  }

  function openTab(tabName) {
    if (tabName) arc.tab = tabName;
  }

  function handleClick(btn, helpers) {
    const act = btn.dataset.arcAction;
    if (!act) return false;
    const { render, updateChrome, showToast } = helpers;

    if (act === 'tab') {
      stopMatchTimer();
      arc.tab = btn.dataset.tab || 'alchemist';
      render();
      return true;
    }

    // Speed Match handlers
    if (act === 'match-start') {
      startMatchArena(helpers);
      return true;
    }

    if (act === 'match-stop') {
      finishMatchArena(helpers);
      return true;
    }

    if ((act === 'match-left' || act === 'match-right') && arc.matchRunning) {
      const id = btn.dataset.id;
      arc.matchWrongPair = null;
      if (act === 'match-left') {
        arc.matchSelLeft = id;
        const leftObj = arc.matchLeft.find((x) => x.id === id);
        if (leftObj) Audio.speak(leftObj.pt);
      } else {
        arc.matchSelRight = id;
      }

      if (arc.matchSelLeft && arc.matchSelRight) {
        if (arc.matchSelLeft === arc.matchSelRight) {
          arc.matchCleared[arc.matchSelLeft] = true;
          arc.matchCombo += 1;
          const mult = Math.min(4, 1 + Math.floor(arc.matchCombo / 3));
          arc.matchScore += 10 * mult;
          if (SFX && (arc.matchCombo >= 3 && SFX.playCombo ? SFX.playCombo() : SFX.playCorrect && SFX.playCorrect())) {
            // played
          }
          arc.matchSelLeft = null;
          arc.matchSelRight = null;
          if (Object.keys(arc.matchCleared).length >= arc.matchLeft.length) {
            arc.matchBoardsCleared += 1;
            arc.matchScore += 30;
            loadNextMatchBoard();
          }
        } else {
          arc.matchCombo = 0;
          arc.matchWrongPair = { left: arc.matchSelLeft, right: arc.matchSelRight };
          if (SFX && SFX.playWrong) SFX.playWrong();
          arc.matchSelLeft = null;
          arc.matchSelRight = null;
        }
      }
      render();
      return true;
    }

    if (act === 'alc-start') {
      startAlchemist();
      render();
      return true;
    }

    if (act === 'alc-pick' && arc.alcRunning && !arc.alcAnswered) {
      const card = arc.alcQueue[arc.alcIdx];
      const val = btn.dataset.val;
      const mult = Math.min(4, 1 + Math.floor(arc.alcCombo / 2));
      let ok = false;

      if (card.type === 'bomb') {
        ok = val === '__BOMB__';
        if (ok) {
          arc.alcBombsDefused += 1;
          arc.alcCombo += 1;
          arc.alcMaxCombo = Math.max(arc.alcMaxCombo, arc.alcCombo);
          arc.alcScore += 25 * mult;
          arc.alcLastMsg = `💣 BOMB DEFUSED! +${25 * mult} pts (Real pt-BR: "${card.realPt}")`;
          Audio.speak(card.realPt);
        } else {
          arc.alcHearts = Math.max(0, arc.alcHearts - 1);
          arc.alcCombo = 0;
          arc.alcLastMsg = `💥 BOOM! "${card.trapWord}" is a False Friend — lost 1 heart!`;
        }
      } else {
        ok = val === card.answer;
        if (ok) {
          arc.alcCombo += 1;
          arc.alcMaxCombo = Math.max(arc.alcMaxCombo, arc.alcCombo);
          arc.alcScore += 15 * mult;
          arc.alcLastMsg = `✓ ${card.rule}: "${card.answer}"! +${15 * mult} pts`;
          Audio.speak(card.answer);
        } else {
          arc.alcHearts = Math.max(0, arc.alcHearts - 1);
          arc.alcCombo = 0;
          arc.alcLastMsg = val === '__BOMB__'
            ? `Not a bomb! "${card.en}" really converts to "${card.answer}"!`
            : `Not quite — "${card.en}" converts via ${card.rule} to "${card.answer}"!`;
          Audio.speak(card.answer);
        }
      }

      arc.alcAnswered = true;
      arc.alcLastOk = ok;
      if (ok) {
        if (SFX && (arc.alcCombo >= 3 && SFX.playCombo ? SFX.playCombo() : SFX.playCorrect && SFX.playCorrect())) {
          // played
        }
      } else if (SFX && SFX.playWrong) {
        SFX.playWrong();
      }
      render();
      return true;
    }

    if (act === 'alc-next') {
      if (arc.alcHearts <= 0 || arc.alcIdx + 1 >= arc.alcQueue.length) {
        arc.alcRunning = false;
        arc.alcFinished = true;
        if (typeof Storage.recordArcadeScore === 'function') {
          Storage.recordArcadeScore('alchemistBest', arc.alcScore, 20, arc.alcBombsDefused);
        } else {
          Storage.addXp(20);
        }
        if (typeof Storage.completeQuestStep === 'function') Storage.completeQuestStep('drill');
        if (SFX && SFX.playCelebration) SFX.playCelebration();
        showToast(`Alchemist Run complete! Score: ${arc.alcScore} (+20 XP)`);
        updateChrome();
      } else {
        arc.alcIdx += 1;
        arc.alcAnswered = false;
        arc.alcCurrentOpts = buildAlchemistOptions(arc.alcQueue[arc.alcIdx]);
      }
      render();
      return true;
    }

    // Rio Survival handlers
    if (act === 'rio-toggle-hard') {
      arc.rioHardMode = !arc.rioHardMode;
      render();
      return true;
    }

    if (act === 'rio-restart' || act === 'rio-restart-hard') {
      resetRio();
      if (act === 'rio-restart-hard') arc.rioHardMode = true;
      render();
      return true;
    }

    if (act === 'rio-pick' && arc.rioPicked === null) {
      const ch = RIO_CHAPTERS[arc.rioIdx];
      const idx = Number(btn.dataset.idx);
      const chosen = ch.choices[idx];
      arc.rioPicked = idx;
      if (chosen && chosen.ok) {
        arc.rioCred += arc.rioHardMode ? 35 : 20;
        if (SFX && SFX.playCorrect) SFX.playCorrect();
        Audio.speak(chosen.replyPt || chosen.pt);
      } else {
        arc.rioHearts = Math.max(0, arc.rioHearts - 1);
        if (SFX && SFX.playWrong) SFX.playWrong();
        if (arc.rioHearts <= 0) {
          arc.rioFailed = true;
        }
      }
      render();
      return true;
    }

    if (act === 'rio-next') {
      const ch = RIO_CHAPTERS[arc.rioIdx];
      const chosen = arc.rioPicked !== null ? ch.choices[arc.rioPicked] : null;
      if (chosen && chosen.ok) {
        if (arc.rioIdx + 1 < RIO_CHAPTERS.length) {
          arc.rioIdx += 1;
          arc.rioPicked = null;
          const nextCh = RIO_CHAPTERS[arc.rioIdx];
          if (nextCh) Audio.speak(nextCh.npcPt);
        } else {
          arc.rioComplete = true;
          if (typeof Storage.recordRioSurvived === 'function') {
            Storage.recordRioSurvived();
          } else {
            Storage.addXp(35);
          }
          if (typeof Storage.completeQuestStep === 'function') Storage.completeQuestStep('speak');
          if (SFX && SFX.playCelebration) SFX.playCelebration();
          showToast('🏆 Sobrevivente do Rio! +35 XP');
          updateChrome();
        }
      } else {
        arc.rioPicked = null;
      }
      render();
      return true;
    }

    return false;
  }

  FB.ArcadeUI = {
    renderArcadeView,
    handleClick,
    openTab,
    stopTimers: stopMatchTimer
  };
})(window);
