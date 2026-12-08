// স্টাফ প্যানেল: প্রতি ৩০ সেকেন্ডে নতুন নোটিফিকেশন আছে কি না দেখে।
// নতুন অর্ডার এলে শব্দ বাজে আর কোণে একটা বার্তা দেখায় (পুরনো Socket.IO-র বদলে)।
(function () {
  var cfg = window.HOMELAB_POLL;
  if (!cfg) return;
  var lastId = null;
  var badge = document.querySelector("[data-unread]");
  var toast = document.querySelector("[data-toast]");
  var audio = new Audio(cfg.sound);

  function show(n) {
    toast.innerHTML = "";
    var a = document.createElement("a");
    a.href = n.link || "#";
    a.textContent = n.message;
    toast.appendChild(a);
    toast.hidden = false;
    setTimeout(function () { toast.hidden = true; }, 15000);
  }

  function poll() {
    fetch(cfg.url + "?since=" + (lastId || 0), {credentials: "same-origin"})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        if (badge) { badge.textContent = data.unread; badge.hidden = !data.unread; }
        if (lastId !== null && data.new.length) {
          show(data.new[data.new.length - 1]);
          audio.play().catch(function () {});  // ব্রাউজার আগে ক্লিক ছাড়া শব্দ আটকাতে পারে
        }
        lastId = data.latest_id;
      })
      .catch(function () {});
  }
  poll();
  setInterval(poll, 30000);

  // লম্বা টেস্টের তালিকায় টাইপ করে খোঁজা
  document.querySelectorAll("select[data-filterable]").forEach(function (sel) {
    var input = document.createElement("input");
    input.type = "search";
    input.placeholder = "টেস্টের নাম লিখে খুঁজুন";
    input.style.marginBottom = "6px";
    sel.parentNode.insertBefore(input, sel);
    input.addEventListener("input", function () {
      var q = input.value.toLowerCase();
      Array.prototype.forEach.call(sel.options, function (o) {
        o.hidden = q && o.text.toLowerCase().indexOf(q) === -1 && !o.selected;
      });
    });
  });
})();

// রিপোর্টের তারিখ: "আজ", "এ মাস" ইত্যাদিতে ক্লিক করলে তারিখ বসিয়ে ফর্ম জমা দেয়
document.addEventListener("click", function (e) {
  var a = e.target.closest("[data-range]");
  if (!a) return;
  e.preventDefault();
  var form = a.closest("form");
  var now = new Date();
  var iso = function (d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  var y = now.getFullYear(), m = now.getMonth(), start = now, end = now;
  if (a.dataset.range === "month") { start = new Date(y, m, 1); }
  if (a.dataset.range === "last-month") { start = new Date(y, m - 1, 1); end = new Date(y, m, 0); }
  if (a.dataset.range === "year") { start = new Date(y, 0, 1); }
  form.querySelector("[name=start]").value = iso(start);
  form.querySelector("[name=end]").value = iso(end);
  form.submit();
});

// SMS: খসড়া বাছলে বার্তায় বসে, আর কয়টি SMS লাগবে দেখায়
(function () {
  var box = document.querySelector("[data-sms-counter]");
  if (!box) return;
  var out = box.form.querySelector("[data-sms-count]");
  var draftsEl = document.getElementById("sms-drafts");
  var drafts = draftsEl ? JSON.parse(draftsEl.textContent) : {};
  var draft = box.form.querySelector("[name=draft]");
  function count() {
    if (!out) return;
    var unicode = /[^\x00-\x7F]/.test(box.value);
    var per = unicode ? 70 : 160;
    var parts = Math.max(1, Math.ceil(box.value.length / per));
    out.textContent = box.value.length + " অক্ষর, " + parts + "টি SMS (" + (unicode ? "বাংলা" : "ইংরেজি") + ")";
  }
  if (draft) draft.addEventListener("change", function () {
    if (drafts[draft.value]) { box.value = drafts[draft.value]; count(); }
  });
  box.addEventListener("input", count);
  count();
})();
