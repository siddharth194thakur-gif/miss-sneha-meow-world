/* ==========================================================================
   CUSTOMIZE MEOW MEOW WORLD HERE
   Edit friendName, secretNoteTemplate, musicFilePath, catImages, or
   defaultTheme below to personalize this birthday gift!
   Tip: You can also pass ?name=YourFriend in the URL.
   ========================================================================== */
const BIRTHDAY_CONFIG = {
  friendName: "Miss Sneha",
  senderName: "Siddharth",
  dob: { year: 2006, month: 11, day: 23 },
  timeZone: "Asia/Kolkata",
  defaultTheme: "pink-kitty",

  // Official birthday audio track (uses uploaded birthday-song.mp3):
  tracks: {
    birthday: {
      id: "birthday",
      title: "Special Birthday Song (For Miss Sneha) 🎵",
      file: "assets/audio/birthday-song.mp3",
      youtubeId: "",
      heading: "MEOW MEOW HAPPY BIRTHDAY MISS SNEHA! 🐱🎂",
      tease: "This song is specially selected for you, Miss Sneha!"
    }
  },

  secretNoteTemplate: `Hey [FRIEND NAME]!

Happiest Birthday to you!

I made this tiny little cat universe specially for you.

May your days always be filled with happiness, laughter, beautiful memories and lots of adorable kittens.

Keep smiling, keep being your amazing self and never stop being a little dramatic. 😂

Hope this little surprise makes your birthday even more special.

Have a purr-fect birthday!

Your friend,

Siddharth ❤️🐱`,

  catImages: {
    angry: "assets/cats/angry-cat.svg",
    sleepy: "assets/cats/sleepy-cat.svg",
    orange: "assets/cats/orange-cat.svg",
    black: "assets/cats/black-cat.svg",
    dancing: "assets/cats/dancing-cat.svg",
    crying: "assets/cats/crying-cat.svg",
    happy: "assets/cats/happy-cat.svg",
    dramatic: "assets/cats/dramatic-cat.svg",
    silly: "assets/cats/silly-cat.svg",
    tiny: "assets/cats/tiny-kitten.svg",
    heartCat: "assets/cats/heart-cat.svg",
    memes: {
      study: "assets/memes/study-cat.svg",
      threeAm: "assets/memes/three-am-cat.svg",
      sleep18: "assets/memes/sleep-18-cat.svg",
      overthinker: "assets/memes/overthinker-cat.svg",
      zeroThoughts: "assets/memes/zero-thoughts-cat.svg"
    }
  }
};
/* ========================================================================== */

(() => {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  /* -------------------- Personalization -------------------- */
  function resolveFriendName() {
    const params = new URLSearchParams(window.location.search);
    const urlName = params.get("name")?.trim();
    if (urlName && urlName.length <= 40) return urlName;
    return BIRTHDAY_CONFIG.friendName;
  }

  const friendName = resolveFriendName();

  function hydratePersonalization() {
    document.querySelectorAll("[data-friend-name]").forEach((el) => {
      el.textContent = friendName;
    });
    document.title = `${friendName.toUpperCase()}'S MEOW WORLD 🐱💗`;

    const songDisplay = document.getElementById("song-title-display");
    if (songDisplay) {
      songDisplay.textContent = `Selected: ${BIRTHDAY_CONFIG.tracks.birthday.title}`;
    }

    const letterBody = document.getElementById("secret-letter-body");
    if (letterBody) {
      letterBody.textContent = BIRTHDAY_CONFIG.secretNoteTemplate.replaceAll(
        "[FRIEND NAME]",
        friendName
      );
    }

    const heartImg = document.querySelector(".heart-cat-img");
    if (heartImg && BIRTHDAY_CONFIG.catImages.heartCat) {
      heartImg.src = BIRTHDAY_CONFIG.catImages.heartCat;
    }
  }

  /* -------------------- Toast Notifications -------------------- */
  const toastEl = document.getElementById("cat-toast");
  const toastTextEl = document.getElementById("cat-toast-text");
  let toastTimer = null;

  function showCatToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  /* -------------------- Web Audio & Music Player (NO Autoplay) -------------------- */
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let sharedAudioCtx = null;

  function getAudioContext() {
    if (!AudioContextClass) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioContextClass();
    if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume();
    return sharedAudioCtx;
  }

  function playMeowSfx(pitch = 560) {
    const audio = window.MeowWorldCat3D?.catAudio;
    if (audio) {
      if (audio.isMuted()) return;
      audio.playMeowByPitch(pitch);
      return;
    }
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch * 0.78, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.25, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  function playChimeSfx(freqs = [523.25, 659.25, 783.99, 1046.5]) {
    if (window.MeowWorldCat3D?.catAudio?.isMuted()) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    freqs.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  // Music Room + Birthday Audio Controller (Authorized YouTube Embed, NO Autoplay)
  const musicController = (() => {
    let currentTrackId = "birthday";
    let isPlaying = false;
    let volume = 0.75;
    const audioPool = {}; // { [trackId]: { audio, analyser, dataArray, connected } }
    let vizRaf = null;
    let reactionTimer = null;
    let reactionIdx = 0;

    // Authorized YouTube IFrame API state for exact birthday video DoM3DiFnXxM
    let localBirthdayAvailable = null; // null = unchecked, true/false
    let ytPlayer = null;
    let ytReady = false;
    let pendingYtPlay = false;

    const MEOW_REACTIONS = [
      "🐱 Meow! Happy Birthday, Miss Sneha!",
      "🎂 Purrr~ This birthday cake is officially cat-approved!",
      "🐾 Meow meow meowww! Dance break!",
      "💗 Sending 1000 birthday paw hugs from Siddharth!"
    ];

    function getTrack() {
      return BIRTHDAY_CONFIG.tracks[currentTrackId] || BIRTHDAY_CONFIG.tracks.birthday;
    }

    async function checkLocalBirthdayMp3() {
      if (localBirthdayAvailable !== null) return localBirthdayAvailable;
      if (!BIRTHDAY_CONFIG.tracks.birthday.file) {
        localBirthdayAvailable = false;
        return false;
      }
      if (!BIRTHDAY_CONFIG.tracks.birthday.youtubeId) {
        localBirthdayAvailable = true;
        return true;
      }
      try {
        const res = await fetch(BIRTHDAY_CONFIG.tracks.birthday.file, { method: "HEAD" });
        localBirthdayAvailable = res.ok;
      } catch {
        localBirthdayAvailable = false;
      }
      return localBirthdayAvailable;
    }

    function ensureYouTubePlayer(autoplayOnReady = false) {
      if (autoplayOnReady) pendingYtPlay = true;
      const ytStage = document.getElementById("birthday-yt-stage");
      if (ytStage) ytStage.hidden = false;

      if (ytPlayer) {
        if (ytReady && pendingYtPlay) {
          pendingYtPlay = false;
          ytPlayer.setVolume(Math.round(volume * 100));
          ytPlayer.playVideo();
        }
        return;
      }

      const initPlayer = () => {
        if (ytPlayer || !window.YT?.Player) return;
        const playerVars = { playsinline: 1, rel: 0, modestbranding: 1 };
        if (window.location.protocol.startsWith("http")) {
          playerVars.origin = window.location.origin;
        }
        ytPlayer = new window.YT.Player("birthday-yt-player", {
          videoId: BIRTHDAY_CONFIG.tracks.birthday.youtubeId,
          playerVars,
          events: {
            onReady: (e) => {
              ytReady = true;
              e.target.setVolume(Math.round(volume * 100));
              if (pendingYtPlay && currentTrackId === "birthday") {
                pendingYtPlay = false;
                e.target.playVideo();
              }
            },
            onStateChange: (e) => {
              if (currentTrackId !== "birthday" || localBirthdayAvailable) return;
              if (e.data === window.YT.PlayerState.PLAYING) {
                isPlaying = true;
                syncUI();
                startReactionLoop();
              } else if (e.data === window.YT.PlayerState.PAUSED) {
                isPlaying = false;
                window.clearInterval(reactionTimer);
                syncUI();
              } else if (e.data === window.YT.PlayerState.ENDED) {
                // Loop cleanly while user keeps song active
                e.target.seekTo(0);
                e.target.playVideo();
              }
            }
          }
        });
      };

      if (window.YT?.Player) {
        initPlayer();
      } else {
        const prevCb = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prevCb === "function") prevCb();
          initPlayer();
        };
        if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
          const tag = document.createElement("script");
          tag.src = "https://www.youtube.com/iframe_api";
          document.head.appendChild(tag);
        }
      }
    }

    function resetVisualizer() {
      if (vizRaf) {
        window.cancelAnimationFrame(vizRaf);
        vizRaf = null;
      }
      const stage = document.getElementById("music-room-stage");
      if (stage) stage.removeAttribute("data-reactive");
      document.querySelectorAll("#music-visualizer span").forEach((bar) => {
        bar.style.removeProperty("--bar-h");
      });
    }

    function tickVisualizer() {
      const entry = audioPool[currentTrackId];
      if (!isPlaying || !entry?.analyser || !entry?.dataArray) {
        resetVisualizer();
        return;
      }
      entry.analyser.getByteFrequencyData(entry.dataArray);
      const bars = document.querySelectorAll("#music-visualizer span");
      const stage = document.getElementById("music-room-stage");

      if (stage) stage.dataset.reactive = "true";

      bars.forEach((bar, i) => {
        const idx = Math.min(entry.dataArray.length - 1, i * 2 + 1);
        const val = entry.dataArray[idx] || 0;
        const heightPx = 8 + Math.round((val / 255) * 36);
        bar.style.setProperty("--bar-h", `${heightPx}px`);
      });

      vizRaf = window.requestAnimationFrame(tickVisualizer);
    }

    function ensureAudioEntry(trackId) {
      if (audioPool[trackId]) return audioPool[trackId];
      const track = BIRTHDAY_CONFIG.tracks[trackId];
      const audio = new Audio(track.file);
      audio.loop = true;

      const entry = { audio, analyser: null, dataArray: null, connected: false };
      audio.addEventListener("error", () => {
        if (currentTrackId === trackId) {
          isPlaying = false;
          resetVisualizer();
          syncUI();
        }
      });

      audioPool[trackId] = entry;
      return entry;
    }

    function connectAnalyser(entry) {
      if (entry.connected) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const src = ctx.createMediaElementSource(entry.audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        entry.analyser = analyser;
        entry.dataArray = new Uint8Array(analyser.frequencyBinCount);
        src.connect(analyser);
        analyser.connect(ctx.destination);
        entry.connected = true;
      } catch {
        entry.analyser = null;
      }
    }

    function syncUI() {
      const track = getTrack();
      const stage = document.getElementById("music-room-stage");
      const heading = document.getElementById("music-room-heading");
      const tease = document.getElementById("music-tease-msg");
      const songDisplay = document.getElementById("song-title-display");
      const status = document.getElementById("music-status-text");
      const globalBtn = document.getElementById("global-music-btn");
      const bdayBanner = document.getElementById("birthday-song-banner");
      const reactionEl = document.getElementById("music-meow-reaction");
      const ytStage = document.getElementById("birthday-yt-stage");

      if (stage) {
        stage.dataset.playing = String(isPlaying);
        stage.dataset.track = currentTrackId;
      }
      if (heading) heading.textContent = track.heading;
      if (tease) tease.textContent = track.tease;
      if (songDisplay) {
        songDisplay.textContent = `${isPlaying ? "Now Playing" : "Selected"}: ${track.title}`;
      }
      if (bdayBanner) {
        bdayBanner.hidden = !(currentTrackId === "birthday" || isPlaying);
      }
      if (ytStage) {
        ytStage.hidden = !(currentTrackId === "birthday" && localBirthdayAvailable !== true);
      }
      if (reactionEl && !isPlaying) {
        reactionEl.hidden = true;
      }
      if (status) {
        status.textContent = isPlaying
          ? `Playing "${track.title}" for ${friendName}! 🐱🎶`
          : `Ready: "${track.title}". Press Play anytime!`;
      }
      if (globalBtn) {
        const label = globalBtn.querySelector(".music-btn-label");
        if (label) label.textContent = isPlaying ? "Pause Song" : "Meow Song";
        globalBtn.setAttribute("aria-label", isPlaying ? "Pause birthday song" : "Play birthday song");
      }

      window.MeowWorldCat3D?.getCatStage("music")?.setDancing(isPlaying);

      document.querySelectorAll("[data-track-id]").forEach((pill) => {
        pill.setAttribute("aria-pressed", String(pill.dataset.trackId === currentTrackId));
      });
    }

    function startReactionLoop() {
      const reactionEl = document.getElementById("music-meow-reaction");
      if (!reactionEl) return;
      window.clearInterval(reactionTimer);
      const showNext = () => {
        reactionEl.textContent = MEOW_REACTIONS[reactionIdx % MEOW_REACTIONS.length];
        reactionEl.hidden = false;
        reactionIdx += 1;
      };
      showNext();
      reactionTimer = window.setInterval(() => {
        if (isPlaying) showNext();
      }, 3600);
    }

    async function selectTrack(trackId, autoStart = false) {
      if (!BIRTHDAY_CONFIG.tracks[trackId]) return;
      if (currentTrackId !== trackId) {
        pause();
        currentTrackId = trackId;
      }
      if (trackId === "birthday") {
        await checkLocalBirthdayMp3();
        if (!localBirthdayAvailable) {
          ensureYouTubePlayer(false);
        }
      }
      syncUI();
      if (autoStart) play();
    }

    async function play() {
      if (currentTrackId === "birthday") {
        const hasLocal = await checkLocalBirthdayMp3();
        isPlaying = true;
        syncUI();
        startReactionLoop();
        launchHeartBatch(28, true);
        launchConfetti(95);

        if (hasLocal) {
          const entry = ensureAudioEntry("birthday");
          connectAnalyser(entry);
          entry.audio.volume = volume;
          entry.audio.play().then(() => {
            if (entry.analyser && isPlaying) tickVisualizer();
          }).catch(() => {});
        } else {
          ensureYouTubePlayer(true);
        }
        return;
      }

      const entry = ensureAudioEntry(currentTrackId);
      connectAnalyser(entry);
      entry.audio.volume = volume;
      isPlaying = true;
      syncUI();
      startReactionLoop();

      entry.audio.play().then(() => {
        if (entry.analyser && isPlaying) tickVisualizer();
      }).catch(() => {
        isPlaying = false;
        window.clearInterval(reactionTimer);
        resetVisualizer();
        syncUI();
      });
    }

    function pause() {
      isPlaying = false;
      pendingYtPlay = false;
      window.clearInterval(reactionTimer);
      const entry = audioPool[currentTrackId];
      if (entry) entry.audio.pause();
      if (ytPlayer && ytReady) {
        try {
          ytPlayer.pauseVideo();
        } catch {}
      }
      resetVisualizer();
      syncUI();
    }

    function replay() {
      pause();
      if (currentTrackId === "birthday" && !localBirthdayAvailable && ytPlayer && ytReady) {
        try {
          ytPlayer.seekTo(0, true);
        } catch {}
      } else {
        const entry = audioPool[currentTrackId];
        if (entry) entry.audio.currentTime = 0;
      }
      play();
    }

    function setVolume(val) {
      volume = Math.min(1, Math.max(0, val));
      Object.values(audioPool).forEach((e) => {
        e.audio.volume = volume;
      });
      if (ytPlayer && ytReady) {
        try {
          ytPlayer.setVolume(Math.round(volume * 100));
        } catch {}
      }
    }

    function toggle() {
      if (isPlaying) pause();
      else play();
    }

    return { selectTrack, play, pause, replay, setVolume, toggle, isPlaying: () => isPlaying };
  })();

  /* -------------------- 8 Themes + Theme Studio -------------------- */
  const THEMES = [
    {
      id: "pink-kitty",
      name: "Pink Kitty Theme",
      desc: "Baby pink, white hearts & sweet kittens",
      dots: ["#ff7eb6", "#ffd9e8", "#ffffff"],
      motifs: { up: ["💗", "🐾", "🌸", "🎀", "🐱"], down: ["✨", "💕"] }
    },
    {
      id: "lavender-dream",
      name: "Lavender Dream Theme",
      desc: "Dreamy lavender, stars & sleepy kitties",
      dots: ["#8b5cf6", "#e4d8ff", "#ffffff"],
      motifs: { up: ["💜", "🐾", "🌙", "💤", "🐱"], down: ["⭐", "✨"] }
    },
    {
      id: "orange-cat",
      name: "Orange Cat Theme",
      desc: "Warm cream, tangerines & ginger energy",
      dots: ["#f2742c", "#ffe0c2", "#fffaf5"],
      motifs: { up: ["🧡", "🐾", "🧶", "🍊", "🐈"], down: ["✨", "⭐"] }
    },
    {
      id: "black-cat",
      name: "Black Cat Theme",
      desc: "Charcoal, silver sparkles & moon magic",
      dots: ["#1b1a24", "#d8b4fe", "#e2e8f0"],
      motifs: { up: ["🐈‍⬛", "🌙", "🐾", "🔮", "🤍"], down: ["✨", "⭐"] }
    },
    {
      id: "strawberry-cat",
      name: "Strawberry Cat Theme",
      desc: "Berry pink, sweet red & strawberry puffs",
      dots: ["#e6325b", "#ffd6df", "#fff7f9"],
      motifs: { up: ["🍓", "💗", "🐾", "🌸", "🐱"], down: ["✨", "🍓"] }
    },
    {
      id: "pastel-rainbow",
      name: "Pastel Rainbow Theme",
      desc: "Soft rainbow gradients & cheerful cats",
      dots: ["#ff8fb8", "#ffe08a", "#8be3c6"],
      motifs: { up: ["🌈", "🐾", "💖", "🦋", "🐱"], down: ["✨", "⭐"] }
    },
    {
      id: "cloudy-sky",
      name: "Cloudy Sky Theme",
      desc: "Sky blue, fluffy clouds & flying kittens",
      dots: ["#2b8ee0", "#d4ecff", "#ffffff"],
      motifs: { up: ["☁️", "🐾", "🩵", "🪽", "🐱"], down: ["⭐", "✨"] }
    },
    {
      id: "midnight-cat",
      name: "Midnight Cat Theme",
      desc: "Deep navy, glowing stars & moonlit cats",
      dots: ["#0d1633", "#ffd166", "#93c5fd"],
      motifs: { up: ["🌙", "🐾", "💙", "🌌", "🐈‍⬛"], down: ["🌟", "✨"] }
    }
  ];

  const ambientLayer = document.getElementById("ambient-layer");

  function buildAmbientParticles() {
    if (!ambientLayer) return;
    ambientLayer.replaceChildren();
    if (prefersReducedMotion()) return;

    const currentTheme = THEMES.find((t) => t.id === document.documentElement.dataset.theme) || THEMES[0];
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 12; i++) {
      const span = document.createElement("span");
      span.className = "ambient-particle";
      span.textContent = currentTheme.motifs.up[i % currentTheme.motifs.up.length];
      span.style.insetInlineStart = `${5 + ((i * 8.2) % 88)}%`;
      span.style.setProperty("--p-size", `${1 + (i % 3) * 0.25}rem`);
      span.style.setProperty("--p-dur", `${10 + (i % 5) * 2.2}s`);
      span.style.setProperty("--p-delay", `${-(i * 1.4)}s`);
      span.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10)}px`);
      span.style.setProperty("--spin", `${(i % 2 === 0 ? 1 : -1) * 22}deg`);
      fragment.appendChild(span);
    }

    for (let i = 0; i < 6; i++) {
      const star = document.createElement("span");
      star.className = "ambient-star";
      star.textContent = currentTheme.motifs.down[i % currentTheme.motifs.down.length];
      star.style.insetInlineStart = `${10 + ((i * 15) % 82)}%`;
      star.style.setProperty("--p-size", `${0.95 + (i % 3) * 0.2}rem`);
      star.style.setProperty("--p-dur", `${9 + (i % 4) * 2}s`);
      star.style.setProperty("--p-delay", `${-(i * 1.8)}s`);
      star.style.setProperty("--drift", `${(i % 2 === 0 ? -1 : 1) * 20}px`);
      fragment.appendChild(star);
    }

    ambientLayer.appendChild(fragment);
  }

  function applyTheme(themeId, announce = false) {
    const themeObj = THEMES.find((t) => t.id === themeId) || THEMES[0];
    document.documentElement.dataset.theme = themeObj.id;

    document.querySelectorAll("[data-theme-id]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeId === themeObj.id));
    });

    try {
      window.localStorage.setItem("meow-world-theme", themeObj.id);
    } catch {
      // Ignore storage failures
    }

    buildAmbientParticles();
    window.MeowWorldCat3D?.updateAllCatThemes(themeObj.id);
    if (announce) {
      playChimeSfx([523.25, 659.25, 783.99]);
      showCatToast(`Switched to ${themeObj.name}! 🎨🐾`);
    }
  }

  function initThemes() {
    const studioGrid = document.getElementById("theme-studio-grid");
    if (studioGrid) {
      const frag = document.createDocumentFragment();
      THEMES.forEach((t) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "studio-card";
        card.dataset.themeId = t.id;
        card.setAttribute("aria-pressed", "false");

        const dots = document.createElement("div");
        dots.className = "studio-swatch-row";
        t.dots.forEach((color) => {
          const dot = document.createElement("span");
          dot.className = "studio-dot";
          dot.style.background = color;
          dots.appendChild(dot);
        });

        const title = document.createElement("h3");
        title.className = "studio-title";
        title.textContent = t.name;

        const desc = document.createElement("p");
        desc.className = "studio-desc";
        desc.textContent = t.desc;

        card.append(dots, title, desc);
        frag.appendChild(card);
      });
      studioGrid.appendChild(frag);
    }

    let initialTheme = BIRTHDAY_CONFIG.defaultTheme || "pink-kitty";
    try {
      const saved = window.localStorage.getItem("meow-world-theme");
      if (saved && THEMES.some((t) => t.id === saved)) initialTheme = saved;
    } catch {
      // Ignore storage read errors
    }

    applyTheme(initialTheme, false);

    document.querySelectorAll("[data-theme-id]").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.themeId, true));
    });

    const quickBtn = document.getElementById("quick-theme-btn");
    const quickBar = document.getElementById("quick-theme-bar");
    if (quickBtn && quickBar) {
      quickBtn.addEventListener("click", () => {
        quickBar.hidden = !quickBar.hidden;
        quickBtn.setAttribute("aria-expanded", String(!quickBar.hidden));
      });
    }
  }

  /* -------------------- Navigation Between Hub & Mini-Worlds -------------------- */
  let activeWorld = null;
  let stopGameIfLeaving = () => {};
  let stopUnlimitedHearts = () => {};

  function openWorld(worldId, options = {}) {
    const homeView = document.getElementById("home-view");
    const worldStage = document.getElementById("world-stage");
    const headerHomeBtn = document.getElementById("header-home-btn");
    if (!homeView || !worldStage) return;

    if (activeWorld === "game" && worldId !== "game") {
      stopGameIfLeaving();
    }
    if (activeWorld === "hearts" && worldId !== "hearts") {
      stopUnlimitedHearts();
    }

    activeWorld = worldId;
    homeView.hidden = true;
    worldStage.hidden = false;
    if (headerHomeBtn) headerHomeBtn.hidden = false;

    document.querySelectorAll("[data-world-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.worldPanel !== worldId;
    });

    document.querySelectorAll("[data-world-tab]").forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.worldTab === worldId));
    });

    if (worldId === "music" && !options.skipAutoMusic) {
      musicController.play();
    } else if (worldId !== "music") {
      playMeowSfx(620);
    }

    syncActiveCatStage();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function returnHome() {
    const homeView = document.getElementById("home-view");
    const worldStage = document.getElementById("world-stage");
    const headerHomeBtn = document.getElementById("header-home-btn");
    if (!homeView || !worldStage) return;

    if (activeWorld === "game") {
      stopGameIfLeaving();
    }
    if (activeWorld === "hearts") {
      stopUnlimitedHearts();
    }

    activeWorld = null;
    worldStage.hidden = true;
    homeView.hidden = false;
    if (headerHomeBtn) headerHomeBtn.hidden = true;
    syncActiveCatStage();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function initNavigation() {
    document.querySelectorAll("[data-open-world]").forEach((btn) => {
      btn.addEventListener("click", () => openWorld(btn.dataset.openWorld));
    });

    document.querySelectorAll("[data-world-tab]").forEach((tab) => {
      tab.addEventListener("click", () => openWorld(tab.dataset.worldTab));
    });

    document.getElementById("back-home-btn")?.addEventListener("click", returnHome);
    document.getElementById("header-home-btn")?.addEventListener("click", returnHome);
    document.getElementById("brand-home-btn")?.addEventListener("click", returnHome);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeWorld) {
        returnHome();
      }
    });

    // Hub welcome mascot tap (triggers 3D brown cat welcome wave or fallback meow)
    const hubMascot = document.getElementById("hub-mascot-btn");
    const hubSpeech = document.getElementById("hub-speech");
    const greetings = [
      `Hey, ${friendName}! Happy Birthday! 🎂`,
      "Pick any cat room to explore! 🐾",
      "Siddharth sent 1000 virtual paw hugs! 💖",
      "Try Pet the Kitty for purrs & tickles! 🐱"
    ];
    let gIdx = 0;
    hubMascot?.addEventListener("click", () => {
      const heroStage = window.MeowWorldCat3D?.getCatStage("hero");
      const msg = greetings[gIdx % greetings.length];
      gIdx += 1;
      if (heroStage) {
        heroStage.triggerReaction("welcome");
      } else {
        playMeowSfx(640);
      }
      if (hubSpeech) hubSpeech.textContent = msg;
      showCatToast(msg);
    });
  }

  /* -------------------- Section 1: Music Room Controls -------------------- */
  function initMusicRoom() {
    musicController.selectTrack("birthday", false);

    document.getElementById("global-music-btn")?.addEventListener("click", () => musicController.toggle());
    document.getElementById("music-play-btn")?.addEventListener("click", () => musicController.play());
    document.getElementById("music-pause-btn")?.addEventListener("click", () => musicController.pause());
    document.getElementById("music-replay-btn")?.addEventListener("click", () => musicController.replay());

    document.getElementById("play-birthday-song-btn")?.addEventListener("click", () => {
      musicController.selectTrack("birthday", true);
    });

    document.querySelectorAll("[data-track-id]").forEach((pill) => {
      pill.addEventListener("click", () => {
        musicController.selectTrack(pill.dataset.trackId, false);
      });
    });

    const openBirthdaySongRoom = () => {
      openWorld("music", { skipAutoMusic: true });
      musicController.selectTrack("birthday", true);
    };

    document.getElementById("jump-bday-song-btn")?.addEventListener("click", openBirthdaySongRoom);
    document.getElementById("special-day-song-btn")?.addEventListener("click", openBirthdaySongRoom);

    const volSlider = document.getElementById("music-volume");
    const volLabel = document.getElementById("music-volume-val");
    if (volSlider) {
      volSlider.addEventListener("input", () => {
        const val = Number(volSlider.value);
        musicController.setVolume(val / 100);
        if (volLabel) volLabel.textContent = `${val}%`;
      });
    }
  }

  /* -------------------- Birthday Profile, IST Age & Live Countdown -------------------- */
  function getKolkataDateParts(nowDate = new Date()) {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: BIRTHDAY_CONFIG.timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hourCycle: "h23"
    });
    const parts = {};
    fmt.formatToParts(nowDate).forEach((p) => {
      if (p.type !== "literal") parts[p.type] = Number(p.value);
    });
    return parts;
  }

  function computeBirthdayState(nowDate = new Date()) {
    const ist = getKolkataDateParts(nowDate);
    const { year: dobY, month: dobM, day: dobD } = BIRTHDAY_CONFIG.dob;

    let age = ist.year - dobY;
    if (ist.month < dobM || (ist.month === dobM && ist.day < dobD)) {
      age -= 1;
    }

    const isBirthdayToday = ist.month === dobM && ist.day === dobD;
    let targetYear = ist.year;
    if (ist.month > dobM || (ist.month === dobM && ist.day > dobD)) {
      targetYear += 1;
    }

    // Exact midnight 00:00:00 in Asia/Kolkata (UTC+05:30)
    const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
    const targetUtcMs = Date.UTC(targetYear, dobM - 1, dobD, 0, 0, 0) - IST_OFFSET_MS;
    const diffMs = Math.max(0, targetUtcMs - nowDate.getTime());

    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    return { age, isBirthdayToday, targetYear, days, hours, minutes, seconds };
  }

  function initBirthdayProfileAndCountdown() {
    const ageEl = document.getElementById("sneha-age-display");
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minEl = document.getElementById("cd-minutes");
    const secEl = document.getElementById("cd-seconds");
    const boxesEl = document.getElementById("countdown-boxes");
    const todayBannerEl = document.getElementById("countdown-today-banner");
    const subtextEl = document.getElementById("countdown-subtext");
    const specialDayEl = document.getElementById("birthday-day-special");

    let specialCelebrated = false;

    function updateTick() {
      const state = computeBirthdayState(new Date());
      if (ageEl) ageEl.textContent = String(state.age);

      if (state.isBirthdayToday) {
        if (boxesEl) boxesEl.hidden = true;
        if (todayBannerEl) todayBannerEl.hidden = false;
        if (subtextEl) subtextEl.textContent = "IT'S MISS SNEHA'S BIRTHDAY TODAY!";
        if (specialDayEl) specialDayEl.hidden = false;

        if (!specialCelebrated) {
          specialCelebrated = true;
          launchConfetti(140);
          launchHeartBatch(30, true);
        }
      } else {
        if (boxesEl) boxesEl.hidden = false;
        if (todayBannerEl) todayBannerEl.hidden = true;
        if (specialDayEl) specialDayEl.hidden = true;
        if (subtextEl) {
          subtextEl.textContent = `Counting down to 23rd November ${state.targetYear} (Asia/Kolkata)`;
        }
        if (daysEl) daysEl.textContent = String(state.days).padStart(2, "0");
        if (hoursEl) hoursEl.textContent = String(state.hours).padStart(2, "0");
        if (minEl) minEl.textContent = String(state.minutes).padStart(2, "0");
        if (secEl) secEl.textContent = String(state.seconds).padStart(2, "0");
      }
    }

    updateTick();
    window.setInterval(updateTick, 1000);
  }

  /* -------------------- Section 2: Cat Gallery (10 Cats) -------------------- */
  const GALLERY_CATS = [
    {
      id: "angry",
      name: "Angry Cat",
      mood: "Tiny Grump",
      img: BIRTHDAY_CONFIG.catImages.angry,
      fallback: "😾",
      pitch: 420,
      message: "HMPH! Eat more cake immediately or I will knock a pen off the desk!"
    },
    {
      id: "sleepy",
      name: "Sleepy Cat",
      mood: "Nap Champion",
      img: BIRTHDAY_CONFIG.catImages.sleepy,
      fallback: "😴",
      pitch: 480,
      message: "Woke up from nap #14 just to say Happy Birthday... going back to sleep now zzz."
    },
    {
      id: "orange",
      name: "Orange Cat",
      mood: "1 Braincell Chaos",
      img: BIRTHDAY_CONFIG.catImages.orange,
      fallback: "🐈",
      pitch: 590,
      message: "It's my turn with the shared orange braincell and I used it to wish you a blast!"
    },
    {
      id: "black",
      name: "Black Cat",
      mood: "Lucky Charm",
      img: BIRTHDAY_CONFIG.catImages.black,
      fallback: "🐈‍⬛",
      pitch: 510,
      message: "Myth busted: crossing paths with me gives you 365 days of pure birthday luck!"
    },
    {
      id: "dancing",
      name: "Dancing Cat",
      mood: "Party Star",
      img: BIRTHDAY_CONFIG.catImages.dancing,
      fallback: "🥳",
      pitch: 660,
      message: "Zero rhythm, 100% enthusiasm! Let's dance all birthday night long!"
    },
    {
      id: "crying",
      name: "Crying Cat",
      mood: "Tears of Joy",
      img: BIRTHDAY_CONFIG.catImages.crying,
      fallback: "😿",
      pitch: 680,
      message: "I'm not crying, I'm just so emotional about how awesome of a friend you are!"
    },
    {
      id: "happy",
      name: "Happy Kitten",
      mood: "Pure Sunshine",
      img: BIRTHDAY_CONFIG.catImages.happy,
      fallback: "😸",
      pitch: 700,
      message: "Smiles, sparkles, and head bonks! Wishing you the brightest year ahead!"
    },
    {
      id: "dramatic",
      name: "Dramatic Cat",
      mood: "Royal Diva",
      img: BIRTHDAY_CONFIG.catImages.dramatic,
      fallback: "🙀",
      pitch: 740,
      message: "GASP! Bow down everyone, the Birthday Royalty has arrived!"
    },
    {
      id: "silly",
      name: "Silly Cat",
      mood: "Chief Blep",
      img: BIRTHDAY_CONFIG.catImages.silly,
      fallback: "😛",
      pitch: 620,
      message: "*mlem* Forgot my birthday speech so enjoy this majestic blep instead!"
    },
    {
      id: "tiny",
      name: "Tiny Kitten",
      mood: "Teacup Smol",
      img: BIRTHDAY_CONFIG.catImages.tiny,
      fallback: "🐾",
      pitch: 800,
      message: "I am only three sauces tall, sending you a gigantic pocket-sized hug!"
    }
  ];

  function initCatGallery() {
    const grid = document.getElementById("cat-gallery-grid");
    if (!grid) return;
    const frag = document.createDocumentFragment();

    GALLERY_CATS.forEach((cat) => {
      const card = document.createElement("div");
      card.className = "cat-card";
      card.setAttribute("role", "listitem");

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "cat-card-trigger";
      trigger.setAttribute("aria-expanded", "false");

      const frame = document.createElement("div");
      frame.className = "cat-art-frame";

      const img = document.createElement("img");
      img.src = cat.img;
      img.alt = `${cat.name} illustration`;
      img.width = 220;
      img.height = 200;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        const badge = document.createElement("span");
        badge.textContent = cat.fallback;
        badge.style.fontSize = "3.4rem";
        frame.replaceChildren(badge);
      });
      frame.appendChild(img);

      const title = document.createElement("h3");
      title.className = "cat-card-title";
      title.textContent = cat.name;

      const tag = document.createElement("span");
      tag.className = "cat-card-tag";
      tag.textContent = cat.mood;

      const msg = document.createElement("p");
      msg.className = "cat-card-message";
      msg.hidden = true;
      msg.textContent = cat.message;

      trigger.append(frame, title, tag);
      card.append(trigger, msg);

      trigger.addEventListener("click", () => {
        const isOpen = !msg.hidden;
        msg.hidden = isOpen;
        trigger.setAttribute("aria-expanded", String(!isOpen));
        playMeowSfx(cat.pitch);
        if (!isOpen) showCatToast(`${cat.name}: ${cat.message}`);
      });

      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  /* -------------------- Section 3: Send Me Hearts -------------------- */
  const heartStormLayer = document.getElementById("heart-storm-layer");
  let heartsTotal = 0;

  function launchHeartBatch(totalCount, includeKittens = true) {
    const countEl = document.getElementById("hearts-sent-count");
    heartsTotal += totalCount;
    if (countEl) countEl.textContent = String(heartsTotal);

    if (!heartStormLayer || prefersReducedMotion()) {
      showCatToast(`Sent ${totalCount} birthday hearts & paw hugs! 💗🐾`);
      return;
    }

    const icons = includeKittens
      ? ["💗", "💖", "💕", "🐾", "✨", "🐱", "🌸"]
      : ["💗", "💖", "💕", "🩷"];

    const batchSize = 25;
    const waves = Math.ceil(totalCount / batchSize);

    for (let w = 0; w < waves; w++) {
      const countInWave = Math.min(batchSize, totalCount - w * batchSize);
      window.setTimeout(() => {
        if (heartStormLayer.childElementCount > 180) return;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < countInWave; i++) {
          const el = document.createElement("span");
          el.className = "storm-particle";
          el.textContent = icons[(i + w) % icons.length];
          el.style.insetInlineStart = `${2 + Math.random() * 94}%`;
          el.style.setProperty("--p-size", `${1.05 + Math.random() * 1.1}rem`);
          el.style.setProperty("--p-dur", `${3.1 + Math.random() * 2.1}s`);
          el.style.setProperty("--p-delay", `${(Math.random() * 0.45).toFixed(2)}s`);
          el.style.setProperty("--drift", `${(Math.random() - 0.5) * 110}px`);
          el.style.setProperty("--spin", `${(Math.random() - 0.5) * 50}deg`);
          el.addEventListener("animationend", () => el.remove(), { once: true });
          frag.appendChild(el);
        }
        heartStormLayer.appendChild(frag);
      }, w * 220);
    }
  }

  function initHeartsSection() {
    document.getElementById("send-100-hearts-btn")?.addEventListener("click", () => {
      playChimeSfx([523.25, 659.25, 783.99]);
      launchHeartBatch(100, true);
      showCatToast("100 birthday hearts & kitties deployed! 💗🐱");
    });

    document.getElementById("more-hearts-btn")?.addEventListener("click", () => {
      playMeowSfx(680);
      launchHeartBatch(45, true);
      showCatToast("Even more hearts on the way! 💕🐾");
    });

    const unlimitedBtn = document.getElementById("unlimited-meows-btn");
    let unlimitedTimer = null;
    stopUnlimitedHearts = () => {
      if (unlimitedTimer) {
        window.clearInterval(unlimitedTimer);
        unlimitedTimer = null;
      }
      if (unlimitedBtn) {
        unlimitedBtn.setAttribute("aria-pressed", "false");
        unlimitedBtn.textContent = "Unlimited Meows 🐱✨";
      }
    };
    unlimitedBtn?.addEventListener("click", () => {
      const active = unlimitedBtn.getAttribute("aria-pressed") === "true";
      if (active) {
        stopUnlimitedHearts();
      } else {
        unlimitedBtn.setAttribute("aria-pressed", "true");
        unlimitedBtn.textContent = "Pause Unlimited Meows ⏸";
        playMeowSfx(640);
        launchHeartBatch(25, true);
        showCatToast("UNLIMITED MEOWS ACTIVATED! 🐱💗✨");
        unlimitedTimer = window.setInterval(() => {
          launchHeartBatch(14, true);
        }, 700);
      }
    });
  }

  /* -------------------- Section 4: Pet the Kitty + 3D Virtual Pet Bridge -------------------- */
  function syncActiveCatStage() {
    const api = window.MeowWorldCat3D;
    if (!api) return;
    if (activeWorld === "pet") {
      api.setActiveCatStageKey("pet");
    } else if (activeWorld === "music") {
      api.setActiveCatStageKey("music");
    } else if (!activeWorld) {
      api.setActiveCatStageKey("hero");
    } else {
      api.setActiveCatStageKey(null);
    }
  }

  window.MeowWorldCatBridge = { syncActiveStage: syncActiveCatStage };

  let petReactionHandler = () => {};

  function init3DBrownCatBridge() {
    const api = window.MeowWorldCat3D;
    if (!api) return;

    const heroHost = document.getElementById("hero-cat-stage");
    const petHost = document.getElementById("pet-cat-3d-stage");
    const musicHost = document.getElementById("music-cat-3d-stage");

    if (heroHost) {
      api.registerCatStage("hero", heroHost, {
        mode: "hero",
        onZoneTap: ({ bubbleText }) => {
          const hubSpeech = document.getElementById("hub-speech");
          if (hubSpeech) hubSpeech.textContent = bubbleText;
          showCatToast(bubbleText);
        }
      });
    }

    if (petHost) {
      api.registerCatStage("pet", petHost, {
        mode: "pet",
        lazy: true,
        onZoneTap: (info) => petReactionHandler(info)
      });
    }

    if (musicHost) {
      const musicStage = api.registerCatStage("music", musicHost, {
        mode: "music",
        lazy: true,
        onZoneTap: ({ bubbleText }) => showCatToast(bubbleText)
      });
      if (musicStage) {
        musicStage.setDancing(musicController.isPlaying());
      }
    }

    const activeTheme = document.documentElement.dataset.theme || "pink-kitty";
    api.updateAllCatThemes(activeTheme);
    syncActiveCatStage();

    // Pre-fetch real cat MP3/WAV bytes cleanly in background (zero autoplay)
    window.addEventListener("pointerdown", () => api.catAudio.preloadClips(), { once: true, passive: true });
  }

  function initPetKitty() {
    const kittyStage = document.getElementById("pet-kitty-btn");
    const actionBtn = document.getElementById("pet-action-btn");
    const reactionBox = document.getElementById("pet-reaction-msg");
    const speechBubble = document.getElementById("pet-speech-bubble");
    const countEl = document.getElementById("pet-count");
    const miniHearts = document.getElementById("pet-mini-hearts");
    if (!kittyStage) return;

    const ZONE_STATUS = {
      head: "Purrrrr~ That hit the exact spot behind my ears! 😻",
      ears: "Ooh ear scratches! My purr engine is at 5000 RPM! 🐾",
      nose: "Boop! *funny sneeze* That tickled my nose! 😹",
      belly: "That tickles! Belly rubs unlocked unlimited giggles! 🤗",
      paw: "Meowww! High-paw, Miss Sneha! Soft pink toe beans! 🐾",
      tail: "Hey! My fluffy tail is ticklish! Swish swish~ 🐱"
    };

    let pets = 0;
    let moodTimer = null;

    function spawnMiniHearts(count = 4, emojiPool = ["💗", "🐾"]) {
      if (!miniHearts || prefersReducedMotion()) return;
      for (let i = 0; i < count; i++) {
        const h = document.createElement("span");
        h.className = "mini-heart";
        h.textContent = emojiPool[i % emojiPool.length];
        const side = i % 2 === 0 ? -1 : 1;
        const startX = side * (28 + Math.random() * 14);
        h.style.insetInlineStart = `${50 + startX}%`;
        h.style.insetBlockStart = `${22 + Math.random() * 24}%`;
        h.style.setProperty("--hx", `${side * (18 + Math.random() * 28)}px`);
        miniHearts.appendChild(h);
        h.addEventListener("animationend", () => h.remove(), { once: true });
      }
    }

    petReactionHandler = ({ zone = "head", bubbleText } = {}) => {
      pets += 1;
      if (countEl) countEl.textContent = String(pets);

      kittyStage.dataset.mood = zone;
      kittyStage.classList.remove("is-purring");
      void kittyStage.offsetWidth;
      kittyStage.classList.add("is-purring");

      const bubble = bubbleText || "Purrrrr!";
      if (speechBubble) speechBubble.textContent = `"${bubble}"`;
      if (reactionBox) reactionBox.textContent = `"${ZONE_STATUS[zone] || ZONE_STATUS.head}"`;

      spawnMiniHearts(zone === "head" || zone === "belly" ? 6 : 4, zone === "nose" ? ["😹", "✨"] : ["💗", "🐾"]);

      window.clearTimeout(moodTimer);
      moodTimer = window.setTimeout(() => {
        kittyStage.dataset.mood = "normal";
        kittyStage.classList.remove("is-purring");
      }, 1550);
    };

    function triggerZone(zone = "head") {
      const petStage = window.MeowWorldCat3D?.getCatStage("pet");
      if (petStage) {
        petStage.triggerReaction(zone);
      } else {
        playMeowSfx(550 + (pets % 4) * 55);
        petReactionHandler({ zone, bubbleText: "Purrrrr!" });
      }
    }

    actionBtn?.addEventListener("click", () => triggerZone("head"));

    document.querySelectorAll("[data-pet-zone]").forEach((btn) => {
      btn.addEventListener("click", () => triggerZone(btn.dataset.petZone || "head"));
    });

    document.querySelectorAll("[data-cat-mute-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const audio = window.MeowWorldCat3D?.catAudio;
        if (!audio) return;
        const muted = audio.toggleMute();
        showCatToast(muted ? "Cat sounds muted 🔇" : "Cat sounds enabled 🔊");
      });
    });

    if (window.MeowWorldCat3D) {
      init3DBrownCatBridge();
    } else {
      window.addEventListener("meow-cat-3d-ready", init3DBrownCatBridge, { once: true });
      // Graceful static fallback if ES module fails to load (e.g. file://)
      window.setTimeout(() => {
        if (window.MeowWorldCat3D) return;
        ["hero-cat-stage", "pet-cat-3d-stage", "music-cat-3d-stage"].forEach((id) => {
          const host = document.getElementById(id);
          if (!host || host.childElementCount > 0) return;
          const img = document.createElement("img");
          img.src = BIRTHDAY_CONFIG.catImages.happy;
          img.alt = "Adorable birthday cat welcoming Miss Sneha";
          img.className = "cat-fallback-svg";
          host.appendChild(img);
        });
      }, 2000);
    }
  }

  /* -------------------- Section 5: Cat Meme Corner -------------------- */
  const CAT_MEMES = [
    {
      caption: "Me when someone says study.",
      img: BIRTHDAY_CONFIG.catImages.memes.study,
      bonus: "Error 404: Motivation not found. Only naps available."
    },
    {
      caption: "My brain at 3 AM.",
      img: BIRTHDAY_CONFIG.catImages.memes.threeAm,
      bonus: "Time to sprint across the hallway for literally no reason!"
    },
    {
      caption: "I need 18 hours of sleep.",
      img: BIRTHDAY_CONFIG.catImages.memes.sleep18,
      bonus: "And another 6 hours to recover from waking up."
    },
    {
      caption: "Professional overthinker cat.",
      img: BIRTHDAY_CONFIG.catImages.memes.overthinker,
      bonus: "Analyzing that one text from 2021 with full scholarly focus."
    },
    {
      caption: "Zero thoughts, only meow.",
      img: BIRTHDAY_CONFIG.catImages.memes.zeroThoughts,
      bonus: "Head empty. Just vibes, snacks, and birthday cake."
    }
  ];

  function initMemeCorner() {
    const grid = document.getElementById("memes-grid");
    if (!grid) return;
    const frag = document.createDocumentFragment();

    CAT_MEMES.forEach((m) => {
      const card = document.createElement("article");
      card.className = "meme-card";

      const img = document.createElement("img");
      img.src = m.img;
      img.alt = m.caption;
      img.className = "meme-img";
      img.width = 240;
      img.height = 190;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        const span = document.createElement("span");
        span.textContent = "😹🐱";
        span.style.fontSize = "3rem";
        img.replaceWith(span);
      });

      const cap = document.createElement("h3");
      cap.className = "meme-caption";
      cap.textContent = m.caption;

      const bonus = document.createElement("p");
      bonus.className = "meme-bonus";
      bonus.textContent = m.bonus;

      let laughs = 0;
      const reactBtn = document.createElement("button");
      reactBtn.type = "button";
      reactBtn.className = "meme-react-btn";
      reactBtn.textContent = "😂 So True! (0)";
      reactBtn.addEventListener("click", () => {
        laughs += 1;
        reactBtn.textContent = `😂 So True! (${laughs})`;
        playMeowSfx(620 + (laughs % 3) * 60);
      });

      card.append(img, cap, bonus, reactBtn);
      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  /* -------------------- Confetti Canvas -------------------- */
  const confettiCanvas = document.getElementById("confetti-canvas");
  let confettiParticles = [];
  let confettiRaf = null;

  function launchConfetti(amount = 110) {
    if (!confettiCanvas || prefersReducedMotion()) return;
    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;

    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const palette = ["#ff6ca6", "#ffd166", "#7bdff2", "#b388ff", "#ff9ebb", "#98f5e1"];

    for (let i = 0; i < amount; i++) {
      confettiParticles.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.42,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 11 - 4,
        size: 6 + Math.random() * 6,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }

    if (confettiRaf) return;

    const tick = () => {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiParticles = confettiParticles.filter((p) => p.life > 0.02 && p.y < confettiCanvas.height + 30);

      for (const p of confettiParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.life -= 0.008;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }

      if (confettiParticles.length > 0) {
        confettiRaf = window.requestAnimationFrame(tick);
      } else {
        confettiRaf = null;
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    };

    confettiRaf = window.requestAnimationFrame(tick);
  }

  /* -------------------- Section 6: Birthday Cake Zone -------------------- */
  function initCakeZone() {
    const candles = Array.from(document.querySelectorAll(".candle"));
    const wishBtn = document.getElementById("make-wish-btn");
    const relightBtn = document.getElementById("relight-cake-btn");
    const wishMsg = document.getElementById("wish-celebration-msg");
    if (!candles.length || !wishBtn || !relightBtn || !wishMsg) return;

    function checkAllBlownOut() {
      const anyLit = candles.some((c) => c.dataset.candleLit === "true");
      if (!anyLit) {
        wishMsg.hidden = false;
        relightBtn.hidden = false;
        wishBtn.hidden = true;
        launchConfetti(140);
        launchHeartBatch(20, true);
        playChimeSfx([523.25, 659.25, 783.99, 1046.5]);
        showCatToast(`Happy Birthday, ${friendName}! Make the biggest wish! 🎉🎂`);
      }
    }

    candles.forEach((candle) => {
      candle.addEventListener("click", () => {
        if (candle.dataset.candleLit === "false") return;
        candle.dataset.candleLit = "false";
        playMeowSfx(700);
        checkAllBlownOut();
      });
    });

    wishBtn.addEventListener("click", () => {
      candles.forEach((c) => {
        c.dataset.candleLit = "false";
      });
      checkAllBlownOut();
    });

    relightBtn.addEventListener("click", () => {
      candles.forEach((c) => {
        c.dataset.candleLit = "true";
      });
      wishMsg.hidden = true;
      relightBtn.hidden = true;
      wishBtn.hidden = false;
      showCatToast("Candles relit! Ready for another wish! 🕯️✨");
    });
  }

  /* -------------------- Section 7: Cat Mini Game (30s) -------------------- */
  function initMiniGame() {
    const arena = document.getElementById("game-arena");
    const startOverlay = document.getElementById("game-start-overlay");
    const overOverlay = document.getElementById("game-over-overlay");
    const scoreEl = document.getElementById("game-score");
    const timerEl = document.getElementById("game-timer");
    const bestEl = document.getElementById("game-best");
    const finalScoreEl = document.getElementById("game-final-score");
    const rankEl = document.getElementById("game-funny-rank");
    if (!arena || !startOverlay || !overOverlay) return;

    let score = 0;
    let timeLeft = 30;
    let bestScore = 0;
    let countdownId = null;
    let spawnId = null;
    let running = false;

    try {
      bestScore = Number(window.localStorage.getItem("meow-game-best") || "0");
    } catch {
      bestScore = 0;
    }
    if (bestEl) bestEl.textContent = String(bestScore);

    function clearTargets() {
      arena.querySelectorAll(".game-target").forEach((t) => t.remove());
    }

    function getRankMessage(pts) {
      if (pts >= 28) return "SUPREME CAT WHISPERER! The Cat Council bows before your reflexes! 👑🐱";
      if (pts >= 18) return "PRO KITTEN CATCHER! No floating paw stands a chance against you! 🐾✨";
      if (pts >= 10) return "CERTIFIED KITTY FRIEND! Very respectable boop-per-minute energy! 😸";
      return "COZY CAT NAPPER! You relaxed instead of rushing — honestly, cats respect that! 😴";
    }

    function endGame() {
      running = false;
      window.clearInterval(countdownId);
      window.clearInterval(spawnId);
      clearTargets();

      if (score > bestScore) {
        bestScore = score;
        if (bestEl) bestEl.textContent = String(bestScore);
        try {
          window.localStorage.setItem("meow-game-best", String(bestScore));
        } catch {
          // Ignore storage error
        }
      }

      if (finalScoreEl) finalScoreEl.textContent = `You caught ${score} kitties & paws!`;
      if (rankEl) rankEl.textContent = getRankMessage(score);
      overOverlay.hidden = false;
      launchConfetti(90);
      playChimeSfx([523.25, 659.25, 783.99, 1046.5]);
    }

    function spawnTarget() {
      if (!running) return;
      if (arena.querySelectorAll(".game-target").length >= 5) return;

      const icons = ["🐱", "🐾", "😺", "🐈", "😻", "🧶"];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "game-target";
      btn.textContent = icons[Math.floor(Math.random() * icons.length)];
      btn.setAttribute("aria-label", "Catch kitty or paw");
      btn.style.insetInlineStart = `${12 + Math.random() * 76}%`;
      btn.style.insetBlockStart = `${16 + Math.random() * 68}%`;

      const removeTimer = window.setTimeout(() => btn.remove(), 1450);
      let caught = false;
      const catchTarget = (e) => {
        if (e.type === "pointerdown") e.preventDefault();
        if (!running || caught) return;
        caught = true;
        window.clearTimeout(removeTimer);
        score += 1;
        if (scoreEl) scoreEl.textContent = String(score);
        playMeowSfx(620 + (score % 5) * 45);
        btn.remove();
      };

      btn.addEventListener("pointerdown", catchTarget);
      btn.addEventListener("click", catchTarget);

      arena.appendChild(btn);
    }

    function startGame() {
      running = true;
      score = 0;
      timeLeft = 30;
      if (scoreEl) scoreEl.textContent = "0";
      if (timerEl) timerEl.textContent = "30";
      startOverlay.hidden = true;
      overOverlay.hidden = true;
      clearTargets();
      window.clearInterval(countdownId);
      window.clearInterval(spawnId);

      spawnTarget();
      spawnId = window.setInterval(spawnTarget, 620);
      countdownId = window.setInterval(() => {
        timeLeft -= 1;
        if (timerEl) timerEl.textContent = String(timeLeft);
        if (timeLeft <= 0) endGame();
      }, 1000);
    }

    stopGameIfLeaving = () => {
      if (!running) return;
      running = false;
      window.clearInterval(countdownId);
      window.clearInterval(spawnId);
      clearTargets();
      startOverlay.hidden = false;
    };

    document.getElementById("game-start-btn")?.addEventListener("click", startGame);
    document.getElementById("game-restart-btn")?.addEventListener("click", startGame);
    document.getElementById("game-reset-inline-btn")?.addEventListener("click", startGame);
  }

  /* -------------------- Section 9: Secret Birthday Letter -------------------- */
  function initSecretLetter() {
    const box = document.getElementById("envelope-trigger");
    const toggleBtn = document.getElementById("toggle-letter-btn");
    const letter = document.getElementById("secret-letter-card");
    const hint = document.getElementById("letter-hint-text");
    if (!box || !toggleBtn || !letter) return;

    function toggleEnvelope() {
      const isOpen = box.dataset.open === "true";
      const next = !isOpen;
      box.dataset.open = String(next);
      box.setAttribute("aria-expanded", String(next));
      toggleBtn.setAttribute("aria-expanded", String(next));
      letter.setAttribute("aria-hidden", String(!next));

      if (next) {
        toggleBtn.innerHTML = '<span>Fold Envelope Back 🔒</span>';
        if (hint) hint.textContent = "Unlocked with pure friendship magic! 💗🐱";
        playChimeSfx([587.33, 739.99, 880.0, 1174.66]);
        launchHeartBatch(25, true);
        launchConfetti(70);
        showCatToast(`Secret letter unlocked for ${friendName}! 💌🐾`);
      } else {
        toggleBtn.innerHTML = '<span>Unlock &amp; Open Envelope 💌</span>';
        if (hint) hint.textContent = "Tap the locked envelope below to unlock and read your birthday note from Siddharth!";
      }
    }

    box.addEventListener("click", toggleEnvelope);
    toggleBtn.addEventListener("click", toggleEnvelope);
  }

  /* -------------------- Desktop + Phone Touch Paw-Print Trail & Tap Bursts -------------------- */
  function initCursorPawTrail() {
    const trailLayer = document.getElementById("paw-trail-layer");
    if (!trailLayer) return;

    let lastTime = 0;
    let lastX = 0;
    let lastY = 0;
    let stepLeft = true;

    function spawnPawMark(x, y, icon = "🐾", rotDeg = 0, className = "cursor-paw") {
      if (trailLayer.childElementCount > 45) return;
      const paw = document.createElement("span");
      paw.className = className;
      paw.textContent = icon;
      paw.style.left = `${x}px`;
      paw.style.top = `${y}px`;
      paw.style.setProperty("--paw-rot", `${rotDeg}deg`);
      trailLayer.appendChild(paw);
      paw.addEventListener("animationend", () => paw.remove(), { once: true });
    }

    // Works seamlessly for BOTH mouse cursor hover AND phone finger slides!
    window.addEventListener(
      "pointermove",
      (event) => {
        if (prefersReducedMotion()) return;
        const now = performance.now();
        const dist = Math.hypot(event.clientX - lastX, event.clientY - lastY);
        const minStep = event.pointerType === "touch" ? 24 : 30;
        if (now - lastTime < 85 || dist < minStep) return;

        lastTime = now;
        lastX = event.clientX;
        lastY = event.clientY;
        stepLeft = !stepLeft;

        spawnPawMark(
          event.clientX + (stepLeft ? -6 : 6),
          event.clientY,
          "🐾",
          stepLeft ? -16 : 16,
          "cursor-paw"
        );
      },
      { passive: true }
    );

    // Phone & touch tap burst: every tap drops cute paw prints + mini heart around finger
    window.addEventListener(
      "pointerdown",
      (event) => {
        if (prefersReducedMotion()) return;
        if (event.target?.tagName === "INPUT") return;
        lastX = event.clientX;
        lastY = event.clientY;

        const isTouch = event.pointerType === "touch" || event.pointerType === "pen";
        const offsets = isTouch
          ? [
              { dx: -14, dy: -12, icon: "🐾", rot: -18 },
              { dx: 16, dy: -10, icon: "🐾", rot: 20 },
              { dx: 0, dy: -22, icon: "💗", rot: 0 }
            ]
          : [{ dx: 0, dy: -8, icon: "🐾", rot: stepLeft ? -14 : 14 }];

        offsets.forEach((o) => {
          spawnPawMark(event.clientX + o.dx, event.clientY + o.dy, o.icon, o.rot, "tap-paw-spark");
        });
      },
      { passive: true }
    );
  }

  /* -------------------- Image Fallback Helper -------------------- */
  function initImageFallbacks() {
    document.querySelectorAll("img[data-fallback-emoji]").forEach((img) => {
      img.addEventListener("error", () => {
        const span = document.createElement("span");
        span.textContent = img.dataset.fallbackEmoji || "🐱";
        span.style.fontSize = "3rem";
        img.replaceWith(span);
      });
    });
  }

  /* -------------------- Boot -------------------- */
  hydratePersonalization();
  initBirthdayProfileAndCountdown();
  initThemes();
  initNavigation();
  initMusicRoom();
  initCatGallery();
  initHeartsSection();
  initPetKitty();
  initMemeCorner();
  initCakeZone();
  initMiniGame();
  initSecretLetter();
  initCursorPawTrail();
  initImageFallbacks();

  reducedMotionQuery.addEventListener("change", buildAmbientParticles);
})();
