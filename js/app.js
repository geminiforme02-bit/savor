/* =========================================================
   S&Savor — scroll-driven cake assembly
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

/* ---------- Config ---------- */
const FRAME_COUNT = 240;
const FRAME_PATH = (i) => `frames/frame_${String(i + 1).padStart(4, "0")}.webp`;
const FRAME_SPEED = 2.0;   // cake finishes assembling by ~50% scroll
const IMAGE_SCALE = 0.86;  // padded-cover sweet spot

/* ---------- Elements ---------- */
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const canvasWrap = document.querySelector(".canvas-wrap");
const heroSection = document.getElementById("hero");
const scrollContainer = document.getElementById("scroll-container");
const loader = document.getElementById("loader");
const loaderBar = document.getElementById("loader-bar");
const loaderPercent = document.getElementById("loader-percent");
const header = document.querySelector(".site-header");

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Canvas sizing ---------- */
let bgColor = "#d6d2cc";
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  drawFrame(currentFrame);
}

/* ---------- Background colour sampling ---------- */
const sampleCanvas = document.createElement("canvas");
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
function sampleBgColor(img) {
  try {
    sampleCanvas.width = 16; sampleCanvas.height = 16;
    sampleCtx.drawImage(img, 0, 0, 16, 16);
    const pts = [[1, 1], [14, 1], [1, 14], [14, 14]];
    let r = 0, g = 0, b = 0;
    for (const [x, y] of pts) {
      const d = sampleCtx.getImageData(x, y, 1, 1).data;
      r += d[0]; g += d[1]; b += d[2];
    }
    const n = pts.length;
    bgColor = `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
  } catch (e) { /* keep previous bgColor */ }
}

/* ---------- Frame renderer (padded cover) ---------- */
const frames = new Array(FRAME_COUNT);
let currentFrame = 0;

function drawFrame(index) {
  const img = frames[index];
  if (!img) return;
  const cw = canvas.width, ch = canvas.height;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
  const dw = iw * scale, dh = ih * scale;
  const dx = (cw - dw) / 2, dy = (ch - dh) / 2;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
}

/* ---------- Two-phase preloader ---------- */
let loadedCount = 0;
function updateLoader() {
  const pct = Math.round((loadedCount / FRAME_COUNT) * 100);
  loaderBar.style.width = pct + "%";
  loaderPercent.textContent = pct + "%";
}
function loadFrame(i) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      frames[i] = img;
      loadedCount++;
      updateLoader();
      if (i === 0) sampleBgColor(img);
      resolve();
    };
    img.onerror = () => { loadedCount++; updateLoader(); resolve(); };
    img.src = FRAME_PATH(i);
  });
}

async function preload() {
  // Phase 1: first frames for instant first paint
  const firstBatch = 10;
  for (let i = 0; i < firstBatch; i++) await loadFrame(i);
  drawFrame(0);

  // Phase 2: the rest, in parallel, then start the experience
  const rest = [];
  for (let i = firstBatch; i < FRAME_COUNT; i++) rest.push(loadFrame(i));
  await Promise.all(rest);

  // sample a mid + late frame for a truer average backdrop
  if (frames[120]) sampleBgColor(frames[120]);
  drawFrame(0);
  startExperience();
}

/* ---------- Lenis smooth scroll ---------- */
let lenis;
function initLenis() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  lenis.on("scroll", ({ scroll }) => {
    header.classList.toggle("scrolled", scroll > 50);
  });
  window.lenis = lenis; // exposed for tooling / programmatic scroll
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- Section animation system ---------- */
function buildSection(section) {
  const type = section.dataset.animation;
  const persist = section.dataset.persist === "true";
  const enter = parseFloat(section.dataset.enter) / 100;
  const leave = parseFloat(section.dataset.leave) / 100;
  const children = section.querySelectorAll(
    ".section-label, .section-heading, .section-body, .section-note, .feature-list li, .cta-button, .contact-list, .cta-fineprint, .stat"
  );

  const tl = gsap.timeline({ paused: true });
  switch (type) {
    case "fade-up":
      tl.from(children, { y: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out" });
      break;
    case "slide-left":
      tl.from(children, { x: -80, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" });
      break;
    case "slide-right":
      tl.from(children, { x: 80, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" });
      break;
    case "scale-up":
      tl.from(children, { scale: 0.85, opacity: 0, transformOrigin: "center", stagger: 0.1, duration: 1.0, ease: "power2.out" });
      break;
    case "rotate-in":
      tl.from(children, { y: 40, rotation: 2, opacity: 0, stagger: 0.09, duration: 0.9, ease: "power3.out" });
      break;
    case "stagger-up":
      tl.from(children, { y: 60, opacity: 0, stagger: 0.13, duration: 0.8, ease: "power3.out" });
      break;
    case "clip-reveal":
      tl.from(children, { clipPath: "inset(100% 0 0 0)", opacity: 0, stagger: 0.13, duration: 1.1, ease: "power4.inOut" });
      break;
    default:
      tl.from(children, { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out" });
  }

  // start hidden + inert
  gsap.set(section, { opacity: 0 });
  section.style.pointerEvents = "none";

  return { el: section, tl, enter, leave, persist };
}

const sections = Array.from(document.querySelectorAll(".scroll-section")).map(buildSection);

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

// Deterministic, scrub-friendly reveal: opacity + entrance progress are pure
// functions of scroll position, so they settle correctly on instant jumps too.
function updateSections(p) {
  const inFade = 0.055;  // entrance plays across this scroll distance before `enter`
  const outFade = 0.04;  // fade-out distance after `leave`
  for (const s of sections) {
    let prog, op;
    if (p < s.enter) {
      prog = clamp01((p - (s.enter - inFade)) / inFade);
      op = prog;
    } else if (p <= s.leave || s.persist) {
      prog = 1; op = 1;
    } else {
      prog = 1; op = clamp01(1 - (p - s.leave) / outFade);
    }
    s.tl.progress(prog);
    gsap.set(s.el, { opacity: op });
    s.el.style.pointerEvents = op > 0.6 ? "auto" : "none";
  }
}

/* ---------- Counters (driven by the master timeline) ---------- */
let countersFired = false;
function maybeFireCounters(p) {
  if (countersFired || p < 0.47) return;
  countersFired = true;
  document.querySelectorAll(".stat-number").forEach((el) => {
    const target = parseFloat(el.dataset.value);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 2, ease: "power2.out",
      onUpdate() { el.textContent = obj.v.toFixed(decimals); },
    });
  });
}

/* ---------- Dark overlay ---------- */
const darkOverlay = document.getElementById("dark-overlay");
function updateDarkOverlay(p, enter, leave) {
  const fadeRange = 0.04;
  let opacity = 0;
  if (p >= enter - fadeRange && p < enter) opacity = (p - (enter - fadeRange)) / fadeRange;
  else if (p >= enter && p <= leave) opacity = 0.92;
  else if (p > leave && p <= leave + fadeRange) opacity = 0.92 * (1 - (p - leave) / fadeRange);
  darkOverlay.style.opacity = opacity;
}

/* ---------- Marquee ---------- */
const marqueeWrap = document.querySelector(".marquee-wrap");
const marqueeText = marqueeWrap.querySelector(".marquee-text");
function updateMarquee(p) {
  // slide horizontally across whole scroll
  const speed = parseFloat(marqueeWrap.dataset.scrollSpeed) || -22;
  gsap.set(marqueeText, { xPercent: speed * p });
  // visible through the mid of the journey, out of the way of the stats overlay
  let op = 0;
  if (p > 0.18 && p < 0.45) op = Math.min(1, (p - 0.18) / 0.06) * Math.min(1, (0.45 - p) / 0.06);
  else if (p > 0.61 && p < 0.83) op = Math.min(1, (p - 0.61) / 0.06) * Math.min(1, (0.83 - p) / 0.06);
  marqueeWrap.style.opacity = op;
}

/* ---------- Hero circle-wipe reveal ---------- */
function updateHero(p) {
  heroSection.style.opacity = Math.max(0, 1 - p * 14);
  const wipe = Math.min(1, Math.max(0, (p - 0.005) / 0.06));
  const radius = wipe * 78; // 0% -> 78%
  canvasWrap.style.clipPath = `circle(${radius}% at 50% 50%)`;
}

/* ---------- Master ScrollTrigger ---------- */
function initMaster() {
  const master = ScrollTrigger.create({
    trigger: scrollContainer,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;

      // frame playback (accelerated so cake finishes ~50%)
      const accelerated = Math.min(p * FRAME_SPEED, 1);
      const index = Math.min(Math.floor(accelerated * FRAME_COUNT), FRAME_COUNT - 1);
      if (index !== currentFrame) {
        currentFrame = index;
        requestAnimationFrame(() => drawFrame(currentFrame));
      }

      updateHero(p);
      updateSections(p);
      updateDarkOverlay(p, 0.46, 0.60);
      maybeFireCounters(p);
      updateMarquee(p);
    },
  });

  // nav + brand smooth-scroll to scroll positions
  document.querySelectorAll("[data-target]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const f = parseFloat(link.dataset.target);
      const targetPx = f <= 0 ? 0 : master.start + f * (master.end - master.start);
      lenis.scrollTo(targetPx, { duration: 1.6 });
    });
  });
}

/* ---------- Hero intro animation ---------- */
function playHeroIntro() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(".hero-heading .word", { yPercent: 110, opacity: 0, stagger: 0.09, duration: 0.9 })
    .to(".hero-label", { opacity: 1, y: 0, duration: 0.7 }, "-=0.7")
    .fromTo(".hero-label", { y: 14 }, { y: 0, duration: 0.7 }, "<")
    .to(".hero-tagline", { opacity: 1, duration: 0.8 }, "-=0.4")
    .fromTo(".hero-tagline", { y: 18 }, { y: 0, duration: 0.8 }, "<")
    .to(".scroll-indicator", { opacity: 1, duration: 0.8 }, "-=0.3");
}

/* ---------- Boot ---------- */
function startExperience() {
  loader.classList.add("hidden");
  initMaster();
  playHeroIntro();
  ScrollTrigger.refresh();
}

window.addEventListener("resize", () => {
  resizeCanvas();
  ScrollTrigger.refresh();
});

resizeCanvas();
initLenis();
preload();
