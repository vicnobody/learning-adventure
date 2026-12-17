(function (global) {
  "use strict";

  const STORAGE_VOICE_ENABLED_KEY = "learning_adventure_voice_v2";
  const STORAGE_VOICE_URI_KEY = "learning_adventure_voice_uri_v2";

  const EXCLUDED_NOVELTY_VOICES = [
    "eddy",
    "flo",
    "grandma",
    "grandpa",
    "reed",
    "rocko",
    "sandy",
    "shelley",
    "sinji"
  ];

  const state = {
    voiceEnabled: true,
    isTouring: false,
    activeCardIndex: -1,
    sessionId: 0,
    cachedVoice: null,
    selectedVoiceKey: "",
    mandarinVoices: [],
    audioCtx: null,
    sampleAudio: null,
    activeSampleBtn: null,
    cardAudio: null,
    callbacks: {
      getFilteredItems: () => [],
      getCurrentGradeId: () => "g1",
      getOriginalCardIndex: () => -1,
      getSubjectMeta: (subjectId) => ({ id: subjectId, name: subjectId, icon: "📘", color: "#3b82f6" }),
      onTourStateChange: () => {}
    }
  };

  try {
    const savedVoice = localStorage.getItem(STORAGE_VOICE_ENABLED_KEY);
    if (savedVoice !== null) {
      state.voiceEnabled = savedVoice === "true";
    }
    state.selectedVoiceKey = localStorage.getItem(STORAGE_VOICE_URI_KEY) || "";
  } catch (e) {}

  function $(id) {
    return document.getElementById(id);
  }

  function waitMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function playChime(type = "pop") {
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      if (state.audioCtx.state === "suspended") {
        state.audioCtx.resume();
      }
      const now = state.audioCtx.currentTime;
      const notes =
        type === "level" ? [523.25, 659.25, 783.99] :
        type === "hop"   ? [392.0, 523.25] :
        type === "star"  ? [587.33, 880.0] :
                           [440.0, 554.37];

      notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.055, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.18);
        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.2);
      });
    } catch (e) {}
  }

  function getVoiceKey(v) {
    return (v && (v.voiceURI || v.name)) || "";
  }

  function isMandarinVoice(v) {
    if (!v) return false;
    const lang = (v.lang || "").toLowerCase().replace(/_/g, "-");
    const name = (v.name || "").toLowerCase();

    if (lang.includes("hk") || lang.includes("yue") || name.includes("cantonese")) {
      return false;
    }
    if (EXCLUDED_NOVELTY_VOICES.some((bad) => name.includes(bad))) {
      return false;
    }

    return (
      lang === "zh-tw" ||
      lang === "zh-cn" ||
      lang.startsWith("zh-tw-") ||
      lang.startsWith("zh-cn-") ||
      lang === "cmn-hant-tw" ||
      lang === "cmn-hans-cn"
    );
  }

  function scoreMandarinVoice(v) {
    const name = (v.name || "").toLowerCase();
    const lang = (v.lang || "").toLowerCase().replace(/_/g, "-");
    let score = 0;

    if (
      name.includes("google 國語（臺灣）") ||
      name.includes("google 國語(臺灣)") ||
      name.includes("google mandarin (taiwan)")
    ) {
      score = 1000;
    } else if (
      name.includes("hsiaochen") ||
      name.includes("yunjhe") ||
      name.includes("hsiaoyu")
    ) {
      score = 900;
      if (name.includes("natural") || name.includes("online")) score += 30;
    } else if (name.includes("meijia")) {
      score = 800;
      if (!name.includes("compact")) score += 30;
      if (name.includes("enhanced") || name.includes("premium") || name.includes("natural")) {
        score += 20;
      }
    } else if (name.includes("tingting")) {
      score = 700;
      if (!name.includes("compact")) score += 20;
    } else if (lang.startsWith("zh-tw") || lang === "cmn-hant-tw") {
      score = 500;
    } else if (lang.startsWith("zh-cn") || lang === "cmn-hans-cn") {
      score = 300;
    }

    if (name.includes("natural") || name.includes("neural") || name.includes("enhanced")) {
      score += 15;
    }
    return score;
  }

  function populateVoiceSelect(voices) {
    const selectEl = $("voiceSelect");
    if (!selectEl) return;

    selectEl.innerHTML = "";

    if (!voices.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "系統預設國語";
      selectEl.appendChild(opt);
      return;
    }

    voices.forEach((v) => {
      const opt = document.createElement("option");
      const key = getVoiceKey(v);
      opt.value = key;
      const langTag = (v.lang || "").replace("_", "-");
      opt.textContent = `${v.name} (${langTag})`;
      selectEl.appendChild(opt);
    });

    const activeKey = getVoiceKey(state.cachedVoice);
    if (activeKey) {
      selectEl.value = activeKey;
    }

    if (!selectEl.dataset.bound) {
      selectEl.dataset.bound = "1";
      selectEl.addEventListener("change", () => {
        const chosenKey = selectEl.value;
        state.selectedVoiceKey = chosenKey;
        try {
          localStorage.setItem(STORAGE_VOICE_URI_KEY, chosenKey);
        } catch (e) {}

        const found = state.mandarinVoices.find((v) => getVoiceKey(v) === chosenKey);
        if (found) {
          state.cachedVoice = found;
        }

        state.sessionId++;
        speakText("嗨！我是 Muse 小精靈，這個國語聲音聽起來怎麼樣？", state.sessionId);
      });
    }
  }

  /**
   * Filter strictly for Mandarin voices, sort by naturalness priority, and sync #voiceSelect.
   */
  function refreshMandarinVoices() {
    if (!("speechSynthesis" in global)) return null;
    const allVoices = global.speechSynthesis.getVoices() || [];
    if (!allVoices.length) return null;

    const filtered = allVoices
      .filter(isMandarinVoice)
      .sort((a, b) => scoreMandarinVoice(b) - scoreMandarinVoice(a));

    state.mandarinVoices = filtered;

    let chosen = null;
    if (state.selectedVoiceKey) {
      chosen = filtered.find((v) => getVoiceKey(v) === state.selectedVoiceKey) || null;
    }
    if (!chosen) {
      chosen = filtered[0] || null;
    }

    state.cachedVoice = chosen;
    populateVoiceSelect(filtered);
    return chosen;
  }

  if ("speechSynthesis" in global) {
    refreshMandarinVoices();
    if (typeof global.speechSynthesis.addEventListener === "function") {
      global.speechSynthesis.addEventListener("voiceschanged", refreshMandarinVoices);
    } else {
      global.speechSynthesis.onvoiceschanged = refreshMandarinVoices;
    }
  }

  function cleanSpeechText(text) {
    return String(text || "")
      .replace(/[\p{Extended_Pictographic}\uFE0F\u200D｜➔➜➤►▸★☆●◆■□▲△▼▽]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function setSpeakingVisual(isSpeaking) {
    const actor = $("guideActor");
    if (!actor) return;
    actor.classList.toggle("speaking", Boolean(isSpeaking));
  }

  function stopSampleAudio() {
    if (state.sampleAudio) {
      try {
        state.sampleAudio.pause();
        state.sampleAudio.currentTime = 0;
      } catch (e) {}
      state.sampleAudio = null;
    }
    if (state.activeSampleBtn) {
      state.activeSampleBtn.classList.remove("playing");
      state.activeSampleBtn = null;
    }
    document.querySelectorAll("[data-sample-audio].playing").forEach((el) => {
      el.classList.remove("playing");
    });
  }

  function stopCardAudio() {
    if (state.cardAudio) {
      try {
        state.cardAudio.pause();
        state.cardAudio.currentTime = 0;
        state.cardAudio.removeAttribute("src");
      } catch (e) {}
      state.cardAudio = null;
    }
  }

  function stopSpeech() {
    stopSampleAudio();
    stopCardAudio();
    if ("speechSynthesis" in global) {
      try {
        global.speechSynthesis.cancel();
      } catch (e) {}
    }
    setSpeakingVisual(false);
  }

  function playSampleAudio(src, btnEl) {
    if (!src) return;
    const wasSamePlaying = Boolean(btnEl && state.activeSampleBtn === btnEl && state.sampleAudio && !state.sampleAudio.paused);

    state.sessionId++;
    state.isTouring = false;
    state.callbacks.onTourStateChange(false);
    stopSpeech();

    if (wasSamePlaying) {
      return;
    }

    const audio = new Audio(src);
    state.sampleAudio = audio;
    state.activeSampleBtn = btnEl || null;

    if (btnEl) btnEl.classList.add("playing");
    setSpeakingVisual(true);

    const cleanup = () => {
      if (state.sampleAudio === audio) {
        state.sampleAudio = null;
        state.activeSampleBtn = null;
      }
      if (btnEl) btnEl.classList.remove("playing");
      setSpeakingVisual(false);
    };

    audio.addEventListener("ended", cleanup);
    audio.addEventListener("error", cleanup);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(cleanup);
    }
  }

  async function playCardAudioOrFallback(audioPath, text, sessionId) {
    const guideTextEl = $("guideText");
    if (guideTextEl) {
      guideTextEl.textContent = text;
    }

    if (sessionId !== state.sessionId) return;

    if (!state.voiceEnabled || !audioPath) {
      await speakText(text, sessionId);
      return;
    }

    stopSpeech();

    const played = await new Promise((resolve) => {
      let settled = false;
      const audio = new Audio(audioPath);
      state.cardAudio = audio;

      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (state.cardAudio === audio) {
          state.cardAudio = null;
        }
        setSpeakingVisual(false);
        resolve(ok);
      };

      audio.addEventListener("playing", () => {
        if (sessionId === state.sessionId) {
          setSpeakingVisual(true);
        } else {
          try { audio.pause(); } catch (e) {}
          finish(true);
        }
      });

      audio.addEventListener("ended", () => finish(true));
      audio.addEventListener("error", () => finish(false));

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => finish(false));
      }
    });

    if (sessionId !== state.sessionId) return;

    if (!played) {
      await speakText(text, sessionId);
    }
  }

  function speakText(text, sessionId) {
    return new Promise((resolve) => {
      const guideTextEl = $("guideText");
      if (guideTextEl) {
        guideTextEl.textContent = text;
      }

      if (sessionId !== state.sessionId) {
        resolve();
        return;
      }

      stopSpeech();
      const spokenText = cleanSpeechText(text);
      if (!spokenText) {
        resolve();
        return;
      }

      if (!state.voiceEnabled || !("speechSynthesis" in global)) {
        setSpeakingVisual(true);
        const simMs = Math.min(4500, Math.max(1600, spokenText.length * 65));
        setTimeout(() => {
          if (sessionId === state.sessionId) setSpeakingVisual(false);
          resolve();
        }, simMs);
        return;
      }

      const utter = new SpeechSynthesisUtterance(spokenText);
      const voice = state.cachedVoice || refreshMandarinVoices();
      utter.lang = (voice && voice.lang) ? voice.lang : "zh-TW";
      if (voice) utter.voice = voice;
      utter.rate = 0.98;
      utter.pitch = 1.0;

      let finished = false;
      let safetyTimer = null;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (safetyTimer) clearTimeout(safetyTimer);
        if (sessionId === state.sessionId) {
          setSpeakingVisual(false);
        }
        resolve();
      };

      utter.onstart = () => {
        if (sessionId === state.sessionId) {
          setSpeakingVisual(true);
        }
      };
      utter.onend = finish;
      utter.onerror = finish;

      const safetyMs = Math.max(5000, spokenText.length * 320);
      safetyTimer = setTimeout(finish, safetyMs);

      try {
        global.speechSynthesis.speak(utter);
      } catch (e) {
        finish();
      }
    });
  }

  /**
   * Smoothly hop the guide character in a parabolic arc to the target card.
   */
  async function hopToCard(cardEl) {
    const actor = $("guideActor");
    const bubble = $("guideBubble");
    if (!actor || !cardEl) return;

    document.querySelectorAll(".card.guide-active").forEach((c) => c.classList.remove("guide-active"));
    cardEl.classList.add("guide-active");

    const startRect = actor.getBoundingClientRect();
    const startX = startRect.left + global.scrollX;
    const startY = startRect.top + global.scrollY;

    const cardRect = cardEl.getBoundingClientRect();
    const actorWidth = actor.offsetWidth || 110;
    const targetX = Math.min(
      global.innerWidth - actorWidth - 16,
      Math.max(12, cardRect.right + global.scrollX - actorWidth + 8)
    );
    const targetY = Math.max(16, cardRect.top + global.scrollY - 26);

    actor.classList.remove("resting");
    actor.classList.add("jumping");

    const prevTransition = actor.style.transition;
    actor.style.transition = "none";
    actor.style.left = `${startX}px`;
    actor.style.top = `${startY}px`;

    if (bubble) {
      bubble.style.display = "block";
    }

    playChime("hop");
    cardEl.scrollIntoView({ behavior: "smooth", block: "center" });

    const distance = Math.hypot(targetX - startX, targetY - startY);
    const duration = Math.min(760, Math.max(460, 420 + distance * 0.25));
    const arcHeight = Math.min(130, Math.max(48, distance * 0.22));
    const startTime = performance.now();

    await new Promise((resolve) => {
      function step(now) {
        const rawT = Math.min(1, (now - startTime) / duration);
        const easeT = rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        const curX = startX + (targetX - startX) * easeT;
        const baseY = startY + (targetY - startY) * easeT;
        const parabolaOffset = 4 * arcHeight * rawT * (1 - rawT);
        const curY = baseY - parabolaOffset;

        actor.style.left = `${curX}px`;
        actor.style.top = `${curY}px`;

        if (rawT < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(step);
    });

    actor.style.transition = prevTransition || "";
    actor.classList.remove("jumping");
  }

  function setCardDrawer(cardEl, open) {
    if (!cardEl) return;
    const btn = cardEl.querySelector(".reveal-btn");
    const drawer = cardEl.querySelector(".answer-drawer");
    if (!btn || !drawer) return;

    btn.classList.remove("bot-tap");
    void btn.offsetWidth;
    btn.classList.add("bot-tap");

    drawer.classList.toggle("open", open);
    btn.classList.toggle("open", open);
    btn.textContent = open ? "🔼 收起解答" : "✨ 點我看魔法解答 & 背後知識！";
    playChime("pop");
  }

  function buildIntroText(item, subj) {
    if (item && item.spokenScript && item.spokenScript.intro) {
      return item.spokenScript.intro;
    }
    const subjName = subj && subj.name ? subj.name : "這個主題";
    return `來看看${subjName}！${item.title}。${item.question}`;
  }

  function buildRevealText(item) {
    if (item && item.spokenScript && item.spokenScript.reveal) {
      return item.spokenScript.reveal;
    }
    return `解答來囉！${item.answer} 背後要學的超能力是：${item.knowledge}`;
  }

  function stop(resetPos = true) {
    state.sessionId++;
    state.isTouring = false;
    stopSpeech();

    document.querySelectorAll(".card.guide-active").forEach((c) => c.classList.remove("guide-active"));
    const actor = $("guideActor");
    const bubble = $("guideBubble");

    if (resetPos && actor) {
      state.activeCardIndex = -1;
      actor.classList.remove("jumping");
      actor.classList.add("resting");
      actor.style.left = "";
      actor.style.top = "";
      if (bubble) bubble.style.display = "none";
    }

    state.callbacks.onTourStateChange(false);
  }

  async function explainCard(cardIndex, continueTour = false) {
    const cards = Array.from(document.querySelectorAll("#cardsGrid .card"));
    if (cardIndex < 0 || cardIndex >= cards.length) {
      stop(true);
      return;
    }

    state.sessionId++;
    const mySession = state.sessionId;
    state.isTouring = Boolean(continueTour);
    state.activeCardIndex = cardIndex;
    state.callbacks.onTourStateChange(state.isTouring);

    const cardEl = cards[cardIndex];
    const items = state.callbacks.getFilteredItems() || [];
    const item = items[cardIndex];
    if (!item) {
      stop(true);
      return;
    }
    const subj = state.callbacks.getSubjectMeta(item.subject);
    const gradeId = state.callbacks.getCurrentGradeId();
    const origIdx = state.callbacks.getOriginalCardIndex(item);
    const hasAudioKey = Boolean(gradeId && origIdx >= 0);
    const introAudioPath = hasAudioKey ? `audio/cards/${gradeId}_${origIdx}_intro.m4a` : "";
    const revealAudioPath = hasAudioKey ? `audio/cards/${gradeId}_${origIdx}_reveal.m4a` : "";

    setCardDrawer(cardEl, false);
    await hopToCard(cardEl);
    if (mySession !== state.sessionId) return;

    await playCardAudioOrFallback(introAudioPath, buildIntroText(item, subj), mySession);
    if (mySession !== state.sessionId) return;

    await waitMs(250);
    if (mySession !== state.sessionId) return;

    setCardDrawer(cardEl, true);
    await playCardAudioOrFallback(revealAudioPath, buildRevealText(item), mySession);
    if (mySession !== state.sessionId) return;

    if (continueTour) {
      await waitMs(650);
      if (mySession !== state.sessionId) return;

      setCardDrawer(cardEl, false);
      await waitMs(260);
      if (mySession !== state.sessionId) return;

      if (cardIndex + 1 < cards.length) {
        explainCard(cardIndex + 1, true);
      } else {
        await speakText("嗨！太棒了，這就是這個年級的全部超能力！點上面的年級可以繼續探險喔！", mySession);
        if (mySession === state.sessionId) {
          stop(false);
        }
      }
    }
  }

  function nextStop() {
    const cards = document.querySelectorAll("#cardsGrid .card");
    if (!cards.length) return;
    const nextIdx = (state.activeCardIndex + 1) % cards.length;
    explainCard(nextIdx, state.isTouring);
  }

  function toggleCurrentDrawer() {
    const cards = document.querySelectorAll("#cardsGrid .card");
    if (state.activeCardIndex >= 0 && state.activeCardIndex < cards.length) {
      const cardEl = cards[state.activeCardIndex];
      const drawer = cardEl.querySelector(".answer-drawer");
      const isOpen = drawer ? drawer.classList.contains("open") : false;
      setCardDrawer(cardEl, !isOpen);
    }
  }

  function handleGuideAvatarClick() {
    const bubble = $("guideBubble");
    if (!bubble) return;
    if (bubble.style.display === "none" || !bubble.style.display) {
      bubble.style.display = "block";
      state.sessionId++;
      speakText(
        "嗨！我是 Muse 小精靈！點任何卡片上的「叫我來講」，或按上面的「帶我逛這年級」，我就會跳過去打開解答講給你聽喔！",
        state.sessionId
      );
    } else if (!state.isTouring && state.activeCardIndex === -1) {
      bubble.style.display = "none";
      stopSpeech();
    }
  }

  function setVoiceEnabled(enabled) {
    state.voiceEnabled = Boolean(enabled);
    try {
      localStorage.setItem(STORAGE_VOICE_ENABLED_KEY, String(state.voiceEnabled));
    } catch (e) {}
    if (!state.voiceEnabled) {
      stopSpeech();
    }
    return state.voiceEnabled;
  }

  function init(callbacks = {}) {
    state.callbacks = {
      ...state.callbacks,
      ...callbacks
    };
    if ("speechSynthesis" in global) {
      refreshMandarinVoices();
    }
  }

  global.GuideController = {
    init,
    explainCard,
    startTour: () => explainCard(0, true),
    stop,
    nextStop,
    toggleCurrentDrawer,
    handleGuideAvatarClick,
    setVoiceEnabled,
    isVoiceEnabled: () => state.voiceEnabled,
    isTouring: () => state.isTouring,
    getActiveCardIndex: () => state.activeCardIndex,
    playChime,
    setCardDrawer,
    playSampleAudio,
    stopSampleAudio
  };
})(window);
