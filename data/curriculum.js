(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  const UNITS = [
    {
      id: 'greetings',
      order: 1,
      title: 'First Hellos & Warmth',
      ptTitle: 'Primeiros Cumprimentos',
      level: 'Starter',
      icon: '☀️',
      accent: 'green',
      description: 'Greet anyone in Brazil naturally from sunrise to midnight with warmth and courtesy.',
      items: [
        {
          id: 'gr-1',
          pt: 'Oi!',
          en: 'Hi! / Hey!',
          phonetic: 'oy',
          literal: 'Hi',
          tip: 'The universal Brazilian greeting for friends, waiters, and strangers alike. Often paired right away with "Tudo bem?".',
          examplePt: 'Oi! Tudo bem?',
          exampleEn: 'Hi! How are you?'
        },
        {
          id: 'gr-2',
          pt: 'Tudo bem?',
          en: 'How are you? / All good?',
          phonetic: 'TOO-doo bayng?',
          literal: 'Everything well?',
          tip: 'Both the question AND the most common reply! Someone asks "Tudo bem?" and you can happily reply "Tudo bem, e você?".',
          examplePt: 'Oi, Ana! Tudo bem?',
          exampleEn: 'Hi, Ana! Everything good?'
        },
        {
          id: 'gr-3',
          pt: 'Tudo ótimo!',
          en: 'Everything is great!',
          phonetic: 'TOO-doo OH-chee-moo!',
          literal: 'Everything optimal',
          tip: 'Notice how the "ti" in "ótimo" sounds like "chee" in most of Brazil, and the final "o" softens to "oo".',
          examplePt: 'Tudo ótimo, obrigado!',
          exampleEn: 'Everything is great, thank you!'
        },
        {
          id: 'gr-4',
          pt: 'Bom dia',
          en: 'Good morning',
          phonetic: 'bohm JEE-ah',
          literal: 'Good day',
          tip: 'Used from early morning until noon. In most of Brazil, "di" sounds like "jee" — never a hard English "d".',
          examplePt: 'Bom dia! Um café, por favor.',
          exampleEn: 'Good morning! A coffee, please.'
        },
        {
          id: 'gr-5',
          pt: 'Boa tarde',
          en: 'Good afternoon',
          phonetic: 'BOH-ah TAR-jee',
          literal: 'Good afternoon',
          tip: 'Used from noon until sunset (~6 PM). Final "-de" becomes a soft "jee" sound.',
          examplePt: 'Boa tarde, tudo bem?',
          exampleEn: 'Good afternoon, how are you?'
        },
        {
          id: 'gr-6',
          pt: 'Boa noite',
          en: 'Good evening / Good night',
          phonetic: 'BOH-ah NOY-chee',
          literal: 'Good night',
          tip: 'Works both when arriving somewhere at night AND when saying goodnight before bed. Final "-te" sounds like "chee".',
          examplePt: 'Boa noite e até amanhã!',
          exampleEn: 'Good night and see you tomorrow!'
        },
        {
          id: 'gr-7',
          pt: 'Por favor',
          en: 'Please',
          phonetic: 'pohr fah-VOHR',
          literal: 'By favor',
          tip: 'Always warmly received. Brazilians often shorten it casually to "por fa" with close friends, though "por favor" works everywhere.',
          examplePt: 'Água sem gás, por favor.',
          exampleEn: 'Still water, please.'
        },
        {
          id: 'gr-8',
          pt: 'Obrigado',
          en: 'Thank you (said by men)',
          phonetic: 'oh-bree-GAH-doo',
          literal: 'Obliged (masculine)',
          tip: 'Matches the SPEAKER, not the listener! Men say "obrigado"; women say "obrigada".',
          examplePt: 'Muito obrigado pela ajuda!',
          exampleEn: 'Thank you very much for the help!'
        },
        {
          id: 'gr-9',
          pt: 'Obrigada',
          en: 'Thank you (said by women)',
          phonetic: 'oh-bree-GAH-dah',
          literal: 'Obliged (feminine)',
          tip: 'Women say "obrigada" regardless of whether they are thanking a man or a woman.',
          examplePt: 'Obrigada! Até logo!',
          exampleEn: 'Thank you! See you soon!'
        },
        {
          id: 'gr-10',
          pt: 'De nada',
          en: "You're welcome",
          phonetic: 'jee NAH-dah',
          literal: 'Of nothing',
          tip: 'Classic polite reply to "obrigado/a". You will also hear "Imagina!" (Don\'t mention it!) very frequently in Brazil.',
          examplePt: 'De nada, foi um prazer!',
          exampleEn: "You're welcome, it was a pleasure!"
        },
        {
          id: 'gr-11',
          pt: 'Com licença',
          en: 'Excuse me (polite / passing by)',
          phonetic: 'kohm lee-SEN-sah',
          literal: 'With permission',
          tip: 'Use when squeezing past someone, entering a room, or politely getting someone\'s attention. The "ç" (c-cedilla) sounds like "s".',
          examplePt: 'Com licença, onde fica o metrô?',
          exampleEn: 'Excuse me, where is the subway?'
        },
        {
          id: 'gr-12',
          pt: 'Tchau!',
          en: 'Bye!',
          phonetic: 'chow!',
          literal: 'Bye (from Italian ciao)',
          tip: 'By far the #1 way Brazilians say goodbye — used for parting only (not hello!).',
          examplePt: 'Tchau! Bom dia para você!',
          exampleEn: 'Bye! Have a good day!'
        }
      ]
    },
    {
      id: 'introductions',
      order: 2,
      title: 'Introducing Yourself',
      ptTitle: 'Se Apresentando',
      level: 'Starter',
      icon: '🤝',
      accent: 'teal',
      description: 'Share your name, where you are from, and keep real conversations flowing even as a beginner.',
      items: [
        {
          id: 'in-1',
          pt: 'Meu nome é...',
          en: 'My name is...',
          phonetic: 'meh-oo NOH-mee eh...',
          literal: 'My name is...',
          tip: 'Easy and clear everywhere. You can also say "Eu sou..." (I am...) followed directly by your name.',
          examplePt: 'Oi! Meu nome é Lucas.',
          exampleEn: 'Hi! My name is Lucas.'
        },
        {
          id: 'in-2',
          pt: 'Qual é o seu nome?',
          en: 'What is your name?',
          phonetic: 'kwow eh oo seh-oo NOH-mee?',
          literal: 'Which is the your name?',
          tip: 'In Brazil, final "l" in "qual" sounds like a soft "w/oo" ("kwow").',
          examplePt: 'Prazer! Qual é o seu nome?',
          exampleEn: 'Nice to meet you! What is your name?'
        },
        {
          id: 'in-3',
          pt: 'Prazer em conhecer você',
          en: 'Nice to meet you',
          phonetic: 'prah-ZEHR ayng koh-nyeh-SEHR voh-SEH',
          literal: 'Pleasure in knowing you',
          tip: 'In casual conversation, Brazilians very often shorten this to just "Prazer!" or "Muito prazer!".',
          examplePt: 'Muito prazer em conhecer você!',
          exampleEn: 'Very nice to meet you!'
        },
        {
          id: 'in-4',
          pt: 'De onde você é?',
          en: 'Where are you from?',
          phonetic: 'jee OHN-jee voh-SEH eh?',
          literal: 'From where you are?',
          tip: 'Uses the verb "ser" (é) because your hometown or nationality is a lasting identity.',
          examplePt: 'Que legal! De onde você é?',
          exampleEn: 'How cool! Where are you from?'
        },
        {
          id: 'in-5',
          pt: 'Eu falo um pouco de português',
          en: 'I speak a little Portuguese',
          phonetic: 'eh-oo FAH-loo oom POH-koo jee pohr-too-GEHS',
          literal: 'I speak a little of Portuguese',
          tip: 'Your superpower sentence in Brazil! Locals love visitors who try Portuguese and will immediately smile and help.',
          examplePt: 'Desculpa, eu falo um pouco de português.',
          exampleEn: 'Sorry, I speak a little Portuguese.'
        },
        {
          id: 'in-6',
          pt: 'Você fala inglês?',
          en: 'Do you speak English?',
          phonetic: 'voh-SEH FAH-lah eeng-GLEHS?',
          literal: 'You speak English?',
          tip: 'Notice Portuguese doesn\'t need a helper word like "Do" to ask a question — just raise your intonation at the end!',
          examplePt: 'Com licença, você fala inglês?',
          exampleEn: 'Excuse me, do you speak English?'
        },
        {
          id: 'in-7',
          pt: 'Mais devagar, por favor',
          en: 'Slower, please',
          phonetic: 'myz jee-vah-GAHR, pohr fah-VOHR',
          literal: 'More slowly, please',
          tip: 'Essential beginner toolkit phrase. "Devagar" means slowly.',
          examplePt: 'Pode falar mais devagar, por favor?',
          exampleEn: 'Can you speak more slowly, please?'
        },
        {
          id: 'in-8',
          pt: 'Não entendi',
          en: "I didn't understand",
          phonetic: 'nowng ehn-tehn-JEE',
          literal: 'No understood (I)',
          tip: 'The tilde (~) on "não" gives it a warm nasal sound through your nose — practice humming gently as you say "nowng".',
          examplePt: 'Desculpa, não entendi.',
          exampleEn: "Sorry, I didn't understand."
        },
        {
          id: 'in-9',
          pt: 'Pode repetir?',
          en: 'Can you repeat?',
          phonetic: 'POH-jee heh-peh-CHEER?',
          literal: 'Can repeat?',
          tip: 'Notice two classic Brazilian sounds in one word: initial "r" in "repetir" sounds like English "h", and "ti" sounds like "chee"!',
          examplePt: 'Desculpa, pode repetir por favor?',
          exampleEn: 'Sorry, can you repeat please?'
        },
        {
          id: 'in-10',
          pt: 'Desculpa',
          en: 'Sorry / Excuse me',
          phonetic: 'jes-KOOL-pah',
          literal: 'Excuse / Forgive',
          tip: 'In daily speech, Brazilians usually say "Desculpa" (casual/warm) or "Desculpe" (slightly more formal).',
          examplePt: 'Desculpa o atraso!',
          exampleEn: 'Sorry for being late!'
        }
      ]
    },
    {
      id: 'food',
      order: 3,
      title: 'Café, Padaria & Food',
      ptTitle: 'Café e Padaria',
      level: 'Beginner',
      icon: '☕',
      accent: 'amber',
      description: 'Order cafezinho, pão de queijo, fresh juice, and navigate Brazilian bakeries and restaurants.',
      items: [
        {
          id: 'fd-1',
          pt: 'Um cafezinho, por favor',
          en: 'A small coffee, please',
          phonetic: 'oom kah-feh-ZEE-nyoo, pohr fah-VOHR',
          literal: 'A little coffee, please',
          tip: 'Adding "-inho / -zinho" adds warmth and affection in Brazil, not just small size! "nh" sounds like "ny" in "canyon".',
          examplePt: 'Bom dia! Quero um cafezinho, por favor.',
          exampleEn: 'Good morning! I want a small coffee, please.'
        },
        {
          id: 'fd-2',
          pt: 'Pão de queijo',
          en: 'Brazilian cheese bread',
          phonetic: 'powng jee KAY-zhoo',
          literal: 'Bread of cheese',
          tip: 'Iconic warm chewy cheese rolls from Minas Gerais, naturally gluten-free (tapioca flour). Try saying "pão" nasally!',
          examplePt: 'Dois pães de queijo, por favor.',
          exampleEn: 'Two cheese breads, please.'
        },
        {
          id: 'fd-3',
          pt: 'Água sem gás',
          en: 'Still water',
          phonetic: 'AH-gwah sayng gahs',
          literal: 'Water without gas',
          tip: 'Waiters will almost always ask "Com gás ou sem gás?" (Sparkling or still?) when you order water.',
          examplePt: 'Uma água sem gás, por favor.',
          exampleEn: 'One still water, please.'
        },
        {
          id: 'fd-4',
          pt: 'Água com gás',
          en: 'Sparkling water',
          phonetic: 'AH-gwah kohm gahs',
          literal: 'Water with gas',
          tip: 'Often served with ice and a slice of lime ("com gelo e limão") if you ask!',
          examplePt: 'Quero uma água com gás e limão.',
          exampleEn: 'I want a sparkling water with lime.'
        },
        {
          id: 'fd-5',
          pt: 'Um suco de laranja',
          en: 'An orange juice',
          phonetic: 'oom SOO-koo jee lah-RAHN-zhah',
          literal: 'A juice of orange',
          tip: 'Brazil uses "suco" for juice (European Portuguese uses "sumo"). Fresh juice bars ("casas de suco") are on every corner!',
          examplePt: 'Um suco de laranja sem açúcar.',
          exampleEn: 'An orange juice without sugar.'
        },
        {
          id: 'fd-6',
          pt: 'Eu quero...',
          en: 'I want...',
          phonetic: 'eh-oo KEH-roo...',
          literal: 'I want...',
          tip: 'Totally natural and polite when paired with a smile and "por favor". Even softer: "Eu gostaria de..." (I would like...).',
          examplePt: 'Eu quero um açaí com banana.',
          exampleEn: 'I want an açaí with banana.'
        },
        {
          id: 'fd-7',
          pt: 'Está uma delícia!',
          en: "It's delicious!",
          phonetic: 'es-TAH OO-mah deh-LEE-syah!',
          literal: 'It is (right now) a delight!',
          tip: 'Uses "está" (temporary state of this dish right now) — guaranteed to make any Brazilian cook beam with pride.',
          examplePt: 'Nossa, esse pão de queijo está uma delícia!',
          exampleEn: 'Wow, this cheese bread is delicious!'
        },
        {
          id: 'fd-8',
          pt: 'A conta, por favor',
          en: 'The bill, please',
          phonetic: 'ah KOHN-tah, pohr fah-VOHR',
          literal: 'The account/bill, please',
          tip: 'In Brazil, waiters never rush you with the check — you need to politely ask for "a conta" when ready.',
          examplePt: 'Com licença, a conta, por favor.',
          exampleEn: 'Excuse me, the bill, please.'
        },
        {
          id: 'fd-9',
          pt: 'Sem açúcar',
          en: 'Without sugar',
          phonetic: 'sayng ah-SOO-kahr',
          literal: 'Without sugar',
          tip: 'Super useful! Brazilian coffee and fresh juices are frequently sweetened by default unless you say "sem açúcar".',
          examplePt: 'Um cafezinho sem açúcar, por favor.',
          exampleEn: 'A small coffee without sugar, please.'
        },
        {
          id: 'fd-10',
          pt: 'Café da manhã',
          en: 'Breakfast',
          phonetic: 'kah-FEH dah mah-NYAHNG',
          literal: 'Coffee of the morning',
          tip: 'Uniquely Brazilian! (In Portugal it is "pequeno-almoço".) Notice the contraction "da" = de + a.',
          examplePt: 'O café da manhã está pronto.',
          exampleEn: 'Breakfast is ready.'
        }
      ]
    },
    {
      id: 'numbers',
      order: 4,
      title: 'Numbers, Time & Money',
      ptTitle: 'Números, Horas e Dinheiro',
      level: 'Beginner',
      icon: '🕒',
      accent: 'coral',
      description: 'Count, check prices in reais, pay by card, and talk about today, tomorrow, and time.',
      items: [
        {
          id: 'nm-1',
          pt: 'Um, dois, três',
          en: 'One, two, three',
          phonetic: 'oom, doys, trehs',
          literal: '1, 2, 3',
          tip: '"Um" (1) and "dois" (2) have feminine forms: "uma" and "duas" when counting feminine nouns like "duas águas".',
          examplePt: 'Dois cafés e três pães de queijo.',
          exampleEn: 'Two coffees and three cheese breads.'
        },
        {
          id: 'nm-2',
          pt: 'Quatro, cinco, seis',
          en: 'Four, five, six',
          phonetic: 'KWAH-troo, SEENG-koo, says',
          literal: '4, 5, 6',
          tip: 'In Brazil, people sometimes say "meia" (short for meia-dúzia, half a dozen) for 6 when reading phone numbers aloud!',
          examplePt: 'Mesa para quatro pessoas, por favor.',
          exampleEn: 'Table for four people, please.'
        },
        {
          id: 'nm-3',
          pt: 'Sete, oito, nove, dez',
          en: 'Seven, eight, nine, ten',
          phonetic: 'SEH-chee, OY-too, NOH-vee, dehs',
          literal: '7, 8, 9, 10',
          tip: '"Dez" is also Brazilian slang for "10 out of 10 / awesome!" — "Nota dez!".',
          examplePt: 'Custa dez reais.',
          exampleEn: 'It costs ten reais.'
        },
        {
          id: 'nm-4',
          pt: 'Vinte, cinquenta, cem',
          en: 'Twenty, fifty, one hundred',
          phonetic: 'VEEN-chee, seeng-KWEHN-tah, sayng',
          literal: '20, 50, 100',
          tip: 'Remember: "cem" is 100 by itself; 101–199 switches to "cento e..." (e.g., cento e vinte = 120).',
          examplePt: 'Fica cinquenta reais.',
          exampleEn: 'That comes to fifty reais.'
        },
        {
          id: 'nm-5',
          pt: 'Quanto custa?',
          en: 'How much does it cost?',
          phonetic: 'KWAHN-too KOOS-tah?',
          literal: 'How much costs?',
          tip: 'Clear and polite at markets, shops, and beach stalls. You can also ask "Quanto é?" (How much is it?).',
          examplePt: 'Com licença, quanto custa esse chapéu?',
          exampleEn: 'Excuse me, how much does this hat cost?'
        },
        {
          id: 'nm-6',
          pt: 'Aceita cartão?',
          en: 'Do you accept card?',
          phonetic: 'ah-SAY-tah kahr-TOWNG?',
          literal: 'Accepts card?',
          tip: 'Cards (and Pix) are accepted almost everywhere in Brazil — even by beach vendors! Often followed by "crédito ou débito?".',
          examplePt: 'Vocês aceitam cartão de crédito?',
          exampleEn: 'Do you accept credit card?'
        },
        {
          id: 'nm-7',
          pt: 'Que horas são?',
          en: 'What time is it?',
          phonetic: 'kee OH-rahs sowng?',
          literal: 'What hours are?',
          tip: 'The letter "h" at the start of Portuguese words is ALWAYS completely silent ("horas" = OH-rahs).',
          examplePt: 'Desculpa, que horas são agora?',
          exampleEn: 'Excuse me, what time is it now?'
        },
        {
          id: 'nm-8',
          pt: 'Hoje',
          en: 'Today',
          phonetic: 'OH-zhee',
          literal: 'Today',
          tip: 'Silent "h" again! And "j" sounds like the soft "s" in English "measure" or "treasure".',
          examplePt: 'Hoje o dia está lindo!',
          exampleEn: 'Today the day is beautiful!'
        },
        {
          id: 'nm-9',
          pt: 'Amanhã',
          en: 'Tomorrow',
          phonetic: 'ah-mah-NYAHNG',
          literal: 'Tomorrow',
          tip: 'Combines "nh" ("ny") and nasal "ã" ("ahng") — one of the most musical words in Portuguese.',
          examplePt: 'A gente se vê amanhã!',
          exampleEn: 'See you tomorrow!'
        },
        {
          id: 'nm-10',
          pt: 'Agora',
          en: 'Now',
          phonetic: 'ah-GOH-rah',
          literal: 'Now',
          tip: 'Single "r" between vowels is a light tap with the tip of your tongue, like the "tt" in American English "butter".',
          examplePt: 'Eu preciso sair agora.',
          exampleEn: 'I need to leave now.'
        }
      ]
    },
    {
      id: 'travel',
      order: 5,
      title: 'Getting Around Brazil',
      ptTitle: 'Pela Cidade',
      level: 'Beginner',
      icon: '🏖️',
      accent: 'teal',
      description: 'Ask for directions, find the beach or restroom, and move smoothly through Brazilian cities.',
      items: [
        {
          id: 'tr-1',
          pt: 'Onde fica o banheiro?',
          en: 'Where is the bathroom?',
          phonetic: 'OHN-jee FEE-kah oo bah-NYAY-roo?',
          literal: 'Where stays/is located the bathroom?',
          tip: 'Brazilians use "fica" (from "ficar") for fixed locations like buildings, streets, and bathrooms — super natural!',
          examplePt: 'Com licença, onde fica o banheiro?',
          exampleEn: 'Excuse me, where is the bathroom?'
        },
        {
          id: 'tr-2',
          pt: 'À direita',
          en: 'To the right',
          phonetic: 'ah jee-RAY-tah',
          literal: 'At the right',
          tip: 'The grave accent on "à" (crase) simply merges "a + a" without changing the pronunciation.',
          examplePt: 'Vire à direita na próxima rua.',
          exampleEn: 'Turn right at the next street.'
        },
        {
          id: 'tr-3',
          pt: 'À esquerda',
          en: 'To the left',
          phonetic: 'ah es-KEHR-dah',
          literal: 'At the left',
          tip: '"qu" before "e" or "i" sounds like a crisp "k" (the "u" is silent).',
          examplePt: 'O hotel fica à esquerda.',
          exampleEn: 'The hotel is on the left.'
        },
        {
          id: 'tr-4',
          pt: 'Sempre reto',
          en: 'Straight ahead',
          phonetic: 'SEHM-pree HEH-too',
          literal: 'Always straight',
          tip: 'Notice initial "r" in "reto" makes the breathy Brazilian "h" sound!',
          examplePt: 'Siga sempre reto até a praia.',
          exampleEn: 'Go straight ahead until the beach.'
        },
        {
          id: 'tr-5',
          pt: 'A praia',
          en: 'The beach',
          phonetic: 'ah PRAH-yah',
          literal: 'The beach',
          tip: 'Heart of Brazilian coastal culture! Feminine noun, so it takes "a" (the) and "na praia" (at the beach).',
          examplePt: 'Vamos para a praia hoje?',
          exampleEn: 'Shall we go to the beach today?'
        },
        {
          id: 'tr-6',
          pt: 'O aeroporto',
          en: 'The airport',
          phonetic: 'oo ah-eh-roh-POHR-too',
          literal: 'The airport',
          tip: 'Masculine noun ("o aeroporto"). Say "para o aeroporto" or casually "pro aeroporto".',
          examplePt: 'Preciso ir para o aeroporto.',
          exampleEn: 'I need to go to the airport.'
        },
        {
          id: 'tr-7',
          pt: 'É perto ou longe?',
          en: 'Is it near or far?',
          phonetic: 'eh PEHR-too oh LOHN-zhee?',
          literal: 'Is near or far?',
          tip: 'Great follow-up right after someone points you toward a landmark.',
          examplePt: 'O metrô é perto ou longe daqui?',
          exampleEn: 'Is the subway near or far from here?'
        },
        {
          id: 'tr-8',
          pt: 'Pode me ajudar?',
          en: 'Can you help me?',
          phonetic: 'POH-jee mee ah-zhoo-DAHR?',
          literal: 'Can me help?',
          tip: 'In Brazil, putting "me" before the verb ("pode me ajudar") sounds completely warm and natural.',
          examplePt: 'Oi, você pode me ajudar, por favor?',
          exampleEn: 'Hi, can you help me, please?'
        },
        {
          id: 'tr-9',
          pt: 'Estou perdido',
          en: "I'm lost (m / f: perdida)",
          phonetic: 'es-TOH pehr-JEE-doo',
          literal: 'I am (right now) lost',
          tip: 'Uses "estou" (temporary state!). Women say "Estou perdida". Often shortened in speech to "Tô perdido/a".',
          examplePt: 'Desculpa, estou perdido. Onde fica o centro?',
          exampleEn: 'Sorry, I am lost. Where is downtown?'
        },
        {
          id: 'tr-10',
          pt: 'O ônibus',
          en: 'The bus',
          phonetic: 'oo OH-nee-boos',
          literal: 'The bus',
          tip: 'Classic Brazilian Portuguese word! (In Portugal people say "autocarro".) The circumflex (ô) makes a closed "oh" sound.',
          examplePt: 'Onde passa o ônibus para Copacabana?',
          exampleEn: 'Where does the bus to Copacabana pass?'
        }
      ]
    },
    {
      id: 'verbs',
      order: 6,
      title: 'Everyday Verbs & Real Talk',
      ptTitle: 'Verbos do Dia a Dia',
      level: 'Elementary',
      icon: '⚡',
      accent: 'green',
      description: 'Unlock hundreds of sentences using Brazil\'s highest-leverage verbs and "a gente".',
      items: [
        {
          id: 'vb-1',
          pt: 'Eu preciso de ajuda',
          en: 'I need help',
          phonetic: 'eh-oo preh-SEE-zoo jee ah-ZHOO-dah',
          literal: 'I need of help',
          tip: '"Precisar" needs "de" before a noun ("preciso de água"), but no "de" before another verb ("preciso dormir").',
          examplePt: 'Eu preciso de um táxi agora.',
          exampleEn: 'I need a taxi now.'
        },
        {
          id: 'vb-2',
          pt: 'Eu gosto de música',
          en: 'I like music',
          phonetic: 'eh-oo GOHS-too jee MOO-zee-kah',
          literal: 'I like of music',
          tip: 'Always pair "gostar" with "de"! Swap "música" for any activity or food: "Eu gosto de café", "Eu gosto de viajar".',
          examplePt: 'Eu gosto muito de música brasileira!',
          exampleEn: 'I really like Brazilian music!'
        },
        {
          id: 'vb-3',
          pt: 'Eu vou viajar',
          en: "I'm going to travel",
          phonetic: 'eh-oo voh vee-ah-ZHAHR',
          literal: 'I go travel',
          tip: 'The easiest future tense in Portuguese! Just say "Eu vou + [any verb]" — that\'s how Brazilians speak 95% of the time.',
          examplePt: 'Eu vou viajar para o Rio amanhã.',
          exampleEn: "I'm going to travel to Rio tomorrow."
        },
        {
          id: 'vb-4',
          pt: 'A gente vai sair',
          en: 'We are going out',
          phonetic: 'ah ZHEHN-chee vy sah-EER',
          literal: 'The people goes to go-out',
          tip: 'Huge Brazilian secret! "A gente" means "we" in everyday Brazil and uses the easy "você/ele" verb form ("vai", not "vamos").',
          examplePt: 'Hoje à noite a gente vai jantar fora.',
          exampleEn: 'Tonight we are going to eat out.'
        },
        {
          id: 'vb-5',
          pt: 'Eu tenho uma dúvida',
          en: 'I have a question',
          phonetic: 'eh-oo TEH-nyoo OO-mah DOO-vee-dah',
          literal: 'I have a doubt',
          tip: 'Brazilians say "uma dúvida" (a doubt) for a question when asking for clarification — sounds much softer and more native than "uma pergunta".',
          examplePt: 'Com licença, eu tenho uma dúvida.',
          exampleEn: 'Excuse me, I have a question.'
        },
        {
          id: 'vb-6',
          pt: 'Eu estou cansado',
          en: 'I am tired (m / f: cansada)',
          phonetic: 'eh-oo es-TOH kahn-SAH-doo',
          literal: 'I am (currently) tired',
          tip: 'Uses "estar" for feelings and temporary states. In casual speech, Brazilians often say "Tô cansado/a".',
          examplePt: 'Hoje eu estou um pouco cansado.',
          exampleEn: 'Today I am a little tired.'
        },
        {
          id: 'vb-7',
          pt: 'Eu moro aqui',
          en: 'I live here',
          phonetic: 'eh-oo MOH-roo ah-KEE',
          literal: 'I reside here',
          tip: 'Use "morar" for where you live (your home/city), and "viver" for living life in general.',
          examplePt: 'Eu moro perto da praia.',
          exampleEn: 'I live near the beach.'
        },
        {
          id: 'vb-8',
          pt: 'Vamos lá!',
          en: "Let's go!",
          phonetic: 'VAH-moos lah!',
          literal: 'We-go there!',
          tip: 'Upbeat rallying phrase! Often shortened affectionately to "Bora!" among friends in Brazil.',
          examplePt: 'Tudo pronto? Vamos lá!',
          exampleEn: "All ready? Let's go!"
        },
        {
          id: 'vb-9',
          pt: 'Eu não sei',
          en: "I don't know",
          phonetic: 'eh-oo nowng say',
          literal: 'I no know',
          tip: 'Short, crisp, and super useful. Pair with "ainda" for "Eu não sei ainda" (I don\'t know yet).',
          examplePt: 'Desculpa, eu não sei onde fica.',
          exampleEn: "Sorry, I don't know where it is."
        },
        {
          id: 'vb-10',
          pt: 'Tudo certo',
          en: 'All set / All good',
          phonetic: 'TOO-doo SEHR-too',
          literal: 'Everything right/certain',
          tip: 'Used to confirm plans, receipts, or that everything is fine. Ask "Tudo certo?" to check "All good?".',
          examplePt: 'Combinado, então! Tudo certo!',
          exampleEn: 'Agreed, then! All set!'
        }
      ]
    },
    {
      id: 'slang',
      order: 7,
      title: 'Brazilian Slang & Warmth',
      ptTitle: 'Gírias e Expressões',
      level: 'Elementary',
      icon: '🎉',
      accent: 'amber',
      description: 'Sound genuinely Brazilian with the friendly everyday expressions you will hear every five minutes.',
      items: [
        {
          id: 'sl-1',
          pt: 'Beleza!',
          en: 'Cool! / Sounds good! / All good!',
          phonetic: 'beh-LEH-zah!',
          literal: 'Beauty!',
          tip: 'Possibly the most versatile word in Brazil: greeting ("Beleza?"), agreement ("Beleza!"), or farewell.',
          examplePt: 'A gente se encontra às oito? — Beleza!',
          exampleEn: 'Meet at eight? — Sounds good!'
        },
        {
          id: 'sl-2',
          pt: 'Valeu!',
          en: 'Thanks! / Appreciate it! (casual)',
          phonetic: 'vah-LEH-oo!',
          literal: 'It was worth it!',
          tip: 'Gender-neutral casual thank you — works for everyone! Great with friends, drivers, and baristas.',
          examplePt: 'Valeu pela dica!',
          exampleEn: 'Thanks for the tip!'
        },
        {
          id: 'sl-3',
          pt: 'Legal!',
          en: 'Cool! / Nice!',
          phonetic: 'leh-GOW!',
          literal: 'Legal / Awesome',
          tip: 'Don\'t forget the Brazilian final "L" sounds like "w/oo" — "leh-GOW", never "lee-gul".',
          examplePt: 'Que lugar legal!',
          exampleEn: 'What a cool place!'
        },
        {
          id: 'sl-4',
          pt: 'Nossa!',
          en: 'Wow! / Oh my goodness!',
          phonetic: 'NOH-sah!',
          literal: 'Short for "Nossa Senhora" (Our Lady)',
          tip: 'Expresses amazement, delight, or surprise in almost every Brazilian conversation.',
          examplePt: 'Nossa, que vista linda!',
          exampleEn: 'Wow, what a gorgeous view!'
        },
        {
          id: 'sl-5',
          pt: 'Imagina!',
          en: "Don't mention it! / No problem at all!",
          phonetic: 'ee-mah-ZHEE-nah!',
          literal: 'Imagine!',
          tip: 'Even warmer than "De nada" when replying to "Obrigado/a" or "Desculpa".',
          examplePt: 'Muito obrigada! — Imagina!',
          exampleEn: "Thank you so much! — Don't mention it!"
        },
        {
          id: 'sl-6',
          pt: 'E aí?',
          en: "What's up? / Hey there!",
          phonetic: 'ee ah-EE?',
          literal: 'And there?',
          tip: 'Super casual greeting among friends. Typical response: "Tudo tranquilo!" or "Beleza!".',
          examplePt: 'E aí, cara! Tudo certo?',
          exampleEn: "What's up, buddy! All good?"
        },
        {
          id: 'sl-7',
          pt: 'Tranquilo!',
          en: 'Chill / Easy / No worries',
          phonetic: 'trahng-KWEE-loo!',
          literal: 'Tranquil',
          tip: 'Used to reassure someone ("Fica tranquilo" = Don\'t worry) or answer "How are you?".',
          examplePt: 'Pode pagar depois, tranquilo!',
          exampleEn: 'You can pay later, no worries!'
        },
        {
          id: 'sl-8',
          pt: 'Saudade',
          en: 'Deep affectionate longing / Missing someone',
          phonetic: 'sow-DAH-jee',
          literal: 'Untranslatable poetic longing',
          tip: 'One of the most cherished words in Portuguese! Say "Que saudade!" when seeing an old friend.',
          examplePt: 'Estou com saudade do Brasil.',
          exampleEn: 'I miss Brazil deeply.'
        },
        {
          id: 'sl-9',
          pt: 'Que massa!',
          en: 'How awesome! / So cool!',
          phonetic: 'kee MAH-sah!',
          literal: 'What dough/mass (slang: awesome)',
          tip: 'Originally popular in Bahia and the Northeast, now loved all across Brazil.',
          examplePt: 'Você está aprendendo português? Que massa!',
          exampleEn: "You're learning Portuguese? How awesome!"
        },
        {
          id: 'sl-10',
          pt: 'Pois não?',
          en: 'How can I help you? / Yes, of course',
          phonetic: 'poys nowng?',
          literal: 'Because not? (idiom: at your service)',
          tip: 'Tricky for English speakers! Even though it contains "não", it actually means a polite "Yes, how may I help you?" in shops and cafés.',
          examplePt: 'Bom dia! Pois não? — Um cafezinho, por favor.',
          exampleEn: 'Good morning! How can I help? — A coffee, please.'
        }
      ]
    },
    {
      id: 'tutor-food',
      order: 8,
      title: 'Café da Manhã & Comidas',
      ptTitle: 'Comidas da Aula (Tutor Pack)',
      level: 'Homework',
      icon: '🥐',
      accent: 'amber',
      description: 'Your tutor\'s exact breakfast, afternoon snack (café da tarde), and comida vocabulary with gender articles.',
      items: [
        { id: 'hwf-1', pt: 'A torrada', en: 'Toast', phonetic: 'ah toh-HAH-dah', literal: 'The toast', tip: 'Double "rr" sounds like an English "H" (toh-HAH-dah). Feminine noun: "a torrada".', examplePt: 'Eu gosto de torrada com manteiga.', exampleEn: 'I like toast with butter.' },
        { id: 'hwf-2', pt: 'A manteiga', en: 'Butter', phonetic: 'ah mahn-TAY-gah', literal: 'The butter', tip: 'Feminine noun ("a manteiga"). Pairs naturally with "pão" or "torrada".', examplePt: 'Pão na chapa com manteiga.', exampleEn: 'Griddled bread with butter.' },
        { id: 'hwf-3', pt: 'O queijo e o presunto', en: 'Cheese and ham', phonetic: 'oo KAY-zhoo ee oo preh-ZOON-too', literal: 'The cheese and the ham', tip: 'Classic Brazilian breakfast duo! Both are masculine ("o queijo", "o presunto").', examplePt: 'Eu gostaria de pão com queijo e presunto.', exampleEn: 'I would like bread with cheese and ham.' },
        { id: 'hwf-4', pt: 'O pão', en: 'Bread', phonetic: 'oo powng', literal: 'The bread', tip: 'Nasal "-ão" sound! Plural is "os pães" (e.g., dois pães de queijo).', examplePt: 'O pão está quentinho!', exampleEn: 'The bread is nice and warm!' },
        { id: 'hwf-5', pt: 'O bolo', en: 'Cake', phonetic: 'oo BOH-loo', literal: 'The cake', tip: 'Very common in Brazil for "café da tarde" (afternoon snack), especially carrot cake with chocolate ("bolo de cenoura")!', examplePt: 'O bolo está delicioso.', exampleEn: 'The cake is delicious.' },
        { id: 'hwf-6', pt: 'A rosquinha', en: 'Donut', phonetic: 'ah hohs-KEE-nyah', literal: 'The little ring pastry', tip: 'Initial "r" sounds like "h", and "nh" sounds like "ny".', examplePt: 'Eu quero uma rosquinha no café da tarde.', exampleEn: 'I want a donut for my afternoon snack.' },
        { id: 'hwf-7', pt: 'O ovo', en: 'Egg', phonetic: 'oo OH-voo', literal: 'The egg', tip: 'Singular has closed "ô" (OH-voo), while plural "ovos" opens to "AW-voos"!', examplePt: 'Eu como dois ovos no café da manhã.', exampleEn: 'I eat two eggs for breakfast.' },
        { id: 'hwf-8', pt: 'O café com leite', en: 'Coffee with milk', phonetic: 'oo kah-FEH kohm LAY-chee', literal: 'The coffee with milk', tip: 'Staple Brazilian morning drink! Notice final "te" in "leite" sounds like "chee".', examplePt: 'Eu gostaria de um café com leite.', exampleEn: 'I would like a coffee with milk.' },
        { id: 'hwf-9', pt: 'O chá', en: 'Tea', phonetic: 'oo shah', literal: 'The tea', tip: '"ch" in Portuguese ALWAYS sounds like English "sh" (never "ch" like chair!).', examplePt: 'Você prefere café ou chá?', exampleEn: 'Do you prefer coffee or tea?' },
        { id: 'hwf-10', pt: 'O iogurte e o mel', en: 'Yogurt and honey', phonetic: 'oo ee-oh-GOOR-chee ee oo mehw', literal: 'The yogurt and the honey', tip: 'Final "l" in "mel" sounds like "w/oo" ("mehw")!', examplePt: 'Eu gosto de iogurte com frutas e mel.', exampleEn: 'I like yogurt with fruits and honey.' },
        { id: 'hwf-11', pt: 'A panqueca', en: 'Pancake', phonetic: 'ah pahng-KEH-kah', literal: 'The pancake', tip: 'Great for your homework question: "What do you like to put on your pancake?" → "Eu gosto de colocar mel e frutas!"', examplePt: 'Eu gosto de panqueca com mel.', exampleEn: 'I like pancake with honey.' },
        { id: 'hwf-12', pt: 'O café da tarde', en: 'Afternoon snack / coffee', phonetic: 'oo kah-FEH dah TAR-jee', literal: 'Coffee of the afternoon', tip: 'Exact homework answer for "How to say Snack in Portuguese?" (also "lanche"!).', examplePt: 'Minha refeição favorita é o café da tarde.', exampleEn: 'My favorite meal is the afternoon snack.' }
      ]
    },
    {
      id: 'tutor-states',
      order: 9,
      title: 'Feelings, Traits & Ser/Estar',
      ptTitle: 'Estados e Adjetivos (Tutor Pack)',
      level: 'Homework',
      icon: '📝',
      accent: 'coral',
      description: 'Every key adjective and "estar com..." feeling from your tutor\'s Ser/Estar homework packets.',
      items: [
        { id: 'hws-1', pt: 'Estou com fome', en: 'I am hungry', phonetic: 'es-TOH kohm FOH-mee', literal: 'I am with hunger', tip: 'Always ESTAR + "com fome" — and "com fome" NEVER changes for gender or plural!', examplePt: 'Nós estamos com fome agora.', exampleEn: 'We are hungry right now.' },
        { id: 'hws-2', pt: 'Estou com sede', en: 'I am thirsty', phonetic: 'es-TOH kohm SEH-jee', literal: 'I am with thirst', tip: 'Always ESTAR + "com sede" (invariant — never add -s or -a!).', examplePt: 'Você está com sede? Tem água gelada.', exampleEn: 'Are you thirsty? There is cold water.' },
        { id: 'hws-3', pt: 'Estou com calor / com frio', en: 'I am hot / cold (feeling)', phonetic: 'es-TOH kohm kah-LOHR / free-oo', literal: 'I am with heat / with cold', tip: 'For PEOPLE feeling hot or cold, always use "estar com calor / com frio" (use "quente" for coffee or weather!).', examplePt: 'Hoje eu estou com calor no Rio.', exampleEn: 'Today I am hot in Rio.' },
        { id: 'hws-4', pt: 'Estou com sono', en: 'I am sleepy', phonetic: 'es-TOH kohm SOH-noo', literal: 'I am with sleep', tip: 'Same "estar com + noun" pattern as fome, sede, calor, frio!', examplePt: 'Viviane está com sono.', exampleEn: 'Viviane is sleepy.' },
        { id: 'hws-5', pt: 'Estressado(a) / Entediado(a)', en: 'Stressed / Bored', phonetic: 'es-treh-SAH-doo / ehn-teh-jee-AH-doo', literal: 'Stressed / Bored', tip: 'Temporary states → ESTAR! Matches gender/plural (-o/-a/-os/-as).', examplePt: 'Ele está estressado no escritório.', exampleEn: 'He is stressed at the office.' },
        { id: 'hws-6', pt: 'Animado(a)', en: 'Excited / Enthusiastic', phonetic: 'ah-nee-MAH-doo / dah', literal: 'Animated / excited', tip: 'Temporary mood → ESTAR! Great cognate from English "animated".', examplePt: 'Eu estou muito animado para a aula!', exampleEn: 'I am very excited for class!' },
        { id: 'hws-7', pt: 'Atrasado(a) / Doente', en: 'Late / Sick', phonetic: 'ah-trah-ZAH-doo / doo-EHN-chee', literal: 'Delayed / Ill', tip: 'Both are temporary conditions → ESTAR! "Doente" stays the same for male & female (plural: doentes).', examplePt: 'O avião está atrasado e eles estão doentes.', exampleEn: 'The airplane is late and they are sick.' },
        { id: 'hws-8', pt: 'Apaixonado(a)', en: 'In love', phonetic: 'ah-py-shoh-NAH-doo / dah', literal: 'In love / passionate', tip: 'Uses ESTAR + "por" ("apaixonada por Bob"). Notice "x" here sounds like "sh"!', examplePt: 'Sylvia está apaixonada por Bob.', exampleEn: 'Sylvia is in love with Bob.' },
        { id: 'hws-9', pt: 'Engraçado(a) / Chato(a)', en: 'Funny / Boring', phonetic: 'ehng-grah-SAH-doo / SHAH-too', literal: 'Funny / Boring', tip: 'Personality/quality traits → SER! "Chato" = boring; "Entediado" = bored.', examplePt: 'Ele é engraçado, mas o filme é chato.', exampleEn: 'He is funny, but the movie is boring.' },
        { id: 'hws-10', pt: 'Rápido(a) / Lento(a)', en: 'Fast / Slow', phonetic: 'HAH-pee-doo / LEHN-too', literal: 'Fast / Slow', tip: 'Initial "R" in "rápido" sounds like "H"! Usually SER for inherent speed.', examplePt: 'O carro é rápido e o ônibus é lento.', exampleEn: 'The car is fast and the bus is slow.' },
        { id: 'hws-11', pt: 'Quente / Gelado(a)', en: 'Hot / Ice-cold (drinks & food)', phonetic: 'KEHN-chee / zheh-LAH-doo', literal: 'Hot / Chilled', tip: 'Current temperature of food/drinks → ESTAR! "Quente" is the same for masculine & feminine.', examplePt: 'O café está quente e o suco está gelado.', exampleEn: 'The coffee is hot and the juice is ice-cold.' },
        { id: 'hws-12', pt: 'Gentil / Frágil / Doce', en: 'Kind / Fragile / Sweet', phonetic: 'zhehn-CHEEW / FRAH-zheew / DOH-see', literal: 'Kind / Fragile / Sweet', tip: 'Gender-neutral adjectives! Plurals: gentis, frágeis, doces.', examplePt: 'Eles são gentis e as mangas estão doces.', exampleEn: 'They are kind and the mangoes are sweet.' }
      ]
    },
    {
      id: 'past-tense',
      order: 10,
      title: 'Simple Past (Ontem eu fui!)',
      ptTitle: 'Pretérito Perfeito (A1 → A2)',
      level: 'A2 Bridge',
      icon: '⏪',
      accent: 'teal',
      description: 'Talk about what you ate, did, studied, and where you went yesterday or last weekend.',
      items: [
        { id: 'ps-1', pt: 'Ontem', en: 'Yesterday', phonetic: 'OHN-tehng', literal: 'Yesterday', tip: 'Your #1 time anchor for telling your tutor what happened since last class.', examplePt: 'Ontem foi um dia ótimo!', exampleEn: 'Yesterday was a great day!' },
        { id: 'ps-2', pt: 'Eu fui', en: 'I went / I was', phonetic: 'eh-oo fwee', literal: 'I went (ir) / I was (ser)', tip: 'Both IR and SER share "fui / foi / fomos / foram" in the past!', examplePt: 'Ontem eu fui na padaria.', exampleEn: 'Yesterday I went to the bakery.' },
        { id: 'ps-3', pt: 'Foi muito legal!', en: 'It was really cool!', phonetic: 'foy MOOY-too leh-GOW!', literal: 'It was very cool!', tip: 'Instant way to react when someone tells you about their weekend or trip.', examplePt: 'A aula de ontem foi muito legal!', exampleEn: "Yesterday's class was really cool!" },
        { id: 'ps-4', pt: 'Eu comi / Eu bebi', en: 'I ate / I drank', phonetic: 'eh-oo koh-MEE / beh-BEE', literal: 'I ate / I drank', tip: 'Regular -ER past for "eu" just ends in stressed "-i"!', examplePt: 'De manhã eu comi ovo e bebi café.', exampleEn: 'In the morning I ate egg and drank coffee.' },
        { id: 'ps-5', pt: 'Eu falei / Eu estudei', en: 'I spoke / I studied', phonetic: 'eh-oo fah-LAY / es-too-DAY', literal: 'I spoke / I studied', tip: 'Regular -AR past for "eu" always ends in "-ei"!', examplePt: 'Eu estudei português por dez minutos.', exampleEn: 'I studied Portuguese for ten minutes.' },
        { id: 'ps-6', pt: 'Eu fiz o dever de casa', en: 'I did the homework', phonetic: 'eh-oo feez oo deh-VEHR jee KAH-zah', literal: 'I did the duty of home', tip: '"Dever de casa" or "lição de casa" = homework! Guaranteed to make your tutor smile.', examplePt: 'Oi! Eu fiz todo o dever de casa.', exampleEn: 'Hi! I did all the homework.' },
        { id: 'ps-7', pt: 'O que você fez?', en: 'What did you do?', phonetic: 'oo kee voh-SEH fehz?', literal: 'What you did?', tip: 'Great question to ask your tutor right back: "E você, o que fez no fim de semana?"', examplePt: 'O que você fez ontem à noite?', exampleEn: 'What did you do last night?' },
        { id: 'ps-8', pt: 'Eu tive aula', en: 'I had class', phonetic: 'eh-oo CHEE-vee OW-lah', literal: 'I had class', tip: 'Notice "ti" in "tive" sounds like "chee" in Brazil!', examplePt: 'Na terça-feira eu tive aula de português.', exampleEn: 'On Tuesday I had Portuguese class.' },
        { id: 'ps-9', pt: 'Eu gostei muito!', en: 'I liked it a lot!', phonetic: 'eh-oo gohs-TAY MOOY-too!', literal: 'I liked much!', tip: 'Remember to add "de" before a noun: "Eu gostei muito do café!"', examplePt: 'Eu gostei muito dessa música brasileira.', exampleEn: 'I really liked this Brazilian song.' },
        { id: 'ps-10', pt: 'Nós fomos', en: 'We went', phonetic: 'nohs FOH-moos', literal: 'We went', tip: 'Or casually with "a gente": "A gente foi!" (much easier in fast speech!).', examplePt: 'No domingo nós fomos para a praia.', exampleEn: 'On Sunday we went to the beach.' },
        { id: 'ps-11', pt: 'Eu entendi!', en: 'I understood!', phonetic: 'eh-oo ehn-tehn-JEE!', literal: 'I understood!', tip: 'Positive twin of "Não entendi" — celebrate when things click in class!', examplePt: 'Ah, agora eu entendi a diferença!', exampleEn: 'Ah, now I understood the difference!' },
        { id: 'ps-12', pt: 'Semana passada', en: 'Last week', phonetic: 'seh-MAH-nah pah-SAH-dah', literal: 'Week passed', tip: 'Feminine ("a semana") → "passada". For month/year (masculine): "mês passado / ano passado".', examplePt: 'Semana passada eu viajei a trabalho.', exampleEn: 'Last week I traveled for work.' }
      ]
    },
    {
      id: 'days-time',
      order: 11,
      title: 'Days, Months & Clock Time',
      ptTitle: 'Dias, Meses e Horas (A1 → A2)',
      level: 'A2 Bridge',
      icon: '📅',
      accent: 'green',
      description: 'Schedule tutor sessions, talk about your weekly routine, and tell time smoothly in Brazil.',
      items: [
        { id: 'dt-1', pt: 'Segunda, terça, quarta', en: 'Monday, Tuesday, Wednesday', phonetic: 'seh-GOON-dah, TEHR-sah, KWAHR-tah', literal: '2nd, 3rd, 4th day (of the week)', tip: 'Full names add "-feira" (segunda-feira), but in daily speech Brazilians often just say "segunda, terça, quarta"!', examplePt: 'Minha aula é na quarta-feira.', exampleEn: 'My class is on Wednesday.' },
        { id: 'dt-2', pt: 'Quinta e sexta-feira', en: 'Thursday and Friday', phonetic: 'KEEN-tah ee SEHS-tah FAY-rah', literal: '5th and 6th day', tip: 'Brazilians even invented a verb for Friday vibes: "Sextou!" (TGIF / It\'s Friday!).', examplePt: 'Hoje é sexta-feira — sextou!', exampleEn: 'Today is Friday — TGIF!' },
        { id: 'dt-3', pt: 'Sábado e domingo', en: 'Saturday and Sunday', phonetic: 'SAH-bah-doo ee doh-MEENG-goo', literal: 'Saturday and Sunday', tip: 'These two do NOT use "-feira" and are masculine ("no sábado", "no domingo")!', examplePt: 'No domingo eu descanso em casa.', exampleEn: 'On Sunday I rest at home.' },
        { id: 'dt-4', pt: 'Fim de semana', en: 'Weekend', phonetic: 'feeng jee seh-MAH-nah', literal: 'End of week', tip: 'Say "Bom fim de semana!" (Have a good weekend!) at the end of Friday lessons.', examplePt: 'O que você vai fazer no fim de semana?', exampleEn: 'What are you going to do on the weekend?' },
        { id: 'dt-5', pt: 'De manhã / À tarde / À noite', en: 'In the morning / afternoon / at night', phonetic: 'jee mah-NYAHNG / ah TAR-jee / ah NOY-chee', literal: 'Of morning / at afternoon / at night', tip: 'Notice the natural prepositions: "de manhã" (not "na manhã"), "à tarde", "à noite".', examplePt: 'Eu estudo português de manhã.', exampleEn: 'I study Portuguese in the morning.' },
        { id: 'dt-6', pt: 'Às oito horas', en: 'At eight o\'clock', phonetic: 'ahs OY-too OH-rahs', literal: 'At the eight hours', tip: 'Use "às" (a + as) for "at [time]" from 2:00 onward, and "à uma hora" for 1:00.', examplePt: 'A nossa aula começa às oito horas.', exampleEn: 'Our class starts at eight o\'clock.' },
        { id: 'dt-7', pt: 'Duas e meia', en: 'Two thirty (2:30)', phonetic: 'DOO-ahs ee MAY-ah', literal: 'Two and half', tip: 'Hours are feminine! So 1:00 = "uma hora" and 2:00 = "duas horas" (never "dois horas").', examplePt: 'Agora são duas e meia da tarde.', exampleEn: 'Right now it is two thirty in the afternoon.' },
        { id: 'dt-8', pt: 'Meio-dia / Meia-noite', en: 'Noon / Midnight', phonetic: 'MAY-oo JEE-ah / MAY-ah NOY-chee', literal: 'Mid-day / Mid-night', tip: 'Always say "ao meio-dia" (at noon) and "à meia-noite" (at midnight).', examplePt: 'A gente almoça ao meio-dia.', exampleEn: 'We have lunch at noon.' },
        { id: 'dt-9', pt: 'Todos os dias', en: 'Every day', phonetic: 'TOH-dooz ooz JEE-ahs', literal: 'All the days', tip: 'You\'ll also hear "todo dia" (singular) constantly in spoken Brazil — both mean "every day"!', examplePt: 'Eu pratico dez minutos todos os dias.', exampleEn: 'I practice ten minutes every day.' },
        { id: 'dt-10', pt: 'Às vezes / Sempre / Nunca', en: 'Sometimes / Always / Never', phonetic: 'ahs VEH-zees / SEHM-pree / NOONG-kah', literal: 'At times / Always / Never', tip: 'Three frequency words that immediately make your conversation sound fluid.', examplePt: 'Às vezes eu tomo chá, mas sempre tomo café.', exampleEn: 'Sometimes I drink tea, but I always drink coffee.' },
        { id: 'dt-11', pt: 'Na semana que vem', en: 'Next week', phonetic: 'nah seh-MAH-nah kee vayng', literal: 'In the week that comes', tip: 'Super natural Brazilian phrasing! Also works for "no mês que vem" (next month) and "no ano que vem" (next year).', examplePt: 'Até a semana que vem!', exampleEn: 'See you next week!' },
        { id: 'dt-12', pt: 'Meu aniversário é em...', en: 'My birthday is in...', phonetic: 'meh-oo ah-nee-vehr-SAH-ryoo eh ayng...', literal: 'My birthday is in...', tip: 'Months are lowercase in Portuguese: janeiro, fevereiro, março, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro.', examplePt: 'Meu aniversário é em outubro.', exampleEn: 'My birthday is in October.' }
      ]
    },
    {
      id: 'family-weather',
      order: 12,
      title: 'Family, Home & Weather',
      ptTitle: 'Família, Casa e Clima (A1 → A2)',
      level: 'A2 Bridge',
      icon: '🏡',
      accent: 'amber',
      description: 'Talk about your family, rooms & appliances in authentic Brazilian Portuguese, and describe the weather.',
      items: [
        { id: 'fw-1', pt: 'Meu pai e minha mãe', en: 'My father and my mother', phonetic: 'meh-oo py ee MEE-nyah myng', literal: 'My dad and my mom', tip: 'Plural "meus pais" means "my parents" (mixed gender uses masculine plural!).', examplePt: 'Meus pais moram na Inglaterra.', exampleEn: 'My parents live in England.' },
        { id: 'fw-2', pt: 'Meu irmão e minha irmã', en: 'My brother and my sister', phonetic: 'meh-oo eer-MOWNG ee MEE-nyah eer-MAHNG', literal: 'My brother and my sister', tip: 'Great nasal practice! "irmão" (-owng) vs "irmã" (-ahng). Plural: "irmãos" (brothers or siblings).', examplePt: 'Minha irmã é mais velha do que eu.', exampleEn: 'My sister is older than me.' },
        { id: 'fw-3', pt: 'Meu avô e minha avó', en: 'My grandfather and grandmother', phonetic: 'meh-oo ah-VOH ee MEE-nyah ah-VAW', literal: 'My grandpa and grandma', tip: 'Open vs closed accent in action! Circumflex "avô" (closed oh) = grandpa; acute "avó" (open aw) = grandma!', examplePt: 'Minha vó e meu avô são muito gentis.', exampleEn: 'My grandma and grandpa are very kind.' },
        { id: 'fw-4', pt: 'Meu tio, minha tia e meu primo', en: 'My uncle, aunt, and cousin', phonetic: 'meh-oo CHEE-oo, MEE-nyah CHEE-ah, PREE-moo', literal: 'My uncle, aunt, cousin (m; f: prima)', tip: 'Remember Tio Carlos from your Ser/Estar homework! Soft "ti" → "chee".', examplePt: 'Tio Carlos é um ótimo jogador.', exampleEn: 'Uncle Carlos is a great player.' },
        { id: 'fw-5', pt: 'A cozinha e a geladeira', en: 'The kitchen and the fridge', phonetic: 'ah koh-ZEE-nyah ee ah zheh-lah-DAY-rah', literal: 'The kitchen and the ice-maker (fridge)', tip: '100% Brazilian! (Skip European "frigorífico" from the reference PDF — Brazil ALWAYS says "geladeira"!)', examplePt: 'A água gelada está na geladeira.', exampleEn: 'The cold water is in the fridge.' },
        { id: 'fw-6', pt: 'A sala e o quarto', en: 'The living room and the bedroom', phonetic: 'ah SAH-lah ee oo KWAHR-too', literal: 'The room and the quarter/bedroom', tip: 'Watch out for the false friend: "quarto" means bedroom (or fourth), NOT "quarter" coin!', examplePt: 'Estou estudando na sala.', exampleEn: 'I am studying in the living room.' },
        { id: 'fw-7', pt: 'O celular e o computador', en: 'The cell phone and computer', phonetic: 'oo seh-loo-LAHR ee oo kohm-poo-tah-DOHR', literal: 'The cellular and the computer', tip: 'Always "celular" in Brazil (never European "telemóvel"!).', examplePt: 'Onde está o meu celular?', exampleEn: 'Where is my cell phone?' },
        { id: 'fw-8', pt: 'Está fazendo sol', en: 'It is sunny', phonetic: 'es-TAH fah-ZEHN-doo sow', literal: 'It is making sun', tip: 'Brazilians love "Está fazendo + [sol / calor / frio]" for weather! Final "l" in "sol" → "sow".', examplePt: 'Hoje está fazendo sol e calor!', exampleEn: 'Today it is sunny and hot!' },
        { id: 'fw-9', pt: 'Está chovendo', en: 'It is raining', phonetic: 'es-TAH shoh-VEHN-doo', literal: 'It is raining', tip: 'Remember "ch" sounds like "sh"! Use ESTAR + "-ndo" for anything happening right now.', examplePt: 'Está chovendo muito em Londres hoje.', exampleEn: 'It is raining a lot in London today.' },
        { id: 'fw-10', pt: 'Está nublado e frio', en: 'It is cloudy and cold', phonetic: 'es-TAH noo-BLAH-doo ee FREE-oo', literal: 'It is cloudy and cold', tip: 'For weather: "Está frio." For a person feeling cold: "Estou com frio."', examplePt: 'Hoje está nublado, então estou com frio.', exampleEn: 'Today is cloudy, so I am feeling cold.' },
        { id: 'fw-11', pt: 'O tempo está lindo!', en: 'The weather is gorgeous!', phonetic: 'oo TEHM-poo es-TAH LEEN-doo!', literal: 'The weather is beautiful!', tip: '"Tempo" means BOTH "weather" and "time" depending on context!', examplePt: 'No Rio o tempo está sempre lindo.', exampleEn: 'In Rio the weather is always gorgeous.' },
        { id: 'fw-12', pt: 'O cachorro e o gato', en: 'The dog and the cat', phonetic: 'oo kah-SHOH-hoo ee oo GAH-too', literal: 'The dog and the cat', tip: 'Brazil says "cachorro" in everyday speech (and "ch" = sh, "rr" = h → kah-SHOH-hoo!).', examplePt: 'O cachorro está embaixo da mesa.', exampleEn: 'The dog is under the table.' }
      ]
    }
  ];

  const DIALOGUES = [
    {
      id: 'dlg-padaria',
      title: 'At a São Paulo Padaria',
      ptTitle: 'Na Padaria',
      setting: 'Morning coffee & fresh pão de queijo',
      icon: '☕',
      lines: [
        {
          speaker: 'Atendente',
          role: 'them',
          pt: 'Bom dia! Tudo bem? Pois não?',
          en: 'Good morning! How are you? How can I help you?',
          phonetic: 'bohm JEE-ah! TOO-doo bayng? poys nowng?'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Bom dia! Tudo ótimo. Eu quero um cafezinho e dois pães de queijo, por favor.',
          en: 'Good morning! Everything is great. I want a small coffee and two cheese breads, please.',
          phonetic: 'bohm JEE-ah! TOO-doo OH-chee-moo. eh-oo KEH-roo oom kah-feh-ZEE-nyoo ee doys powngs jee KAY-zhoo, pohr fah-VOHR.',
          choices: [
            { pt: 'Bom dia! Tudo ótimo. Eu quero um cafezinho e dois pães de queijo, por favor.', en: 'Order coffee + 2 cheese breads politely', correct: true },
            { pt: 'Boa noite! Onde fica o aeroporto?', en: 'Ask where the airport is at night', correct: false }
          ]
        },
        {
          speaker: 'Atendente',
          role: 'them',
          pt: 'Com açúcar ou sem açúcar?',
          en: 'With sugar or without sugar?',
          phonetic: 'kohm ah-SOO-kahr oh sayng ah-SOO-kahr?'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Sem açúcar, por favor. E uma água sem gás.',
          en: 'Without sugar, please. And a still water.',
          phonetic: 'sayng ah-SOO-kahr, pohr fah-VOHR. ee OO-mah AH-gwah sayng gahs.',
          choices: [
            { pt: 'Sem açúcar, por favor. E uma água sem gás.', en: 'Ask for no sugar and still water', correct: true },
            { pt: 'Estou perdido, à esquerda!', en: 'Say you are lost to the left', correct: false }
          ]
        },
        {
          speaker: 'Atendente',
          role: 'them',
          pt: 'Beleza! Fica vinte reais. Aceitamos cartão ou Pix.',
          en: 'Cool! That comes to twenty reais. We accept card or Pix.',
          phonetic: 'beh-LEH-zah! FEE-kah VEEN-chee heh-EYES. ah-say-TAH-moos kahr-TOWNG oh peeks.'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Perfeito, no cartão. Muito obrigado!',
          en: 'Perfect, by card. Thank you very much!',
          phonetic: 'pehr-FAY-too, noo kahr-TOWNG. MOOY-too oh-bree-GAH-doo!'
        },
        {
          speaker: 'Atendente',
          role: 'them',
          pt: 'Imagina! Bom dia para você!',
          en: "Don't mention it! Have a good day!",
          phonetic: 'ee-mah-ZHEE-nah! bohm JEE-ah PAH-rah voh-SEH!'
        }
      ]
    },
    {
      id: 'dlg-rio',
      title: 'Meeting a New Friend in Rio',
      ptTitle: 'Conhecendo Alguém no Rio',
      setting: 'Friendly chat near Ipanema',
      icon: '🌴',
      lines: [
        {
          speaker: 'Camila',
          role: 'them',
          pt: 'Oi! Tudo bem? Meu nome é Camila.',
          en: 'Hi! How are you? My name is Camila.',
          phonetic: 'oy! TOO-doo bayng? meh-oo NOH-mee eh kah-MEE-lah.'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Oi, Camila! Tudo bem. Muito prazer em conhecer você!',
          en: 'Hi, Camila! All good. Very nice to meet you!',
          phonetic: 'oy, kah-MEE-lah! TOO-doo bayng. MOOY-too prah-ZEHR ayng koh-nyeh-SEHR voh-SEH!',
          choices: [
            { pt: 'Oi, Camila! Tudo bem. Muito prazer em conhecer você!', en: 'Greet back and say nice to meet you', correct: true },
            { pt: 'A conta, por favor!', en: 'Ask for the bill', correct: false }
          ]
        },
        {
          speaker: 'Camila',
          role: 'them',
          pt: 'Prazer! De onde você é?',
          en: 'My pleasure! Where are you from?',
          phonetic: 'prah-ZEHR! jee OHN-jee voh-SEH eh?'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Eu falo um pouco de português. Estou gostando muito do Brasil!',
          en: "I speak a little Portuguese. I'm really enjoying Brazil!",
          phonetic: 'eh-oo FAH-loo oom POH-koo jee pohr-too-GEHS. es-TOH gohs-TAHN-doo MOOY-too doo brah-ZEEW!',
          choices: [
            { pt: 'Eu falo um pouco de português. Estou gostando muito do Brasil!', en: 'Say you speak a little Portuguese & love Brazil', correct: true },
            { pt: 'Sem gás, sem açúcar.', en: 'Still water, no sugar', correct: false }
          ]
        },
        {
          speaker: 'Camila',
          role: 'them',
          pt: 'Que massa! Seu português está muito legal!',
          en: 'How awesome! Your Portuguese is really cool!',
          phonetic: 'kee MAH-sah! seh-oo pohr-too-GEHS es-TAH MOOY-too leh-GOW!'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Valeu! Hoje a gente vai para a praia?',
          en: 'Thanks! Are we going to the beach today?',
          phonetic: 'vah-LEH-oo! OH-zhee ah ZHEHN-chee vy PAH-rah ah PRAH-yah?'
        },
        {
          speaker: 'Camila',
          role: 'them',
          pt: 'Beleza! Vamos lá!',
          en: "Sounds good! Let's go!",
          phonetic: 'beh-LEH-zah! VAH-moos lah!'
        }
      ]
    },
    {
      id: 'dlg-directions',
      title: 'Finding Copacabana Beach',
      ptTitle: 'Pedindo Direções',
      setting: 'Asking a local for directions',
      icon: '🗺️',
      lines: [
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Com licença, boa tarde! Pode me ajudar?',
          en: 'Excuse me, good afternoon! Can you help me?',
          phonetic: 'kohm lee-SEN-sah, BOH-ah TAR-jee! POH-jee mee ah-zhoo-DAHR?'
        },
        {
          speaker: 'Pedro',
          role: 'them',
          pt: 'Claro! Pois não?',
          en: 'Of course! How can I help?',
          phonetic: 'KLAH-roo! poys nowng?'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Onde fica a praia? É perto ou longe?',
          en: 'Where is the beach? Is it near or far?',
          phonetic: 'OHN-jee FEE-kah ah PRAH-yah? eh PEHR-too oh LOHN-zhee?',
          choices: [
            { pt: 'Onde fica a praia? É perto ou longe?', en: 'Ask where the beach is and if it is near', correct: true },
            { pt: 'Que horas são amanhã?', en: 'Ask what time it is tomorrow', correct: false }
          ]
        },
        {
          speaker: 'Pedro',
          role: 'them',
          pt: 'É bem perto! Siga sempre reto e vire à direita.',
          en: 'It is very close! Go straight ahead and turn right.',
          phonetic: 'eh bayng PEHR-too! SEE-gah SEHM-pree HEH-too ee VEE-ree ah jee-RAY-tah.'
        },
        {
          speaker: 'Você',
          role: 'you',
          pt: 'Sempre reto e à direita. Tudo certo! Muito obrigado!',
          en: 'Straight ahead and to the right. All good! Thank you very much!',
          phonetic: 'SEHM-pree HEH-too ee ah jee-RAY-tah. TOO-doo SEHR-too! MOOY-too oh-bree-GAH-doo!'
        },
        {
          speaker: 'Pedro',
          role: 'them',
          pt: 'Tranquilo! Boa praia!',
          en: 'No worries! Enjoy the beach!',
          phonetic: 'trahng-KWEE-loo! BOH-ah PRAH-yah!'
        }
      ]
    }
  ];

  const PRONUNCIATION_RULES = [
    {
      id: 'rule-dt',
      badge: 'Signature Brazil Sound',
      pattern: 'DI / DE  &  TI / TE',
      soundLike: '"JEE" and "CHEE"',
      summary: 'In most of Brazil (including Rio and São Paulo), D before i (or final unstressed e) becomes a soft "jee", and T becomes "chee".',
      examples: [
        { pt: 'Bom dia', phonetic: 'bohm JEE-ah', en: 'Good morning' },
        { pt: 'Boa noite', phonetic: 'BOH-ah NOY-chee', en: 'Good night' },
        { pt: 'Leite', phonetic: 'LAY-chee', en: 'Milk' },
        { pt: 'Saudade', phonetic: 'sow-DAH-jee', en: 'Longing' }
      ],
      quizQuestion: 'How is "dia" pronounced in standard Brazilian Portuguese?',
      quizOptions: ['DEE-ah (hard d)', 'JEE-ah (soft j)', 'ZEE-ah'],
      quizAnswer: 1
    },
    {
      id: 'rule-r',
      badge: 'Instant Accent Upgrade',
      pattern: 'Initial R  &  Double RR',
      soundLike: 'English "H" (like "hat")',
      summary: 'When R starts a word or appears doubled (RR), Brazilians breathe it out softly like an English "H" — no rolled Spanish R needed!',
      examples: [
        { pt: 'Rio', phonetic: 'HEE-oo', en: 'River / Rio de Janeiro' },
        { pt: 'Rua', phonetic: 'HOO-ah', en: 'Street' },
        { pt: 'Carro', phonetic: 'KAH-hoo', en: 'Car' },
        { pt: 'Reto', phonetic: 'HEH-too', en: 'Straight' }
      ],
      quizQuestion: 'How does the first letter of "Rua" (street) sound in Brazil?',
      quizOptions: ['Like English "H" (HOO-ah)', 'Like a rolled R (RRR-oo-ah)', 'Silent (OO-ah)'],
      quizAnswer: 0
    },
    {
      id: 'rule-nasal',
      badge: 'Heart of Portuguese',
      pattern: 'ÃO  /  Ã  /  ÕE',
      soundLike: 'Nasal "owng" / "ahng"',
      summary: 'The tilde (~) signals air flowing gently through your nose as well as your mouth. Relax your tongue and hum softly at the end.',
      examples: [
        { pt: 'Não', phonetic: 'nowng', en: 'No' },
        { pt: 'Pão', phonetic: 'powng', en: 'Bread' },
        { pt: 'Coração', phonetic: 'koh-rah-SOWNG', en: 'Heart' },
        { pt: 'Amanhã', phonetic: 'ah-mah-NYAHNG', en: 'Tomorrow' }
      ],
      quizQuestion: 'What does the tilde (~) over "ã" in "pão" tell you to do?',
      quizOptions: ['Make the vowel nasal', 'Make the letter silent', 'Roll the next consonant'],
      quizAnswer: 0
    },
    {
      id: 'rule-l',
      badge: 'Pure Brasileiro',
      pattern: 'Final L (end of syllable)',
      soundLike: 'Soft "W" / "OO"',
      summary: 'Whenever L sits at the end of a word or syllable, Brazilians pronounce it like a smooth "w" or "oo" — never touching the tongue to the teeth.',
      examples: [
        { pt: 'Brasil', phonetic: 'brah-ZEEW', en: 'Brazil' },
        { pt: 'Legal', phonetic: 'leh-GOW', en: 'Cool / Nice' },
        { pt: 'Sol', phonetic: 'sow', en: 'Sun' },
        { pt: 'Hotel', phonetic: 'oh-TEHW', en: 'Hotel' }
      ],
      quizQuestion: 'How do Brazilians pronounce "Brasil"?',
      quizOptions: ['brah-ZEEL (hard L)', 'brah-ZEEW (w/oo ending)', 'brah-ZEE (silent L)'],
      quizAnswer: 1
    },
    {
      id: 'rule-nhlh',
      badge: 'Velvet Digraphs',
      pattern: 'NH  &  LH',
      soundLike: '"NY" (canyon) & "LY" (million)',
      summary: 'Portuguese spells the Spanish "ñ" sound as "nh", and the gliding "ly" sound as "lh".',
      examples: [
        { pt: 'Banheiro', phonetic: 'bah-NYAY-roo', en: 'Bathroom' },
        { pt: 'Cafezinho', phonetic: 'kah-feh-ZEE-nyoo', en: 'Small coffee' },
        { pt: 'Trabalho', phonetic: 'trah-BAH-lyoo', en: 'Work' },
        { pt: 'Filho', phonetic: 'FEE-lyoo', en: 'Son' }
      ],
      quizQuestion: 'Which English sound matches "nh" in "banheiro"?',
      quizOptions: ['"ny" as in canyon', '"ng" as in sing', '"n-h" as in inhale'],
      quizAnswer: 0
    },
    {
      id: 'rule-vowels',
      badge: 'Natural Flow',
      pattern: 'Unstressed Final O & E',
      soundLike: 'Final O → "OO", Final E → "EE"',
      summary: 'At the very end of a word without an accent mark, "o" softens to "oo" and "e" softens to "ee".',
      examples: [
        { pt: 'Tudo', phonetic: 'TOO-doo', en: 'Everything' },
        { pt: 'Obrigado', phonetic: 'oh-bree-GAH-doo', en: 'Thank you' },
        { pt: 'Nome', phonetic: 'NOH-mee', en: 'Name' },
        { pt: 'Hoje', phonetic: 'OH-zhee', en: 'Today' }
      ],
      quizQuestion: 'How does the unstressed final "o" in "tudo" sound?',
      quizOptions: ['"oh" like "go"', '"oo" like "too"', 'Silent'],
      quizAnswer: 1
    },
    {
      id: 'rule-accents',
      badge: 'Reading Cheat Code',
      pattern: 'É vs Ê,  Ó vs Ô,  Ç,  H',
      soundLike: 'Open vs Closed + Silent H',
      summary: 'Acute accents (é, ó) open the mouth wide ("eh", "aw"). Circumflex (ê, ô) closes it ("ay", "oh"). "Ç" is always "s", and initial "H" is always silent!',
      examples: [
        { pt: 'Café', phonetic: 'kah-FEH (open)', en: 'Coffee' },
        { pt: 'Você', phonetic: 'voh-SEH/SAY (closed)', en: 'You' },
        { pt: 'Açúcar', phonetic: 'ah-SOO-kahr', en: 'Sugar' },
        { pt: 'Horas', phonetic: 'OH-rahs (silent H)', en: 'Hours' }
      ],
      quizQuestion: 'How is the letter "H" at the start of "hoje" and "horas" pronounced?',
      quizOptions: ['Like English "H"', 'Completely silent', 'Like "sh"'],
      quizAnswer: 1
    }
  ];

  const GRAMMAR_GUIDES = {
    serVsEstar: {
      title: 'Ser vs. Estar (Both mean "to be"!)',
      summary: 'English uses one verb ("to be"). Portuguese splits it cleanly into WHO/WHAT something is (Ser) vs. HOW/WHERE it feels right now (Estar).',
      serPoints: [
        { label: 'Identity & Name', pt: 'Eu sou Lucas.', en: 'I am Lucas.' },
        { label: 'Origin & Nationality', pt: 'Ela é do Brasil.', en: 'She is from Brazil.' },
        { label: 'Profession & Traits', pt: 'O Rio é lindo.', en: 'Rio is beautiful.' },
        { label: 'Time & Dates', pt: 'São três horas.', en: 'It is three o\'clock.' }
      ],
      estarPoints: [
        { label: 'Feelings & Moods', pt: 'Eu estou feliz!', en: 'I am happy!' },
        { label: 'Temporary States', pt: 'O café está quente.', en: 'The coffee is hot.' },
        { label: 'Current Location (people)', pt: 'Estou na praia.', en: 'I am at the beach.' },
        { label: 'Right-now Actions', pt: 'Estou estudando.', en: 'I am studying.' }
      ],
      drill: [
        { prompt: 'Eu ___ do Canadá.', en: 'I am from Canada.', answer: 'sou', options: ['sou', 'estou'], why: 'Origin is permanent → use SER (sou).' },
        { prompt: 'Eu ___ muito cansado hoje.', en: 'I am very tired today.', answer: 'estou', options: ['sou', 'estou'], why: 'Being tired today is temporary → use ESTAR (estou).' },
        { prompt: 'Esse pão de queijo ___ uma delícia!', en: 'This cheese bread is delicious (right now)!', answer: 'está', options: ['é', 'está'], why: 'Tasting a dish right now uses ESTAR (está).' },
        { prompt: 'Meu nome ___ Sofia.', en: 'My name is Sofia.', answer: 'é', options: ['é', 'está'], why: 'Identity and names always use SER (é).' },
        { prompt: 'A gente ___ na padaria agora.', en: 'We are at the bakery right now.', answer: 'está', options: ['é', 'está'], why: 'Where people are right now uses ESTAR (está).' },
        { prompt: 'O Brasil ___ muito grande.', en: 'Brazil is very big.', answer: 'é', options: ['é', 'está'], why: 'Inherent characteristic → use SER (é).' }
      ]
    },
    articles: [
      { pt: 'o', en: 'the (masc. singular)', ex: 'o café (the coffee)' },
      { pt: 'a', en: 'the (fem. singular)', ex: 'a praia (the beach)' },
      { pt: 'os', en: 'the (masc. plural)', ex: 'os amigos (the friends)' },
      { pt: 'as', en: 'the (fem. plural)', ex: 'as praias (the beaches)' },
      { pt: 'um', en: 'a / an (masc.)', ex: 'um suco (a juice)' },
      { pt: 'uma', en: 'a / an (fem.)', ex: 'uma água (a water)' }
    ],
    contractions: [
      { formula: 'de + o', result: 'do', en: 'of the / from the (m)', ex: 'Eu sou do Brasil.' },
      { formula: 'de + a', result: 'da', en: 'of the / from the (f)', ex: 'Café da manhã.' },
      { formula: 'em + o', result: 'no', en: 'in / on / at the (m)', ex: 'Pagar no cartão.' },
      { formula: 'em + a', result: 'na', en: 'in / on / at the (f)', ex: 'Estou na praia.' },
      { formula: 'para + o', result: 'pro', en: 'to / for the (m, spoken)', ex: 'Vou pro Rio.' },
      { formula: 'para + a', result: 'pra', en: 'to / for the (f, spoken)', ex: 'Vamos pra praia!' }
    ],
    verbs: [
      {
        infinitive: 'ser',
        meaning: 'to be (permanent)',
        rows: [
          { pronoun: 'eu', form: 'sou', ex: 'Eu sou brasileiro.' },
          { pronoun: 'você / ele / ela', form: 'é', ex: 'Você é legal.' },
          { pronoun: 'a gente', form: 'é', ex: 'A gente é amigo.' },
          { pronoun: 'nós', form: 'somos', ex: 'Nós somos estudantes.' },
          { pronoun: 'vocês / eles', form: 'são', ex: 'Eles são do Rio.' }
        ]
      },
      {
        infinitive: 'estar',
        meaning: 'to be (temporary / state)',
        rows: [
          { pronoun: 'eu', form: 'estou', ex: 'Eu estou bem.' },
          { pronoun: 'você / ele / ela', form: 'está', ex: 'Está uma delícia!' },
          { pronoun: 'a gente', form: 'está', ex: 'A gente está aqui.' },
          { pronoun: 'nós', form: 'estamos', ex: 'Nós estamos prontos.' },
          { pronoun: 'vocês / eles', form: 'estão', ex: 'Vocês estão cansados?' }
        ]
      },
      {
        infinitive: 'ir',
        meaning: 'to go (+ easy future!)',
        rows: [
          { pronoun: 'eu', form: 'vou', ex: 'Eu vou viajar.' },
          { pronoun: 'você / ele / ela', form: 'vai', ex: 'Você vai hoje?' },
          { pronoun: 'a gente', form: 'vai', ex: 'A gente vai sair.' },
          { pronoun: 'nós', form: 'vamos', ex: 'Vamos lá!' },
          { pronoun: 'vocês / eles', form: 'vão', ex: 'Eles vão para a praia.' }
        ]
      },
      {
        infinitive: 'ter',
        meaning: 'to have / there is',
        rows: [
          { pronoun: 'eu', form: 'tenho', ex: 'Eu tenho uma dúvida.' },
          { pronoun: 'você / ele / ela', form: 'tem', ex: 'Tem café sem açúcar?' },
          { pronoun: 'a gente', form: 'tem', ex: 'A gente tem tempo.' },
          { pronoun: 'nós', form: 'temos', ex: 'Nós temos um plano.' },
          { pronoun: 'vocês / eles', form: 'têm', ex: 'Vocês têm cartão?' }
        ]
      },
      {
        infinitive: 'querer',
        meaning: 'to want',
        rows: [
          { pronoun: 'eu', form: 'quero', ex: 'Eu quero um suco.' },
          { pronoun: 'você / ele / ela', form: 'quer', ex: 'Você quer água?' },
          { pronoun: 'a gente', form: 'quer', ex: 'A gente quer aprender.' },
          { pronoun: 'nós', form: 'queremos', ex: 'Nós queremos ir.' },
          { pronoun: 'vocês / eles', form: 'querem', ex: 'Eles querem café.' }
        ]
      },
      {
        infinitive: 'falar',
        meaning: 'to speak / talk',
        rows: [
          { pronoun: 'eu', form: 'falo', ex: 'Eu falo um pouco.' },
          { pronoun: 'você / ele / ela', form: 'fala', ex: 'Você fala inglês?' },
          { pronoun: 'a gente', form: 'fala', ex: 'A gente fala português.' },
          { pronoun: 'nós', form: 'falamos', ex: 'Nós falamos devagar.' },
          { pronoun: 'vocês / eles', form: 'falam', ex: 'Eles falam rápido.' }
        ]
      }
    ]
  };

  // Helper to flatten all vocabulary items with unit metadata
  const ALL_ITEMS = UNITS.flatMap((unit) =>
    unit.items.map((item) => ({
      ...item,
      unitId: unit.id,
      unitTitle: unit.title,
      unitIcon: unit.icon,
      level: unit.level
    }))
  );

  FB.CURRICULUM = {
    UNITS,
    DIALOGUES,
    PRONUNCIATION_RULES,
    GRAMMAR_GUIDES,
    ALL_ITEMS,
    ACCENT_CHARS: ['á', 'â', 'ã', 'ç', 'é', 'ê', 'í', 'ó', 'ô', 'õ', 'ú']
  };
})(window);
