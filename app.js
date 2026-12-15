// Dino Spell Hatchery — Main Game, Difficulty Points, SM-2 SRS Engine, SoundFX & Confetti
(function () {
  const STORAGE_KEY = "dino_spell_hatchery_v1";
  const WORDS = window.SPELLING_WORDS || [];
  const ROSTER = window.DINO_ROSTER || [];

  // ---------- Helpers ----------
  function todayDayNumber() {
    const now = new Date();
    return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  }

  function stripDiacritics(str) {
    return str.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  }

  function normalizeForCompare(str) {
    return stripDiacritics(str).toLowerCase().trim();
  }

  function isAlphaChar(ch) {
    return /^[a-z\u00c0-\u024f]$/i.test(ch);
  }

  function getPointsForWord(wordObj, isFirstTry) {
    const cleanTable = { 1: 10, 2: 25, 3: 50 };
    const reducedTable = { 1: 5, 2: 15, 3: 30 };
    return isFirstTry ? (cleanTable[wordObj.tier] || 10) : (reducedTable[wordObj.tier] || 5);
  }

  const LETTER_MAP = {
    a: "a", ay: "a", eh: "a",
    b: "b", be: "b", bee: "b",
    c: "c", see: "c", sea: "c", si: "c",
    d: "d", dee: "d",
    e: "e", ee: "e",
    f: "f", ef: "f", eff: "f",
    g: "g", gee: "g", jee: "g",
    h: "h", aitch: "h", ache: "h",
    i: "i", eye: "i", aye: "i",
    j: "j", jay: "j",
    k: "k", kay: "k",
    l: "l", el: "l", ell: "l",
    m: "m", em: "m",
    n: "n", en: "n",
    o: "o", oh: "o", owe: "o",
    p: "p", pee: "p", pea: "p",
    q: "q", cue: "q", queue: "q", kyu: "q",
    r: "r", are: "r", ar: "r",
    s: "s", es: "s", ess: "s",
    t: "t", tee: "t", tea: "t",
    u: "u", you: "u", yoo: "u",
    v: "v", vee: "v",
    w: "w",
    x: "x", ex: "x",
    y: "y", why: "y",
    z: "z", zee: "z", zed: "z",
  };

  function parseSpokenLetters(alternatives, targetWord) {
    const alts = Array.isArray(alternatives) ? alternatives : [alternatives];
    const targetNorm = normalizeForCompare(targetWord || "");
    let sawWholeWord = false;

    for (const rawAlt of alts) {
      if (!rawAlt || typeof rawAlt !== "string") continue;
      let text = rawAlt.toLowerCase().trim();
      // Convert "r.a.n." or "r-a-n" into spaced single letters, without splitting normal words
      text = text.replace(/(?<=\b[a-z])[.\-](?=[a-z]\b)/g, " ").replace(/\./g, " ");
      text = text.replace(/[^a-z\s'-]/g, " ").replace(/\s+/g, " ").trim();
      if (!text) continue;

      if (targetNorm.length > 1 && text === targetNorm) {
        sawWholeWord = true;
        continue;
      }

      text = text
        .replace(/\bdouble[\s-]+(?:u|you)\b/g, "w")
        .replace(/\bstart\s+over\b/g, "__clear__")
        .replace(/\bgo\s+back\b/g, "__undo__")
        .replace(/\ball\s+done\b/g, "__check__");

      const tokens = text.split(/\s+/).filter(Boolean);
      if (tokens.length === 0) continue;

      const actions = [];
      let allValid = true;
      for (const tok of tokens) {
        if (tok === "undo" || tok === "backspace" || tok === "delete" || tok === "erase" || tok === "__undo__") {
          actions.push({ type: "undo" });
        } else if (tok === "clear" || tok === "__clear__") {
          actions.push({ type: "clear" });
        } else if (tok === "check" || tok === "done" || tok === "submit" || tok === "__check__") {
          actions.push({ type: "check" });
        } else if (tok === "space") {
          actions.push({ type: "char", ch: " " });
        } else if (tok === "hyphen" || tok === "dash") {
          actions.push({ type: "char", ch: "-" });
        } else if (Object.prototype.hasOwnProperty.call(LETTER_MAP, tok)) {
          actions.push({ type: "char", ch: LETTER_MAP[tok] });
        } else {
          allValid = false;
          break;
        }
      }

      if (allValid && actions.length > 0) {
        return { actions, rejectedWholeWord: false, raw: rawAlt.trim() };
      }
    }

    return {
      actions: [],
      rejectedWholeWord: sawWholeWord || alts.some((a) => String(a || "").trim().length > 0),
      raw: String(alts[0] || "").trim(),
    };
  }

  // Unique original 8-bit chiptune dino cries (inspired by classic handheld RPG vibes)
  const DINO_CRIES = {
    sprout: [
      { wave: "triangle", f0: 520, f1: 780, dur: 0.10, delay: 0, vol: 0.14, slide: "step", steps: 3 },
      { wave: "square", f0: 780, f1: 980, dur: 0.13, delay: 0.09, vol: 0.09, slide: "exp" },
    ],
    chomp: [
      { wave: "sawtooth", f0: 290, f1: 155, dur: 0.12, delay: 0, vol: 0.11, slide: "step", steps: 4 },
      { wave: "square", f0: 210, f1: 130, dur: 0.14, delay: 0.11, vol: 0.10, slide: "exp" },
      { noise: true, dur: 0.06, delay: 0.10, vol: 0.07, cutoff: 900, endCutoff: 400 },
    ],
    trike: [
      { wave: "square", f0: 330, f1: 392, dur: 0.08, delay: 0, vol: 0.09, slide: "none" },
      { wave: "square", f0: 392, f1: 494, dur: 0.08, delay: 0.09, vol: 0.09, slide: "none" },
      { wave: "square", f0: 494, f1: 370, dur: 0.15, delay: 0.18, vol: 0.10, slide: "step", steps: 4 },
    ],
    spike: [
      { wave: "triangle", f0: 440, f1: 620, dur: 0.07, delay: 0, vol: 0.13, slide: "step", steps: 3 },
      { wave: "square", f0: 520, f1: 720, dur: 0.07, delay: 0.08, vol: 0.08, slide: "step", steps: 3 },
      { wave: "triangle", f0: 620, f1: 860, dur: 0.11, delay: 0.16, vol: 0.13, slide: "step", steps: 3 },
    ],
    stretch: [
      { wave: "triangle", f0: 220, f1: 660, dur: 0.24, delay: 0, vol: 0.14, slide: "exp", vibHz: 14, vibDepth: 12 },
      { wave: "triangle", f0: 660, f1: 580, dur: 0.14, delay: 0.23, vol: 0.12, slide: "exp" },
    ],
    zoom: [
      { wave: "square", f0: 920, f1: 1480, dur: 0.09, delay: 0, vol: 0.08, slide: "exp" },
      { wave: "triangle", f0: 1480, f1: 680, dur: 0.16, delay: 0.08, vol: 0.12, slide: "step", steps: 6 },
      { noise: true, dur: 0.10, delay: 0.05, vol: 0.05, cutoff: 2600, endCutoff: 1100 },
    ],
    tank: [
      { wave: "square", f0: 155, f1: 115, dur: 0.11, delay: 0, vol: 0.11, slide: "step", steps: 3 },
      { wave: "sawtooth", f0: 140, f1: 185, dur: 0.15, delay: 0.12, vol: 0.09, slide: "step", steps: 3 },
      { noise: true, dur: 0.05, delay: 0.02, vol: 0.06, cutoff: 550, endCutoff: 250 },
    ],
    splash: [
      { wave: "triangle", f0: 420, f1: 880, dur: 0.09, delay: 0, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 540, f1: 1080, dur: 0.11, delay: 0.09, vol: 0.13, slide: "exp" },
      { noise: true, dur: 0.14, delay: 0.15, vol: 0.07, cutoff: 2200, endCutoff: 750 },
    ],
    dash: [
      { wave: "square", f0: 620, f1: 930, dur: 0.055, delay: 0, vol: 0.09, slide: "exp" },
      { wave: "square", f0: 740, f1: 1110, dur: 0.055, delay: 0.06, vol: 0.09, slide: "exp" },
      { wave: "square", f0: 880, f1: 1320, dur: 0.09, delay: 0.12, vol: 0.09, slide: "step", steps: 4 },
    ],
    toot: [
      { wave: "sawtooth", f0: 392, f1: 587, dur: 0.12, delay: 0, vol: 0.10, slide: "exp" },
      { wave: "square", f0: 587, f1: 587, dur: 0.19, delay: 0.12, vol: 0.10, vibHz: 18, vibDepth: 16 },
    ],
    pebble: [
      { wave: "triangle", f0: 280, f1: 180, dur: 0.07, delay: 0, vol: 0.15, slide: "exp" },
      { wave: "square", f0: 340, f1: 240, dur: 0.07, delay: 0.09, vol: 0.10, slide: "exp" },
      { wave: "triangle", f0: 420, f1: 560, dur: 0.11, delay: 0.18, vol: 0.13, slide: "step", steps: 3 },
    ],
    finny: [
      { wave: "sawtooth", f0: 310, f1: 470, dur: 0.14, delay: 0, vol: 0.10, slide: "step", steps: 5 },
      { wave: "triangle", f0: 470, f1: 360, dur: 0.15, delay: 0.13, vol: 0.13, vibHz: 16, vibDepth: 20 },
    ],
    nugget: [
      { wave: "triangle", f0: 494, f1: 659, dur: 0.07, delay: 0, vol: 0.13, slide: "none" },
      { wave: "square", f0: 659, f1: 784, dur: 0.07, delay: 0.08, vol: 0.08, slide: "none" },
      { wave: "triangle", f0: 587, f1: 440, dur: 0.13, delay: 0.16, vol: 0.13, slide: "step", steps: 3 },
    ],
    spark: [
      { wave: "square", f0: 760, f1: 1420, dur: 0.10, delay: 0, vol: 0.09, slide: "step", steps: 5, vibHz: 32, vibDepth: 55 },
      { wave: "square", f0: 1180, f1: 640, dur: 0.12, delay: 0.11, vol: 0.09, slide: "step", steps: 4, vibHz: 28, vibDepth: 45 },
    ],
    blossom: [
      { wave: "triangle", f0: 587, f1: 740, dur: 0.08, delay: 0, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 740, f1: 988, dur: 0.09, delay: 0.08, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 988, f1: 1175, dur: 0.14, delay: 0.17, vol: 0.13, vibHz: 12, vibDepth: 15 },
    ],
    crunch: [
      { wave: "sawtooth", f0: 250, f1: 145, dur: 0.09, delay: 0, vol: 0.11, slide: "step", steps: 4 },
      { noise: true, dur: 0.08, delay: 0.03, vol: 0.08, cutoff: 1400, endCutoff: 600 },
      { wave: "square", f0: 320, f1: 190, dur: 0.12, delay: 0.12, vol: 0.10, slide: "step", steps: 4 },
    ],
    glider: [
      { wave: "triangle", f0: 660, f1: 990, dur: 0.08, delay: 0, vol: 0.12, slide: "exp" },
      { wave: "square", f0: 880, f1: 1320, dur: 0.08, delay: 0.08, vol: 0.07, slide: "exp" },
      { wave: "triangle", f0: 1175, f1: 1568, dur: 0.14, delay: 0.16, vol: 0.12, vibHz: 20, vibDepth: 25 },
    ],
    stomp: [
      { wave: "square", f0: 135, f1: 88, dur: 0.11, delay: 0, vol: 0.12, slide: "exp" },
      { noise: true, dur: 0.08, delay: 0.01, vol: 0.08, cutoff: 420, endCutoff: 160 },
      { wave: "sawtooth", f0: 195, f1: 120, dur: 0.14, delay: 0.14, vol: 0.10, slide: "step", steps: 3 },
    ],
    bubbles: [
      { wave: "triangle", f0: 360, f1: 720, dur: 0.07, delay: 0, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 480, f1: 960, dur: 0.07, delay: 0.08, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 620, f1: 1240, dur: 0.09, delay: 0.16, vol: 0.13, slide: "exp" },
    ],
    leafy: [
      { wave: "triangle", f0: 523, f1: 659, dur: 0.09, delay: 0, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 659, f1: 587, dur: 0.10, delay: 0.09, vol: 0.12, slide: "exp" },
      { noise: true, dur: 0.10, delay: 0.07, vol: 0.05, cutoff: 3000, endCutoff: 1600 },
    ],
    zippy: [
      { wave: "square", f0: 784, f1: 1175, dur: 0.045, delay: 0, vol: 0.08, slide: "none" },
      { wave: "square", f0: 988, f1: 1397, dur: 0.045, delay: 0.05, vol: 0.08, slide: "none" },
      { wave: "square", f0: 1175, f1: 1568, dur: 0.05, delay: 0.10, vol: 0.08, slide: "none" },
      { wave: "square", f0: 1568, f1: 920, dur: 0.10, delay: 0.15, vol: 0.08, slide: "exp" },
    ],
    ember: [
      { wave: "sawtooth", f0: 340, f1: 220, dur: 0.12, delay: 0, vol: 0.10, slide: "step", steps: 4 },
      { noise: true, dur: 0.15, delay: 0.04, vol: 0.07, cutoff: 1800, endCutoff: 700 },
      { wave: "sawtooth", f0: 260, f1: 420, dur: 0.14, delay: 0.12, vol: 0.10, slide: "exp", vibHz: 24, vibDepth: 22 },
    ],
    frosty: [
      { wave: "triangle", f0: 1046, f1: 1397, dur: 0.08, delay: 0, vol: 0.12, slide: "step", steps: 3 },
      { wave: "square", f0: 1568, f1: 1175, dur: 0.09, delay: 0.08, vol: 0.07, slide: "step", steps: 3 },
      { wave: "triangle", f0: 1318, f1: 1760, dur: 0.13, delay: 0.17, vol: 0.12, vibHz: 22, vibDepth: 18 },
    ],
    atlas: [
      { wave: "triangle", f0: 145, f1: 110, dur: 0.16, delay: 0, vol: 0.16, slide: "exp" },
      { wave: "sawtooth", f0: 110, f1: 165, dur: 0.18, delay: 0.14, vol: 0.10, slide: "step", steps: 4 },
      { wave: "triangle", f0: 165, f1: 130, dur: 0.14, delay: 0.30, vol: 0.14, slide: "exp" },
    ],
    comet: [
      { wave: "triangle", f0: 1320, f1: 520, dur: 0.16, delay: 0, vol: 0.12, slide: "exp" },
      { wave: "square", f0: 784, f1: 1568, dur: 0.14, delay: 0.13, vol: 0.08, slide: "step", steps: 5 },
    ],
    jade: [
      { wave: "triangle", f0: 880, f1: 1108, dur: 0.08, delay: 0, vol: 0.13, slide: "none" },
      { wave: "square", f0: 1318, f1: 1318, dur: 0.07, delay: 0.08, vol: 0.07, slide: "none" },
      { wave: "triangle", f0: 1108, f1: 1661, dur: 0.14, delay: 0.15, vol: 0.12, slide: "step", steps: 3 },
    ],
    amber: [
      { wave: "triangle", f0: 440, f1: 554, dur: 0.10, delay: 0, vol: 0.13, slide: "exp" },
      { wave: "triangle", f0: 554, f1: 659, dur: 0.11, delay: 0.10, vol: 0.13, slide: "exp", vibHz: 14, vibDepth: 14 },
      { wave: "square", f0: 659, f1: 880, dur: 0.12, delay: 0.21, vol: 0.08, slide: "step", steps: 3 },
    ],
    titan: [
      { wave: "sawtooth", f0: 210, f1: 115, dur: 0.16, delay: 0, vol: 0.11, slide: "step", steps: 5 },
      { wave: "square", f0: 160, f1: 280, dur: 0.14, delay: 0.15, vol: 0.10, slide: "step", steps: 4, vibHz: 20, vibDepth: 18 },
      { noise: true, dur: 0.12, delay: 0.06, vol: 0.07, cutoff: 750, endCutoff: 300 },
    ],
    aurora: [
      { wave: "triangle", f0: 523, f1: 784, dur: 0.09, delay: 0, vol: 0.12, slide: "exp", vibHz: 18, vibDepth: 22 },
      { wave: "triangle", f0: 659, f1: 988, dur: 0.09, delay: 0.08, vol: 0.12, slide: "exp", vibHz: 18, vibDepth: 22 },
      { wave: "square", f0: 880, f1: 1318, dur: 0.15, delay: 0.16, vol: 0.08, slide: "step", steps: 5, vibHz: 20, vibDepth: 25 },
    ],
    nova: [
      { wave: "square", f0: 659, f1: 494, dur: 0.08, delay: 0, vol: 0.08, slide: "step", steps: 3 },
      { wave: "triangle", f0: 587, f1: 1175, dur: 0.14, delay: 0.09, vol: 0.13, slide: "step", steps: 5 },
      { wave: "square", f0: 988, f1: 1480, dur: 0.14, delay: 0.22, vol: 0.08, slide: "exp", vibHz: 24, vibDepth: 20 },
    ],
    king: [
      { wave: "square", f0: 262, f1: 330, dur: 0.08, delay: 0, vol: 0.10, slide: "none" },
      { wave: "square", f0: 330, f1: 392, dur: 0.08, delay: 0.09, vol: 0.10, slide: "none" },
      { wave: "sawtooth", f0: 392, f1: 523, dur: 0.12, delay: 0.18, vol: 0.11, slide: "step", steps: 4 },
      { wave: "square", f0: 523, f1: 392, dur: 0.16, delay: 0.29, vol: 0.10, vibHz: 18, vibDepth: 18 },
    ],
  };

  window.DINO_CRIES = DINO_CRIES;
  window.parseSpokenLetters = parseSpokenLetters;
  if (typeof document === "undefined") return;

  // ---------- State Management ----------
  function defaultState() {
    return {
      settings: {
        tier: "all", // "1" | "2" | "3" | "all"
        missionSize: 10,
        inputMode: "keyboard", // "keyboard" | "tiles"
        sfxEnabled: true,
        autoClue: false,
      },
      srs: {}, // wordId -> { reps, interval, ease, dueDay, lapses, seen, correct }
      stats: {
        totalStars: 0,
        totalPoints: 0,
        eggPoints: 0,
        totalAttempts: 0,
        totalFirstTryCorrect: 0,
        bestStreak: 0,
        currentStreak: 0,
        missionsCompleted: 0,
      },
      park: {
        activeBuddy: "sprout",
        hatched: [], // array of { id, golden, hatchedAt }
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = {
        settings: { ...base.settings, ...(parsed.settings || {}) },
        srs: parsed.srs || {},
        stats: { ...base.stats, ...(parsed.stats || {}) },
        park: {
          activeBuddy: (parsed.park && parsed.park.activeBuddy) || "sprout",
          hatched: Array.isArray(parsed.park && parsed.park.hatched) ? parsed.park.hatched : [],
        },
      };
      if (typeof merged.stats.eggPoints !== "number") merged.stats.eggPoints = 0;
      if (typeof merged.stats.totalPoints !== "number") merged.stats.totalPoints = 0;
      return merged;
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota issues
    }
  }

  // ---------- Web Audio Sound Synthesizer ----------
  const SoundFX = {
    ctx: null,
    noiseBuffer: null,
    ensure() {
      if (!state.settings.sfxEnabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    getNoiseBuffer(ctx) {
      if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
        return this.noiseBuffer;
      }
      const length = Math.floor(ctx.sampleRate * 0.35);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      return buf;
    },
    tone(freq, dur, type = "sine", vol = 0.14, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },
    chipNote(evt) {
      const ctx = this.ensure();
      if (!ctx) return;
      const delay = evt.delay || 0;
      const dur = Math.max(0.03, evt.dur || 0.1);
      const vol = evt.vol || 0.11;
      const f0 = Math.max(40, evt.f0 || 440);
      const f1 = Math.max(40, evt.f1 || f0);
      const t = ctx.currentTime + delay;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = evt.wave || "square";
      osc.frequency.setValueAtTime(f0, t);

      if (f1 !== f0) {
        if (evt.slide === "step") {
          const steps = Math.max(2, evt.steps || 4);
          for (let i = 1; i < steps; i++) {
            const frac = i / (steps - 1);
            const stepFreq = f0 + (f1 - f0) * frac;
            osc.frequency.setValueAtTime(stepFreq, t + (dur * i) / steps);
          }
        } else if (evt.slide === "exp") {
          osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
        }
      }

      let lfo = null;
      if (evt.vibHz && evt.vibDepth) {
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(evt.vibHz, t);
        lfoGain.gain.setValueAtTime(evt.vibDepth, t);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + dur + 0.02);
      }

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.25));
      gain.gain.setValueAtTime(vol, Math.max(t + 0.015, t + dur - 0.02));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },
    chipNoise(evt) {
      const ctx = this.ensure();
      if (!ctx) return;
      const delay = evt.delay || 0;
      const dur = Math.max(0.03, evt.dur || 0.08);
      const vol = evt.vol || 0.07;
      const t = ctx.currentTime + delay;

      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(1.6, t);
      filter.frequency.setValueAtTime(Math.max(100, evt.cutoff || 1200), t);
      if (evt.endCutoff && evt.endCutoff !== evt.cutoff) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(100, evt.endCutoff), t + dur);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
      src.stop(t + dur + 0.02);
    },
    playPop() {
      this.tone(520 + Math.random() * 140, 0.07, "triangle", 0.12, 0);
    },
    playBackspace() {
      this.tone(300, 0.07, "sine", 0.09, 0);
    },
    playCorrect(streak) {
      const notes = streak >= 5 ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => this.tone(n, 0.18, "triangle", 0.16, idx * 0.07));
    },
    playEggCrack() {
      this.tone(240, 0.05, "square", 0.06, 0.25);
      this.tone(360, 0.06, "square", 0.06, 0.34);
    },
    playTryAgain() {
      this.tone(330, 0.14, "sine", 0.11, 0);
      this.tone(277, 0.2, "sine", 0.11, 0.12);
    },
    playDinoCry(dinoId) {
      const recipe = DINO_CRIES[dinoId] || DINO_CRIES.sprout;
      recipe.forEach((evt) => {
        if (evt.noise) this.chipNoise(evt);
        else this.chipNote(evt);
      });
    },
    playDinoChirp(pitchOffsetOrId = 0) {
      if (typeof pitchOffsetOrId === "string") {
        this.playDinoCry(pitchOffsetOrId);
        return;
      }
      const base = 460 + pitchOffsetOrId * 30;
      this.tone(base, 0.09, "triangle", 0.14, 0);
      this.tone(base * 1.35, 0.12, "triangle", 0.14, 0.08);
    },
    playHatchBuildup() {
      this.chipNote({ wave: "square", f0: 220, f1: 260, dur: 0.08, delay: 0.0, vol: 0.09, slide: "step", steps: 2 });
      this.chipNote({ wave: "square", f0: 277, f1: 330, dur: 0.08, delay: 0.26, vol: 0.09, slide: "step", steps: 2 });
      this.chipNote({ wave: "square", f0: 349, f1: 415, dur: 0.08, delay: 0.52, vol: 0.10, slide: "step", steps: 3 });
      this.chipNote({ wave: "square", f0: 440, f1: 554, dur: 0.09, delay: 0.78, vol: 0.10, slide: "step", steps: 3 });
      this.chipNote({ wave: "triangle", f0: 520, f1: 920, dur: 0.16, delay: 0.94, vol: 0.13, slide: "exp" });
    },
    playHatchFanfare(dinoId = null) {
      const fanfare = [
        [523.25, 0.12, 0],
        [659.25, 0.12, 0.11],
        [783.99, 0.14, 0.22],
        [1046.5, 0.36, 0.36],
        [1318.5, 0.32, 0.54],
      ];
      fanfare.forEach(([f, d, t]) => this.tone(f, d, "triangle", 0.18, t));
      const targetId = dinoId || (state.park && state.park.activeBuddy) || "sprout";
      setTimeout(() => this.playDinoCry(targetId), 920);
    },
  };

  // ---------- Confetti & Fireworks Canvas ----------
  const FXCanvas = {
    canvas: document.getElementById("confetti-canvas"),
    ctx: null,
    particles: [],
    rafId: null,
    init() {
      this.ctx = this.canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },
    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },
    burst(count = 70, originY = 0.55) {
      const colors = ["#22c55e", "#facc15", "#38bdf8", "#fb7185", "#a855f7", "#fb923c"];
      const cx = this.canvas.width / 2;
      const cy = this.canvas.height * originY;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 10;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 5,
          size: 6 + Math.random() * 7,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 75 + Math.random() * 45,
          shape: Math.random() > 0.35 ? "rect" : "star",
        });
      }
      this.startLoop();
    },
    launchFireworks() {
      const burstAt = (xFrac, yFrac, delayMs) => {
        setTimeout(() => {
          const colors = ["#fde047", "#4ade80", "#38bdf8", "#f472b6", "#fb923c", "#c084fc"];
          const cx = this.canvas.width * xFrac;
          const cy = this.canvas.height * yFrac;
          for (let i = 0; i < 65; i++) {
            const angle = (Math.PI * 2 * i) / 65 + Math.random() * 0.1;
            const speed = 3 + Math.random() * 9;
            this.particles.push({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              size: 6 + Math.random() * 6,
              color: colors[i % colors.length],
              rot: Math.random() * Math.PI,
              vrot: (Math.random() - 0.5) * 0.2,
              life: 80 + Math.random() * 40,
              shape: i % 3 === 0 ? "star" : "rect",
            });
          }
          this.startLoop();
        }, delayMs);
      };
      burstAt(0.5, 0.38, 0);
      burstAt(0.28, 0.32, 320);
      burstAt(0.72, 0.32, 620);
      burstAt(0.5, 0.25, 980);
    },
    startLoop() {
      if (this.rafId) return;
      const tick = () => {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles = this.particles.filter((p) => p.life > 0);
        for (const p of this.particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.24;
          p.vx *= 0.985;
          p.rot += p.vrot;
          p.life -= 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 25));
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === "star") {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          }
          ctx.restore();
        }
        if (this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
          ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
      };
      this.rafId = requestAnimationFrame(tick);
    },
  };

  // ---------- SM-2 Spaced Repetition Engine ----------
  function getTierWords() {
    const t = state.settings.tier;
    if (t === "all") return WORDS;
    const tierNum = Number(t);
    return WORDS.filter((w) => w.tier === tierNum);
  }

  function gradeWordSM2(wordId, quality) {
    const today = todayDayNumber();
    const rec = state.srs[wordId] || {
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueDay: today,
      lapses: 0,
      seen: 0,
      correct: 0,
    };

    rec.seen += 1;
    if (quality >= 3) {
      rec.correct += 1;
      if (rec.reps === 0) {
        rec.interval = 1;
      } else if (rec.reps === 1) {
        rec.interval = quality === 5 ? 4 : 2;
      } else {
        const mult = quality === 3 ? 1.2 : rec.ease;
        rec.interval = Math.max(1, Math.round(rec.interval * mult));
      }
      rec.reps += 1;
      if (quality === 5) {
        rec.ease = Math.min(2.8, Number((rec.ease + 0.05).toFixed(2)));
      }
    } else {
      rec.reps = 0;
      rec.interval = 1;
      rec.lapses += 1;
      rec.ease = Math.max(1.3, Number((rec.ease - 0.2).toFixed(2)));
    }
    rec.dueDay = today + rec.interval;
    state.srs[wordId] = rec;
    saveState();
  }

  function nextTargetDino() {
    const hatchedCount = state.park.hatched.length;
    const idx = hatchedCount % ROSTER.length;
    const golden = hatchedCount >= ROSTER.length;
    const dino = ROSTER[idx];
    const cost = golden ? 1000 : dino.eggCost;
    return { dino, golden, cost };
  }

  // ---------- Round & Gameplay State ----------
  let audioPlayer = new Audio();
  let roundQueue = []; // array of { wordObj, isBonusRetry }
  let roundCompleted = 0;
  let roundTarget = 10;
  let roundPointsEarned = 0;
  let roundFirstTryCorrect = 0;
  let currentSlot = null;
  let typedChars = []; // free-length array of characters typed so far (no length hint!)
  let tileChoices = []; // for Letter Tiles mode: [{ ch, used }]
  let typedTileIndices = []; // tracks tile index for each entry in typedChars
  let currentMissedOnce = false;
  let roundPhase = "input"; // "input" | "retry_feedback" | "correct_feedback"
  let targetEgg = nextTargetDino();
  let audioUnlocked = false;
  let pendingEggReady = false;
  let hatchRevealTimer = null;

  // ---------- DOM Elements ----------
  const elHudStreak = document.getElementById("hud-streak");
  const elHudDinos = document.getElementById("hud-dinos");
  const elHudTier = document.getElementById("hud-tier");
  const elEggMeterLabel = document.getElementById("egg-meter-label");
  const elEggMeterFill = document.getElementById("egg-meter-fill");
  const elHudTotalPts = document.getElementById("hud-total-pts");
  const elHudRound = document.getElementById("hud-round");
  const elBuddyStage = document.getElementById("buddy-stage");
  const elBuddyCaption = document.getElementById("buddy-caption");
  const elBuddySpeech = document.getElementById("buddy-speech");
  const elEggStage = document.getElementById("egg-stage");
  const elEggCaption = document.getElementById("egg-caption");
  const elWordPos = document.getElementById("word-pos");
  const elWordDef = document.getElementById("word-def");
  const elWordMeta = document.getElementById("word-meta");
  const elVoiceStatus = document.getElementById("voice-status");
  const elBtnVoice = document.getElementById("btn-voice");
  const elSlotsArea = document.getElementById("slots-area");
  const elMobileInput = document.getElementById("mobile-type-input");
  const elTilesTray = document.getElementById("tiles-tray");
  const elFeedback = document.getElementById("feedback-banner");
  const elSubmitRow = document.getElementById("submit-row");
  const elInputTip = document.getElementById("input-tip");
  const elBtnMode = document.getElementById("btn-toggle-mode");
  const elBtnMute = document.getElementById("btn-mute");

  // ---------- Round Builder ----------
  function buildRound() {
    roundTarget = Number(state.settings.missionSize) || 10;
    const pool = getTierWords();
    const today = todayDayNumber();

    const dueReviews = pool
      .filter((w) => state.srs[w.id] && state.srs[w.id].dueDay <= today)
      .sort((a, b) => state.srs[a.id].dueDay - state.srs[b.id].dueDay);

    const unseenWords = pool.filter((w) => !state.srs[w.id]);

    const maxReviews = Math.min(dueReviews.length, Math.ceil(roundTarget * 0.6));
    const chosen = dueReviews.slice(0, maxReviews);
    const chosenIds = new Set(chosen.map((w) => w.id));

    for (const w of unseenWords) {
      if (chosen.length >= roundTarget) break;
      if (!chosenIds.has(w.id)) {
        chosen.push(w);
        chosenIds.add(w.id);
      }
    }

    if (chosen.length < roundTarget) {
      const remaining = pool
        .filter((w) => !chosenIds.has(w.id))
        .sort((a, b) => {
          const da = state.srs[a.id] ? state.srs[a.id].dueDay : 999999;
          const db = state.srs[b.id] ? state.srs[b.id].dueDay : 999999;
          return da - db;
        });
      for (const w of remaining) {
        if (chosen.length >= roundTarget) break;
        chosen.push(w);
        chosenIds.add(w.id);
      }
    }

    roundQueue = chosen.map((w) => ({ wordObj: w, isBonusRetry: false }));
    roundCompleted = 0;
    roundPointsEarned = 0;
    roundFirstTryCorrect = 0;
    roundTarget = chosen.length;
    targetEgg = nextTargetDino();
    loadNextWord();
  }

  // ---------- VoiceSpeller (Strict Letter-Only Speech Recognition) ----------
  const VoiceSpeller = {
    rec: null,
    userWantsMic: false,
    isListening: false,
    pausedForPlayback: false,
    suppressUntil: 0,
    resumeTimer: null,

    setStatus(msg) {
      if (!msg) {
        elVoiceStatus.style.display = "none";
        elVoiceStatus.classList.add("hidden");
        elVoiceStatus.textContent = "";
      } else {
        elVoiceStatus.textContent = msg;
        elVoiceStatus.style.display = "inline-block";
        elVoiceStatus.classList.remove("hidden");
      }
    },

    updateButton() {
      if (!elBtnVoice) return;
      if (this.userWantsMic) {
        elBtnVoice.classList.add("listening");
        elBtnVoice.innerHTML = '🔴 Listening... <kbd class="kbd">4</kbd>';
      } else {
        elBtnVoice.classList.remove("listening");
        elBtnVoice.innerHTML = '🎤 Speak Letters <kbd class="kbd">4</kbd>';
      }
    },

    toggle() {
      if (this.userWantsMic) {
        this.stop(true);
      } else {
        this.start();
      }
    },

    start() {
      if (window.AndroidBridge && typeof window.AndroidBridge.startVoiceListening === "function") {
        this.userWantsMic = true;
        this.pausedForPlayback = false;
        this.updateButton();
        this.setStatus("🎤 Mic on! Say one letter at a time (or 'undo', 'clear', 'check').");
        window.AndroidBridge.startVoiceListening();
        return;
      }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        this.setStatus("🎤 Voice letter-spelling works in Chrome or Edge.");
        return;
      }
      this.userWantsMic = true;
      this.pausedForPlayback = false;
      this.updateButton();
      this.setStatus("🎤 Mic on! Say one letter at a time (or 'undo', 'clear', 'check').");
      this._startRec(SR);
    },

    _handleAlternatives(alts) {
      if (Date.now() < this.suppressUntil || this.pausedForPlayback) return;
      if (anyModalOpen() || roundPhase !== "input" || !currentSlot) return;

      const parsed = parseSpokenLetters(alts, currentSlot.wordObj.word);
      if (parsed.actions.length > 0) {
        const heardLetters = [];
        for (const act of parsed.actions) {
          if (act.type === "char") {
            typeCharacter(act.ch);
            heardLetters.push(act.ch === " " ? "␣" : act.ch.toUpperCase());
          } else if (act.type === "undo") {
            handleBackspace();
            heardLetters.push("⌫");
          } else if (act.type === "clear") {
            SoundFX.playBackspace();
            clearTypedInput();
            heardLetters.push("clear");
          } else if (act.type === "check") {
            handleCheck();
          }
        }
        if (heardLetters.length > 0 && roundPhase === "input") {
          this.setStatus(`🎤 Heard: ${heardLetters.join(" ")}`);
        }
      } else if (parsed.rejectedWholeWord) {
        SoundFX.playTryAgain();
        this.setStatus("🎤 Say one letter at a time — don't say the whole word!");
        elBuddySpeech.textContent = "Say one letter at a time (like C - A - T), not the whole word!";
        renderBuddy("encourage");
      }
    },

    _startRec(SR) {
      if (!this.userWantsMic || this.pausedForPlayback) return;
      if (this.rec) {
        try { this.rec.onend = null; this.rec.abort(); } catch {}
      }
      const rec = new SR();
      rec.lang = "en-US";
      rec.continuous = true;
      rec.interimResults = false;
      rec.maxAlternatives = 3;

      rec.onstart = () => {
        this.isListening = true;
      };

      rec.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (!res.isFinal) continue;
          const alts = [];
          for (let k = 0; k < res.length; k++) {
            alts.push(res[k].transcript);
          }
          this._handleAlternatives(alts);
        }
      };

      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          this.userWantsMic = false;
          this.isListening = false;
          this.updateButton();
          this.setStatus("🎤 Mic blocked on file:// — double-click 'Play Dino Spell.bat' to use your mic!");
        } else if (e.error === "audio-capture") {
          this.userWantsMic = false;
          this.isListening = false;
          this.updateButton();
          this.setStatus("🎤 No microphone found.");
        }
      };

      rec.onend = () => {
        this.isListening = false;
        if (this.userWantsMic && !this.pausedForPlayback) {
          setTimeout(() => this._startRec(SR), 180);
        }
      };

      this.rec = rec;
      try {
        rec.start();
      } catch {
        // ignore double-start race
      }
    },

    stop(clearMsg = false) {
      this.userWantsMic = false;
      this.pausedForPlayback = false;
      this.isListening = false;
      clearTimeout(this.resumeTimer);
      if (window.AndroidBridge && typeof window.AndroidBridge.stopVoiceListening === "function") {
        window.AndroidBridge.stopVoiceListening();
      }
      if (this.rec) {
        try { this.rec.onend = null; this.rec.stop(); } catch {}
        this.rec = null;
      }
      this.updateButton();
      if (clearMsg) this.setStatus("");
    },

    pauseForPlayback() {
      if (!this.userWantsMic) return;
      this.pausedForPlayback = true;
      clearTimeout(this.resumeTimer);
      if (window.AndroidBridge && typeof window.AndroidBridge.stopVoiceListening === "function") {
        window.AndroidBridge.stopVoiceListening();
      }
      if (this.rec) {
        try { this.rec.onend = null; this.rec.stop(); } catch {}
        this.rec = null;
      }
      this.isListening = false;
    },

    resumeAfterPlayback(delayMs = 280) {
      if (!this.userWantsMic) return;
      clearTimeout(this.resumeTimer);
      this.resumeTimer = setTimeout(() => {
        this.pausedForPlayback = false;
        this.suppressUntil = Date.now() + 200;
        if (window.AndroidBridge && typeof window.AndroidBridge.startVoiceListening === "function") {
          if (this.userWantsMic) window.AndroidBridge.startVoiceListening();
          return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SR && this.userWantsMic) this._startRec(SR);
      }, delayMs);
    },
  };

  window.onNativeVoiceResult = function (jsonStr) {
    try {
      const alts = JSON.parse(jsonStr);
      if (Array.isArray(alts)) {
        VoiceSpeller._handleAlternatives(alts);
      }
    } catch {
      // ignore malformed native recognition payload
    }
  };

  window.onNativeVoiceError = function (msg, isFatal) {
    if (isFatal) {
      VoiceSpeller.userWantsMic = false;
      VoiceSpeller.isListening = false;
      VoiceSpeller.updateButton();
    }
    if (msg) VoiceSpeller.setStatus(msg);
  };

  window.onNativeVoiceState = function (isListening) {
    VoiceSpeller.isListening = !!isListening;
    VoiceSpeller.updateButton();
  };

  window.onNativeTtsDone = function () {
    VoiceSpeller.resumeAfterPlayback(280);
  };

  // ---------- Audio Playback ----------
  function playWordAudio(rate = 1.0) {
    if (!currentSlot) return;
    const w = currentSlot.wordObj;
    VoiceSpeller.pauseForPlayback();
    if (!w.audio) {
      speakWordFallback(w.word, rate);
      return;
    }
    try {
      audioPlayer.pause();
      audioPlayer = new Audio(w.audio);
      audioPlayer.playbackRate = rate;
      audioPlayer.onended = () => VoiceSpeller.resumeAfterPlayback(250);
      audioPlayer.onerror = () => speakWordFallback(w.word, rate);
      const p = audioPlayer.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => speakWordFallback(w.word, rate));
      }
    } catch {
      speakWordFallback(w.word, rate);
    }
  }

  function speakWordFallback(text, rate = 1.0) {
    if (window.AndroidBridge && typeof window.AndroidBridge.speakText === "function") {
      window.AndroidBridge.speakText(String(text), Number(rate) || 1.0);
      return;
    }
    if (!("speechSynthesis" in window)) {
      VoiceSpeller.resumeAfterPlayback(250);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = rate;
      u.onend = () => VoiceSpeller.resumeAfterPlayback(250);
      u.onerror = () => VoiceSpeller.resumeAfterPlayback(250);
      window.speechSynthesis.speak(u);
    } catch {
      VoiceSpeller.resumeAfterPlayback(250);
    }
  }

  function readClueAloud() {
    if (!currentSlot) return;
    const w = currentSlot.wordObj;
    const clueText = `${w.pos}. ${w.definition}`;
    VoiceSpeller.pauseForPlayback();
    if (window.AndroidBridge && typeof window.AndroidBridge.speakText === "function") {
      window.AndroidBridge.speakText(clueText, 0.95);
      return;
    }
    if (!("speechSynthesis" in window)) {
      VoiceSpeller.resumeAfterPlayback(280);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clueText);
    u.lang = "en-US";
    u.rate = 0.95;
    u.onend = () => VoiceSpeller.resumeAfterPlayback(280);
    u.onerror = () => VoiceSpeller.resumeAfterPlayback(280);
    window.speechSynthesis.speak(u);
  }

  // ---------- Free-Length Input & Scrambled Tiles (No Length Hint) ----------
  function setupWordInput(wordObj) {
    typedChars = [];
    typedTileIndices = [];

    // Build scrambled tiles from word chars + 5 extra distractor letters so length stays secret!
    const wordChars = stripDiacritics(wordObj.word).toLowerCase().split("");
    const extrasPool = "aeiourstlnmdcpbhfgwy".split("");
    const extraCount = 5;
    const extras = [];
    for (let i = 0; i < extraCount; i++) {
      extras.push(extrasPool[Math.floor(Math.random() * extrasPool.length)]);
    }
    const allChars = [...wordChars, ...extras];
    for (let i = allChars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allChars[i], allChars[j]] = [allChars[j], allChars[i]];
    }
    tileChoices = allChars.map((ch) => ({ ch, used: false }));
  }

  function clearTypedInput() {
    typedChars = [];
    typedTileIndices = [];
    tileChoices.forEach((t) => (t.used = false));
    renderSlotsAndTiles();
  }

  // ---------- Load Word ----------
  function loadNextWord() {
    if (pendingEggReady) {
      hatchNextEgg();
      return;
    }
    if (roundQueue.length === 0) {
      showRoundCompleteModal();
      return;
    }

    currentSlot = roundQueue.shift();
    currentMissedOnce = false;
    roundPhase = "input";

    setupWordInput(currentSlot.wordObj);
    if (VoiceSpeller.userWantsMic) {
      VoiceSpeller.setStatus("🎤 Listening... say one letter at a time (or 'undo', 'clear', 'check').");
    }
    elFeedback.style.display = "none";
    elFeedback.className = "feedback-banner hidden";

    const cheers = currentSlot.isBonusRetry
      ? "Bonus check! Spell this tricky word again for extra confidence!"
      : [
          "Listen closely and spell the word!",
          "Ready, explorer? Earn points to crack the egg!",
          "Hear the word and type it out!",
          "You've got this — spell what you hear!",
        ][Math.floor(Math.random() * 4)];

    renderAll("idle", cheers);
    if (audioUnlocked) {
      playWordAudio(1.0);
      if (state.settings.autoClue) {
        setTimeout(() => readClueAloud(), 1100);
      }
    }
  }

  // ---------- Answer Checking ----------
  function handleCheck() {
    if (roundPhase === "correct_feedback") {
      loadNextWord();
      return;
    }
    if (roundPhase === "retry_feedback") {
      startRetryInput();
      return;
    }

    const rawTyped = typedChars.join("");
    if (!rawTyped.trim()) {
      SoundFX.playTryAgain();
      elBuddySpeech.textContent = "Type the word first, then click CHECK!";
      renderBuddy("encourage");
      return;
    }

    const guess = normalizeForCompare(rawTyped);
    const accepted = currentSlot.wordObj.accepted.map((a) => normalizeForCompare(a));
    const isRight = accepted.includes(guess);

    if (isRight) {
      onSpellSuccess();
    } else {
      onSpellMiss();
    }
  }

  function onSpellSuccess() {
    roundPhase = "correct_feedback";
    const w = currentSlot.wordObj;
    const isFirstTry = !currentMissedOnce;
    const prevTarget = nextTargetDino();
    const prevStage = window.getEggStage(state.stats.eggPoints, prevTarget.cost).stage;

    let earnedPts = 0;
    let streakBonus = 0;

    if (!currentSlot.isBonusRetry) {
      state.stats.totalAttempts += 1;
      if (isFirstTry) {
        state.stats.totalFirstTryCorrect += 1;
        state.stats.currentStreak += 1;
        state.stats.bestStreak = Math.max(state.stats.bestStreak, state.stats.currentStreak);
        roundFirstTryCorrect += 1;
        if (state.stats.currentStreak > 0 && state.stats.currentStreak % 5 === 0) {
          streakBonus = 25;
        }
      } else {
        state.stats.currentStreak = 0;
      }

      earnedPts = getPointsForWord(w, isFirstTry) + streakBonus;
      const quality = isFirstTry ? 5 : 1;
      gradeWordSM2(w.id, quality);

      if (!isFirstTry) {
        const insertAt = Math.min(2, roundQueue.length);
        roundQueue.splice(insertAt, 0, { wordObj: w, isBonusRetry: true });
      }

      roundCompleted += 1;
      roundPointsEarned += earnedPts;
      state.stats.totalStars += 1;
      state.stats.totalPoints += earnedPts;
      state.stats.eggPoints += earnedPts;
      saveState();
    } else {
      earnedPts = 5;
      roundPointsEarned += earnedPts;
      state.stats.totalPoints += earnedPts;
      state.stats.eggPoints += earnedPts;
      saveState();
    }

    targetEgg = nextTargetDino();
    const nextStageInfo = window.getEggStage(state.stats.eggPoints, targetEgg.cost);
    const newStageReached = nextStageInfo.stage > prevStage;
    pendingEggReady = state.stats.eggPoints >= targetEgg.cost;

    // Celebrations!
    SoundFX.playCorrect(state.stats.currentStreak);
    if (!pendingEggReady && earnedPts > 0) {
      SoundFX.playEggCrack();
    }
    const confettiCount = state.stats.currentStreak >= 5 ? 115 : 70;
    FXCanvas.burst(confettiCount, 0.5);

    const praisePool = [
      `ROAR-SOME! "${w.word}" is 100% right!`,
      `SUPER SPELLER! You nailed "${w.word}"!`,
      `DINO-MITE! "${w.word}" powered up the egg!`,
      `BOOM! "${w.word}" — you're a spelling champion!`,
    ];
    const msg = state.stats.currentStreak >= 3
      ? `🔥 ${state.stats.currentStreak} IN A ROW! ${praisePool[Math.floor(Math.random() * praisePool.length)]}`
      : praisePool[Math.floor(Math.random() * praisePool.length)];

    elFeedback.className = "feedback-banner good";
    elFeedback.style.display = "block";
    const extraNote = w.altNote
      ? `<div style="font-size:14px; margin-top:4px;">Also accepted: ${w.altNote}</div>`
      : normalizeForCompare(w.word) !== w.word.toLowerCase()
      ? `<div style="font-size:14px; margin-top:4px;">Official spelling: <strong>${w.word}</strong></div>`
      : "";
    const ptsBadge = streakBonus > 0
      ? `<div class="points-pop">+${earnedPts} pts! (Includes +${streakBonus} Streak Bonus! 🔥)</div>`
      : `<div class="points-pop">+${earnedPts} pts! ⭐</div>`;

    elFeedback.innerHTML = `<div>🌟 Awesome job! 🌟</div><div class="correct-reveal">${w.word}</div>${ptsBadge}${extraNote}`;
    renderAll("happy", msg, { triggerHit: true, newStageReached, earnedPts });
  }

  function onSpellMiss() {
    currentMissedOnce = true;
    roundPhase = "retry_feedback";
    state.stats.currentStreak = 0;
    saveState();

    SoundFX.playTryAgain();

    const w = currentSlot.wordObj;
    elFeedback.className = "feedback-banner retry";
    elFeedback.style.display = "block";
    elFeedback.innerHTML = `
      <div>Almost! Look at the letters carefully, then try again! 💪</div>
      <div class="correct-reveal">${w.word}</div>
    `;

    renderAll("encourage", "Good try! Look closely at the correct spelling below, then tap Try Again!");
  }

  function startRetryInput() {
    roundPhase = "input";
    elFeedback.style.display = "none";
    elFeedback.className = "feedback-banner hidden";
    clearTypedInput();
    playWordAudio(1.0);
    renderAll("idle", "Now spell it from memory — you've got this!");
  }

  // ---------- Egg Hatching & Round Complete Modals ----------
  function renderHatchShellPieces(eggBg) {
    const stroke = "#1e293b";
    return `
      <svg class="hatch-shell-half hatch-shell-left" viewBox="0 0 60 60" aria-hidden="true">
        <path d="M 48 12 C 26 14, 14 32, 16 48 L 36 42 L 30 30 L 44 24 Z" fill="${eggBg}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>
      <svg class="hatch-shell-half hatch-shell-right" viewBox="0 0 60 60" aria-hidden="true">
        <path d="M 12 12 C 34 14, 46 32, 44 48 L 24 42 L 30 30 L 16 24 Z" fill="${eggBg}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>
    `;
  }

  function boopElement(el, clsName = "dino-boop") {
    if (!el) return;
    el.classList.remove(clsName);
    void el.offsetWidth;
    el.classList.add(clsName);
  }

  function hatchNextEgg() {
    if (hatchRevealTimer) {
      clearTimeout(hatchRevealTimer);
      hatchRevealTimer = null;
    }

    pendingEggReady = false;
    const hatchInfo = nextTargetDino();
    const dino = hatchInfo.dino;
    const isGolden = hatchInfo.golden;

    state.stats.eggPoints = Math.max(0, state.stats.eggPoints - hatchInfo.cost);
    state.park.hatched.push({
      id: dino.id,
      golden: isGolden,
      hatchedAt: new Date().toISOString(),
    });
    state.park.activeBuddy = dino.id;
    state.stats.missionsCompleted += 1;
    saveState();

    targetEgg = nextTargetDino();
    pendingEggReady = state.stats.eggPoints >= targetEgg.cost;

    const overlay = document.getElementById("hatch-overlay");
    const card = overlay.querySelector(".hatch-modal-card");
    const kicker = document.getElementById("hatch-kicker");
    const titleEl = document.getElementById("hatch-title");
    const rarityWrap = document.getElementById("hatch-rarity-wrap");
    const stageEl = document.getElementById("hatch-dino-stage");
    const tapHintEl = document.getElementById("hatch-tap-hint");
    const factEl = document.getElementById("hatch-fact");
    const statsEl = document.getElementById("hatch-stats");

    // Phase 1: Dramatic egg shake & buildup
    if (card) {
      card.classList.remove("is-revealed");
      card.classList.add("is-hatching");
    }
    kicker.textContent = "🥚 OH! THE EGG IS HATCHING! 🥚";
    titleEl.textContent = "Watch closely...";
    rarityWrap.innerHTML = "";
    tapHintEl.textContent = "";
    factEl.textContent = "";
    statsEl.textContent = "";
    stageEl.onclick = null;
    stageEl.innerHTML = `<div class="hatch-egg-anim">${window.renderEggSVG(Math.max(1, hatchInfo.cost - 1), hatchInfo.cost, dino.id)}</div>`;

    overlay.classList.remove("hidden");
    SoundFX.playHatchBuildup();
    renderHUD();
    renderBuddy("happy");
    renderEgg();

    // Phase 2: Burst reveal + confetti fireworks + dino's own chiptune cry
    hatchRevealTimer = setTimeout(() => {
      hatchRevealTimer = null;
      if (card) {
        card.classList.remove("is-hatching");
        card.classList.add("is-revealed");
      }

      kicker.textContent = "🎉 EGG HATCHED! 🎉";
      titleEl.textContent = isGolden
        ? `✨ You Hatched Golden ${dino.name}! ✨`
        : `You Hatched ${dino.name} the ${dino.species}!`;
      rarityWrap.innerHTML = `<span class="rarity-badge ${dino.rarity.toLowerCase()}">${dino.rarity}${isGolden ? " • Golden" : ""}</span>`;
      stageEl.innerHTML = `
        <div class="hatch-burst-wrap">
          <div class="hatch-flash-ring"></div>
          ${renderHatchShellPieces(dino.eggBg)}
          <div class="hatch-dino-reveal">${window.renderDinoSVG(dino.id, "happy", isGolden)}</div>
        </div>
      `;
      tapHintEl.textContent = `🔊 Tap ${dino.name} to hear its sound!`;
      factEl.textContent = dino.fact;
      statsEl.textContent =
        `⭐ Total Points: ${state.stats.totalPoints} • Next Egg: ${targetEgg.dino.name} (${state.stats.eggPoints}/${targetEgg.cost} pts)`;

      stageEl.onclick = () => {
        SoundFX.playDinoCry(dino.id);
        boopElement(stageEl.querySelector(".hatch-dino-reveal"), "dino-boop");
      };

      SoundFX.playHatchFanfare(dino.id);
      FXCanvas.launchFireworks();
    }, 1150);
  }

  function showRoundCompleteModal() {
    SoundFX.playHatchFanfare();
    FXCanvas.burst(100, 0.45);
    const needed = Math.max(0, targetEgg.cost - state.stats.eggPoints);
    document.getElementById("round-title").textContent = `Round Complete! +${roundPointsEarned} Points!`;
    document.getElementById("round-egg-preview").innerHTML = window.renderEggSVG(
      state.stats.eggPoints,
      targetEgg.cost,
      targetEgg.dino.id
    );
    document.getElementById("round-stats").innerHTML =
      `⭐ <strong>${roundFirstTryCorrect}/${roundTarget}</strong> spelled cleanly on the first try!<br>` +
      `🥚 Egg Progress: <strong>${state.stats.eggPoints} / ${targetEgg.cost} pts</strong> (only <strong>${needed} pts</strong> left to hatch!)`;
    document.getElementById("round-overlay").classList.remove("hidden");
  }

  // ---------- Rendering ----------
  function renderHUD() {
    const st = state.stats.currentStreak;
    elHudStreak.textContent = `🔥 ${st} Streak`;
    elHudStreak.className = st >= 3 ? "pill-stat streak-hot" : "pill-stat";

    const uniqueHatched = new Set(state.park.hatched.map((h) => h.id)).size;
    elHudDinos.textContent = `🦕 ${uniqueHatched}/${ROSTER.length} Dinos`;

    const tierNames = { "1": "🐝 One Bee", "2": "🐝 Two Bee", "3": "🐝 Three Bee", all: "🐝 All 450" };
    elHudTier.textContent = tierNames[state.settings.tier] || "🐝 All 450";

    elBtnMode.textContent = state.settings.inputMode === "keyboard" ? "⌨️ Keyboard" : "🧩 Letter Tiles";
    elBtnMute.textContent = state.settings.sfxEnabled ? "🔊 SFX On" : "🔇 Muted";

    targetEgg = nextTargetDino();
    const curPts = state.stats.eggPoints;
    const maxPts = targetEgg.cost;
    const pct = Math.min(100, Math.round((curPts / maxPts) * 100));
    elEggMeterLabel.textContent = `🥚 Egg: ${curPts} / ${maxPts} pts`;
    elEggMeterFill.style.width = `${pct}%`;
    elHudTotalPts.textContent = `⭐ ${state.stats.totalPoints} pts`;
    elHudRound.textContent = `Round: ${roundCompleted} / ${roundTarget}`;
  }

  function renderBuddy(mood = "idle") {
    const activeId = state.park.activeBuddy || "sprout";
    const dino = window.getDinoById(activeId);
    const isGolden = state.park.hatched.some((h) => h.id === activeId && h.golden);
    elBuddyStage.innerHTML = window.renderDinoSVG(activeId, mood, isGolden);
    elBuddyCaption.textContent = `Buddy: ${dino.name}`;
  }

  function renderEgg(hitOpts = null) {
    targetEgg = nextTargetDino();
    elEggStage.innerHTML = window.renderEggSVG(state.stats.eggPoints, targetEgg.cost, targetEgg.dino.id);
    const stageInfo = window.getEggStage(state.stats.eggPoints, targetEgg.cost);
    const left = Math.max(0, targetEgg.cost - state.stats.eggPoints);
    elEggStage.classList.toggle("egg-ready", left === 0);
    elEggCaption.textContent = left === 0 ? "Ready to hatch! (Tap egg)" : `${stageInfo.label} • ${left} pts left`;

    if (hitOpts && hitOpts.triggerHit) {
      elEggStage.classList.remove("egg-hit");
      void elEggStage.offsetWidth;
      elEggStage.classList.add("egg-hit");

      const pop = document.createElement("div");
      pop.className = "egg-crack-pop";
      pop.textContent = hitOpts.newStageReached ? "💥 CRACK!" : `✨ +${hitOpts.earnedPts}`;
      elEggStage.appendChild(pop);
      setTimeout(() => {
        elEggStage.classList.remove("egg-hit");
        if (pop.parentNode) pop.remove();
      }, 960);
    }
  }

  function renderSlotsAndTiles() {
    elSlotsArea.className =
      roundPhase === "correct_feedback"
        ? "slots-area state-correct"
        : roundPhase === "retry_feedback"
        ? "slots-area state-retry"
        : "slots-area focused";

    elSlotsArea.innerHTML = "";

    if (typedChars.length === 0 && roundPhase === "input") {
      const ph = document.createElement("span");
      ph.className = "slots-placeholder";
      ph.textContent =
        state.settings.inputMode === "tiles" ? "Tap letter tiles below..." : "Type the word here...";
      elSlotsArea.appendChild(ph);
      if (state.settings.inputMode === "keyboard") {
        const cur = document.createElement("span");
        cur.className = "typing-cursor";
        elSlotsArea.appendChild(cur);
      }
    } else {
      const targetStr = currentSlot ? currentSlot.wordObj.word : "";
      typedChars.forEach((ch, idx) => {
        const box = document.createElement("div");
        let cls = "letter-slot";
        if (ch === " ") cls += " space-slot";

        if (roundPhase === "correct_feedback") {
          cls += " slot-good";
          box.style.setProperty("--delay", `${idx * 45}ms`);
        } else if (roundPhase === "retry_feedback") {
          const targetCh = targetStr[idx] || "";
          const match = normalizeForCompare(ch) === normalizeForCompare(targetCh);
          cls += match ? " slot-good" : " slot-fix";
        } else {
          cls += " filled";
        }

        box.className = cls;
        box.textContent = ch === " " ? "␣" : ch;

        if (roundPhase === "input" && state.settings.inputMode === "tiles") {
          box.style.cursor = "pointer";
          box.title = "Tap to remove letter";
          box.onclick = (e) => {
            e.stopPropagation();
            removeTypedTileAt(idx);
          };
        }
        elSlotsArea.appendChild(box);
      });

      if (roundPhase === "input" && state.settings.inputMode === "keyboard") {
        const cur = document.createElement("span");
        cur.className = "typing-cursor";
        elSlotsArea.appendChild(cur);
      }
    }

    if (state.settings.inputMode === "tiles" && roundPhase === "input") {
      elTilesTray.style.display = "flex";
      elTilesTray.innerHTML = "";
      tileChoices.forEach((tile, tIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn tile-btn" + (tile.used ? " used" : "");
        btn.textContent = tile.ch === " " ? "␣" : tile.ch;
        btn.onclick = () => pickTile(tIdx);
        elTilesTray.appendChild(btn);
      });
      elInputTip.innerHTML = "Tap the yellow letter tiles in order to spell the word!";
    } else {
      elTilesTray.style.display = "none";
      elInputTip.innerHTML =
        roundPhase === "correct_feedback"
          ? "Press <strong>Enter</strong> for the next word! • Shortcuts: <strong>1</strong>/<strong>Tab</strong> Word • <strong>2</strong> Slow • <strong>3</strong> Clue • <strong>4</strong> Mic"
          : "Type letters on your keyboard &amp; press <strong>Enter</strong> • Shortcuts: <strong>1</strong> (or <strong>Tab</strong>) Word • <strong>2</strong> Slow • <strong>3</strong> Clue • <strong>4</strong> Mic";
    }
  }

  function renderActionButtons() {
    elSubmitRow.innerHTML = "";
    if (roundPhase === "input") {
      const clr = document.createElement("button");
      clr.type = "button";
      clr.className = "btn btn-clear";
      clr.textContent = "⌫ Clear";
      clr.onclick = () => {
        SoundFX.playBackspace();
        clearTypedInput();
      };

      const chk = document.createElement("button");
      chk.type = "button";
      chk.className = "btn btn-check";
      chk.textContent = "CHECK! ✨";
      chk.onclick = handleCheck;

      elSubmitRow.appendChild(clr);
      elSubmitRow.appendChild(chk);
    } else if (roundPhase === "retry_feedback") {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "btn btn-next";
      retry.textContent = "TRY AGAIN! 💪";
      retry.onclick = startRetryInput;
      elSubmitRow.appendChild(retry);
    } else if (roundPhase === "correct_feedback") {
      const nxt = document.createElement("button");
      nxt.type = "button";
      nxt.className = "btn btn-next";
      nxt.textContent = pendingEggReady ? "HATCH THE EGG! 🥚✨" : "NEXT WORD! →";
      nxt.onclick = loadNextWord;
      elSubmitRow.appendChild(nxt);
    }
  }

  function renderAll(buddyMood = "idle", speechText = null, eggHitOpts = null) {
    renderHUD();
    renderBuddy(buddyMood);
    renderEgg(eggHitOpts);

    if (currentSlot) {
      const w = currentSlot.wordObj;
      const ptsVal = { 1: 10, 2: 25, 3: 50 }[w.tier] || 10;
      elWordPos.textContent = w.pos;
      elWordDef.textContent = w.definition;
      const srsInfo = state.srs[w.id] ? "Review" : "New Word";
      elWordMeta.textContent = `Word #${w.id} • ${w.tierLabel} (+${ptsVal} pts) • ${srsInfo}`;
    }
    if (speechText !== null) {
      elBuddySpeech.textContent = speechText;
    }

    renderSlotsAndTiles();
    renderActionButtons();
  }

  // ---------- Tile Mode Helpers ----------
  function pickTile(tIdx) {
    if (roundPhase !== "input" || tileChoices[tIdx].used) return;
    tileChoices[tIdx].used = true;
    typedChars.push(tileChoices[tIdx].ch);
    typedTileIndices.push(tIdx);
    SoundFX.playPop();
    renderSlotsAndTiles();
  }

  function removeTypedTileAt(posIdx) {
    const tIdx = typedTileIndices[posIdx];
    if (typeof tIdx === "number" && tileChoices[tIdx]) {
      tileChoices[tIdx].used = false;
    }
    typedChars.splice(posIdx, 1);
    typedTileIndices.splice(posIdx, 1);
    SoundFX.playBackspace();
    renderSlotsAndTiles();
  }

  // ---------- Keyboard Handling ----------
  function typeCharacter(ch) {
    if (roundPhase !== "input") return;
    if (ch === " ") {
      if (typedChars.length === 0 || typedChars[typedChars.length - 1] === " ") return;
      typedChars.push(" ");
      SoundFX.playPop();
      renderSlotsAndTiles();
      return;
    }
    if (ch === "-") {
      if (typedChars.length === 0 || typedChars[typedChars.length - 1] === "-") return;
      typedChars.push("-");
      SoundFX.playPop();
      renderSlotsAndTiles();
      return;
    }
    if (!isAlphaChar(ch)) return;
    typedChars.push(ch.toLowerCase());
    SoundFX.playPop();
    renderSlotsAndTiles();
  }

  function handleBackspace() {
    if (roundPhase !== "input" || typedChars.length === 0) return;
    if (state.settings.inputMode === "tiles") {
      removeTypedTileAt(typedChars.length - 1);
    } else {
      typedChars.pop();
      SoundFX.playBackspace();
      renderSlotsAndTiles();
    }
  }

  function anyModalOpen() {
    return (
      !document.getElementById("welcome-overlay").classList.contains("hidden") ||
      !document.getElementById("round-overlay").classList.contains("hidden") ||
      !document.getElementById("hatch-overlay").classList.contains("hidden") ||
      !document.getElementById("park-overlay").classList.contains("hidden") ||
      !document.getElementById("parents-overlay").classList.contains("hidden")
    );
  }

  document.addEventListener("keydown", (e) => {
    if (anyModalOpen()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "1" || e.key === "Tab") {
      e.preventDefault();
      playWordAudio(1.0);
      return;
    }
    if (e.key === "2") {
      e.preventDefault();
      playWordAudio(0.72);
      return;
    }
    if (e.key === "3") {
      e.preventDefault();
      readClueAloud();
      return;
    }
    if (e.key === "4") {
      e.preventDefault();
      VoiceSpeller.toggle();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      handleCheck();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      handleBackspace();
      return;
    }
    if (e.key === " " || e.key === "-" || (e.key.length === 1 && isAlphaChar(e.key))) {
      e.preventDefault();
      typeCharacter(e.key);
    }
  });

  const MOBILE_SENTINEL = "\u200B";
  function resetMobileSentinel() {
    elMobileInput.value = MOBILE_SENTINEL;
    try {
      elMobileInput.setSelectionRange(1, 1);
    } catch {}
  }

  elSlotsArea.addEventListener("click", () => {
    if (state.settings.inputMode === "keyboard" && roundPhase === "input") {
      resetMobileSentinel();
      elMobileInput.focus({ preventScroll: true });
      resetMobileSentinel();
    }
  });
  elMobileInput.addEventListener("beforeinput", (e) => {
    if (e.inputType === "insertLineBreak") {
      e.preventDefault();
      handleCheck();
      return;
    }
    if (e.inputType === "deleteContentBackward" && elMobileInput.value.length === 0) {
      e.preventDefault();
      handleBackspace();
      resetMobileSentinel();
    }
  });
  elMobileInput.addEventListener("input", (e) => {
    const raw = e.target.value;
    if (raw === "") {
      handleBackspace();
      resetMobileSentinel();
      return;
    }
    const clean = raw.replace(/\u200B/g, "");
    for (const ch of clean) {
      if (ch === " " || ch === "-" || isAlphaChar(ch)) typeCharacter(ch);
    }
    resetMobileSentinel();
  });

  window.onAndroidBack = function () {
    const closable = [
      { id: "parents-overlay", action: () => document.getElementById("btn-close-parents").click() },
      { id: "park-overlay", action: () => document.getElementById("btn-close-park").click() },
      { id: "round-overlay", action: () => document.getElementById("btn-next-round").click() },
      { id: "hatch-overlay", action: () => {
        const card = document.querySelector("#hatch-overlay .hatch-modal-card");
        if (card && !card.classList.contains("is-hatching")) {
          document.getElementById("btn-next-mission").click();
        }
      } },
    ];
    for (const item of closable) {
      const el = document.getElementById(item.id);
      if (el && !el.classList.contains("hidden")) {
        item.action();
        return "closed";
      }
    }
    return "exit";
  };

  // ---------- Modals: Dino Park & Parent Corner ----------
  function openParkModal(boopDinoId = null) {
    const grid = document.getElementById("park-grid");
    grid.innerHTML = "";
    const hatchedMap = {};
    for (const h of state.park.hatched) {
      hatchedMap[h.id] = hatchedMap[h.id] && hatchedMap[h.id].golden ? hatchedMap[h.id] : h;
    }

    ROSTER.forEach((dino, idx) => {
      const unlocked = hatchedMap[dino.id];
      const tile = document.createElement("div");
      const isBuddy = state.park.activeBuddy === dino.id;
      tile.className = "park-tile" + (unlocked ? " unlocked" : "") + (isBuddy ? " active-buddy" : "");
      if (unlocked) {
        tile.innerHTML = `
          ${window.renderDinoSVG(dino.id, isBuddy ? "happy" : "idle", unlocked.golden)}
          <div class="park-name">${unlocked.golden ? "✨ " : ""}${dino.name}</div>
          <span class="rarity-badge ${dino.rarity.toLowerCase()}">${dino.rarity}</span>
          <div class="park-sub">${isBuddy ? "⭐ Active Buddy" : dino.species}</div>
        `;
        if (boopDinoId === dino.id) {
          tile.classList.add("tile-boop");
        }
        tile.onclick = () => {
          state.park.activeBuddy = dino.id;
          saveState();
          SoundFX.playDinoCry(dino.id);
          openParkModal(dino.id);
          renderBuddy("happy");
          boopElement(elBuddyStage, "dino-boop");
        };
      } else {
        tile.innerHTML = `
          ${window.renderEggSVG(0, dino.eggCost, dino.id)}
          <div class="park-name">Egg #${idx + 1}</div>
          <span class="rarity-badge ${dino.rarity.toLowerCase()}">${dino.rarity}</span>
          <div class="park-sub">${dino.eggCost} pts to hatch</div>
        `;
      }
      grid.appendChild(tile);
    });

    document.getElementById("park-overlay").classList.remove("hidden");
  }

  function openParentsModal() {
    const today = todayDayNumber();
    const tierWords = getTierWords();
    let mastered = 0;
    let learning = 0;
    let due = 0;
    const tricky = [];

    for (const w of tierWords) {
      const r = state.srs[w.id];
      if (!r) continue;
      if (r.interval >= 7) mastered += 1;
      else learning += 1;
      if (r.dueDay <= today) due += 1;
      if (r.lapses > 0) tricky.push({ word: w.word, id: w.id, lapses: r.lapses });
    }

    const acc = state.stats.totalAttempts
      ? Math.round((state.stats.totalFirstTryCorrect / state.stats.totalAttempts) * 100)
      : 100;

    document.getElementById("parent-stats-grid").innerHTML = `
      <div class="stat-card"><div class="stat-val">${mastered}</div><div class="stat-lbl">Mastered (7d+)</div></div>
      <div class="stat-card"><div class="stat-val">${learning}</div><div class="stat-lbl">Learning</div></div>
      <div class="stat-card"><div class="stat-val">${due}</div><div class="stat-lbl">Due Today</div></div>
      <div class="stat-card"><div class="stat-val">${acc}%</div><div class="stat-lbl">1st-Try Accuracy</div></div>
      <div class="stat-card"><div class="stat-val">${state.stats.totalPoints}</div><div class="stat-lbl">Total Points</div></div>
      <div class="stat-card"><div class="stat-val">${state.park.hatched.length}</div><div class="stat-lbl">Dinos Hatched</div></div>
    `;

    document.getElementById("sel-tier").value = state.settings.tier;
    document.getElementById("sel-mission-size").value = String(state.settings.missionSize);
    document.getElementById("chk-auto-clue").checked = !!state.settings.autoClue;
    document.getElementById("chk-sfx").checked = !!state.settings.sfxEnabled;

    const trickyEl = document.getElementById("tricky-list");
    if (tricky.length === 0) {
      trickyEl.textContent = "No tricky words yet!";
    } else {
      tricky.sort((a, b) => b.lapses - a.lapses);
      trickyEl.innerHTML = tricky
        .slice(0, 20)
        .map((t) => `<span style="display:inline-block; margin:2px 8px 2px 0;"><strong>${t.word}</strong> (#${t.id}, ${t.lapses}x)</span>`)
        .join("");
    }

    document.getElementById("parents-overlay").classList.remove("hidden");
  }

  // ---------- Wire UI Events ----------
  elBuddyStage.onclick = () => {
    const activeId = state.park.activeBuddy || "sprout";
    SoundFX.playDinoCry(activeId);
    boopElement(elBuddyStage, "dino-boop");
  };

  elEggStage.onclick = () => {
    const tgt = nextTargetDino();
    if (pendingEggReady || state.stats.eggPoints >= tgt.cost) {
      hatchNextEgg();
    }
  };

  document.getElementById("btn-start-adventure").onclick = () => {
    audioUnlocked = true;
    SoundFX.ensure();
    SoundFX.playDinoCry(state.park.activeBuddy || "sprout");
    document.getElementById("welcome-overlay").classList.add("hidden");
    playWordAudio(1.0);
    if (state.settings.autoClue) {
      setTimeout(() => readClueAloud(), 1100);
    }
  };

  document.getElementById("btn-hear").onclick = () => playWordAudio(1.0);
  document.getElementById("btn-slow").onclick = () => playWordAudio(0.72);
  document.getElementById("btn-read-clue").onclick = readClueAloud;
  document.getElementById("btn-voice").onclick = () => VoiceSpeller.toggle();

  elBtnMode.onclick = () => {
    state.settings.inputMode = state.settings.inputMode === "keyboard" ? "tiles" : "keyboard";
    saveState();
    clearTypedInput();
    renderHUD();
    renderSlotsAndTiles();
  };

  elBtnMute.onclick = () => {
    state.settings.sfxEnabled = !state.settings.sfxEnabled;
    saveState();
    renderHUD();
  };

  document.getElementById("btn-open-park").onclick = openParkModal;
  document.getElementById("btn-close-park").onclick = () => {
    document.getElementById("park-overlay").classList.add("hidden");
    if (pendingEggReady) {
      hatchNextEgg();
    } else if (roundQueue.length === 0 && roundPhase === "correct_feedback") {
      buildRound();
    }
  };

  document.getElementById("btn-open-parents").onclick = openParentsModal;
  document.getElementById("btn-close-parents").onclick = () => {
    document.getElementById("parents-overlay").classList.add("hidden");
  };

  document.getElementById("btn-round-park").onclick = () => {
    document.getElementById("round-overlay").classList.add("hidden");
    openParkModal();
  };
  document.getElementById("btn-next-round").onclick = () => {
    document.getElementById("round-overlay").classList.add("hidden");
    buildRound();
  };

  document.getElementById("btn-hatch-park").onclick = () => {
    if (hatchRevealTimer) {
      clearTimeout(hatchRevealTimer);
      hatchRevealTimer = null;
    }
    document.getElementById("hatch-overlay").classList.add("hidden");
    openParkModal();
  };
  document.getElementById("btn-next-mission").onclick = () => {
    if (hatchRevealTimer) {
      clearTimeout(hatchRevealTimer);
      hatchRevealTimer = null;
    }
    document.getElementById("hatch-overlay").classList.add("hidden");
    if (pendingEggReady) {
      hatchNextEgg();
    } else if (roundQueue.length === 0) {
      buildRound();
    } else {
      loadNextWord();
    }
  };

  document.getElementById("sel-tier").onchange = (e) => {
    state.settings.tier = e.target.value;
    saveState();
    buildRound();
    openParentsModal();
  };

  document.getElementById("sel-mission-size").onchange = (e) => {
    state.settings.missionSize = Number(e.target.value);
    saveState();
    buildRound();
    openParentsModal();
  };

  document.getElementById("chk-auto-clue").onchange = (e) => {
    state.settings.autoClue = e.target.checked;
    saveState();
  };

  document.getElementById("chk-sfx").onchange = (e) => {
    state.settings.sfxEnabled = e.target.checked;
    saveState();
    renderHUD();
  };

  document.getElementById("btn-master-tier1").onclick = () => {
    const today = todayDayNumber();
    for (const w of WORDS) {
      if (w.tier === 1) {
        const prev = state.srs[w.id] || { ease: 2.5, lapses: 0, seen: 0, correct: 0 };
        state.srs[w.id] = {
          ...prev,
          reps: Math.max(prev.reps || 0, 3),
          interval: Math.max(prev.interval || 0, 14),
          dueDay: today + 14,
        };
      }
    }
    saveState();
    buildRound();
    openParentsModal();
  };

  document.getElementById("btn-export-save").onclick = () => {
    const payload = JSON.stringify(state, null, 2);
    if (window.AndroidBridge && typeof window.AndroidBridge.exportBackup === "function") {
      window.AndroidBridge.exportBackup(payload, "dino_spell_hatchery_backup.json");
      return;
    }
    const blob = new Blob([payload], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "dino_spell_hatchery_backup.json";
    a.click();
  };

  document.getElementById("file-import-save").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (imported && imported.srs && imported.settings) {
          state = imported;
          saveState();
          buildRound();
          openParentsModal();
        }
      } catch {
        alert("Could not read that backup file.");
      }
    };
    reader.readAsText(file);
  };

  document.getElementById("btn-reset-save").onclick = () => {
    if (confirm("Reset all Dino Spell Hatchery progress, hatched dinos, points, and SRS history?")) {
      state = defaultState();
      saveState();
      buildRound();
      openParentsModal();
    }
  };

  // ---------- Init ----------
  FXCanvas.init();
  document.getElementById("welcome-dinos").innerHTML =
    window.renderDinoSVG("sprout", "happy") + window.renderEggSVG(110, 200, "chomp");
  const seenCount = Object.keys(state.srs).length;
  document.getElementById("welcome-summary").textContent =
    seenCount > 0
      ? `Welcome back! ${seenCount} words practiced • ${state.stats.totalPoints} total points • ${state.park.hatched.length} dinos hatched`
      : `450 Spelling Bee words ready • 30 collectible dinosaurs to hatch!`;

  buildRound();
})();
