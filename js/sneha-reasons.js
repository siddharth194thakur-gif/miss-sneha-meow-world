/* ==========================================================================
   TWO SPECIAL SECTIONS FOR SNEHA (100 REASONS TOTAL)
   1. 50 Reasons Why I Always Message First, Sneha ❤️
   2. 50 Reasons Why You Look So Gorgeous to Me ✨
   ========================================================================== */
(() => {
  "use strict";

  const MESSAGE_FIRST_REASONS = [
    "Because I genuinely enjoy talking to you.",
    "Because waiting for you to text first is not really my thing.",
    "Because I always have something random to tell you.",
    "Because our conversations make ordinary days interesting.",
    "Because I don't believe friendship needs a texting competition.",
    "Because sometimes a simple \"Hey!\" can make someone's day.",
    "Because I like sharing my random thoughts with you.",
    "Because I often remember something and think, \"I should tell Sneha!\"",
    "Because starting a conversation is easier than missing one.",
    "Because I like checking how your day is going.",
    "Because I have too many random topics to discuss.",
    "Because I enjoy making you laugh.",
    "Because I sometimes find memes that are just too perfect not to share.",
    "Because I don't want a good conversation to remain just a thought.",
    "Because I like keeping our friendship active.",
    "Because your replies can turn a boring moment into a fun one.",
    "Because I don't mind taking the first step.",
    "Because I like asking how you're doing.",
    "Because I have random updates that somehow need your attention.",
    "Because some people are simply worth texting first.",
    "Because I enjoy hearing your opinions.",
    "Because I sometimes need your reaction to my nonsense.",
    "Because silence is peaceful, but chatting with you is fun too.",
    "Because I like sharing little moments of my day.",
    "Because I never run out of silly things to say.",
    "Because I like surprising you with unexpected messages.",
    "Because I value our friendship more than keeping score.",
    "Because I know a conversation can start with just one message.",
    "Because I enjoy your sense of humour.",
    "Because I sometimes have news that cannot wait.",
    "Because I like asking you completely unnecessary questions.",
    "Because I enjoy our little jokes.",
    "Because your name randomly pops into my mind.",
    "Because I would rather say hello than overthink it.",
    "Because I like making ordinary conversations memorable.",
    "Because I enjoy knowing what's happening in your world.",
    "Because sometimes I just want to annoy you a little.",
    "Because friendship is about effort, not message counting.",
    "Because I like sharing things that remind me of you.",
    "Because I genuinely care about how you are doing.",
    "Because I enjoy having someone to share random stories with.",
    "Because I don't need a special reason to say hello.",
    "Because every conversation doesn't need a big topic.",
    "Because I like your company, even through a screen.",
    "Because I am usually the one with another random question.",
    "Because I believe good friendships deserve little efforts.",
    "Because I don't want to miss an opportunity to talk.",
    "Because sometimes one message is all it takes to start a great conversation.",
    "Because I am happy to be the one who starts the chat.",
    "And finally, because it's Sneha. What more reason do I need?"
  ];

  const GORGEOUS_REASONS = [
    "Because your smile makes everything look brighter.",
    "Because you have a naturally beautiful presence.",
    "Because your eyes have their own charm.",
    "Because your expressions are effortlessly adorable.",
    "Because you look beautiful even without trying.",
    "Because your confidence makes you shine.",
    "Because your smile is genuinely hard to ignore.",
    "Because you have your own unique style.",
    "Because the way you carry yourself is beautiful.",
    "Because your natural look is amazing.",
    "Because your laughter makes you look even more beautiful.",
    "Because your personality adds to your beauty.",
    "Because you have a lovely way of expressing yourself.",
    "Because even your candid pictures have their own charm.",
    "Because you make simplicity look beautiful.",
    "Because your eyes express so much without saying anything.",
    "Because your little expressions are unforgettable.",
    "Because you have a beautiful sense of individuality.",
    "Because your confidence suits you perfectly.",
    "Because you look lovely in your favourite outfits.",
    "Because your happiness shows on your face.",
    "Because you have a naturally graceful vibe.",
    "Because your smile feels genuine.",
    "Because you don't need filters to have your own charm.",
    "Because your personality makes you even more attractive.",
    "Because you look beautiful when you're laughing.",
    "Because your fashion choices reflect your personality.",
    "Because you have a special kind of charm.",
    "Because you make simple moments look picture-worthy.",
    "Because your expressions always tell a story.",
    "Because you have a lovely energy.",
    "Because your natural beauty stands out.",
    "Because you look amazing when you're being yourself.",
    "Because your confidence is beautiful.",
    "Because even your random pictures have something special.",
    "Because your smile deserves its own appreciation.",
    "Because you have a charming way of being you.",
    "Because you make casual looks look effortlessly stylish.",
    "Because your little details make you unique.",
    "Because your happiness makes you glow.",
    "Because you have a beautiful personality behind that beautiful face.",
    "Because your presence makes pictures more memorable.",
    "Because you have a lovely combination of simplicity and charm.",
    "Because you look beautiful in your own way.",
    "Because your natural expressions are the best.",
    "Because you don't have to try hard to stand out.",
    "Because your style and confidence go perfectly together.",
    "Because your smile is one of your best features.",
    "Because there is something genuinely special about your appearance.",
    "And finally, because you are Sneha, and that's already a beautiful reason."
  ];

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function createReasonDeck(config) {
    const {
      prefix,
      reasons,
      badgePrefix,
      replyTags,
      viewAllOpenLabel,
      viewAllCloseLabel
    } = config;

    const cardWrap = document.getElementById(`${prefix}-card`);
    const numEl = document.getElementById(`${prefix}-num`);
    const textEl = document.getElementById(`${prefix}-text`);
    const metaEl = document.getElementById(`${prefix}-meta`);
    const progressTextEl = document.getElementById(`${prefix}-progress-text`);
    const readCountEl = document.getElementById(`${prefix}-read-count`);
    const progressFillEl = document.getElementById(`${prefix}-progress-fill`);
    const progressBarEl = document.getElementById(`${prefix}-progress-bar`);
    const prevBtn = document.getElementById(`${prefix}-prev-btn`);
    const nextBtn = document.getElementById(`${prefix}-next-btn`);
    const surpriseBtn = document.getElementById(`${prefix}-surprise-btn`);
    const viewAllBtn = document.getElementById(`${prefix}-view-all-btn`);
    const allGridEl = document.getElementById(`${prefix}-all-grid`);
    const completeEl = document.getElementById(`${prefix}-complete-msg`);

    if (!cardWrap || !textEl || !allGridEl) return;

    const total = reasons.length;
    let index = 0;
    let showingAll = false;
    const visited = new Set([0]);

    function buildAllList() {
      const frag = document.createDocumentFragment();
      reasons.forEach((reasonText, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "reason-grid-item";
        btn.dataset.reasonIndex = String(idx);

        const num = document.createElement("span");
        num.className = "reason-grid-num";
        num.textContent = `#${pad2(idx + 1)}`;

        const txt = document.createElement("span");
        txt.className = "reason-grid-text";
        txt.textContent = reasonText;

        btn.append(num, txt);
        btn.addEventListener("click", () => {
          index = idx;
          setViewAll(false);
          render("next");
        });
        frag.appendChild(btn);
      });
      allGridEl.replaceChildren(frag);
    }

    function setViewAll(open) {
      showingAll = Boolean(open);
      allGridEl.hidden = !showingAll;
      if (viewAllBtn) {
        viewAllBtn.setAttribute("aria-expanded", String(showingAll));
        viewAllBtn.textContent = showingAll ? viewAllCloseLabel : viewAllOpenLabel;
      }
      if (showingAll) {
        // Viewing all 50 marks them accessible/seen cleanly
        reasons.forEach((_, i) => visited.add(i));
        syncProgress();
      }
    }

    function syncProgress() {
      const displayNum = pad2(index + 1);
      const pct = Math.round(((index + 1) / total) * 100);
      if (progressTextEl) progressTextEl.textContent = `${displayNum}/${total}`;
      if (readCountEl) readCountEl.textContent = `${pad2(visited.size)}/${total} read`;
      if (progressFillEl) progressFillEl.style.inlineSize = `${pct}%`;
      if (progressBarEl) progressBarEl.setAttribute("aria-valuenow", String(index + 1));

      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === total - 1;

      allGridEl.querySelectorAll(".reason-grid-item").forEach((item) => {
        const i = Number(item.dataset.reasonIndex);
        item.classList.toggle("is-current", i === index);
        item.classList.toggle("is-read", visited.has(i));
      });

      if (completeEl) {
        completeEl.hidden = visited.size < total;
      }
    }

    function render(direction = "next") {
      visited.add(index);
      if (numEl) numEl.textContent = `${badgePrefix} ${pad2(index + 1)} / ${total}`;
      textEl.textContent = reasons[index];
      if (metaEl && replyTags?.length) {
        metaEl.textContent = replyTags[index % replyTags.length];
      }

      if (!reducedMotion()) {
        cardWrap.classList.remove("is-anim-next", "is-anim-prev");
        void cardWrap.offsetWidth;
        cardWrap.classList.add(direction === "prev" ? "is-anim-prev" : "is-anim-next");
      }

      syncProgress();
    }

    prevBtn?.addEventListener("click", () => {
      if (index > 0) {
        index -= 1;
        render("prev");
      }
    });

    nextBtn?.addEventListener("click", () => {
      if (index < total - 1) {
        index += 1;
        render("next");
      }
    });

    surpriseBtn?.addEventListener("click", () => {
      const unvisited = [];
      for (let i = 0; i < total; i++) {
        if (!visited.has(i) && i !== index) unvisited.push(i);
      }
      let nextIdx;
      if (unvisited.length > 0) {
        nextIdx = unvisited[Math.floor(Math.random() * unvisited.length)];
      } else {
        do {
          nextIdx = Math.floor(Math.random() * total);
        } while (nextIdx === index && total > 1);
      }
      const dir = nextIdx >= index ? "next" : "prev";
      index = nextIdx;
      if (showingAll) setViewAll(false);
      render(dir);
    });

    viewAllBtn?.addEventListener("click", () => {
      setViewAll(!showingAll);
    });

    buildAllList();
    render("next");
  }

  function initSnehaReasons() {
    createReasonDeck({
      prefix: "msg-reason",
      reasons: MESSAGE_FIRST_REASONS,
      badgePrefix: "Reason",
      replyTags: [
        "Sent first by Siddharth 💬",
        "No texting ego, just vibes 🐾",
        "Typing: another random thought... 💭",
        "Friendship priority #1 ❤️",
        "Delivering smiles & memes 😂"
      ],
      viewAllOpenLabel: "View All 50 Reasons 📋",
      viewAllCloseLabel: "Hide All 50 Reasons ▲"
    });

    createReasonDeck({
      prefix: "gorg-reason",
      reasons: GORGEOUS_REASONS,
      badgePrefix: "Compliment",
      replyTags: [
        "Effortlessly graceful ✨",
        "Genuine compliment for Sneha 🌸",
        "Pure warmth & radiance 💛",
        "Unforgettable smile & vibe ✨"
      ],
      viewAllOpenLabel: "View All 50 Reasons ✨",
      viewAllCloseLabel: "Hide All 50 Reasons ▲"
    });
  }

  window.SNEHA_REASONS_DATA = {
    messageFirst: MESSAGE_FIRST_REASONS,
    gorgeous: GORGEOUS_REASONS
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSnehaReasons);
  } else {
    initSnehaReasons();
  }
})();
