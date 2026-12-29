(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  // 1. 12 GENUINE ENGLISH <-> PT-BR FALSE FRIENDS (Falsos Cognatos)
  const FALSE_FRIENDS = [
    {
      id: 'ff-pasta',
      pt: 'Pasta',
      looksLike: 'pasta (spaghetti)',
      realMeaning: 'folder / briefcase / toothpaste (paste)',
      trapWarning: 'Food pasta in Brazil is "macarrão" (or "massa") — never order "pasta" at a restaurant!',
      examplePt: 'Onde está a minha pasta de português?',
      exampleEn: 'Where is my Portuguese folder?',
      quizPrompt: 'If a Brazilian tutor says "Abra a pasta", what do they mean?',
      quizOptions: ['Open the folder', 'Eat the spaghetti', 'Pass the bread'],
      quizAnswer: 0,
      why: '"Pasta" means folder, briefcase, or paste (e.g., pasta de dente). Spaghetti/noodles is "macarrão".'
    },
    {
      id: 'ff-puxar',
      pt: 'Puxar',
      looksLike: 'to push',
      realMeaning: 'to PULL (pronounced poo-SHAHR)',
      trapWarning: 'Classic door sign trap! "PUXE" on a Brazilian shop door means PULL, while "EMPURRE" means PUSH.',
      examplePt: 'Para abrir a porta da padaria, tem que puxar.',
      exampleEn: 'To open the bakery door, you have to pull.',
      quizPrompt: 'You see a sign reading "PUXE" on a Rio café door. What should you do?',
      quizOptions: ['Push the door', 'Pull the door', 'Knock first'],
      quizAnswer: 1,
      why: '"Puxar" means to PULL! "Empurrar" (Empurre) means to push.'
    },
    {
      id: 'ff-pretender',
      pt: 'Pretender',
      looksLike: 'to pretend',
      realMeaning: 'to intend / plan to',
      trapWarning: 'Saying "Eu pretendo viajar" means "I intend to travel" — NOT "I am pretending to travel"!',
      examplePt: 'Eu pretendo visitar o Rio no ano que vem.',
      exampleEn: 'I intend to visit Rio next year.',
      quizPrompt: 'What does "Eu pretendo estudar hoje" mean?',
      quizOptions: ['I pretend to study today', 'I intend/plan to study today', 'I forgot to study today'],
      quizAnswer: 1,
      why: '"Pretender" = to intend/plan. "To pretend" is "fingir".'
    },
    {
      id: 'ff-parentes',
      pt: 'Parentes',
      looksLike: 'parents (mom & dad)',
      realMeaning: 'relatives / extended family',
      trapWarning: 'Your mom and dad are "meus pais" — "meus parentes" means your aunts, uncles, and cousins too!',
      examplePt: 'Meus parentes moram perto de São Paulo.',
      exampleEn: 'My relatives live near São Paulo.',
      quizPrompt: 'How do you say "my parents" (mom and dad) in pt-BR?',
      quizOptions: ['Meus parentes', 'Meus pais', 'Meus irmãos'],
      quizAnswer: 1,
      why: '"Meus pais" = my parents. "Parentes" = relatives (extended family).'
    },
    {
      id: 'ff-esquisito',
      pt: 'Esquisito',
      looksLike: 'exquisite (wonderful)',
      realMeaning: 'weird / strange / odd',
      trapWarning: 'Never call your tutor\'s cake "esquisito" thinking it means exquisite — say "uma delícia" or "maravilhoso"!',
      examplePt: 'Esse barulho está muito esquisito.',
      exampleEn: 'That noise is very weird.',
      quizPrompt: 'Your friend says "Que gosto esquisito!". Are they complimenting the food?',
      quizOptions: ['Yes, saying it is exquisite', 'No, saying it tastes weird', 'Asking for the bill'],
      quizAnswer: 1,
      why: '"Esquisito" = weird/strange. Exquisite is "maravilhoso" or "requintado".'
    },
    {
      id: 'ff-livraria',
      pt: 'Livraria',
      looksLike: 'library',
      realMeaning: 'bookstore (shop where you buy books)',
      trapWarning: 'A public library where you borrow books is "biblioteca" — "livraria" is a store!',
      examplePt: 'Comprei um livro de português na livraria.',
      exampleEn: 'I bought a Portuguese book at the bookstore.',
      quizPrompt: 'Where do you go in Brazil to borrow books for free without buying them?',
      quizOptions: ['Livraria', 'Biblioteca', 'Padaria'],
      quizAnswer: 1,
      why: '"Livraria" = bookstore. "Biblioteca" = library.'
    },
    {
      id: 'ff-balcao',
      pt: 'Balcão',
      looksLike: 'balcony',
      realMeaning: 'counter (at a café, bar, or airport)',
      trapWarning: 'An apartment balcony in Brazil is "sacada" or "varanda" — at a padaria you pay at the "balcão".',
      examplePt: 'Pode pagar no balcão, por favor.',
      exampleEn: 'You can pay at the counter, please.',
      quizPrompt: 'Where are you being asked to go if someone says "Pague no balcão"?',
      quizOptions: ['Out on the balcony', 'To the counter', 'To the bathroom'],
      quizAnswer: 1,
      why: '"Balcão" = counter. Balcony = "varanda" or "sacada".'
    },
    {
      id: 'ff-atual',
      pt: 'Atual',
      looksLike: 'actual (real)',
      realMeaning: 'current / present-day (and "atualmente" = currently)',
      trapWarning: 'To say "actually", use "na verdade" — "atualmente" means "nowadays / currently"!',
      examplePt: 'Atualmente eu moro na Inglaterra.',
      exampleEn: 'Currently I live in England.',
      quizPrompt: 'What does "Atualmente eu trabalho em casa" mean?',
      quizOptions: ['Actually I work at home', 'Currently I work from home', 'Usually I dislike home'],
      quizAnswer: 1,
      why: '"Atual / atualmente" = current / currently. "Actually" = "na verdade".'
    },
    {
      id: 'ff-realizar',
      pt: 'Realizar',
      looksLike: 'to realize (suddenly understand)',
      realMeaning: 'to accomplish / carry out / fulfill',
      trapWarning: 'When something suddenly clicks in your head, say "perceber" or "dar conta", not "realizar"!',
      examplePt: 'Eu quero realizar o sonho de falar português.',
      exampleEn: 'I want to fulfill the dream of speaking Portuguese.',
      quizPrompt: 'Which verb means "I realized I forgot my keys"?',
      quizOptions: ['Eu realizei', 'Eu percebi', 'Eu pretendi'],
      quizAnswer: 1,
      why: '"Realizar" = accomplish/carry out (e.g., realizar um sonho). "Perceber" = realize/notice.'
    },
    {
      id: 'ff-compromisso',
      pt: 'Compromisso',
      looksLike: 'compromise (middle ground)',
      realMeaning: 'appointment / commitment / engagement',
      trapWarning: 'If your tutor says "Tenho um compromisso às três", they have an appointment — not a compromise!',
      examplePt: 'Desculpa, hoje eu tenho um compromisso.',
      exampleEn: 'Sorry, today I have an appointment.',
      quizPrompt: 'What does "Eu tenho um compromisso hoje à tarde" mean?',
      quizOptions: ['I made a compromise', 'I have an appointment/commitment', 'I made a promise by mistake'],
      quizAnswer: 1,
      why: '"Compromisso" = appointment or commitment. Compromise = "acordo" or "meio-termo".'
    },
    {
      id: 'ff-fabrica',
      pt: 'Fábrica',
      looksLike: 'fabric (cloth/textile)',
      realMeaning: 'factory / manufacturing plant',
      trapWarning: 'Cloth/fabric is "tecido" — "fábrica" is where products are made!',
      examplePt: 'Meu tio trabalha em uma fábrica de carros.',
      exampleEn: 'My uncle works in a car factory.',
      quizPrompt: 'What is made inside a "fábrica de chocolate"?',
      quizOptions: ['Chocolate cloth', 'Chocolate (it is a chocolate factory)', 'Chocolate books'],
      quizAnswer: 1,
      why: '"Fábrica" = factory. Cloth/fabric = "tecido".'
    },
    {
      id: 'ff-novela',
      pt: 'Novela',
      looksLike: 'novel (book)',
      realMeaning: 'TV soap opera / telenovela',
      trapWarning: 'A novel (book) is "um romance" — "novela" in Brazil almost always means an iconic TV soap opera!',
      examplePt: 'Minha avó assiste à novela toda noite.',
      exampleEn: 'My grandmother watches the soap opera every night.',
      quizPrompt: 'If a Brazilian asks "Você assiste novela?", what are they talking about?',
      quizOptions: ['Reading a paperback novel', 'Watching Brazilian TV soap operas', 'Going to the library'],
      quizAnswer: 1,
      why: '"Novela" = TV soap opera. A fiction book (novel) is "um romance".'
    }
  ];

  // 2. 6 PARETO 80/20 POWER-VERB CHUNK FRAMES
  const POWER_CHUNKS = [
    {
      id: 'pc-querer',
      verb: 'querer (to want)',
      frame: 'Eu quero / Você quer + [infinitive or noun]',
      en: 'I want / Do you want to...',
      tip: 'No extra helper word needed! Drop any verb straight after "quero" in its -r form: comer, viajar, dormir.',
      examples: [
        { pt: 'Eu quero praticar português.', en: 'I want to practice Portuguese.', phonetic: 'eh-oo KEH-roo prah-chee-KAHR pohr-too-GEHS' },
        { pt: 'Você quer tomar um cafezinho?', en: 'Do you want to have a small coffee?', phonetic: 'voh-SEH kehr toh-MAHR oom kah-feh-ZEE-nyoo?' }
      ],
      drill: [
        {
          prompt: 'Eu ___ aprender português rápido! (querer)',
          en: 'I want to learn Portuguese fast!',
          answer: 'quero',
          options: ['quero', 'quer', 'queremos', 'querem'],
          why: '"Eu" + querer = "quero" followed directly by infinitive "aprender"!'
        }
      ]
    },
    {
      id: 'pc-poder',
      verb: 'poder (can / may)',
      frame: 'Você pode / Eu posso + [infinitive]',
      en: 'Can you / May I...',
      tip: 'Your polite survival frame! "Pode me ajudar?", "Pode repetir?", "Posso pagar no cartão?"',
      examples: [
        { pt: 'Você pode falar mais devagar?', en: 'Can you speak more slowly?', phonetic: 'voh-SEH POH-jee fah-LAHR myz jee-vah-GAHR?' },
        { pt: 'Posso pagar com cartão?', en: 'Can I pay by card?', phonetic: 'POH-soo pah-GAHR kohm kahr-TOWNG?' }
      ],
      drill: [
        {
          prompt: 'Desculpa, você ___ repetir? (poder)',
          en: 'Excuse me, can you repeat?',
          answer: 'pode',
          options: ['posso', 'pode', 'podemos', 'podem'],
          why: '"Você" + poder = "pode" (sounds like POH-jee in most of Brazil!).'
        }
      ]
    },
    {
      id: 'pc-precisar',
      verb: 'precisar (to need)',
      frame: 'Eu preciso + [infinitive]  /  preciso de + [noun]',
      en: 'I need to [do] / I need [thing]',
      tip: 'Notice the split: NO "de" before a verb ("preciso sair"), YES "de" before a noun ("preciso de ajuda").',
      examples: [
        { pt: 'Eu preciso estudar hoje.', en: 'I need to study today.', phonetic: 'eh-oo preh-SEE-zoo es-too-DAHR OH-zhee' },
        { pt: 'Eu preciso de água gelada.', en: 'I need ice-cold water.', phonetic: 'eh-oo preh-SEE-zoo jee AH-gwah zheh-LAH-dah' }
      ],
      drill: [
        {
          prompt: 'Eu ___ de um táxi agora. (precisar)',
          en: 'I need a taxi now.',
          answer: 'preciso',
          options: ['preciso', 'precisa', 'precisamos', 'precisam'],
          why: '"Eu" + precisar = "preciso", and before a noun ("um táxi") we add "de"!'
        }
      ]
    },
    {
      id: 'pc-ter-que',
      verb: 'ter que (to have to)',
      frame: 'Eu tenho que / A gente tem que + [infinitive]',
      en: 'I have to / We have to...',
      tip: 'Natural everyday obligation frame! Pair with "a gente tem que" for an instant Brazilian "we have to...".',
      examples: [
        { pt: 'Eu tenho que trabalhar amanhã.', en: 'I have to work tomorrow.', phonetic: 'eh-oo TEH-nyoo kee trah-bah-LYAHR ah-mah-NYAHNG' },
        { pt: 'A gente tem que ir agora.', en: 'We have to go now.', phonetic: 'ah ZHEHN-chee tayng kee eer ah-GOH-rah' }
      ],
      drill: [
        {
          prompt: 'Eu ___ que fazer o dever de casa.',
          en: 'I have to do the homework.',
          answer: 'tenho',
          options: ['tenho', 'tem', 'temos', 'têm'],
          why: '"Eu" + ter que = "tenho que" + infinitive!'
        }
      ]
    },
    {
      id: 'pc-ir-inf',
      verb: 'ir + infinitive (easy future)',
      frame: 'Eu vou / A gente vai + [infinitive]',
      en: 'I am going to / We are going to...',
      tip: 'Replaces textbook future tense ~95% of the time in Brazil! Never memorize future endings for conversation.',
      examples: [
        { pt: 'Eu vou viajar para o Brasil.', en: 'I am going to travel to Brazil.', phonetic: 'eh-oo voh vee-ah-ZHAHR PAH-rah oo brah-ZEEW' },
        { pt: 'A gente vai comer pão de queijo.', en: 'We are going to eat cheese bread.', phonetic: 'ah ZHEHN-chee vy koh-MEHR powng jee KAY-zhoo' }
      ],
      drill: [
        {
          prompt: 'Amanhã a gente ___ estudar português!',
          en: 'Tomorrow we are going to study Portuguese!',
          answer: 'vai',
          options: ['vou', 'vai', 'vamos', 'vão'],
          why: '"A gente" ALWAYS uses the singular "vai" form (not "vamos")!'
        }
      ]
    },
    {
      id: 'pc-gostar-de',
      verb: 'gostar de (to like)',
      frame: 'Eu gosto de + [noun or infinitive]',
      en: 'I like [thing] / I like to [do]',
      tip: 'ALWAYS glue "de" after "gostar" — both for nouns ("gosto de café") and verbs ("gosto de viajar").',
      examples: [
        { pt: 'Eu gosto muito de música brasileira.', en: 'I really like Brazilian music.', phonetic: 'eh-oo GOHS-too MOOY-too jee MOO-zee-kah brah-zee-LAY-rah' },
        { pt: 'Você gosta de morar aqui?', en: 'Do you like living here?', phonetic: 'voh-SEH GOHS-tah jee moh-RAHR ah-KEE?' }
      ],
      drill: [
        {
          prompt: 'Eu gosto ___ beber café com leite.',
          en: 'I like to drink coffee with milk.',
          answer: 'de',
          options: ['de', 'em', 'por', 'para'],
          why: '"Gostar" ALWAYS pairs with "de" before nouns and verbs!'
        }
      ]
    }
  ];

  // 3. 8 AUTHENTIC PT-BR SINGLE-CONTRAST MINIMAL PAIRS
  const MINIMAL_PAIRS = [
    {
      id: 'mp-avo',
      category: 'Closed Ô vs Open Ó',
      a: { pt: 'avô', phonetic: 'ah-VOH (closed oh)', en: 'grandfather' },
      b: { pt: 'avó', phonetic: 'ah-VAW (open aw)', en: 'grandmother' },
      contrastTip: 'Circumflex (ô) closes your lips like "oh"; acute (ó) drops your jaw wide like "aw".'
    },
    {
      id: 'mp-pao',
      category: 'Nasal ÃO vs Oral AU',
      a: { pt: 'pão', phonetic: 'powng (nasal)', en: 'bread' },
      b: { pt: 'pau', phonetic: 'pow (oral)', en: 'stick / wood' },
      contrastTip: 'Feel air vibrate in your nose on "pão"; keep it purely in your mouth on "pau" (important not to mix up at a bakery!).'
    },
    {
      id: 'mp-tia',
      category: 'Palatalized TI vs DI',
      a: { pt: 'tia', phonetic: 'CHEE-ah', en: 'aunt' },
      b: { pt: 'dia', phonetic: 'JEE-ah', en: 'day' },
      contrastTip: 'Both soften before "i" in pt-BR: voiceless "ti" → "chee", voiced "di" → "jee".'
    },
    {
      id: 'mp-caro',
      category: 'Tap R vs Guttural RR',
      a: { pt: 'caro', phonetic: 'KAH-roo (tap r)', en: 'expensive' },
      b: { pt: 'carro', phonetic: 'KAH-hoo (breathy h)', en: 'car' },
      contrastTip: 'Single "r" between vowels taps once like "butter"; double "rr" breathes like an English "h".'
    },
    {
      id: 'mp-mae',
      category: 'Nasal ÃE vs Oral AIS',
      a: { pt: 'mãe', phonetic: 'myng (nasal)', en: 'mother' },
      b: { pt: 'mais', phonetic: 'mys (oral + s)', en: 'more / plus' },
      contrastTip: '"Mãe" hums nasally through the nose without an "s"; "mais" is bright and oral ending in "s".'
    },
    {
      id: 'mp-pote',
      category: 'Final CHEE vs JEE',
      a: { pt: 'pote', phonetic: 'POH-chee', en: 'jar / pot' },
      b: { pt: 'pode', phonetic: 'POH-jee', en: 'can / may' },
      contrastTip: 'Listen to the final syllable: "te" becomes voiceless "chee", while "de" becomes voiced "jee".'
    },
    {
      id: 'mp-fala',
      category: 'Unstressed -A vs Stressed -AR',
      a: { pt: 'fala', phonetic: 'FAH-lah', en: 'speaks (present)' },
      b: { pt: 'falar', phonetic: 'fah-LAHR', en: 'to speak (infinitive)' },
      contrastTip: 'Stress shifts from the 1st syllable ("FAH-lah") to the final syllable ("fah-LAHR") with a light ending R.'
    },
    {
      id: 'mp-sede',
      category: 'Voiced D vs Voiceless T',
      a: { pt: 'sede', phonetic: 'SEH-jee', en: 'thirst (com sede)' },
      b: { pt: 'sete', phonetic: 'SEH-chee', en: 'seven (7)' },
      contrastTip: 'Same open vowel "EH", contrasted purely by voiced "jee" ("sede") vs crisp "chee" ("sete").'
    }
  ];

  // 4. 10 AUTHENTIC PT-BR CONNECTED SPEECH REDUCTIONS
  const CONNECTED_SPEECH = [
    {
      id: 'cs-to',
      textbook: 'Eu estou com fome.',
      spoken: 'Tô com fome.',
      phoneticGuide: 'toh kohm FOH-mee',
      en: "I'm hungry.",
      tip: 'Brazilians drop "eu es-" from "estou" almost everywhere in casual talk.',
      quizOptions: ['Tô com fome.', 'Tão com fome.', 'Sou com fome.'],
      quizAnswer: 0
    },
    {
      id: 'cs-ceta',
      textbook: 'Você está bem?',
      spoken: 'Cê tá bem?',
      phoneticGuide: 'seh tah bayng?',
      en: 'Are you good?',
      tip: '"Você" contracts to "cê", and "está" contracts to "tá".',
      quizOptions: ['Cê tá bem?', 'Você é bem?', 'Cê vai bem?'],
      quizAnswer: 0
    },
    {
      id: 'cs-pro',
      textbook: 'Vou para o Rio.',
      spoken: 'Vou pro Rio.',
      phoneticGuide: 'voh proo HEE-oo',
      en: "I'm going to Rio.",
      tip: '"para + o" fuses smoothly into one syllable: "pro".',
      quizOptions: ['Vou pro Rio.', 'Vou pra Rio.', 'Vou do Rio.'],
      quizAnswer: 0
    },
    {
      id: 'cs-pra',
      textbook: 'Vamos para a praia!',
      spoken: 'Vamos pra praia!',
      phoneticGuide: 'VAH-moos prah PRAH-yah!',
      en: "Let's go to the beach!",
      tip: '"para + a" fuses cleanly into "pra" in everyday Brazilian Portuguese.',
      quizOptions: ['Vamos pra praia!', 'Vamos pro praia!', 'Vamos na praia!'],
      quizAnswer: 0
    },
    {
      id: 'cs-ne',
      textbook: 'O café está quente, não é?',
      spoken: 'O café tá quente, né?',
      phoneticGuide: 'oo kah-FEH tah KEHN-chee, neh?',
      en: 'The coffee is hot, right?',
      tip: '"Não é?" collapses into the friendly confirmation tag "né?".',
      quizOptions: ['...né?', '...não?', '...tá?'],
      quizAnswer: 0
    },
    {
      id: 'cs-tudobem',
      textbook: 'Tudo bem?',
      spoken: 'Tudo bem? (fast: "Tu-bayng?")',
      phoneticGuide: 'TOO-doo bayng',
      en: 'All good? / How are you?',
      tip: 'In rapid greetings, "tudo" glides smoothly into "bem" with a soft final "-oo" and nasal "-ayng".',
      quizOptions: ['TOO-doo bayng', 'TOO-doh behm', 'CHOO-doo bayng'],
      quizAnswer: 0
    },
    {
      id: 'cs-deonde',
      textbook: 'De onde você é?',
      spoken: 'De onde cê é?',
      phoneticGuide: 'jee OHN-jee seh eh?',
      en: 'Where are you from?',
      tip: '"De" links smoothly into "onde" as "jee OHN-jee" — never a hard "deh".',
      quizOptions: ['jee OHN-jee', 'deh OHN-deh', 'jee OHN-day'],
      quizAnswer: 0
    },
    {
      id: 'cs-bora',
      textbook: 'Vamos embora!',
      spoken: 'Bora!',
      phoneticGuide: 'BOH-rah!',
      en: "Let's go! / Let's roll!",
      tip: 'Shortened from "vamos embora" — one of the most energetic everyday Brazilian words.',
      quizOptions: ['Bora!', 'Valeu!', 'Pois não!'],
      quizAnswer: 0
    },
    {
      id: 'cs-comlicenca',
      textbook: 'Com licença!',
      spoken: 'Com licença (linked: "co-licença")',
      phoneticGuide: 'kohm lee-SEN-sah',
      en: 'Excuse me!',
      tip: 'The nasal "m" of "com" melts lightly into "licença" without pausing between words.',
      quizOptions: ['kohm lee-SEN-sah', 'kohm lee-KEN-kah', 'kohm lye-SEN-sah'],
      quizAnswer: 0
    },
    {
      id: 'cs-agente',
      textbook: 'A gente vai sair.',
      spoken: 'A gente vai sair.',
      phoneticGuide: 'ah ZHEHN-chee vy sah-EER',
      en: 'We are going out.',
      tip: '"A gente" ("ah ZHEHN-chee") replaces "nós" in ~80% of spoken Brazil and takes the easy singular verb!',
      quizOptions: ['ah ZHEHN-chee vy', 'ah GEHN-tee vamos', 'ah ZHEHN-tay vão'],
      quizAnswer: 0
    }
  ];

  // 5. 8 INTERACTIVE DRILL QUESTIONS FOR GRAMMAR STUDIO TAB 7 (STREET BRAZIL)
  const STREET_BRAZIL_DRILL = [
    {
      prompt: 'Eu estou cansado. → Street Brazil:',
      en: "I'm tired (casual spoken).",
      answer: 'Tô cansado.',
      options: ['Tô cansado.', 'Sou cansado.', 'Tá cansado.'],
      why: 'In casual speech, "eu estou" drops "es-" to become "tô"!'
    },
    {
      prompt: 'Você está em casa? → Street Brazil:',
      en: 'Are you at home?',
      answer: 'Cê tá em casa?',
      options: ['Cê tá em casa?', 'Cê tô em casa?', 'Você tá em casas?'],
      why: '"Você" shortens to "cê" and "está" shortens to "tá".'
    },
    {
      prompt: 'Vou para o aeroporto. → Street Brazil:',
      en: "I'm going to the airport.",
      answer: 'Vou pro aeroporto.',
      options: ['Vou pro aeroporto.', 'Vou pra aeroporto.', 'Vou no aeroporto.'],
      why: '"para + o" (masculine "o aeroporto") contracts to "pro".'
    },
    {
      prompt: 'A gente vai para a praia! → Street Brazil:',
      en: "We're going to the beach!",
      answer: 'A gente vai pra praia!',
      options: ['A gente vai pra praia!', 'A gente vai pro praia!', 'Nós vai pra praia!'],
      why: '"para + a" (feminine "a praia") contracts to "pra".'
    },
    {
      prompt: 'O pão de queijo está uma delícia, não é? → Street Brazil tag:',
      en: 'Cheese bread is delicious, right?',
      answer: 'né?',
      options: ['né?', 'tá?', 'cê?'],
      why: '"Não é?" becomes the quick confirmation tag "né?" everywhere in Brazil.'
    },
    {
      prompt: 'Vamos lá / Vamos embora! → Casual rallying cry:',
      en: "Let's go!",
      answer: 'Bora!',
      options: ['Bora!', 'Pois não!', 'Imagina!'],
      why: '"Bora!" (from "vamos embora") is Brazil\'s upbeat "Let\'s go!".'
    },
    {
      prompt: 'Casual gender-neutral "Thanks!" with friends or drivers:',
      en: 'Thanks! / Appreciate it!',
      answer: 'Valeu!',
      options: ['Valeu!', 'Com licença!', 'Tudo certo?'],
      why: '"Valeu!" works for both men and women in casual situations.'
    },
    {
      prompt: 'Eles estão atrasados! → Street Brazil:',
      en: 'They are late!',
      answer: 'Eles tão atrasados!',
      options: ['Eles tão atrasados!', 'Eles tá atrasados!', 'Eles tô atrasados!'],
      why: 'Third-person plural "estão" drops "es-" to become "tão"!'
    }
  ];

  // 6. 7 CONCISE LEARNING SCIENCE & HACKS PLAYBOOK CARDS
  const PLAYBOOK_CARDS = [
    {
      id: 'pb-pareto',
      badge: 'Hack #1 · 80/20 Leverage',
      title: '6 Power Verbs + "A Gente" Unlock 80% of A1',
      summary: 'Combine querer, poder, precisar, ter que, ir (+ inf.), and gostar de with any infinitive — and use "a gente" + singular verb for "we".',
      where: 'Try Fast-Track Pattern Multiplier & Phrasebook → ⚡ Power Chunks.'
    },
    {
      id: 'pb-ear',
      badge: 'Hack #2 · Ear Before Eyes',
      title: 'Beat English Reading Interference',
      summary: 'Hearing Brazilian rhythm (di→jee, ti→chee, r→h, final o→oo) BEFORE seeing spelling rewires listening fast.',
      where: 'Toggle Ear-First in Unit Study, Audio-First in Flashcards, or Blind Listening in Mini-Stories.'
    },
    {
      id: 'pb-recall',
      badge: 'Hack #3 · Active Recall + SM-2',
      title: 'Struggle Briefly, Re-Queue Misses',
      summary: 'Retrieving from memory + mixing confusable forms (ser/estar, ele/eles) beats passive rereading. Hard cards repeat inside the session.',
      where: 'Use Flashcards Context Cloze, Needs Rescue (lapses ≥ 2), and Zero-Hint Unit Quizzes.'
    },
    {
      id: 'pb-cognates',
      badge: 'Hack #4 · 1 Rule = 500 Words',
      title: '-LY → -MENTE + 11 Generative Suffix Rules',
      summary: 'Stop memorizing cognates one by one! Rules like -ly→-mente (normally→normalmente), -tion→-ção, and -ty→-dade generate hundreds of words — guarded by False-Friend Armor.',
      where: 'Open Fast-Track → ⚡ 500-Word Hacks (Word Alchemist & Sentence Forge) + Homework → Cognates.'
    },
    {
      id: 'pb-street',
      badge: 'Hack #5 · Real Spoken pt-BR',
      title: 'Decode Cê Tá, Pro/Pra, Né & Minimal Pairs',
      summary: 'Brazilians compress textbooks smoothly (você está → cê tá) and contrast tiny sounds like avô/avó and pão/pau.',
      where: 'Train daily in Sound Lab → Minimal-Pair Ear Trainer & Connected-Speech Decoder.'
    },
    {
      id: 'pb-shadow',
      badge: 'Hack #6 · Delayed Echo',
      title: 'Pimsleur Pause + Brazil→Me Self-Check',
      summary: 'Speaking aloud during a 2–5s pause before native audio, then recording & comparing A/B, locks in nasal vowels and melody.',
      where: 'Use Fast-Track Audio Shadowing (expanding pause) & Sound Lab Record Meter.'
    },
    {
      id: 'pb-habit',
      badge: 'Hack #7 · Sustainable Tutor Loop',
      title: '5–10 Min Daily Quest + 1-Click Tutor Prep',
      summary: 'Complete Ear → Output → Real Brazilian daily, keep a Streak Freeze buffer, and export pinned notes + weak spots before class.',
      where: 'Follow the Daily Quest at the top of Learn and export from Homework / Pre-Tutor Warmup.'
    }
  ];

  // 7. VERIFIED CURRICULUM ITEM ID SETS
  const POWER_CHUNK_IDS = [
    'in-9',  // Pode repetir?
    'fd-6',  // Eu quero...
    'tr-1',  // Onde fica o banheiro?
    'tr-8',  // Pode me ajudar?
    'vb-1',  // Eu preciso de ajuda
    'vb-2',  // Eu gosto de música
    'vb-3',  // Eu vou viajar
    'vb-4',  // A gente vai sair
    'vb-5',  // Eu tenho uma dúvida
    'vb-6',  // Eu estou cansado
    'vb-8',  // Vamos lá!
    'vb-9',  // Eu não sei
    'ps-2',  // Eu fui
    'ps-9',  // Eu gostei muito!
    'ps-10', // Nós fomos
    'fw-8',  // Está fazendo sol
    'fw-9',  // Está chovendo
    'hws-1', // Estou com fome
    'hws-2', // Estou com sede
    'hws-3', // Estou com calor / com frio
    'hws-4'  // Estou com sono
  ];

  const COGNATE_ITEM_IDS = [
    'gr-3',   // Tudo ótimo! (optimal)
    'in-5',   // Eu falo um pouco de português
    'in-6',   // Você fala inglês?
    'nm-6',   // Aceita cartão?
    'nm-7',   // Que horas são?
    'tr-6',   // O aeroporto
    'tr-10',  // O ônibus
    'vb-2',   // Eu gosto de música
    'sl-3',   // Legal!
    'sl-7',   // Tranquilo!
    'hwf-10', // O iogurte e o mel
    'hwf-11', // A panqueca
    'hws-5',  // Estressado(a) / Entediado(a)
    'hws-6',  // Animado(a)
    'hws-10', // Rápido(a) / Lento(a)
    'hws-12', // Gentil / Frágil / Doce
    'dt-12',  // Meu aniversário é em...
    'fw-7'    // O celular e o computador
  ];

  function isCognateText(ptText) {
    const clean = String(ptText || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return /\b[a-z]*(dade|cao|sao|mente|vel|oso|osa|encia|ancia|agem|izar|ificar|ante|ente|ico|ica|ivo|iva|tor|or)\b/.test(clean) ||
      /\b(musica|hotel|aeroporto|onibus|celular|computador|aniversario|iogurte|panqueca|banana|chocolate|restaurante|museu|cinema|hospital|familia|ingles|portugues|tranquilo|legal|normal|especial|favorito)\b/.test(clean);
  }

  // 8. VERIFIED LINE-BY-LINE STORY CLOZE TARGETS (keyed by MINI_STORIES[id])
  const STORY_CLOZE_TARGETS = {
    'st-copacabana': [
      ['domingo', 'lindo'],
      ['sol', 'calor'],
      ['animados'],
      ['padaria', 'café da manhã'],
      ['cafezinho', 'sem açúcar'],
      ['com sede', 'gelado'],
      ['sempre reto', 'praia']
    ],
    'st-diana': [
      ['cozinha', 'família'],
      ['geladeira', 'manteiga'],
      ['torrada', 'panquecas'],
      ['ovos', 'bolo'],
      ['fome', 'mel'],
      ['delícia']
    ],
    'st-ontem-rio': [
      ['Ontem', 'legal'],
      ['estudei', 'dever de casa'],
      ['ônibus', 'encontrar'],
      ['fomos', 'perto'],
      ['comi', 'bebi'],
      ['falou', 'entendi']
    ],
    'st-aula': [
      ['semana', 'tutora'],
      ['começo', 'nervoso'],
      ['Às vezes', 'comida'],
      ['Tranquilo', 'aprender'],
      ['todos os dias', 'em voz alta'],
      ['conversou', 'tempo']
    ]
  };

  // 9. 12 GENERATIVE ENGLISH -> PT-BR SUFFIX HACK RULES (Led by -LY -> -MENTE)
  const SUFFIX_HACK_RULES = [
    {
      id: 'rule-ly-mente',
      enRule: '-LY',
      ptRule: '-MENTE',
      formula: 'English adjective + -ly → Portuguese feminine/neutral adjective + -mente',
      genderTip: 'Invariable adverbs — NEVER changes for gender or plural!',
      pronunciationTip: 'In pt-BR, the final "-te" softens cleanly to "-chee" (nor-mow-MEHN-chee).',
      examples: [
        { en: 'normally', pt: 'normalmente' },
        { en: 'completely', pt: 'completamente' },
        { en: 'exactly', pt: 'exatamente' },
        { en: 'directly', pt: 'diretamente' }
      ],
      drill: { en: 'completely', pt: 'completamente', hint: 'Keep the "a" in completa + -mente (watch -te → -chee!).' }
    },
    {
      id: 'rule-tion-cao',
      enRule: '-TION',
      ptRule: '-ÇÃO',
      formula: 'English -tion → Portuguese -ção (plural: -ções)',
      genderTip: 'Always feminine ("a informação", "a educação").',
      pronunciationTip: 'Nasal "-SOWNG" at the end — hum gently through your nose!',
      examples: [
        { en: 'information', pt: 'informação' },
        { en: 'attention', pt: 'atenção' },
        { en: 'communication', pt: 'comunicação' },
        { en: 'situation', pt: 'situação' }
      ],
      drill: { en: 'information', pt: 'informação', hint: 'Drop -tion and add nasal -ção.' }
    },
    {
      id: 'rule-sion-sao',
      enRule: '-SION',
      ptRule: '-SÃO',
      formula: 'English -sion → Portuguese -são',
      genderTip: 'Always feminine ("a decisão", "a televisão").',
      pronunciationTip: 'Ends with nasal "-ZOWNG" or "-SOWNG".',
      examples: [
        { en: 'decision', pt: 'decisão' },
        { en: 'television', pt: 'televisão' },
        { en: 'version', pt: 'versão' },
        { en: 'expression', pt: 'expressão' }
      ],
      drill: { en: 'decision', pt: 'decisão', hint: 'Swap -sion → -são.' }
    },
    {
      id: 'rule-ty-dade',
      enRule: '-TY',
      ptRule: '-DADE',
      formula: 'English -(i)ty → Portuguese -(i)dade',
      genderTip: 'Always feminine ("a universidade", "a cidade").',
      pronunciationTip: 'Final "-de" in Brazil softens to "-jee" (oo-nee-vehr-see-DAH-jee)!',
      examples: [
        { en: 'university', pt: 'universidade' },
        { en: 'city', pt: 'cidade' },
        { en: 'opportunity', pt: 'oportunidade' },
        { en: 'personality', pt: 'personalidade' }
      ],
      drill: { en: 'university', pt: 'universidade', hint: 'Swap -ty → -dade (pronounced -DAH-jee).' }
    },
    {
      id: 'rule-ize-izar',
      enRule: '-IZE',
      ptRule: '-IZAR',
      formula: 'English -ize → Portuguese -izar (regular -AR verb)',
      genderTip: 'Regular -AR conjugation: eu organizo, você organiza, a gente organiza.',
      pronunciationTip: 'Final "-ar" is stressed with a light breathy/tap R (ohr-gah-nee-ZAHR).',
      examples: [
        { en: 'organize', pt: 'organizar' },
        { en: 'personalize', pt: 'personalizar' },
        { en: 'socialize', pt: 'socializar' },
        { en: 'utilize', pt: 'utilizar' }
      ],
      drill: { en: 'organize', pt: 'organizar', hint: 'Swap -ize → -izar (regular -AR verb).' }
    },
    {
      id: 'rule-fy-ficar',
      enRule: '-FY',
      ptRule: '-FICAR',
      formula: 'English -fy → Portuguese -ficar (regular -AR verb)',
      genderTip: 'Regular -AR verb (note c→qu before -e in past "simplifiquei").',
      pronunciationTip: 'Stress lands on "-KAHR" (seeng-plee-fee-KAHR).',
      examples: [
        { en: 'simplify', pt: 'simplificar' },
        { en: 'verify', pt: 'verificar' },
        { en: 'identify', pt: 'identificar' },
        { en: 'justify', pt: 'justificar' }
      ],
      drill: { en: 'simplify', pt: 'simplificar', hint: 'Swap -fy → -ficar.' }
    },
    {
      id: 'rule-ous-oso',
      enRule: '-OUS',
      ptRule: '-OSO / -OSA',
      formula: 'English -ous → Portuguese -oso (m) / -osa (f)',
      genderTip: 'Matches noun gender: "um bolo delicioso", "uma comida deliciosa".',
      pronunciationTip: 'Masculine "-oso" has closed ô (OH-zoo); feminine "-osa" opens to ó (AW-zah).',
      examples: [
        { en: 'curious', pt: 'curioso' },
        { en: 'delicious', pt: 'delicioso' },
        { en: 'famous', pt: 'famoso' },
        { en: 'generous', pt: 'generoso' }
      ],
      drill: { en: 'curious', pt: 'curioso', hint: 'Swap -ous → -oso.' }
    },
    {
      id: 'rule-ble-vel',
      enRule: '-ABLE / -IBLE',
      ptRule: '-ÁVEL / -ÍVEL',
      formula: 'English -able → -ável; -ible → -ível',
      genderTip: 'Same form for masculine & feminine! Plural changes -vel → -veis.',
      pronunciationTip: 'Final "-l" sounds like "-w/-oo" (poh-SEE-vew).',
      examples: [
        { en: 'possible', pt: 'possível' },
        { en: 'incredible', pt: 'incrível' },
        { en: 'comfortable', pt: 'confortável' },
        { en: 'responsible', pt: 'responsável' }
      ],
      drill: { en: 'possible', pt: 'possível', hint: 'Double s + accented -ível.' }
    },
    {
      id: 'rule-age-agem',
      enRule: '-AGE',
      ptRule: '-AGEM',
      formula: 'English -age → Portuguese -agem',
      genderTip: 'Always feminine ("a mensagem", "a viagem")!',
      pronunciationTip: 'Final "-gem" sounds like soft "zhayng" (mehn-SAH-zhayng).',
      examples: [
        { en: 'message', pt: 'mensagem' },
        { en: 'image', pt: 'imagem' },
        { en: 'advantage', pt: 'vantagem' },
        { en: 'courage', pt: 'coragem' }
      ],
      drill: { en: 'message', pt: 'mensagem', hint: 'Swap -age → -agem (and add the n: men-).' }
    },
    {
      id: 'rule-ic-ive',
      enRule: '-IC / -IVE',
      ptRule: '-ICO/A & -IVO/A',
      formula: 'English -ic → -ico/a; -ive → -ivo/a',
      genderTip: 'Matches noun gender (-o / -a); pt-BR uses circumflex (ê/ô) in acadêmico, econômico.',
      pronunciationTip: 'Final unstressed "-o" sounds like "-oo" (kree-ah-CHEE-voo).',
      examples: [
        { en: 'creative', pt: 'criativo' },
        { en: 'positive', pt: 'positivo' },
        { en: 'economic', pt: 'econômico' },
        { en: 'academic', pt: 'acadêmico' }
      ],
      drill: { en: 'creative', pt: 'criativo', hint: 'Drop e in creat- → cria + -tivo.' }
    },
    {
      id: 'rule-ant-ent',
      enRule: '-ANT / -ENT',
      ptRule: '-ANTE / -ENTE',
      formula: 'English -ant/-ent → Portuguese -ante / -ente',
      genderTip: 'Adjectives ending in -e stay identical for masculine & feminine!',
      pronunciationTip: 'Final "-te" softens to "-chee" in Brazil (eem-pohr-TAHN-chee).',
      examples: [
        { en: 'important', pt: 'importante' },
        { en: 'different', pt: 'diferente' },
        { en: 'excellent', pt: 'excelente' },
        { en: 'independent', pt: 'independente' }
      ],
      drill: { en: 'important', pt: 'importante', hint: 'Add -e at the end (-te → -chee).' }
    },
    {
      id: 'rule-ism-ist',
      enRule: '-ISM / -IST',
      ptRule: '-ISMO / -ISTA',
      formula: 'English -ism → -ismo; -ist → -ista',
      genderTip: '-ismo is masculine ("o turismo"); -ista works for both men & women ("o/a artista").',
      pronunciationTip: 'In -ismo, "s" before "m" sounds like "z" (too-REEZ-moo).',
      examples: [
        { en: 'tourism', pt: 'turismo' },
        { en: 'optimism', pt: 'otimismo' },
        { en: 'artist', pt: 'artista' },
        { en: 'tourist', pt: 'turista' }
      ],
      drill: { en: 'tourist', pt: 'turista', hint: 'ou → u + -ista.' }
    }
  ];

  const SUFFIX_CONVERTER_EXAMPLES = [
    'normally',
    'completely',
    'exactly',
    'directly',
    'information',
    'university',
    'organize',
    'creative',
    'possible',
    'curious',
    'important',
    'natural'
  ];

  // Exact pt-BR overrides & False-Friend guards for deterministic conversion
  const EXACT_CONVERSIONS = {
    // -LY -> -MENTE high-frequency overrides & examples
    normally: { pt: 'normalmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Final -te sounds like "-chee" (nohr-mow-MEHN-chee).' },
    completely: { pt: 'completamente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Final -te sounds like "-chee" (kohm-pleh-tah-MEHN-chee).' },
    exactly: { pt: 'exatamente', rule: '-LY → -MENTE (ct → t)', genderTip: 'Invariable adverb', pronunciationTip: 'Portuguese drops the silent "c" in "ct"; final -te → "-chee".' },
    directly: { pt: 'diretamente', rule: '-LY → -MENTE (ct → t)', genderTip: 'Invariable adverb', pronunciationTip: 'Drops "c" in "ct"; initial di- → "jee", final -te → "chee".' },
    personally: { pt: 'pessoalmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'pessoal + -mente; final -te → "-chee".' },
    generally: { pt: 'geralmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'ge- sounds like soft "zh"; final -te → "-chee".' },
    finally: { pt: 'finalmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Single "l" + -mente; final -te → "-chee".' },
    naturally: { pt: 'naturalmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Single "l" + -mente; final -te → "-chee".' },
    probably: { pt: 'provavelmente', rule: '-BLE → -VEL + -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'provável + -mente; final -te → "-chee".' },
    frequently: { pt: 'frequentemente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'pt-BR writes "qu" cleanly without diaeresis; final -te → "-chee".' },
    rapidly: { pt: 'rapidamente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Initial r sounds like English "H"; final -te → "-chee".' },
    specifically: { pt: 'especificamente', rule: '-CALLY → -CAMENTE', genderTip: 'Invariable adverb', pronunciationTip: 'específica + -mente; final -te → "-chee".' },
    automatically: { pt: 'automaticamente', rule: '-CALLY → -CAMENTE', genderTip: 'Invariable adverb', pronunciationTip: 'automática + -mente; final -te → "-chee".' },
    originally: { pt: 'originalmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Single "l" + -mente; final -te → "-chee".' },
    especially: { pt: 'especialmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Single "l" + -mente; final -te → "-chee".' },
    certainly: { pt: 'certamente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'certa + -mente; final -te → "-chee".' },
    really: { pt: 'realmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Initial r → "H"; single "l" + -mente.' },
    totally: { pt: 'totalmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Single "l" + -mente; final -te → "-chee".' },
    easily: { pt: 'facilmente', rule: '-LY → -MENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Built from "fácil" (easy) + -mente; final -te → "-chee".' },
    possibly: { pt: 'possivelmente', rule: '-BLY → -VELMENTE', genderTip: 'Invariable adverb', pronunciationTip: 'Double s + possível + -mente; final -te → "-chee".' },
    eventually: {
      pt: 'por fim / eventualmente',
      rule: '-LY → -MENTE (False-Friend Nuance)',
      genderTip: 'Use "por fim" or "no final" for "in the end".',
      pronunciationTip: 'Careful: in Brazil "eventualmente" means "occasionally", not "finally"!',
      warning: 'Partial false friend! In pt-BR, "eventualmente" usually means "occasionally" — use "por fim" or "finalmente" for "eventually".',
      sentenceTemplate: 'Por fim, eu quero praticar português.'
    },
    // Suffix rule overrides
    information: { pt: 'informação', rule: '-TION → -ÇÃO', genderTip: 'Always feminine ("a informação").', pronunciationTip: 'Ends in nasal "-SOWNG".' },
    attention: { pt: 'atenção', rule: '-TION → -ÇÃO', genderTip: 'Always feminine ("a atenção").', pronunciationTip: 'Single "t", nasal "-SOWNG".' },
    communication: { pt: 'comunicação', rule: '-TION → -ÇÃO', genderTip: 'Always feminine ("a comunicação").', pronunciationTip: 'Single "m", nasal "-SOWNG".' },
    situation: { pt: 'situação', rule: '-TION → -ÇÃO', genderTip: 'Always feminine ("a situação").', pronunciationTip: 'Ends in nasal "-SOWNG".' },
    education: { pt: 'educação', rule: '-TION → -ÇÃO', genderTip: 'Always feminine ("a educação").', pronunciationTip: 'Ends in nasal "-SOWNG".' },
    decision: { pt: 'decisão', rule: '-SION → -SÃO', genderTip: 'Always feminine ("a decisão").', pronunciationTip: 'Ends in nasal "-ZOWNG".' },
    television: { pt: 'televisão', rule: '-SION → -SÃO', genderTip: 'Always feminine ("a televisão").', pronunciationTip: 'Ends in nasal "-ZOWNG".' },
    university: { pt: 'universidade', rule: '-TY → -DADE', genderTip: 'Always feminine ("a universidade").', pronunciationTip: 'Final "-de" softens to "-jee".' },
    city: { pt: 'cidade', rule: '-TY → -DADE', genderTip: 'Always feminine ("a cidade").', pronunciationTip: 'Final "-de" softens to "-jee".' },
    opportunity: { pt: 'oportunidade', rule: '-TY → -DADE', genderTip: 'Always feminine ("a oportunidade").', pronunciationTip: 'Single "p", final "-de" → "-jee".' },
    reality: { pt: 'realidade', rule: '-TY → -DADE', genderTip: 'Always feminine ("a realidade").', pronunciationTip: 'Initial r → "H", final "-de" → "-jee".' },
    difficulty: { pt: 'dificuldade', rule: '-TY → -DADE', genderTip: 'Always feminine ("a dificuldade").', pronunciationTip: 'Initial di- → "jee", final "-de" → "-jee".' },
    personality: { pt: 'personalidade', rule: '-TY → -DADE', genderTip: 'Always feminine ("a personalidade").', pronunciationTip: 'Final "-de" → "-jee".' },
    humidity: { pt: 'umidade', rule: '-TY → -DADE (pt-BR spelling)', genderTip: 'Always feminine ("a umidade").', pronunciationTip: 'Brazil drops the silent "h" (Portugal keeps "humidade").' },
    organize: { pt: 'organizar', rule: '-IZE → -IZAR', genderTip: 'Regular -AR verb', pronunciationTip: 'Stress on "-ZAHR".', sentenceTemplate: 'Eu preciso organizar isso hoje.' },
    personalize: { pt: 'personalizar', rule: '-IZE → -IZAR', genderTip: 'Regular -AR verb', pronunciationTip: 'Stress on "-ZAHR".', sentenceTemplate: 'Eu quero personalizar o meu plano.' },
    simplify: { pt: 'simplificar', rule: '-FY → -FICAR', genderTip: 'Regular -AR verb', pronunciationTip: 'Stress on "-KAHR".', sentenceTemplate: 'Eu posso simplificar isso agora.' },
    verify: { pt: 'verificar', rule: '-FY → -FICAR', genderTip: 'Regular -AR verb', pronunciationTip: 'Stress on "-KAHR".', sentenceTemplate: 'Eu vou verificar isso agora.' },
    identify: { pt: 'identificar', rule: '-FY → -FICAR', genderTip: 'Regular -AR verb', pronunciationTip: 'Initial "-de-" → "-jee-".', sentenceTemplate: 'Eu consigo identificar a palavra.' },
    creative: { pt: 'criativo', rule: '-IVE → -IVO / -IVA', genderTip: 'Adjective: criativo (m) / criativa (f)', pronunciationTip: 'Final "-o" softens to "-oo"; "-ti-" → "-chee-".', sentenceTemplate: 'Esse plano é muito criativo!' },
    positive: { pt: 'positivo', rule: '-IVE → -IVO / -IVA', genderTip: 'Adjective: positivo (m) / positiva (f)', pronunciationTip: '"s" sounds like "z"; "-ti-" → "-chee-".', sentenceTemplate: 'Isso é muito positivo!' },
    negative: { pt: 'negativo', rule: '-IVE → -IVO / -IVA', genderTip: 'Adjective: negativo (m) / negativa (f)', pronunciationTip: '"-ti-" → "-chee-", final "-o" → "-oo".', sentenceTemplate: 'Não seja negativo!' },
    active: { pt: 'ativo', rule: '-IVE → -IVO / -IVA', genderTip: 'Adjective: ativo (m) / ativa (f)', pronunciationTip: 'Drops silent "c"; "-ti-" → "-chee-".', sentenceTemplate: 'Eu estou muito ativo hoje.' },
    economic: { pt: 'econômico', rule: '-IC → -ICO / -ICA (pt-BR ô)', genderTip: 'Adjective: econômico (m) / econômica (f)', pronunciationTip: 'pt-BR uses closed circumflex "ô" (Portugal writes "económico").', sentenceTemplate: 'Esse café é muito econômico.' },
    academic: { pt: 'acadêmico', rule: '-IC → -ICO / -ICA (pt-BR ê)', genderTip: 'Adjective: acadêmico (m) / acadêmica (f)', pronunciationTip: 'pt-BR uses closed circumflex "ê" (Portugal writes "académico").', sentenceTemplate: 'É um livro acadêmico.' },
    music: { pt: 'música', rule: '-IC → -ICA', genderTip: 'Feminine noun ("a música")', pronunciationTip: 'Stressed MOO-zee-kah.', sentenceTemplate: 'Eu gosto muito de música brasileira.' },
    possible: { pt: 'possível', rule: '-IBLE → -ÍVEL', genderTip: 'Same for m & f; plural: possíveis', pronunciationTip: 'Double s; final "-l" sounds like "-w".', sentenceTemplate: 'Tudo é possível!' },
    impossible: { pt: 'impossível', rule: '-IBLE → -ÍVEL', genderTip: 'Same for m & f', pronunciationTip: 'Final "-l" sounds like "-w".', sentenceTemplate: 'Nada é impossível!' },
    incredible: { pt: 'incrível', rule: '-IBLE → -ÍVEL', genderTip: 'Same for m & f', pronunciationTip: 'Final "-l" sounds like "-w".', sentenceTemplate: 'O Brasil é incrível!' },
    comfortable: { pt: 'confortável', rule: '-ABLE → -ÁVEL', genderTip: 'Same for m & f', pronunciationTip: '"nf" replaces "mf"; final "-l" → "-w".', sentenceTemplate: 'A casa é muito confortável.' },
    curious: { pt: 'curioso', rule: '-OUS → -OSO / -OSA', genderTip: 'Adjective: curioso (m) / curiosa (f)', pronunciationTip: 'koo-ree-OH-zoo (closed ô in m).', sentenceTemplate: 'Eu estou curioso para aprender!' },
    delicious: { pt: 'delicioso', rule: '-OUS → -OSO / -OSA', genderTip: 'Adjective: delicioso (m) / deliciosa (f)', pronunciationTip: '"de-" → "jee-" in Brazil.', sentenceTemplate: 'O pão de queijo está delicioso!' },
    famous: { pt: 'famoso', rule: '-OUS → -OSO / -OSA', genderTip: 'Adjective: famoso (m) / famosa (f)', pronunciationTip: 'fah-MOH-zoo.', sentenceTemplate: 'Esse lugar é muito famoso.' },
    important: { pt: 'importante', rule: '-ANT → -ANTE', genderTip: 'Same for m & f!', pronunciationTip: 'Final "-te" → "-chee".', sentenceTemplate: 'Praticar todos os dias é muito importante.' },
    different: { pt: 'diferente', rule: '-ENT → -ENTE', genderTip: 'Same for m & f!', pronunciationTip: 'di- → "jee", final "-te" → "-chee".', sentenceTemplate: 'Isso é bem diferente!' },
    excellent: { pt: 'excelente', rule: '-ENT → -ENTE', genderTip: 'Same for m & f!', pronunciationTip: 'eh-seh-LEHN-chee.', sentenceTemplate: 'Excelente ideia!' },
    natural: { pt: 'natural', rule: '-AL → -AL', genderTip: 'Same for m & f!', pronunciationTip: 'Final "-l" sounds like "-w" (nah-too-ROW).', sentenceTemplate: 'Esse suco é 100% natural.' },
    message: { pt: 'mensagem', rule: '-AGE → -AGEM', genderTip: 'Always feminine ("a mensagem")', pronunciationTip: 'Ends in soft "zhayng".', sentenceTemplate: 'Eu recebi a sua mensagem.' },
    language: { pt: 'linguagem / idioma', rule: '-AGE → -AGEM (Usage Note)', genderTip: 'Use "idioma" or "língua" for a spoken language like Portuguese.', pronunciationTip: 'A língua portuguesa = the Portuguese language.', sentenceTemplate: 'Eu gosto do idioma português.' },
    tourist: { pt: 'turista', rule: '-IST → -ISTA', genderTip: 'Same for m & f ("o turista / a turista")', pronunciationTip: 'too-REES-tah.', sentenceTemplate: 'Eu sou turista no Rio.' },
    artist: { pt: 'artista', rule: '-IST → -ISTA', genderTip: 'Same for m & f ("o artista / a artista")', pronunciationTip: 'ahr-CHEES-tah.', sentenceTemplate: 'Ela é uma ótima artista.' },
    tourism: { pt: 'turismo', rule: '-ISM → -ISMO', genderTip: 'Masculine noun ("o turismo")', pronunciationTip: 'too-REEZ-moo.', sentenceTemplate: 'O turismo no Brasil é muito forte.' }
  };

  const FALSE_FRIEND_ENGLISH_GUARDS = {
    pasta: {
      pt: 'macarrão',
      warning: 'False Friend! Portuguese "pasta" means folder, briefcase, or toothpaste — say "macarrão" for pasta/spaghetti!'
    },
    push: {
      pt: 'empurrar',
      warning: 'False Friend! Portuguese "puxar" means to PULL — use "empurrar" (sign: EMPURRE) for PUSH!'
    },
    pretend: {
      pt: 'fingir',
      warning: 'False Friend! Portuguese "pretender" means to intend/plan — use "fingir" for to pretend!'
    },
    parents: {
      pt: 'pais',
      warning: 'False Friend! Portuguese "parentes" means relatives — use "meus pais" for mom and dad!'
    },
    exquisite: {
      pt: 'maravilhoso / requintado',
      warning: 'False Friend! Portuguese "esquisito" means weird/strange — never use it as a compliment!'
    },
    library: {
      pt: 'biblioteca',
      warning: 'False Friend! Portuguese "livraria" is a bookstore — a library is "biblioteca"!'
    },
    balcony: {
      pt: 'varanda / sacada',
      warning: 'False Friend! Portuguese "balcão" is a shop counter — a balcony is "varanda" or "sacada"!'
    },
    actual: {
      pt: 'real / verdadeiro',
      warning: 'False Friend! Portuguese "atual" means current/present-day — "actual" is "real" or "verdadeiro"!'
    },
    actually: {
      pt: 'na verdade',
      warning: 'False Friend! Portuguese "atualmente" means currently/nowadays — "actually" is "na verdade"!'
    },
    realize: {
      pt: 'perceber',
      warning: 'False Friend! Portuguese "realizar" means to accomplish/carry out — "to realize" is "perceber"!'
    },
    compromise: {
      pt: 'acordo / meio-termo',
      warning: 'False Friend! Portuguese "compromisso" means appointment/commitment — a compromise is "acordo" or "meio-termo"!'
    },
    fabric: {
      pt: 'tecido',
      warning: 'False Friend! Portuguese "fábrica" means factory — cloth/fabric is "tecido"!'
    },
    novel: {
      pt: 'romance',
      warning: 'False Friend! Portuguese "novela" means TV soap opera — a novel (book) is "um romance"!'
    }
  };

  const NON_ADVERB_LY_EXCLUSIONS = {
    only: { pt: 'só / somente', note: 'Not a -ly adverb formed from an adjective — use "só" or "somente" (and "apenas").' },
    early: { pt: 'cedo', note: 'Not a -ly suffix rule — "early" in Portuguese is "cedo"!' },
    family: { pt: 'família', note: '"Family" is a noun ending in -y (not -ly) — in pt-BR it is "a família"!' },
    reply: { pt: 'responder / resposta', note: '"Reply" ends in -ply (not -ly) — use "responder" (verb) or "resposta" (noun).' },
    ugly: { pt: 'feio / feia', note: '"Ugly" is a core adjective (not -ly adverb) — in pt-BR: "feio" (m) / "feia" (f).' },
    belly: { pt: 'barriga', note: '"Belly" is a noun ending in -lly — in pt-BR it is "a barriga".' },
    july: { pt: 'julho', note: 'Month name (not a -ly adverb) — July in pt-BR is "julho" (lowercase!).' },
    fly: { pt: 'voar / mosca', note: 'Short root word ending in -ly — "voar" (to fly) or "mosca" (fly).' },
    my: { pt: 'meu / minha', note: 'Possessive word — use "meu" (m) or "minha" (f).' },
    holy: { pt: 'sagrado / santo', note: 'Core adjective — "sagrado(a)" or "santo(a)" (not "-mente").' },
    silly: { pt: 'bobo / boba', note: 'Core adjective — "bobo" (m) or "boba" (f).' },
    friendly: { pt: 'amigável / simpático', note: 'Adjective ending in -ly (not an adverb!) — use "amigável" or "simpático(a)".' },
    lovely: { pt: 'adorável / lindo', note: 'Adjective ending in -ly (not an adverb!) — use "adorável" or "lindo(a)".' },
    lonely: { pt: 'solitário / sozinho', note: 'Adjective ending in -ly (not an adverb!) — use "solitário(a)" or "sozinho(a)".' }
  };

  function convertEnglishWordToPtBr(enWord) {
    const raw = String(enWord || '').trim();
    if (!raw) {
      return {
        ok: false,
        en: '',
        pt: '',
        rule: '',
        genderTip: '',
        pronunciationTip: '',
        warning: 'Type a single English word (e.g., normally, information, organize).',
        sentenceTemplate: '',
        isHeuristic: false
      };
    }

    if (/[<>=/"';]/.test(raw) || !/^[a-zA-Z]+(?:-[a-zA-Z]+)*$/.test(raw)) {
      return {
        ok: false,
        en: raw,
        pt: '',
        rule: 'Enter a single English word (letters only)',
        genderTip: '',
        pronunciationTip: '',
        warning: 'Enter a single English word using letters only (no punctuation, symbols, or multiple words).',
        sentenceTemplate: '',
        isHeuristic: false
      };
    }

    const clean = raw.toLowerCase();
    const letterCount = clean.replace(/[^a-z]/g, '').length;
    if (letterCount < 2) {
      return {
        ok: false,
        en: raw,
        pt: '',
        rule: 'Enter a single English word (letters only)',
        genderTip: '',
        pronunciationTip: '',
        warning: 'Enter an English word with at least 2 letters.',
        sentenceTemplate: '',
        isHeuristic: false
      };
    }

    if (NON_ADVERB_LY_EXCLUSIONS[clean]) {
      const excl = NON_ADVERB_LY_EXCLUSIONS[clean];
      return {
        ok: true,
        en: clean,
        pt: excl.pt,
        rule: 'Non-Adverb -LY Exclusion',
        genderTip: 'Core vocabulary word (does not take -mente).',
        pronunciationTip: 'Tap Listen to hear the natural pt-BR pronunciation.',
        warning: excl.note,
        sentenceTemplate: `Em português brasileiro: "${excl.pt}".`,
        isHeuristic: false
      };
    }

    if (FALSE_FRIEND_ENGLISH_GUARDS[clean]) {
      const guard = FALSE_FRIEND_ENGLISH_GUARDS[clean];
      return {
        ok: true,
        en: clean,
        pt: guard.pt,
        rule: 'False-Friend Guard (Falso Cognato)',
        genderTip: 'Use the genuine pt-BR word above instead of the English lookalike.',
        pronunciationTip: 'Tap Listen to hear the authentic pt-BR word.',
        warning: guard.warning,
        sentenceTemplate: `Em português brasileiro, a palavra certa é "${guard.pt}".`,
        isHeuristic: false
      };
    }

    if (EXACT_CONVERSIONS[clean]) {
      const exact = EXACT_CONVERSIONS[clean];
      const isVerb = exact.pt.endsWith('ar') && exact.rule.indexOf('AR') !== -1 || exact.rule.includes('-IZAR') || exact.rule.includes('-FICAR');
      const isAdverb = exact.rule.includes('-MENTE');
      const defaultSentence = isAdverb
        ? `Eu falo português ${exact.pt}.`
        : isVerb
          ? `Eu preciso ${exact.pt} isso hoje.`
          : `Isso é ${exact.pt}.`;
      return {
        ok: true,
        en: clean,
        pt: exact.pt,
        rule: exact.rule,
        genderTip: exact.genderTip,
        pronunciationTip: exact.pronunciationTip,
        warning: exact.warning || '',
        sentenceTemplate: exact.sentenceTemplate || defaultSentence,
        isHeuristic: false
      };
    }

    // Check if user typed a Portuguese false friend directly
    const ffMatch = FALSE_FRIENDS.find((f) => f.pt.toLowerCase() === clean);
    if (ffMatch) {
      return {
        ok: true,
        en: clean,
        pt: ffMatch.pt.toLowerCase(),
        rule: 'False-Friend Trap Check',
        genderTip: `Real meaning in pt-BR: ${ffMatch.realMeaning}`,
        pronunciationTip: ffMatch.trapWarning,
        warning: ffMatch.trapWarning,
        sentenceTemplate: ffMatch.examplePt,
        isHeuristic: false
      };
    }

    // General deterministic suffix engine (heuristic)
    let pt = '';
    let rule = '';
    let genderTip = '';
    let pronunciationTip = '';
    let sentenceTemplate = '';

    if (clean.length > 5 && clean.endsWith('cally')) {
      pt = clean.slice(0, -5) + 'camente';
      rule = '-CALLY → -CAMENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Final "-te" softens to "-chee" in Brazil.';
      sentenceTemplate = `Isso funciona ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('bly')) {
      pt = clean.slice(0, -3) + 'velmente';
      rule = '-BLY → -VELMENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Final "-te" softens to "-chee".';
      sentenceTemplate = `Eu vou fazer isso ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ctly')) {
      pt = clean.slice(0, -4) + 'tamente';
      rule = '-CTLY → -TAMENTE (ct → t)';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Silent "c" drops; final "-te" → "-chee".';
      sentenceTemplate = `Eu quero falar ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ily')) {
      pt = clean.slice(0, -3) + 'ilmente';
      rule = '-ILY → -ILMENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Final "-te" softens to "-chee".';
      sentenceTemplate = `Eu aprendo ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ally')) {
      pt = clean.slice(0, -4) + 'almente';
      rule = '-LY → -MENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Single "l" + -mente; final "-te" → "-chee".';
      sentenceTemplate = `Eu falo português ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ively')) {
      pt = clean.slice(0, -5) + 'ivamente';
      rule = '-IVELY → -IVAMENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Final "-te" softens to "-chee".';
      sentenceTemplate = `Eu pratico ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ately')) {
      pt = clean.slice(0, -5) + 'atamente';
      rule = '-ATELY → -ATAMENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Final "-te" softens to "-chee".';
      sentenceTemplate = `Eu vou começar ${pt}.`;
    } else if (clean.length > 3 && clean.endsWith('ly')) {
      const stem = clean.slice(0, -2).replace(/e$/, 'a');
      pt = stem + 'mente';
      rule = '-LY → -MENTE';
      genderTip = 'Invariable adverb';
      pronunciationTip = 'Final "-te" softens to "-chee" in pt-BR.';
      sentenceTemplate = `Eu quero fazer isso ${pt}.`;
    } else if (clean.length > 5 && clean.endsWith('ation')) {
      pt = clean.slice(0, -5) + 'ação';
      rule = '-TION → -ÇÃO';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Ends in nasal "-SOWNG".';
      sentenceTemplate = `Eu preciso dessa ${pt}.`;
    } else if (clean.length > 5 && clean.endsWith('ction')) {
      pt = clean.slice(0, -5) + 'ção';
      rule = '-TION → -ÇÃO';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Ends in nasal "-SOWNG".';
      sentenceTemplate = `Eu gosto dessa ${pt}.`;
    } else if (clean.length > 5 && clean.endsWith('tion')) {
      pt = clean.slice(0, -4) + 'ção';
      rule = '-TION → -ÇÃO';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Ends in nasal "-SOWNG".';
      sentenceTemplate = `Essa ${pt} é importante.`;
    } else if (clean.length > 5 && clean.endsWith('sion')) {
      pt = clean.slice(0, -4) + 'são';
      rule = '-SION → -SÃO';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Ends in nasal "-ZOWNG / -SOWNG".';
      sentenceTemplate = `Essa ${pt} é ótima.`;
    } else if (clean.length > 4 && clean.endsWith('ity')) {
      pt = clean.slice(0, -3) + 'idade';
      rule = '-TY → -DADE';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Final "-de" softens to "-jee" in Brazil.';
      sentenceTemplate = `Essa ${pt} é muito legal.`;
    } else if (clean.length > 4 && clean.endsWith('ty')) {
      pt = clean.slice(0, -2) + 'dade';
      rule = '-TY → -DADE';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Final "-de" softens to "-jee".';
      sentenceTemplate = `Essa ${pt} é importante.`;
    } else if (clean.length > 4 && (clean.endsWith('ize') || clean.endsWith('ise'))) {
      pt = clean.slice(0, -3) + 'izar';
      rule = '-IZE → -IZAR';
      genderTip = 'Regular -AR verb';
      pronunciationTip = 'Stress on "-ZAHR".';
      sentenceTemplate = `Eu preciso ${pt} isso hoje.`;
    } else if (clean.length > 4 && clean.endsWith('ify')) {
      pt = clean.slice(0, -3) + 'ificar';
      rule = '-FY → -FICAR';
      genderTip = 'Regular -AR verb';
      pronunciationTip = 'Stress on "-KAHR".';
      sentenceTemplate = `Eu quero ${pt} isso agora.`;
    } else if (clean.length > 4 && clean.endsWith('ous')) {
      pt = clean.slice(0, -3) + 'oso';
      rule = '-OUS → -OSO / -OSA';
      genderTip = 'Adjective: -oso (m) / -osa (f)';
      pronunciationTip = 'Final "-o" softens to "-oo".';
      sentenceTemplate = `Isso é muito ${pt}.`;
    } else if (clean.length > 5 && clean.endsWith('able')) {
      pt = clean.slice(0, -4) + 'ável';
      rule = '-ABLE → -ÁVEL';
      genderTip = 'Same for m & f!';
      pronunciationTip = 'Final "-l" sounds like "-w".';
      sentenceTemplate = `Isso é muito ${pt}.`;
    } else if (clean.length > 5 && clean.endsWith('ible')) {
      pt = clean.slice(0, -4) + 'ível';
      rule = '-IBLE → -ÍVEL';
      genderTip = 'Same for m & f!';
      pronunciationTip = 'Final "-l" sounds like "-w".';
      sentenceTemplate = `Isso é ${pt}!`;
    } else if (clean.length > 4 && clean.endsWith('age')) {
      pt = clean.slice(0, -3) + 'agem';
      rule = '-AGE → -AGEM';
      genderTip = 'Always feminine ("a ...")';
      pronunciationTip = 'Ends in soft "-zhayng".';
      sentenceTemplate = `Eu gostei da ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ive')) {
      pt = clean.slice(0, -3) + 'ivo';
      rule = '-IVE → -IVO / -IVA';
      genderTip = 'Adjective: -ivo (m) / -iva (f)';
      pronunciationTip = 'Final "-o" softens to "-oo".';
      sentenceTemplate = `Isso é muito ${pt}.`;
    } else if (clean.length > 3 && clean.endsWith('ic')) {
      pt = clean.slice(0, -2) + 'ico';
      rule = '-IC → -ICO / -ICA';
      genderTip = 'Adjective: -ico (m) / -ica (f)';
      pronunciationTip = 'Final "-o" softens to "-oo".';
      sentenceTemplate = `Isso é ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ism')) {
      pt = clean.slice(0, -3) + 'ismo';
      rule = '-ISM → -ISMO';
      genderTip = 'Masculine noun ("o ...")';
      pronunciationTip = '"sm" sounds like "zm".';
      sentenceTemplate = `O ${pt} é interessante.`;
    } else if (clean.length > 4 && clean.endsWith('ist')) {
      pt = clean.slice(0, -3) + 'ista';
      rule = '-IST → -ISTA';
      genderTip = 'Same for m & f ("o / a ...")';
      pronunciationTip: 'Clear "-EES-tah".';
      sentenceTemplate = `Ele é um ótimo ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ant')) {
      pt = clean + 'e';
      rule = '-ANT → -ANTE';
      genderTip = 'Same for m & f!';
      pronunciationTip = 'Final "-te" softens to "-chee".';
      sentenceTemplate = `Isso é ${pt}.`;
    } else if (clean.length > 4 && clean.endsWith('ent')) {
      pt = clean + 'e';
      rule = '-ENT → -ENTE';
      genderTip = 'Same for m & f!';
      pronunciationTip = 'Final "-te" softens to "-chee".';
      sentenceTemplate = `Isso é ${pt}.`;
    } else if (clean.length > 3 && clean.endsWith('al')) {
      pt = clean;
      rule = '-AL → -AL';
      genderTip = 'Same for m & f!';
      pronunciationTip = 'Final "-l" sounds like "-w" in Brazil.';
      sentenceTemplate = `Isso é muito ${pt}.`;
    } else {
      return {
        ok: false,
        en: clean,
        pt: '',
        rule: 'No suffix pattern matched',
        genderTip: 'Try a Latinate English word ending in -ly, -tion, -ty, -ize, -fy, -ous, -able/-ible, -ive, -ic, -ant/-ent, or -al.',
        pronunciationTip: 'Everyday Germanic words (like "bread", "house", "water") are learned as core Brazilian words (pão, casa, água).',
        warning: `"${clean}" does not follow one of the 12 Latinate suffix rules — check Phrasebook or ask Tutor Ana!`,
        sentenceTemplate: '',
        isHeuristic: true
      };
    }

    return {
      ok: true,
      en: clean,
      pt,
      rule,
      genderTip,
      pronunciationTip,
      warning: 'Pattern estimate — verify spelling/accent with Listen or your Brazilian tutor if unsure.',
      sentenceTemplate,
      isHeuristic: true
    };
  }

  // 10. GENERATIVE SENTENCE FORGE SLOTS (Frame x Cognate Verb x -MENTE Adverb)
  const GENERATIVE_FORGE_SLOTS = {
    frames: [
      { id: 'gf-quero', pt: 'Eu quero', en: 'I want to' },
      { id: 'gf-preciso', pt: 'Eu preciso', en: 'I need to' },
      { id: 'gf-posso', pt: 'Eu posso', en: 'I can' },
      { id: 'gf-tenho', pt: 'Eu tenho que', en: 'I have to' },
      { id: 'gf-vou', pt: 'Eu vou', en: 'I am going to' },
      { id: 'gf-agente', pt: 'A gente vai', en: 'We are going to' }
    ],
    cognateVerbs: [
      { id: 'gv-organizar', pt: 'organizar isso', en: 'organize this', rule: '-IZE → -IZAR' },
      { id: 'gv-simplificar', pt: 'simplificar tudo', en: 'simplify everything', rule: '-FY → -FICAR' },
      { id: 'gv-verificar', pt: 'verificar os detalhes', en: 'verify the details', rule: '-FY → -FICAR' },
      { id: 'gv-personalizar', pt: 'personalizar o plano', en: 'personalize the plan', rule: '-IZE → -IZAR' },
      { id: 'gv-praticar', pt: 'praticar português', en: 'practice Portuguese', rule: '-AR regular' },
      { id: 'gv-decidir', pt: 'decidir agora', en: 'decide now', rule: '-IR regular' }
    ],
    menteAdverbs: [
      { id: 'ga-normalmente', pt: 'normalmente', en: 'normally' },
      { id: 'ga-completamente', pt: 'completamente', en: 'completely' },
      { id: 'ga-exatamente', pt: 'exatamente assim', en: 'exactly like this' },
      { id: 'ga-diretamente', pt: 'diretamente', en: 'directly' },
      { id: 'ga-rapidamente', pt: 'rapidamente', en: 'rapidly' },
      { id: 'ga-naturalmente', pt: 'naturalmente', en: 'naturally' }
    ]
  };

  // 11. 4-LEVER FLUENCY FOCUS MODEL ("Stop Rote Memorizing — Focus Here First")
  const FLUENCY_FOCUS_MODEL = {
    headline: 'Stop Rote Memorizing — Focus Here First',
    subheadline: 'English already shares ~1,500+ Latinate words with pt-BR. Use generative rules to create words on demand and spend your SRS memory on Brazilian glue.',
    levers: [
      {
        rank: 1,
        title: 'Generative Word-Conversion Rules (1 Rule = 500 Words)',
        whyItBeatsRote: 'Converting -ly → -mente (normally → normalmente) and 11 sibling rules unlocks hundreds of words immediately instead of drilling them one by one.',
        targetAction: 'hacks'
      },
      {
        rank: 2,
        title: 'Generative Sentence Assembly (Frame × Verb × Adverb)',
        whyItBeatsRote: 'Snap 6 power frames (eu quero, eu preciso, a gente vai) onto cognate verbs and -mente adverbs to say hundreds of real sentences right away.',
        targetAction: 'patterns'
      },
      {
        rank: 3,
        title: 'Ear-First Connected Speech (tô / cê / pro / pra)',
        whyItBeatsRote: 'Hear how generated words sound in Brazil (-te → -chee, -ção → -sowng) and decode natural street reductions before reading.',
        targetAction: 'sounds'
      },
      {
        rank: 4,
        title: 'Targeted SRS Only for Non-Cognates & Misses',
        whyItBeatsRote: 'Don’t waste flashcard slots on transparent cognates; reserve daily SRS reviews for core non-cognates, irregulars, false friends, and missed items.',
        targetAction: 'flashcards'
      }
    ]
  };

  FB.RESEARCH_PACK = {
    FALSE_FRIENDS,
    POWER_CHUNKS,
    MINIMAL_PAIRS,
    CONNECTED_SPEECH,
    STREET_BRAZIL_DRILL,
    PLAYBOOK_CARDS,
    POWER_CHUNK_IDS,
    COGNATE_ITEM_IDS,
    isCognateText,
    STORY_CLOZE_TARGETS,
    SUFFIX_HACK_RULES,
    SUFFIX_CONVERTER_EXAMPLES,
    convertEnglishWordToPtBr,
    GENERATIVE_FORGE_SLOTS,
    FLUENCY_FOCUS_MODEL
  };
})(window);
