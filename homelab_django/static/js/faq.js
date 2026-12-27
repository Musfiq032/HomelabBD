// প্রশ্নোত্তর পেজ: লিখলেই প্রশ্ন ছাঁকা, আর খোলা প্রশ্নের সাথে মেলানো ইনফোগ্রাফিক।
(function () {
  var box = document.querySelector("[data-ask]");
  if (!box) return;
  var input = box.querySelector("input"), info = document.querySelector("[data-info-box]"), side = info.parentNode;
  var items = Array.prototype.slice.call(document.querySelectorAll(".ask-list details")), panels = info.querySelectorAll("[data-panel]");
  var narrow = matchMedia("(max-width: 900px)"), first = items[0];
  box.hidden = false;

  // ---- খোলা প্রশ্নের ছবি: বড় পর্দায় পাশে, মোবাইলে উত্তরের নিচে
  function picture(d) {
    panels.forEach(function (p) { p.classList.toggle("on", p.dataset.panel === d.dataset.info); });
    if (narrow.matches) d.appendChild(info); else if (info.parentNode !== side) side.appendChild(info);
  }
  items.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      items.forEach(function (o) { if (o !== d) o.open = false; });  // যেসব ব্রাউজার details name বোঝে না
      picture(d);
    });
  });
  narrow.addEventListener("change", function () { picture(items.filter(function (d) { return d.open; })[0] || first); });

  // ---- খোঁজা
  var clean = function (s) { return s.normalize("NFC").toLowerCase().replace(/[?,।]/g, " ").trim(); };
  var hay = items.map(function (d) { return clean(d.textContent + " " + d.dataset.words + " " + d.closest("[data-ask-group]").querySelector("h2").textContent + " " + d.closest("[data-ask-group]").id); });
  function mark(d, words) {
    var span = d.querySelector("summary span"), text = span.textContent.normalize("NFC"), low = text.toLowerCase();
    var hits = words.map(function (w) { return [low.indexOf(w), w.length]; }).filter(function (h) { return h[0] > -1; }).sort(function (a, b) { return a[0] - b[0]; });
    span.textContent = "";
    var at = 0;
    hits.forEach(function (h) {
      if (h[0] < at) return;
      var m = document.createElement("mark");
      m.textContent = text.slice(h[0], h[0] + h[1]);
      span.append(text.slice(at, h[0]), m);
      at = h[0] + h[1];
    });
    span.append(text.slice(at));
  }
  function search() {
    var words = clean(input.value).split(/\s+/).filter(Boolean), found = [];
    items.forEach(function (d, i) {
      var ok = words.every(function (w) { return hay[i].indexOf(w) > -1; });
      d.hidden = !ok;
      if (ok) found.push(d);
      mark(d, words);
    });
    document.querySelectorAll("[data-ask-group]").forEach(function (g) { g.hidden = !g.querySelector("details:not([hidden])"); });
    document.querySelector("[data-ask-none]").hidden = !!found.length;
    side.classList.toggle("off", !found.length);
    document.querySelector("[data-ask-status]").textContent = words.length ? found.length + "টি প্রশ্ন পাওয়া গেছে" : "";
    if (words.length && found.length && !found.some(function (d) { return d.open && d.querySelector("mark"); })) (found.filter(function (d) { return d.querySelector("mark"); })[0] || found[0]).open = true;  // প্রশ্নেই শব্দটি আছে এমনটি আগে
  }
  input.addEventListener("input", search);

  // ---- বিষয়ের বোতাম: সেই অংশে গিয়ে প্রথম প্রশ্নটি খোলে
  document.querySelectorAll("[data-ask-topic]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (input.value) { input.value = ""; search(); }
      var group = document.getElementById(a.dataset.askTopic);
      group.querySelector("details").open = true;
      window.scrollTo({top: group.getBoundingClientRect().top + window.scrollY - 90, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    });
  });

  // ---- পড়তে পড়তে কোন বিষয়ে আছেন
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) document.querySelectorAll("[data-ask-topic]").forEach(function (a) { a.classList.toggle("on", a.dataset.askTopic === e.target.id); });
    });
  }, {rootMargin: "-30% 0px -60% 0px"});
  document.querySelectorAll("[data-ask-group]").forEach(function (g) { spy.observe(g); });

  var linked = items.filter(function (d) { return "#" + d.id === location.hash; })[0];
  if (linked) { linked.open = true; linked.scrollIntoView({block: "center"}); }
  picture(linked || first);
})();
