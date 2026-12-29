(function (root) {
  'use strict';

  const FB = (root.FalaBrasil = root.FalaBrasil || {});
  const { STAGE2_PACK, CURRICULUM, RESEARCH_PACK, Storage, Audio, SFX } = FB;

  const GEMINI_KEY_STORAGE = 'fala_brasil_gemini_key_v1';

  const SCENARIO_HINTS = {
    'chat-checkin': 'Start with "Oi! Tudo bem!" + ESTAR ("Hoje eu estou animado / tranquilo / cansado") and ask "e você?"',
    'chat-padaria': 'Use "Eu gostaria de..." or "Eu quero..." + food/drink (pão de queijo, cafezinho, suco) + "por favor"!',
    'chat-weekend': 'Mix past ("Ontem eu fui / estudei / comi...") + easy future ("Amanhã / No sábado eu vou + infinitive")!',
    'chat-free': 'Ask "Como se diz [English word] em português?" or use power verbs: "Eu quero / gosto de / preciso..."'
  };

  const STREET_TIPS = [
    { textbook: 'Eu estou bem!', street: 'Tô bem!', en: "I'm good!" },
    { textbook: 'Você está pronto?', street: 'Cê tá pronto?', en: 'Are you ready?' },
    { textbook: 'Vou para a praia', street: 'Vou pra praia', en: "I'm going to the beach" },
    { textbook: 'Vamos embora!', street: 'Bora!', en: "Let's go!" },
    { textbook: 'Está ótimo, não é?', street: 'Tá ótimo, né?', en: 'It is great, right?' }
  ];

  const STORY_STREET_NOTES = {
    'st-copacabana': 'Street Brazil: "está fazendo sol / está com sede" → "tá fazendo sol / tá com sede" · "até a praia" / "para a praia" → "pra praia"',
    'st-diana': 'Street Brazil: Everyday Brazilians use "tem" for "there is/are" ("Na mesa, tem pão") and "tá uma delícia" for "it\'s delicious!"',
    'st-ontem-rio': 'Street Brazil: "A gente falou" replaces "nós falamos" ~80% of the time in real conversation — and uses the easy singular verb!',
    'st-aula': 'Street Brazil: "Que massa!" = "How awesome!" · "a gente conversou" = "we chatted" · "tô nervoso" = casual "eu fico/estou nervoso"'
  };

  const chUi = {
    // Sub-tab inside Conversar view: 'chat' | 'stories' | 'dialogues'
    subView: 'chat',
    // Tutor Chat state
    scenarioId: STAGE2_PACK.CHAT_SCENARIOS[0].id,
    chatGeneration: 0,
    messages: [],
    input: '',
    showEn: true,
    autoSpeak: true,
    loading: false,
    listening: false,
    showApiPanel: false,
    apiKeyInput: '',
    turnCount: 0,
    turnBonusClaimed: false,
    activeHelperBox: null, // null | { kind: 'hint' | 'street', title, body, examplePt? }
    streetTipIdx: 0,
    // Mini-Stories state
    activeStoryId: STAGE2_PACK.MINI_STORIES[0].id,
    storyHideText: false,
    storyShowEn: true,
    storyClozeMode: false,
    storyClozeRevealed: {}, // 'storyId-lineIdx-tokIdx' -> true
    storyPlaying: false,
    storyActiveLine: -1,
    storyTimer: null,
    storyAnswers: {} // 'storyId-qIdx' -> chosenIdx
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

  function playSfx(method, arg) {
    if (SFX && typeof SFX[method] === 'function') {
      SFX[method](arg);
    }
  }

  function getSavedGeminiKey() {
    try {
      return root.localStorage.getItem(GEMINI_KEY_STORAGE) || '';
    } catch (_e) {
      return '';
    }
  }

  function saveGeminiKey(val) {
    try {
      const clean = String(val || '').trim();
      if (clean) root.localStorage.setItem(GEMINI_KEY_STORAGE, clean);
      else root.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch (_e) {
      // ignore
    }
  }

  function stopStoryAudio() {
    chUi.storyPlaying = false;
    chUi.storyActiveLine = -1;
    if (chUi.storyTimer) {
      clearTimeout(chUi.storyTimer);
      chUi.storyTimer = null;
    }
  }

  function initScenario(scenarioId) {
    const sc = STAGE2_PACK.CHAT_SCENARIOS.find((s) => s.id === scenarioId) || STAGE2_PACK.CHAT_SCENARIOS[0];
    chUi.chatGeneration += 1;
    chUi.scenarioId = sc.id;
    chUi.turnCount = 0;
    chUi.turnBonusClaimed = false;
    chUi.activeHelperBox = null;
    chUi.messages = [
      {
        role: 'ana',
        pt: sc.openingPt,
        en: sc.openingEn,
        starters: sc.starters
      }
    ];
    chUi.input = '';
    chUi.loading = false;
  }

  initScenario(chUi.scenarioId);

  /* =========================================================
     REAL-TIME GENTLE BRAZILIAN GRAMMAR COACH (RUNS LOCALLY!)
     ========================================================= */
  function inspectUserPortuguese(raw) {
    const norm = Audio.normalizePt(raw);
    const tips = [];

    if (/\beu\s+(esta|estao|estamos)\b/.test(norm)) {
      tips.push('With "Eu", use "estou" (e.g., "Eu estou bem / cansado").');
    }
    if (/\beu\s+(e|sao|somos)\b/.test(norm)) {
      tips.push('With "Eu", SER is "sou" (e.g., "Eu sou inglês").');
    }
    if (/\bnos\s+(e|sou|sao|esta|estou|estao)\b/.test(norm)) {
      tips.push('With "Nós", use "somos" (SER) or "estamos" (ESTAR).');
    }
    if (/\ba gente\s+(vamos|somos|estamos|comemos|bebemos|estudamos|fomos)\b/.test(norm)) {
      tips.push('"A gente" (we) always uses the singular você/ele verb form ("a gente vai / é / está / come / foi")!');
    }
    if (/\b(sou|e|somos|sao)\s+(com fome|com sede|com calor|com frio|com sono|cansad|atrasad|doent|estressad|entediad)/.test(norm)) {
      tips.push('Feelings & temporary states (fome, sede, cansado, atrasado, doente) use ESTAR ("estou / está / estamos")!');
    }
    if (/\b(estou|esta|estamos|estao)\s+(ingles|inglesa|brasileir|american|da inglaterra|da espanha|do brasil)\b/.test(norm)) {
      tips.push('Nationality and origin ("da Inglaterra", "inglês") are permanent → use SER ("sou / é")!');
    }
    // Catch European Portuguese PDF traps!
    const traps = [
      ['pequeno almoco', 'café da manhã'],
      ['sumo', 'suco'],
      ['autocarro', 'ônibus'],
      ['comboio', 'trem'],
      ['frigorifico', 'geladeira'],
      ['telemovel', 'celular'],
      ['relva', 'grama']
    ];
    traps.forEach(([ptWord, brWord]) => {
      if (norm.includes(ptWord)) {
        tips.push(`Brazil tip: Use "${brWord}" in Brazil instead of European "${ptWord}"!`);
      }
    });

    return tips.slice(0, 2);
  }

  /* =========================================================
     ENGINE 1: BUILT-IN OFFLINE A1 BRAZILIAN TUTOR (ANA)
     ========================================================= */
  const QUICK_DICT = {
    fridge: 'a geladeira (zheh-lah-DAY-rah)',
    toast: 'a torrada (toh-HAH-dah)',
    butter: 'a manteiga (mahn-TAY-gah)',
    bread: 'o pão (powng)',
    cheese: 'o queijo (KAY-zhoo)',
    ham: 'o presunto (preh-ZOON-too)',
    juice: 'o suco (SOO-koo)',
    milk: 'o leite (LAY-chee)',
    honey: 'o mel (mehw)',
    breakfast: 'o café da manhã',
    snack: 'o café da tarde (ou lanche)',
    bus: 'o ônibus (OH-nee-boos)',
    phone: 'o celular (seh-loo-LAHR)',
    beach: 'a praia (PRAH-yah)',
    dog: 'o cachorro (kah-SHOH-hoo)',
    homework: 'o dever de casa'
  };

  function generateOfflineAnaReply(userText) {
    const norm = Audio.normalizePt(userText);

    // 1. "How do you say X?" dictionary helper
    const dizMatch = norm.match(/(?:como se diz|how do you say|what is)\s+([a-z]+)/);
    if (dizMatch && QUICK_DICT[dizMatch[1]]) {
      const ans = QUICK_DICT[dizMatch[1]];
      return {
        pt: `Ótima pergunta! Em português brasileiro, a gente diz "${ans}". Quer tentar usar essa palavra em uma frase?`,
        en: `Great question! In Brazilian Portuguese, we say "${ans}". Want to try using that word in a sentence?`,
        starters: [
          `Eu gosto de ${ans.split('(')[0].replace(/^(o|a)\s+/, '').trim()}!`,
          'Obrigado! Agora eu entendi!',
          'E como se diz "breakfast" em português?'
        ]
      };
    }

    // 2. Slow down / didn't understand
    if (norm.includes('nao entendi') || norm.includes('devagar') || norm.includes('repetir')) {
      return {
        pt: 'Tranquilo! Eu vou falar mais devagar. Tudo bem! Você gosta de café ou chá no café da manhã?',
        en: "No worries! I will speak more slowly. All good! Do you like coffee or tea for breakfast?",
        starters: [
          'Eu gosto de café com leite.',
          'Eu prefiro chá sem açúcar.',
          'Eu gosto dos dois! Obrigado!'
        ]
      };
    }

    // 3. Ordering food / padaria / hungry / thirsty
    if (/(cafe|pao|queijo|suco|agua|torrada|bolo|panqueca|fome|sede|padaria|acucar|cha|leite)/.test(norm)) {
      if (norm.includes('conta') || norm.includes('cartao') || norm.includes('quanto')) {
        return {
          pt: 'Claro! Fica vinte e cinco reais. Aceitamos cartão e Pix. Muito obrigada e bom dia!',
          en: 'Of course! That comes to twenty-five reais. We accept card and Pix. Thank you very much and have a good day!',
          starters: [
            'Perfeito, no cartão! Obrigado!',
            'Valeu! Tchau, bom dia!',
            'Estava uma delícia! Até logo!'
          ]
        };
      }
      if (norm.includes('sem acucar') || norm.includes('com acucar') || norm.includes('gelada') || norm.includes('sem gas') || norm.includes('com gas')) {
        return {
          pt: 'Anotado! Beleza, já estou preparando tudo fresquinho para você. Vai querer a conta agora ou mais alguma coisa?',
          en: 'Got it! Awesome, I am preparing everything fresh for you right now. Would you like the check now or anything else?',
          starters: [
            'Só isso, obrigado! A conta, por favor.',
            'Está uma delícia! Vocês aceitam cartão?',
            'Quero também uma fatia de bolo!'
          ]
        };
      }
      return {
        pt: 'Que delícia! Boa escolha! Você prefere com açúcar ou sem açúcar? Vai querer mais alguma coisa?',
        en: 'How delicious! Great choice! Do you prefer with sugar or without sugar? Would you like anything else?',
        starters: [
          'Sem açúcar, por favor! E uma água gelada.',
          'Só isso, obrigado! Quanto custa?',
          'Está uma delícia! A conta, por favor.'
        ]
      };
    }

    // 4. Past tense / weekend / yesterday
    if (/(ontem|fui|comi|bebi|estudei|fiz|viajei|fim de semana|sabado|domingo)/.test(norm)) {
      return {
        pt: 'Que massa! Você usou o passado super bem! E amanhã, o que você vai fazer? Vai estudar português ou descansar?',
        en: 'How awesome! You used the past tense super well! And tomorrow, what are you going to do? Going to study Portuguese or rest?',
        starters: [
          'Amanhã eu vou estudar português e trabalhar.',
          'No sábado eu vou descansar em casa.',
          'A gente vai sair para jantar no restaurante!'
        ]
      };
    }

    // 5. Name / nationality / origin
    if (/(meu nome|eu sou|inglaterra|ingles|estados unidos|brasil|moro)/.test(norm)) {
      return {
        pt: 'Muito prazer! Que legal conhecer você! E como está o tempo aí hoje — está fazendo sol ou está chovendo?',
        en: 'Very nice to meet you! How cool to meet you! And how is the weather there today — is it sunny or raining?',
        starters: [
          'Hoje está fazendo sol e o tempo está lindo!',
          'Hoje está chovendo e um pouco frio.',
          'Está nublado, mas eu estou bem animado!'
        ]
      };
    }

    // 6. Weather
    if (/(sol|chovendo|nublado|calor|frio|tempo)/.test(norm)) {
      return {
        pt: 'Entendi! No Rio de Janeiro quase sempre está fazendo sol e calor. Você gostaria de viajar para o Brasil um dia?',
        en: 'Got it! In Rio de Janeiro it is almost always sunny and hot. Would you like to travel to Brazil one day?',
        starters: [
          'Sim! Eu vou viajar para o Rio um dia!',
          'Com certeza! Eu quero conhecer a praia de Copacabana.',
          'Sim, eu gosto muito da comida e da música brasileira!'
        ]
      };
    }

    // 7. Feelings (tired, excited, happy, stressed)
    if (/(animad|cansad|feliz|tranquil|estressad|bem|otimo)/.test(norm)) {
      return {
        pt: 'Que bom conversar com você! E hoje de manhã, o que você comeu ou bebeu no café da manhã?',
        en: 'So good to chat with you! And this morning, what did you eat or drink for breakfast?',
        starters: [
          'Eu comi torrada com manteiga e bebi café.',
          'Hoje eu comi ovos e frutas.',
          'Eu ainda estou com fome! Quero pão de queijo.'
        ]
      };
    }

    // 8. Goodbye / thanks
    if (/(tchau|obrigad|valeu|ate logo|ate amanha)/.test(norm)) {
      return {
        pt: 'Imagina! Você mandou super bem hoje! Até a próxima aula — bom trabalho e tchau!',
        en: "Don't mention it! You did awesome today! Until next class — great work and bye!",
        starters: [
          'Tchau, Ana! Até amanhã!',
          'Muito obrigado pela aula!',
          'Vamos praticar mais um pouco!'
        ]
      };
    }

    // 9. Friendly A1 fallback rotating questions
    const followUps = [
      {
        pt: 'Muito bem! Seu português está ficando cada vez melhor! Me conta: você gosta mais de café da manhã ou café da tarde?',
        en: 'Very good! Your Portuguese is getting better and better! Tell me: do you like breakfast or afternoon snack more?',
        starters: [
          'Eu gosto mais de café da manhã com pão de queijo!',
          'Meu favorito é o café da tarde com bolo.',
          'Eu gosto dos dois!'
        ]
      },
      {
        pt: 'Que legal! E sua família — você tem irmãos ou um cachorro em casa?',
        en: 'How cool! And your family — do you have siblings or a dog at home?',
        starters: [
          'Sim, minha irmã é muito legal!',
          'Eu tenho um cachorro em casa.',
          'Minha família mora na Inglaterra.'
        ]
      },
      {
        pt: 'Adorei! Para praticar o futuro fácil ("eu vou + verbo"): o que você vai fazer depois de estudar hoje?',
        en: 'Loved it! To practice the easy future ("eu vou + verb"): what are you going to do after studying today?',
        starters: [
          'Depois eu vou tomar um café.',
          'Hoje à noite eu vou jantar em casa.',
          'Amanhã eu vou praticar mais português!'
        ]
      }
    ];
    return followUps[chUi.turnCount % followUps.length];
  }

  /* =========================================================
     ENGINE 2: OPTIONAL LIVE GEMINI AI TUTOR (BYOK)
     ========================================================= */
  async function callLiveGeminiTutor(userText, apiKey) {
    const historyText = chUi.messages
      .slice(-6)
      .map((m) => `${m.role === 'you' ? 'Student' : 'Ana'}: ${m.pt}`)
      .join('\n');

    const prompt = [
      'You are Ana, a warm, encouraging Brazilian Portuguese personal tutor (pt-BR ONLY — never European Portuguese).',
      'The student is an A1/A2 beginner practicing Ser/Estar, Pronomes Pessoais, Café da Manhã/Comidas, Regular Present (-AR/-ER/-IR), Simple Past (ontem eu fui/comi), and everyday Brazil.',
      'Reply in JSON ONLY with exact keys: {"pt": "...", "en": "...", "coach": "..." (optional short English tip if the student made a grammar/pt-PT mistake, else ""), "starters": ["short pt reply 1", "short pt reply 2", "short pt reply 3"]}.',
      'Keep "pt" short (1-2 simple warm Brazilian sentences) and always end with one easy follow-up question.',
      '',
      'Recent chat:',
      historyText,
      `Student: ${userText}`
    ].join('\n');

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }
        })
      });

      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`);
        err.status = res.status;
        throw err;
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleanedText = String(rawText).trim().replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
      const parsed = JSON.parse(cleanedText);
      if (!parsed || !parsed.pt) throw new Error('Invalid reply shape');
      return {
        pt: parsed.pt,
        en: parsed.en || '',
        coach: parsed.coach || '',
        starters: Array.isArray(parsed.starters) && parsed.starters.length ? parsed.starters.slice(0, 3) : []
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function sendChatMessage(rawText, helpers) {
    const text = String(rawText || '').trim();
    if (!text || chUi.loading) return;

    const requestScenarioId = chUi.scenarioId;
    const requestGeneration = chUi.chatGeneration;

    const localTips = inspectUserPortuguese(text);
    chUi.messages.push({
      role: 'you',
      pt: text,
      tips: localTips
    });
    chUi.input = '';
    chUi.loading = true;
    chUi.activeHelperBox = null;
    chUi.turnCount += 1;

    Storage.addXp(4);
    Storage.completeQuestStep('speakDone');

    if (chUi.turnCount >= 4 && !chUi.turnBonusClaimed) {
      chUi.turnBonusClaimed = true;
      Storage.addXp(10);
      playSfx('playCelebration');
      helpers.showToast('💬 4 turns completed — +10 XP Speaking Bonus!');
    }

    helpers.updateChrome();
    helpers.render();

    const apiKey = getSavedGeminiKey();
    let reply = null;

    if (apiKey) {
      try {
        reply = await callLiveGeminiTutor(text, apiKey);
        if (chUi.scenarioId !== requestScenarioId || chUi.chatGeneration !== requestGeneration) {
          return;
        }
        if (reply.coach && !localTips.length) {
          chUi.messages[chUi.messages.length - 1].tips = [reply.coach];
        }
      } catch (err) {
        if (chUi.scenarioId !== requestScenarioId || chUi.chatGeneration !== requestGeneration) {
          return;
        }
        reply = generateOfflineAnaReply(text);
        let msg = 'Live AI unreachable — replied with Offline Tutor Ana';
        if (err && err.name === 'AbortError') {
          msg = 'Gemini timed out (20s) — replied with Offline Tutor Ana';
        } else if (err && (err.status === 400 || err.status === 401 || err.status === 403)) {
          msg = 'Gemini API key rejected (HTTP ' + err.status + ') — using Offline Tutor Ana';
        } else if (err && err.status === 429) {
          msg = 'Gemini rate limit reached (429) — using Offline Tutor Ana';
        }
        helpers.showToast(msg);
      }
    } else {
      reply = generateOfflineAnaReply(text);
    }

    if (chUi.scenarioId !== requestScenarioId || chUi.chatGeneration !== requestGeneration) {
      return;
    }

    chUi.loading = false;
    chUi.messages.push({
      role: 'ana',
      pt: reply.pt,
      en: reply.en,
      starters: reply.starters || []
    });
    helpers.updateChrome();
    helpers.render();

    if (chUi.autoSpeak) {
      Audio.speak(reply.pt);
    }

    const thread = document.getElementById('chat-thread-box');
    if (thread) thread.scrollTop = thread.scrollHeight;
  }

  /* =========================================================
     RENDER: LIVE TUTOR CHAT (ANA)
     ========================================================= */
  function renderChatPanel() {
    const hasKey = Boolean(getSavedGeminiKey());
    const lastAna = [...chUi.messages].reverse().find((m) => m.role === 'ana');
    const starters = (lastAna && lastAna.starters) || [];
    const hasRec = Audio.supportsSpeechRecognition();

    const scTabs = STAGE2_PACK.CHAT_SCENARIOS.map((sc) => `
      <button type="button" class="filter-chip ${chUi.scenarioId === sc.id ? 'is-active' : ''}" data-ch-action="scenario" data-sc-id="${sc.id}">
        ${sc.icon} ${esc(sc.title)}
      </button>
    `).join('');

    const turnBadgeHtml = chUi.turnCount >= 4
      ? `<span class="badge badge-green">💬 4 turns completed — +10 XP Speaking Bonus! (${chUi.turnCount} turns)</span>`
      : `<span class="badge badge-neutral">💬 ${chUi.turnCount}/4 turns · +10 XP Speaking Bonus</span>`;

    const bubbles = chUi.messages.map((m) => {
      if (m.role === 'ana') {
        return `
          <div class="chat-bubble role-them">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span class="chat-speaker">🇧🇷 Ana · Tutora (${hasKey ? 'Live AI' : 'Offline A1'})</span>
              <div class="audio-controls">
                <button type="button" class="btn-audio" style="min-height:34px;padding:3px 10px;font-size:0.78rem;" data-action="speak" data-text="${esc(m.pt)}">${audioSvg()} Hear</button>
                <button type="button" class="btn-audio btn-audio-slow" style="min-height:34px;padding:3px 9px;font-size:0.78rem;" data-action="speak-slow" data-text="${esc(m.pt)}">🐢</button>
              </div>
            </div>
            <div class="chat-pt" lang="pt-BR">${esc(m.pt)}</div>
            ${chUi.showEn && m.en ? `<div class="chat-en">${esc(m.en)}</div>` : ''}
          </div>
        `;
      }

      return `
        <div class="chat-bubble role-you">
          <span class="chat-speaker">Você</span>
          <div class="chat-pt" lang="pt-BR">${esc(m.pt)}</div>
          ${m.tips && m.tips.length ? `
            <div class="chat-coach-tip">
              <strong>💡 Gentle Coach:</strong> ${m.tips.map((t) => esc(t)).join(' · ')}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="toolbar-card">
        <div class="chip-scroll" style="margin-bottom:0;" role="group" aria-label="Conversation scenario">${scTabs}</div>
        <div class="filter-group">
          ${turnBadgeHtml}
          <button type="button" class="toggle-chip" data-ch-action="toggle-en" aria-pressed="${chUi.showEn ? 'true' : 'false'}">
            ${chUi.showEn ? '👁 English On' : '🙈 Portuguese Only'}
          </button>
          <button type="button" class="toggle-chip" data-ch-action="toggle-speak" aria-pressed="${chUi.autoSpeak ? 'true' : 'false'}">
            ${chUi.autoSpeak ? '🔊 Auto-Speak' : '🔇 Muted'}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-ch-action="toggle-api">
            ${hasKey ? '⚡ Gemini Live: Connected' : '⚡ Optional Live AI'}
          </button>
        </div>
      </div>

      ${chUi.showApiPanel ? `
        <div class="hw-ref-card" style="margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
            <strong>Optional Live Gemini AI Tutor (Stored locally in this browser only)</strong>
            <span class="badge ${hasKey ? 'badge-green' : 'badge-neutral'}">${hasKey ? 'Live Gemini Active' : 'Offline A1 Tutor Active (Zero Key Needed)'}</span>
          </div>
          <p class="section-sub" style="margin-bottom:10px;font-size:0.86rem;">
            Offline Tutor Ana works 100% free with zero setup. If you want open-ended AI replies on any topic, paste a Google Gemini API key below (never leaves your browser except to call Gemini):
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label for="ch-gemini-key" class="sr-only">Gemini API Key</label>
            <input type="password" id="ch-gemini-key" class="text-input" style="flex:1;min-width:220px;min-height:44px;" placeholder="AIza… (leave empty for Offline Ana)" value="${esc(chUi.apiKeyInput || getSavedGeminiKey())}">
            <button type="button" class="btn btn-primary btn-sm" data-ch-action="save-api">Save Key</button>
            ${hasKey ? '<button type="button" class="btn btn-danger-outline btn-sm" data-ch-action="clear-api">Disconnect</button>' : ''}
          </div>
        </div>
      ` : ''}

      <section class="dialogue-stage" aria-label="Brazilian Portuguese Tutor Chat">
        <div id="chat-thread-box" class="dialogue-chat chat-scroll-box">
          ${bubbles}
          ${chUi.loading ? '<div class="chat-bubble role-them"><em>Ana está digitando…</em></div>' : ''}
        </div>

        ${starters.length ? `
          <div style="margin-bottom:12px;">
            <div style="font-size:0.78rem;font-weight:800;color:var(--ink-muted);margin-bottom:6px;">Need a reply idea? Tap to send (or edit below):</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${starters.map((st) => `
                <button type="button" class="filter-chip" style="text-align:left;" lang="pt-BR" data-ch-action="use-starter" data-starter="${esc(st)}">${esc(st)}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="chat-helper-pills" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;" role="group" aria-label="Conversation helper pills">
          <button type="button" class="toggle-chip" style="min-height:36px;padding:4px 12px;font-size:0.82rem;" data-ch-action="helper-hint" aria-pressed="${chUi.activeHelperBox && chUi.activeHelperBox.kind === 'hint' ? 'true' : 'false'}">
            💡 Hint in English
          </button>
          <button type="button" class="toggle-chip" style="min-height:36px;padding:4px 12px;font-size:0.82rem;" data-ch-action="helper-slow">
            🐢 Speak Slower
          </button>
          <button type="button" class="toggle-chip" style="min-height:36px;padding:4px 12px;font-size:0.82rem;" data-ch-action="helper-street" aria-pressed="${chUi.activeHelperBox && chUi.activeHelperBox.kind === 'street' ? 'true' : 'false'}">
            🇧🇷 Street Brazil Tip
          </button>
          <button type="button" class="btn btn-secondary btn-sm" style="min-height:36px;padding:4px 12px;font-size:0.82rem;" data-ch-action="reset-chat">
            ↺ Clear / Reset Chat
          </button>
        </div>

        ${chUi.activeHelperBox ? `
          <div class="chat-coach-tip" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <strong>${esc(chUi.activeHelperBox.title)}</strong> ${esc(chUi.activeHelperBox.body)}
            </div>
            ${chUi.activeHelperBox.examplePt ? `
              <button type="button" class="btn-audio" style="min-height:32px;padding:3px 10px;font-size:0.78rem;" data-action="speak" data-text="${esc(chUi.activeHelperBox.examplePt)}">
                ${audioSvg()} Hear
              </button>
            ` : ''}
          </div>
        ` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <label for="ch-msg-input" class="sr-only">Type your reply in Brazilian Portuguese</label>
          <input
            type="text"
            id="ch-msg-input"
            class="text-input"
            style="flex:1;min-width:220px;"
            lang="pt-BR"
            autocomplete="off"
            placeholder="Write in Portuguese… e.g. Eu estou animado hoje!"
            value="${esc(chUi.input)}"
          >
          ${hasRec ? `<button type="button" class="btn btn-soft-teal" data-ch-action="mic" ${chUi.listening ? 'disabled' : ''}>${chUi.listening ? 'Listening…' : '🎤 Speak'}</button>` : ''}
          <button type="button" class="btn btn-primary" data-ch-action="send" ${chUi.loading ? 'disabled' : ''}>Send →</button>
        </div>

        <div class="accent-bar" aria-label="Portuguese accent keys">
          ${CURRICULUM.ACCENT_CHARS.map((ch) => `<button type="button" class="accent-key" data-ch-action="insert-char" data-char="${ch}">${ch}</button>`).join('')}
        </div>
      </section>
    `;
  }

  /* =========================================================
     RENDER: 60-SECOND BRAZILIAN MINI-STORIES (4 GRADED STORIES)
     ========================================================= */
  function isWordLetter(ch) {
    return Boolean(ch && /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(ch));
  }

  function findTargetMatch(text, target, startFrom) {
    if (!target) return null;
    const lowerText = text.toLowerCase();
    const lowerTarget = target.toLowerCase();
    let idx = lowerText.indexOf(lowerTarget, startFrom);
    while (idx !== -1) {
      const before = idx === 0 ? '' : text[idx - 1];
      const after = idx + target.length >= text.length ? '' : text[idx + target.length];
      if (!isWordLetter(before) && !isWordLetter(after)) {
        return { start: idx, end: idx + target.length, word: text.slice(idx, idx + target.length) };
      }
      idx = lowerText.indexOf(lowerTarget, idx + 1);
    }
    return null;
  }

  function renderClozeLineHtml(storyId, lineIdx, ptText, targets) {
    if (!Array.isArray(targets) || !targets.length) {
      return esc(ptText);
    }

    const matches = [];
    let cursor = 0;
    targets.forEach((t, tokIdx) => {
      const m = findTargetMatch(ptText, t, cursor);
      if (m) {
        matches.push({ ...m, tokIdx });
        cursor = m.end;
      }
    });

    if (!matches.length) {
      return esc(ptText);
    }

    let html = '';
    let pos = 0;
    matches.forEach((m) => {
      if (m.start > pos) {
        html += esc(ptText.slice(pos, m.start));
      }
      const key = `${storyId}-${lineIdx}-${m.tokIdx}`;
      const revealed = Boolean(chUi.storyClozeRevealed[key]);
      if (revealed) {
        html += `<button type="button" class="cloze-blank toggle-chip is-revealed" style="min-height:30px;padding:2px 9px;font-size:0.95rem;border-color:var(--green);background:var(--green-soft);color:var(--green-ink);display:inline-flex;vertical-align:baseline;margin:0 2px;" aria-pressed="true" data-ch-action="story-reveal-cloze" data-story-id="${esc(storyId)}" data-line-idx="${lineIdx}" data-tok-idx="${m.tokIdx}" data-word="${esc(m.word)}">${esc(m.word)}</button>`;
      } else {
        html += `<button type="button" class="cloze-blank toggle-chip" style="min-height:30px;padding:2px 10px;font-size:0.88rem;border-style:dashed;border-color:var(--teal);background:var(--surface);color:var(--teal-ink);display:inline-flex;vertical-align:baseline;margin:0 2px;" aria-pressed="false" data-ch-action="story-reveal-cloze" data-story-id="${esc(storyId)}" data-line-idx="${lineIdx}" data-tok-idx="${m.tokIdx}" data-word="${esc(m.word)}" aria-label="Tap to reveal missing phrase">_____</button>`;
      }
      pos = m.end;
    });
    if (pos < ptText.length) {
      html += esc(ptText.slice(pos));
    }
    return html;
  }

  function getLineStreetTip(ptText) {
    const text = String(ptText || '');
    if (/\bestá\b/i.test(text)) return 'Street BR: "está" → "tá"';
    if (/\bpara a\b/i.test(text)) return 'Street BR: "para a" → "pra"';
    if (/\bpara o\b/i.test(text)) return 'Street BR: "para o" → "pro"';
    if (/\bA gente\b/i.test(text)) return 'Street BR: "A gente" = everyday "we" (+ singular verb)';
    return '';
  }

  function playStoryFrom(story, idx, slow, helpers) {
    if (!chUi.storyPlaying) return;
    if (idx >= story.lines.length) {
      stopStoryAudio();
      Storage.completeQuestStep('speakDone');
      helpers.updateChrome();
      helpers.render();
      return;
    }
    chUi.storyActiveLine = idx;
    helpers.render();
    Audio.speak(story.lines[idx].pt, {
      slow,
      onEnd: () => {
        if (!chUi.storyPlaying) return;
        chUi.storyTimer = setTimeout(() => {
          playStoryFrom(story, idx + 1, slow, helpers);
        }, 420);
      }
    });
  }

  function renderStoriesPanel() {
    const story = STAGE2_PACK.MINI_STORIES.find((s) => s.id === chUi.activeStoryId) || STAGE2_PACK.MINI_STORIES[0];
    const clozeMap = (RESEARCH_PACK && RESEARCH_PACK.STORY_CLOZE_TARGETS && RESEARCH_PACK.STORY_CLOZE_TARGETS[story.id]) || [];
    const storyStreetNote = STORY_STREET_NOTES[story.id] || '';

    const tabsHtml = STAGE2_PACK.MINI_STORIES.map((st) => `
      <button type="button" class="dialogue-tab ${st.id === story.id ? 'is-active' : ''}" data-ch-action="select-story" data-story-id="${st.id}" aria-pressed="${st.id === story.id ? 'true' : 'false'}">
        <span style="font-size:1.5rem;" aria-hidden="true">${st.icon}</span>
        <div>
          <div style="font-weight:800;font-size:0.94rem;color:var(--ink);" lang="pt-BR">${esc(st.title)}</div>
          <div style="font-size:0.78rem;color:var(--ink-muted);">${esc(st.level)}</div>
        </div>
      </button>
    `).join('');

    const linesHtml = story.lines.map((line, i) => {
      const targets = clozeMap[i] || [];
      const lineBodyHtml = chUi.storyClozeMode
        ? renderClozeLineHtml(story.id, i, line.pt, targets)
        : esc(line.pt);
      const streetChip = getLineStreetTip(line.pt);

      return `
        <div class="story-line ${chUi.storyActiveLine === i ? 'is-playing' : ''}" style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <div style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;color:var(--ink);line-height:1.55;" lang="pt-BR">
              ${lineBodyHtml}
            </div>
            ${chUi.storyShowEn ? `<div style="font-size:0.86rem;color:var(--ink-muted);margin-top:4px;">${esc(line.en)}</div>` : ''}
            ${streetChip ? `<div style="margin-top:6px;"><span class="street-pill">🇧🇷 ${esc(streetChip)}</span></div>` : ''}
          </div>
          <button
            type="button"
            class="btn-audio"
            style="min-height:38px;padding:5px 12px;font-size:0.82rem;flex-shrink:0;"
            data-ch-action="speak-line"
            data-text="${esc(line.pt)}"
            aria-label="Listen to line ${i + 1}"
          >${audioSvg()} Listen</button>
        </div>
      `;
    }).join('');

    const qsHtml = story.questions.map((q, qIdx) => {
      const key = `${story.id}-${qIdx}`;
      const picked = chUi.storyAnswers[key];
      return `
        <div class="drill-box" style="margin-bottom:10px;">
          <div style="font-weight:800;margin-bottom:8px;">${qIdx + 1}. ${esc(q.q)}</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${q.options.map((opt, oIdx) => {
              let cls = 'mini-check-btn';
              if (picked !== undefined) {
                if (oIdx === q.answer) cls += ' is-correct';
                else if (oIdx === picked) cls += ' is-wrong';
              }
              return `<button type="button" class="${cls}" data-ch-action="story-answer" data-key="${key}" data-qidx="${qIdx}" data-oidx="${oIdx}">${esc(opt)}</button>`;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="dialogue-tabs" role="group" aria-label="Choose a Brazilian mini-story">${tabsHtml}</div>

      <section class="dialogue-stage" style="margin-bottom:20px;" aria-label="${esc(story.title)}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--bg-subtle);margin-bottom:16px;">
          <div>
            <span class="badge badge-teal" style="margin-bottom:6px;">${esc(story.level)}</span>
            <h2 style="font-size:1.35rem;" lang="pt-BR">${story.icon} ${esc(story.title)}</h2>
            <p class="section-sub">${esc(story.enTitle)} — ${esc(story.summary)}</p>
            ${storyStreetNote ? `<div style="margin-top:8px;"><span class="street-pill">🇧🇷 ${esc(storyStreetNote)}</span></div>` : ''}
          </div>
          <div class="audio-controls">
            <button type="button" class="btn btn-primary btn-sm" data-ch-action="story-play" data-slow="0">
              ${chUi.storyPlaying ? '⏹ Stop Story' : '▶ Listen (1x)'}
            </button>
            <button type="button" class="btn btn-soft-teal btn-sm" data-ch-action="story-play" data-slow="1">
              🐢 Listen Slowly
            </button>
            <button type="button" class="toggle-chip" data-ch-action="story-toggle-hide" aria-pressed="${chUi.storyHideText ? 'true' : 'false'}">
              ${chUi.storyHideText ? '🙈 Text Hidden (Ears Only)' : '👁 Show Text'}
            </button>
            <button type="button" class="toggle-chip" data-ch-action="story-toggle-cloze" aria-pressed="${chUi.storyClozeMode ? 'true' : 'false'}">
              ${chUi.storyClozeMode ? '🧩 Cloze Recall: ON' : '🧩 Cloze Tap-to-Recall'}
            </button>
            <button type="button" class="toggle-chip" data-ch-action="story-toggle-en" aria-pressed="${chUi.storyShowEn ? 'true' : 'false'}">
              ${chUi.storyShowEn ? 'English On' : 'English Off'}
            </button>
          </div>
        </div>

        ${chUi.storyHideText ? `
          <div class="hw-sentence-box" style="text-align:center;margin-bottom:18px;">
            <div style="font-size:1.15rem;font-weight:800;color:var(--teal-ink);margin-bottom:6px;">🎧 Blind Listening Mode Active</div>
            <p class="section-sub">Press <strong>Listen (1x)</strong> or <strong>Listen Slowly</strong> and answer the 3 comprehension questions below before peeking at the text!</p>
          </div>
        ` : `
          ${chUi.storyClozeMode ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
              <span class="badge badge-gold">🧩 Tap each dashed blank to recall &amp; hear the missing Portuguese word!</span>
              <div class="audio-controls">
                <button type="button" class="btn btn-secondary btn-sm" data-ch-action="story-cloze-reveal-all">Reveal All</button>
                <button type="button" class="btn btn-secondary btn-sm" data-ch-action="story-cloze-reset">Reset Blanks</button>
              </div>
            </div>
          ` : ''}
          <div style="display:grid;gap:8px;margin-bottom:20px;">
            ${linesHtml}
          </div>
        `}

        <h3 style="font-size:1.1rem;margin-bottom:10px;">Comprehension Check (3 Quick Questions)</h3>
        ${qsHtml}
      </section>
    `;
  }

  /* =========================================================
     MASTER CONVERSAR HUB (CHAT + MINI-STORIES + DIALOGUES)
     ========================================================= */
  function renderConversarHeader() {
    const tabs = [
      { id: 'chat', label: '🤖 Brazilian Tutor Chat (Ana)' },
      { id: 'stories', label: `📖 60s Mini-Stories (${STAGE2_PACK.MINI_STORIES.length})` },
      { id: 'dialogues', label: `💬 Roleplay Dialogues (${CURRICULUM.DIALOGUES.length})` }
    ];

    return `
      <div class="section-header">
        <div>
          <span class="badge badge-green" style="margin-bottom:6px;">Live Speaking &amp; Listening Studio</span>
          <h1>Conversar em Português</h1>
          <p class="section-sub">Chat live with Tutor Ana (with instant gentle grammar coaching), train your ears with 60-second Brazilian stories, or step through interactive roleplays.</p>
        </div>
      </div>

      <div class="hw-subnav" role="tablist" aria-label="Conversation studio sections">
        ${tabs.map((t) => `
          <button type="button" role="tab" class="verb-tab ${chUi.subView === t.id ? 'is-active' : ''}" aria-selected="${chUi.subView === t.id ? 'true' : 'false'}" data-ch-action="subview" data-sub="${t.id}">
            ${esc(t.label)}
          </button>
        `).join('')}
      </div>
    `;
  }

  function handleClick(btn, helpers) {
    const act = btn.dataset.chAction;
    if (!act) return false;
    const { render, updateChrome, showToast } = helpers;

    if (act === 'subview') {
      stopStoryAudio();
      Audio.stop();
      chUi.subView = btn.dataset.sub || 'chat';
      render();
      return true;
    }

    if (act === 'scenario') {
      initScenario(btn.dataset.scId);
      render();
      return true;
    }

    if (act === 'toggle-en') {
      chUi.showEn = !chUi.showEn;
      render();
      return true;
    }

    if (act === 'toggle-speak') {
      chUi.autoSpeak = !chUi.autoSpeak;
      render();
      return true;
    }

    if (act === 'toggle-api') {
      chUi.showApiPanel = !chUi.showApiPanel;
      render();
      return true;
    }

    if (act === 'save-api') {
      const inp = document.getElementById('ch-gemini-key');
      const val = inp ? inp.value : chUi.apiKeyInput;
      chUi.chatGeneration += 1;
      chUi.loading = false;
      saveGeminiKey(val);
      chUi.apiKeyInput = '';
      chUi.showApiPanel = false;
      showToast(val.trim() ? 'Gemini Live AI connected! ⚡' : 'Switched to Offline Tutor Ana');
      render();
      return true;
    }

    if (act === 'clear-api') {
      chUi.chatGeneration += 1;
      chUi.loading = false;
      saveGeminiKey('');
      chUi.apiKeyInput = '';
      showToast('Disconnected — using Offline Tutor Ana');
      render();
      return true;
    }

    if (act === 'reset-chat') {
      Audio.stop();
      initScenario(chUi.scenarioId);
      showToast('Chat cleared — fresh start!');
      render();
      return true;
    }

    if (act === 'helper-hint') {
      if (chUi.activeHelperBox && chUi.activeHelperBox.kind === 'hint') {
        chUi.activeHelperBox = null;
      } else {
        const lastAna = [...chUi.messages].reverse().find((m) => m.role === 'ana');
        const starter = lastAna && lastAna.starters && lastAna.starters[0];
        chUi.activeHelperBox = {
          kind: 'hint',
          title: '💡 English Hint:',
          body: SCENARIO_HINTS[chUi.scenarioId] || 'Keep it short with Subject + Verb + Object!',
          examplePt: starter || ''
        };
      }
      render();
      return true;
    }

    if (act === 'helper-slow') {
      const lastAna = [...chUi.messages].reverse().find((m) => m.role === 'ana');
      if (lastAna && lastAna.pt) {
        Audio.speak(lastAna.pt, { slow: true });
        showToast('🐢 Replaying Ana slowly (0.7x)');
      }
      return true;
    }

    if (act === 'helper-street') {
      if (chUi.activeHelperBox && chUi.activeHelperBox.kind === 'street') {
        chUi.activeHelperBox = null;
      } else {
        const tip = STREET_TIPS[chUi.streetTipIdx % STREET_TIPS.length];
        chUi.streetTipIdx = (chUi.streetTipIdx + 1) % STREET_TIPS.length;
        chUi.activeHelperBox = {
          kind: 'street',
          title: '🇧🇷 Street Brazil Tip:',
          body: `Textbook "${tip.textbook}" → Spoken "${tip.street}" (${tip.en})`,
          examplePt: tip.street
        };
      }
      render();
      return true;
    }

    if (act === 'use-starter') {
      sendChatMessage(btn.dataset.starter || '', helpers);
      return true;
    }

    if (act === 'send') {
      const inp = document.getElementById('ch-msg-input');
      sendChatMessage((inp && inp.value) || chUi.input, helpers);
      return true;
    }

    if (act === 'insert-char') {
      const ch = btn.dataset.char || '';
      const inp = document.getElementById('ch-msg-input');
      if (inp) {
        const start = inp.selectionStart ?? inp.value.length;
        const end = inp.selectionEnd ?? inp.value.length;
        chUi.input = inp.value.slice(0, start) + ch + inp.value.slice(end);
        inp.value = chUi.input;
        inp.focus();
        inp.setSelectionRange(start + ch.length, start + ch.length);
      }
      return true;
    }

    if (act === 'mic') {
      chUi.listening = true;
      render();
      Audio.listenPortuguese(
        (alts) => {
          chUi.listening = false;
          if (alts && alts[0]) {
            sendChatMessage(alts[0], helpers);
          } else {
            render();
          }
        },
        (err) => {
          chUi.listening = false;
          showToast(`Mic: ${err}`);
          render();
        },
        () => {
          chUi.listening = false;
          render();
        }
      );
      return true;
    }

    // Mini-Stories handlers
    if (act === 'select-story') {
      stopStoryAudio();
      Audio.stop();
      chUi.activeStoryId = btn.dataset.storyId;
      render();
      return true;
    }

    if (act === 'speak-line') {
      Audio.speak(btn.dataset.text || '');
      return true;
    }

    if (act === 'story-toggle-hide') {
      chUi.storyHideText = !chUi.storyHideText;
      if (!chUi.storyHideText) {
        // Keep Cloze state untouched
      }
      render();
      return true;
    }

    if (act === 'story-toggle-cloze') {
      chUi.storyClozeMode = !chUi.storyClozeMode;
      if (chUi.storyClozeMode) {
        chUi.storyHideText = false;
      }
      render();
      return true;
    }

    if (act === 'story-reveal-cloze') {
      const storyId = btn.dataset.storyId;
      const lineIdx = btn.dataset.lineIdx;
      const tokIdx = btn.dataset.tokIdx;
      const word = btn.dataset.word || '';
      const key = `${storyId}-${lineIdx}-${tokIdx}`;
      const wasHidden = !chUi.storyClozeRevealed[key];
      chUi.storyClozeRevealed[key] = true;
      if (wasHidden) {
        Storage.addXp(2);
        Storage.completeQuestStep('speakDone');
        playSfx('playCorrect');
        updateChrome();
      }
      if (word) Audio.speak(word);
      render();
      return true;
    }

    if (act === 'story-cloze-reveal-all') {
      const story = STAGE2_PACK.MINI_STORIES.find((s) => s.id === chUi.activeStoryId);
      const clozeMap = (RESEARCH_PACK && RESEARCH_PACK.STORY_CLOZE_TARGETS && RESEARCH_PACK.STORY_CLOZE_TARGETS[chUi.activeStoryId]) || [];
      if (story) {
        story.lines.forEach((_line, lIdx) => {
          (clozeMap[lIdx] || []).forEach((_t, tIdx) => {
            chUi.storyClozeRevealed[`${story.id}-${lIdx}-${tIdx}`] = true;
          });
        });
      }
      render();
      return true;
    }

    if (act === 'story-cloze-reset') {
      const prefix = `${chUi.activeStoryId}-`;
      Object.keys(chUi.storyClozeRevealed).forEach((k) => {
        if (k.startsWith(prefix)) delete chUi.storyClozeRevealed[k];
      });
      render();
      return true;
    }

    if (act === 'story-toggle-en') {
      chUi.storyShowEn = !chUi.storyShowEn;
      render();
      return true;
    }

    if (act === 'story-play') {
      const story = STAGE2_PACK.MINI_STORIES.find((s) => s.id === chUi.activeStoryId);
      const slow = btn.dataset.slow === '1';
      if (chUi.storyPlaying) {
        stopStoryAudio();
        Audio.stop();
        render();
      } else if (story) {
        chUi.storyPlaying = true;
        playStoryFrom(story, 0, slow, helpers);
      }
      return true;
    }

    if (act === 'story-answer') {
      const key = btn.dataset.key;
      const qIdx = Number(btn.dataset.qidx);
      const oIdx = Number(btn.dataset.oidx);
      const story = STAGE2_PACK.MINI_STORIES.find((s) => s.id === chUi.activeStoryId);
      const wasUnanswered = chUi.storyAnswers[key] === undefined;
      chUi.storyAnswers[key] = oIdx;
      if (story && story.questions[qIdx] && oIdx === story.questions[qIdx].answer) {
        if (wasUnanswered) {
          Storage.addXp(5);
          Storage.completeQuestStep('speakDone');
          playSfx('playCorrect');
          showToast('Ótima compreensão! +5 XP');
          updateChrome();
        }
      } else if (story && story.questions[qIdx] && oIdx !== story.questions[qIdx].answer) {
        playSfx('playWrong');
      }
      render();
      return true;
    }

    return false;
  }

  function handleInput(target) {
    if (!target) return false;
    if (target.id === 'ch-msg-input') {
      chUi.input = target.value;
      return true;
    }
    if (target.id === 'ch-gemini-key') {
      chUi.apiKeyInput = target.value;
      return true;
    }
    return false;
  }

  FB.ChatUI = {
    getSubView: () => chUi.subView,
    setSubView: (v) => { chUi.subView = v; },
    renderConversarHeader,
    renderChatPanel,
    renderStoriesPanel,
    handleClick,
    handleInput,
    sendChatMessage,
    stopStoryAudio
  };
})(window);
