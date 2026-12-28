// হোম পেজ: নমুনার যাত্রা (স্ক্রলের সাথে), ল্যাবভেদে দাম, প্যাকেজ রেল।
(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BN = "০১২৩৪৫৬৭৮৯";
  function bn(n) { return String(n).replace(/\d/g, function (d) { return BN[d]; }); }

  // ---------------------------------------------------------------- নমুনার যাত্রা
  var journey = document.querySelector("[data-journey]");
  if (journey) startJourney(journey);

  function startJourney(root) {
    var $ = function (s) { return root.querySelector("[data-" + s + "]"); };
    var road = $("road"), trail = $("trail"), arc = $("arc"), rider = $("rider"), paper = $("paper");
    var scene = $("scene"), far = $("far"), phone = $("phone"), slot = $("slot"), confirm = $("confirm");
    var book = $("screen-book"), report = $("screen-report"), pulse = $("pulse"), box = $("box"), liquid = $("liquid");
    var wheels = root.querySelectorAll("[data-wheel]");
    var wheelAt = Array.prototype.map.call(wheels, function (w) { return w.getAttribute("transform"); });
    var steps = $("steps").children, bars = $("bar").children;
    var roadLen = road.getTotalLength(), arcLen = arc.getTotalLength();
    var START = 440, HOME = 930, LAB = 1745;  // রাস্তার শুরু থেকে দূরত্ব: বাইরে, বাসার দরজা, ল্যাবের সামনে

    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    function part(p, a, b) { return clamp((p - a) / (b - a)); }
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function lerp(a, b, t) { return a + (b - a) * t; }

    // p: পুরো যাত্রার ০ থেকে ১
    function draw(p) {
      // ১. সময় বাছা
      var s = ease(part(p, .03, .1)), c = ease(part(p, .1, .17));
      slot.setAttribute("transform", "translate(75 108) scale(" + s + ") translate(-75 -108)");
      confirm.style.opacity = c;
      // ২. বাসায় আসা, ৩. ল্যাবে যাওয়া
      var toHome = ease(part(p, .2, .4)), toLab = ease(part(p, .52, .74));
      var d = lerp(lerp(START, HOME, toHome), LAB, toLab);
      var a = road.getPointAtLength(d), b = road.getPointAtLength(d + 105);
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      rider.setAttribute("transform", "translate(" + a.x + " " + a.y + ") rotate(" + ang + ")");
      wheels.forEach(function (w, i) { w.setAttribute("transform", wheelAt[i] + " rotate(" + (d * 2.9 % 360) + ")"); });
      var drop = Math.sin(part(p, .4, .52) * Math.PI);
      pulse.setAttribute("transform", "translate(508 " + (440 - drop * 14) + ") scale(" + drop + ")");
      box.setAttribute("transform", "translate(0 " + (-10 * Math.sin(part(p, .47, .53) * Math.PI)) + ")");
      trail.style.strokeDasharray = Math.max(0, d - HOME) + " " + roadLen;
      trail.style.strokeDashoffset = -HOME;
      trail.style.opacity = toLab > 0 ? 1 : 0;
      liquid.style.fill = p > .74 ? "#17B47C" : "";
      // ৪. রিপোর্ট ফেরা
      var fly = ease(part(p, .78, .93)), at = arc.getPointAtLength(arcLen * fly);
      paper.setAttribute("transform", "translate(" + at.x + " " + at.y + ") rotate(" + (Math.sin(fly * Math.PI) * -16) + ") scale(" + (part(p, .76, .79) * lerp(1.25, .9, fly)) + ")");
      paper.style.opacity = fly > .97 ? 0 : 1;
      var landed = fly > .95;
      report.style.opacity = landed ? 1 : 0;
      book.style.opacity = landed ? 0 : 1;
      var hop = Math.sin(part(p, .925, .97) * Math.PI);
      phone.setAttribute("transform", "translate(640 " + (300 - hop * 10) + ")");
      camera(p, a);
      // লেখা ও অগ্রগতি
      var cuts = [0, .2, .52, .76, 1], now = p < cuts[1] ? 0 : p < cuts[2] ? 1 : p < cuts[3] ? 2 : 3;
      for (var i = 0; i < 4; i++) {
        steps[i].classList.toggle("on", i === now);
        bars[i].style.setProperty("--p", part(p, cuts[i], cuts[i + 1]));
      }
    }

    function camera(p, bike) {
      var w = scene.clientWidth, h = scene.clientHeight, wide = w > 860;
      var view = wide ? Math.max(1120, 760 * w / h) : 520;
      var x0 = wide ? 640 : 590, x1 = wide ? 560 : 470, x3 = wide ? 1180 : 1330, x4 = wide ? 900 : 660;
      var ride = ease(part(p, .52, .74)), back = ease(part(p, .79, .94));
      var x = lerp(x0, x1, ease(part(p, .18, .32)));
      x = lerp(x, x3, ride);
      x = lerp(x, x4, back);
      var ground = lerp(lerp(592, 452, ride), wide ? 540 : 592, back);
      var vh = view * h / w, below = wide ? vh * .17 : vh * .2;
      scene.setAttribute("viewBox", (x - view / 2) + " " + (ground + below - vh) + " " + view + " " + vh);
      far.setAttribute("transform", "translate(" + ((x - 700) * .35) + " " + ((ground - 592) * .6) + ")");
    }

    if (calm) { return; }  // স্থির ছবি + চার ধাপের তালিকা
    root.classList.add("is-live");
    var shown = -1, running = false, visible = false;
    function target() {
      var r = root.getBoundingClientRect();
      return clamp(-r.top / (r.height - window.innerHeight));
    }
    function frame() {
      var t = target();
      shown = shown < 0 ? t : shown + (t - shown) * .11;  // স্ক্রলের ঝাঁকুনি মসৃণ করে
      if (Math.abs(t - shown) < .0004) shown = t;
      draw(shown);
      if (shown !== t && visible) requestAnimationFrame(frame); else running = false;
    }
    function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) wake(); }).observe(root);
    window.addEventListener("scroll", function () { if (visible) wake(); }, {passive: true});
    window.addEventListener("resize", wake);
    draw(target());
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

  // ---------------------------------------------------------------- হিরো: একেক ল্যাবের পথ জ্বলে ওঠে
  var route = document.querySelector("[data-route]");
  if (route) {
    var labs = route.querySelectorAll("li a"), sets = [labs].concat(Array.prototype.map.call(route.querySelectorAll("svg"), function (s) {
      return s.querySelectorAll(".lit");
    }));
    var at = 0, timer = null;
    var light = function (n) {
      if (n === at) return;
      at = n;
      sets.forEach(function (set) { set.forEach(function (el, i) { el.classList.toggle("on", i === n); }); });
    };
    var play = function () { if (!calm && !timer && labs.length > 1) timer = setInterval(function () { light((at + 1) % labs.length); }, 3600); };
    var stop = function () { clearInterval(timer); timer = null; };
    labs.forEach(function (a, i) {
      a.addEventListener("pointerenter", function () { light(i); });
      a.addEventListener("focus", function () { light(i); });
    });
    // মাউস বা কিবোর্ড ভেতরে থাকলে থামে, পর্দার বাইরে গেলেও থামে
    route.addEventListener("pointerenter", stop); route.addEventListener("pointerleave", play);
    route.addEventListener("focusin", stop); route.addEventListener("focusout", play);
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) play(); else stop(); }).observe(route);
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
