// "সব টেস্ট" পেজ: ফিল্টার বাছলেই ফল বদলায়, গ্রিড বা তালিকা, এক চাপে কার্টে যোগ।
// জাভাস্ক্রিপ্ট বন্ধ থাকলে একই ফর্ম "দেখুন" বাটনে সাধারণভাবে কাজ করে।
(function () {
  var form = document.getElementById("facets"), body = document.body;
  if (!form) return;
  var q = document.querySelector("input[type=search][form=facets]"), sort = document.querySelector("select[form=facets]");
  var results = document.querySelector("[data-results]"), opener = document.querySelector("[data-facets-open]");
  var seq = 0;

  // ---- গ্রিড বা তালিকা: পছন্দটি ব্রাউজারে মনে থাকে
  var view = "grid";
  try { view = localStorage.getItem("tests-view") || "grid"; } catch (e) {}
  function dress() {
    var box = results.querySelector(".tests");
    if (box) {
      box.classList.toggle("is-list", view === "list");
      Array.prototype.forEach.call(box.children, function (c, i) { c.style.setProperty("--i", i); });
    }
    document.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === view)); });
  }
  document.querySelectorAll("[data-view]").forEach(function (b) {
    b.addEventListener("click", function () {
      view = b.dataset.view;
      try { localStorage.setItem("tests-view", view); } catch (e) {}
      dress();
    });
  });
  dress();

  // ---- সার্ভার থেকে নতুন ফল এনে শুধু বদলানো অংশ বসানো
  function address() {
    var p = new URLSearchParams();
    new FormData(form).forEach(function (v, k) { if (v) p.append(k, v); });
    var s = p.toString();
    return form.getAttribute("action") + (s ? "?" + s : "");
  }
  function load(url) {
    var mine = ++seq;
    results.classList.add("is-busy");
    return fetch(url).then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (html) {
      if (mine !== seq) return;
      put(new DOMParser().parseFromString(html, "text/html"));
      history.replaceState(null, "", url);
      // নিচে নামা অবস্থায় ফিল্টার বদলালে ফলের শুরুটা সামনে আনা
      var top = document.querySelector(".tests-main").getBoundingClientRect().top;
      if (top < 0 && !body.classList.contains("facets-shown")) window.scrollTo({top: top + window.scrollY - 90, behavior: "smooth"});
    }).catch(function () { if (mine === seq) location.href = url; });
  }
  function put(doc) {
    document.querySelectorAll("[data-live]").forEach(function (el) {
      var n = doc.querySelector('[data-live="' + el.dataset.live + '"]');
      if (n) el.innerHTML = n.innerHTML;
    });
    form.querySelectorAll("[data-n]").forEach(function (li) {
      var n = doc.querySelector('[data-n="' + li.dataset.n + '"]');
      if (!n) return;
      li.className = n.className;
      li.querySelector("small").textContent = n.querySelector("small").textContent;
    });
    var groups = form.querySelectorAll("[name=group]:checked");
    document.querySelectorAll("[data-topic]").forEach(function (a) { a.classList.toggle("on", groups.length === 1 && groups[0].value === a.dataset.topic); });
    results.classList.remove("is-busy");
    dress();
  }
  // ঠিকানার ফিল্টারগুলো ফর্মে বসানো
  function setForm(url) {
    var p = new URLSearchParams(url.split("?")[1] || "");
    form.querySelectorAll("input[type=checkbox], input[type=radio]").forEach(function (i) { i.checked = p.getAll(i.name).indexOf(i.value) > -1; });
    q.value = p.get("q") || "";
    sort.value = p.get("sort") || "";
  }

  form.addEventListener("change", function () { load(address()); });
  sort.addEventListener("change", function (e) { e.stopPropagation(); load(address()); });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); e.stopPropagation();
    var box = document.querySelector(".tests-head .suggest");
    if (box) box.remove();
    if (body.classList.contains("facets-shown")) { sheet(false); return; }
    load(address());
  });
  // বাছা রেডিওতে আবার চাপ দিলে সেটি উঠে যায়
  form.addEventListener("pointerdown", function (e) {
    var l = e.target.closest("label"), r = l && l.querySelector("input[type=radio]");
    if (r) r.dataset.was = r.checked ? "1" : "";
  });
  form.addEventListener("click", function (e) {
    var r = e.target;
    if (r.type === "radio" && r.dataset.was === "1") { r.dataset.was = ""; r.checked = false; load(address()); }
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-live-link], [data-reset], [data-topic]");
    if (a && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); e.stopPropagation();
      var url = a.getAttribute("href");
      if (a.classList.contains("on")) url = form.getAttribute("action");
      setForm(url);
      load(url);
      return;
    }
    var more = e.target.closest("[data-facet-more]");
    if (more) {
      var all = more.previousElementSibling.classList.toggle("all");
      if (!more.dataset.text) more.dataset.text = more.textContent;
      more.textContent = all ? "কম দেখুন" : more.dataset.text;
      more.setAttribute("aria-expanded", String(all));
    }
  });

  // ---- মোবাইলে ফিল্টার নিচ থেকে ওঠে
  function sheet(open) {
    body.classList.toggle("facets-shown", open);
    opener.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(function () { document.querySelector("[data-facets-close]").focus({preventScroll: true}); }, 60);
    else { opener.focus({preventScroll: true}); window.scrollTo({top: document.querySelector(".tests-bar").getBoundingClientRect().top + window.scrollY - 90}); }
  }
  opener.addEventListener("click", function () { sheet(true); });
  document.querySelector("[data-facets-close]").addEventListener("click", function () { sheet(false); });
  document.getElementById("facets-panel").addEventListener("click", function (e) { if (e.target === e.currentTarget && body.classList.contains("facets-shown")) sheet(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && body.classList.contains("facets-shown")) sheet(false); });

  // ---- এক চাপে কার্টে যোগ, পেজ না ছেড়ে
  results.addEventListener("submit", function (e) {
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
