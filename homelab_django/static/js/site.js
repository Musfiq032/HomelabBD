// পুরো সাইটের ছোট ইন্টার‍্যাকশন। কোনো লাইব্রেরি লাগে না।
(function () {
  var body = document.body;
  var header = document.querySelector("[data-header]");

  // ---- মোবাইল মেনু
  var toggle = document.querySelector("[data-nav-toggle]");
  function setNav(open) {
    body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setNav(!body.classList.contains("nav-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("nav-open")) { setNav(false); toggle.focus(); }
    });
  }

  // ---- হেডার: নিচে নামলে সরে যায়, ওপরে উঠলে ফেরে; হোমের হিরোর ওপর নেভি থাকে
  var last = window.scrollY;
  var hero = document.querySelector("[data-hero]");
  function onScroll() {
    var y = window.scrollY;
    if (hero) header.classList.toggle("at-top", y < hero.offsetHeight - header.offsetHeight);
    if (Math.abs(y - last) < 6) return;
    header.classList.toggle("is-hidden", y > last && y > 160 && !header.contains(document.activeElement));
    last = y;
  }
  if (header) { window.addEventListener("scroll", onScroll, {passive: true}); onScroll(); }

  // ---- তালিকার নাম থেকে বিস্তারিত পেজের শিরোনামে মসৃণ বদল (View Transitions)
  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-morph] h3 a");
    if (!link || e.ctrlKey || e.metaKey) return;
    document.querySelectorAll(".page-head h1").forEach(function (h) { h.style.viewTransitionName = "none"; });
    link.parentNode.style.viewTransitionName = "item-title";
    var art = link.closest("[data-morph]").querySelector(".tcard-art"), old = document.querySelector(".td-art");
    if (old) old.style.viewTransitionName = "none";
    if (art) art.style.viewTransitionName = "item-art";
  });

  // ---- মোবাইলে গ্রুপের আড়াআড়ি তালিকায় বেছে নেওয়া গ্রুপটা সামনে আনা
  var group = document.querySelector(".sidebar a.active");
  if (group) { var ul = group.closest("ul"); ul.scrollLeft = group.offsetLeft - ul.offsetLeft - 20; }

  // ---- লিখতে লিখতে টেস্টের সাজেশন
  document.querySelectorAll("[data-suggest-box]").forEach(function (form) {
    var input = form.querySelector("input[type=search]");
    var box = null, timer = null, seq = 0, active = -1;

    function close() { if (box) { box.remove(); box = null; } active = -1; }
    function show(rows) {
      close();
      box = document.createElement("div");
      box.className = "suggest";
      if (!rows.length) {
        var p = document.createElement("p");
        p.textContent = "এই নামে টেস্ট পাওয়া যায়নি। প্রেসক্রিপশনের ছবি পাঠাতে পারেন।";
        box.appendChild(p);
      }
      rows.forEach(function (r) {
        var a = document.createElement("a"), price = document.createElement("span");
        a.href = r.url;
        a.textContent = r.name;
        if (r.price) { price.textContent = "৳" + r.price; a.appendChild(price); }
        box.appendChild(a);
      });
      form.appendChild(box);
    }
    input.addEventListener("input", function () {
      clearTimeout(timer);
      var q = input.value.trim(), mine = ++seq;
      if (q.length < 2) { close(); return; }
      timer = setTimeout(function () {
        fetch(body.dataset.suggest + "?q=" + encodeURIComponent(q))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) { if (d && mine === seq) show(d.results); })
          .catch(function () {});  // নেট না থাকলে সাধারণ সার্চ বাটন তো আছেই
      }, 160);
    });
    input.addEventListener("keydown", function (e) {
      var links = box ? box.querySelectorAll("a") : [];
      if (e.key === "Escape") { close(); return; }
      if (e.key === "Enter" && active >= 0 && links[active]) { e.preventDefault(); links[active].click(); return; }
      if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || !links.length) return;
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links.forEach(function (l, i) { l.classList.toggle("on", i === active); });
    });
    document.addEventListener("click", function (e) { if (!form.contains(e.target)) close(); });
    form.addEventListener("focusout", function (e) { if (e.relatedTarget && !form.contains(e.relatedTarget)) close(); });
  });

  // ---- এক চাপে কার্টে যোগ, পেজ না ছেড়ে
  document.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-quick-add]");
    if (!f) return;
    e.preventDefault(); e.stopPropagation();
    var button = f.querySelector("button");
    button.disabled = true;
    fetch(f.getAttribute("action"), {method: "POST", body: new FormData(f)}).then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var link = document.querySelector(".header-actions .cart-link"), fresh = doc.querySelector(".header-actions .cart-link");
      if (link && fresh) link.innerHTML = fresh.innerHTML;
      var done = document.createElement("a");
      done.className = "tcard-in"; done.href = link ? link.getAttribute("href") : "/cart/"; done.textContent = "কার্টে আছে";
      f.replaceWith(done);
      done.focus({preventScroll: true});
      var text = Array.prototype.map.call(doc.querySelectorAll(".messages li"), function (m) { return m.textContent; }).join(" ");
      if (text) say(text);
    }).catch(function () { button.disabled = false; f.submit(); });
  });
  function say(text) {
    document.querySelectorAll(".toast").forEach(function (t) { t.remove(); });
    var t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = text;
    body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
})();
