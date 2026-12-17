(function (global) {
  "use strict";

  const STORAGE_SAVED_KEY = "learning_adventure_saved_v2";

  const state = {
    currentGrade: "g1",
    currentSubject: "ALL",
    savedKeys: []
  };

  try {
    state.savedKeys = JSON.parse(localStorage.getItem(STORAGE_SAVED_KEY) || "[]");
    if (!Array.isArray(state.savedKeys)) state.savedKeys = [];
  } catch (e) {
    state.savedKeys = [];
  }

  function $(id) {
    return document.getElementById(id);
  }

  function getAppData() {
    const data = global.APP_DATA || {};
    return {
      SUBJECT_CATALOG: data.SUBJECT_CATALOG || {},
      GRADES: Array.isArray(data.GRADES) ? data.GRADES : [],
      PROBLEMS: data.PROBLEMS || {}
    };
  }

  function getSubjectMeta(subjectId) {
    const { SUBJECT_CATALOG } = getAppData();
    return (
      SUBJECT_CATALOG[subjectId] || {
        id: subjectId,
        name: subjectId,
        icon: "📘",
        color: "#3b82f6"
      }
    );
  }

  function getFilteredList() {
    const { PROBLEMS } = getAppData();
    const list = PROBLEMS[state.currentGrade] || [];
    return list.filter(
      (item) => state.currentSubject === "ALL" || item.subject === state.currentSubject
    );
  }

  function playChime(type) {
    if (global.GuideController && typeof global.GuideController.playChime === "function") {
      global.GuideController.playChime(type);
    }
  }

  function stopGuide(resetPos = true) {
    if (global.GuideController && typeof global.GuideController.stop === "function") {
      global.GuideController.stop(resetPos);
    }
  }

  function initDecor() {
    const bg = $("bgDecor");
    if (!bg) return;
    bg.innerHTML = "";
    const icons = ["✨", "🔢", "📖", "🚀", "🧪", "🌍", "⚡", "🏛️", "🎨", "🔭"];
    for (let i = 0; i < 15; i++) {
      const el = document.createElement("div");
      el.className = "float-shape";
      el.textContent = icons[i % icons.length];
      el.style.left = (Math.random() * 94).toFixed(2) + "%";
      el.style.top = (Math.random() * 90).toFixed(2) + "%";
      el.style.fontSize = (1.4 + Math.random() * 1.6).toFixed(2) + "rem";
      el.style.animationDelay = (Math.random() * -18).toFixed(2) + "s";
      el.style.animationDuration = (14 + Math.random() * 10).toFixed(2) + "s";
      bg.appendChild(el);
    }
  }

  function renderTimeline() {
    const track = $("gradeTrack");
    if (!track) return;
    const { GRADES } = getAppData();
    track.innerHTML = "";

    GRADES.forEach((g) => {
      const btn = document.createElement("button");
      btn.className = "grade-btn" + (g.id === state.currentGrade ? " active" : "");
      btn.innerHTML = `<span class="g-icon">${g.icon}</span><span class="g-name">${g.name}</span>`;
      btn.onclick = () => {
        stopGuide(true);
        state.currentGrade = g.id;
        state.currentSubject = "ALL";
        playChime("level");
        renderAll();
      };
      track.appendChild(btn);
    });
  }

  function renderBanner() {
    const banner = $("gradeBanner");
    if (!banner) return;
    const { GRADES } = getAppData();
    if (!GRADES.length) return;

    let idx = GRADES.findIndex((g) => g.id === state.currentGrade);
    if (idx === -1) {
      idx = 0;
      state.currentGrade = GRADES[0].id;
    }
    const g = GRADES[idx];

    banner.innerHTML = `
      <div class="grade-banner-left">
        <div class="explorer-avatar">${g.avatar}</div>
        <div>
          <div class="grade-title-row">
            <h2>${g.icon} ${g.name}冒險關卡</h2>
            <span class="power-tag">🏅 稱號：${g.power}</span>
          </div>
          <div class="curriculum-note">${g.curriculumNote}</div>
          <p class="grade-desc">${g.desc}</p>
        </div>
      </div>
      <div class="grade-nav-arrows">
        <button class="arrow-btn" id="prevGradeBtn" ${idx === 0 ? "disabled" : ""}>⬅️ 上一年級</button>
        <button class="arrow-btn" id="nextGradeBtn" ${idx === GRADES.length - 1 ? "disabled" : ""}>下一年級 ➡️</button>
      </div>
    `;

    const prevBtn = $("prevGradeBtn");
    const nextBtn = $("nextGradeBtn");
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (idx > 0) {
          stopGuide(true);
          state.currentGrade = GRADES[idx - 1].id;
          state.currentSubject = "ALL";
          playChime("level");
          renderAll();
        }
      };
    }
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (idx < GRADES.length - 1) {
          stopGuide(true);
          state.currentGrade = GRADES[idx + 1].id;
          state.currentSubject = "ALL";
          playChime("level");
          renderAll();
        }
      };
    }
  }

  function renderFilters() {
    const bar = $("filterBar");
    if (!bar) return;
    const { PROBLEMS } = getAppData();
    bar.innerHTML = "";

    const gradeItems = PROBLEMS[state.currentGrade] || [];
    const uniqueSubjs = [...new Set(gradeItems.map((x) => x.subject))];

    const allBtn = document.createElement("button");
    allBtn.className = "filter-chip" + (state.currentSubject === "ALL" ? " active" : "");
    allBtn.textContent = `🌈 全部科目 (${gradeItems.length})`;
    allBtn.onclick = () => {
      stopGuide(true);
      state.currentSubject = "ALL";
      playChime("pop");
      renderFilters();
      renderCards();
    };
    bar.appendChild(allBtn);

    uniqueSubjs.forEach((sId) => {
      const s = getSubjectMeta(sId);
      const chip = document.createElement("button");
      const isActive = state.currentSubject === sId;
      chip.className = "filter-chip" + (isActive ? " active" : "");
      if (isActive) chip.style.background = s.color;
      chip.innerHTML = `${s.icon} ${s.name}`;
      chip.onclick = () => {
        stopGuide(true);
        state.currentSubject = sId;
        playChime("pop");
        renderFilters();
        renderCards();
      };
      bar.appendChild(chip);
    });
  }

  function renderFallbackVisual(item, containerEl) {
    containerEl.innerHTML = `
      <span class="visual-emoji-big ${item.anim || "anim-float"}">${item.emoji || "✨"}</span>
      <span class="visual-caption">${item.visualText || item.realCase || item.title}</span>
    `;
  }

  function renderCards(highlightKey = null) {
    const grid = $("cardsGrid");
    if (!grid) return;
    const { PROBLEMS } = getAppData();
    const allGradeItems = PROBLEMS[state.currentGrade] || [];
    const list = getFilteredList();

    grid.innerHTML = "";

    list.forEach((item, index) => {
      const subj = getSubjectMeta(item.subject);
      const realIndex = allGradeItems.indexOf(item);
      const key = `${state.currentGrade}_${item.subject}_${realIndex >= 0 ? realIndex : index}`;
      const isSaved = state.savedKeys.includes(key);

      const card = document.createElement("article");
      card.className = "card";
      card.style.animationDelay = (index * 0.05).toFixed(2) + "s";

      const realCaseHtml = item.realCase
        ? `<div class="real-case-badge">📌 真實世界案例：${item.realCase}</div>`
        : "";

      card.innerHTML = `
        <div class="card-accent" style="background: ${subj.color};"></div>
        <div class="card-header">
          <span class="subject-pill" style="background: ${subj.color};">
            ${subj.icon} ${subj.name}
          </span>
          <div class="card-tools">
            <button class="guide-call-btn" title="讓 Muse 小精靈跳過來講解這題！">🗣️ 叫我來講</button>
            <button class="star-btn ${isSaved ? "saved" : ""}" title="收進好奇心寶箱">
              ${isSaved ? "⭐" : "☆"}
            </button>
          </div>
        </div>
        <h3 class="card-title">${item.title}</h3>
        ${realCaseHtml}
        <div class="visual-stage"></div>
        <div class="question-box">
          <strong>🤔 有趣謎題</strong>
          ${item.question}
        </div>
        <button class="reveal-btn">✨ 點我看魔法解答 & 背後知識！</button>
        <div class="answer-drawer">
          <div class="answer-box">
            <strong>💡 原來如此！</strong>
            ${item.answer}
          </div>
          <div class="knowledge-box">
            <strong>🎒 背後要學的超能力</strong>
            ${item.knowledge}
          </div>
        </div>
      `;

      const visualStage = card.querySelector(".visual-stage");
      if (visualStage) {
        if (typeof global.renderCardVisual === "function") {
          try {
            global.renderCardVisual(item, visualStage);
          } catch (err) {
            renderFallbackVisual(item, visualStage);
          }
        } else {
          renderFallbackVisual(item, visualStage);
        }
      }

      const callBtn = card.querySelector(".guide-call-btn");
      if (callBtn) {
        callBtn.onclick = () => {
          if (global.GuideController) {
            global.GuideController.explainCard(index, false);
          }
        };
      }

      const starBtn = card.querySelector(".star-btn");
      if (starBtn) {
        starBtn.onclick = () => {
          toggleSave(key);
          playChime("star");
          renderCards();
        };
      }

      const revealBtn = card.querySelector(".reveal-btn");
      const drawer = card.querySelector(".answer-drawer");
      if (revealBtn && drawer) {
        revealBtn.onclick = () => {
          const isOpen = drawer.classList.toggle("open");
          revealBtn.classList.toggle("open", isOpen);
          revealBtn.textContent = isOpen ? "🔼 收起解答" : "✨ 點我看魔法解答 & 背後知識！";
          playChime("pop");
        };

        if (highlightKey === key) {
          drawer.classList.add("open");
          revealBtn.classList.add("open");
          revealBtn.textContent = "🔼 收起解答";
          setTimeout(() => {
            card.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 120);
        }
      }

      grid.appendChild(card);
    });
  }

  function toggleSave(key) {
    if (state.savedKeys.includes(key)) {
      state.savedKeys = state.savedKeys.filter((k) => k !== key);
    } else {
      state.savedKeys.push(key);
    }
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(state.savedKeys));
    } catch (e) {}
    updateSavedCount();
  }

  function updateSavedCount() {
    const el = $("savedCount");
    if (el) el.textContent = String(state.savedKeys.length);
  }

  function openChest() {
    const modal = $("chestModal");
    const listEl = $("chestList");
    if (!modal || !listEl) return;

    const { GRADES, PROBLEMS } = getAppData();
    listEl.innerHTML = "";

    if (state.savedKeys.length === 0) {
      listEl.innerHTML = `<p style="text-align:center; padding: 24px; color:#94a3b8;">寶箱目前空空的！快去幫喜歡的題目點上 ⭐ 星星吧！</p>`;
    } else {
      state.savedKeys.forEach((key) => {
        const [gId, subjId, idxStr] = key.split("_");
        const g = GRADES.find((x) => x.id === gId);
        const s = getSubjectMeta(subjId);
        const p = (PROBLEMS[gId] || [])[Number(idxStr)];
        if (!g || !p) return;

        const row = document.createElement("div");
        row.className = "saved-item";
        row.innerHTML = `
          <div>
            <div style="font-size:0.82rem; font-weight:800; color:${s.color};">${g.name} · ${s.icon} ${s.name}</div>
            <div style="font-weight:800; color:#1e293b;">${p.emoji || "✨"} ${p.title}</div>
          </div>
          <span style="font-size:0.85rem; color:#4f46e5; font-weight:800;">前往 ➔</span>
        `;
        row.onclick = () => {
          stopGuide(true);
          modal.classList.remove("open");
          state.currentGrade = gId;
          state.currentSubject = "ALL";
          playChime("level");
          renderAll(key);
        };
        listEl.appendChild(row);
      });
    }
    modal.classList.add("open");
  }

  function pickRandomSurprise() {
    const { GRADES, PROBLEMS } = getAppData();
    const validGrades = GRADES.filter((g) => (PROBLEMS[g.id] || []).length > 0);
    if (!validGrades.length) return;

    stopGuide(true);
    const randGrade = validGrades[Math.floor(Math.random() * validGrades.length)];
    const pool = PROBLEMS[randGrade.id];
    const randIdx = Math.floor(Math.random() * pool.length);

    state.currentGrade = randGrade.id;
    state.currentSubject = "ALL";
    playChime("level");
    renderAll();

    setTimeout(() => {
      if (global.GuideController) {
        global.GuideController.explainCard(randIdx, false);
      }
    }, 260);
  }

  function syncVoiceButton() {
    const btn = $("voiceToggle");
    if (!btn || !global.GuideController) return;
    const enabled = global.GuideController.isVoiceEnabled();
    btn.textContent = enabled ? "🗣️ 語音導覽：開" : "🔇 語音導覽：關";
  }

  function syncAutoTourButton(isTouring) {
    const btn = $("autoTourBtn");
    if (!btn) return;
    btn.textContent = isTouring ? "⏹️ 停止小精靈導覽" : "✨ 讓 Muse 小精靈帶我逛這年級！";
  }

  function bindEvents() {
    const autoTourBtn = $("autoTourBtn");
    if (autoTourBtn) {
      autoTourBtn.onclick = () => {
        if (!global.GuideController) return;
        if (global.GuideController.isTouring()) {
          global.GuideController.stop(true);
        } else {
          global.GuideController.startTour();
        }
      };
    }

    const surpriseBtn = $("surpriseBtn");
    if (surpriseBtn) surpriseBtn.onclick = pickRandomSurprise;

    const chestBtn = $("chestBtn");
    if (chestBtn) chestBtn.onclick = openChest;

    const closeChest = $("closeChest");
    const chestModal = $("chestModal");
    if (closeChest && chestModal) {
      closeChest.onclick = () => chestModal.classList.remove("open");
    }
    if (chestModal) {
      chestModal.onclick = (e) => {
        if (e.target && e.target.id === "chestModal") {
          chestModal.classList.remove("open");
        }
      };
    }

    const voiceToggle = $("voiceToggle");
    if (voiceToggle) {
      voiceToggle.onclick = () => {
        if (!global.GuideController) return;
        const next = !global.GuideController.isVoiceEnabled();
        global.GuideController.setVoiceEnabled(next);
        syncVoiceButton();
      };
    }

    const stopGuideBtn = $("stopGuideBtn");
    if (stopGuideBtn) {
      stopGuideBtn.onclick = () => stopGuide(true);
    }

    const nextStopBtn = $("nextStopBtn");
    if (nextStopBtn) {
      nextStopBtn.onclick = () => {
        if (global.GuideController) global.GuideController.nextStop();
      };
    }

    const toggleCollapseBtn = $("toggleCollapseBtn");
    if (toggleCollapseBtn) {
      toggleCollapseBtn.onclick = () => {
        if (global.GuideController) global.GuideController.toggleCurrentDrawer();
      };
    }

    const guideClickArea = $("guideClickArea");
    if (guideClickArea) {
      guideClickArea.onclick = () => {
        if (global.GuideController) global.GuideController.handleGuideAvatarClick();
      };
    }

    document.querySelectorAll("[data-sample-audio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (global.GuideController && typeof global.GuideController.playSampleAudio === "function") {
          global.GuideController.playSampleAudio(btn.dataset.sampleAudio, btn);
        }
      });
    });
  }

  function renderAll(highlightKey = null) {
    renderTimeline();
    renderBanner();
    renderFilters();
    renderCards(highlightKey);
    updateSavedCount();
  }

  function boot() {
    if (global.GuideController && typeof global.GuideController.init === "function") {
      global.GuideController.init({
        getFilteredItems: getFilteredList,
        getCurrentGradeId: () => state.currentGrade,
        getOriginalCardIndex: (item) => {
          const { PROBLEMS } = getAppData();
          return (PROBLEMS[state.currentGrade] || []).indexOf(item);
        },
        getSubjectMeta,
        onTourStateChange: syncAutoTourButton
      });
    }

    bindEvents();
    syncVoiceButton();
    initDecor();
    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
