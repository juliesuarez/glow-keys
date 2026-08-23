/* Glow Keys — a first-keyboard learning app for young children.
   Tap or press a letter: it glows, a voice says the letter, then the word,
   and the stage shows a picture + builds the word. Works fully offline.

   Copyright (c) 2026 Julie Nakawesi. Licensed under the MIT License. */

"use strict";

// Letter -> list of { word, emoji }. Tapping a letter cycles through its words.
// The order here MUST match the generated audio clips audio/<letter><index>.wav.
const LETTERS = {
  A: [{ word: "Apple", emoji: "🍎" }, { word: "Ant", emoji: "🐜" }, { word: "Airplane", emoji: "✈️" }],
  B: [{ word: "Ball", emoji: "⚽" }, { word: "Banana", emoji: "🍌" }, { word: "Bear", emoji: "🐻" }],
  C: [{ word: "Cat", emoji: "🐱" }, { word: "Car", emoji: "🚗" }, { word: "Cake", emoji: "🍰" }],
  D: [{ word: "Dog", emoji: "🐶" }, { word: "Duck", emoji: "🦆" }, { word: "Drum", emoji: "🥁" }],
  E: [{ word: "Elephant", emoji: "🐘" }, { word: "Egg", emoji: "🥚" }, { word: "Eagle", emoji: "🦅" }],
  F: [{ word: "Fish", emoji: "🐟" }, { word: "Frog", emoji: "🐸" }, { word: "Flower", emoji: "🌸" }],
  G: [{ word: "Grapes", emoji: "🍇" }, { word: "Goat", emoji: "🐐" }, { word: "Gift", emoji: "🎁" }],
  H: [{ word: "Hat", emoji: "🎩" }, { word: "Horse", emoji: "🐴" }, { word: "House", emoji: "🏠" }],
  I: [{ word: "Ice cream", emoji: "🍦" }, { word: "Ice", emoji: "🧊" }, { word: "Island", emoji: "🏝️" }],
  J: [{ word: "Juice", emoji: "🧃" }, { word: "Jellyfish", emoji: "🪼" }, { word: "Jacket", emoji: "🧥" }],
  K: [{ word: "Kite", emoji: "🪁" }, { word: "Key", emoji: "🔑" }, { word: "Kangaroo", emoji: "🦘" }],
  L: [{ word: "Lion", emoji: "🦁" }, { word: "Leaf", emoji: "🍃" }, { word: "Lemon", emoji: "🍋" }],
  M: [{ word: "Monkey", emoji: "🐵" }, { word: "Moon", emoji: "🌙" }, { word: "Mouse", emoji: "🐭" }],
  N: [{ word: "Nest", emoji: "🪺" }, { word: "Nose", emoji: "👃" }, { word: "Nut", emoji: "🥜" }],
  O: [{ word: "Orange", emoji: "🍊" }, { word: "Owl", emoji: "🦉" }, { word: "Octopus", emoji: "🐙" }],
  P: [{ word: "Pig", emoji: "🐷" }, { word: "Pizza", emoji: "🍕" }, { word: "Pencil", emoji: "✏️" }],
  Q: [{ word: "Queen", emoji: "👑" }, { word: "Question", emoji: "❓" }, { word: "Quiet", emoji: "🤫" }],
  R: [{ word: "Rabbit", emoji: "🐰" }, { word: "Rainbow", emoji: "🌈" }, { word: "Rocket", emoji: "🚀" }],
  S: [{ word: "Sun", emoji: "☀️" }, { word: "Snake", emoji: "🐍" }, { word: "Star", emoji: "⭐" }],
  T: [{ word: "Tiger", emoji: "🐯" }, { word: "Tree", emoji: "🌳" }, { word: "Train", emoji: "🚂" }],
  U: [{ word: "Umbrella", emoji: "☂️" }, { word: "Unicorn", emoji: "🦄" }, { word: "Up", emoji: "⬆️" }],
  V: [{ word: "Van", emoji: "🚐" }, { word: "Violin", emoji: "🎻" }, { word: "Volcano", emoji: "🌋" }],
  W: [{ word: "Whale", emoji: "🐳" }, { word: "Watermelon", emoji: "🍉" }, { word: "Wolf", emoji: "🐺" }],
  X: [{ word: "Xylophone", emoji: "🎵" }, { word: "X-ray", emoji: "🩻" }],
  Y: [{ word: "Yam", emoji: "🍠" }, { word: "Yo-yo", emoji: "🪀" }, { word: "Yarn", emoji: "🧶" }],
  Z: [{ word: "Zebra", emoji: "🦓" }, { word: "Zero", emoji: "0️⃣" }, { word: "Zip", emoji: "🤐" }],
};

const LAYOUTS = {
  ABC: [
    "ABCDEFG",
    "HIJKLMN",
    "OPQRSTU",
    "VWXYZ",
  ],
  QWERTY: [
    "QWERTYUIOP",
    "ASDFGHJKL",
    "ZXCVBNM",
  ],
};

// A cheerful color per letter, stable across layouts.
function letterColor(letter) {
  const i = letter.charCodeAt(0) - 65; // A=0
  return `hsl(${Math.round((i / 26) * 360)}, 85%, 62%)`;
}

// ---------- DOM ----------
const keyboardEl = document.getElementById("keyboard");
const stageEl = document.getElementById("stage");
const stageInner = document.getElementById("stage-inner");
const bigUpper = document.getElementById("big-upper");
const bigLower = document.getElementById("big-lower");
const emojiEl = document.getElementById("emoji");
const wordEl = document.getElementById("word");
const appEl = document.getElementById("app");
const layoutBtn = document.getElementById("layout-btn");
const soundBtn = document.getElementById("sound-btn");
const installBtn = document.getElementById("install-btn");
const modeBtn = document.getElementById("mode-btn");
const builderEl = document.getElementById("builder");
const trayEl = document.getElementById("tray");
const trayEmojiEl = document.getElementById("tray-emoji");
const sayBtn = document.getElementById("say-btn");
const backBtn = document.getElementById("back-btn");
const clearBtn = document.getElementById("clear-btn");

let currentLayout = localStorage.getItem("gk-layout") || "ABC";
let soundOn = localStorage.getItem("gk-sound") !== "off";

// ---------- Speech ----------
let voice = null;
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const voices = speechSynthesis.getVoices();
  // Prefer a clear English voice; fall back to the first available.
  voice =
    voices.find(v => /en[-_]?(US|GB)/i.test(v.lang) && /female|zira|samantha|google/i.test(v.name)) ||
    voices.find(v => /^en/i.test(v.lang)) ||
    voices[0] || null;
}
if ("speechSynthesis" in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

function say(text, rate = 0.9) {
  if (!soundOn || !("speechSynthesis" in window)) return;
  if (!voice) pickVoice(); // iOS often never fires onvoiceschanged; pick lazily
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = (voice && voice.lang) || "en-US"; // helps iOS choose a voice
  u.rate = rate;
  u.pitch = 1.25; // a touch higher = friendlier for kids
  speechSynthesis.speak(u);
}

// A short glassy "pop" via WebAudio, in case speech is unavailable/muted-late.
let audioCtx = null;
function pop() {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(660, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(990, audioCtx.currentTime + 0.08);
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.18);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + 0.2);
  } catch (e) { /* ignore */ }
}

// iOS/Safari block sound until a real user gesture "unlocks" it. Run this once,
// synchronously inside the first tap, to prime both WebAudio and speech.
let audioUnlocked = false;
function unlockAudio() {
  audioUnlocked = true;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) { /* ignore */ }
  if ("speechSynthesis" in window) {
    try {
      speechSynthesis.cancel();
      const warm = new SpeechSynthesisUtterance(" ");
      warm.volume = 0; // silent primer, just to unlock the engine
      speechSynthesis.speak(warm);
    } catch (e) { /* ignore */ }
    pickVoice();
  }
}

// ---------- Bundled voice clips ----------
// Pre-recorded "Letter... Word" audio (e.g. "A. Apple."). These play as MEDIA,
// which — unlike speechSynthesis — works in an installed iOS home-screen app
// AND is not silenced by the iPhone ring/silent switch. Live text-to-speech is
// only a fallback for the rare case a clip can't play.
const clips = {};
function getClip(name) {
  let a = clips[name];
  if (!a) {
    a = new Audio("audio/" + name + ".wav");
    a.preload = "auto";
    clips[name] = a;
  }
  return a;
}

// Play clip audio/<name>.wav; fall back to live speech of "letter, word".
function playSound(name, letter, word) {
  if (!soundOn) return;
  let clipOk = false;
  try {
    const a = getClip(name);
    a.currentTime = 0;
    const p = a.play();
    clipOk = true;
    if (p && p.catch) p.catch(() => speakFallback(letter, word)); // async failure
  } catch (e) {
    clipOk = false;
  }
  if (!clipOk) speakFallback(letter, word);
}

function speakFallback(letter, word) {
  if (!soundOn) return;
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    speechSynthesis.resume();
    say(letter, 0.85);
    say(word, 0.9);
  } else {
    pop();
  }
}

function stopClips() {
  Object.values(clips).forEach(a => { try { a.pause(); } catch (e) {} });
}

// ---------- Interaction ----------
let lastPlay = 0;
const wordIndex = {}; // which word each letter is currently showing

function activate(letter) {
  const list = LETTERS[letter];
  if (!list) return;

  const now = performance.now();
  const rapid = now - lastPlay < 120; // debounce doubled events (touch+click)
  lastPlay = now;
  if (rapid) return;

  // Pick the current word for this letter, then advance for next tap.
  const idx = wordIndex[letter] || 0;
  const item = list[idx];
  wordIndex[letter] = (idx + 1) % list.length;

  const color = letterColor(letter);
  appEl.classList.add("playing");

  // Stage: big letters + color
  document.documentElement.style.setProperty("--letter-color", color);
  bigUpper.textContent = letter;
  bigLower.textContent = letter.toLowerCase();

  // Emoji picture
  emojiEl.textContent = item.emoji;

  // Build the word, letter by letter
  wordEl.innerHTML = "";
  [...item.word].forEach((ch, idx) => {
    const s = document.createElement("span");
    s.className = "wl" + (idx === 0 ? " first" : "");
    // Use a non-breaking space so gaps between words don't collapse in flex.
    s.textContent = ch === " " ? " " : ch;
    s.style.animationDelay = (idx * 0.05) + "s";
    wordEl.appendChild(s);
  });

  // A little bounce + sparkles
  stageInner.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }],
    { duration: 260, easing: "ease-out" }
  );
  sparkle();

  // Glow the matching key
  const keyEl = keyboardEl.querySelector(`[data-letter="${letter}"]`);
  if (keyEl) {
    keyEl.classList.add("glow");
    setTimeout(() => keyEl.classList.remove("glow"), 380);
  }

  // Sound: play the bundled "letter + word" clip for this word (reliable in
  // installed iOS apps); falls back to live speech only if the clip can't play.
  playSound(letter.toLowerCase() + idx, letter, item.word);
}

function sparkle(host = stageEl) {
  const marks = ["✨", "⭐", "🌟", "💫"];
  const rect = host.getBoundingClientRect();
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.textContent = marks[i % marks.length];
    const ang = (Math.PI * 2 * i) / 7 + Math.random();
    const dist = 90 + Math.random() * 70;
    s.style.left = cx + "px";
    s.style.top = cy + "px";
    s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
    host.appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}

// Play a list of clips one after another (e.g. sound out C, A, T), then onDone.
function playSequence(names, onDone) {
  if (!soundOn) { if (onDone) onDone(); return; }
  let i = 0;
  const next = () => {
    if (i >= names.length) { if (onDone) onDone(); return; }
    const a = getClip(names[i++]);
    a.currentTime = 0;
    a.onended = () => { a.onended = null; next(); };
    const p = a.play();
    if (p && p.catch) p.catch(() => { a.onended = null; next(); });
  };
  next();
}

// ---------- Word builder ----------
// Simple, spellable words the builder celebrates (must have matching
// audio/word-<word>.wav clips).
const DICT = {
  cat: "🐱", dog: "🐶", sun: "☀️", hat: "🎩", pig: "🐷", cow: "🐄", bee: "🐝",
  bus: "🚌", car: "🚗", cup: "☕", bed: "🛏️", box: "📦", egg: "🥚", ant: "🐜",
  bat: "🦇", fox: "🦊", owl: "🦉", fish: "🐟", frog: "🐸", star: "⭐",
  tree: "🌳", moon: "🌙", ball: "⚽", duck: "🦆",
};

let buildMode = false;
let trayLetters = [];

function setMode(build) {
  buildMode = build;
  document.body.classList.toggle("mode-build", build);
  modeBtn.textContent = build ? "🎈 Play" : "🔤 Build";
  if (build) { trayLetters = []; renderTray(); }
}

function renderTray() {
  trayEl.innerHTML = "";
  trayLetters.forEach((L, idx) => {
    const s = document.createElement("span");
    s.className = "tl";
    s.textContent = L;
    s.style.setProperty("--tc", letterColor(L));
    s.style.animationDelay = (idx * 0.02) + "s";
    trayEl.appendChild(s);
  });
}

function currentWord() {
  return trayLetters.join("").toLowerCase();
}

function checkMatch(loud) {
  const w = currentWord();
  if (DICT[w]) {
    trayEmojiEl.textContent = DICT[w];
    sparkle(builderEl);
    if (loud) playSequence(["word-" + w, "ui-yay"]);
    else playSound("ui-yay", w, w); // quick cheer while typing
    return true;
  }
  trayEmojiEl.textContent = "";
  return false;
}

function addLetter(letter) {
  const now = performance.now();
  if (now - lastPlay < 120) return; // debounce doubled events
  lastPlay = now;
  if (trayLetters.length >= 12) return;

  trayLetters.push(letter);
  renderTray();

  // Glow the key and say the letter name.
  const keyEl = keyboardEl.querySelector(`[data-letter="${letter}"]`);
  if (keyEl) {
    keyEl.classList.add("glow");
    setTimeout(() => keyEl.classList.remove("glow"), 380);
  }
  playSound("ltr-" + letter.toLowerCase(), letter, letter);

  checkMatch(false);
}

function backspaceLetter() {
  trayLetters.pop();
  renderTray();
  checkMatch(false);
}

function clearTray() {
  trayLetters = [];
  renderTray();
  trayEmojiEl.textContent = "";
}

function sayWord() {
  if (!trayLetters.length) return;
  const names = trayLetters.map(L => "ltr-" + L.toLowerCase());
  playSequence(names, () => checkMatch(true));
}

// ---------- Build keyboard ----------
function renderKeyboard() {
  keyboardEl.innerHTML = "";
  LAYOUTS[currentLayout].forEach(rowStr => {
    const row = document.createElement("div");
    row.className = "krow";
    [...rowStr].forEach(letter => {
      const btn = document.createElement("button");
      btn.className = "key";
      btn.type = "button";
      btn.textContent = letter;
      btn.dataset.letter = letter;
      btn.style.setProperty("--kc", letterColor(letter));
      btn.setAttribute("aria-label", `${letter}, ${LETTERS[letter][0].word}`);
      row.appendChild(btn);
    });
    keyboardEl.appendChild(row);
  });
  layoutBtn.textContent = currentLayout;
}

// A key was pressed: in Play mode learn the letter; in Build mode add it to
// the word being spelled.
function onKey(letter) {
  if (buildMode) addLetter(letter);
  else activate(letter);
}

// Use pointerdown for instant, unified touch/mouse response.
keyboardEl.addEventListener("pointerdown", e => {
  const key = e.target.closest(".key");
  if (!key) return;
  e.preventDefault();
  // First real tap: unlock audio + speech (required on iOS). Then keep the
  // audio context awake on later taps.
  if (!audioUnlocked) unlockAudio();
  else if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  onKey(key.dataset.letter);
});

// Physical keyboard (laptop mode): light up the matching on-screen key.
window.addEventListener("keydown", e => {
  if (e.repeat) return;
  const k = e.key.toUpperCase();
  if (k.length === 1 && k >= "A" && k <= "Z") {
    onKey(k);
  } else if (buildMode && e.key === "Backspace") {
    e.preventDefault();
    backspaceLetter();
  }
});

// ---------- Controls ----------
layoutBtn.addEventListener("click", () => {
  currentLayout = currentLayout === "ABC" ? "QWERTY" : "ABC";
  localStorage.setItem("gk-layout", currentLayout);
  renderKeyboard();
});

modeBtn.addEventListener("click", () => setMode(!buildMode));
sayBtn.addEventListener("click", () => {
  if (!audioUnlocked) unlockAudio();
  sayWord();
});
backBtn.addEventListener("click", backspaceLetter);
clearBtn.addEventListener("click", clearTray);

function refreshSoundBtn() {
  soundBtn.textContent = soundOn ? "🔊" : "🔇";
  soundBtn.classList.toggle("muted", !soundOn);
}
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  localStorage.setItem("gk-sound", soundOn ? "on" : "off");
  if (!soundOn) {
    stopClips();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  refreshSoundBtn();
});

// ---------- Install (PWA) ----------
// Android/desktop fire "beforeinstallprompt" and get a native install dialog.
// iOS/iPadOS have NO such event — you install via Safari's Share > Add to Home
// Screen — so there we show an instructions popup instead.
const iosSheet = document.getElementById("ios-install");
const iosClose = document.getElementById("ios-close");

const isIOS =
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); // iPadOS
const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove("hidden");
});
window.addEventListener("appinstalled", () => installBtn.classList.add("hidden"));

// On iOS, show the Install button right away (unless already installed).
if (isIOS && !isStandalone) installBtn.classList.remove("hidden");

installBtn.addEventListener("click", async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.classList.add("hidden");
  } else if (isIOS) {
    iosSheet.classList.remove("hidden");
  }
});

function closeIosSheet() { iosSheet.classList.add("hidden"); }
iosClose.addEventListener("click", closeIosSheet);
iosSheet.addEventListener("click", e => { if (e.target === iosSheet) closeIosSheet(); });

// ---------- Init ----------
renderKeyboard();
refreshSoundBtn();

// iOS safety net: unlock audio + speech on the very first touch anywhere,
// in case the first tap lands outside a key.
document.addEventListener("touchend", function primeOnce() {
  if (!audioUnlocked) unlockAudio();
}, { once: true, passive: true });

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}
