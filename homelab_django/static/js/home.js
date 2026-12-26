// হোম পেজ: নমুনার যাত্রা (স্ক্রলের সাথে), ল্যাবভেদে দাম, প্যাকেজ রেল।
(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BN = "০১২৩৪৫৬৭৮৯";
  function bn(n) { return String(n).replace(/\d/g, function (d) { return BN[d]; }); }

  // ---------------------------------------------------------------- 3D দৃশ্য (scene3d.js, সোর্স frontend/scene3d/)
  // ছবি আগে দেখায়, পেজ লোড শেষে 3D আসে। WebGL না থাকলে, মোশন বা ডেটা কমানো থাকলে ছবিই থাকে।
  var hero = document.querySelector("[data-hero]"), journey = document.querySelector("[data-journey]");
  var saver = navigator.connection && navigator.connection.saveData;
  if (hero && journey && !calm && !saver && hasWebGL()) {
    journey.classList.add("is-live");
    journey.querySelector("[data-steps]").children[0].classList.add("on");
    if (document.readyState === "complete") start3D(); else window.addEventListener("load", start3D);
  }

  function hasWebGL() {
    try { return !!(window.IntersectionObserver && window.ResizeObserver && document.createElement("canvas").getContext("webgl2")); } catch (e) { return false; }
  }
  function start3D() {
    var fail = function () { journey.classList.remove("is-live"); };
    var fonts = Promise.all([500, 600, 700].map(function (w) { return document.fonts.load(w + ' 20px "Hind Siliguri"', "আ"); })).catch(function () {});
    var code = window.HomeLab3D ? Promise.resolve() : new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = hero.dataset["3dSrc"]; s.onload = ok; s.onerror = no; document.body.appendChild(s);
    });
    Promise.all([code, fonts]).then(function () {
      window.HomeLab3D.hero(hero);
      // যাত্রার দৃশ্য কাছাকাছি এলে তবেই বানায়
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        io.disconnect(); try { window.HomeLab3D.journey(journey); } catch (x) { fail(); }
      }, {rootMargin: "60% 0px"});
      io.observe(journey);
    }).catch(fail);
  }

  // ---------------------------------------------------------------- ল্যাবভেদে দাম
  var dataEl = document.getElementById("compare-data");
  if (dataEl) {
    var data = JSON.parse(dataEl.textContent);
    var list = document.querySelector("[data-compare-list]"), panel = document.querySelector("[data-compare-panel]");
    var barsBox = panel.querySelector("[data-bars]");

    var fill = function (item) {
      var max = Math.max.apply(null, item.prices.map(function (p) { return p.price; }));
      barsBox.innerHTML = "";
      item.prices.forEach(function (p, i) {
        var label = document.createElement("label"), left = document.createElement("span");
        var radio = document.createElement("input"), price = document.createElement("strong");
        label.className = "lab-bar";
        label.style.setProperty("--w", p.price / max * 100 + "%");
        label.style.setProperty("--i", i);
        radio.type = "radio"; radio.name = "lab"; radio.value = p.id; radio.checked = i === 0;
        left.appendChild(radio);
        left.appendChild(document.createTextNode(p.lab));
        price.textContent = "৳" + p.price;
        label.appendChild(left); label.appendChild(price);
        barsBox.appendChild(label);
      });
      panel.action = item.add;
      panel.querySelector("[data-name]").textContent = item.name;
      panel.querySelector("[data-meta]").textContent = (item.sample ? "নমুনা: " + item.sample + "। " : "") + "রিপোর্ট " + bn(item.days) + " দিনে।";
      panel.querySelector("[data-link]").href = item.url;
    };
    list.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      list.querySelectorAll("a").forEach(function (x) { x.classList.toggle("on", x === a); x.removeAttribute("aria-current"); });
      a.setAttribute("aria-current", "true");
      list.scrollTo({left: a.offsetLeft - list.offsetLeft - 20, behavior: calm ? "auto" : "smooth"});
      fill(data[a.dataset.index]);
    });
    // বারগুলো চোখে পড়ার পর বাড়ে
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); fill(data[0]); } }, {threshold: .35}).observe(panel);
  }

  // ---------------------------------------------------------------- প্যাকেজ রেল
  var track = document.querySelector("[data-rail-track]");
  if (track) {
    var buttons = document.querySelectorAll("[data-rail]");
    var sync = function () {
      buttons[0].disabled = track.scrollLeft < 8;
      buttons[1].disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
    };
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        track.scrollBy({left: b.dataset.rail * (track.firstElementChild.offsetWidth + 20), behavior: calm ? "auto" : "smooth"});
      });
    });
    track.addEventListener("scroll", sync, {passive: true});
    sync();
  }

  // ---------------------------------------------------------------- প্রশ্ন খুললে পাশের ইনফোগ্রাফিক বদলায়
  var faq = document.querySelector("[data-faq]");
  if (faq) {
    var items = faq.querySelectorAll("details"), panels = document.querySelectorAll("[data-panel]");
    items.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        items.forEach(function (o) { if (o !== d) o.open = false; });
        panels.forEach(function (p) { p.classList.toggle("on", p.dataset.panel === d.dataset.info); });
      });
    });
  }

  // ---------------------------------------------------------------- একবার দেখা গেলে চালু হওয়া অংশ
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } });
  }, {threshold: .35});
  document.querySelectorAll("[data-seen]").forEach(function (el) { seen.observe(el); });
})();
