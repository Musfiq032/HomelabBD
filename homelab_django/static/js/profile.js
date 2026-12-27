// প্রোফাইল ও "আমার অর্ডার" পেজ। জাভাস্ক্রিপ্ট বন্ধ থাকলে সব অংশ ও ফর্ম সাধারণভাবে কাজ করে।
(function () {
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };

  // ---- কার নামে অর্ডার: চাপলে শুধু তাঁর অর্ডার থাকে
  document.querySelectorAll("[data-who]").forEach(function (bar) {
    var rows = bar.parentNode.querySelectorAll("[data-orows] > li"), buttons = bar.querySelectorAll("button");
    bar.hidden = false;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      buttons.forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      var i = 0;
      rows.forEach(function (r) {
        r.hidden = !!b.dataset.name && r.dataset.name !== b.dataset.name;
        if (!r.hidden) r.style.setProperty("--i", i++);
      });
    });
  });

  // ---- তথ্য লিখলে পরিচয়ের কার্ডে সাথে সাথে ওঠে, আর কতটুকু পূরণ হলো দেখায়
  var form = document.querySelector("[data-me]"), card = document.querySelector("[data-idcard]");
  if (form && card) {
    var el = form.elements, full = card.querySelector("[data-full]"), save = form.querySelector("[data-save]"), dirty = form.querySelector("[data-dirty]");
    var FIELDS = [["name", "নাম"], ["date_of_birth", "জন্ম তারিখ"], ["gender", "লিঙ্গ"], ["email", "ইমেইল"], ["address", "ঠিকানা"]];
    var state = function () { return FIELDS.map(function (f) { return el[f[0]].value; }).join("\n"); };
    var first = state();
    var put = function (key, text) {
      var d = card.querySelector('[data-id="' + key + '"]');
      d.textContent = text || d.dataset.empty || "";
      d.classList.toggle("none", !text);
    };
    var age = function (v) {
      var b = v.split("-").map(Number), now = new Date();
      if (b.length !== 3 || !b[0]) return "";
      var months = (now.getFullYear() - b[0]) * 12 + now.getMonth() + 1 - b[1] - (now.getDate() < b[2] ? 1 : 0);
      if (months < 0 || months > 1560) return "";
      return months < 24 ? bn(months) + " মাস" : bn(Math.floor(months / 12)) + " বছর";
    };
    var look = function () {
      var name = el.name.value.trim(), g = el.gender, left = [];
      put("name", name); put("face", Array.from(name)[0] || "");
      put("age", age(el.date_of_birth.value));
      put("gender", g.value && g.options[g.selectedIndex].text);
      put("address", el.address.value.trim());
      FIELDS.forEach(function (f) {
        var ok = !!el[f[0]].value.trim();
        el[f[0]].closest(".field").classList.toggle("ok", ok);
        if (!ok) left.push(f[1]);
      });
      full.style.setProperty("--n", FIELDS.length - left.length);
      card.querySelector("[data-full-text]").textContent = left.length ? "বাকি আছে: " + left.join(", ") : "সব তথ্য দেওয়া আছে";
      full.hidden = false;
      var changed = state() !== first;
      dirty.hidden = !changed;
      save.classList.toggle("on", changed);
    };
    form.addEventListener("input", function (e) {
      look();
      var old = e.target.closest(".field").querySelector(".errorlist");
      if (old) old.remove();
    });
    look();
  }

  // ---- পাশের মেনুতে এখন কোন অংশ দেখা হচ্ছে
  var nav = document.querySelector("[data-pf-nav]");
  if (nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
    var parts = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var on = -1, still = matchMedia("(prefers-reduced-motion: reduce)");
    var mark = function () {
      var at = 0, end = window.innerHeight + window.scrollY > document.querySelector(".pf-main").getBoundingClientRect().bottom + window.scrollY - 4;
      parts.forEach(function (p, i) { if (p.getBoundingClientRect().top < window.innerHeight * .38) at = i; });
      if (end && parts[parts.length - 1].getBoundingClientRect().top < window.innerHeight * .8) at = parts.length - 1;
      if (at === on) return;
      on = at;
      links.forEach(function (a, i) { a.classList.toggle("on", i === at); if (i === at) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({left: links[at].offsetLeft - 60, behavior: still.matches ? "auto" : "smooth"});
    };
    window.addEventListener("scroll", mark, {passive: true});
    mark();
    // পেজের ভেতরের লিংক মসৃণভাবে নামে
    document.querySelectorAll('.pf-body a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var to = document.getElementById(a.getAttribute("href").slice(1));
        if (!to) return;
        e.preventDefault();
        to.scrollIntoView({behavior: still.matches ? "auto" : "smooth"});
        to.setAttribute("tabindex", "-1"); to.focus({preventScroll: true});
      });
    });
  }
})();
