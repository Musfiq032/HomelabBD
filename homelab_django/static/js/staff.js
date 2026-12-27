// স্টাফ প্যানেল। জাভাস্ক্রিপ্ট বন্ধ থাকলেও সব ফর্ম ও টেবিল সাধারণভাবে কাজ করে।
(function () {
  var panel = document.querySelector("[data-panel]");
  if (!panel) return;
  var root = document.documentElement, body = document.body;
  var $ = function (s, el) { return (el || panel).querySelector(s); };
  var all = function (s, el) { return Array.prototype.slice.call((el || panel).querySelectorAll(s)); };
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  var latin = function (s) { return s.replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); }); };
  var money = function (n) { return "৳" + Math.round(n).toLocaleString("en-IN"); };
  var el = function (tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
  var getJSON = function (url) { return fetch(url, {credentials: "same-origin"}).then(function (r) { if (!r.ok) throw r; return r.json(); }); };
  var store = function (k, v) { try { localStorage[k] = v; } catch (e) { /* ব্যক্তিগত মোডে মনে রাখা যায় না */ } };

  // ---- কোণের বার্তা
  var toast = $("[data-toast]"), timer;
  function say(node, seconds) {
    toast.textContent = "";
    [].concat(node).forEach(function (n) { toast.append(n); });
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () { toast.hidden = true; }, (seconds || 6) * 1000);
  }

  // ---- পাশের মেনু ও দিন/রাতের রঙ (পছন্দ এই ব্রাউজারে মনে থাকে)
  $("[data-side]").addEventListener("click", function () {
    if (matchMedia("(max-width: 1100px)").matches) return body.classList.toggle("side-open");
    root.dataset.side = root.dataset.side === "mini" ? "full" : "mini";
    store("staffSide", root.dataset.side);
  });
  $("[data-side-close]").addEventListener("click", function () { body.classList.remove("side-open"); });
  $("[data-theme-btn]").addEventListener("click", function () {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    store("staffTheme", root.dataset.theme);
  });
  all(".sb-group a").forEach(function (a) { a.title = $("span", a).textContent; });
  document.addEventListener("click", function (e) {
    all("[data-drop-menu][open]").forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    body.classList.remove("side-open");
    all("[data-drop-menu][open]").forEach(function (d) { d.open = false; });
  });

  // ---- প্রতি ৩০ সেকেন্ডে নতুন নোটিফিকেশন ও জমে থাকা কাজের সংখ্যা
  var lastId = null, audio = new Audio(panel.dataset.sound), badge = $("[data-unread]");
  audio.preload = "none";
  function poll() {
    if (!panel.isConnected) return clearInterval(every);
    getJSON(panel.dataset.poll + "?since=" + (lastId || 0)).then(function (d) {
      badge.textContent = d.unread;
      badge.hidden = !d.unread;
      all("[data-todo]").forEach(function (b) { var n = d.todo[b.dataset.todo] || 0; b.textContent = n; b.hidden = !n; });
      if (d.recent.length) {
        var list = $("[data-bell]");
        list.textContent = "";
        d.recent.forEach(function (n) {
          var li = el("li", n.unread ? "new" : ""), a = el("a", "", n.message);
          a.href = n.link || "#";
          a.append(el("small", "", bn(n.when)));
          li.append(a);
          list.append(li);
        });
      }
      if (lastId !== null && d.new.length) {
        var last = d.new[d.new.length - 1], a = el("a", "", last.message);
        a.href = last.link || "#";
        say(a, 15);
        audio.play().catch(function () {});  // ব্রাউজার আগে ক্লিক ছাড়া শব্দ আটকাতে পারে
      }
      lastId = d.latest_id;
    }).catch(function () {});
  }
  var every = setInterval(poll, 30000);
  poll();

  // ---- খোঁজা: Ctrl+K বা "/"
  var find = $("[data-find]");
  if (find) {
    var input = $("input", find), out = $("[data-find-out]"), wait, asked = 0;
    var pages = all(".sb-group a").map(function (a) { return {text: $("span", a).textContent, url: a.getAttribute("href"), icon: $("svg", a)}; });
    var group = function (title, links) { if (links.length) { out.append(el("p", "", title)); links.forEach(function (a) { out.append(a); }); } };
    var mark = function (a) { all("a", out).forEach(function (x) { x.classList.toggle("on", x === a); }); if (a) a.scrollIntoView({block: "nearest"}); };
    var draw = function (orders, note) {
      var q = input.value.trim().toLowerCase();
      out.textContent = "";
      group("অর্ডার", orders.map(function (o) {
        var a = el("a"), who = el("span", "", o.name + " ");
        a.href = o.url;
        who.append(el("small", "", "#" + o.id + ", " + o.phone));
        a.append(who, el("span", "tag status-" + o.key, o.status));
        return a;
      }));
      group("পেজ", pages.filter(function (p) { return p.text.toLowerCase().indexOf(q) > -1; }).map(function (p) {
        var a = el("a"); a.href = p.url; a.append(p.icon.cloneNode(true), el("span", "", p.text)); return a;
      }));
      if (!$("a", out)) out.append(el("p", "", note || (panel.dataset.search ? "কিছু পাওয়া যায়নি। অর্ডার আইডি বা পুরো মোবাইল নম্বর দিয়ে দেখুন।" : "এই নামে কোনো পেজ নেই।")));
      mark($("a", out));
    };
    var open = function () { if (find.open) return; input.value = ""; draw([]); find.showModal(); input.focus(); };
    $("[data-find-open]").addEventListener("click", open);
    $("[data-find-close]").addEventListener("click", function () { find.close(); });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); open(); }
    });
    input.addEventListener("input", function () {
      clearTimeout(wait);
      var q = input.value.trim(), me = ++asked;
      if (q.length < 2 || !panel.dataset.search) return draw([]);
      draw([], "খোঁজা হচ্ছে...");
      wait = setTimeout(function () {
        getJSON(panel.dataset.search + "?q=" + encodeURIComponent(q)).then(function (d) { if (me === asked) draw(d.results); })
          .catch(function () { if (me === asked) draw([], "খোঁজা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"); });
      }, 220);
    });
    input.addEventListener("keydown", function (e) {
      var links = all("a", out), i = links.findIndex(function (a) { return a.classList.contains("on"); });
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); mark(links[(i + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length]); }
      if (e.key === "Enter" && links[i]) { e.preventDefault(); links[i].click(); }
    });
    find.addEventListener("click", function (e) { if (e.target === find || e.target.closest("a")) find.close(); });
  }

  // ---- এক নজরে অর্ডার
  var peek = $("[data-peek]");
  if (peek) {
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-peek-url]");
      if (b) {
        fetch(b.dataset.peekUrl, {credentials: "same-origin"}).then(function (r) { if (!r.ok) throw r; return r.text(); })
          .then(function (h) { peek.innerHTML = h; if (!peek.open) peek.showModal(); })
          .catch(function () { say("অর্ডারটি আনা যায়নি। আবার চেষ্টা করুন।"); });
      } else if (peek.open && (e.target === peek || e.target.closest("[data-peek-close], .peek-box a:not([href^='tel:'])"))) peek.close();
    });
  }

  // ---- যে কাজ ফেরানো কঠিন, তার আগে জিজ্ঞাসা
  var ask = $("[data-ask]"), waiting = null;
  panel.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f.dataset.confirm || f === waiting) { waiting = null; return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    $("p", ask).textContent = f.dataset.confirm;
    ask.showModal();
    ask.onclick = function (c) {
      if (c.target !== ask && !c.target.value) return;
      ask.close();
      if (c.target.value === "yes") { waiting = f; f.requestSubmit(e.submitter || undefined); }
    };
  }, true);

  // ---- অর্ডারের পেজ: একসাথে একটি কাজই খোলা থাকে
  var acts = all("[data-act]");
  acts.forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) acts.forEach(function (x) { if (x !== d) x.open = false; }); }); });
  panel.addEventListener("click", function (e) {
    var a = e.target.closest("[data-open-act]"), d = a && document.getElementById("act-" + a.dataset.openAct);
    if (d) { e.preventDefault(); d.open = true; d.scrollIntoView({block: "center", behavior: "smooth"}); var x = $("select, input:not([type=hidden])", d); if (x) x.focus({preventScroll: true}); }
    var c = e.target.closest("[data-copy]");
    if (c) navigator.clipboard.writeText(c.dataset.copy).then(function () { say("কপি হয়েছে: " + c.dataset.copy, 3); }, function () { say("কপি করা যায়নি।", 3); });
  });
  var rail = $(".rail"), on = $(".rail .on");
  if (on) rail.scrollLeft = on.offsetLeft - rail.clientWidth / 2;
  var opened = $("[data-act][open]");
  if (opened) opened.scrollIntoView({block: "center"});

  // ---- টেবিল: মোবাইলে প্রতিটি ঘরের পাশে কলামের নাম, রিপোর্টে কলামের মাথায় চাপলে সাজানো
  all(".stack").forEach(function (t) {
    var heads = all("thead th", t).map(function (h) { return h.textContent.trim(); });
    all("tbody tr", t).forEach(function (r) {
      all("td", r).forEach(function (c, i) { if (heads[i] && c.colSpan === 1 && !c.classList.contains("act")) c.dataset.label = heads[i]; });
    });
  });
  all("table[data-sort]").forEach(function (t) {
    var heads = all("thead th", t), box = t.tBodies[0];
    heads.forEach(function (h, i) {
      h.tabIndex = 0;
      var sort = function () {
        var rows = Array.prototype.slice.call(box.rows), up = h.getAttribute("aria-sort") !== "ascending", num = h.classList.contains("num");
        if (rows.length < 2) return;
        var val = function (r) { var s = r.cells[i].textContent.trim(); return num ? parseFloat(latin(s).replace(/[^\d.-]/g, "")) || 0 : s; };
        rows.sort(function (a, b) { var x = val(a), y = val(b); return (num ? x - y : x.localeCompare(y, "bn")) * (up ? 1 : -1); });
        rows.forEach(function (r) { box.append(r); });
        heads.forEach(function (x) { x.removeAttribute("aria-sort"); });
        h.setAttribute("aria-sort", up ? "ascending" : "descending");
      };
      h.addEventListener("click", sort);
      h.addEventListener("keydown", function (e) { if (e.key === "Enter") sort(); });
    });
  });

  // ---- পারিশ্রমিক: কয়টি বাছা হলো, মোট কত
  var checkAll = $("[data-all]");
  if (checkAll) {
    var ticks = all("[data-sum]"), sumOut = $("[data-sum-out]");
    var total = function () { sumOut.textContent = money(ticks.reduce(function (s, c) { return s + (c.checked ? +c.dataset.sum : 0); }, 0)); checkAll.checked = ticks.every(function (c) { return c.checked; }); };
    checkAll.addEventListener("change", function () { ticks.forEach(function (c) { c.checked = checkAll.checked; }); total(); });
    ticks.forEach(function (c) { c.addEventListener("change", total); });
  }

  // ---- রিপোর্টের নাম লিখে খোঁজা
  var tiles = $("[data-tile-find]");
  if (tiles) tiles.addEventListener("input", function () {
    var q = tiles.value.trim().toLowerCase();
    all(".report-tile").forEach(function (t) { t.hidden = t.textContent.toLowerCase().indexOf(q) < 0; });
  });

  // ---- ট্যাবের মতো বদল (বেশি চাহিদা)
  all("[data-swap]").forEach(function (box) {
    pick($(".seg", box), function (v) { all("[data-swap-to]", box).forEach(function (x) { x.hidden = x.dataset.swapTo !== v; }); });
  });
  function pick(bar, then) {
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      all("button", bar).forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      then(b.dataset.v);
    });
  }

  // ---- ড্যাশবোর্ডের চার্ট: টাকা রেখায়, অর্ডারের সংখ্যা দণ্ডে
  var chart = $("[data-chart]");
  if (chart) {
    var data = JSON.parse(document.getElementById("dash-series").textContent), plot = $("[data-chart-plot]"), what = 2, span = 30;
    var svg = function (tag, at, kids) { var x = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(at).forEach(function (k) { x.setAttribute(k, at[k]); }); if (kids) x.textContent = kids; return x; };
    var paint = function () {
      var rows = span === 12 ? data.months : data.days.slice(-span), show = function (n) { return what === 2 ? money(n) : bn(n) + "টি"; };
      var W = plot.clientWidth, H = plot.clientHeight, L = what === 2 ? 62 : 34, B = 28, T = 10, wide = W - L - 6, high = H - T - B;
      var peakV = Math.max.apply(null, rows.map(function (r) { return r[what]; }).concat(what === 2 ? 100 : 4)), pow = Math.pow(10, Math.floor(Math.log10(peakV / 4)));
      var step = [1, 2, 2.5, 5, 10].map(function (k) { return k * pow; }).filter(function (s) { return s * 4 >= peakV && (what === 2 || s % 1 === 0); })[0] || 10 * pow, top = step * 4, slot = wide / rows.length;
      var X = function (i) { return L + slot * (i + .5); }, Y = function (v) { return T + high - v / top * high; };
      var s = svg("svg", {viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": (what === 2 ? "জমা" : "অর্ডার") + ", মোট " + show(rows.reduce(function (a, r) { return a + r[what]; }, 0))});
      for (var g = 0; g < 5; g++) {
        s.append(svg("line", {"class": "grid", x1: L, x2: W, y1: Y(step * g), y2: Y(step * g)}));
        s.append(svg("text", {x: L - 10, y: Y(step * g) + 4, "text-anchor": "end"}, what === 2 ? (top >= 4000 && g ? "৳" + step * g / 1000 + "k" : "৳" + step * g) : bn(step * g)));
      }
      var skip = Math.ceil(rows.length / Math.max(2, Math.floor(wide / 74)));
      rows.forEach(function (r, i) { if ((rows.length - 1 - i) % skip === 0) s.append(svg("text", {x: X(i), y: H - 6, "text-anchor": i === rows.length - 1 && slot < 50 ? "end" : "middle"}, r[0])); });
      var cross = svg("line", {"class": "cross", y1: T, y2: T + high, visibility: "hidden"}), dot = svg("circle", {"class": "dot", r: 5, visibility: "hidden"}), bars = [];
      if (what === 2) {
        var path = rows.map(function (r, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(r[2]).toFixed(1); }).join("");
        s.append(svg("path", {"class": "area", d: path + "L" + X(rows.length - 1) + " " + Y(0) + "L" + X(0) + " " + Y(0) + "Z"}), svg("path", {"class": "line", pathLength: 1, d: path}), cross, dot);
      } else rows.forEach(function (r, i) {
        var w = Math.min(24, Math.max(3, slot - 2 - slot * .25)), h = Y(0) - Y(r[1]), c = Math.min(4, w / 2, h);
        bars.push(svg("path", {"class": "bar", style: "animation-delay:" + i * 12 + "ms", d: h ? "M" + (X(i) - w / 2) + " " + Y(0) + "v" + (c - h) + "q0-" + c + " " + c + "-" + c + "h" + (w - 2 * c) + "q" + c + " 0 " + c + " " + c + "v" + (h - c) + "Z" : "M0 0"}));
        s.append(bars[i]);
      });
      var tip = el("div", "tip");
      tip.hidden = true;
      plot.textContent = "";
      plot.append(s, tip);
      s.addEventListener("pointermove", function (e) {
        var i = Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientX - s.getBoundingClientRect().left - L) / slot))), r = rows[i];
        tip.textContent = r[0];
        tip.append(el("strong", "", show(r[what])));
        tip.hidden = false;
        tip.style.transform = "translate(" + Math.max(0, Math.min(W - tip.offsetWidth, X(i) - tip.offsetWidth / 2)) + "px," + Math.max(0, Y(r[what]) - tip.offsetHeight - 14) + "px)";
        cross.setAttribute("x1", X(i)); cross.setAttribute("x2", X(i)); dot.setAttribute("cx", X(i)); dot.setAttribute("cy", Y(r[what]));
        cross.setAttribute("visibility", "visible"); dot.setAttribute("visibility", "visible");
        bars.forEach(function (b, k) { b.classList.toggle("dim", k !== i); });
      });
      s.addEventListener("pointerleave", function () { tip.hidden = true; cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); bars.forEach(function (b) { b.classList.remove("dim"); }); });
      $("[data-chart-sum]").textContent = show(rows.reduce(function (a, r) { return a + r[what]; }, 0));
      $("[data-chart-of]").textContent = span === 12 ? "গত ১২ মাসে" : "গত " + bn(span) + " দিনে";
      var t = el("table", "table compact"), tb = el("tbody"), hr = el("tr");
      [span === 12 ? "মাস" : "তারিখ", "অর্ডার", "জমা"].forEach(function (h, i) { hr.append(el("th", i ? "num" : "", h)); });
      t.append(el("thead")); t.tHead.append(hr); t.append(tb);
      rows.slice().reverse().forEach(function (r) { var tr = el("tr"); tr.append(el("td", "", r[0]), el("td", "num", r[1]), el("td", "num", money(r[2]))); tb.append(tr); });
      $("[data-chart-table]").replaceChildren(t);
    };
    pick($("[data-metric]"), function (v) { what = +v; paint(); });
    pick($("[data-span]"), function (v) { span = +v; paint(); });
    var seen = 0;
    new ResizeObserver(function () { if (plot.clientWidth && plot.clientWidth !== seen) { seen = plot.clientWidth; paint(); } }).observe(plot);
  }

  // ---- বোর্ড: কার্ড টেনে বা বাছাই থেকে ধাপ বদল, ভুল হলে ফেরানো
  var board = $("[data-board]");
  if (board) {
    var held = null, token = $("[name=csrfmiddlewaretoken]", board);
    var lane = function (k) { return $('[data-lane="' + k + '"]', board); };
    var put = function (card, to) {
      var from = card.closest("[data-lane]"), n = function (l, d) { var c = $("[data-lane-count]", l); c.textContent = +c.textContent + d; };
      n(from, -1); n(to, 1);
      $(".lane-cards", to).prepend(card);
      $("select", card).value = to.dataset.lane;
      card.classList.remove("landed"); void card.offsetWidth; card.classList.add("landed");
    };
    var move = function (card, to, undoing) {
      var from = card.closest("[data-lane]");
      if (!to || from === to) return;
      if (to.dataset.form && !undoing) { var a = $("a", card); $("select", card).value = from.dataset.lane; a.href = card.dataset.url + "?open=" + to.dataset.form; a.click(); return; }
      put(card, to);
      var f = new FormData();
      f.append("status", to.dataset.lane);
      if (token) f.append("csrfmiddlewaretoken", token.value);
      fetch(card.dataset.move, {method: "POST", body: f, credentials: "same-origin"})
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); })
        .then(function (d) {
          var text = el("span", "", "#" + card.dataset.id + ": " + d.label);
          if (undoing || from.dataset.form) return say(text, 4);
          var b = el("button", "", "ফেরান");
          b.type = "button";
          b.onclick = function () { move(card, from, true); };
          say([text, b], 8);
        }).catch(function (d) { put(card, from); say((d && d.error) || "ধাপ বদলানো যায়নি। আবার চেষ্টা করুন।"); });
    };
    board.addEventListener("dragstart", function (e) { held = e.target.closest(".kard"); if (held) { held.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", held.dataset.id); } });
    board.addEventListener("dragend", function () { if (held) held.classList.remove("drag"); held = null; all(".over", board).forEach(function (l) { l.classList.remove("over"); }); });
    board.addEventListener("dragover", function (e) { var l = e.target.closest("[data-lane]"); if (!held) return; if (l) e.preventDefault(); all("[data-lane]", board).forEach(function (x) { x.classList.toggle("over", x === l); }); });
    board.addEventListener("drop", function (e) { var l = e.target.closest("[data-lane]"); if (held && l) { e.preventDefault(); move(held, l); } });
    board.addEventListener("change", function (e) { move(e.target.closest(".kard"), lane(e.target.value)); });
  }

  // ---- ফোনের অর্ডার: টেস্ট খুঁজে বাছা, সাথে সাথে মোট, আগের গ্রাহকের তথ্য
  var phone = $("[data-phone-order]");
  if (phone) {
    var F = phone.elements, P = JSON.parse(document.getElementById("phone-prices").textContent), sel = F.services;
    var opts = Array.prototype.slice.call(sel.options), q = el("input"), listBox = el("div", "pick-list"), chosen = el("div", "picked"), cross2 = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    var price = function (o) { return F.lab.value ? (P.labs[F.lab.value] || {})[o.value] : undefined; };
    var flip = function (o) { o.selected = !o.selected; refresh(); };
    q.type = "search"; q.placeholder = "টেস্টের নাম লিখে খুঁজুন"; q.setAttribute("aria-label", q.placeholder);
    sel.hidden = true;
    sel.before(chosen, q, listBox);
    $("[data-pick-help]").hidden = true;
    var rowsFor = function () {
      var s = q.value.trim().toLowerCase(), hits = opts.filter(function (o) { return o.text.toLowerCase().indexOf(s) > -1; });
      if (F.lab.value) hits.sort(function (a, b) { return (price(a) === undefined) - (price(b) === undefined); });
      listBox.textContent = "";
      hits.slice(0, 60).forEach(function (o) {
        var b = el("button", "", (o.selected ? "✓ " : "") + o.text), p = price(o);
        b.type = "button";
        b.setAttribute("aria-pressed", String(o.selected));
        if (F.lab.value) b.append(el("small", "", p === undefined ? "এই ল্যাবে নেই" : money(p)));
        b.onclick = function () { var y = listBox.scrollTop; flip(o); listBox.scrollTop = y; };
        listBox.append(b);
      });
      if (!hits.length) listBox.append(el("p", "", "এই নামে টেস্ট নেই। বানান বদলে দেখুন।"));
    };
    var refresh = function () {
      rowsFor();
      var lines = $("[data-lines]"), lack = [], sum = 0, pack = P.packages[F.package.value], picked = opts.filter(function (o) { return o.selected; });
      chosen.textContent = ""; lines.textContent = "";
      var line = function (name, v) { var li = el("li"); li.append(el("span", "", name), el("b", "", v)); lines.append(li); };
      if (pack) { sum += pack.price; line(F.package.selectedOptions[0].text + " (" + bn(pack.tests) + "টি টেস্ট)", money(pack.price)); }
      picked.forEach(function (o) {
        var p = price(o), b = el("button", F.lab.value && p === undefined ? "lack" : "", o.text);
        b.type = "button"; b.title = "সরান"; b.insertAdjacentHTML("beforeend", cross2);
        b.onclick = function () { flip(o); };
        chosen.append(b);
        if (p === undefined) { if (F.lab.value) lack.push(o.text); line(o.text, "-"); } else { sum += p; line(o.text, money(p)); }
      });
      var none = !pack && !picked.length, total = $("[data-total]"), warn = $("[data-lack]"), num = function (n) { return +F[n].value || 0; };
      if (none) lines.append(el("li", "muted", "টেস্ট বা প্যাকেজ বাছলে এখানে দাম আসবে।"));
      total.hidden = none || !F.lab.value && !pack || !!lack.length;
      $("strong", total).textContent = money(Math.max(0, sum + num("collection_charge") + num("material_cost") - num("extra_discount")));
      warn.hidden = !lack.length;
      warn.textContent = "এই ল্যাবে নেই: " + lack.join(", ") + "। অন্য ল্যাব বাছুন বা টেস্টটি সরান।";
    };
    q.addEventListener("input", rowsFor);
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var b = $("button", listBox); if (b && q.value.trim()) { b.click(); q.value = ""; rowsFor(); } } });
    F.package.addEventListener("change", function () { var p = P.packages[F.package.value]; if (p) F.lab.value = p.lab; });
    phone.addEventListener("change", function (e) { if (e.target !== q) refresh(); });  // খোঁজার ঘর ছাড়লে তালিকা বদলালে ক্লিক হারায়
    phone.addEventListener("input", function (e) { if (/charge|cost|discount/.test(e.target.name)) refresh(); });
    refresh();

    var known = $("[data-known]"), last = null;
    var look = function () {
      var v = latin(F.contact_no.value).replace(/\D/g, "").replace(/^88/, "");
      if (v === last) return;
      last = v; known.hidden = true;
      if (v.length !== 11) return;
      getJSON(phone.dataset.lookup + "?phone=" + v).then(function (d) {
        if (v !== last || !d.count) return;
        $("p", known).textContent = "পুরনো গ্রাহক: " + d.values.patient_name + "। এই নম্বরে আগে " + bn(d.count) + "টি অর্ডার আছে।";
        known.hidden = false;
        $("button", known).onclick = function () {
          Object.keys(d.values).forEach(function (k) { if (F[k] && d.values[k] !== "" && d.values[k] !== null) F[k].value = d.values[k]; });
          known.hidden = true;
          say("আগের অর্ডারের তথ্য বসানো হয়েছে। ঠিকানা মিলিয়ে নিন।");
        };
      }).catch(function () {});
    };
    F.contact_no.addEventListener("input", look);
    look();
  }

  // ---- অন্য পেজে লম্বা টেস্টের তালিকায় টাইপ করে খোঁজা
  all("select[data-filterable]:not([multiple])").forEach(function (s) {
    var i = el("input");
    i.type = "search"; i.placeholder = "টেস্টের নাম লিখে খুঁজুন"; i.setAttribute("aria-label", i.placeholder);
    s.before(i);
    i.addEventListener("input", function () {
      var v = i.value.toLowerCase();
      Array.prototype.forEach.call(s.options, function (o) { o.hidden = v && o.text.toLowerCase().indexOf(v) === -1 && !o.selected; });
    });
  });

  // ---- রিপোর্টের তারিখ: "আজ", "এ মাস" চাপলে তারিখ বসে ফর্ম জমা হয়
  panel.addEventListener("click", function (e) {
    var a = e.target.closest("[data-range]");
    if (!a) return;
    e.preventDefault();
    var form = a.closest("form"), now = new Date(), y = now.getFullYear(), m = now.getMonth(), start = now, end = now;
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    if (a.dataset.range === "month") start = new Date(y, m, 1);
    if (a.dataset.range === "last-month") { start = new Date(y, m - 1, 1); end = new Date(y, m, 0); }
    if (a.dataset.range === "year") start = new Date(y, 0, 1);
    form.elements.start.value = iso(start);
    form.elements.end.value = iso(end);
    form.requestSubmit();
  });

  // ---- তালিকা বাছলেই ফর্ম জমা হয়
  all("[data-autosubmit]").forEach(function (s) { s.addEventListener("change", function () { s.form.submit(); }); });

  // ---- SMS: খসড়া বাছলে বার্তায় বসে, আর কয়টি SMS লাগবে দেখায়
  var sms = $("[data-sms-counter]");
  if (sms) {
    var countOut = $("[data-sms-count]", sms.form), draftsEl = document.getElementById("sms-drafts"), draft = $("[name=draft]", sms.form);
    var drafts = draftsEl ? JSON.parse(draftsEl.textContent) : {};
    var count = function () {
      if (!countOut) return;
      var unicode = /[^\x00-\x7F]/.test(sms.value), parts = Math.max(1, Math.ceil(sms.value.length / (unicode ? 70 : 160)));
      countOut.textContent = sms.value.length + " অক্ষর, " + parts + "টি SMS (" + (unicode ? "বাংলা" : "ইংরেজি") + ")";
    };
    if (draft) draft.addEventListener("change", function () { if (drafts[draft.value]) { sms.value = drafts[draft.value]; count(); } });
    sms.addEventListener("input", count);
    count();
  }
})();
