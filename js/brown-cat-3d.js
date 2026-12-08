import * as THREE from "three";
import { GLTFLoader } from "./vendor/three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "./vendor/three/examples/jsm/utils/SkeletonUtils.js";

/* ==========================================================================
   Original 3D Brown Cat Engine (Talking-Pet Style) + Natural Audio + Fallback
   - Uses assets/models/brown-cat.glb with procedural fur & emerald iris maps
   - Cat always remains chocolate-brown / ginger-brown across all 8 themes;
     only scene lighting, rim glow, and ground aura adapt to the active theme.
   ========================================================================== */

const MODEL_URL = "assets/models/brown-cat.glb";

const THEME_LIGHTING = {
  "pink-kitty": {
    ambientSky: 0xffeef6,
    ambientGround: 0xffd1e6,
    keyColor: 0xfff8f2,
    rimColor: 0xff86bc,
    rimIntensity: 1.5,
    fillIntensity: 0.72,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(255, 130, 184, 0.36), rgba(255, 224, 239, 0.14) 56%, transparent 74%)"
  },
  "lavender-dream": {
    ambientSky: 0xf1e8ff,
    ambientGround: 0xd9c6ff,
    keyColor: 0xfff9ff,
    rimColor: 0xa78bfa,
    rimIntensity: 1.55,
    fillIntensity: 0.72,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(167, 139, 250, 0.36), rgba(228, 216, 255, 0.14) 56%, transparent 74%)"
  },
  "orange-cat": {
    ambientSky: 0xfff2e2,
    ambientGround: 0xffd8b2,
    keyColor: 0xfffaf0,
    rimColor: 0xff9a44,
    rimIntensity: 1.5,
    fillIntensity: 0.72,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(255, 154, 68, 0.34), rgba(255, 224, 194, 0.14) 56%, transparent 74%)"
  },
  "black-cat": {
    ambientSky: 0xd9d2f2,
    ambientGround: 0x8778b3,
    keyColor: 0xf8f6ff,
    rimColor: 0xc084fc,
    rimIntensity: 1.95,
    fillIntensity: 0.88,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(192, 132, 252, 0.38), rgba(148, 163, 184, 0.14) 58%, transparent 76%)"
  },
  "strawberry-cat": {
    ambientSky: 0xffe8ee,
    ambientGround: 0xffc6d4,
    keyColor: 0xfff8f9,
    rimColor: 0xfb5682,
    rimIntensity: 1.5,
    fillIntensity: 0.72,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(251, 86, 130, 0.34), rgba(255, 214, 223, 0.14) 56%, transparent 74%)"
  },
  "pastel-rainbow": {
    ambientSky: 0xfef5ff,
    ambientGround: 0xd4f7eb,
    keyColor: 0xffffff,
    rimColor: 0x6ee7b7,
    rimIntensity: 1.5,
    fillIntensity: 0.74,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(110, 231, 183, 0.30), rgba(255, 196, 225, 0.20) 56%, transparent 74%)"
  },
  "cloudy-sky": {
    ambientSky: 0xe6f4ff,
    ambientGround: 0xbde0fe,
    keyColor: 0xffffff,
    rimColor: 0x60a5fa,
    rimIntensity: 1.5,
    fillIntensity: 0.74,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(96, 165, 250, 0.34), rgba(212, 236, 255, 0.14) 56%, transparent 74%)"
  },
  "midnight-cat": {
    ambientSky: 0xd1dffb,
    ambientGround: 0x647db8,
    keyColor: 0xf8fafc,
    rimColor: 0xfbbf24,
    rimIntensity: 1.9,
    fillIntensity: 0.88,
    auraCss: "radial-gradient(circle at 50% 62%, rgba(251, 191, 36, 0.32), rgba(147, 197, 253, 0.18) 58%, transparent 76%)"
  }
};

export const ZONE_REACTIONS = {
  head: {
    mood: "purr",
    sound: "purr",
    bubbles: [
      "Purrrrr! That feels so cozy!",
      "More pets please!",
      "Hey, Miss Sneha! Best head pats ever!",
      "Purrrrr!"
    ]
  },
  ears: {
    mood: "ear-wiggle",
    sound: "trill",
    bubbles: [
      "Purrrrr! Right behind my ears!",
      "Meowww! Ear scratches unlocked!",
      "More pets please!"
    ]
  },
  nose: {
    mood: "boop",
    sound: "boop",
    bubbles: [
      "Boop! That tickles my nose!",
      "Mrrp! Hey, Miss Sneha!",
      "Hehe! Surprise nose boop!"
    ]
  },
  belly: {
    mood: "tickle",
    sound: "giggle",
    bubbles: [
      "That tickles!",
      "Hehe, stooop! Fluffy belly alert!",
      "Meowww! Belly tickle champion!"
    ]
  },
  paw: {
    mood: "wave",
    sound: "meow",
    bubbles: [
      "Meowww! High-paw, Miss Sneha!",
      "Hey, Miss Sneha! Paw bump!",
      "Soft pink toe beans say hi!"
    ]
  },
  tail: {
    mood: "tail-swish",
    sound: "trill",
    bubbles: [
      "Hey! My fluffy tail is ticklish!",
      "Meowww! Catch the tail if you can!",
      "That tickles!"
    ]
  },
  welcome: {
    mood: "wave",
    sound: "meow",
    bubbles: [
      "Hey, Miss Sneha! Happy Birthday!",
      "Meowww! Tap my head, nose, belly, or paws!",
      "Purrrrr! So happy you're here!"
    ]
  }
};

/* -------------------- Real Cat Audio Engine (No Autoplay) --------------------
   Uses the user's uploaded cat voice clips (cat-voice-1.wav, cat-voice-2.wav)
   alongside real purr/meow recordings (cat-purr.wav, meow-pleading.wav).
   -------------------------------------------------------------------------- */
const REAL_CAT_CLIPS = {
  sweet: "assets/audio/cat-voice-1.wav",
  playful: "assets/audio/cat-voice-2.wav",
  pleading: "assets/audio/meow-pleading.wav",
  purr: "assets/audio/cat-purr.wav"
};

class CatAudioEngine {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.noiseBuffer = null;
    this.activePurrStop = null;
    this.buffers = new Map();
    this.rawBytes = new Map();
    this.preloadPromise = null;
    this.activeStops = new Set();
    this.meowIdx = 0;
  }

  isMuted() {
    return this.muted;
  }

  stopAllActive() {
    if (this.activePurrStop) this.activePurrStop();
    this.activeStops.forEach((fn) => fn());
    this.activeStops.clear();
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.muted) {
      this.stopAllActive();
    }
    document.querySelectorAll("[data-cat-mute-btn]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(this.muted));
      const icon = btn.querySelector("[data-mute-icon]");
      const label = btn.querySelector("[data-mute-label]");
      if (icon) icon.textContent = this.muted ? "🔇" : "🔊";
      if (label) label.textContent = this.muted ? "Unmute Cat" : "Mute Cat";
    });
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  preloadClips() {
    if (this.preloadPromise) return this.preloadPromise;
    this.preloadPromise = Promise.all(
      Object.entries(REAL_CAT_CLIPS).map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          this.rawBytes.set(key, arr);
        } catch {
          // Ignore network errors cleanly; fallback synthesis remains available
        }
      })
    );
    return this.preloadPromise;
  }

  ensureCtx() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const len = Math.floor(this.ctx.sampleRate * 0.6);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.04 * white) / 1.04;
        ch[i] = lastOut * 2.5;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  async getDecodedBuffer(key) {
    if (this.buffers.has(key)) return this.buffers.get(key);
    const ctx = this.ensureCtx();
    if (!ctx) return null;
    try {
      let arr = this.rawBytes.get(key);
      if (!arr) {
        const url = REAL_CAT_CLIPS[key];
        if (!url) return null;
        const res = await fetch(url);
        if (!res.ok) return null;
        arr = await res.arrayBuffer();
        this.rawBytes.set(key, arr);
      }
      // Clone because decodeAudioData detaches the passed ArrayBuffer
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      this.buffers.set(key, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  async playRealClip(key, { rate = 1.0, volume = 0.85, maxDuration = 2.4 } = {}) {
    if (this.muted) return false;
    const ctx = this.ensureCtx();

    if (ctx) {
      const buf = await this.getDecodedBuffer(key);
      if (buf && !this.muted) {
        try {
          const src = ctx.createBufferSource();
          const gain = ctx.createGain();
          src.buffer = buf;
          src.playbackRate.value = rate;

          const playLen = Math.min(buf.duration / Math.max(0.5, rate), maxDuration);
          const now = ctx.currentTime;
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(volume, now + 0.025);
          gain.gain.setValueAtTime(volume, Math.max(now + 0.035, now + playLen - 0.1));
          gain.gain.exponentialRampToValueAtTime(0.001, now + playLen);

          src.connect(gain);
          gain.connect(ctx.destination);

          const stopFn = () => {
            try {
              src.stop();
            } catch {
              // Already stopped
            }
            this.activeStops.delete(stopFn);
          };
          this.activeStops.add(stopFn);
          src.onended = () => this.activeStops.delete(stopFn);

          src.start(now);
          src.stop(now + playLen + 0.02);
          return true;
        } catch {
          // Fall through to HTMLAudioElement
        }
      }
    }

    try {
      const url = REAL_CAT_CLIPS[key];
      if (!url || this.muted) return false;
      const el = new Audio(url);
      el.volume = Math.min(1, Math.max(0, volume));
      el.playbackRate = rate;
      const stopEl = () => {
        el.pause();
        this.activeStops.delete(stopEl);
      };
      this.activeStops.add(stopEl);
      el.addEventListener("ended", () => this.activeStops.delete(stopEl), { once: true });
      await el.play();
      return true;
    } catch {
      return false;
    }
  }

  playFormantMeow({ fStart = 440, fPeak = 760, fEnd = 370, dur = 0.44, gainPeak = 0.13 } = {}) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();

    const formant1 = ctx.createBiquadFilter();
    const formant2 = ctx.createBiquadFilter();
    const amp1 = ctx.createGain();
    const amp2 = ctx.createGain();
    const master = ctx.createGain();

    osc1.type = "sawtooth";
    osc2.type = "triangle";

    osc1.frequency.setValueAtTime(fStart, now);
    osc1.frequency.exponentialRampToValueAtTime(fPeak, now + dur * 0.34);
    osc1.frequency.exponentialRampToValueAtTime(fEnd, now + dur);

    osc2.frequency.setValueAtTime(fStart * 2.0, now);
    osc2.frequency.exponentialRampToValueAtTime(fPeak * 2.0, now + dur * 0.34);
    osc2.frequency.exponentialRampToValueAtTime(fEnd * 2.0, now + dur);

    vib.type = "sine";
    vib.frequency.setValueAtTime(6.2, now);
    vibGain.gain.setValueAtTime(7.5, now);
    vib.connect(vibGain);
    vibGain.connect(osc1.frequency);

    formant1.type = "bandpass";
    formant1.Q.value = 3.6;
    formant1.frequency.setValueAtTime(520, now);
    formant1.frequency.exponentialRampToValueAtTime(1320, now + dur * 0.36);
    formant1.frequency.exponentialRampToValueAtTime(490, now + dur);

    formant2.type = "bandpass";
    formant2.Q.value = 4.4;
    formant2.frequency.setValueAtTime(1600, now);
    formant2.frequency.exponentialRampToValueAtTime(2480, now + dur * 0.34);
    formant2.frequency.exponentialRampToValueAtTime(1350, now + dur);

    amp1.gain.value = 0.85;
    amp2.gain.value = 0.32;

    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(gainPeak, now + 0.055);
    master.gain.exponentialRampToValueAtTime(gainPeak * 0.72, now + dur * 0.56);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(formant1);
    osc2.connect(formant1);
    osc1.connect(formant2);
    formant1.connect(amp1);
    formant2.connect(amp2);
    amp1.connect(master);
    amp2.connect(master);

    if (this.noiseBuffer) {
      const breath = ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      const breathFilter = ctx.createBiquadFilter();
      breathFilter.type = "bandpass";
      breathFilter.frequency.value = 1800;
      breathFilter.Q.value = 1.4;
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.0001, now);
      breathGain.gain.linearRampToValueAtTime(0.018, now + 0.04);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(dur, 0.25));
      breath.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(master);
      breath.start(now);
      breath.stop(now + dur + 0.03);
    }

    master.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    vib.start(now);
    osc1.stop(now + dur + 0.03);
    osc2.stop(now + dur + 0.03);
    vib.stop(now + dur + 0.03);
  }

  async playMeowByPitch(pitch = 580) {
    if (this.muted) return;
    const keys = ["sweet", "playful", "pleading"];
    const key = keys[this.meowIdx % keys.length];
    this.meowIdx += 1;
    const rate = THREE.MathUtils.clamp((Number(pitch) || 580) / 600, 0.88, 1.18);
    const ok = await this.playRealClip(key, { rate, volume: 0.76, maxDuration: 1.5 });
    if (!ok) {
      const base = THREE.MathUtils.clamp(Number(pitch) || 560, 360, 920);
      this.playFormantMeow({
        fStart: base * 0.78,
        fPeak: base * 1.32,
        fEnd: base * 0.66,
        dur: 0.34,
        gainPeak: 0.11
      });
    }
  }

  playPurr(duration = 1.55) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (this.activePurrStop) this.activePurrStop();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const master = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(25.5, now);
    sub.type = "triangle";
    sub.frequency.setValueAtTime(51, now);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(1.65, now);
    lfoGain.gain.value = 0.048;

    filter.type = "lowpass";
    filter.frequency.value = 185;
    filter.Q.value = 1.8;

    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.105, now + 0.18);
    master.gain.setValueAtTime(0.095, now + duration - 0.3);
    master.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    osc.start(now);
    sub.start(now);
    lfo.start(now);

    const stop = () => {
      try {
        osc.stop();
        sub.stop();
        lfo.stop();
      } catch {
        // Already stopped
      }
      if (this.activePurrStop === stop) this.activePurrStop = null;
    };

    this.activePurrStop = stop;
    osc.stop(now + duration + 0.04);
    sub.stop(now + duration + 0.04);
    lfo.stop(now + duration + 0.04);
  }

  async playReaction(type = "meow") {
    if (this.muted) return;
    if (type === "purr") {
      const ok = await this.playRealClip("purr", { rate: 1.0, volume: 0.92, maxDuration: 2.0 });
      window.setTimeout(async () => {
        if (!this.muted) {
          await this.playRealClip("sweet", { rate: 1.04, volume: 0.48, maxDuration: 1.15 });
        }
      }, 240);
      if (!ok) this.playPurr(1.6);
      return;
    }
    if (type === "boop") {
      const ok = await this.playRealClip("playful", { rate: 1.14, volume: 0.84, maxDuration: 0.9 });
      if (!ok) this.playFormantMeow({ fStart: 560, fPeak: 940, fEnd: 510, dur: 0.19, gainPeak: 0.13 });
      return;
    }
    if (type === "trill") {
      const ok = await this.playRealClip("pleading", { rate: 1.06, volume: 0.82, maxDuration: 1.45 });
      if (!ok) {
        this.playFormantMeow({ fStart: 450, fPeak: 820, fEnd: 650, dur: 0.26, gainPeak: 0.115 });
        window.setTimeout(() => {
          if (!this.muted) this.playPurr(0.95);
        }, 170);
      }
      return;
    }
    if (type === "giggle") {
      const ok = await this.playRealClip("sweet", { rate: 1.15, volume: 0.84, maxDuration: 1.15 });
      if (!ok) {
        this.playFormantMeow({ fStart: 520, fPeak: 880, fEnd: 600, dur: 0.17, gainPeak: 0.11 });
        window.setTimeout(() => {
          if (!this.muted) {
            this.playFormantMeow({ fStart: 580, fPeak: 950, fEnd: 520, dur: 0.21, gainPeak: 0.115 });
          }
        }, 160);
      }
      return;
    }
    const keys = ["sweet", "playful", "pleading"];
    const key = keys[this.meowIdx % keys.length];
    this.meowIdx += 1;
    const ok = await this.playRealClip(key, { rate: 1.0, volume: 0.82, maxDuration: 1.5 });
    if (!ok) this.playFormantMeow();
  }
}

export const catAudio = new CatAudioEngine();

/* -------------------- Procedural Fur & Emerald Iris Textures -------------------- */
let sharedTextures = null;

function getSharedTextures() {
  if (sharedTextures) return sharedTextures;

  // Warm chocolate-ginger fur texture
  const furCanvas = document.createElement("canvas");
  furCanvas.width = 256;
  furCanvas.height = 256;
  const fctx = furCanvas.getContext("2d");
  const grad = fctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#8a502d");
  grad.addColorStop(0.5, "#784223");
  grad.addColorStop(1, "#6b391d");
  fctx.fillStyle = grad;
  fctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const len = 5 + Math.random() * 9;
    const shade = Math.random();
    fctx.strokeStyle =
      shade > 0.68
        ? "rgba(184, 114, 68, 0.30)"
        : shade > 0.3
          ? "rgba(102, 54, 28, 0.28)"
          : "rgba(62, 30, 14, 0.24)";
    fctx.lineWidth = 1.05;
    fctx.beginPath();
    fctx.moveTo(x, y);
    fctx.lineTo(x + (Math.random() - 0.5) * 2.2, y + len);
    fctx.stroke();
  }

  // Soft fur bump map
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bctx = bumpCanvas.getContext("2d");
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 94 + Math.floor(Math.random() * 94);
    bctx.strokeStyle = `rgb(${v},${v},${v})`;
    bctx.lineWidth = 1.1;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + (Math.random() - 0.5) * 2, y + 6 + Math.random() * 7);
    bctx.stroke();
  }

  // Soft cream-white fur texture
  const creamCanvas = document.createElement("canvas");
  creamCanvas.width = 128;
  creamCanvas.height = 128;
  const cctx = creamCanvas.getContext("2d");
  cctx.fillStyle = "#fbf2e6";
  cctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1050; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    cctx.strokeStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.48)" : "rgba(224,200,174,0.36)";
    cctx.lineWidth = 1;
    cctx.beginPath();
    cctx.moveTo(x, y);
    cctx.lineTo(x + (Math.random() - 0.5) * 1.4, y + 5 + Math.random() * 5);
    cctx.stroke();
  }

  // Expressive emerald-green iris texture with golden inner ring
  const irisCanvas = document.createElement("canvas");
  irisCanvas.width = 256;
  irisCanvas.height = 256;
  const ictx = irisCanvas.getContext("2d");
  const rg = ictx.createRadialGradient(128, 128, 14, 128, 128, 124);
  rg.addColorStop(0, "#b8ff9e");
  rg.addColorStop(0.22, "#5fe896");
  rg.addColorStop(0.48, "#1cb05b");
  rg.addColorStop(0.8, "#0b6c36");
  rg.addColorStop(1, "#042d16");
  ictx.fillStyle = rg;
  ictx.fillRect(0, 0, 256, 256);

  for (let a = 0; a < 160; a++) {
    const ang = (a / 160) * Math.PI * 2;
    ictx.strokeStyle = a % 3 === 0 ? "rgba(182, 255, 204, 0.28)" : "rgba(4, 48, 22, 0.30)";
    ictx.lineWidth = 1.5;
    ictx.beginPath();
    ictx.moveTo(128 + Math.cos(ang) * 26, 128 + Math.sin(ang) * 26);
    ictx.lineTo(128 + Math.cos(ang) * 118, 128 + Math.sin(ang) * 118);
    ictx.stroke();
  }

  const furMap = new THREE.CanvasTexture(furCanvas);
  furMap.colorSpace = THREE.SRGBColorSpace;
  furMap.wrapS = furMap.wrapT = THREE.RepeatWrapping;
  furMap.repeat.set(2, 2);

  const furBump = new THREE.CanvasTexture(bumpCanvas);
  furBump.wrapS = furBump.wrapT = THREE.RepeatWrapping;
  furBump.repeat.set(2, 2);

  const creamMap = new THREE.CanvasTexture(creamCanvas);
  creamMap.colorSpace = THREE.SRGBColorSpace;
  creamMap.wrapS = creamMap.wrapT = THREE.RepeatWrapping;
  creamMap.repeat.set(2, 2);

  const irisMap = new THREE.CanvasTexture(irisCanvas);
  irisMap.colorSpace = THREE.SRGBColorSpace;

  sharedTextures = { furMap, furBump, creamMap, irisMap };
  return sharedTextures;
}

/* -------------------- Shared GLB Loader Cache -------------------- */
let glbLoadPromise = null;

function loadCatTemplate() {
  if (glbLoadPromise) return glbLoadPromise;
  const loader = new GLTFLoader();
  glbLoadPromise = new Promise((resolve, reject) => {
    loader.load(
      MODEL_URL,
      (gltf) => resolve(gltf.scene),
      undefined,
      (err) => reject(err)
    );
  });
  return glbLoadPromise;
}

function enhanceCatMaterials(catRoot) {
  const tex = getSharedTextures();
  const upgraded = new Map();

  catRoot.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const mat = obj.material;
    if (upgraded.has(mat.uuid)) {
      obj.material = upgraded.get(mat.uuid);
      return;
    }

    let nextMat = mat;
    if (mat.name === "CatBrownFur") {
      nextMat = new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: 0xffffff,
        map: tex.furMap,
        bumpMap: tex.furBump,
        bumpScale: 0.011,
        roughness: 0.78,
        metalness: 0.02,
        sheen: 0.72,
        sheenRoughness: 0.68,
        sheenColor: new THREE.Color(0xc98456),
        side: THREE.DoubleSide
      });
    } else if (mat.name === "CatGingerAccent") {
      nextMat = new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: 0xde9e6e,
        map: tex.furMap,
        bumpMap: tex.furBump,
        bumpScale: 0.009,
        roughness: 0.74,
        metalness: 0.02,
        sheen: 0.7,
        sheenRoughness: 0.68,
        sheenColor: new THREE.Color(0xebb082)
      });
    } else if (mat.name === "CatCreamFur") {
      nextMat = new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: 0xffffff,
        map: tex.creamMap,
        bumpMap: tex.furBump,
        bumpScale: 0.007,
        roughness: 0.76,
        sheen: 0.58,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(0xfffaf2)
      });
    } else if (mat.name === "CatIrisEmerald") {
      nextMat = new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: 0xffffff,
        map: tex.irisMap,
        roughness: 0.12,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06
      });
    } else if (mat.name === "CatNosePink" || mat.name === "CatEyeSclera" || mat.name === "CatPupil" || mat.name === "CatTonguePink") {
      nextMat = new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: mat.color.clone(),
        roughness: mat.name === "CatNosePink" || mat.name === "CatTonguePink" ? 0.26 : 0.12,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1
      });
    } else {
      nextMat = mat.clone();
    }

    upgraded.set(mat.uuid, nextMat);
    obj.material = nextMat;
  });
}

function inferZoneFromObject(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData && cur.userData.zone) return cur.userData.zone;
    const n = (cur.name || "").toLowerCase();
    if (n.includes("nose")) return "nose";
    if (n.includes("ear")) return "ears";
    if (n.includes("belly") || n.includes("chest") || n.includes("torso")) return "belly";
    if (n.includes("arm") || n.includes("paw") || n.includes("leg") || n.includes("foot") || n.includes("toe")) return "paw";
    if (n.includes("tail")) return "tail";
    if (n.includes("head") || n.includes("muzzle") || n.includes("eye") || n.includes("chin") || n.includes("smile") || n.includes("brow")) return "head";
    cur = cur.parent;
  }
  return "head";
}

/* -------------------- WebGL Capability Check -------------------- */
let webglSupportedCache = null;

export function isWebGLAvailable() {
  if (webglSupportedCache !== null) return webglSupportedCache;
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    webglSupportedCache = Boolean(ctx);
  } catch {
    webglSupportedCache = false;
  }
  return webglSupportedCache;
}

/* -------------------- Lightweight Brown Cat SVG Fallback -------------------- */
function buildFallbackBrownCatSvg(mode = "hero") {
  const wrap = document.createElement("div");
  wrap.className = "cat-fallback-svg-wrap";
  wrap.innerHTML = `
    <svg class="cat-fallback-svg ${mode === "music" ? "is-dancing-fallback" : ""}" viewBox="0 0 240 240" role="img" aria-label="Warm chocolate-brown birthday cat with emerald-green eyes and cream belly">
      <defs>
        <radialGradient id="brownFurGrad-${mode}" cx="45%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#9e5e36"/>
          <stop offset="65%" stop-color="#764223"/>
          <stop offset="100%" stop-color="#532c16"/>
        </radialGradient>
        <radialGradient id="creamFurGrad-${mode}" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fff8ef"/>
          <stop offset="100%" stop-color="#ebd5bd"/>
        </radialGradient>
        <radialGradient id="emeraldEyeGrad-${mode}" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#8cf7b6"/>
          <stop offset="55%" stop-color="#1aa355"/>
          <stop offset="100%" stop-color="#094a25"/>
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="218" rx="64" ry="12" fill="rgba(55, 28, 16, 0.16)"/>
      <path d="M158 176 C198 168 214 126 196 108 C186 100 176 118 182 128" fill="none" stroke="#6d3b1f" stroke-width="18" stroke-linecap="round"/>
      <circle cx="183" cy="116" r="10" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="120" cy="164" rx="50" ry="46" fill="url(#brownFurGrad-${mode})"/>
      <ellipse cx="120" cy="168" rx="31" ry="34" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="74" cy="158" rx="15" ry="26" transform="rotate(20 74 158)" fill="url(#brownFurGrad-${mode})"/>
      <ellipse cx="166" cy="158" rx="15" ry="26" transform="rotate(-20 166 158)" fill="url(#brownFurGrad-${mode})"/>
      <circle cx="68" cy="179" r="12" fill="url(#creamFurGrad-${mode})"/>
      <circle cx="172" cy="179" r="12" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="95" cy="210" rx="17" ry="11" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="145" cy="210" rx="17" ry="11" fill="url(#creamFurGrad-${mode})"/>
      <path d="M68 78 L54 26 L102 54 Z" fill="url(#brownFurGrad-${mode})"/>
      <path d="M71 70 L62 40 L94 56 Z" fill="#f79cb4"/>
      <path d="M172 78 L186 26 L138 54 Z" fill="url(#brownFurGrad-${mode})"/>
      <path d="M169 70 L178 40 L146 56 Z" fill="#f79cb4"/>
      <ellipse cx="120" cy="92" rx="56" ry="46" fill="url(#brownFurGrad-${mode})"/>
      <ellipse cx="108" cy="108" rx="15" ry="12" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="132" cy="108" rx="15" ry="12" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="120" cy="117" rx="14" ry="9" fill="url(#creamFurGrad-${mode})"/>
      <ellipse cx="94" cy="84" rx="13" ry="15" fill="#fffdf8"/>
      <ellipse cx="146" cy="84" rx="13" ry="15" fill="#fffdf8"/>
      <circle cx="95" cy="85" r="9.8" fill="url(#emeraldEyeGrad-${mode})"/>
      <circle cx="145" cy="85" r="9.8" fill="url(#emeraldEyeGrad-${mode})"/>
      <ellipse cx="95" cy="85" rx="4.2" ry="6.8" fill="#0d130f"/>
      <ellipse cx="145" cy="85" rx="4.2" ry="6.8" fill="#0d130f"/>
      <circle cx="91" cy="80" r="2.8" fill="#ffffff"/>
      <circle cx="141" cy="80" r="2.8" fill="#ffffff"/>
      <polygon points="114,98 126,98 120,104" fill="#ff6e94"/>
      <path d="M108 109 Q114 116 120 108 Q126 116 132 109" fill="none" stroke="#3b1f12" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M92 106 Q68 102 48 105 M92 111 Q66 112 46 119 M148 106 Q172 102 192 105 M148 111 Q174 112 194 119" fill="none" stroke="#fff6eb" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
  return wrap;
}

/* -------------------- Interactive 3D Cat Stage Class -------------------- */
export class BrownCatStage {
  constructor(container, options = {}) {
    this.container = container;
    this.mode = options.mode || "hero"; // "hero" | "pet" | "music"
    this.lazy = Boolean(options.lazy);
    this.onZoneTap = options.onZoneTap || null;
    this.reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    this.active = false;
    this.initialized = false;
    this.dancing = false;
    this.destroyed = false;
    this.fallbackActive = false;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.elapsedTime = 0;

    this.onReducedMotionChange = () => {
      if (this.reducedMotionQuery.matches) {
        this.stopLoop();
        this.updateAnimation(0);
        this.renderSingleFrame();
      } else if (this.active) {
        this.startLoop();
      }
    };
    this.reducedMotionQuery.addEventListener("change", this.onReducedMotionChange);

    // Pointer tracking (subtle gaze + click hit detection)
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2(0, 0);
    this.targetLookX = 0;
    this.targetLookY = 0;
    this.smoothLookX = 0;
    this.smoothLookY = 0;
    this.pointerDownPos = null;

    // Facial & gesture animation state
    this.reactionState = null; // { zone, type, startedAt, duration, pawSide }
    this.nextBlinkAt = 2.0 + Math.random() * 2.4;
    this.blinkProgress = -1; // -1 = inactive, 0..1 = blinking
    this.nextEarTwitchAt = 1.6 + Math.random() * 2.4;
    this.earTwitchStart = -1;
    this.earTwitchSide = "R";
    this.nextHeadTiltAt = 3.2 + Math.random() * 3.0;
    this.headTiltTarget = 0;
    this.headTiltCurrent = 0;

    // Scene references
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.catRoot = null;
    this.parts = {};
    this.lights = {};

    this.init();
  }

  init() {
    if (!this.container) return;

    this.container.classList.add("cat-3d-stage");
    this.auraEl = document.createElement("div");
    this.auraEl.className = "cat-3d-aura";
    this.auraEl.setAttribute("aria-hidden", "true");
    this.container.appendChild(this.auraEl);
    this.updateTheme(document.documentElement.dataset.theme || "pink-kitty");

    if (!this.lazy) {
      this.ensureInitialized();
    }
  }

  ensureInitialized() {
    if (this.initialized || this.destroyed || !this.container) return;
    this.initialized = true;

    if (!isWebGLAvailable()) {
      this.activateFallback();
      return;
    }

    try {
      this.setupThreeScene();
      this.bindEvents();
      this.updateTheme(document.documentElement.dataset.theme || "pink-kitty");
      this.loadModel();
    } catch {
      this.activateFallback();
    }
  }

  activateFallback() {
    this.fallbackActive = true;
    this.stopLoop();
    if (this.renderer?.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.remove();
    }
    if (!this.fallbackEl) {
      this.fallbackEl = buildFallbackBrownCatSvg(this.mode);
      this.fallbackEl.addEventListener("click", () => {
        const zones = ["head", "nose", "belly", "paw"];
        const pick = this.mode === "hero" ? "welcome" : zones[Math.floor(Math.random() * zones.length)];
        this.triggerReaction(pick);
      });
      this.container.appendChild(this.fallbackEl);
    }
    this.updateTheme(document.documentElement.dataset.theme || "pink-kitty");
  }

  setupThreeScene() {
    const width = Math.max(220, this.container.clientWidth || 300);
    const height = Math.max(220, this.container.clientHeight || 300);

    this.scene = new THREE.Scene();

    const fov = 34;
    this.camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 30);
    if (this.mode === "hero") {
      this.camera.position.set(0.06, 1.04, 3.68);
    } else if (this.mode === "music") {
      this.camera.position.set(0.06, 1.04, 3.85);
    } else {
      this.camera.position.set(0.06, 1.04, 3.62);
    }
    this.camera.lookAt(0.06, 0.94, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "default"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.className = "cat-3d-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.activateFallback();
    });
    this.container.appendChild(canvas);

    // Three-point warm studio lighting + soft contact shadow floor
    const hemi = new THREE.HemisphereLight(0xffeef6, 0xffd1e6, 1.2);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff8f2, 1.9);
    key.position.set(2.2, 3.8, 3.4);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 10;
    key.shadow.camera.left = -1.6;
    key.shadow.camera.right = 1.6;
    key.shadow.camera.top = 2.4;
    key.shadow.camera.bottom = -0.4;
    key.shadow.bias = -0.001;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xfff4e8, 0.72);
    fill.position.set(-2.5, 1.4, 2.2);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xff86bc, 1.5);
    rim.position.set(-1.4, 2.6, -2.8);
    this.scene.add(rim);

    // Soft shadow catcher disc right under the cat's feet
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 32),
      new THREE.ShadowMaterial({ opacity: 0.20 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = 0.02;
    shadowFloor.receiveShadow = true;
    this.scene.add(shadowFloor);

    this.lights = { hemi, key, fill, rim };

    // ResizeObserver keeps canvas sharp across orientation & tab changes
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  async loadModel() {
    try {
      const template = await loadCatTemplate();
      if (this.destroyed) return;

      const clone = cloneSkinned(template);
      enhanceCatMaterials(clone);

      clone.position.set(0, 0.02, 0);
      this.catRoot = clone;
      this.scene.add(clone);

      const getPart = (name) => clone.getObjectByName(name) || null;
      this.parts = {
        bodyRig: getPart("BodyRig"),
        torso: getPart("TorsoGroup"),
        head: getPart("HeadPivot"),
        earL: getPart("EarL"),
        earR: getPart("EarR"),
        armL: getPart("ArmPivotL"),
        armR: getPart("ArmPivotR"),
        pawL: getPart("PawL"),
        pawR: getPart("PawR"),
        legL: getPart("LegL"),
        legR: getPart("LegR"),
        tailBase: getPart("TailBase"),
        tail1: getPart("TailSeg1"),
        tail2: getPart("TailSeg2"),
        tail3: getPart("TailSeg3"),
        nose: getPart("NosePivot") || getPart("NoseMesh"),
        chin: getPart("ChinPivot"),
        smileGroup: getPart("SmileGroup"),
        mouthOpen: getPart("MouthOpen"),
        tongue: getPart("TongueMesh"),
        eyelidL: getPart("EyelidTopL"),
        eyelidR: getPart("EyelidTopR"),
        eyelidBotL: getPart("EyelidBotL"),
        eyelidBotR: getPart("EyelidBotR"),
        happyArcL: getPart("HappyArcL"),
        happyArcR: getPart("HappyArcR"),
        pupilL: getPart("EyePupilL"),
        pupilR: getPart("EyePupilR"),
        eyeL: getPart("EyeSocketL"),
        eyeR: getPart("EyeSocketR"),
        browL: getPart("BrowL"),
        browR: getPart("BrowR"),
        blushL: getPart("CheekBlushL"),
        blushR: getPart("CheekBlushR")
      };

      // Set clean initial rest pose before first render
      this.updateAnimation();
      this.renderSingleFrame();
      if (this.active) this.startLoop();
    } catch {
      this.activateFallback();
    }
  }

  bindEvents() {
    const canvas = this.renderer?.domElement;
    if (!canvas) return;

    const updateNdc = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.targetLookX = THREE.MathUtils.clamp(this.pointerNdc.x * 0.22, -0.24, 0.24);
      this.targetLookY = THREE.MathUtils.clamp(this.pointerNdc.y * 0.14, -0.14, 0.14);
    };

    canvas.addEventListener("pointermove", (e) => {
      updateNdc(e.clientX, e.clientY);
    }, { passive: true });

    canvas.addEventListener("pointerleave", () => {
      this.targetLookX = 0;
      this.targetLookY = 0;
    });

    canvas.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      updateNdc(e.clientX, e.clientY);
    });

    canvas.addEventListener("pointerup", (e) => {
      if (!this.pointerDownPos) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.pointerDownPos = null;
      if (dist > 22) return; // Ignore scroll/swipe gestures

      updateNdc(e.clientX, e.clientY);
      let hitZone = this.mode === "hero" ? "welcome" : "head";

      if (this.catRoot && this.camera) {
        this.raycaster.setFromCamera(this.pointerNdc, this.camera);
        const hits = this.raycaster.intersectObject(this.catRoot, true);
        if (hits.length > 0) {
          const detected = inferZoneFromObject(hits[0].object);
          hitZone = detected;
          if (detected === "paw") {
            let sideHint = null;
            let cur = hits[0].object;
            while (cur) {
              const nm = cur.name || "";
              if (/(?:ArmPivot|UpperArm|Paw|Leg|Thigh|Foot|Toe)L/i.test(nm)) {
                sideHint = "L";
                break;
              }
              if (/(?:ArmPivot|UpperArm|Paw|Leg|Thigh|Foot|Toe)R/i.test(nm)) {
                sideHint = "R";
                break;
              }
              cur = cur.parent;
            }
            if (!sideHint) sideHint = hits[0].point.x < 0 ? "L" : "R";
            this.triggerReaction("paw", { pawSide: sideHint });
            return;
          }
        } else if (this.mode === "hero") {
          hitZone = "welcome";
        }
      }

      this.triggerReaction(hitZone);
    });
  }

  handleResize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width < 20 || height < 20) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderSingleFrame();
  }

  updateTheme(themeId) {
    const pal = THEME_LIGHTING[themeId] || THEME_LIGHTING["pink-kitty"];
    if (this.auraEl) {
      this.auraEl.style.background = pal.auraCss;
    }
    if (this.lights.hemi) {
      this.lights.hemi.color.setHex(pal.ambientSky);
      this.lights.hemi.groundColor.setHex(pal.ambientGround);
    }
    if (this.lights.key) this.lights.key.color.setHex(pal.keyColor);
    if (this.lights.fill) this.lights.fill.intensity = pal.fillIntensity;
    if (this.lights.rim) {
      this.lights.rim.color.setHex(pal.rimColor);
      this.lights.rim.intensity = pal.rimIntensity;
    }
    this.renderSingleFrame();
  }

  setActive(isActive) {
    this.active = Boolean(isActive);
    if (this.active) {
      this.ensureInitialized();
      this.handleResize();
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  setDancing(isDancing) {
    this.dancing = Boolean(isDancing);
    if (this.fallbackEl) {
      this.fallbackEl.querySelector(".cat-fallback-svg")?.classList.toggle("is-dancing-fallback", this.dancing);
    }
    if (!this.active) {
      this.updateAnimation();
      this.renderSingleFrame();
    }
  }

  triggerReaction(zone = "head", extra = {}) {
    const info = ZONE_REACTIONS[zone] || ZONE_REACTIONS.head;
    const bubbles = info.bubbles;
    const bubbleText = bubbles[Math.floor(Math.random() * bubbles.length)];

    this.reactionState = {
      zone,
      type: info.mood,
      startedAt: this.elapsedTime,
      duration: zone === "head" || zone === "belly" ? 1.85 : 1.5,
      pawSide: extra.pawSide || (Math.random() > 0.5 ? "L" : "R")
    };

    catAudio.playReaction(info.sound);

    if (this.fallbackEl) {
      this.fallbackEl.classList.remove("is-reacting");
      void this.fallbackEl.offsetWidth;
      this.fallbackEl.classList.add("is-reacting");
    }

    if (typeof this.onZoneTap === "function") {
      this.onZoneTap({ zone, bubbleText, reaction: info });
    }

    if (this.reducedMotionQuery.matches) {
      this.updateAnimation(0);
      this.renderSingleFrame();
    }
  }

  startLoop() {
    if (this.rafId || this.destroyed || this.fallbackActive) return;
    if (this.reducedMotionQuery.matches) {
      this.updateAnimation(0);
      this.renderSingleFrame();
      return;
    }
    this.clock.getDelta();
    const tick = () => {
      if (!this.active || this.destroyed || this.reducedMotionQuery.matches) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, this.clock.getDelta()));
      this.elapsedTime += dt;
      this.updateAnimation(dt);
      this.renderer.render(this.scene, this.camera);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  renderSingleFrame() {
    if (this.renderer && this.scene && this.camera && !this.fallbackActive) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  updateAnimation(dt = 1 / 60) {
    const p = this.parts;
    if (!p.head || !p.bodyRig) return;

    const t = this.elapsedTime;
    const reduced = this.reducedMotionQuery.matches;

    // Reset reaction once complete
    let rx = null;
    let rxAlpha = 0;
    if (this.reactionState) {
      const elapsed = t - this.reactionState.startedAt;
      if (elapsed >= this.reactionState.duration) {
        this.reactionState = null;
      } else {
        rx = this.reactionState;
        const pNorm = elapsed / rx.duration;
        rxAlpha = pNorm < 0.16 ? pNorm / 0.16 : 1 - Math.pow((pNorm - 0.16) / 0.84, 2);
      }
    }

    // ---- 1. Natural Blinking (frame-rate independent) ----
    let blinkClose = 0;
    if (!reduced) {
      if (t >= this.nextBlinkAt && this.blinkProgress < 0) {
        this.blinkProgress = 0;
      }
      if (this.blinkProgress >= 0) {
        this.blinkProgress += dt / 0.18;
        if (this.blinkProgress >= 1) {
          this.blinkProgress = -1;
          this.nextBlinkAt = t + 2.6 + Math.random() * 2.8;
        } else {
          blinkClose = Math.sin(this.blinkProgress * Math.PI);
        }
      }
    }

    // ---- 2. Occasional Curious Head Tilt ----
    if (!reduced && t >= this.nextHeadTiltAt) {
      this.headTiltTarget = this.headTiltTarget === 0 ? (Math.random() > 0.5 ? 0.08 : -0.08) : 0;
      this.nextHeadTiltAt = t + 3.0 + Math.random() * 3.5;
    }
    const tiltAlpha = 1 - Math.exp(-3.0 * dt);
    this.headTiltCurrent += (this.headTiltTarget - this.headTiltCurrent) * tiltAlpha;

    // ---- 3. Gentle Breathing & Posture ----
    const breath = reduced ? 0 : Math.sin(t * 2.1);
    let bodyY = breath * 0.011;
    let bodyRotZ = 0;
    let bodyRotY = 0;
    let torsoScaleX = 1 + breath * 0.015;
    let torsoScaleY = 1 - breath * 0.008;

    // Head base posture + subtle pointer gaze (frame-rate independent)
    const lookAlpha = 1 - Math.exp(-5.5 * dt);
    this.smoothLookX += (this.targetLookX - this.smoothLookX) * lookAlpha;
    this.smoothLookY += (this.targetLookY - this.smoothLookY) * lookAlpha;

    let headRotX = -this.smoothLookY * 0.65 + (reduced ? 0 : Math.sin(t * 1.1) * 0.022);
    let headRotY = this.smoothLookX + (reduced ? 0 : Math.sin(t * 0.72) * 0.032);
    let headRotZ = this.headTiltCurrent;

    // Arms & Paws default relaxed anthropomorphic pose (front-visible beside belly!)
    // Negative Z lifts L outward; Positive Z lifts R outward; Negative X brings arms forward.
    let armLZ = -0.06 - (reduced ? 0 : Math.sin(t * 1.6) * 0.035);
    let armRZ = 0.06 + (reduced ? 0 : Math.sin(t * 1.6 + 0.5) * 0.035);
    let armLX = -0.14;
    let armRX = -0.14;

    // Subtle Hero idle wave every ~8.5s
    if (this.mode === "hero" && !reduced && !rx && !this.dancing) {
      const waveCycle = t % 8.5;
      if (waveCycle < 1.85) {
        const env = Math.sin((waveCycle / 1.85) * Math.PI);
        armRZ = THREE.MathUtils.lerp(armRZ, 2.08 - Math.sin(waveCycle * 11) * 0.24, env);
        armRX = THREE.MathUtils.lerp(armRX, -0.42, env);
        headRotZ += env * -0.07;
      }
    }

    // ---- 4. Dance Choreography in Music Room ----
    let danceMouth = false;
    if (this.dancing && !reduced) {
      const beat = t * 7.6;
      const groove = Math.sin(beat);
      const bounce = Math.abs(Math.sin(beat));
      bodyY = bounce * 0.075;
      bodyRotZ = groove * 0.11;
      bodyRotY = Math.sin(beat * 0.5) * 0.18;
      torsoScaleX = 1 + (1 - bounce) * 0.035;
      torsoScaleY = 1 - (1 - bounce) * 0.025;
      headRotZ += groove * -0.14;
      headRotX += Math.sin(beat * 2) * 0.065;
      armLZ = -0.75 - Math.max(0, Math.sin(beat)) * 0.95;
      armRZ = 0.75 + Math.max(0, -Math.sin(beat)) * 0.95;
      armLX = -0.52 + Math.cos(beat) * 0.26;
      armRX = -0.52 - Math.cos(beat) * 0.26;
      danceMouth = Math.sin(beat * 1.5) > 0.25;
    }

    // ---- 5. Interactive Zone Expressions ----
    let showHappyEyes = false;
    let showBlep = false;
    let showOpenMouth = danceMouth;
    let winkSide = null;
    let pupilScale = 1.0;
    let earWiggleAmt = 0;
    let tailBoost = 1.0;
    let eyelidCloseL = blinkClose;
    let eyelidCloseR = blinkClose;
    let browLift = 0;
    let blushScale = 1.0;

    if (rx) {
      const e = t - rx.startedAt;
      if (rx.type === "purr") {
        showHappyEyes = true;
        tailBoost = 2.1;
        headRotZ += Math.sin(e * 3.6) * 0.11 * rxAlpha;
        headRotX += 0.11 * rxAlpha;
        bodyY -= 0.014 * rxAlpha;
        pupilScale = 1.15;
        blushScale = 1.28;
        browLift = 0.008 * rxAlpha;
      } else if (rx.type === "ear-wiggle") {
        showHappyEyes = e < 0.75;
        earWiggleAmt = Math.sin(e * 24) * 0.26 * rxAlpha;
        headRotZ += 0.15 * rxAlpha;
        tailBoost = 1.85;
        blushScale = 1.2;
      } else if (rx.type === "boop") {
        const recoil = e < 0.36 ? Math.sin((e / 0.36) * Math.PI) : 0;
        headRotX -= recoil * 0.28;
        bodyY += recoil * 0.022;
        pupilScale = e < 0.48 ? 0.62 : 1.15;
        browLift = recoil * 0.028;
        showBlep = e > 0.18;
        showOpenMouth = e > 0.14;
        armLZ = THREE.MathUtils.lerp(armLZ, -0.95, rxAlpha * 0.8);
        armLX = THREE.MathUtils.lerp(armLX, -0.78, rxAlpha * 0.8);
      } else if (rx.type === "tickle") {
        bodyRotZ += Math.sin(e * 21) * 0.13 * rxAlpha;
        headRotZ += Math.sin(e * 17) * 0.11 * rxAlpha;
        armLZ = THREE.MathUtils.lerp(armLZ, -1.25 - Math.sin(e * 18) * 0.32, rxAlpha);
        armRZ = THREE.MathUtils.lerp(armRZ, 1.25 + Math.sin(e * 18) * 0.32, rxAlpha);
        armLX = THREE.MathUtils.lerp(armLX, -0.52, rxAlpha);
        armRX = THREE.MathUtils.lerp(armRX, -0.52, rxAlpha);
        showOpenMouth = Math.sin(e * 13) > -0.2;
        showHappyEyes = Math.sin(e * 6) > 0.3;
        eyelidCloseL = Math.max(eyelidCloseL, 0.75 * rxAlpha);
        eyelidCloseR = Math.max(eyelidCloseR, 0.75 * rxAlpha);
        blushScale = 1.3;
        tailBoost = 2.4;
      } else if (rx.type === "wave") {
        winkSide = rx.pawSide;
        if (rx.pawSide === "L") {
          armLZ = THREE.MathUtils.lerp(armLZ, -2.18 - Math.sin(e * 13) * 0.24, rxAlpha);
          armLX = THREE.MathUtils.lerp(armLX, -0.45, rxAlpha);
        } else {
          armRZ = THREE.MathUtils.lerp(armRZ, 2.18 + Math.sin(e * 13) * 0.24, rxAlpha);
          armRX = THREE.MathUtils.lerp(armRX, -0.45, rxAlpha);
        }
        headRotZ += (rx.pawSide === "L" ? 0.09 : -0.09) * rxAlpha;
        showOpenMouth = e < 0.62;
        tailBoost = 1.7;
      } else if (rx.type === "tail-swish") {
        tailBoost = 3.1;
        bodyRotY += 0.28 * rxAlpha;
        headRotY += 0.36 * rxAlpha;
        browLift = 0.014 * rxAlpha;
      }
    }

    // Apply body & torso transforms
    p.bodyRig.position.y = bodyY;
    p.bodyRig.rotation.z = bodyRotZ;
    p.bodyRig.rotation.y = bodyRotY;
    if (p.torso) p.torso.scale.set(torsoScaleX, torsoScaleY, 1 + breath * 0.012);

    // Apply head transforms
    p.head.rotation.set(headRotX, headRotY, headRotZ);

    // Apply arms
    if (p.armL) {
      p.armL.rotation.z = armLZ;
      p.armL.rotation.x = armLX;
    }
    if (p.armR) {
      p.armR.rotation.z = armRZ;
      p.armR.rotation.x = armRX;
    }

    // ---- 6. Independent Ear Twitches ----
    let idleTwitchL = 0;
    let idleTwitchR = 0;
    if (!reduced) {
      if (t >= this.nextEarTwitchAt && this.earTwitchStart < 0) {
        this.earTwitchStart = t;
        this.earTwitchSide = Math.random() > 0.5 ? "R" : "L";
      }
      if (this.earTwitchStart >= 0) {
        const te = t - this.earTwitchStart;
        if (te > 0.42) {
          this.earTwitchStart = -1;
          this.nextEarTwitchAt = t + 2.4 + Math.random() * 3.4;
        } else {
          const twitch = Math.sin(te * 28) * 0.11 * (1 - te / 0.42);
          if (this.earTwitchSide === "L") idleTwitchL = twitch;
          else idleTwitchR = twitch;
        }
      }
    }
    const danceEar = this.dancing && !reduced ? Math.sin(t * 7.6) * 0.075 : 0;
    if (p.earL) p.earL.rotation.z = 0.36 + earWiggleAmt + idleTwitchL + danceEar;
    if (p.earR) p.earR.rotation.z = -0.36 - earWiggleAmt - idleTwitchR - danceEar;

    // ---- 7. Fluid Multi-Segment Tail S-Wave ----
    if (!reduced && p.tail1 && p.tail2 && p.tail3) {
      const speed = (this.dancing ? 5.2 : 2.3) * tailBoost;
      const sway = this.dancing || rx ? 0.22 : 0.13;
      p.tail1.rotation.z = Math.sin(t * speed) * sway;
      p.tail2.rotation.z = Math.sin(t * speed - 0.7) * (sway * 1.15);
      p.tail3.rotation.z = Math.sin(t * speed - 1.4) * (sway * 1.35);
    }

    // ---- 8. Eyes, Full Upper+Lower Eyelids, Happy Arcs, Brows, Mouth & Tongue ----
    if (winkSide === "L") eyelidCloseL = Math.max(eyelidCloseL, 0.96 * rxAlpha);
    if (winkSide === "R") eyelidCloseR = Math.max(eyelidCloseR, 0.96 * rxAlpha);

    const closeL = showHappyEyes ? 1 : eyelidCloseL;
    const closeR = showHappyEyes ? 1 : eyelidCloseR;

    const topOpen = -1.42;
    const botOpen = 1.28;
    if (p.eyelidL) {
      p.eyelidL.visible = closeL > 0.02;
      p.eyelidL.rotation.x = THREE.MathUtils.lerp(topOpen, 0.0, closeL);
    }
    if (p.eyelidR) {
      p.eyelidR.visible = closeR > 0.02;
      p.eyelidR.rotation.x = THREE.MathUtils.lerp(topOpen, 0.0, closeR);
    }
    if (p.eyelidBotL) {
      p.eyelidBotL.visible = closeL > 0.02;
      p.eyelidBotL.rotation.x = THREE.MathUtils.lerp(botOpen, 0.0, closeL);
    }
    if (p.eyelidBotR) {
      p.eyelidBotR.visible = closeR > 0.02;
      p.eyelidBotR.rotation.x = THREE.MathUtils.lerp(botOpen, 0.0, closeR);
    }

    if (p.happyArcL) p.happyArcL.visible = showHappyEyes || (winkSide === "L" && closeL > 0.72);
    if (p.happyArcR) p.happyArcR.visible = showHappyEyes || (winkSide === "R" && closeR > 0.72);

    if (p.pupilL) p.pupilL.scale.set(0.85 * pupilScale, 1.08 * pupilScale, 0.85);
    if (p.pupilR) p.pupilR.scale.set(0.85 * pupilScale, 1.08 * pupilScale, 0.85);

    if (p.browL) p.browL.position.y = 0.148 + browLift;
    if (p.browR) p.browR.position.y = 0.148 + browLift;

    if (p.blushL) p.blushL.scale.setScalar(blushScale);
    if (p.blushR) p.blushR.scale.setScalar(blushScale);

    if (p.mouthOpen) {
      p.mouthOpen.visible = showOpenMouth || showBlep;
      if (p.smileGroup) p.smileGroup.visible = !(showOpenMouth && !showBlep);
      if (p.chin) p.chin.position.y = showOpenMouth ? -0.094 : -0.078;
    }
    if (p.tongue) p.tongue.visible = showBlep || showOpenMouth;
  }

  destroy() {
    this.destroyed = true;
    this.stopLoop();
    this.reducedMotionQuery.removeEventListener("change", this.onReducedMotionChange);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.catRoot) {
      this.catRoot.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose?.());
        }
      });
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement?.parentNode) {
        this.renderer.domElement.remove();
      }
    }
  }
}

/* -------------------- Global Registry for All Cat Stages -------------------- */
const stages = new Map();

export function registerCatStage(key, container, options = {}) {
  if (!container) return null;
  if (stages.has(key)) return stages.get(key);
  const stage = new BrownCatStage(container, options);
  stages.set(key, stage);
  return stage;
}

export function getCatStage(key) {
  return stages.get(key) || null;
}

export function updateAllCatThemes(themeId) {
  stages.forEach((stage) => stage.updateTheme(themeId));
}

export function setActiveCatStageKey(activeKey) {
  stages.forEach((stage, key) => {
    stage.setActive(key === activeKey && !document.hidden);
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stages.forEach((stage) => stage.setActive(false));
  } else if (window.MeowWorldCatBridge?.syncActiveStage) {
    window.MeowWorldCatBridge.syncActiveStage();
  }
});

// Expose bridge so classic script.js interacts seamlessly with the 3D ES module
window.MeowWorldCat3D = {
  registerCatStage,
  getCatStage,
  updateAllCatThemes,
  setActiveCatStageKey,
  catAudio
};
window.dispatchEvent(new CustomEvent("meow-cat-3d-ready"));
