// সাইটে যা লোড হয়। home.js পেজ লোড শেষে এই ফাইলটি আনে, তারপর HomeLab3D চালু করে।
import {buildHero} from "./hero.js";
import {buildJourney, CUTS} from "./journey.js";

const clamp = (v) => Math.max(0, Math.min(1, v));

// একটি ক্যানভাস চালায়: দেখা গেলে আঁকে, ধীর ফোনে মান কমায়, পেজ বদলালে মুছে যায়
function run(root, canvas, build, step) {
  const small = window.innerWidth < 800, view = build(canvas, small), {r} = view.st;
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2), visible = false, raf = 0, last = 0, t = 0, sum = 0, n = 0, slow = false;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setPixelRatio(dpr); r.setSize(w, h, false); view.size(w, h); if (!raf && t) step(view, t, 1); };
  function frame(now) {
    raf = 0;
    if (!root.isConnected) { io.disconnect(); ro.disconnect(); r.dispose(); r.forceContextLoss(); return; }
    if (!visible || document.hidden) { last = 0; return; }
    const d = last ? now - last : 16; last = now; t += Math.min(d, 60) / 1000;
    if (!slow || step(view, t, d, true)) step(view, t, d);
    if (d < 400 && ++n) sum += d;
    if (n === 40) { const avg = sum / n; n = sum = 0; if (avg > 30 && dpr > 1) { dpr = Math.max(1, dpr * .72); resize(); } else if (avg > 60) slow = true; }
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); }), ro = new ResizeObserver(resize);
  canvas.addEventListener("webglcontextlost", () => { canvas.classList.remove("on"); });
  document.addEventListener("visibilitychange", wake);
  resize(); step(view, 0, 1); canvas.classList.add("on"); ro.observe(canvas); io.observe(root);
}

function hero(root) {
  let mx = 0, my = 0, x = 0, y = 0;
  if (window.matchMedia("(hover: hover)").matches) root.addEventListener("pointermove", (e) => { mx = e.clientX / window.innerWidth * 2 - 1; my = e.clientY / window.innerHeight * 2 - 1; });
  run(root, root.querySelector("canvas"), buildHero, (v, t, d, ask) => {
    if (ask) return false;
    const k = 1 - Math.exp(-d / 180); x += (mx - x) * k; y += (my - y) * k;
    v.draw(t, x, y, clamp(window.scrollY / root.offsetHeight));
  });
}

function journey(root) {
  const steps = root.querySelector("[data-steps]").children, bars = root.querySelector("[data-bar]").children;
  let p = -1;
  const target = () => { const b = root.getBoundingClientRect(); return clamp(-b.top / (b.height - window.innerHeight)); };
  run(root, root.querySelector("canvas"), buildJourney, (v, t, d, ask) => {
    const to = target();
    if (ask) return Math.abs(to - p) > .0005;
    p = p < 0 ? to : p + (to - p) * (1 - Math.exp(-d / 140));  // স্ক্রলের ঝাঁকুনি মসৃণ করে
    v.draw(p, t);
    const now = p < CUTS[1] ? 0 : p < CUTS[2] ? 1 : p < CUTS[3] ? 2 : 3;
    for (let i = 0; i < 4; i++) { steps[i].classList.toggle("on", i === now); bars[i].style.setProperty("--p", clamp((p - CUTS[i]) / (CUTS[i + 1] - CUTS[i]))); }
  });
}
window.HomeLab3D = {hero, journey};
