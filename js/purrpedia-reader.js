/* ==========================================================================
   PURRPEDIA – INTERACTIVE DIGITAL BOOK READER
   Builds pages, table of contents, instant search, filters, bookmarks,
   interactive quiz, lightbox, and complete Wikimedia Commons image credits.
   ========================================================================== */
(() => {
  "use strict";

  const DATA = window.PURRPEDIA_DATA;
  if (!DATA) return;

  const dialog = document.getElementById("purrpedia-reader-dialog");
  const openBookBtn = document.getElementById("open-purrpedia-book-btn");
  const closeBookBtn = document.getElementById("reader-close-btn");
  const tocToggleBtn = document.getElementById("reader-toc-toggle");
  const tocDrawer = document.getElementById("reader-toc-drawer");
  const tocListEl = document.getElementById("reader-toc-list");
  const searchToggleBtn = document.getElementById("reader-search-toggle");
  const searchBar = document.getElementById("reader-search-bar");
  const pageArea = document.getElementById("reader-page-area");
  const pageViewport = document.getElementById("book-page-viewport");
  const prevBtn = document.getElementById("reader-prev-btn");
  const nextBtn = document.getElementById("reader-next-btn");
  const pageIndicator = document.getElementById("reader-page-indicator");
  const footerPageNum = document.getElementById("reader-footer-page-num");
  const progressFill = document.getElementById("reader-progress-fill");
  const searchInput = document.getElementById("purrpedia-search-input");
  const searchResultsEl = document.getElementById("reader-search-results");
  const bookmarksFilterBtn = document.getElementById("reader-bookmarks-filter");
  const bookmarkCountEl = document.getElementById("reader-bookmark-count");

  const lightbox = document.getElementById("purrpedia-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCloseBtn = document.getElementById("lightbox-close-btn");

  if (!dialog || !openBookBtn || !pageViewport) return;

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------- Bookmarks Persistence -------------------- */
  const BOOKMARK_KEY = "purrpedia-miss-sneha-bookmarks";
  let bookmarks = new Set();
  try {
    const saved = JSON.parse(window.localStorage.getItem(BOOKMARK_KEY) || "[]");
    if (Array.isArray(saved)) bookmarks = new Set(saved);
  } catch {
    bookmarks = new Set();
  }

  function saveBookmarks() {
    try {
      window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify([...bookmarks]));
    } catch {
      // Ignore storage failures
    }
    if (bookmarkCountEl) bookmarkCountEl.textContent = String(bookmarks.size);
  }

  /* -------------------- Build Complete Book Pages -------------------- */
  const pages = [];
  const profileLookup = []; // Used by instant search & filter bar

  // 0. Title & Dedication Page
  pages.push({
    id: "preface",
    tocGroup: "Front Matter",
    tocTitle: "Welcome & Dedication",
    type: "preface"
  });

  // Chapter 1: Understanding the Cat World
  DATA.chapter1.forEach((sec) => {
    pages.push({
      id: `ch1-${sec.id}`,
      tocGroup: "Chapter 1: Understanding Cats",
      tocTitle: `${sec.number} ${sec.title}`,
      type: "chapter1",
      section: sec
    });
  });

  // Chapter 2 Overview + 70 Domestic Breeds
  pages.push({
    id: "ch2-overview",
    tocGroup: "Chapter 2: Domestic Breeds",
    tocTitle: `Overview (${DATA.domesticBreeds.length} Breeds)`,
    type: "domestic-overview"
  });

  DATA.domesticBreeds.forEach((breed) => {
    const pageIdx = pages.length;
    const item = {
      id: `dom-${breed.id}`,
      tocGroup: "Chapter 2: Domestic Breeds",
      tocTitle: breed.name,
      type: "profile",
      category: "domestic",
      data: breed
    };
    pages.push(item);
    profileLookup.push({
      key: item.id,
      pageIdx,
      category: "domestic",
      coatCategory: breed.coatCategory,
      sizeCategory: breed.sizeWeight.toLowerCase().includes("large") ? "large" : "normal",
      name: breed.name,
      sub: `Domestic Breed • ${breed.origin.split("(")[0].trim()}`,
      img: breed.image.src
    });
  });

  // Chapter 3 Overview + 45 Wild Cats of the World
  pages.push({
    id: "ch3-overview",
    tocGroup: "Chapter 3: Wild Cats",
    tocTitle: `Overview (${DATA.wildCats.length} Species)`,
    type: "wild-overview"
  });

  DATA.wildCats.forEach((species) => {
    const pageIdx = pages.length;
    const item = {
      id: `wild-${species.id}`,
      tocGroup: "Chapter 3: Wild Cats",
      tocTitle: species.name,
      type: "profile",
      category: "wild",
      data: species
    };
    pages.push(item);
    profileLookup.push({
      key: item.id,
      pageIdx,
      category: "wild",
      coatCategory: "wild",
      sizeCategory: species.sizeCategory,
      name: species.name,
      sub: `${species.scientificName} • ${species.lineage} Lineage`,
      img: species.image.src
    });
  });

  // Chapter 4 Overview + 15 Indian Wild Cats
  pages.push({
    id: "ch4-overview",
    tocGroup: "Chapter 4: India's Wild Cats",
    tocTitle: `Overview (${DATA.indianCats.length} Species in India)`,
    type: "india-overview"
  });

  DATA.indianCats.forEach((ind) => {
    const pageIdx = pages.length;
    const item = {
      id: `ind-${ind.id}`,
      tocGroup: "Chapter 4: India's Wild Cats",
      tocTitle: ind.name,
      type: "profile",
      category: "india",
      data: ind
    };
    pages.push(item);
    profileLookup.push({
      key: item.id,
      pageIdx,
      category: "india",
      coatCategory: "wild",
      sizeCategory: ind.name.includes("Tiger") || ind.name.includes("Lion") || ind.name.includes("Leopard") && !ind.name.includes("Leopard Cat") ? "large" : "small",
      name: `${ind.name} (India)`,
      sub: `${ind.scientificName} • India`,
      img: ind.image.src
    });
  });

  // Chapter 5: Fun Knowledge Corner & Quiz
  pages.push({
    id: "ch5-knowledge",
    tocGroup: "Chapter 5: Knowledge & Quiz",
    tocTitle: "Fun Cat Knowledge Corner",
    type: "knowledge"
  });

  // Chapter 6: Sources & Image Credits
  pages.push({
    id: "ch6-sources",
    tocGroup: "Chapter 6: References",
    tocTitle: "Sources & Image Credits",
    type: "sources"
  });

  // Final Closing Page
  pages.push({
    id: "closing-dedication",
    tocGroup: "Closing Note",
    tocTitle: "A Note for Miss Sneha ❤️",
    type: "closing"
  });

  /* -------------------- Helper Builders -------------------- */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function openLightbox(imgObj, titleText) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = imgObj.src;
    lightboxImg.alt = titleText;
    lightboxCaption.textContent = `${titleText} — Photo by ${imgObj.photographer} (${imgObj.license}) • Source: ${imgObj.sourcePage}`;
    lightbox.showModal();
  }

  lightboxCloseBtn?.addEventListener("click", () => lightbox.close());
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  function createFactField(label, value, wide = false) {
    const box = el("div", wide ? "fact-field fact-field-wide" : "fact-field");
    box.append(el("span", "fact-label", label), el("p", "fact-value", value));
    return box;
  }

  function createAttributionLine(imgObj) {
    const cap = el("figcaption", "profile-photo-caption");
    cap.append(document.createTextNode(`Photo: ${imgObj.photographer} • License: ${imgObj.license} • `));
    const link = document.createElement("a");
    link.href = imgObj.sourcePage;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Original Wikimedia Commons Source ↗";
    cap.appendChild(link);
    return cap;
  }

  /* -------------------- Page Renderers -------------------- */
  function renderPreface() {
    const wrap = el("div");
    wrap.append(
      el("span", "editorial-kicker", "📖 Preface & Dedication"),
      el("h2", "editorial-h1", "Welcome to PURRPEDIA: The World of Cats"),
      el("p", "editorial-sci", DATA.meta.subtitle),
      el("p", "editorial-para", "Dear Miss Sneha,\nWelcome inside your very own illustrated encyclopedia of the feline kingdom! Inside these pages you will discover how cats evolved, why tabby and calico are patterns rather than breeds, every recognized domestic cat breed, every living wild cat species recognized in Mammal Diversity Database v2.5, and a special chapter celebrating India's incredible wild felines."),
      el("div", "editorial-callout", "How to Explore: Use 'Previous / Next Page' below, jump straight to any chapter in 'Contents', type any cat's name in the search bar, tap any photograph to enlarge it, or star ⭐ your favourites to bookmark them!"),
      el("p", "editorial-para", "Specially created for Miss Sneha\nWith friendship, from Siddharth ❤️🐾")
    );
    return wrap;
  }

  function renderChapter1(sec) {
    const wrap = el("div");
    wrap.append(
      el("span", "editorial-kicker", `Chapter 1 • ${sec.number} • ${sec.tag}`),
      el("h2", "editorial-h1", sec.title)
    );
    sec.paragraphs.forEach((p) => wrap.appendChild(el("p", "editorial-para", p)));
    if (sec.callout) {
      wrap.appendChild(el("div", "editorial-callout", sec.callout));
    }
    return wrap;
  }

  function renderDirectoryOverview(kicker, title, intro, items, pagePrefix) {
    const wrap = el("div");
    wrap.append(
      el("span", "editorial-kicker", kicker),
      el("h2", "editorial-h1", title),
      el("p", "editorial-para", intro)
    );

    const grid = el("div", "chapter-directory-grid");
    items.forEach((entry) => {
      const targetIdx = pages.findIndex((p) => p.id === `${pagePrefix}-${entry.id}`);
      const card = el("button", "dir-card");
      card.type = "button";

      const img = document.createElement("img");
      img.src = entry.image.src;
      img.alt = entry.name;
      img.loading = "lazy";
      img.width = 200;
      img.height = 150;

      card.append(
        img,
        el("strong", "", entry.name),
        el("span", "", entry.scientificName || "Felis catus")
      );
      card.addEventListener("click", () => goToPage(targetIdx, "next"));
      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    return wrap;
  }

  function renderProfilePage(item) {
    const d = item.data;
    const isWild = item.category === "wild" || item.category === "india";
    const wrap = el("div");

    const topRow = el("div", "profile-top-row");
    const titleBlock = el("div");
    const chapterTag =
      item.category === "domestic"
        ? "Chapter 2 • Domestic Cat Breed"
        : item.category === "wild"
        ? `Chapter 3 • Wild Cat • ${d.lineage} Lineage`
        : "Chapter 4 • Wild Cat of India";

    titleBlock.append(
      el("span", "editorial-kicker", chapterTag),
      el("h2", "editorial-h1", d.name),
      el("p", "editorial-sci", `Scientific Name: ${d.scientificName}`)
    );

    const bmBtn = el("button", "bookmark-btn");
    bmBtn.type = "button";
    const isSaved = bookmarks.has(item.id);
    bmBtn.setAttribute("aria-pressed", String(isSaved));
    bmBtn.textContent = isSaved ? "★ Bookmarked" : "☆ Bookmark";
    bmBtn.addEventListener("click", () => {
      if (bookmarks.has(item.id)) bookmarks.delete(item.id);
      else bookmarks.add(item.id);
      saveBookmarks();
      const nowSaved = bookmarks.has(item.id);
      bmBtn.setAttribute("aria-pressed", String(nowSaved));
      bmBtn.textContent = nowSaved ? "★ Bookmarked" : "☆ Bookmark";
    });

    topRow.append(titleBlock, bmBtn);
    wrap.appendChild(topRow);

    // Photo + Summary Side Grid
    const heroGrid = el("div", "profile-hero-grid");
    const photoCard = el("figure", "profile-photo-card");
    const photoBtn = el("button", "profile-photo-btn");
    photoBtn.type = "button";
    photoBtn.setAttribute("aria-label", `Enlarge photograph of ${d.name}`);

    const img = document.createElement("img");
    img.src = d.image.src;
    img.alt = `${d.name} (${d.scientificName})`;
    img.width = 480;
    img.height = 360;
    photoBtn.appendChild(img);
    photoBtn.addEventListener("click", () => openLightbox(d.image, `${d.name} (${d.scientificName})`));

    photoCard.append(photoBtn, createAttributionLine(d.image));

    const quickCol = el("div");
    if (d.registries) {
      const badges = el("div", "registry-badges");
      [
        ["TICA", d.registries.tica],
        ["CFA", d.registries.cfa],
        ["FIFe", d.registries.fife]
      ].forEach(([reg, ok]) => {
        const b = el("span", ok ? "reg-badge" : "reg-badge is-no", `${reg}: ${ok ? "Recognized ✓" : "Not Listed"}`);
        badges.appendChild(b);
      });
      quickCol.appendChild(badges);
      if (d.registries.note) {
        quickCol.appendChild(el("p", "editorial-para", d.registries.note));
      }
    }

    if (isWild && d.conservationStatus) {
      quickCol.appendChild(createFactField("Conservation Status", d.conservationStatus));
    }
    quickCol.appendChild(createFactField(isWild ? "Geographical Distribution" : "Origin", d.origin));
    quickCol.appendChild(createFactField("Average Size & Weight", d.sizeWeight));

    heroGrid.append(photoCard, quickCol);
    wrap.appendChild(heroGrid);

    // Full Profile Fields Grid
    const grid = el("div", "profile-facts-grid");
    grid.append(
      createFactField("Physical Appearance", d.appearance),
      createFactField("Coat Type & Colours", `${d.coatType}${d.coatColors ? " — Colours: " + d.coatColors : ""}`),
      createFactField("Personality & Behaviour", d.personality),
      createFactField("Diet", d.diet),
      createFactField("Lifespan", d.lifespan)
    );

    if (isWild) {
      grid.appendChild(createFactField("Natural Habitat", d.habitat));
    } else {
      grid.appendChild(createFactField("Grooming Requirements", d.grooming));
    }

    grid.append(
      createFactField("Special Characteristics", d.specialCharacteristics, true),
      createFactField("Interesting Facts", d.interestingFacts, true)
    );

    if (isWild && d.threatsConservation) {
      grid.appendChild(createFactField("Threats & Conservation", d.threatsConservation, true));
    }

    wrap.appendChild(grid);
    return wrap;
  }

  function renderKnowledgeAndQuiz() {
    const wrap = el("div");
    wrap.append(
      el("span", "editorial-kicker", "Chapter 5 • Fun Cat Knowledge Corner"),
      el("h2", "editorial-h1", "Amazing Feline Records & Interactive Quiz"),
      el("p", "editorial-para", "Quick verifiable highlights from across the feline kingdom—plus a mini birthday quiz to test your cat-expert status!")
    );

    const cards = el("div", "profile-facts-grid");
    DATA.knowledgeCorner.forEach((k) => {
      cards.appendChild(createFactField(`${k.icon} ${k.title}`, k.summary));
    });
    wrap.appendChild(cards);

    // Interactive Quiz
    const quizBox = el("div", "quiz-box");
    let qIdx = 0;
    let score = 0;

    function drawQuestion() {
      quizBox.replaceChildren();
      if (qIdx >= DATA.quiz.length) {
        quizBox.append(
          el("h3", "editorial-h1", `Quiz Complete! You scored ${score} / ${DATA.quiz.length} 🎉`),
          el("p", "editorial-para", score >= 5 ? "Official Title Unlocked: Supreme Feline Scholar! 👑🐱" : "Purr-fect effort, Miss Sneha! Every quiz run unlocks more cat wisdom!")
        );
        const retry = el("button", "cta-btn primary-cta", "Retake Quiz 🔁");
        retry.type = "button";
        retry.addEventListener("click", () => {
          qIdx = 0;
          score = 0;
          drawQuestion();
        });
        quizBox.appendChild(retry);
        return;
      }

      const q = DATA.quiz[qIdx];
      quizBox.append(
        el("span", "editorial-kicker", `Question ${qIdx + 1} of ${DATA.quiz.length}`),
        el("h3", "editorial-sci", q.question)
      );

      const opts = el("div", "quiz-options");
      const feedback = el("p", "editorial-para");

      q.options.forEach((optText, i) => {
        const btn = el("button", "quiz-opt-btn", optText);
        btn.type = "button";
        btn.addEventListener("click", () => {
          opts.querySelectorAll("button").forEach((b) => (b.disabled = true));
          if (i === q.correctIndex) {
            score += 1;
            btn.classList.add("is-correct");
          } else {
            btn.classList.add("is-wrong");
            opts.querySelectorAll("button")[q.correctIndex]?.classList.add("is-correct");
          }
          feedback.textContent = q.explanation;
          const nextQ = el("button", "cta-btn secondary-cta", qIdx + 1 < DATA.quiz.length ? "Next Question →" : "See Final Score 🏆");
          nextQ.type = "button";
          nextQ.addEventListener("click", () => {
            qIdx += 1;
            drawQuestion();
          });
          quizBox.appendChild(nextQ);
        });
        opts.appendChild(btn);
      });

      quizBox.append(opts, feedback);
    }

    drawQuestion();
    wrap.appendChild(quizBox);
    return wrap;
  }

  function renderSourcesAndCredits() {
    const wrap = el("div");
    wrap.append(
      el("span", "editorial-kicker", "Chapter 6 • Sources & Attribution"),
      el("h2", "editorial-h1", "Sources & Image Credits"),
      el("p", "editorial-para", `Data Retrieval Date: ${DATA.meta.retrievedDate}\n\n${DATA.meta.domesticRegistryNote}\n\n${DATA.meta.wildTaxonomyNote}`)
    );

    const srcList = el("div", "credits-list");
    DATA.sources.forEach((s) => {
      const item = el("div", "credits-item");
      const a = document.createElement("a");
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = s.name;
      item.append(a, document.createTextNode(` — ${s.note}`));
      srcList.appendChild(item);
    });
    wrap.appendChild(srcList);

    wrap.append(
      el("h3", "editorial-sci", `All Verified Photographs (${profileLookup.length + 1} Licensed Wikimedia Commons Images)`)
    );

    const imgList = el("div", "credits-list");
    const addCreditRow = (label, imgObj) => {
      const row = el("div", "credits-item");
      const a = document.createElement("a");
      a.href = imgObj.sourcePage;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Commons Source ↗";
      row.append(
        el("strong", "", `${label}: `),
        document.createTextNode(`${imgObj.photographer} (${imgObj.license}) • `),
        a
      );
      imgList.appendChild(row);
    };

    if (DATA.meta.coverImage) addCreditRow("Book Cover Kitten", DATA.meta.coverImage);
    DATA.domesticBreeds.forEach((b) => addCreditRow(`Domestic: ${b.name}`, b.image));
    DATA.wildCats.forEach((w) => addCreditRow(`Wild: ${w.name}`, w.image));
    DATA.indianCats.forEach((i) => addCreditRow(`India: ${i.name}`, i.image));

    wrap.appendChild(imgList);
    return wrap;
  }

  function renderClosingPage() {
    const wrap = el("div", "closing-dedication-box");
    wrap.append(
      el("span", "editorial-kicker", "❤️ Final Page"),
      el("p", "closing-quote", "“Every cat has a story, and every story has a little magic.”"),
      el("p", "editorial-para", "Hope you enjoyed exploring the world of cats, Miss Sneha! 🐱\n\nThis little encyclopedia is a part of your birthday surprise.\n\nMade specially for you,\nSiddharth ❤️")
    );
    const backCover = el("button", "cta-btn primary-cta", "Return to Book Cover 📖");
    backCover.type = "button";
    backCover.addEventListener("click", () => dialog.close());
    wrap.appendChild(backCover);
    return wrap;
  }

  /* -------------------- Navigation, TOC, Search & Filters -------------------- */
  let currentIndex = 0;

  function buildTOC() {
    if (!tocListEl) return;
    tocListEl.replaceChildren();
    let lastGroup = "";
    pages.forEach((p, idx) => {
      if (p.tocGroup !== lastGroup) {
        lastGroup = p.tocGroup;
        tocListEl.appendChild(el("div", "toc-group-title", lastGroup));
      }
      const btn = el("button", "toc-item-btn", p.tocTitle);
      btn.type = "button";
      btn.dataset.pageIndex = String(idx);
      btn.addEventListener("click", () => {
        goToPage(idx, idx >= currentIndex ? "next" : "prev");
        if (window.matchMedia("(max-width: 820px)").matches && tocDrawer && tocToggleBtn) {
          tocDrawer.hidden = true;
          tocToggleBtn.setAttribute("aria-expanded", "false");
        }
      });
      tocListEl.appendChild(btn);
    });
  }

  function goToPage(index, direction = "next", options = {}) {
    currentIndex = Math.max(0, Math.min(pages.length - 1, index));
    const page = pages[currentIndex];
    if (searchResultsEl && !options.keepSearchOpen) {
      searchResultsEl.hidden = true;
    }

    pageViewport.replaceChildren();
    pageViewport.classList.remove("turn-next", "turn-prev");
    if (!reducedMotion()) {
      void pageViewport.offsetWidth;
      pageViewport.classList.add(direction === "prev" ? "turn-prev" : "turn-next");
    }

    let contentNode;
    if (page.type === "preface") contentNode = renderPreface();
    else if (page.type === "chapter1") contentNode = renderChapter1(page.section);
    else if (page.type === "domestic-overview") {
      contentNode = renderDirectoryOverview(
        "Chapter 2 • Domestic Cat Breeds",
        `Domestic Cat Breeds (${DATA.domesticBreeds.length} Breeds)`,
        DATA.meta.domesticRegistryNote,
        DATA.domesticBreeds,
        "dom"
      );
    } else if (page.type === "wild-overview") {
      contentNode = renderDirectoryOverview(
        "Chapter 3 • Wild Cats of the World",
        `Wild Cats of the World (${DATA.wildCats.length} Living Species)`,
        DATA.meta.wildTaxonomyNote,
        DATA.wildCats,
        "wild"
      );
    } else if (page.type === "india-overview") {
      contentNode = renderDirectoryOverview(
        "Chapter 4 • Special India Chapter",
        `India's Wild Cats (${DATA.indianCats.length} Species in India)`,
        "India is home to an extraordinary 15 wild feline species—from the Gir Forest's Asiatic Lions and Bengal Tigers to Ladakh's Snow Leopards and the tiny Rusty-spotted Cat. Tap any species below to open its full profile!",
        DATA.indianCats,
        "ind"
      );
    } else if (page.type === "profile") contentNode = renderProfilePage(page);
    else if (page.type === "knowledge") contentNode = renderKnowledgeAndQuiz();
    else if (page.type === "sources") contentNode = renderSourcesAndCredits();
    else contentNode = renderClosingPage();

    pageViewport.appendChild(contentNode);

    // Update indicators & buttons
    const total = pages.length;
    const pct = Math.round(((currentIndex + 1) / total) * 100);
    if (pageIndicator) pageIndicator.textContent = `${currentIndex + 1} / ${total}`;
    if (footerPageNum) footerPageNum.textContent = `Page ${currentIndex + 1} of ${total}`;
    if (progressFill) progressFill.style.inlineSize = `${pct}%`;
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === total - 1;

    tocListEl?.querySelectorAll(".toc-item-btn").forEach((b) => {
      const isCur = Number(b.dataset.pageIndex) === currentIndex;
      b.setAttribute("aria-current", isCur ? "page" : "false");
      if (isCur) b.scrollIntoView({ block: "nearest" });
    });

    pageArea?.scrollTo({ top: 0 });
  }

  let activeFilter = "all";
  let onlyBookmarks = false;

  function updateSearchResults() {
    if (!searchResultsEl) return;
    const q = (searchInput?.value || "").trim().toLowerCase();

    if (!q && activeFilter === "all" && !onlyBookmarks) {
      searchResultsEl.hidden = true;
      searchResultsEl.replaceChildren();
      return;
    }

    const matches = profileLookup.filter((entry) => {
      if (onlyBookmarks && !bookmarks.has(entry.key)) return false;
      if (activeFilter === "domestic" && entry.category !== "domestic") return false;
      if (activeFilter === "wild" && entry.category !== "wild") return false;
      if (activeFilter === "india" && entry.category !== "india") return false;
      if (activeFilter === "long" && entry.coatCategory !== "long") return false;
      if (activeFilter === "short" && entry.coatCategory !== "short") return false;
      if (activeFilter === "curly" && entry.coatCategory !== "curly") return false;
      if (activeFilter === "hairless" && entry.coatCategory !== "hairless") return false;
      if (activeFilter === "large" && entry.sizeCategory !== "large") return false;
      if (activeFilter === "small-wild" && !((entry.category === "wild" || entry.category === "india") && entry.sizeCategory === "small")) return false;
      if (q) {
        return entry.name.toLowerCase().includes(q) || entry.sub.toLowerCase().includes(q);
      }
      return true;
    });

    searchResultsEl.hidden = false;
    searchResultsEl.replaceChildren();
    searchResultsEl.appendChild(
      el("strong", "", matches.length ? `Found ${matches.length} matching cat profile(s) — click to read:` : "No matching cats found. Try another search or clear filters!")
    );

    if (matches.length) {
      const grid = el("div", "search-results-grid");
      matches.slice(0, 36).forEach((m) => {
        const card = el("button", "search-result-card");
        card.type = "button";
        const img = document.createElement("img");
        img.src = m.img;
        img.alt = m.name;
        img.loading = "lazy";
        const info = el("div");
        info.append(el("strong", "", m.name), el("div", "", m.sub));
        card.append(img, info);
        card.addEventListener("click", () => {
          goToPage(m.pageIdx, "next");
          searchResultsEl.hidden = true;
          if (window.matchMedia("(max-width: 820px)").matches && searchBar && searchToggleBtn) {
            searchBar.hidden = true;
            searchToggleBtn.setAttribute("aria-expanded", "false");
          }
        });
        grid.appendChild(card);
      });
      searchResultsEl.appendChild(grid);
    }
  }

  /* -------------------- Event Wiring -------------------- */
  function applyResponsiveReaderDefaults() {
    const isMobile = window.matchMedia("(max-width: 820px)").matches;
    if (tocDrawer && tocToggleBtn) {
      tocDrawer.hidden = isMobile;
      tocToggleBtn.setAttribute("aria-expanded", String(!isMobile));
    }
    if (searchBar && searchToggleBtn) {
      searchBar.hidden = isMobile;
      searchToggleBtn.setAttribute("aria-expanded", String(!isMobile));
    }
  }

  let hasOpenedOnce = false;
  openBookBtn.addEventListener("click", () => {
    applyResponsiveReaderDefaults();
    dialog.showModal();
    goToPage(hasOpenedOnce ? currentIndex : 0, "next");
    hasOpenedOnce = true;
  });

  closeBookBtn?.addEventListener("click", () => dialog.close());
  prevBtn?.addEventListener("click", () => goToPage(currentIndex - 1, "prev"));
  nextBtn?.addEventListener("click", () => goToPage(currentIndex + 1, "next"));

  tocToggleBtn?.addEventListener("click", () => {
    if (!tocDrawer) return;
    const isHidden = tocDrawer.hidden;
    tocDrawer.hidden = !isHidden;
    tocToggleBtn.setAttribute("aria-expanded", String(isHidden));
  });

  searchToggleBtn?.addEventListener("click", () => {
    if (!searchBar) return;
    const isHidden = searchBar.hidden;
    searchBar.hidden = !isHidden;
    searchToggleBtn.setAttribute("aria-expanded", String(isHidden));
    if (isHidden) searchInput?.focus();
  });

  searchInput?.addEventListener("input", updateSearchResults);

  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter || "all";
      document.querySelectorAll(".filter-chip").forEach((c) => {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      updateSearchResults();
    });
  });

  bookmarksFilterBtn?.addEventListener("click", () => {
    onlyBookmarks = !onlyBookmarks;
    bookmarksFilterBtn.setAttribute("aria-pressed", String(onlyBookmarks));
    if (onlyBookmarks && searchBar && searchBar.hidden && searchToggleBtn) {
      searchBar.hidden = false;
      searchToggleBtn.setAttribute("aria-expanded", "true");
    }
    updateSearchResults();
  });

  // PDF-style horizontal touch swipe on mobile to turn pages
  let swipeStartX = 0;
  let swipeStartY = 0;
  pageArea?.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    swipeStartX = e.touches[0].clientX;
    swipeStartY = e.touches[0].clientY;
  }, { passive: true });

  pageArea?.addEventListener("touchend", (e) => {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    const dy = e.changedTouches[0].clientY - swipeStartY;
    if (Math.abs(dx) >= 54 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      if (dx < 0 && currentIndex < pages.length - 1) goToPage(currentIndex + 1, "next");
      else if (dx > 0 && currentIndex > 0) goToPage(currentIndex - 1, "prev");
    }
  }, { passive: true });

  dialog.addEventListener("keydown", (e) => {
    if (document.activeElement === searchInput || lightbox?.open) return;
    if (e.key === "ArrowRight") goToPage(currentIndex + 1, "next");
    else if (e.key === "ArrowLeft") goToPage(currentIndex - 1, "prev");
  });

  saveBookmarks();
  buildTOC();
})();
