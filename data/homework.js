(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});

  // 1. SER vs ESTAR WORKSHEETS (Exact sentences from your tutor's 3 homework packets)
  const SER_ESTAR_WORKSHEETS = [
    {
      id: 'hw-set-1',
      title: 'Worksheet 1 · Basics & Geography',
      subtitle: '9 sentences (10 blanks) from your Ser/Estar & Pronomes sheet',
      items: [
        {
          id: 'se1-a',
          label: 'a',
          before: 'Eu',
          after: 'alto. Eu jogo basquete.',
          en: "I'm tall. I play basketball.",
          verb: 'ser',
          answers: ['sou'],
          subject: 'Eu',
          why: 'Height ("alto") is a lasting physical characteristic → SER + Eu = sou.'
        },
        {
          id: 'se1-b1',
          label: 'b (1)',
          before: 'Ela',
          after: 'minha melhor amiga.',
          en: "She's my best friend.",
          verb: 'ser',
          answers: ['é'],
          subject: 'Ela',
          why: 'Relationship / identity ("minha melhor amiga") → SER + Ela = é.'
        },
        {
          id: 'se1-b2',
          label: 'b (2)',
          before: 'Ela',
          after: 'legal.',
          en: "She's nice.",
          verb: 'ser',
          answers: ['é'],
          subject: 'Ela',
          why: 'Personality characteristic ("legal") → SER + Ela = é.'
        },
        {
          id: 'se1-c',
          label: 'c',
          before: 'Nós',
          after: 'no museu.',
          en: "We're in the museum.",
          verb: 'estar',
          answers: ['estamos'],
          subject: 'Nós',
          why: 'Current location of people ("no museu") → ESTAR + Nós = estamos.'
        },
        {
          id: 'se1-d',
          label: 'd',
          before: 'Pedro e João',
          after: 'irmãos.',
          en: 'Pedro and João are brothers.',
          verb: 'ser',
          answers: ['são'],
          subject: 'Pedro e João (Eles)',
          why: 'Family identity ("irmãos") → SER + Eles = são.'
        },
        {
          id: 'se1-e',
          label: 'e',
          before: 'Anna',
          after: 'no Aeroporto.',
          en: 'Anna is at the airport.',
          verb: 'estar',
          answers: ['está'],
          subject: 'Anna (Ela)',
          why: 'Where a person is right now ("no Aeroporto") → ESTAR + Ela = está.'
        },
        {
          id: 'se1-f',
          label: 'f',
          before: 'Minha irmã',
          after: 'mais velha do que eu.',
          en: 'My sister is older than me.',
          verb: 'ser',
          answers: ['é'],
          subject: 'Minha irmã (Ela)',
          why: 'Permanent comparative trait ("mais velha") → SER + Ela = é.'
        },
        {
          id: 'se1-g',
          label: 'g',
          before: 'Eu',
          after: 'na Espanha.',
          en: "I'm in Spain.",
          verb: 'estar',
          answers: ['estou'],
          subject: 'Eu',
          why: 'Current location ("na Espanha" = in Spain) → ESTAR + Eu = estou. Compare with (h) "da Espanha"!'
        },
        {
          id: 'se1-h',
          label: 'h',
          before: 'Camila',
          after: 'da Espanha.',
          en: 'Camila is from Spain.',
          verb: 'ser',
          answers: ['é'],
          subject: 'Camila (Ela)',
          why: 'Origin ("da Espanha" = from Spain) is permanent → SER + Ela = é.'
        },
        {
          id: 'se1-i',
          label: 'i',
          before: 'Barra da Tijuca',
          after: 'no Rio de Janeiro.',
          en: 'Barra da Tijuca is in Rio de Janeiro.',
          verb: 'ser',
          answers: ['é', 'fica'],
          alsoAcceptVerb: 'estar',
          subject: 'Barra da Tijuca (One place)',
          why: 'Tricky favorite! Permanent geographic location of a neighborhood/city uses SER ("é") — or "fica" in daily Brazil. (Some beginner worksheets also accept "está", but "é" is textbook-accurate for fixed geography!)'
        }
      ]
    },
    {
      id: 'hw-set-2',
      title: 'Worksheet 2 · Exercício sobre Ser/Estar',
      subtitle: '11 sentences (dog under table, airplane late, hungry, sick…)',
      items: [
        {
          id: 'se2-a',
          label: 'a',
          before: 'O cachorro',
          after: 'embaixo da mesa.',
          en: 'The dog is under the table.',
          verb: 'estar',
          answers: ['está'],
          subject: 'O cachorro (Ele / one thing)',
          why: 'Current movable location of an animal → ESTAR + Ele = está.'
        },
        {
          id: 'se2-b',
          label: 'b',
          before: 'Ele',
          after: 'engraçado.',
          en: 'He is funny.',
          verb: 'ser',
          answers: ['é'],
          subject: 'Ele',
          why: 'Personality trait ("engraçado") → SER + Ele = é.'
        },
        {
          id: 'se2-c',
          label: 'c',
          before: 'Eu',
          after: 'em casa.',
          en: "I'm at home.",
          verb: 'estar',
          answers: ['estou'],
          subject: 'Eu',
          why: 'Current location ("em casa") → ESTAR + Eu = estou.'
        },
        {
          id: 'se2-d',
          label: 'd',
          before: 'Tio Carlos',
          after: 'um ótimo jogador de beisebol.',
          en: 'Uncle Carlos is a great baseball player.',
          verb: 'ser',
          answers: ['é'],
          subject: 'Tio Carlos (Ele)',
          why: 'Role / identity / skill ("um ótimo jogador") → SER + Ele = é.'
        },
        {
          id: 'se2-e',
          label: 'e',
          before: 'A grama',
          after: 'verde.',
          en: 'Grass is green.',
          verb: 'ser',
          answers: ['é'],
          subject: 'A grama (One thing — A)',
          why: 'Inherent characteristic ("verde") → SER + one thing = é. (Bonus BR note: Brazil says "grama", not European "relva"!)'
        },
        {
          id: 'se2-f',
          label: 'f',
          before: 'Nova York',
          after: 'uma cidade nos EUA.',
          en: 'New York is a city in the USA.',
          verb: 'ser',
          answers: ['é'],
          subject: 'Nova York (One thing)',
          why: 'Definition / what something is ("uma cidade") → SER + one thing = é.'
        },
        {
          id: 'se2-g',
          label: 'g',
          before: 'O avião',
          after: 'atrasado.',
          en: 'The airplane is late.',
          verb: 'estar',
          answers: ['está'],
          subject: 'O avião (One thing — O)',
          why: 'Homework shortcut! Late right now ("atrasado") is a temporary condition → ESTAR + one thing = está.'
        },
        {
          id: 'se2-h',
          label: 'h',
          before: 'Eu',
          after: 'com fome.',
          en: "I'm hungry.",
          verb: 'estar',
          answers: ['estou'],
          subject: 'Eu',
          why: 'Homework shortcut! Hungry ("com fome", literally "with hunger") is a temporary feeling → ESTAR + Eu = estou.'
        },
        {
          id: 'se2-i',
          label: 'i',
          before: 'O café',
          after: 'quente.',
          en: 'The coffee is hot.',
          verb: 'estar',
          answers: ['está'],
          subject: 'O café (One thing — O)',
          why: 'Current temperature ("quente" right now) → ESTAR + one thing = está.'
        },
        {
          id: 'se2-j',
          label: 'j',
          before: 'Sylvia',
          after: 'apaixonada por Bob.',
          en: 'Sylvia is in love with Bob.',
          verb: 'estar',
          answers: ['está'],
          subject: 'Sylvia (Ela)',
          why: 'Emotional state ("apaixonada") in Portuguese uses ESTAR → ESTAR + Ela = está.'
        },
        {
          id: 'se2-k',
          label: 'k',
          before: 'John, Miguel e Ronaldo',
          after: 'doentes.',
          en: 'John, Miguel and Ronaldo are sick.',
          verb: 'estar',
          answers: ['estão'],
          subject: 'John, Miguel e Ronaldo (Eles)',
          why: 'Homework shortcut! Being sick ("doentes") is a temporary health condition → ESTAR + Eles = estão.'
        }
      ]
    },
    {
      id: 'hw-set-3',
      title: 'Worksheet 3 · Complete A–Z Challenge',
      subtitle: '26 sentences from your long Ser/Estar packet (a through z)',
      items: [
        { id: 'se3-a', label: 'a', before: 'Camila', after: 'em casa.', en: 'Camila is at home.', verb: 'estar', answers: ['está'], subject: 'Camila (Ela)', why: 'Current location → ESTAR + Ela = está.' },
        { id: 'se3-b', label: 'b', before: 'Ele', after: 'na praça.', en: 'He is in the park/square.', verb: 'estar', answers: ['está'], subject: 'Ele', why: 'Current location → ESTAR + Ele = está.' },
        { id: 'se3-c', label: 'c', before: 'Esta', after: 'a minha bolsa.', en: 'This is my bag.', verb: 'ser', answers: ['é'], subject: 'Esta (One thing)', why: 'Identifying what something is / possession → SER = é.' },
        { id: 'se3-d', label: 'd', before: 'Eu', after: 'engraçada.', en: "I'm funny.", verb: 'ser', answers: ['sou'], subject: 'Eu', why: 'Personality trait → SER + Eu = sou.' },
        { id: 'se3-e', label: 'e', before: 'Nós', after: 'com sede.', en: "We're thirsty.", verb: 'estar', answers: ['estamos'], subject: 'Nós', why: 'Thirsty ("com sede") is a temporary condition → ESTAR + Nós = estamos.' },
        { id: 'se3-f', label: 'f', before: 'Você', after: 'inteligente.', en: 'You are intelligent.', verb: 'ser', answers: ['é'], subject: 'Você', why: 'Lasting trait → SER + Você = é.' },
        { id: 'se3-g', label: 'g', before: 'O gato', after: 'debaixo da mesa.', en: 'The cat is under the table.', verb: 'estar', answers: ['está'], subject: 'O gato (One thing)', why: 'Current location → ESTAR + one thing = está.' },
        { id: 'se3-h', label: 'h', before: 'George', after: 'um policial.', en: 'George is a policeman.', verb: 'ser', answers: ['é'], subject: 'George (Ele)', why: 'Profession → SER + Ele = é.' },
        { id: 'se3-i', label: 'i', before: 'Karen e Marcos', after: 'amigos.', en: 'Karen and Marcos are friends.', verb: 'ser', answers: ['são'], subject: 'Karen e Marcos (Eles)', why: 'Relationship → SER + Eles = são.' },
        { id: 'se3-j', label: 'j', before: 'Nós', after: 'cansados.', en: 'We are tired.', verb: 'estar', answers: ['estamos'], subject: 'Nós', why: 'Tired ("cansados") is a temporary state → ESTAR + Nós = estamos.' },
        { id: 'se3-k', label: 'k', before: 'Elas', after: 'atrasadas, Tom!', en: 'They are late, Tom!', verb: 'estar', answers: ['estão'], subject: 'Elas', why: 'Being late right now → ESTAR + Elas = estão.' },
        { id: 'se3-l', label: 'l', before: 'Eu', after: 'amiga da Paula.', en: "I'm Paula's friend.", verb: 'ser', answers: ['sou'], subject: 'Eu', why: 'Relationship / identity → SER + Eu = sou.' },
        { id: 'se3-m', label: 'm', before: 'O meu nome', after: 'Maria.', en: 'My name is Maria.', verb: 'ser', answers: ['é'], subject: 'O meu nome (One thing)', why: 'Identity / name → SER + one thing = é.' },
        { id: 'se3-n', label: 'n', before: 'Eles', after: 'gentis.', en: 'They are kind.', verb: 'ser', answers: ['são'], subject: 'Eles', why: 'Personality trait → SER + Eles = são.' },
        { id: 'se3-o', label: 'o', before: 'A nossa casa', after: 'grande.', en: 'Our house is big.', verb: 'ser', answers: ['é'], subject: 'A nossa casa (One thing — A)', why: 'Permanent characteristic of a house → SER + one thing = é.' },
        { id: 'se3-p', label: 'p', before: 'Nossa! Este filme', after: 'lindo.', en: 'Wow! This movie is beautiful.', verb: 'ser', answers: ['é'], subject: 'Este filme (One thing)', why: 'Describing a movie\'s quality → SER + one thing = é. ("está" can also be heard while watching it live!)' , alsoAcceptAnswers: ['está'] },
        { id: 'se3-q', label: 'q', before: 'Brenda', after: 'uma menina feliz.', en: 'Brenda is a happy girl.', verb: 'ser', answers: ['é'], subject: 'Brenda (Ela)', why: 'Notice "uma menina feliz" (a happy girl — noun phrase = who she is!) → SER + Ela = é.' },
        { id: 'se3-r', label: 'r', before: 'Tiffany e Kelly', after: 'suas irmãs.', en: 'Tiffany and Kelly are your sisters.', verb: 'ser', answers: ['são'], subject: 'Tiffany e Kelly (Elas)', why: 'Family identity → SER + Elas = são.' },
        { id: 'se3-s', label: 's', before: 'As mangas', after: 'doces.', en: 'The mangoes are sweet.', verb: 'estar', answers: ['estão', 'são'], alsoAcceptVerb: 'ser', subject: 'As mangas (Multiple things — As)', why: 'Nuance win! "estão doces" = these mangoes taste sweet right now (ripe!). "são doces" = mangoes are sweet in general. Both are natural Portuguese!' },
        { id: 'se3-t', label: 't', before: 'Viviane', after: 'com sono.', en: 'Viviane is sleepy.', verb: 'estar', answers: ['está'], subject: 'Viviane (Ela)', why: 'Sleepy ("com sono") is a temporary condition → ESTAR + Ela = está.' },
        { id: 'se3-u', label: 'u', before: 'O nome dela', after: 'Teresa.', en: 'Her name is Teresa.', verb: 'ser', answers: ['é'], subject: 'O nome dela (One thing)', why: 'Name / identity → SER + one thing = é.' },
        { id: 'se3-v', label: 'v', before: 'Essa bolsa', after: 'pesada.', en: 'That bag is heavy.', verb: 'estar', answers: ['está', 'é'], alsoAcceptVerb: 'ser', subject: 'Essa bolsa (One thing — A)', why: 'Nuance win! "está pesada" = heavy right now (packed full); "é pesada" = the bag itself is heavy. Both work!' },
        { id: 'se3-w', label: 'w', before: 'Nós', after: 'legais.', en: 'We are nice.', verb: 'ser', answers: ['somos'], subject: 'Nós', why: 'Personality trait → SER + Nós = somos.' },
        { id: 'se3-x', label: 'x', before: 'Eles', after: 'da Espanha.', en: 'They are from Spain.', verb: 'ser', answers: ['são'], subject: 'Eles', why: 'Origin ("da Espanha") → SER + Eles = são.' },
        { id: 'se3-y', label: 'y', before: 'O cachorro', after: 'o melhor amigo do homem.', en: "The dog is a man's best friend.", verb: 'ser', answers: ['é'], subject: 'O cachorro (One thing)', why: 'General identity / definition → SER + one thing = é.' },
        { id: 'se3-z', label: 'z', before: 'Poliana', after: 'doutora.', en: 'Poliana is a doctor.', verb: 'ser', answers: ['é'], subject: 'Poliana (Ela)', why: 'Profession ("doutora") → SER + Ela = é.' }
      ]
    }
  ];

  // 2. CONJUGATION TABLE DRILL (From HW 4 Ex 1 & Ex 2)
  const CONJUGATION_DRILL_ROWS = [
    { pronoun: 'Eu', ser: 'sou', estar: 'estou' },
    { pronoun: 'Você', ser: 'é', estar: 'está' },
    { pronoun: 'Ele', ser: 'é', estar: 'está' },
    { pronoun: 'Ela', ser: 'é', estar: 'está' },
    { pronoun: 'Nós', ser: 'somos', estar: 'estamos' },
    { pronoun: 'Eles', ser: 'são', estar: 'estão' },
    { pronoun: 'Elas', ser: 'são', estar: 'estão' },
    { pronoun: 'Vocês', ser: 'são', estar: 'estão' }
  ];

  // 3. PERSONAL PRONOUNS EXERCISES (All 3 tutor sheets + Objects/Animals slide!)
  const PRONOUN_EXERCISES = [
    // Sheet 1 (Ex 2)
    { id: 'pr-1', set: 'Identify the Pronoun (HW 1)', prompt: 'My uncle =', sub: 'Replace with Ele / Ela / Nós / Eles / Elas / Eu', answer: 'Ele', fullPt: 'Ele (meu tio)', why: 'One male person ("meu tio") → Ele.' },
    { id: 'pr-2', set: 'Identify the Pronoun (HW 1)', prompt: 'Camila =', sub: 'One female person', answer: 'Ela', fullPt: 'Ela (Camila)', why: 'One female person → Ela.' },
    { id: 'pr-3', set: 'Identify the Pronoun (HW 1)', prompt: 'My friend Roberto =', sub: 'One male friend', answer: 'Ele', fullPt: 'Ele (meu amigo Roberto)', why: 'One male person → Ele.' },
    { id: 'pr-4', set: 'Identify the Pronoun (HW 1)', prompt: 'Pedro e Carla =', sub: 'One man + one woman (mixed group!)', answer: 'Eles', fullPt: 'Eles (Pedro e Carla)', why: 'Mixed masculine + feminine group ALWAYS uses Eles!' },
    { id: 'pr-5', set: 'Identify the Pronoun (HW 1)', prompt: 'My sister and I =', sub: 'Someone else + I', answer: 'Nós', fullPt: 'Nós (minha irmã e eu)', why: 'Anyone + "I" ("eu") = We → Nós.' },
    { id: 'pr-6', set: 'Identify the Pronoun (HW 1)', prompt: 'I =', sub: 'First person singular', answer: 'Eu', fullPt: 'Eu', why: '"I" in Portuguese → Eu.' },
    // Sheet 5 (Ex 2)
    { id: 'pr-7', set: 'Fill in the Pronoun (HW 5)', prompt: '___ é brasileira. (Gabriela)', sub: 'Gabriela is Brazilian.', answer: 'Ela', fullPt: 'Ela é brasileira.', why: 'Gabriela = one female → Ela.' },
    { id: 'pr-8', set: 'Fill in the Pronoun (HW 5)', prompt: '___ somos vizinhos. (Eu e João)', sub: 'João and I are neighbors.', answer: 'Nós', fullPt: 'Nós somos vizinhos.', why: 'Eu e João = we → Nós.' },
    { id: 'pr-9', set: 'Fill in the Pronoun (HW 5)', prompt: '___ estão no cinema. (Valentina e Pietro)', sub: 'Valentina and Pietro are in the cinema.', answer: 'Eles', fullPt: 'Eles estão no cinema.', why: 'Valentina (f) + Pietro (m) = mixed group → Eles.' },
    // Replacement Sheet
    { id: 'pr-10', set: 'Replace Underlined Subject', prompt: '[O homem] foi ao shopping.', sub: 'The man went to the mall.', answer: 'Ele', fullPt: 'Ele foi ao shopping.', why: '"O homem" (the man) → Ele.' },
    { id: 'pr-11', set: 'Replace Underlined Subject', prompt: '[Eu e Gabriela] somos amigos.', sub: 'Gabriela and I are friends.', answer: 'Nós', fullPt: 'Nós somos amigos.', why: '"Eu e Gabriela" → Nós.' },
    { id: 'pr-12', set: 'Replace Underlined Subject', prompt: '[Minha irmã] está estudando matemática.', sub: 'My sister is studying Math.', answer: 'Ela', fullPt: 'Ela está estudando matemática.', why: '"Minha irmã" (my sister) → Ela.' },
    { id: 'pr-13', set: 'Replace Underlined Subject', prompt: '[Minha vó e meu avô] são amáveis.', sub: 'My grandma and grandpa are lovely.', answer: 'Eles', fullPt: 'Eles são amáveis.', why: 'Grandma (f) + Grandpa (m) = mixed group → Eles.' },
    { id: 'pr-14', set: 'Replace Underlined Subject', prompt: '[Joana e Camila] são irmãs.', sub: 'Joana and Camila are sisters.', answer: 'Elas', fullPt: 'Elas são irmãs.', why: 'Two women only (no males) → Elas.' },
    { id: 'pr-15', set: 'Replace Underlined Subject', prompt: '[Eu e você] fomos ao cinema.', sub: 'You and I went to the cinema.', answer: 'Nós', fullPt: 'Nós fomos ao cinema.', why: '"Eu e você" (you and I) → Nós.' },
    { id: 'pr-16', set: 'Replace Underlined Subject', prompt: '[Felipe] viajou no ano passado.', sub: 'Felipe traveled last year.', answer: 'Ele', fullPt: 'Ele viajou no ano passado.', why: 'One male (Felipe) → Ele.' },
    { id: 'pr-17', set: 'Replace Underlined Subject', prompt: '[Poliana e Ashley] estão no mercado.', sub: 'Poliana and Ashley are in the market.', answer: 'Elas', fullPt: 'Elas estão no mercado.', why: 'Two women → Elas.' },
    // Objects & Animals Rule (from Pronomes Pessoais slide!)
    { id: 'pr-18', set: 'Objects & Animals Rule (Slide)', prompt: '[O carro] é branco. ___ é lindo.', sub: 'Masculine object (O = ele)', answer: 'Ele', fullPt: 'Ele é lindo.', why: 'Portuguese has no "it"! Masculine singular nouns ("O carro") take Ele.' },
    { id: 'pr-19', set: 'Objects & Animals Rule (Slide)', prompt: '[As casas] são brancas. ___ são lindas.', sub: 'Feminine plural objects (As = elas)', answer: 'Elas', fullPt: 'Elas são lindas.', why: 'Feminine plural nouns ("As casas") take Elas.' }
  ];

  // 4. TUTOR COMIDAS (CAFÉ DA MANHÃ / CAFÉ DA TARDE — Exact 26 items from your slides!)
  const TUTOR_FOODS = [
    { id: 'tf-1', icon: '🍞', article: 'a', pt: 'Torrada', en: 'Toast', phonetic: 'toh-HAH-dah', dianaNum: 1 },
    { id: 'tf-2', icon: '🎂', article: 'o', pt: 'Bolo', en: 'Cake', phonetic: 'BOH-loo' },
    { id: 'tf-3', icon: '🥚', article: 'o', pt: 'Ovo', en: 'Egg', phonetic: 'OH-voo', dianaNum: 9, plural: 'Ovos' },
    { id: 'tf-4', icon: '🍩', article: 'a', pt: 'Rosquinha', en: 'Donut', phonetic: 'hohs-KEE-nyah' },
    { id: 'tf-5', icon: '🥖', article: 'o', pt: 'Pão', en: 'Bread', phonetic: 'powng', dianaNum: 5 },
    { id: 'tf-6', icon: '🍓', article: 'as', pt: 'Frutas', en: 'Fruits', phonetic: 'FROO-tahs' },
    { id: 'tf-7', icon: '🧀', article: 'o', pt: 'Queijo', en: 'Cheese', phonetic: 'KAY-zhoo', dianaNum: 8 },
    { id: 'tf-8', icon: '🍖', article: 'o', pt: 'Presunto', en: 'Ham', phonetic: 'preh-ZOON-too' },
    { id: 'tf-9', icon: '🥓', article: 'o', pt: 'Bacon', en: 'Bacon', phonetic: 'BAY-kohn' },
    { id: 'tf-10', icon: '🧈', article: 'a', pt: 'Manteiga', en: 'Butter', phonetic: 'mahn-TAY-gah', dianaNum: 6 },
    { id: 'tf-11', icon: '☕', article: 'o', pt: 'Café com leite', en: 'Coffee with milk', phonetic: 'kah-FEH kohm LAY-chee' },
    { id: 'tf-12', icon: '💧', article: 'a', pt: 'Água', en: 'Water', phonetic: 'AH-gwah', dianaNum: 10 },
    { id: 'tf-13', icon: '🍵', article: 'o', pt: 'Chá', en: 'Tea', phonetic: 'shah', dianaNum: 12 },
    { id: 'tf-14', icon: '🍊', article: 'o', pt: 'Suco', en: 'Juice (suco / refresco)', phonetic: 'SOO-koo', dianaNum: 4, alt: 'Refresco' },
    { id: 'tf-15', icon: '☕', article: 'o', pt: 'Café', en: 'Coffee', phonetic: 'kah-FEH', dianaNum: 2 },
    { id: 'tf-16', icon: '🥛', article: 'o', pt: 'Leite', en: 'Milk', phonetic: 'LAY-chee', dianaNum: 7 },
    { id: 'tf-17', icon: '🥣', article: 'o', pt: 'Iogurte', en: 'Yogurt', phonetic: 'ee-oh-GOOR-chee', dianaNum: 13 },
    { id: 'tf-18', icon: '🍯', article: 'o', pt: 'Mel', en: 'Honey', phonetic: 'mehw' },
    { id: 'tf-19', icon: '🥞', article: 'a', pt: 'Panqueca', en: 'Pancake', phonetic: 'pahng-KEH-kah', dianaNum: 11 },
    { id: 'tf-20', icon: '🧇', article: 'o', pt: 'Waffle', en: 'Waffle', phonetic: 'WAH-foh' },
    { id: 'tf-21', icon: '🥐', article: 'o', pt: 'Croissant', en: 'Croissant', phonetic: 'krwah-SAHNG' },
    { id: 'tf-22', icon: '🥯', article: 'o', pt: 'Pão de queijo', en: 'Brazilian cheese bread', phonetic: 'powng jee KAY-zhoo' },
    { id: 'tf-23', icon: '🧂', article: 'o', pt: 'Açúcar', en: 'Sugar', phonetic: 'ah-SOO-kahr' },
    { id: 'tf-24', icon: '🧂', article: 'o', pt: 'Sal', en: 'Salt', phonetic: 'sow' },
    { id: 'tf-25', icon: '🥣', article: 'o', pt: 'Cereal', en: 'Cereal', phonetic: 'seh-reh-OW', dianaNum: 3 },
    { id: 'tf-26', icon: '🌶️', article: 'a', pt: 'Pimenta', en: 'Pepper / Chili', phonetic: 'pee-MEHN-tah' }
  ];

  // 5. CRIE FRASES (All 31 sentence-creation prompt words across HW 1, HW 3, HW 4)
  const CRIE_FRASES_PROMPTS = [
    // Feelings & States (ESTAR)
    { id: 'cf-1', category: 'Feelings & States (ESTAR)', word: 'Cansado(a)(s)', en: 'tired', expectedVerb: 'estar', forms: ['cansado', 'cansada', 'cansados', 'cansadas'], note: 'Changes with gender & number (-o/-a/-os/-as). Use ESTAR!', sample: 'Eu estou cansado hoje.' },
    { id: 'cf-2', category: 'Feelings & States (ESTAR)', word: 'Estressado(a)(s)', en: 'stressed', expectedVerb: 'estar', forms: ['estressado', 'estressada', 'estressados', 'estressadas'], note: 'Temporary feeling → ESTAR.', sample: 'Ele está estressado no trabalho.' },
    { id: 'cf-3', category: 'Feelings & States (ESTAR)', word: 'Entediado(a)(s)', en: 'bored', expectedVerb: 'estar', forms: ['entediado', 'entediada', 'entediados', 'entediadas'], note: 'Don\'t mix up "entediado" (bored = ESTAR) with "chato" (boring = SER)!', sample: 'Nós estamos entediados em casa.' },
    { id: 'cf-4', category: 'Feelings & States (ESTAR)', word: 'Animado(a)(s)', en: 'excited', expectedVerb: 'estar', forms: ['animado', 'animada', 'animados', 'animadas'], note: 'Excited about something → ESTAR.', sample: 'Eu estou animado para viajar!' },
    { id: 'cf-5', category: 'Feelings & States (ESTAR)', word: 'Com fome', en: 'hungry', expectedVerb: 'estar', forms: ['com fome'], note: 'NEVER changes ending! Same for male, female, singular, or plural.', sample: 'Eu estou com fome agora.' },
    { id: 'cf-6', category: 'Feelings & States (ESTAR)', word: 'Com sede', en: 'thirsty', expectedVerb: 'estar', forms: ['com sede'], note: 'NEVER changes ending! Always "com sede" + ESTAR.', sample: 'Nós estamos com sede.' },
    { id: 'cf-7', category: 'Feelings & States (ESTAR)', word: 'Com calor', en: 'hot (feeling hot)', expectedVerb: 'estar', forms: ['com calor'], note: 'For a PERSON feeling hot, use "estar com calor" (never "estar quente"!).', sample: 'Eu estou com calor hoje.' },
    { id: 'cf-8', category: 'Feelings & States (ESTAR)', word: 'Com frio', en: 'cold (feeling cold)', expectedVerb: 'estar', forms: ['com frio'], note: 'For a PERSON feeling cold, use "estar com frio".', sample: 'Ela está com frio na Inglaterra.' },
    { id: 'cf-9', category: 'Feelings & States (ESTAR)', word: 'Quente', en: 'hot (objects / weather)', expectedVerb: 'estar', forms: ['quente', 'quentes'], note: 'For drinks, food, or weather right now → ESTAR.', sample: 'O café está quente.' },
    { id: 'cf-10', category: 'Feelings & States (ESTAR)', word: 'Gelado(a)', en: 'ice-cold', expectedVerb: 'estar', forms: ['gelado', 'gelada', 'gelados', 'geladas'], note: 'Great for drinks! "A água está gelada" / "O suco está gelado".', sample: 'O suco de laranja está gelado.' },

    // Characteristics & Identity (SER)
    { id: 'cf-11', category: 'Traits & Identity (SER)', word: 'Chato(a)(s)', en: 'boring / annoying', expectedVerb: 'ser', forms: ['chato', 'chata', 'chatos', 'chatas'], note: 'Describes something/someone as boring → SER (or ESTAR if a movie/day is boring right now).', sample: 'Aquele filme é chato.' },
    { id: 'cf-12', category: 'Traits & Identity (SER)', word: 'Legal (legais)', en: 'cool / nice', expectedVerb: 'ser', forms: ['legal', 'legais'], note: 'Same for masculine & feminine! Plural becomes "legais".', sample: 'Meus amigos são muito legais.' },
    { id: 'cf-13', category: 'Traits & Identity (SER)', word: 'Brasileiro(a)(s)', en: 'Brazilian', expectedVerb: 'ser', forms: ['brasileiro', 'brasileira', 'brasileiros', 'brasileiras'], note: 'Nationality is ALWAYS SER! Lowercase in Portuguese.', sample: 'Minha professora é brasileira.' },
    { id: 'cf-14', category: 'Traits & Identity (SER)', word: 'Alto(a)(s)', en: 'tall', expectedVerb: 'ser', forms: ['alto', 'alta', 'altos', 'altas'], note: 'Physical characteristic → SER.', sample: 'Meu irmão é alto.' },
    { id: 'cf-15', category: 'Traits & Identity (SER)', word: 'Rápido(a)(s)', en: 'fast', expectedVerb: 'ser', forms: ['rápido', 'rápida', 'rápidos', 'rápidas'], note: 'Characteristic of a car, runner, or internet → SER.', sample: 'O carro é rápido.' },
    { id: 'cf-16', category: 'Traits & Identity (SER)', word: 'Lento(a)(s)', en: 'slow', expectedVerb: 'ser', forms: ['lento', 'lenta', 'lentos', 'lentas'], note: 'Use SER for inherently slow, or ESTAR if traffic/Wi-Fi is slow right now.', sample: 'O ônibus é lento.' },
    { id: 'cf-17', category: 'Traits & Identity (SER)', word: 'Doce(s)', en: 'sweet', expectedVerb: 'both', forms: ['doce', 'doces'], note: 'Same for m/f! SER = sweet by nature; ESTAR = tasting sweet right now.', sample: 'O bolo está muito doce.' },
    { id: 'cf-18', category: 'Traits & Identity (SER)', word: 'Rude(s)', en: 'rude', expectedVerb: 'ser', forms: ['rude', 'rudes'], note: 'Same for masculine & feminine ("ele é rude", "ela é rude").', sample: 'Ele não é rude, ele é legal.' },
    { id: 'cf-19', category: 'Traits & Identity (SER)', word: 'Frágil (frágeis)', en: 'fragile', expectedVerb: 'ser', forms: ['frágil', 'frágeis'], note: 'Inherent trait of an object → SER. Plural: "frágeis".', sample: 'O copo é frágil.' },
    { id: 'cf-20', category: 'Traits & Identity (SER)', word: 'Delicioso(a)', en: 'delicious', expectedVerb: 'both', forms: ['delicioso', 'deliciosa', 'deliciosos', 'deliciosas'], note: 'Use ESTAR while eating it ("O pão de queijo está delicioso!"), or SER in general.', sample: 'O pão de queijo está delicioso!' },
    { id: 'cf-21', category: 'Traits & Identity (SER)', word: 'Feio(a)', en: 'ugly', expectedVerb: 'ser', forms: ['feio', 'feia', 'feios', 'feias'], note: 'Characteristic → SER.', sample: 'Aquele prédio é feio.' },

    // Places, Origin & Time
    { id: 'cf-22', category: 'Places, Origin & Time', word: 'O cinema', en: 'the movie theater', expectedVerb: 'both', forms: ['cinema'], note: 'Remember em + o = "no cinema"! ("Nós estamos no cinema" or "O cinema é grande").', sample: 'Nós estamos no cinema.' },
    { id: 'cf-23', category: 'Places, Origin & Time', word: 'O trabalho', en: 'work', expectedVerb: 'both', forms: ['trabalho'], note: 'em + o = "no trabalho" (at work → ESTAR). Or describe it: "O trabalho é legal" (SER).', sample: 'Eu estou no trabalho agora.' },
    { id: 'cf-24', category: 'Places, Origin & Time', word: 'O escritório', en: 'the office', expectedVerb: 'both', forms: ['escritório'], note: 'em + o = "no escritório" (at the office → ESTAR).', sample: 'Ela está no escritório.' },
    { id: 'cf-25', category: 'Places, Origin & Time', word: 'A casa', en: 'home / the house', expectedVerb: 'both', forms: ['casa'], note: '"em casa" = at home (ESTAR); "A casa é grande" = describing the house (SER).', sample: 'A casa é grande e bonita.' },
    { id: 'cf-26', category: 'Places, Origin & Time', word: 'No restaurante', en: 'in the restaurant', expectedVerb: 'estar', forms: ['no restaurante'], note: 'Where someone is right now → ESTAR.', sample: 'Nós estamos no restaurante.' },
    { id: 'cf-27', category: 'Places, Origin & Time', word: 'Do Brasil', en: 'from Brazil', expectedVerb: 'ser', forms: ['do brasil'], note: 'Origin ("do Brasil") ALWAYS takes SER!', sample: 'Minha tutora é do Brasil.' },
    { id: 'cf-28', category: 'Places, Origin & Time', word: 'Na Inglaterra', en: 'in England', expectedVerb: 'estar', forms: ['na inglaterra'], note: 'Current location ("na Inglaterra") takes ESTAR! ("da Inglaterra" = from England → SER).', sample: 'Eu estou na Inglaterra agora.' },
    { id: 'cf-29', category: 'Places, Origin & Time', word: 'Hoje', en: 'today', expectedVerb: 'both', forms: ['hoje'], note: 'Great for days of the week ("Hoje é segunda-feira" → SER) or feelings ("Hoje estou animado" → ESTAR)!', sample: 'Hoje eu estou muito animado!' }
  ];

  // 6. COGNATE SUPERCHARGER (Brazil-Verified from your 31-page Cognate Pattern PDF!)
  const COGNATE_PATTERNS = [
    {
      id: 'cog-ty',
      enRule: '-TY',
      ptRule: '-DADE',
      genderTip: 'Always feminine ("a ...")',
      examples: [
        { en: 'the city', pt: 'a cidade' },
        { en: 'the opportunity', pt: 'a oportunidade' },
        { en: 'the reality', pt: 'a realidade' },
        { en: 'the university', pt: 'a universidade' },
        { en: 'the difficulty', pt: 'a dificuldade' },
        { en: 'the curiosity', pt: 'a curiosidade' },
        { en: 'the responsibility', pt: 'a responsabilidade' },
        { en: 'the humidity (BR spelling!)', pt: 'a umidade' }
      ],
      quiz: { en: 'personality', pt: 'personalidade' }
    },
    {
      id: 'cog-tion',
      enRule: '-TION',
      ptRule: '-ÇÃO',
      genderTip: 'Always feminine ("a ...")',
      examples: [
        { en: 'the information', pt: 'a informação' },
        { en: 'the attention', pt: 'a atenção' },
        { en: 'the communication', pt: 'a comunicação' },
        { en: 'the situation', pt: 'a situação' },
        { en: 'the option', pt: 'a opção' },
        { en: 'the solution', pt: 'a solução' },
        { en: 'the organization', pt: 'a organização' },
        { en: 'the section (BR spelling!)', pt: 'a seção' }
      ],
      quiz: { en: 'education', pt: 'educação' }
    },
    {
      id: 'cog-sion',
      enRule: '-SION',
      ptRule: '-SÃO',
      genderTip: 'Always feminine ("a ...")',
      examples: [
        { en: 'the decision', pt: 'a decisão' },
        { en: 'the confusion', pt: 'a confusão' },
        { en: 'the mission', pt: 'a missão' },
        { en: 'the television', pt: 'a televisão' },
        { en: 'the version', pt: 'a versão' },
        { en: 'the expression', pt: 'a expressão' },
        { en: 'the profession', pt: 'a profissão' },
        { en: 'the permission', pt: 'a permissão' }
      ],
      quiz: { en: 'conclusion', pt: 'conclusão' }
    },
    {
      id: 'cog-on',
      enRule: '-ON / -AN',
      ptRule: '-ÃO',
      genderTip: 'Usually masculine ("o ..."), some feminine ("a lição, a opinião")',
      examples: [
        { en: 'the lesson', pt: 'a lição' },
        { en: 'the opinion', pt: 'a opinião' },
        { en: 'the champion', pt: 'o campeão' },
        { en: 'the lemon / lime', pt: 'o limão' },
        { en: 'the lion', pt: 'o leão' },
        { en: 'the reason', pt: 'a razão' },
        { en: 'the question (issue)', pt: 'a questão' },
        { en: 'the salmon', pt: 'o salmão' }
      ],
      quiz: { en: 'million', pt: 'milhão' }
    },
    {
      id: 'cog-ly',
      enRule: '-LY',
      ptRule: '-MENTE',
      genderTip: 'Adverbs — never change for gender or plural!',
      examples: [
        { en: 'normally', pt: 'normalmente' },
        { en: 'exactly', pt: 'exatamente' },
        { en: 'finally', pt: 'finalmente' },
        { en: 'probably', pt: 'provavelmente' },
        { en: 'naturally', pt: 'naturalmente' },
        { en: 'completely', pt: 'completamente' },
        { en: 'frequently', pt: 'frequentemente' },
        { en: 'rapidly', pt: 'rapidamente' }
      ],
      quiz: { en: 'certainly', pt: 'certamente' }
    },
    {
      id: 'cog-ble',
      enRule: '-BLE',
      ptRule: '-VEL',
      genderTip: 'Same for masculine & feminine! Plural: -veis',
      examples: [
        { en: 'possible', pt: 'possível' },
        { en: 'impossible', pt: 'impossível' },
        { en: 'incredible', pt: 'incrível' },
        { en: 'comfortable', pt: 'confortável' },
        { en: 'flexible', pt: 'flexível' },
        { en: 'horrible', pt: 'horrível' },
        { en: 'responsible', pt: 'responsável' },
        { en: 'visible', pt: 'visível' }
      ],
      quiz: { en: 'terrible', pt: 'terrível' }
    },
    {
      id: 'cog-ous',
      enRule: '-OUS',
      ptRule: '-OSO / -OSA',
      genderTip: 'Adjectives: -oso (m) / -osa (f)',
      examples: [
        { en: 'delicious', pt: 'delicioso / a' },
        { en: 'curious', pt: 'curioso / a' },
        { en: 'famous', pt: 'famoso / a' },
        { en: 'nervous', pt: 'nervoso / a' },
        { en: 'generous', pt: 'generoso / a' },
        { en: 'anxious', pt: 'ansioso / a' },
        { en: 'fabulous', pt: 'fabuloso / a' },
        { en: 'spacious', pt: 'espaçoso / a' }
      ],
      quiz: { en: 'mysterious', pt: 'misterioso' }
    },
    {
      id: 'cog-nce',
      enRule: '-NCE / -NCY',
      ptRule: '-ÊNCIA / -ÂNCIA',
      genderTip: 'Always feminine ("a ...")',
      examples: [
        { en: 'the experience', pt: 'a experiência' },
        { en: 'the patience', pt: 'a paciência' },
        { en: 'the intelligence', pt: 'a inteligência' },
        { en: 'the distance', pt: 'a distância' },
        { en: 'the emergency', pt: 'a emergência' },
        { en: 'the importance', pt: 'a importância' },
        { en: 'the difference (-ença)', pt: 'a diferença' },
        { en: 'the science', pt: 'a ciência' }
      ],
      quiz: { en: 'fluency', pt: 'fluência' }
    },
    {
      id: 'cog-age',
      enRule: '-AGE',
      ptRule: '-AGEM',
      genderTip: 'Always feminine ("a ...")!',
      examples: [
        { en: 'the message', pt: 'a mensagem' },
        { en: 'the language', pt: 'a linguagem' },
        { en: 'the image', pt: 'a imagem' },
        { en: 'the advantage', pt: 'a vantagem' },
        { en: 'the garage', pt: 'a garagem' },
        { en: 'the courage', pt: 'a coragem' },
        { en: 'the massage', pt: 'a massagem' },
        { en: 'the passage / ticket', pt: 'a passagem' }
      ],
      quiz: { en: 'message', pt: 'mensagem' }
    },
    {
      id: 'cog-ize-fy',
      enRule: '-IZE & -FY (Verbs)',
      ptRule: '-IZAR & -FICAR',
      genderTip: 'Regular -AR verbs — super easy to conjugate!',
      examples: [
        { en: 'organize', pt: 'organizar' },
        { en: 'realize (carry out)', pt: 'realizar' },
        { en: 'personalize', pt: 'personalizar' },
        { en: 'socialize', pt: 'socializar' },
        { en: 'simplify', pt: 'simplificar' },
        { en: 'verify', pt: 'verificar' },
        { en: 'identify', pt: 'identificar' },
        { en: 'justify', pt: 'justificar' }
      ],
      quiz: { en: 'familiarize', pt: 'familiarizar' }
    },
    {
      id: 'cog-ant-ent',
      enRule: '-ANT / -ENT',
      ptRule: '-ANTE / -ENTE / -ENTO',
      genderTip: 'Adjectives ending in -e stay the same for m & f!',
      examples: [
        { en: 'important', pt: 'importante' },
        { en: 'restaurant', pt: 'restaurante' },
        { en: 'different', pt: 'diferente' },
        { en: 'excellent', pt: 'excelente' },
        { en: 'independent', pt: 'independente' },
        { en: 'moment', pt: 'momento' },
        { en: 'apartment', pt: 'apartamento' },
        { en: 'event', pt: 'evento' }
      ],
      quiz: { en: 'brilliant', pt: 'brilhante' }
    },
    {
      id: 'cog-ic-ive',
      enRule: '-IC & -IVE',
      ptRule: '-ICO/A & -IVO/A',
      genderTip: 'Brazil uses circumflex (ô/ê) in econômico, acadêmico!',
      examples: [
        { en: 'basic', pt: 'básico / a' },
        { en: 'music', pt: 'música' },
        { en: 'economic (BR!)', pt: 'econômico / a' },
        { en: 'academic (BR!)', pt: 'acadêmico / a' },
        { en: 'positive', pt: 'positivo / a' },
        { en: 'creative', pt: 'criativo / a' },
        { en: 'active', pt: 'ativo / a' },
        { en: 'objective', pt: 'objetivo' }
      ],
      quiz: { en: 'negative', pt: 'negativo' }
    }
  ];

  // Crucial PT-PT vs PT-BR catch-list from your Carla PDFs!
  const BR_VS_PT_TRAPS = [
    { en: 'Breakfast', br: 'café da manhã', pt: 'pequeno-almoço' },
    { en: 'Juice', br: 'suco', pt: 'sumo' },
    { en: 'Bus', br: 'ônibus', pt: 'autocarro' },
    { en: 'Train', br: 'trem', pt: 'comboio' },
    { en: 'Fridge', br: 'geladeira', pt: 'frigorífico' },
    { en: 'Cell phone', br: 'celular', pt: 'telemóvel' },
    { en: 'Screen', br: 'tela', pt: 'ecrã' },
    { en: 'Grass', br: 'grama', pt: 'relva' },
    { en: 'Dog (everyday)', br: 'cachorro', pt: 'cão' },
    { en: 'Brown / Gray', br: 'marrom / cinza', pt: 'castanho / cinzento' },
    { en: '16 / 17 / 19', br: 'dezesseis / dezessete / dezenove', pt: 'dezasseis / dezassete / dezanove' },
    { en: 'Sneakers', br: 'tênis', pt: 'ténis' },
    { en: 'Economic / Academic', br: 'econômico / acadêmico', pt: 'económico / académico' },
    { en: 'Coupon / Section', br: 'cupom / seção', pt: 'cupão / secção' },
    { en: 'Humidity / Perspective', br: 'umidade / perspectiva', pt: 'humidade / perspetiva' },
    { en: 'Angry / Cute', br: 'bravo(a) / fofo(a)', pt: 'zangado(a) / giro(a)' }
  ];

  FB.HOMEWORK = {
    SER_ESTAR_WORKSHEETS,
    CONJUGATION_DRILL_ROWS,
    PRONOUN_EXERCISES,
    TUTOR_FOODS,
    CRIE_FRASES_PROMPTS,
    COGNATE_PATTERNS,
    BR_VS_PT_TRAPS
  };
})(window);
