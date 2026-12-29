(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  // 1. REGULAR PRESENT TENSE (-AR / -ER / -IR) — Unlocks hundreds of verbs!
  const REGULAR_VERB_GROUPS = [
    {
      ending: '-AR',
      color: 'green',
      model: 'falar (to speak)',
      moreVerbs: 'morar (live), gostar (like), trabalhar (work), estudar (study), jogar (play), viajar (travel), precisar (need)',
      rows: [
        { pronoun: 'Eu', suffix: '-o', form: 'falo', ex: 'Eu jogo basquete.' },
        { pronoun: 'Você / Ele / Ela / A gente', suffix: '-a', form: 'fala', ex: 'Ela estuda português.' },
        { pronoun: 'Nós', suffix: '-amos', form: 'falamos', ex: 'Nós moramos aqui.' },
        { pronoun: 'Vocês / Eles / Elas', suffix: '-am', form: 'falam', ex: 'Eles trabalham no escritório.' }
      ]
    },
    {
      ending: '-ER',
      color: 'teal',
      model: 'comer (to eat)',
      moreVerbs: 'beber (drink), aprender (learn), entender (understand), viver (live), escrever (write), responder (answer)',
      rows: [
        { pronoun: 'Eu', suffix: '-o', form: 'como', ex: 'Eu como pão de queijo.' },
        { pronoun: 'Você / Ele / Ela / A gente', suffix: '-e', form: 'come', ex: 'A gente bebe café com leite.' },
        { pronoun: 'Nós', suffix: '-emos', form: 'comemos', ex: 'Nós aprendemos rápido!' },
        { pronoun: 'Vocês / Eles / Elas', suffix: '-em', form: 'comem', ex: 'Eles bebem suco de laranja.' }
      ]
    },
    {
      ending: '-IR',
      color: 'amber',
      model: 'abrir (to open)',
      moreVerbs: 'partir (leave), assistir (watch), decidir (decide), dividir (share), discutir (discuss)',
      rows: [
        { pronoun: 'Eu', suffix: '-o', form: 'abro', ex: 'Eu abro a janela.' },
        { pronoun: 'Você / Ele / Ela / A gente', suffix: '-e', form: 'abre', ex: 'Ela assiste a filmes brasileiros.' },
        { pronoun: 'Nós', suffix: '-imos', form: 'abrimos', ex: 'Nós decidimos hoje.' },
        { pronoun: 'Vocês / Eles / Elas', suffix: '-em', form: 'abrem', ex: 'Eles dividem o bolo.' }
      ]
    }
  ];

  const REGULAR_VERB_DRILL = [
    { prompt: 'Eu ___ basquete. (jogar)', en: 'I play basketball.', answer: 'jogo', options: ['jogo', 'joga', 'jogamos', 'jogam'], why: '-AR verb + Eu → drop -ar, add -o → jogo!' },
    { prompt: 'Nós ___ pão de queijo no café da manhã. (comer)', en: 'We eat cheese bread for breakfast.', answer: 'comemos', options: ['como', 'come', 'comemos', 'comem'], why: '-ER verb + Nós → drop -er, add -emos → comemos!' },
    { prompt: 'Ela ___ café com leite. (beber)', en: 'She drinks coffee with milk.', answer: 'bebe', options: ['bebo', 'bebe', 'bebemos', 'bebem'], why: '-ER verb + Ela → drop -er, add -e → bebe!' },
    { prompt: 'A gente ___ português toda semana. (estudar)', en: 'We study Portuguese every week.', answer: 'estuda', options: ['estudo', 'estuda', 'estudamos', 'estudam'], why: '"A gente" ALWAYS uses the singular você/ele form (-a for -AR verbs) → estuda!' },
    { prompt: 'Eles ___ na Inglaterra. (morar)', en: 'They live in England.', answer: 'moram', options: ['moro', 'mora', 'moramos', 'moram'], why: '-AR verb + Eles → drop -ar, add -am → moram!' },
    { prompt: 'Você ___ de frutas e iogurte? (gostar)', en: 'Do you like fruits and yogurt?', answer: 'gosta', options: ['gosto', 'gosta', 'gostamos', 'gostam'], why: '-AR verb + Você → drop -ar, add -a → gosta!' },
    { prompt: 'Eu ___ português muito rápido! (aprender)', en: 'I learn Portuguese very fast!', answer: 'aprendo', options: ['aprendo', 'aprende', 'aprendemos', 'aprendem'], why: '-ER verb + Eu → drop -er, add -o → aprendo!' },
    { prompt: 'Nós ___ a porta da padaria. (abrir)', en: 'We open the bakery door.', answer: 'abrimos', options: ['abro', 'abre', 'abrimos', 'abrem'], why: '-IR verb + Nós → drop -ir, add -imos → abrimos!' },
    { prompt: 'Elas ___ o café da tarde. (dividir)', en: 'They share the afternoon snack.', answer: 'dividem', options: ['divido', 'divide', 'dividimos', 'dividem'], why: '-IR verb + Elas → drop -ir, add -em → dividem!' },
    { prompt: 'Eu ___ no escritório hoje. (trabalhar)', en: 'I work at the office today.', answer: 'trabalho', options: ['trabalho', 'trabalha', 'trabalhamos', 'trabalham'], why: '-AR verb + Eu → drop -ar, add -o → trabalho!' }
  ];

  // 2. POSSESSIVES (meu/minha, nosso/nossa, dele/dela — Directly from your homework!)
  const POSSESSIVE_TABLE = [
    { owner: 'My (Eu)', masc: 'meu / meus', fem: 'minha / minhas', ex: 'O meu nome · Minha melhor amiga · A minha bolsa' },
    { owner: 'Your (Você)', masc: 'seu / seus', fem: 'sua / suas', ex: 'Qual é o seu nome? · Tiffany e Kelly são suas irmãs.' },
    { owner: 'His (Ele) — BR favorite!', masc: '… dele', fem: '… dele', ex: 'O carro dele · A irmã dele (always goes AFTER the noun!)' },
    { owner: 'Her (Ela) — BR favorite!', masc: '… dela', fem: '… dela', ex: 'O nome dela é Teresa · A casa dela é grande.' },
    { owner: 'Our (Nós)', masc: 'nosso / nossos', fem: 'nossa / nossas', ex: 'A nossa casa é grande · Nosso professor é legal.' },
    { owner: 'Their (Eles / Elas)', masc: '… deles / delas', fem: '… deles / delas', ex: 'O cachorro deles · A amiga delas.' }
  ];

  const POSSESSIVE_DRILL = [
    { prompt: 'Ela é ___ melhor amiga.', en: 'She is my best friend.', answer: 'minha', options: ['meu', 'minha', 'meus', 'minhas'], why: '"amiga" is feminine singular → minha (matches the thing owned, not the speaker!).' },
    { prompt: '___ nome é Lucas.', en: 'My name is Lucas.', answer: 'Meu', options: ['Meu', 'Minha', 'Meus', 'Minhas'], why: '"nome" is masculine singular (o nome) → Meu!' },
    { prompt: 'A ___ casa é grande.', en: 'Our house is big.', answer: 'nossa', options: ['nosso', 'nossa', 'nossos', 'nossas'], why: '"casa" is feminine singular (a casa) → nossa!' },
    { prompt: 'O nome ___ é Teresa.', en: 'Her name is Teresa.', answer: 'dela', options: ['dele', 'dela', 'deles', 'seu'], why: 'In Brazil, "her" = "dela" placed after the noun (de + ela = dela).' },
    { prompt: 'Tiffany e Kelly são ___ irmãs.', en: 'Tiffany and Kelly are your sisters.', answer: 'suas', options: ['seu', 'sua', 'seus', 'suas'], why: '"irmãs" is feminine plural → suas!' },
    { prompt: 'Esta é a ___ bolsa.', en: 'This is my bag.', answer: 'minha', options: ['meu', 'minha', 'nosso', 'dele'], why: '"bolsa" is feminine singular (a bolsa) → minha!' },
    { prompt: 'O carro ___ é muito rápido. (Pedro)', en: 'His car is very fast.', answer: 'dele', options: ['dele', 'dela', 'deles', 'minha'], why: 'Pedro = male owner → "his" = dele (after the noun: o carro dele).' },
    { prompt: '___ amigos são muito legais.', en: 'My friends are very nice.', answer: 'Meus', options: ['Meu', 'Minha', 'Meus', 'Minhas'], why: '"amigos" is masculine/mixed plural → Meus!' }
  ];

  // 3. CONTRACTIONS & PREPOSITIONS DRILL (no / na / do / da / pro / pra / em casa!)
  const CONTRACTION_DRILL = [
    { prompt: 'Nós estamos ___ museu.', en: 'We are in the museum. (em + o)', answer: 'no', options: ['no', 'na', 'do', 'em'], why: '"o museu" is masculine → em + o = no museu!' },
    { prompt: 'Eu estou ___ Espanha.', en: 'I am in Spain. (em + a)', answer: 'na', options: ['no', 'na', 'da', 'em'], why: '"a Espanha" is feminine → em + a = na Espanha (currently IN Spain).' },
    { prompt: 'Camila é ___ Espanha.', en: 'Camila is from Spain. (de + a)', answer: 'da', options: ['na', 'do', 'da', 'em'], why: '"from" = de + a = da Espanha!' },
    { prompt: 'Eu estou ___ casa agora.', en: 'I am at home right now.', answer: 'em', options: ['em', 'na', 'no', 'da'], why: 'Classic exception! "At home" takes NO article → "em casa" (never "na casa" unless you mean a specific house like "na casa da Ana").' },
    { prompt: 'O cachorro está embaixo ___ mesa.', en: 'The dog is under the table. (de + a)', answer: 'da', options: ['do', 'da', 'na', 'no'], why: '"a mesa" is feminine → embaixo de + a = embaixo da mesa!' },
    { prompt: 'Minha tutora é ___ Brasil.', en: 'My tutor is from Brazil. (de + o)', answer: 'do', options: ['no', 'do', 'da', 'pro'], why: '"o Brasil" is masculine → de + o = do Brasil!' },
    { prompt: 'Anna está ___ Aeroporto.', en: 'Anna is at the airport. (em + o)', answer: 'no', options: ['no', 'na', 'do', 'em'], why: '"o aeroporto" is masculine → em + o = no Aeroporto!' },
    { prompt: 'Eu estou ___ Inglaterra.', en: 'I am in England. (em + a)', answer: 'na', options: ['no', 'na', 'da', 'em'], why: '"a Inglaterra" is feminine → em + a = na Inglaterra!' },
    { prompt: 'Hoje a gente vai ___ praia! (spoken BR)', en: 'Today we are going to the beach! (para + a)', answer: 'pra', options: ['pro', 'pra', 'da', 'no'], why: 'Spoken Brazilian Portuguese contracts "para + a" into "pra" (and "para + o" into "pro")!' },
    { prompt: 'Café ___ manhã e café ___ tarde.', en: 'Breakfast and afternoon snack. (de + a)', answer: 'da', options: ['do', 'da', 'na', 'no'], why: 'Both "a manhã" and "a tarde" are feminine → de + a = da!' }
  ];

  // 4. QUESTION WORDS (Ask your tutor questions IN Portuguese!)
  const QUESTION_WORDS = [
    { pt: 'O que / O quê?', en: 'What?', phonetic: 'oo kee', exPt: 'O que significa essa palavra?', exEn: 'What does this word mean?' },
    { pt: 'Quem?', en: 'Who?', phonetic: 'kayng', exPt: 'Quem é sua professora?', exEn: 'Who is your teacher?' },
    { pt: 'Onde?', en: 'Where?', phonetic: 'OHN-jee', exPt: 'Onde fica o banheiro?', exEn: 'Where is the bathroom?' },
    { pt: 'Quando?', en: 'When?', phonetic: 'KWAHN-doo', exPt: 'Quando é a próxima aula?', exEn: 'When is the next class?' },
    { pt: 'Como?', en: 'How?', phonetic: 'KOH-moo', exPt: 'Como se diz "butter" em português?', exEn: 'How do you say "butter" in Portuguese?' },
    { pt: 'Qual / Quais?', en: 'Which? / What (is)?', phonetic: 'kwow / kwys', exPt: 'Qual é a diferença entre ser e estar?', exEn: 'What is the difference between ser and estar?' },
    { pt: 'Quanto(s) / Quanta(s)?', en: 'How much / How many?', phonetic: 'KWAHN-too', exPt: 'Quanto custa esse pão de queijo?', exEn: 'How much does this cheese bread cost?' },
    { pt: 'Por que / Por quê?', en: 'Why? (Reply: Porque = Because)', phonetic: 'pohr kee', exPt: 'Por que a gente usa "estar" aqui?', exEn: 'Why do we use "estar" here?' }
  ];

  const QUESTION_DRILL = [
    { prompt: '___ se diz "toast" em português?', en: 'How do you say "toast" in Portuguese?', answer: 'Como', options: ['Como', 'Onde', 'Quem', 'Quando'], why: '"Como" = How! Magic question to ask your tutor in class.' },
    { prompt: '___ fica o cinema?', en: 'Where is the movie theater?', answer: 'Onde', options: ['Onde', 'Quando', 'Qual', 'Quem'], why: '"Onde" = Where!' },
    { prompt: '___ é o seu nome?', en: 'What is your name?', answer: 'Qual', options: ['Qual', 'Quem', 'Onde', 'Quanto'], why: 'Portuguese uses "Qual é" (not "O que é") for names, numbers, and choices!' },
    { prompt: '___ você gostaria de comer agora?', en: 'What would you like to eat now?', answer: 'O que', options: ['O que', 'Quem', 'Onde', 'Como'], why: '"O que" = What! Exact question from your food homework.' },
    { prompt: '___ custa um cafezinho?', en: 'How much does a small coffee cost?', answer: 'Quanto', options: ['Quanto', 'Quando', 'Qual', 'Quem'], why: '"Quanto" = How much! (Careful: "Quando" with a D = When.)' },
    { prompt: '___ é a nossa próxima aula?', en: 'When is our next class?', answer: 'Quando', options: ['Quando', 'Quanto', 'Onde', 'Como'], why: '"Quando" = When!' },
    { prompt: '___ usa "estou" e não "sou" aqui?', en: 'Why do we use "estou" and not "sou" here?', answer: 'Por que', options: ['Por que', 'Porque', 'Quem', 'Qual'], why: 'Two words ("Por que") asks "Why?" — one word ("Porque") answers "Because!"' },
    { prompt: '___ está no museu com você?', en: 'Who is at the museum with you?', answer: 'Quem', options: ['Quem', 'Qual', 'Onde', 'Como'], why: '"Quem" = Who!' }
  ];

  // 5. STREET BRAZIL vs TEXTBOOK (Real Spoken Brazilian Cadence!)
  const STREET_BRAZIL_MAP = {
    'gr-2': 'Tudo joia? / Beleza?',
    'gr-4': 'Dia! (super casual)',
    'gr-8': 'Valeu! / Brigado!',
    'gr-9': 'Valeu! / Brigada!',
    'gr-10': 'Imagina! / Que isso!',
    'in-6': 'Cê fala inglês?',
    'tr-9': 'Tô perdido(a)',
    'vb-4': 'A gente vai dar um rolê',
    'vb-6': 'Tô cansado(a)',
    'vb-8': 'Bora!',
    'hws-1': 'Tô com fome',
    'hws-2': 'Tô com sede',
    'hws-3': 'Tô com calor / Tô morrendo de frio',
    'hws-4': 'Tô com sono'
  };

  const STREET_BRAZIL_GUIDE = [
    { textbook: 'Eu estou cansado', street: 'Tô cansado', en: "I'm tired", tip: 'Brazilians drop "es-" on estar almost constantly in speech: estou→tô, está→tá, estamos→tamo, estão→tão!' },
    { textbook: 'Você está bem?', street: 'Cê tá bem?', en: 'Are you good?', tip: '"Você" often shortens to "cê" in casual spoken Brazilian Portuguese.' },
    { textbook: 'Vou para o Rio / para a praia', street: 'Vou pro Rio / pra praia', en: "I'm going to Rio / to the beach", tip: 'Almost everyone says "pro" (para + o) and "pra" (para + a) when talking naturally!' },
    { textbook: 'Não é?', street: 'Né?', en: 'Right? / Isn\'t it?', tip: 'Sprinkled at the end of sentences everywhere: "O pão de queijo tá delicioso, né?"' },
    { textbook: 'Vamos lá!', street: 'Bora!', en: "Let's go!", tip: 'Short for "embora" — super warm, upbeat Brazilian way to say "Let\'s go!"' },
    { textbook: 'Obrigado / Obrigada', street: 'Brigado / Brigada / Valeu', en: 'Thanks', tip: 'Dropping the initial "o-" in fast speech is totally natural.' }
  ];

  // 6. 3-MINUTE PRE-TUTOR LIVE WARMUP QUESTIONS
  const PRE_TUTOR_QUESTIONS = [
    {
      id: 'ptw-1',
      tutorPt: 'Oi! Tudo bem? Como você está hoje?',
      tutorEn: 'Hi! All good? How are you today?',
      hint: 'Use ESTAR: "Tudo bem! Hoje eu estou animado / um pouco cansado, e você?"',
      modelPt: 'Oi! Tudo ótimo! Hoje eu estou muito animado para a aula, e você?'
    },
    {
      id: 'ptw-2',
      tutorPt: 'O que você comeu ou gostaria de comer no café da manhã hoje?',
      tutorEn: 'What did you eat or what would you like to eat for breakfast today?',
      hint: 'Use "Eu gostaria de comer [food] e beber [drink]" or "Eu gosto de..."',
      modelPt: 'Eu gostaria de comer pão de queijo e torrada com manteiga, e beber café com leite.'
    },
    {
      id: 'ptw-3',
      tutorPt: 'Me fale um pouco sobre você! De onde você é e onde você está agora?',
      tutorEn: 'Tell me a little about yourself! Where are you from and where are you right now?',
      hint: 'SER for origin ("Eu sou da Inglaterra") + ESTAR for location ("Eu estou em casa").',
      modelPt: 'Eu sou inglês, da Inglaterra, e agora eu estou em casa estudando português.'
    },
    {
      id: 'ptw-4',
      tutorPt: 'Você está com fome, com sede ou com sono agora?',
      tutorEn: 'Are you hungry, thirsty, or sleepy right now?',
      hint: 'Remember "com fome / com sede / com sono" never change! Reply "Eu estou com..." or "Eu não estou com..."',
      modelPt: 'Eu não estou com sono, mas estou com um pouco de sede!'
    },
    {
      id: 'ptw-5',
      tutorPt: 'Que legal! O que você vai fazer depois da nossa aula hoje?',
      tutorEn: 'Cool! What are you going to do after our class today?',
      hint: 'Easy future! "Depois da aula eu vou [trabalhar / jantar / descansar / praticar português]."',
      modelPt: 'Depois da aula eu vou tomar um café e praticar meu português!'
    }
  ];

  FB.GRAMMAR_PACK = {
    REGULAR_VERB_GROUPS,
    REGULAR_VERB_DRILL,
    POSSESSIVE_TABLE,
    POSSESSIVE_DRILL,
    CONTRACTION_DRILL,
    QUESTION_WORDS,
    QUESTION_DRILL,
    STREET_BRAZIL_MAP,
    STREET_BRAZIL_GUIDE,
    PRE_TUTOR_QUESTIONS
  };
})(window);
