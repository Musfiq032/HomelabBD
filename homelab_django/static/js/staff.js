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
