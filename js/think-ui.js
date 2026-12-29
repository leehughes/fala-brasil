(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { Storage, Audio, SFX } = FB;

  // 6 Guided "Language Transfer / Think-in-Portuguese" Tracks — Zero Rote Memorization!
  const THINK_TRACKS = [
    {
      id: 'track-mente-izar',
      num: 1,
      icon: '⚡',
      accent: 'gold',
      title: 'Unlock 500 Words in 3 Minutes',
      subtitle: '-LY → -MENTE + -IZE → -IZAR + Power Frame "Eu quero"',
      time: '3 min',
      unlockNote: 'Zero flashcards: construct real Brazilian sentences directly from English.',
      steps: [
        {
          kind: 'discover',
          badge: 'Step 1 · Pattern Discovery',
          coach: 'You already know hundreds of Brazilian Portuguese adverbs! Whenever an English word ends in -LY, swap -LY for -MENTE. In Brazil, the final -te softens to a gentle "chee"!',
          formula: { from: 'normally', arrow: '-LY → -MENTE', to: 'normalmente', phonetic: 'nohr-mow-MEHN-chee' },
          speakPt: 'normalmente',
          prompt: 'Tap to build the Brazilian Portuguese for "completely":',
          options: ['completamente', 'completomente', 'completação'],
          answer: 'completamente',
          why: 'complete + mente = completamente! Hear how smoothly it flows in pt-BR.'
        },
        {
          kind: 'build',
          badge: 'Step 2 · Rapid Conversion',
          coach: 'Try two more right away — don\'t memorize, just apply the rule! What is "exactly" in Brazilian Portuguese?',
          formula: { from: 'exact + -ly', arrow: 'x sounds like "z"!', to: 'exatamente', phonetic: 'eh-zah-tah-MEHN-chee' },
          speakPt: 'exatamente',
          prompt: 'Pick the authentic Brazilian Portuguese for "directly":',
          options: ['diretamente', 'directamente', 'diretão'],
          answer: 'diretamente',
          why: 'Brazilian Portuguese drops the silent "c" from English "direct" → diretamente!'
        },
        {
          kind: 'build',
          badge: 'Step 3 · Add Verb Magic (-IZE → -IZAR)',
          coach: 'Now unlock hundreds of verbs! Swap English -IZE for -IZAR. Even better: when you put "Eu quero" (I want) in front, you DON\'T need to conjugate the second verb at all!',
          formula: { from: 'I want + organize', arrow: 'Eu quero + -IZAR', to: 'Eu quero organizar', phonetic: 'eh-oo KEH-roo ohr-gah-nee-ZAHR' },
          speakPt: 'Eu quero organizar',
          prompt: 'How do you say "I want to personalize" without conjugating a single verb?',
          options: ['Eu quero personalizar', 'Eu quero personalizo', 'Eu sou personalizar'],
          answer: 'Eu quero personalizar',
          why: 'Carrier frame "Eu quero" + infinitive "personalizar" = instant fluency!'
        },
        {
          kind: 'speak',
          badge: 'Step 4 · Combine Into Real Speech!',
          coach: 'Now snap ALL THREE pieces together! Pause for 3 seconds and SAY THIS OUT LOUD before revealing:',
          enTarget: 'Normally, I want to organize everything.',
          hint: 'normalmente + eu quero + organizar + tudo',
          ptAnswer: 'Normalmente, eu quero organizar tudo.',
          phonetic: 'nohr-mow-MEHN-chee, eh-oo KEH-roo ohr-gah-nee-ZAHR TOO-doo',
          why: 'You just built a 5-word authentic Brazilian sentence using patterns you already knew from English!'
        },
        {
          kind: 'build',
          badge: 'Step 5 · Add -FY → -FICAR ("Eu preciso")',
          coach: 'Another instant verb factory: English -FY becomes -FICAR (simplify → simplificar, verify → verificar). Pair with "Eu preciso" (I need):',
          formula: { from: 'I need + simplify', arrow: 'Eu preciso + -FICAR', to: 'Eu preciso simplificar', phonetic: 'eh-oo preh-SEE-zoo seem-plee-fee-KAHR' },
          speakPt: 'Eu preciso simplificar',
          prompt: 'Build: "I need to verify directly."',
          options: ['Eu preciso verificar diretamente.', 'Eu sou verificar diretamente.', 'Eu preciso verifico diretamente.'],
          answer: 'Eu preciso verificar diretamente.',
          why: 'No conjugation needed after "Eu preciso" — just snap on verificar + diretamente!'
        },
        {
          kind: 'speak',
          badge: 'Step 6 · Track 1 Boss Sentence',
          coach: 'Final check! Pause, build it in your head, and say it out loud in Brazilian Portuguese:',
          enTarget: 'Exactly! I want to simplify everything completely.',
          hint: 'exatamente + eu quero + simplificar + tudo + completamente',
          ptAnswer: 'Exatamente! Eu quero simplificar tudo completamente.',
          phonetic: 'eh-zah-tah-MEHN-chee! eh-oo KEH-roo seem-plee-fee-KAHR TOO-doo kohm-pleh-tah-MEHN-chee',
          why: 'Track 1 Complete! You now own the -MENTE, -IZAR, and -FICAR engines.'
        }
      ]
    },
    {
      id: 'track-cao-dade',
      num: 2,
      icon: '🧲',
      accent: 'teal',
      title: 'The Noun Factory (-ÇÃO & -DADE)',
      subtitle: 'Turn 1,000+ English -TION / -TY / -BLE words into natural Brazil speech',
      time: '3 min',
      unlockNote: 'Bonus hack: ALL -ção and -dade words are feminine ("a ...") — zero guessing!',
      steps: [
        {
          kind: 'discover',
          badge: 'Step 1 · -TION → -ÇÃO (Always Feminine!)',
          coach: 'Swap English -TION for Brazilian -ÇÃO ("sowng" through your nose). Every single one is feminine ("a" / "uma")!',
          formula: { from: 'information', arrow: '-TION → -ÇÃO', to: 'a informação', phonetic: 'ah eeng-fohr-mah-SOWNG' },
          speakPt: 'a informação',
          prompt: 'Convert "the situation" to Brazilian Portuguese:',
          options: ['a situação', 'o situação', 'a situidade'],
          answer: 'a situação',
          why: 'Always feminine "a" + -ção → a situação!'
        },
        {
          kind: 'discover',
          badge: 'Step 2 · -TY → -DADE (Always Feminine!)',
          coach: 'Swap English -TY for -DADE (final "-de" sounds like soft "jee" in Brazil!). Also 100% feminine!',
          formula: { from: 'the city / opportunity', arrow: '-TY → -DADE', to: 'a cidade / a oportunidade', phonetic: 'ah see-DAH-jee / oh-pohr-too-nee-DAH-jee' },
          speakPt: 'a cidade, a oportunidade',
          prompt: 'How do you say "the reality" in Brazilian Portuguese?',
          options: ['a realidade', 'o realidade', 'a realção'],
          answer: 'a realidade',
          why: 'real + idade → a realidade (hee-ah-lee-DAH-jee — remember initial R sounds like H!).'
        },
        {
          kind: 'build',
          badge: 'Step 3 · Add -BLE → -VEL Adjectives',
          coach: 'English -BLE becomes -VEL (final L sounds like "w/oo": incrível = eeng-KREE-vew!). Even better: -VEL adjectives NEVER change for masculine or feminine!',
          formula: { from: 'incredible / possible', arrow: '-BLE → -VEL', to: 'incrível / possível', phonetic: 'eeng-KREE-vew / poh-SEE-vew' },
          speakPt: 'A cidade é incrível!',
          prompt: 'Build: "The opportunity is incredible!"',
          options: ['A oportunidade é incrível!', 'O oportunidade está incrível!', 'A oportunidade é incrívella!'],
          answer: 'A oportunidade é incrível!',
          why: 'Feminine "a oportunidade" + SER "é" + gender-neutral "incrível"!'
        },
        {
          kind: 'speak',
          badge: 'Step 4 · Say It Out Loud!',
          coach: 'Combine "Eu preciso de" (I need + noun) with our -ÇÃO factory. Say it out loud BEFORE tapping Reveal:',
          enTarget: 'Excuse me, I need information.',
          hint: 'Com licença + eu preciso de + informação',
          ptAnswer: 'Com licença, eu preciso de informação.',
          phonetic: 'kohm lee-SEN-sah, eh-oo preh-SEE-zoo jee eeng-fohr-mah-SOWNG',
          why: 'Notice "precisar de" before a noun, whereas no "de" before another verb!'
        },
        {
          kind: 'speak',
          badge: 'Step 5 · Track 2 Boss Sentence',
          coach: 'Put 3 rules together in one shot! Pause and speak aloud first:',
          enTarget: 'Normally, the city is completely incredible!',
          hint: 'Normalmente + a cidade + é + completamente + incrível',
          ptAnswer: 'Normalmente, a cidade é completamente incrível!',
          phonetic: 'nohr-mow-MEHN-chee, ah see-DAH-jee eh kohm-pleh-tah-MEHN-chee eeng-KREE-vew',
          why: 'Three cognate factories working together in real Brazilian Portuguese!'
        }
      ]
    },
    {
      id: 'track-ser-estar-switch',
      num: 3,
      icon: '🔀',
      accent: 'green',
      title: 'The SER vs. ESTAR Mental Switch',
      subtitle: 'Master your tutor\'s #1 homework rule without memorizing giant tables',
      time: '3 min',
      unlockNote: 'Directly automates your 47-blank tutor homework pack + Street Brazil "tô / tá".',
      steps: [
        {
          kind: 'discover',
          badge: 'Step 1 · Two Decisions, Always in Order',
          coach: 'Never translate "am / is / are" directly. Ask ONE question first: Is it WHO/WHAT someone is (SER) or HOW/WHERE right now (ESTAR)?',
          formula: { from: 'Origin vs. Location', arrow: 'SER (da) vs. ESTAR (na)', to: 'Sou da Inglaterra · Estou no Rio', phonetic: 'soh dah eeng-glah-TEH-hah · es-TOH noo HEE-oo' },
          speakPt: 'Eu sou da Inglaterra, mas estou no Rio.',
          prompt: 'Which sentence means "Camila is FROM Spain" (her origin)?',
          options: ['Camila é da Espanha.', 'Camila está na Espanha.', 'Camila sou da Espanha.'],
          answer: 'Camila é da Espanha.',
          why: '"é da" = IS FROM (permanent origin = SER). "está na" = IS IN right now (ESTAR).'
        },
        {
          kind: 'build',
          badge: 'Step 2 · The "With" Feeling Shortcut',
          coach: 'In Brazil, you don\'t "be" hungry, thirsty, hot, or sleepy — you are WITH them (estar com)! And the magic shortcut: com fome / com sede / com calor / com sono NEVER change endings!',
          formula: { from: 'I am hungry / thirsty', arrow: 'ESTAR + com ...', to: 'Eu estou com fome / com sede', phonetic: 'eh-oo es-TOH kohm FOH-mee / SEH-jee' },
          speakPt: 'Nós estamos com fome e com sede.',
          prompt: 'How do you say "We are hungry and thirsty"?',
          options: ['Nós estamos com fome e com sede.', 'Nós somos com fomes e sedes.', 'Nós estamos fomes e sedes.'],
          answer: 'Nós estamos com fome e com sede.',
          why: 'ESTAR + invariant "com fome / com sede" — zero gender or plural endings to worry about!'
        },
        {
          kind: 'build',
          badge: 'Step 3 · The #1 Meaning-Flip Trap',
          coach: 'Watch how SER vs. ESTAR completely flips meaning on people! "Eu sou chato" means "I am a boring/annoying person" — whereas "bored right now" is ESTAR + entediado(a)!',
          formula: { from: 'boring vs. bored', arrow: 'SER chato ≠ ESTAR entediado', to: 'O filme é chato · Estou entediado', phonetic: 'oo FEEW-mee eh SHAH-too · es-TOH ehn-teh-jee-AH-doo' },
          speakPt: 'O filme é chato, então eu estou entediado.',
          prompt: 'Pick the sentence that means "He is funny, and today he is tired":',
          options: ['Ele é engraçado, e hoje está cansado.', 'Ele está engraçado, e hoje é cansado.', 'Ele é engraçado, e hoje é cansado.'],
          answer: 'Ele é engraçado, e hoje está cansado.',
          why: 'Funny = lasting trait (é); tired today = temporary state (está)!'
        },
        {
          kind: 'discover',
          badge: 'Step 4 · Real Street Brazil Shortcut ("Tô / Tá")',
          coach: 'In real Brazilian speech, people almost always drop "es-" from estar! "Eu estou" → "Tô", "Você está" → "Cê tá". Know both so your tutor and Rio locals both click!',
          formula: { from: 'Eu estou cansado', arrow: 'Street Brazil', to: 'Tô cansado! · Cê tá bem?', phonetic: 'toh kahn-SAH-doo! · seh tah bayng?' },
          speakPt: 'Tô com fome! Cê tá bem?',
          prompt: 'When a Brazilian friend says "Tô atrasado!", what did they just say?',
          options: ['I am late! (Estou atrasado)', 'I am tall! (Sou alto)', 'I am English! (Sou inglês)'],
          answer: 'I am late! (Estou atrasado)',
          why: '"Tô" = "Estou"! Instant ear-unlock for real Brazilian conversations.'
        },
        {
          kind: 'speak',
          badge: 'Step 5 · Track 3 Boss Sentence',
          coach: 'Build this full 3-part intro aloud using SER + ESTAR before revealing:',
          enTarget: 'I am English, I am at home, and right now I am hungry!',
          hint: 'Eu sou inglês + eu estou em casa + e agora estou com fome',
          ptAnswer: 'Eu sou inglês, estou em casa, e agora estou com fome!',
          phonetic: 'eh-oo soh eeng-GLEHS, es-TOH ayng KAH-zah, ee ah-GOH-rah es-TOH kohm FOH-mee',
          why: 'You nailed SER (identity), ESTAR (em casa — no article!), and ESTAR COM (hungry) in one breath!'
        }
      ]
    },
    {
      id: 'track-agente-future',
      num: 4,
      icon: '🚀',
      accent: 'coral',
      title: 'Skip 80% of Verb Conjugation',
      subtitle: 'The "A Gente" + "Vou / Vai + Infinitive" Brazilian Super-Hack',
      time: '3 min',
      unlockNote: 'How real Brazilians talk about "we" and the future effortlessly.',
      steps: [
        {
          kind: 'discover',
          badge: 'Step 1 · Replace "Nós" With "A Gente"',
          coach: 'In Brazil, everyday speakers say "a gente" (literally "the people") to mean "WE" — and it uses the super-easy singular verb form (same as você/ele/ela)!',
          formula: { from: 'Nós estamos / Nós vamos', arrow: 'Spoken Brazil Shortcut', to: 'A gente está / A gente vai', phonetic: 'ah ZHEHN-chee es-TAH / vy' },
          speakPt: 'A gente vai sair hoje!',
          prompt: 'How do Brazilians naturally say "We are at the bakery" using "a gente"?',
          options: ['A gente está na padaria.', 'A gente estamos na padaria.', 'A gente são na padaria.'],
          answer: 'A gente está na padaria.',
          why: '"A gente" is grammatically singular → always takes "está / é / vai / come / fala"!'
        },
        {
          kind: 'discover',
          badge: 'Step 2 · Never Conjugate Future Tense!',
          coach: 'Forget textbook future endings! Brazilians use IR (vou / vai / vamos) + ANY infinitive verb 95% of the time: "Eu vou comer", "A gente vai viajar"!',
          formula: { from: 'I will travel → I go travel', arrow: 'IR + Infinitive', to: 'Eu vou viajar · A gente vai comer', phonetic: 'eh-oo voh vee-ah-ZHAHR · ah ZHEHN-chee vy koh-MEHR' },
          speakPt: 'Amanhã eu vou viajar para o Rio.',
          prompt: 'Build: "Tomorrow we are going to eat Brazilian cheese bread!" (using a gente)',
          options: ['Amanhã a gente vai comer pão de queijo!', 'Amanhã a gente vamos comer pão de queijo!', 'Amanhã a gente comerá pão de queijo!'],
          answer: 'Amanhã a gente vai comer pão de queijo!',
          why: '"A gente vai + comer" sounds 100% natural, warm, and authentically Brazilian!'
        },
        {
          kind: 'build',
          badge: 'Step 3 · Snap in "Pro / Pra" (To the)',
          coach: 'In spoken Brazil, "para o" shrinks to "pro" and "para a" shrinks to "pra"! Try combining it with our future frame:',
          formula: { from: 'para a praia / para o Rio', arrow: 'Spoken Contraction', to: 'pra praia / pro Rio', phonetic: 'prah PRAH-yah / proo HEE-oo' },
          speakPt: 'Hoje a gente vai pra praia!',
          prompt: 'Pick the ultra-natural Brazilian sentence for "We are going to the beach today!":',
          options: ['Hoje a gente vai pra praia!', 'Hoje nós vai para o praia!', 'Hoje a gente vamos pra praia!'],
          answer: 'Hoje a gente vai pra praia!',
          why: 'Notice how effortless that is: Hoje + a gente vai + pra praia!'
        },
        {
          kind: 'speak',
          badge: 'Step 4 · Track 4 Boss Sentence',
          coach: 'Say this aloud to practice planning your week with your tutor:',
          enTarget: 'Tomorrow we are going to have coffee and study Portuguese!',
          hint: 'Amanhã + a gente vai + tomar café + e estudar português',
          ptAnswer: 'Amanhã a gente vai tomar café e estudar português!',
          phonetic: 'ah-mah-NYAHNG ah ZHEHN-chee vy toh-MAHR kah-FEH ee es-too-DAHR pohr-too-GEHS',
          why: 'Zero future conjugation — 100% fluent Brazilian flow!'
        }
      ]
    },
    {
      id: 'track-accent-switches',
      num: 5,
      icon: '🎧',
      accent: 'teal',
      title: 'The 4 Brazilian Accent Switches',
      subtitle: 'Instantly stop sounding like English/Spanish in 4 sound rules',
      time: '3 min',
      unlockNote: 'Rewires your ear and mouth before spelling tricks you.',
      steps: [
        {
          kind: 'discover',
          badge: 'Switch 1 · Initial R & Double RR = English "H"',
          coach: 'Relax your tongue! You do NOT need to roll your Rs at the start of words or on RR. Breathe out a soft English "H": Rio = "HEE-oo", torrada = "toh-HAH-dah"!',
          formula: { from: 'Rio · Rua · Torrada · Rápido', arrow: 'R- / -RR- → "H"', to: 'HEE-oo · HOO-ah · toh-HAH-dah', phonetic: 'HAH-pee-doo' },
          speakPt: 'Rio, rua, torrada, rápido',
          prompt: 'How do Brazilians pronounce "carro" (car)?',
          options: ['KAH-hoo (like an English H)', 'KAH-rrr-oh (rolled Spanish R)', 'KAH-oh (silent R)'],
          answer: 'KAH-hoo (like an English H)',
          why: 'Double RR makes the exact same breathy H sound as initial R!'
        },
        {
          kind: 'discover',
          badge: 'Switch 2 · DI/DE = "JEE" & TI/TE = "CHEE"',
          coach: 'The #1 signature melody of Brazil: D before i or unstressed final e becomes "jee", and T becomes "chee"!',
          formula: { from: 'Bom dia · Boa noite · Leite', arrow: 'D→J · T→CH', to: 'bohm JEE-ah · NOY-chee · LAY-chee', phonetic: 'nohr-mow-MEHN-chee' },
          speakPt: 'Bom dia! Boa noite! Café com leite!',
          prompt: 'How does the end of "normalmente" sound in Rio & São Paulo?',
          options: ['...MEHN-chee', '...MEHN-teh', '...MEHN-tay'],
          answer: '...MEHN-chee',
          why: 'Every single -MENTE word you learned in Track 1 gets that velvety Brazilian "-chee" finish!'
        },
        {
          kind: 'discover',
          badge: 'Switch 3 · Final L = Soft "W / OO"',
          coach: 'Whenever L sits at the end of a word or syllable, NEVER touch your tongue to your teeth — round your lips into a soft "w / oo": Brasil = "brah-ZEEW", legal = "leh-GOW"!',
          formula: { from: 'Brasil · Legal · Mel · Sol', arrow: 'Final L → "W"', to: 'brah-ZEEW · leh-GOW · mehw · sow', phonetic: 'ah-ZEEW · leh-GOW' },
          speakPt: 'Brasil, legal, mel, sol',
          prompt: 'How do Brazilians pronounce "mel" (honey from your food deck)?',
          options: ['mehw (rhymes with "cow" mouth shape)', 'mell (hard English L)', 'meh (dropped L)'],
          answer: 'mehw (rhymes with "cow" mouth shape)',
          why: 'Same rule works for EVERY -VEL cognate too (incrível → eeng-KREE-vew)!'
        },
        {
          kind: 'speak',
          badge: 'Switch 4 · All 4 Switches Final Boss!',
          coach: 'Hit Play Slowly first, then say this sentence aloud hitting H-sound, JEE/CHEE, W-sound, and nasal ÃO:',
          enTarget: 'Good morning! In Brazil, cheese bread is normally really cool!',
          hint: 'Bom dia (JEE-ah) · Brasil (ZEEW) · pão (powng) · normalmente (CHEE) · legal (GOW)',
          ptAnswer: 'Bom dia! No Brasil, o pão de queijo normalmente é muito legal!',
          phonetic: 'bohm JEE-ah! noo brah-ZEEW, oo powng jee KAY-zhoo nohr-mow-MEHN-chee eh MOOY-too leh-GOW!',
          why: 'Hear the difference? Those 4 switches carry 90% of an authentic Brazilian accent!'
        }
      ]
    },
    {
      id: 'track-past-keys',
      num: 6,
      icon: '⏪',
      accent: 'amber',
      title: 'Talk About Yesterday in 4 Keys',
      subtitle: 'Tell your tutor what you ate, studied, and did ("fui · fiz · comi · falei")',
      time: '3 min',
      unlockNote: 'Opens every tutor session naturally when they ask "O que você fez ontem?"',
      steps: [
        {
          kind: 'discover',
          badge: 'Key 1 · The Double-Duty Past Super-Verb ("fui / foi")',
          coach: 'Miracle shortcut: IR (went) and SER (was) have the EXACT SAME past tense! "Eu fui" = I went / I was; "Foi" = it was / he-she went!',
          formula: { from: 'Yesterday I went … it was cool!', arrow: 'IR & SER = fui / foi', to: 'Ontem eu fui na padaria e foi legal!', phonetic: 'OHN-tehng eh-oo fwee nah pah-dah-REE-ah ee foy leh-GOW!' },
          speakPt: 'Ontem eu fui na padaria e foi muito legal!',
          prompt: 'How do you say "Yesterday\'s class was incredible!"?',
          options: ['A aula de ontem foi incrível!', 'A aula de ontem fui incrível!', 'A aula de ontem estou incrível!'],
          answer: 'A aula de ontem foi incrível!',
          why: '"A aula" (one thing) → "foi"! Same word whether it means "went" or "was"!'
        },
        {
          kind: 'build',
          badge: 'Key 2 · Regular "I Did It" Shortcut (-EI & -I)',
          coach: 'To say what YOU did yesterday: drop -ar and add -EI (falei, estudei, gostei); drop -er/-ir and add -I (comi, bebi, entendi)!',
          formula: { from: 'falar / estudar · comer / beber', arrow: '-AR→-ei · -ER→-i', to: 'falei / estudei · comi / bebi', phonetic: 'fah-LAY · koh-MEE · beh-BEE' },
          speakPt: 'Ontem eu estudei português, comi pão de queijo e bebi café.',
          prompt: 'How do you tell your tutor "Yesterday I ate toast and drank juice"?',
          options: ['Ontem eu comi torrada e bebi suco.', 'Ontem eu comei torrada e bebei suco.', 'Ontem eu como torrada e bebo suco.'],
          answer: 'Ontem eu comi torrada e bebi suco.',
          why: 'Both comer & beber are -ER verbs → drop -er, add stressed -i → comi / bebi!'
        },
        {
          kind: 'build',
          badge: 'Key 3 · "Eu fiz" (I did / I made)',
          coach: 'The magic line for every tutor lesson: "Eu fiz o dever de casa!" (I did the homework!).',
          formula: { from: 'I did the homework!', arrow: 'fazer → fiz', to: 'Eu fiz o dever de casa!', phonetic: 'eh-oo feez oo deh-VEHR jee KAH-zah' },
          speakPt: 'Oi! Ontem eu fiz todo o dever de casa!',
          prompt: 'When your tutor asks "O que você fez ontem?", which reply is grammatically spot-on?',
          options: ['Ontem eu fiz o dever de casa e gostei muito!', 'Ontem eu fazei o dever de casa!', 'Ontem eu fez o dever de casa!'],
          answer: 'Ontem eu fiz o dever de casa e gostei muito!',
          why: 'Eu → fiz; você/ele/ela → fez! And gostar (-AR) → gostei!'
        },
        {
          kind: 'speak',
          badge: 'Key 4 · Past + Present + Future Time-Travel Boss!',
          coach: 'Say all THREE tenses in one natural Brazilian sentence before revealing:',
          enTarget: 'Yesterday I studied Portuguese, today I am excited, and tomorrow I am going to speak even better!',
          hint: 'Ontem eu estudei português · hoje eu estou animado · e amanhã eu vou falar ainda melhor',
          ptAnswer: 'Ontem eu estudei português, hoje eu estou animado, e amanhã eu vou falar ainda melhor!',
          phonetic: 'OHN-tehng eh-oo es-too-DAY pohr-too-GEHS, OH-zhee eh-oo es-TOH ah-nee-MAH-doo, ee ah-mah-NYAHNG eh-oo voh fah-LAHR ah-EEN-dah meh-LYOHR',
          why: 'Past + Present + Future in one breath — you are officially thinking in Brazilian Portuguese!'
        }
      ]
    }
  ];

  const tkUi = {
    activeTrackId: null, // null = Track selector overview
    stepIdx: 0,
    pickedOpt: null,
    revealedSpeak: false,
    trackDone: false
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
    return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  }

  function getCompletedTracks() {
    const st = Storage.getState();
    return (st && st.thinkCompleted) || {};
  }

  function openTrack(trackId) {
    tkUi.activeTrackId = trackId;
    tkUi.stepIdx = 0;
    tkUi.pickedOpt = null;
    tkUi.revealedSpeak = false;
    tkUi.trackDone = false;
  }

  function renderThinkOverview() {
    const completed = getCompletedTracks();
    const doneCount = THINK_TRACKS.filter((t) => completed[t.id]).length;

    return `
      <section class="v2-spotlight-banner v2-banner-think" aria-label="Think in Portuguese Overview">
        <div>
          <span class="badge badge-gold" style="margin-bottom:8px;">Language Transfer / Michel Thomas Method · ${doneCount}/${THINK_TRACKS.length} Tracks Done</span>
          <h1>Think in Brazilian Portuguese — Zero Rote Memorization</h1>
          <p class="hero-lead" style="margin-bottom:0;max-width:64ch;">
            Stop grinding isolated vocabulary lists. Each 3-minute guided track shows you how to <strong>convert English patterns you already know</strong> into hundreds of real Brazilian Portuguese words and speak full sentences out loud step-by-step.
          </p>
        </div>
      </section>

      <div class="think-tracks-grid">
        ${THINK_TRACKS.map((tr) => {
          const isDone = Boolean(completed[tr.id]);
          return `
            <article class="unit-card think-track-card" data-accent="${esc(tr.accent)}">
              <div class="unit-card-top">
                <div class="unit-icon" aria-hidden="true">${tr.icon}</div>
                <span class="badge ${isDone ? 'badge-green' : 'badge-neutral'}">
                  ${isDone ? '✓ Completed' : `Track ${tr.num} · ${esc(tr.time)}`}
                </span>
              </div>
              <div>
                <h2 class="unit-title" style="font-size:1.18rem;">${esc(tr.title)}</h2>
                <div class="unit-pt-title">${esc(tr.subtitle)}</div>
                <p class="unit-desc">${esc(tr.unlockNote)}</p>
              </div>
              <div class="unit-meta">
                <span>${tr.steps.length} guided steps</span>
                <span>🔊 Audio + Speak-Aloud</span>
              </div>
              <button type="button" class="btn ${isDone ? 'btn-soft-green' : 'btn-primary'} btn-sm" data-tk-action="open-track" data-track-id="${esc(tr.id)}">
                ${isDone ? 'Replay Track →' : `Start Track ${tr.num} →`}
              </button>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderActiveTrack() {
    const track = THINK_TRACKS.find((t) => t.id === tkUi.activeTrackId) || THINK_TRACKS[0];

    if (tkUi.trackDone) {
      const nextTrack = THINK_TRACKS.find((t) => t.num === track.num + 1);
      return `
        <div class="quiz-shell" style="text-align:center;">
          <span class="badge badge-gold">🎉 Guided Track Complete!</span>
          <h1 style="margin-top:12px;">${track.icon} ${esc(track.title)}</h1>
          <div class="quiz-result-score" style="font-size:2.4rem;">+25 XP</div>
          <p class="section-sub" style="margin-bottom:22px;">
            You just unlocked real generative Brazilian Portuguese — now test your reflexes in <strong>Word Alchemist Arcade</strong> or continue to the next track!
          </p>
          <div class="hero-actions" style="justify-content:center;">
            ${nextTrack
              ? `<button type="button" class="btn btn-primary" data-tk-action="open-track" data-track-id="${esc(nextTrack.id)}">Next: Track ${nextTrack.num} (${esc(nextTrack.title)}) →</button>`
              : ''}
            <button type="button" class="btn btn-soft-teal" data-action="go-view" data-target="arcade">⚗️ Play Word Alchemist Arcade</button>
            <button type="button" class="btn btn-secondary" data-tk-action="back">All 6 Tracks</button>
          </div>
        </div>
      `;
    }

    const step = track.steps[tkUi.stepIdx];
    const pct = Math.round(((tkUi.stepIdx + 1) / track.steps.length) * 100);
    const answered = step.kind === 'speak' ? tkUi.revealedSpeak : tkUi.pickedOpt !== null;
    const isCorrect = step.kind === 'speak' ? tkUi.revealedSpeak : tkUi.pickedOpt === step.answer;

    let interactionHtml = '';
    if (step.kind === 'speak') {
      interactionHtml = `
        <div class="think-speak-stage">
          <div class="think-speak-label">🗣️ PAUSE &amp; SAY THIS OUT LOUD IN PORTUGUESE FIRST:</div>
          <div class="think-speak-en">“${esc(step.enTarget)}”</div>
          <div class="phonetic-pill" style="margin:10px auto 0;">Puzzle pieces: ${esc(step.hint)}</div>

          ${!tkUi.revealedSpeak
            ? `<div style="margin-top:18px;">
                 <button type="button" class="btn btn-primary" data-tk-action="reveal-speak">
                   I Said It Out Loud — Reveal &amp; Hear Brazil Voice 🔊
                 </button>
               </div>`
            : `<div class="quiz-feedback is-correct" style="margin-top:16px;text-align:left;">
                 <strong>✓ Compare your spoken version with Brazil:</strong>
                 <div style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;margin:4px 0;" lang="pt-BR">${esc(step.ptAnswer)}</div>
                 <div class="phonetic-pill">🗣 ${esc(step.phonetic)}</div>
                 <div style="font-size:0.86rem;margin-top:6px;">${esc(step.why)}</div>
                 <div class="audio-controls" style="margin-top:8px;">
                   <button type="button" class="btn-audio" data-action="speak" data-text="${esc(step.ptAnswer)}">${audioSvg()} Hear Normal</button>
                   <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${esc(step.ptAnswer)}">🐢 Hear Slowly</button>
                 </div>
               </div>`}
        </div>
      `;
    } else {
      interactionHtml = `
        ${step.formula ? `
          <div class="think-formula-box">
            <div class="think-formula-row">
              <span class="think-chip-en">${esc(step.formula.from)}</span>
              <span class="think-arrow">➜ <small>${esc(step.formula.arrow)}</small> ➜</span>
              <span class="think-chip-pt" lang="pt-BR">${esc(step.formula.to)}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:10px;">
              <span class="phonetic-pill">🗣 ${esc(step.formula.phonetic)}</span>
              <button type="button" class="btn-audio" style="min-height:38px;padding:4px 12px;" data-action="speak" data-text="${esc(step.speakPt)}">${audioSvg()} Hear Rule</button>
              <button type="button" class="btn-audio btn-audio-slow" style="min-height:38px;padding:4px 10px;" data-action="speak-slow" data-text="${esc(step.speakPt)}">🐢</button>
            </div>
          </div>
        ` : ''}

        <div style="font-weight:800;font-size:1.05rem;margin:18px 0 10px;">${esc(step.prompt)}</div>
        <div class="quiz-options" role="group" aria-label="Choose the Portuguese conversion">
          ${step.options.map((opt) => {
            let cls = 'quiz-option';
            if (tkUi.pickedOpt !== null) {
              if (opt === step.answer) cls += ' is-correct';
              else if (opt === tkUi.pickedOpt) cls += ' is-wrong';
            }
            return `
              <button type="button" class="${cls}" lang="pt-BR" data-tk-action="pick" data-opt="${esc(opt)}" ${tkUi.pickedOpt !== null ? 'disabled' : ''}>
                <span>${esc(opt)}</span>
                ${tkUi.pickedOpt !== null && opt === step.answer ? '✓' : ''}
              </button>
            `;
          }).join('')}
        </div>

        ${tkUi.pickedOpt !== null ? `
          <div class="quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <strong>${isCorrect ? '✓ Perfeito! You constructed it!' : `Good try! The rule gives: "${esc(step.answer)}"`}</strong>
            <span>${esc(step.why)}</span>
            <div class="audio-controls" style="margin-top:6px;">
              <button type="button" class="btn-audio" data-action="speak" data-text="${esc(step.answer)}">${audioSvg()} Hear "${esc(step.answer)}"</button>
              <button type="button" class="btn-audio btn-audio-slow" data-action="speak-slow" data-text="${esc(step.answer)}">🐢 Slow</button>
            </div>
          </div>
        ` : ''}
      `;
    }

    return `
      <div class="back-bar">
        <button type="button" class="btn btn-secondary btn-sm" data-tk-action="back">← All Guided Tracks</button>
        <span class="badge badge-gold">Track ${track.num}: ${esc(track.title)}</span>
      </div>

      <section class="quiz-shell" aria-label="${esc(track.title)}">
        <div class="quiz-progress-row">
          <div class="quiz-track" role="progressbar" aria-label="Track progress" aria-valuemin="0" aria-valuemax="${track.steps.length}" aria-valuenow="${tkUi.stepIdx + 1}">
            <div class="quiz-fill" style="width:${pct}%"></div>
          </div>
          <span class="quiz-step-text">Step ${tkUi.stepIdx + 1} / ${track.steps.length}</span>
        </div>

        <span class="badge badge-teal" style="margin-bottom:10px;">${esc(step.badge)}</span>
        <div class="think-coach-bubble">
          <span aria-hidden="true" style="font-size:1.35rem;">🧠</span>
          <p>${esc(step.coach)}</p>
        </div>

        ${interactionHtml}

        <div class="quiz-footer" style="margin-top:16px;">
          <button type="button" class="btn btn-secondary btn-sm" data-tk-action="prev" ${tkUi.stepIdx === 0 ? 'disabled' : ''}>← Previous Step</button>
          <button type="button" class="btn btn-primary" data-tk-action="next" ${answered ? '' : 'disabled'}>
            ${tkUi.stepIdx + 1 < track.steps.length ? 'Continue →' : 'Finish Track (+25 XP) →'}
          </button>
        </div>
      </section>
    `;
  }

  function renderThinkView() {
    return tkUi.activeTrackId ? renderActiveTrack() : renderThinkOverview();
  }

  function handleClick(btn, helpers) {
    const act = btn.dataset.tkAction;
    if (!act) return false;
    const { render, updateChrome, showToast } = helpers;

    if (act === 'open-track') {
      openTrack(btn.dataset.trackId);
      render();
      return true;
    }

    if (act === 'back') {
      tkUi.activeTrackId = null;
      tkUi.trackDone = false;
      render();
      return true;
    }

    const track = THINK_TRACKS.find((t) => t.id === tkUi.activeTrackId);
    if (!track) return true;
    const step = track.steps[tkUi.stepIdx];

    if (act === 'pick' && tkUi.pickedOpt === null) {
      tkUi.pickedOpt = btn.dataset.opt;
      const ok = tkUi.pickedOpt === step.answer;
      if (ok) {
        if (SFX && SFX.playCorrect) SFX.playCorrect();
        Storage.addXp(5);
        updateChrome();
      } else if (SFX && SFX.playWrong) {
        SFX.playWrong();
      }
      Audio.speak(step.answer);
      render();
      return true;
    }

    if (act === 'reveal-speak') {
      tkUi.revealedSpeak = true;
      if (SFX && SFX.playCorrect) SFX.playCorrect();
      Audio.speak(step.ptAnswer);
      render();
      return true;
    }

    if (act === 'prev') {
      if (tkUi.stepIdx > 0) {
        tkUi.stepIdx -= 1;
        tkUi.pickedOpt = null;
        tkUi.revealedSpeak = false;
        render();
      }
      return true;
    }

    if (act === 'next') {
      if (tkUi.stepIdx + 1 < track.steps.length) {
        tkUi.stepIdx += 1;
        tkUi.pickedOpt = null;
        tkUi.revealedSpeak = false;
        render();
      } else {
        tkUi.trackDone = true;
        if (typeof Storage.markThinkTrackDone === 'function') {
          Storage.markThinkTrackDone(track.id);
        } else {
          Storage.addXp(25);
        }
        if (typeof Storage.completeQuestStep === 'function') Storage.completeQuestStep('drill');
        if (SFX && SFX.playCelebration) SFX.playCelebration();
        showToast(`Track ${track.num} unlocked! +25 XP`);
        updateChrome();
        render();
      }
      return true;
    }

    return false;
  }

  FB.ThinkUI = {
    TRACKS: THINK_TRACKS,
    renderThinkView,
    handleClick,
    openTrack
  };
})(window);
