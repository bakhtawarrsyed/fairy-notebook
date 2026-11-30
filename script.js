document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. STATE & INITIAL SAMPLE DATA
    // ==========================================
    const STORAGE_KEY = "dreamy_pastel_journal_pages_v1";

    const defaultPages = [
        {
            id: "page-1",
            title: "My First Page",
            timestamp: "Today, 10:24 AM",
            content: "Welcome to your magical journal. Write your dreams, reflections, and daily wonders here..."
        }
    ];

    let pages = loadPages();
    let activePageId = null;
    let currentScreen = "welcome";
    let previousScreenBeforeCreate = "welcome";

    // ==========================================
    // 2. DOM ELEMENTS
    // ==========================================
    const screens = {
        welcome: document.getElementById("screen-welcome"),
        create: document.getElementById("screen-create"),
        journal: document.getElementById("screen-journal"),
        detail: document.getElementById("screen-detail"),
    };

    const curtainLeft = document.getElementById("curtain-left");
    const curtainRight = document.getElementById("curtain-right");
    const welcomeContent = document.getElementById("welcome-content");
    const fairyWrapper = document.getElementById("fairy-wrapper");
    const sparklesContainer = document.getElementById("sparkles-container");
    const btnStartCreate = document.getElementById("btn-start-create");

    const btnBackFromCreate = document.getElementById("btn-back-from-create");
    const inputPageTitle = document.getElementById("input-page-title");
    const inputPageContent = document.getElementById("input-page-content");
    const titleError = document.getElementById("title-error");
    const btnSavePage = document.getElementById("btn-save-page");

    const btnBackToWelcome = document.getElementById("btn-back-to-welcome");
    const btnAddNewPage = document.getElementById("btn-add-new-page");
    const journalPagesList = document.getElementById("journal-pages-list");

    const btnBackToList = document.getElementById("btn-back-to-list");
    const btnDeletePage = document.getElementById("btn-delete-page");
    const btnUpdatePage = document.getElementById("btn-update-page");
    const detailTimestamp = document.getElementById("detail-timestamp");
    const detailTitleInput = document.getElementById("detail-title-input");
    const detailBodyInput = document.getElementById("detail-body-input");

    // ==========================================
    // 3. CURTAIN OPENING & FAIRY ENTRANCE SEQUENCE
    // ==========================================
    function playCurtainAndFairySequence() {
        curtainLeft.classList.remove("-translate-x-[76%]");
        curtainRight.classList.remove("translate-x-[76%]");
        curtainLeft.classList.add("translate-x-0");
        curtainRight.classList.add("translate-x-0");

        welcomeContent.classList.remove("opacity-100");
        welcomeContent.classList.add("opacity-0");
        fairyWrapper.classList.remove("animate-fairy-enter");

        setTimeout(() => {
            curtainLeft.classList.remove("translate-x-0");
            curtainLeft.classList.add("-translate-x-[76%]");

            curtainRight.classList.remove("translate-x-0");
            curtainRight.classList.add("translate-x-[76%]");
        }, 350);

        setTimeout(() => {
            welcomeContent.classList.remove("opacity-0");
            welcomeContent.classList.add("opacity-100");
            fairyWrapper.classList.add("animate-fairy-enter");
        }, 850);
    }

    function createFairySparkles() {
        sparklesContainer.innerHTML = "";
        const sparklePositions = [
            { top: "14%", left: "48%", size: "w-2 h-2", delay: "0s" },
            { top: "22%", left: "36%", size: "w-1.5 h-1.5", delay: "0.4s" },
            { top: "28%", left: "64%", size: "w-1.5 h-1.5", delay: "0.8s" },
            { top: "34%", left: "54%", size: "w-2.5 h-2.5", delay: "0.2s" },
            { top: "38%", left: "30%", size: "w-1.5 h-1.5", delay: "1.1s" },
            { top: "41%", left: "44%", size: "w-2 h-2", delay: "0.6s" },
            { top: "45%", left: "24%", size: "w-1 h-1", delay: "1.4s" },
            { top: "49%", left: "60%", size: "w-1.5 h-1.5", delay: "0.9s" },
            { top: "64%", left: "70%", size: "w-2 h-2", delay: "0.3s" },
            { top: "68%", left: "62%", size: "w-1 h-1", delay: "1.2s" },
            { top: "82%", left: "46%", size: "w-1.5 h-1.5", delay: "0.5s" },
            { top: "85%", left: "56%", size: "w-1 h-1", delay: "1.5s" },
        ];

        sparklePositions.forEach((pos, idx) => {
            const dot = document.createElement("span");
            const animClass = idx % 2 === 0 ? "animate-twinkle-slow" : "animate-twinkle-fast";
            dot.className = `absolute rounded-full bg-[#fff9f0] shadow-[0_0_10px_#ffffff,0_0_18px_#ffe3c2] ${pos.size} ${animClass}`;
            dot.style.top = pos.top;
            dot.style.left = pos.left;
            dot.style.animationDelay = pos.delay;
            sparklesContainer.appendChild(dot);
        });
    }

    // ==========================================
    // 4. SCREEN NAVIGATION + BROWSER HISTORY
    // ==========================================
    function applyScreenUI(screenName, pageId = null, replayCurtain = false) {
        currentScreen = screenName;
        if (pageId) activePageId = pageId;

        Object.entries(screens).forEach(([key, el]) => {
            if (key === screenName) {
                el.classList.remove("hidden");
            } else {
                el.classList.add("hidden");
            }
        });

        if (screenName === "welcome" && replayCurtain) {
            playCurtainAndFairySequence();
        } else if (screenName === "journal") {
            renderJournalList();
        } else if (screenName === "detail" && activePageId) {
            populateDetailScreen(activePageId);
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function navigateTo(screenName, options = {}) {
        const { pageId = null, fromCreate = null, replayCurtain = false } = options;
        if (fromCreate) previousScreenBeforeCreate = fromCreate;

        const stateObj = {
            screen: screenName,
            pageId: pageId || activePageId,
            previousScreenBeforeCreate,
        };

        try {
            history.pushState(stateObj, "", `#${screenName}`);
        } catch (e) {
            // Fallback if history API is restricted in an embedded preview
        }

        applyScreenUI(screenName, pageId, replayCurtain);
    }

    // Sync with Chrome / Browser Back & Forward buttons
    window.addEventListener("popstate", (event) => {
        const state = event.state;
        if (state && state.screen) {
            previousScreenBeforeCreate = state.previousScreenBeforeCreate || "welcome";
            applyScreenUI(
                state.screen,
                state.pageId || null,
                state.screen === "welcome"
            );
        } else {
            const hashScreen = window.location.hash.replace("#", "");
            if (screens[hashScreen]) {
                applyScreenUI(hashScreen, null, hashScreen === "welcome");
            } else {
                applyScreenUI("welcome", null, true);
            }
        }
    });

    // ==========================================
    // 5. STORAGE & FORMATTING HELPERS
    // ==========================================
    function loadPages() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (e) {
            console.warn("Could not read localStorage", e);
        }
        return [...defaultPages];
    }

    function savePagesToStorage() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
        } catch (e) {
            console.warn("Could not save to localStorage", e);
        }
    }

    function formatCurrentTimestamp() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
        return `Today, ${timeStr}`;
    }

    function escapeHTML(str) {
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    // ==========================================
    // 6. RENDER JOURNAL & DETAIL SCREENS
    // ==========================================
    function renderJournalList() {
        journalPagesList.innerHTML = "";

        if (pages.length === 0) {
            journalPagesList.innerHTML = `
        <div class="col-span-full mt-12 text-center px-4">
          <p class="font-serif text-xl text-[#5a3b8c]">No pages yet</p>
          <p class="mt-1 text-xs text-[#7b60a8]">Tap the + button above to create your first magical page.</p>
        </div>
      `;
            return;
        }

        pages.forEach((page) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className =
                "w-full text-left px-5 py-4 rounded-[18px] bg-white/45 hover:bg-white/70 active:scale-[0.99] border border-white/75 shadow-[0_6px_18px_rgba(105,72,158,0.08)] flex items-center justify-between transition-all cursor-pointer group";

            card.innerHTML = `
        <div class="pr-3 overflow-hidden">
          <h3 class="text-[16px] font-medium text-[#3d1f6d] truncate">${escapeHTML(page.title)}</h3>
          <p class="mt-0.5 text-[12px] text-[#7c63a6]">${escapeHTML(page.timestamp)}</p>
        </div>
        <svg class="w-4 h-4 shrink-0 text-[#6e4fa3] transition-transform duration-200 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      `;

            card.addEventListener("click", () => {
                navigateTo("detail", { pageId: page.id });
            });

            journalPagesList.appendChild(card);
        });
    }

    function populateDetailScreen(id) {
        const page = pages.find((p) => p.id === id);
        if (!page) {
            applyScreenUI("journal");
            return;
        }

        activePageId = id;
        detailTimestamp.textContent = page.timestamp;
        detailTitleInput.value = page.title;
        detailBodyInput.value = page.content || "";
    }

    // ==========================================
    // 7. EVENT LISTENERS (FORWARD & BACK FLOWS)
    // ==========================================
    btnStartCreate.addEventListener("click", () => {
        inputPageTitle.value = "";
        inputPageContent.value = "";
        titleError.classList.add("hidden");
        navigateTo("create", { fromCreate: "welcome" });
        setTimeout(() => inputPageTitle.focus(), 150);
    });

    btnBackFromCreate.addEventListener("click", () => {
        if (previousScreenBeforeCreate === "journal") {
            navigateTo("journal");
        } else {
            navigateTo("welcome", { replayCurtain: true });
        }
    });

    btnSavePage.addEventListener("click", () => {
        const title = inputPageTitle.value.trim();
        const content = inputPageContent.value.trim();

        if (!title) {
            titleError.classList.remove("hidden");
            inputPageTitle.focus();
            return;
        }

        titleError.classList.add("hidden");

        const newPage = {
            id: "page-" + Date.now(),
            title,
            timestamp: formatCurrentTimestamp(),
            content,
        };

        pages.unshift(newPage);
        savePagesToStorage();
        navigateTo("journal");
    });

    inputPageTitle.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            btnSavePage.click();
        }
    });

    btnAddNewPage.addEventListener("click", () => {
        inputPageTitle.value = "";
        inputPageContent.value = "";
        titleError.classList.add("hidden");
        navigateTo("create", { fromCreate: "journal" });
        setTimeout(() => inputPageTitle.focus(), 150);
    });

    btnBackToWelcome.addEventListener("click", () => {
        navigateTo("welcome", { replayCurtain: true });
    });

    btnBackToList.addEventListener("click", () => {
        navigateTo("journal");
    });

    btnUpdatePage.addEventListener("click", () => {
        const idx = pages.findIndex((p) => p.id === activePageId);
        if (idx === -1) return;

        pages[idx].title = detailTitleInput.value.trim() || "Untitled Page";
        pages[idx].content = detailBodyInput.value;
        savePagesToStorage();
        navigateTo("journal");
    });

    btnDeletePage.addEventListener("click", () => {
        pages = pages.filter((p) => p.id !== activePageId);
        savePagesToStorage();
        activePageId = null;
        navigateTo("journal");
    });

    // ==========================================
    // 8. INITIALIZE APP ON LOAD
    // ==========================================
    createFairySparkles();

    try {
        history.replaceState(
            { screen: "welcome", pageId: null, previousScreenBeforeCreate: "welcome" },
            "",
            "#welcome"
        );
    } catch (e) {
        // Ignore if history state cannot be replaced in sandboxed frames
    }

    playCurtainAndFairySequence();
});
