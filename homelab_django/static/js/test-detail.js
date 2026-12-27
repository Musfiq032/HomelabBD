// টেস্ট ও প্যাকেজের বিস্তারিত পেজ: ল্যাব বাছলে মোট খরচ, দিন বাছলে রিপোর্টের তারিখ, মোবাইলে নিচের বুকিং বার।
(function () {
  var form = document.querySelector("[data-book]"), when = document.querySelector("[data-when]");
  function bn(n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); }
  function replay(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }

  // ---- ল্যাব ও মোট খরচ
  if (form) {
    form.addEventListener("change", function (e) {
      if (e.target.name !== "lab") return;
      var price = +e.target.dataset.price;
      form.querySelector("[data-price-now]").textContent = "৳" + price;
      document.querySelectorAll("[data-total]").forEach(function (t) { t.textContent = "৳" + (price + +form.dataset.extra); });
      replay(form.querySelector("[data-total]"), "bump");
      var lab = document.querySelector("[data-lab-now]");
      if (lab) lab.textContent = e.target.dataset.labName;
    });
    var bar = document.querySelector("[data-book-bar]"), button = form.querySelector("button[type=submit]");
    if (bar && button) new IntersectionObserver(function (e) { bar.classList.toggle("on", !e[0].isIntersecting); }).observe(button);
  }

  // ---- কবে রিপোর্ট পাবেন (ঢাকার সময় ধরে)
  if (when) {
    var WEEK = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];
    var MONTH = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
    var DAY = 864e5, now = new Date(Date.now() + 6 * 36e5), need = +when.dataset.days;
    var list = when.querySelector("[data-day-list]"), field = document.querySelector("[data-day-field]"), track = when.querySelector("[data-track]");
    var today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    var skip = now.getUTCHours() + 2 > 18 ? 1 : 0;  // শেষ স্লট সন্ধ্যা ৬টায়, অন্তত ২ ঘণ্টা আগে বুক করতে হয়
    var full = function (t) { var d = new Date(t); return WEEK[d.getUTCDay()] + "বার, " + bn(d.getUTCDate()) + " " + MONTH[d.getUTCMonth()]; };
    var choose = function (t, byUser) {
      when.querySelector("[data-from]").textContent = full(t);
      when.querySelector("[data-to]").textContent = full(t + need * DAY);
      if (field && byUser) { field.value = new Date(t).toISOString().slice(0, 10); field.disabled = false; }
      replay(track, "go");
    };
    for (var i = skip; i < skip + 7; i++) {
      var t = today + i * DAY, d = new Date(t), label = document.createElement("label"), input = document.createElement("input"), num = document.createElement("b");
      input.type = "radio"; input.name = "sample-day"; input.value = t; input.checked = i === skip;
      input.setAttribute("aria-label", full(t));
      num.textContent = bn(d.getUTCDate());
      label.append(input, i === 0 ? "আজ" : i === 1 ? "আগামীকাল" : WEEK[d.getUTCDay()], num, MONTH[d.getUTCMonth()]);
      list.appendChild(label);
    }
    list.hidden = false;
    list.addEventListener("change", function (e) { choose(+e.target.value, true); });
    choose(today + skip * DAY, false);
    track.classList.remove("go");
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); replay(track, "go"); } }, {threshold: .6}).observe(track);
  }

  // ---- লম্বা বিবরণ ভাঁজ করা, আর সাশ্রয়ের বার চোখে পড়লে বাড়া
  var clip = document.querySelector("[data-clip]");
  if (clip && clip.scrollHeight > 250) {
    var more = document.createElement("button");
    more.type = "button"; more.className = "facet-more"; more.textContent = "পুরোটা পড়ুন";
    clip.classList.add("shut");
    clip.after(more);
    more.addEventListener("click", function () { more.textContent = clip.classList.toggle("shut") ? "পুরোটা পড়ুন" : "কম দেখুন"; });
  }
  document.querySelectorAll("[data-seen]").forEach(function (el) {
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); el.classList.add("go"); } }, {threshold: .5}).observe(el);
  });
})();
