// ফর্মের পেজগুলো: প্রেসক্রিপশন, রিপোর্ট খোঁজা, লগইন, সাইনআপ ও পাসওয়ার্ড।
// জাভাস্ক্রিপ্ট বন্ধ থাকলেও সব ফর্ম সাধারণভাবে কাজ করে; যাচাই সবসময় সার্ভারে হয়।
(function () {
  var form = document.querySelector("form[data-smart]"), $ = function (s, el) { return (el || document).querySelector(s); };
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  var latin = function (s) { return s.replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); }); };
  var phoneOf = function (s) { return latin(s).replace(/\D/g, "").replace(/^880/, "0"); };
  var goodPhone = function (s) { return /^01[3-9]\d{8}$/.test(phoneOf(s)); };

  var goodMail = function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim()); };

  if (form) {
    var inputs = Array.prototype.slice.call(form.querySelectorAll(".field input:not([type=file])"));
    var phone = form.querySelector("[inputmode=tel], [data-contact]"), code = form.querySelector("[name=code][maxlength='6']");
    var good = function (i) {
      if (i.type === "email" || (i.hasAttribute("data-contact") && i.value.indexOf("@") > -1)) return goodMail(i.value);
      if (i === phone) return goodPhone(i.value);
      if (i === code) return /^\d{6}$/.test(latin(i.value));
      if (i.name === "order_id") return /^\d{8}$/.test(latin(i.value).replace(/[#\s]/g, ""));
      if (i.name === "password2") return i.value.length > 7 && i.value === form.password1.value;
      if (i.name === "password1") return i.value.length > 7 && !/^\d+$/.test(i.value);
      return i.value.trim().length > 1;
    };

    // ---- পাসওয়ার্ড দেখা
    form.querySelectorAll("input[type=password]").forEach(function (i) {
      var wrap = document.createElement("span"), b = document.createElement("button");
      wrap.className = "peek";
      i.before(wrap); wrap.append(i, b);
      b.type = "button"; b.textContent = "দেখুন";
      b.setAttribute("aria-label", "পাসওয়ার্ড দেখুন");
      b.addEventListener("click", function () {
        var show = i.type === "password";
        i.type = show ? "text" : "password";
        b.textContent = show ? "লুকান" : "দেখুন";
        b.setAttribute("aria-label", show ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন");
        i.focus();
      });
    });

    // ---- ছয় ঘরের কোড: আসল ঘর একটিই, তাই SMS থেকে নিজে বসা ও পেস্ট দুটোই চলে
    var cells = null;
    if (code) {
      var box = document.createElement("span");
      box.className = "code";
      code.before(box); box.append(code);
      for (var n = 0; n < 6; n++) box.append(document.createElement("i"));
      cells = box.querySelectorAll("i");
    }

    // ---- ঠিক হলে টিক, টিউব ভরা, লেবেলে লেখা ওঠা
    var tube = $(".gate"), rules = $("[data-rules]");
    var tag = function (key, text) { var max = text.indexOf("@") > -1 ? 11 : 13, t = $('[data-tag="' + key + '"]'); if (t) t.textContent = text.length > max ? text.slice(0, max - 1) + "…" : text; };
    if (rules) { rules.hidden = false; form.password2.closest(".field").after(rules); }
    function look() {
      var done = 0;
      inputs.forEach(function (i) {
        var ok = good(i);
        i.closest(".field").classList.toggle("ok", ok);
        if (ok) done++;
      });
      if (tube) {
        tube.style.setProperty("--fill", done / inputs.length);
        var mail = form.querySelector("[type=email]"), who = mail || phone, isMail = who && (mail || who.value.indexOf("@") > -1);
        if (who) { tag("contact", isMail ? who.value.trim() : phoneOf(who.value)); $("[data-tag-label]").textContent = isMail ? "ইমেইল" : "মোবাইল"; }
        if (form.elements.name) tag("name", form.elements.name.value.trim());
      }
      if (cells) {
        var v = latin(code.value).replace(/\D/g, "").slice(0, 6);
        if (v !== code.value) code.value = v;
        cells.forEach(function (c, k) { c.textContent = v[k] || ""; c.classList.toggle("now", k === Math.min(v.length, 5)); });
      }
      if (rules) {
        $('[data-rule="len"]').classList.toggle("ok", good(form.password1));
        $('[data-rule="same"]').classList.toggle("ok", good(form.password2));
      }
    }
    form.addEventListener("input", function (e) {
      look();
      var f = e.target.closest(".field"), old = f && f.querySelector(".errorlist:not([data-rx-error])");
      if (old) old.remove();  // ঠিক করতে শুরু করলে পুরনো ভুলের লেখা সরে
    });
    look();
    setTimeout(look, 400);  // ব্রাউজার নিজে ঘর ভরে দিলে

    // ---- ঘর ছাড়ার সময় ভুল নম্বর ধরিয়ে দেওয়া
    if (phone) phone.addEventListener("blur", function () {
      var f = phone.closest(".field");
      if (!phone.value || good(phone) || f.querySelector(".errorlist")) return;
      var e = document.createElement("p");
      e.className = "errorlist"; e.setAttribute("role", "alert");
      e.textContent = phone.value.indexOf("@") > -1 ? "ইমেইলটি ঠিক নেই, যেমন name@example.com" : "নম্বরটি ১১ সংখ্যার হবে, যেমন 01712345678";
      f.append(e);
    });

    // ---- মোবাইল থেকে ইমেইলে গেলে লেখা নামটা যেন থেকে যায়
    var by = $("[data-by]"), nameBox = form.elements.name;
    if (by) {
      by.addEventListener("click", function () { sessionStorage.setItem("signup-name", nameBox.value); });
      if (!nameBox.value) { nameBox.value = sessionStorage.getItem("signup-name") || ""; look(); }
      sessionStorage.removeItem("signup-name");
    }

    form.addEventListener("submit", function (e) {
      if (e.defaultPrevented) return;
      var b = $("button[data-busy]", form), text = b.textContent;
      setTimeout(function () { b.classList.add("busy"); b.textContent = b.dataset.busy; b.disabled = true; });
      // ফিরে এলে (পেছনের বাটন) বোতাম আবার আগের মতো
      window.addEventListener("pageshow", function () { b.classList.remove("busy"); b.textContent = text; b.disabled = false; }, {once: true});
    });
  }

  // ---- কোডের মেয়াদ
  var clock = $("[data-left]");
  if (clock) {
    var end = Date.now() + clock.dataset.left * 1000, timer;
    var tick = function () {
      var s = Math.max(0, Math.round((end - Date.now()) / 1000));
      clock.hidden = false;
      clock.classList.toggle("over", !s);
      clock.textContent = s ? "কোডটি আর " + bn(Math.floor(s / 60)) + ":" + bn(String(s % 60).padStart(2, "0")) + " মিনিট কাজ করবে" : "কোডের মেয়াদ শেষ। নিচে \"আবার পাঠান\" চাপুন।";
      if (!s || !clock.isConnected) clearInterval(timer);
    };
    timer = setInterval(tick, 1000);
    tick();
  }

  // ---- রিপোর্ট খোঁজা: আইডি লিখলে নমুনা SMS-এও সেটি দেখায়
  var sms = $("[data-sms]"), id = form && form.elements.order_id;
  if (sms && id) {
    var slot = $("[data-sms-id]"), sample = slot.textContent;
    var show = function () { slot.textContent = latin(id.value).replace(/\D/g, "").slice(0, 8) || sample; };
    id.addEventListener("input", show);
    id.addEventListener("focus", function () { sms.classList.add("look"); });
    id.addEventListener("blur", function () { sms.classList.remove("look"); });
    show();
  }
  var stages = $("[data-stages]");
  if (stages) {
    var rows = Array.prototype.slice.call(stages.children);
    var open = function (k) {
      stages.style.setProperty("--at", k);
      rows.forEach(function (r, i) { r.classList.toggle("on", i === k); r.classList.toggle("past", i < k); r.firstElementChild.setAttribute("aria-expanded", String(i === k)); });
    };
    rows.forEach(function (r, i) { r.firstElementChild.addEventListener("click", function () { play = null; open(i); }); });
    open(0);
    // প্রথমবার চোখে পড়লে একবার শেষ ধাপ পর্যন্ত হেঁটে দেখায়
    var play = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : 0;
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting) return;
      o.disconnect();
      var walk = setInterval(function () {
        if (play === null || play >= rows.length - 1) return clearInterval(walk);
        open(++play);
      }, 900);
    }, {threshold: .6}).observe(stages);
  }

  // ---- ভালো ছবির নিয়ম: চাপ দিলে ফোনের ছবিটি খারাপ থেকে ঠিক হয়
  var snap = $("[data-snap]");
  if (snap) snap.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tip]");
    if (!b) return;
    snap.querySelectorAll("[data-tip]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    var shot = $(".snap-phone", snap), again = shot.cloneNode(true);
    again.dataset.shot = b.dataset.tip;
    shot.replaceWith(again);
  });

  // ---- প্রেসক্রিপশনের ফাইল
  if (!form || !form.hasAttribute("data-rx")) return;
  var file = form.querySelector("input[type=file]"), zone = $(".rx-zone"), view = $("[data-rx-view]"), img = $("[data-rx-img]");
  var error = $("[data-rx-error]"), note = $("[data-rx-note]"), cam = $("[data-rx-cam]"), max = form.dataset.max * 1024 * 1024, turn = 0;
  form.classList.add("rx-ready");
  function size(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  function fail(text) { clear(); error.textContent = text; error.hidden = false; }
  function clear() { turn++; file.value = ""; view.hidden = true; form.classList.remove("has-file"); error.hidden = true; }
  function put(f) { var d = new DataTransfer(); d.items.add(f); file.files = d.files; }
  function take(f) {
    var mine = ++turn, old = file.closest(".field").querySelector("ul.errorlist");
    if (old) old.remove();
    error.hidden = true; note.textContent = "";
    if (!f) return clear();
    var pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
    if (!pdf && !/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic)$/i.test(f.name)) return fail("শুধু ছবি বা PDF দেওয়া যাবে।");
    if (pdf) {
      if (f.size > max) return fail("ফাইলটি " + size(f.size) + "। সর্বোচ্চ " + form.dataset.max + " MB দেওয়া যায়, তাই ছবি তুলে পাঠান।");
      return ready(f, null);
    }
    var url = URL.createObjectURL(f), pic = new Image();
    pic.onerror = function () { if (mine === turn) fail("ছবিটি খোলা যাচ্ছে না। JPG বা PNG ছবি দিন।"); };
    pic.onload = function () {
      if (mine !== turn) return;
      var w = pic.naturalWidth, h = pic.naturalHeight, small = Math.min(w, h) < 600;
      ready(f, url);
      note.textContent = small ? "ছবিটি বেশ ছোট। লেখা পড়া না গেলে কাছ থেকে আবার তুলুন।" : dark(pic) ? "ছবিটি একটু অন্ধকার লাগছে। আলোয় আরেকটি তুললে ভালো হয়।" : "ছবি নেওয়া হয়েছে। লেখা পড়া যাচ্ছে কি না একবার দেখে নিন।";
      note.className = small || dark(pic) ? "warn" : "";
      // মোবাইলের বড় ছবি পাঠানোর আগে ছোট করা, যাতে ৫ MB-এর সীমায় না আটকায়
      if (f.size > 1.5 * 1048576 || !/^image\/(jpeg|png|webp)$/.test(f.type)) {
        var k = Math.min(1, 2400 / Math.max(w, h)), c = document.createElement("canvas");
        c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext("2d").drawImage(pic, 0, 0, c.width, c.height);
        c.toBlob(function (b) {
          if (mine !== turn || !b) return;
          if (b.size >= f.size && /^image\/(jpeg|png|webp)$/.test(f.type)) return f.size > max ? fail("ছবিটি অনেক বড়। আরেকটি ছবি দিন।") : null;
          var s = new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", {type: "image/jpeg"});
          put(s);
          $("[data-rx-size]").textContent = size(s.size);
        }, "image/jpeg", .86);
      }
    };
    pic.src = url;
  }
  function dark(pic) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), sum = 0;
    c.width = c.height = 32; x.drawImage(pic, 0, 0, 32, 32);
    var d = x.getImageData(0, 0, 32, 32).data;
    for (var i = 0; i < d.length; i += 4) sum += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
    return sum / 1024 < 75;
  }
  function ready(f, url) {
    view.classList.toggle("is-pdf", !url);
    if (url) img.src = url; else img.removeAttribute("src");
    $("[data-rx-name]").textContent = f.name;
    $("[data-rx-size]").textContent = size(f.size);
    view.hidden = true; void view.offsetWidth; view.hidden = false;
    form.classList.add("has-file");
  }
  file.addEventListener("change", function () { take(file.files[0]); });
  cam.addEventListener("click", function () {
    var accept = file.accept;
    file.setAttribute("capture", "environment"); file.accept = "image/*";
    file.click();
    file.removeAttribute("capture"); file.accept = accept;
  });
  $("[data-rx-change]").addEventListener("click", function () { file.click(); });
  $("[data-rx-clear]").addEventListener("click", function () { clear(); file.focus(); });
  ["dragenter", "dragover"].forEach(function (t) { form.addEventListener(t, function (e) { e.preventDefault(); form.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (t) { form.addEventListener(t, function (e) { if (t === "drop" || !form.contains(e.relatedTarget)) form.classList.remove("over"); }); });
  form.addEventListener("drop", function (e) {
    e.preventDefault();
    var f = e.dataTransfer.files[0];
    if (f) { put(f); take(f); }
  });
  form.addEventListener("submit", function (e) {
    if (file.files.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    error.textContent = "আগে প্রেসক্রিপশনের ছবি বা PDF দিন।"; error.hidden = false;
    zone.scrollIntoView({block: "center", behavior: "smooth"});
  }, true);
})();
