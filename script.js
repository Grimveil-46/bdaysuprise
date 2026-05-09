/* ============================================================
   BIRTHDAY SURPRISE — script.js
   ============================================================
   SECTIONS:
   0  — Loading screen
   1  — Birthday wishes sequence
   2  — Birthday cake + candle blowing
   3  — Celebration (confetti)
   4  — Romantic transition
   5  — Gift box
   6  — Memory gallery
   7  — Reasons I love you
   8  — Love letter envelope
   9  — Starry final ending
============================================================ */

"use strict";

// ============================================================
// CONFIG — ✏️ EDIT THESE
// ============================================================
const CONFIG = {
  // ✏️ Replace with the birthday person's name
  name: "Amminiiii",

  // ✏️ Birthday wishes that scroll through before the cake
  // Use [Name] as a placeholder — it gets replaced with CONFIG.name at runtime
  wishes: [
    "Hey there, beautiful soul… 🌸",
    "Today is YOUR day! 🎉",
    "The universe decided to create someone extraordinary…",
    "Someone with a heart full of gold ✨",
    "Someone whose smile lights up every room 😊",
    "Someone I am so lucky to know… 💕",
    "Happy Birthday, [Name]! 🎂",
  ],

  // ✏️ Captions for polaroid photos (photo1.jpg to photo10.jpg)
  photoCaptions: [
    "That perfect smile 💖",
    "You & me, always 🥰",
    "My favorite memory",
    "Sunshine in human form ☀️",
    "Forever in my heart 💗",
    "Making magic everywhere",
    "Eyes that tell a story",
    "Our beautiful journey 🌸",
    "One in a million ✨",
    "My whole world 🌍",
  ],

  // ✏️ Add or change reasons here
  reasons: [
    "Because your laugh is the most beautiful sound I have ever heard.",
    "Because you make even the most ordinary days feel extraordinary.",
    "Because the world becomes a softer, kinder place when you are in it.",
    "Because you love deeply, laugh freely, and live fully.",
    "Because your kindness and strength inspire me every single day.",
    "Because I am a better person for having you in my life.",
    "Because you see the good in everything and everyone.",
    "Because with you, I feel truly, completely home.",
    "Because choosing you is always the easiest and best decision I ever make.",
    "Because every single thing about you is worth celebrating.",
  ],
};

// ============================================================
// GLOBAL STATE
// ============================================================
let currentSection = "sec-loading";
let candlesOut = 0;
let totalCandles = 5;
let reasonIndex = 0;
let envelopeOpened = false;
let giftOpened = false;
let confettiRunning = false;
let confettiTimeout = null;
let music = null;
let musicStarted = false;

// ============================================================
// DOM READY
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  music = document.getElementById("bg-music");
  music.volume = 0.3;

  // Start on first interaction
  document.addEventListener("click", startMusicOnce, { once: true });
  document.addEventListener("touchstart", startMusicOnce, { once: true });

  buildBalloons("balloons-layer");
  buildBalloons("balloons-cake");
  buildHearts("hearts-layer", 18);
  buildHearts("hearts-gift", 12);
  buildHearts("hearts-gallery", 10);
  buildHearts("hearts-reasons", 14);
  buildHearts("hearts-letter", 12);
  buildHearts("hearts-ending", 20);
  buildSparkles();
  buildPolaroids();
  buildReasonCard();

  setupCandleClicks();
  startLoadingSequence();
});

// ============================================================
// AUDIO
// ============================================================
function startMusicOnce() {
  if (musicStarted) return;
  musicStarted = true;
  music.play().catch(() => {});
  document.getElementById("audio-ctrl").classList.remove("hidden");
}

function toggleMusic() {
  if (!music) return;
  if (music.paused) {
    music.play().catch(() => {});
    document.getElementById("play-btn").textContent = "🎵";
  } else {
    music.pause();
    document.getElementById("play-btn").textContent = "▶️";
  }
}

// ============================================================
// SECTION TRANSITION
// ============================================================
function showSection(id, delay = 0) {
  return new Promise(resolve => {
    setTimeout(() => {
      // fade out current
      const old = document.getElementById(currentSection);
      if (old) {
        old.classList.remove("active");
        old.classList.add("fade-out");
        setTimeout(() => old.classList.remove("fade-out"), 700);
      }
      // fade in new
      const next = document.getElementById(id);
      if (next) {
        next.classList.add("active");
        currentSection = id;
      }
      resolve();
    }, delay);
  });
}

// ============================================================
// SECTION 0 — LOADING
// ============================================================
function startLoadingSequence() {
  let progress = 0;
  const bar = document.getElementById("loading-bar");
  const sub  = document.getElementById("loading-sub");

  const messages = ["Getting the party ready… 🎈", "Lighting the candles… 🕯️", "Almost there… ✨"];
  let msgIdx = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 8 + 3;
    if (progress > 100) progress = 100;
    bar.style.width = progress + "%";

    if (progress > 33 && msgIdx === 0)  { sub.textContent = messages[0]; msgIdx = 1; }
    if (progress > 66 && msgIdx === 1)  { sub.textContent = messages[1]; msgIdx = 2; }
    if (progress > 88 && msgIdx === 2)  { sub.textContent = messages[2]; msgIdx = 3; }

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => startWishesSequence(), 600);
    }
  }, 120);
}

// ============================================================
// SECTION 1 — BIRTHDAY WISHES
// ============================================================
async function startWishesSequence() {
  await showSection("sec-wishes");

  const display = document.getElementById("wish-display");
  // Patch name into wishes
  const wishes = CONFIG.wishes.map(w => w.replace("[Name]", CONFIG.name));

  for (let i = 0; i < wishes.length; i++) {
    await animateWish(display, wishes[i]);
    await sleep(1400);
  }

  // Transition to cake
  await showSection("sec-cake");
}

function animateWish(el, text) {
  return new Promise(resolve => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "none";
    el.textContent = text;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        setTimeout(resolve, 700);
      });
    });
  });
}

// ============================================================
// SECTION 2 — CAKE & CANDLES
// ============================================================
function setupCandleClicks() {
  document.querySelectorAll(".candle-wrap").forEach(wrap => {
    wrap.addEventListener("click", () => {
      const id = wrap.dataset.id;
      blowCandle(id);
    });
  });
}

function blowCandle(id) {
  const flame = document.getElementById("flame-" + id);
  if (!flame || flame.classList.contains("out")) return;
  flame.classList.add("out");
  candlesOut++;
  if (candlesOut >= totalCandles) {
    allCandlesOut();
  }
}

function blowAllCandles() {
  document.querySelectorAll(".flame").forEach(f => f.classList.add("out"));
  candlesOut = totalCandles;
  document.getElementById("blow-btn").disabled = true;
  allCandlesOut();
}

function allCandlesOut() {
  document.getElementById("blow-btn").disabled = true;
  startConfetti("confetti-canvas");
  setTimeout(() => { showSection("sec-celebrate"); startConfetti2(); }, 1800);
}

// ============================================================
// CONFETTI ENGINE
// ============================================================
function startConfetti(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#ff6b9d","#ffd93d","#6bcb77","#4d96ff","#c77dff","#ff9de2","#fff"];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -200,
    r: Math.random() * 7 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    speed: Math.random() * 4 + 2,
    angle: Math.random() * Math.PI * 2,
    spin:  Math.random() * 0.2 - 0.1,
    shape: Math.random() > 0.5 ? "circle" : "rect",
  }));

  let frame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.85;
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      }
      ctx.restore();
      p.y     += p.speed;
      p.angle += p.spin;
      p.x     += Math.sin(p.angle * 3) * 1.5;
      if (p.y > canvas.height + 20) {
        p.y = -20; p.x = Math.random() * canvas.width;
      }
    });
    frame = requestAnimationFrame(draw);
  }
  draw();
  setTimeout(() => cancelAnimationFrame(frame), 4000);
}

function startConfetti2() {
  startConfetti("confetti2");
}

// ============================================================
// SECTION 3 — CELEBRATE → ROMANTIC
// ============================================================
function goToRomantic() {
  showSection("sec-romantic-intro");
  setTimeout(() => showSection("sec-gift"), 3500);
}

// ============================================================
// SECTION 4 — HEARTS & SPARKLES
// ============================================================
function buildHearts(containerId, count) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const emojis = ["💗","💖","💕","💓","🌸","✨","💝","💞"];
  for (let i = 0; i < count; i++) {
    const h = document.createElement("div");
    h.className = "heart-particle";
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    h.style.left = Math.random() * 100 + "vw";
    h.style.bottom = "-40px";
    h.style.fontSize = (Math.random() * 1.2 + 0.6) + "rem";
    h.style.animationDuration = (Math.random() * 8 + 6) + "s";
    h.style.animationDelay    = (Math.random() * 8) + "s";
    container.appendChild(h);
  }
}

function buildSparkles() {
  const container = document.getElementById("sparkles-layer");
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    s.style.left   = Math.random() * 100 + "vw";
    s.style.top    = Math.random() * 100 + "vh";
    s.style.width  = s.style.height = (Math.random() * 5 + 2) + "px";
    s.style.animationDuration = (Math.random() * 3 + 1) + "s";
    s.style.animationDelay    = (Math.random() * 3) + "s";
    container.appendChild(s);
  }
}

// ============================================================
// SECTION 5 — GIFT BOX
// ============================================================
function openGift() {
  if (giftOpened) return;
  giftOpened = true;

  const lid = document.getElementById("gift-lid");
  lid.classList.add("open");

  // Burst sparkles
  const wrap = document.querySelector(".gift-content");
  const sparkDiv = document.getElementById("gift-sparkles");
  sparkDiv.classList.remove("hidden");
  for (let i = 0; i < 20; i++) {
    const s = document.createElement("div");
    s.style.cssText = `
      position:absolute;
      font-size:${Math.random()*1.5+1}rem;
      left:${30+Math.random()*40}%;
      top:${20+Math.random()*60}%;
      animation: fadeIn 0.5s ${Math.random()*0.5}s ease both, heartFloat ${Math.random()*2+1}s ${Math.random()*0.5}s linear forwards;
    `;
    s.textContent = ["✨","💖","🌸","⭐","💫"][Math.floor(Math.random()*5)];
    sparkDiv.appendChild(s);
  }

  // Transition to gallery after 1.8s
  setTimeout(() => showSection("sec-gallery"), 1800);
}

// ============================================================
// SECTION 6 — GALLERY
// ============================================================
function buildPolaroids() {
  const grid = document.getElementById("polaroid-grid");
  if (!grid) return;
  const rotations = [-6,-4,-2,0,2,4,6,-5,-3,1];

  for (let i = 1; i <= 10; i++) {
    const pol = document.createElement("div");
    pol.className = "polaroid";
    pol.style.transform = `rotate(${rotations[(i-1) % rotations.length]}deg)`;
    pol.style.animationDelay = (i * 0.1) + "s";

    // Try image, fallback to placeholder emoji
    const img = document.createElement("img");
    img.src = `images/photo${i}.jpg`;
    img.alt = CONFIG.photoCaptions[i-1] || "Memory";
    img.loading = "lazy";
    img.onerror = function() {
      this.style.display = "none";
      const ph = document.createElement("div");
      ph.className = "pol-placeholder";
      ph.textContent = ["🌸","💖","✨","🌹","💕","⭐","🥰","💗","🌙","💝"][i-1];
      pol.insertBefore(ph, this);
    };

    const caption = document.createElement("p");
    caption.className = "pol-caption";
    caption.textContent = CONFIG.photoCaptions[i-1] || `Memory ${i}`;

    pol.appendChild(img);
    pol.appendChild(caption);

    const captionText = CONFIG.photoCaptions[i-1] || `Memory ${i}`;
    pol.addEventListener("click", () => openLightbox(`images/photo${i}.jpg`, captionText));
    grid.appendChild(pol);
  }
}

function openLightbox(src, caption) {
  const lb = document.getElementById("lightbox");
  document.getElementById("lb-img").src = src;
  document.getElementById("lb-caption").textContent = caption;
  lb.classList.remove("hidden");
}

function closeLightbox() {
  document.getElementById("lightbox").classList.add("hidden");
}

// ============================================================
// SECTION 7 — REASONS
// ============================================================
function goToReasons() {
  showSection("sec-reasons");
  reasonIndex = 0;
  buildReasonCard();
}

function buildReasonCard() {
  const numEl  = document.getElementById("reason-num");
  const textEl = document.getElementById("reason-text");
  if (!numEl || !textEl) return;
  numEl.textContent  = String(reasonIndex + 1).padStart(2, "0");
  textEl.textContent = CONFIG.reasons[reasonIndex];
  const card = document.getElementById("reason-card");
  if (card) {
    card.style.animation = "none";
    void card.offsetWidth;
    card.style.animation = "fadeSlideUp 0.6s ease both";
  }
}

function nextReason() {
  reasonIndex++;
  if (reasonIndex < CONFIG.reasons.length) {
    buildReasonCard();
  } else {
    showSection("sec-letter");
    reasonIndex = 0;
  }
}

// ============================================================
// SECTION 8 — LETTER
// ============================================================
function openEnvelope() {
  if (envelopeOpened) return;
  envelopeOpened = true;

  const flap = document.getElementById("env-flap");
  flap.classList.add("open");

  setTimeout(() => {
    document.getElementById("envelope-wrap").style.display = "none";
    const paper = document.getElementById("letter-paper");
    paper.classList.remove("hidden");

    setTimeout(() => {
      document.getElementById("letter-next-btn").classList.remove("hidden");
    }, 1200);
  }, 900);
}

function goToEnding() {
  showSection("sec-ending");
  setTimeout(buildStars, 400);
}

// ============================================================
// SECTION 9 — STARRY NIGHT
// ============================================================
function buildStars() {
  const canvas = document.getElementById("stars-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const stars = Array.from({ length: 200 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 0.5,
    alpha: Math.random(),
    speed: Math.random() * 0.02 + 0.005,
    dir: Math.random() > 0.5 ? 1 : -1,
  }));

  // Shooting stars
  const shooters = [];
  setInterval(() => {
    if (Math.random() > 0.5) {
      shooters.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.5,
        len: Math.random() * 80 + 40,
        speed: Math.random() * 8 + 4,
        alpha: 1,
      });
    }
  }, 1800);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Stars
    stars.forEach(s => {
      s.alpha += s.speed * s.dir;
      if (s.alpha >= 1 || s.alpha <= 0.1) s.dir *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
      ctx.fill();
    });

    // Shooting stars
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x + sh.len, sh.y + sh.len * 0.4);
      grad.addColorStop(0, `rgba(255,255,255,${sh.alpha})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x + sh.len, sh.y + sh.len * 0.4);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      sh.x += sh.speed;
      sh.y += sh.speed * 0.4;
      sh.alpha -= 0.03;
      if (sh.alpha <= 0) shooters.splice(i, 1);
    }

    requestAnimationFrame(draw);
  }
  draw();
}

// ============================================================
// BALLOONS
// ============================================================
function buildBalloons(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const colors = [
    "#ff6b9d","#ffd93d","#6bcb77","#4d96ff",
    "#c77dff","#ff9de2","#ffb347","#87ceeb"
  ];
  for (let i = 0; i < 12; i++) {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.left    = Math.random() * 100 + "vw";
    b.style.background = colors[Math.floor(Math.random() * colors.length)];
    b.style.width   = (Math.random() * 25 + 40) + "px";
    b.style.height  = (Math.random() * 30 + 55) + "px";
    b.style.animationDuration = (Math.random() * 8 + 8) + "s";
    b.style.animationDelay    = (Math.random() * 6 - 3) + "s";
    container.appendChild(b);
  }
}

// ============================================================
// REPLAY
// ============================================================
function replayAll() {
  // Reset all state
  candlesOut = 0;
  reasonIndex = 0;
  envelopeOpened = false;
  giftOpened = false;

  // Reset flames
  document.querySelectorAll(".flame").forEach(f => f.classList.remove("out"));
  document.getElementById("blow-btn").disabled = false;

  // Reset envelope
  const flap = document.getElementById("env-flap");
  flap.classList.remove("open");
  document.getElementById("envelope-wrap").style.display = "";
  document.getElementById("letter-paper").classList.add("hidden");
  document.getElementById("letter-next-btn").classList.add("hidden");

  // Reset gift
  document.getElementById("gift-lid").classList.remove("open");

  // Reset gallery scroll
  document.querySelector(".gallery-content").scrollTop = 0;

  // Reset polaroids (in case lightbox left open)
  closeLightbox();

  // Hide all sections except loading
  document.querySelectorAll(".section").forEach(s => {
    s.classList.remove("active","fade-out");
  });

  currentSection = "sec-loading";
  const loading = document.getElementById("sec-loading");
  loading.classList.add("active");

  // Re-init loading bar
  document.getElementById("loading-bar").style.width = "0%";
  document.getElementById("loading-sub").textContent = "Loading your surprise…";

  setTimeout(startLoadingSequence, 300);
}

// ============================================================
// UTILS
// ============================================================
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Handle window resize for canvases
window.addEventListener("resize", () => {
  ["confetti-canvas","confetti2","stars-canvas"].forEach(id => {
    const c = document.getElementById(id);
    if (c) { c.width = window.innerWidth; c.height = window.innerHeight; }
  });
});
