(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  // 1. SIMPLE PAST TENSE (PRETÉRITO PERFEITO) — Next big tutor milestone!
  const PAST_REGULAR_GROUPS = [
    {
      ending: '-AR (Past)',
      color: 'green',
      model: 'falar (spoke / talked)',
      moreVerbs: 'estudar (studied), morar (lived), gostar (liked), viajar (traveled), trabalhar (worked)',
      rows: [
        { pronoun: 'Eu', suffix: '-ei', form: 'falei', ex: 'Ontem eu falei com a minha tutora.' },
        { pronoun: 'Você / Ele / Ela / A gente', suffix: '-ou', form: 'falou', ex: 'Ela viajou para o Rio.' },
        { pronoun: 'Nós', suffix: '-amos', form: 'falamos', ex: 'Nós estudamos português ontem.' },
        { pronoun: 'Vocês / Eles / Elas', suffix: '-aram', form: 'falaram', ex: 'Eles gostaram do pão de queijo!' }
      ]
    },
    {
      ending: '-ER (Past)',
      color: 'teal',
      model: 'comer (ate)',
      moreVerbs: 'beber (drank), aprender (learned), entender (understood), escrever (wrote)',
      rows: [
        { pronoun: 'Eu', suffix: '-i', form: 'comi', ex: 'Hoje de manhã eu comi torrada.' },
        { pronoun: 'Você / Ele / Ela / A gente', suffix: '-eu', form: 'comeu', ex: 'A gente bebeu café com leite.' },
        { pronoun: 'Nós', suffix: '-emos', form: 'comemos', ex: 'Nós aprendemos muito hoje!' },
        { pronoun: 'Vocês / Eles / Elas', suffix: '-eram', form: 'comeram', ex: 'Eles beberam suco de laranja.' }
      ]
    },
    {
      ending: '-IR (Past)',
      color: 'amber',
      model: 'abrir (opened)',
      moreVerbs: 'assistir (watched), decidir (decided), dividir (shared), partir (left)',
      rows: [
        { pronoun: 'Eu', suffix: '-i', form: 'abri', ex: 'Eu assisti a um filme brasileiro.' },
        { pronoun: 'Você / Ele / Ela / A gente', suffix: '-iu', form: 'abriu', ex: 'Ela decidiu estudar português.' },
        { pronoun: 'Nós', suffix: '-imos', form: 'abrimos', ex: 'Nós dividimos o bolo.' },
        { pronoun: 'Vocês / Eles / Elas', suffix: '-iram', form: 'abriram', ex: 'Eles abriram a padaria às sete.' }
      ]
    }
  ];

  const PAST_IRREGULAR_TOP4 = [
    {
      verb: 'ir / ser (went / was)',
      note: 'Huge shortcut: IR (to go) and SER (to be) have the EXACT SAME past forms!',
      eu: 'fui', voce: 'foi', nos: 'fomos', eles: 'foram',
      ex: 'Ontem eu fui à praia e foi incrível!'
    },
    {
      verb: 'fazer (did / made)',
      note: 'Used constantly: "O que você fez ontem?" (What did you do yesterday?)',
      eu: 'fiz', voce: 'fez', nos: 'fizemos', eles: 'fizeram',
      ex: 'Eu fiz o meu dever de casa!'
    },
    {
      verb: 'ter (had)',
      note: 'Great for talking about your lesson or day.',
      eu: 'tive', voce: 'teve', nos: 'tivemos', eles: 'tiveram',
      ex: 'Ontem eu tive aula de português.'
    },
    {
      verb: 'estar (was — temporary)',
      note: 'For how you felt or where you were at a specific moment.',
      eu: 'estive', voce: 'esteve', nos: 'estivemos', eles: 'estiveram',
      ex: 'Eu estive no Rio no ano passado.'
    }
  ];

  const PAST_DRILL = [
    { prompt: 'Ontem eu ___ pão de queijo no café da manhã. (comer)', en: 'Yesterday I ate cheese bread for breakfast.', answer: 'comi', options: ['comi', 'comeu', 'comemos', 'comeram'], why: '-ER verb in Simple Past + Eu → drop -er, add -i → comi!' },
    { prompt: 'Semana passada nós ___ para a praia! (ir)', en: 'Last week we went to the beach!', answer: 'fomos', options: ['fui', 'foi', 'fomos', 'foram'], why: 'Irregular past of IR + Nós → fomos!' },
    { prompt: 'Ela ___ com a professora ontem. (falar)', en: 'She talked with the teacher yesterday.', answer: 'falou', options: ['falei', 'falou', 'falamos', 'falaram'], why: '-AR verb in Simple Past + Ela → drop -ar, add -ou → falou!' },
    { prompt: 'Eu ___ todo o dever de casa! (fazer)', en: 'I did all the homework!', answer: 'fiz', options: ['fiz', 'fez', 'fizemos', 'fizeram'], why: 'Irregular past of FAZER + Eu → fiz!' },
    { prompt: 'Eles ___ suco de laranja na padaria. (beber)', en: 'They drank orange juice at the bakery.', answer: 'beberam', options: ['bebi', 'bebeu', 'bebemos', 'beberam'], why: '-ER verb in Simple Past + Eles → drop -er, add -eram → beberam!' },
    { prompt: 'Ontem eu ___ aula de português às dez. (ter)', en: 'Yesterday I had Portuguese class at ten.', answer: 'tive', options: ['tive', 'teve', 'tivemos', 'tiveram'], why: 'Irregular past of TER + Eu → tive!' },
    { prompt: 'O filme ___ muito legal! (ser)', en: 'The movie was really cool!', answer: 'foi', options: ['fui', 'foi', 'fomos', 'foram'], why: 'SER in Simple Past (one thing) → foi! (Same as IR!)' },
    { prompt: 'A gente ___ muito português hoje. (estudar)', en: 'We studied a lot of Portuguese today.', answer: 'estudou', options: ['estudei', 'estudou', 'estudamos', 'estudaram'], why: 'Remember: "A gente" takes the singular você/ele ending (-ou) → estudou!' },
    { prompt: 'Eu ___ a um vídeo brasileiro ontem à noite. (assistir)', en: 'I watched a Brazilian video last night.', answer: 'assisti', options: ['assisti', 'assistiu', 'assistimos', 'assistiram'], why: '-IR verb in Simple Past + Eu → drop -ir, add -i → assisti!' },
    { prompt: 'Vocês ___ da comida brasileira? (gostar)', en: 'Did you all like Brazilian food?', answer: 'gostaram', options: ['gostei', 'gostou', 'gostamos', 'gostaram'], why: '-AR verb in Simple Past + Vocês → drop -ar, add -aram → gostaram!' }
  ];

  // 2. GRADED 60-SECOND BRAZILIAN MINI-STORIES (Listening Comprehension!)
  const MINI_STORIES = [
    {
      id: 'st-copacabana',
      title: 'Um Domingo em Copacabana',
      enTitle: 'A Sunday in Copacabana',
      level: 'A1 · Present & Ser/Estar',
      icon: '🏖️',
      summary: 'Follow Rafael and Camila on a sunny Sunday morning at Copacabana Beach.',
      lines: [
        { pt: 'Hoje é domingo e o dia está lindo no Rio de Janeiro.', en: 'Today is Sunday and the day is gorgeous in Rio de Janeiro.' },
        { pt: 'Está fazendo sol e um pouco de calor.', en: 'It is sunny and a little hot.' },
        { pt: 'Rafael e Camila estão muito animados.', en: 'Rafael and Camila are very excited.' },
        { pt: 'Antes da praia, eles estão na padaria tomando café da manhã.', en: 'Before the beach, they are at the bakery having breakfast.' },
        { pt: 'Rafael quer um cafezinho sem açúcar e dois pães de queijo.', en: 'Rafael wants a small coffee without sugar and two cheese breads.' },
        { pt: 'Camila está com sede, então ela bebe um suco de laranja gelado.', en: 'Camila is thirsty, so she drinks an ice-cold orange juice.' },
        { pt: 'Depois, eles seguem sempre reto até a praia de Copacabana. Que dia maravilhoso!', en: 'Afterward, they go straight ahead to Copacabana Beach. What a wonderful day!' }
      ],
      questions: [
        { q: 'What day of the week is it in the story?', options: ['Monday (segunda-feira)', 'Sunday (domingo)', 'Friday (sexta-feira)'], answer: 1 },
        { q: 'Why does Camila drink orange juice?', options: ['She is thirsty (está com sede)', 'She is sleepy (está com sono)', 'She is cold (está com frio)'], answer: 0 },
        { q: 'How does Rafael order his coffee?', options: ['With milk and honey', 'Without sugar (sem açúcar)', 'Ice-cold (gelado)'], answer: 1 }
      ]
    },
    {
      id: 'st-diana',
      title: 'O Grande Café da Manhã da Diana',
      enTitle: "Diana's Big Breakfast",
      level: 'A1 · Your Tutor Food Deck',
      icon: '🥐',
      summary: 'Remember Diana from your worksheet? Hear how her Sunday family breakfast turned out!',
      lines: [
        { pt: 'Sábado de manhã, Diana está na cozinha preparando um grande café da manhã para a família dela.', en: 'Saturday morning, Diana is in the kitchen preparing a big breakfast for her family.' },
        { pt: 'Na geladeira, ela tem leite, manteiga, queijo, presunto e iogurte.', en: 'In the fridge, she has milk, butter, cheese, ham, and yogurt.' },
        { pt: 'Na mesa, tem pão fresquinho, torrada, frutas, mel e panquecas quentes.', en: 'On the table, there is fresh bread, toast, fruits, honey, and warm pancakes.' },
        { pt: 'O pai dela gosta de café preto e ovos. A mãe dela prefere chá e bolo.', en: 'Her father likes black coffee and eggs. Her mother prefers tea and cake.' },
        { pt: 'O irmão dela está com muita fome e come três panquecas com mel!', en: 'Her brother is very hungry and eats three pancakes with honey!' },
        { pt: 'Todos falam juntos: "Nossa, Diana, o café da manhã está uma delícia!"', en: 'Everyone says together: "Wow, Diana, breakfast is delicious!"' }
      ],
      questions: [
        { q: 'Where is Diana preparing breakfast?', options: ['At the office (no escritório)', 'In the kitchen (na cozinha)', 'At the airport (no aeroporto)'], answer: 1 },
        { q: 'What does her mother prefer?', options: ['Tea and cake (chá e bolo)', 'Black coffee and bacon', 'Cereal and pepper'], answer: 0 },
        { q: 'How many pancakes does her brother eat?', options: ['One (uma)', 'Two (duas)', 'Three (três)'], answer: 2 }
      ]
    },
    {
      id: 'st-ontem-rio',
      title: 'Ontem Eu Fui ao Centro',
      enTitle: 'Yesterday I Went Downtown',
      level: 'A1→A2 · Simple Past (Ontem)',
      icon: '🕒',
      summary: 'Hear natural Simple Past verbs in action: fui, peguei, comi, bebi, falei, foi!',
      lines: [
        { pt: 'Ontem foi um dia muito legal!', en: 'Yesterday was a really cool day!' },
        { pt: 'De manhã, eu estudei português por trinta minutos e fiz o meu dever de casa.', en: 'In the morning, I studied Portuguese for thirty minutes and did my homework.' },
        { pt: 'À tarde, eu fui ao centro de ônibus para encontrar meu amigo Pedro.', en: 'In the afternoon, I went downtown by bus to meet my friend Pedro.' },
        { pt: 'Nós fomos a um café pequeno perto do museu.', en: 'We went to a small café near the museum.' },
        { pt: 'Eu comi um bolo de cenoura e bebi um café com leite.', en: 'I ate carrot cake and drank a coffee with milk.' },
        { pt: 'A gente falou só em português por uma hora — eu entendi quase tudo!', en: 'We spoke only in Portuguese for an hour — I understood almost everything!' }
      ],
      questions: [
        { q: 'How did the narrator go downtown?', options: ['By airplane (de avião)', 'By bus (de ônibus)', 'By car (de carro)'], answer: 1 },
        { q: 'Where was the small café located?', options: ['Near the museum (perto do museu)', 'Inside the airport', 'Far from downtown'], answer: 0 },
        { q: 'What did the narrator do in the morning?', options: ['Went to sleep', 'Studied Portuguese and did homework', 'Cooked dinner'], answer: 1 }
      ]
    },
    {
      id: 'st-aula',
      title: 'Minha Aula de Português',
      enTitle: 'My Portuguese Class',
      level: 'A1→A2 · Everyday Tutor Talk',
      icon: '👩‍🏫',
      summary: 'A relatable mini-story about making real progress with a Brazilian tutor.',
      lines: [
        { pt: 'Toda semana eu tenho aula com a minha tutora brasileira.', en: 'Every week I have class with my Brazilian tutor.' },
        { pt: 'No começo, eu ficava um pouco nervoso para falar português.', en: 'At first, I used to get a little nervous speaking Portuguese.' },
        { pt: 'Às vezes eu confundia "ser" e "estar", ou esquecia o nome de uma comida.', en: 'Sometimes I mixed up "ser" and "estar", or forgot the name of a food.' },
        { pt: 'Mas ela sempre fala: "Tranquilo! Errar faz parte de aprender."', en: 'But she always says: "No worries! Making mistakes is part of learning."' },
        { pt: 'Agora eu pratico dez minutos todos os dias, ouço áudio e falo em voz alta.', en: 'Now I practice ten minutes every day, listen to audio, and speak out loud.' },
        { pt: 'Na última aula, a gente conversou sobre família, tempo e viagens. Que massa!', en: 'In the last class, we chatted about family, weather, and travel. How awesome!' }
      ],
      questions: [
        { q: 'How often does the narrator practice now?', options: ['Once a month', 'Ten minutes every day', 'Only on Sundays'], answer: 1 },
        { q: 'What does the tutor say about making mistakes?', options: ['Never make mistakes', 'Making mistakes is part of learning', 'Only read textbooks'], answer: 1 },
        { q: 'What did they chat about in the last class?', options: ['Family, weather, and travel', 'Math and chemistry', 'Cars and trains'], answer: 0 }
      ]
    }
  ];

  // 3. BUILT-IN A1 BRAZILIAN TUTOR CHAT SCENARIOS
  const CHAT_SCENARIOS = [
    {
      id: 'chat-checkin',
      title: 'First 5 Minutes With Your Tutor',
      icon: '👩‍🏫',
      openingPt: 'Oi! Tudo bem? Que bom ver você! Como você está hoje — animado, tranquilo ou um pouco cansado?',
      openingEn: 'Hi! All good? So good to see you! How are you today — excited, relaxed, or a little tired?',
      starters: [
        'Oi! Tudo bem! Hoje eu estou muito animado!',
        'Oi! Tudo ótimo, mas estou um pouco cansado.',
        'Tudo bem, e você? Eu estou tranquilo hoje!'
      ]
    },
    {
      id: 'chat-padaria',
      title: 'Ordering at a Brazilian Padaria',
      icon: '☕',
      openingPt: 'Bom dia! Bem-vindo à padaria! Pois não? O que você gostaria de comer e beber hoje?',
      openingEn: 'Good morning! Welcome to the bakery! How can I help? What would you like to eat and drink today?',
      starters: [
        'Bom dia! Eu gostaria de um cafezinho e dois pães de queijo, por favor.',
        'Oi! Eu quero um suco de laranja e torrada com manteiga.',
        'Bom dia! Tem café com leite sem açúcar?'
      ]
    },
    {
      id: 'chat-weekend',
      title: 'Yesterday & Weekend Chat (Past + Future)',
      icon: '🌴',
      openingPt: 'E aí! Tudo certo? O que você fez ontem? E o que você vai fazer no fim de semana?',
      openingEn: "What's up! All good? What did you do yesterday? And what are you going to do on the weekend?",
      starters: [
        'Ontem eu estudei português e comi pão de queijo!',
        'Ontem eu fui ao restaurante. Amanhã eu vou descansar em casa.',
        'Eu fiz o dever de casa ontem! No sábado eu vou encontrar amigos.'
      ]
    },
    {
      id: 'chat-free',
      title: 'Open Beginner Chat (Anything!)',
      icon: '💬',
      openingPt: 'Oi! Eu sou a Ana, sua parceira de conversa em português brasileiro. Pode falar comigo sobre comida, família, tempo, ou fazer perguntas!',
      openingEn: "Hi! I'm Ana, your Brazilian Portuguese conversation partner. You can chat with me about food, family, weather, or ask questions!",
      starters: [
        'Oi, Ana! Meu nome é Lee e eu sou da Inglaterra.',
        'Como se diz "fridge" em português brasileiro?',
        'Eu estou com fome! O que você gosta de comer no café da manhã?'
      ]
    }
  ];

  FB.STAGE2_PACK = {
    PAST_REGULAR_GROUPS,
    PAST_IRREGULAR_TOP4,
    PAST_DRILL,
    MINI_STORIES,
    CHAT_SCENARIOS
  };
})(window);
