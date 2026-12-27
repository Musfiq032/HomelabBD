// প্যাকেজের পেজ: দুটি প্যাকেজ পাশাপাশি তুলনা। তথ্য আসে catalog/views.py-এর compare থেকে।
(function () {
  var root = document.querySelector("[data-versus]"), source = document.getElementById("versus-data");
  if (!root || !source) return;
  var data = JSON.parse(source.textContent), pick = [0, 1];
  var head = root.querySelector("[data-versus-head]"), body = root.querySelector("[data-versus-body]");
  function bn(n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function row(title, cells, cls) {
    var tr = el("tr", undefined, cls), th = el("th", title); th.scope = "row"; tr.appendChild(th);
    cells.forEach(function (c) { var td = el("td"); td.append(c); tr.appendChild(td); });
    body.appendChild(tr);
  }
  function mark(yes) { var m = el("span", yes ? "✓" : "–", yes ? "yes" : "no"); m.setAttribute("aria-label", yes ? "আছে" : "নেই"); m.setAttribute("role", "img"); return m; }
  function draw() {
    var two = pick.map(function (i) { return data[i]; });
    body.innerHTML = "";
    row("দাম", two.map(function (p) { return el("strong", "৳" + p.price); }), "big");
    row("সাশ্রয়", two.map(function (p) { return p.regular > p.price ? "৳" + (p.regular - p.price) : "নেই"; }));
    row("ল্যাব", two.map(function (p) { return p.lab; }));
    row("রিপোর্ট", two.map(function (p) { return bn(p.days) + " দিনে"; }));
    row("মোট টেস্ট", two.map(function (p) { return bn(p.tests.length) + "টি"; }));
    var names = two[0].tests.concat(two[1].tests.filter(function (n) { return two[0].tests.indexOf(n) < 0; }));
    // দুটিতেই আছে এমন টেস্ট আগে
    names.sort(function (a, b) { var both = function (n) { return two.every(function (p) { return p.tests.indexOf(n) > -1; }) ? 0 : 1; }; return both(a) - both(b); });
    names.forEach(function (n) {
      var has = two.map(function (p) { return p.tests.indexOf(n) > -1; });
      row(n, has.map(mark), has[0] !== has[1] ? "diff" : "");
    });
    row("", two.map(function (p) { var a = el("a", "বিস্তারিত", "btn btn-sm btn-outline"); a.href = p.url; return a; }));
  }
  var tr = el("tr"); tr.appendChild(el("td"));
  pick.forEach(function (chosen, side) {
    var th = el("th"), select = el("select");
    th.scope = "col";
    select.setAttribute("aria-label", side ? "দ্বিতীয় প্যাকেজ" : "প্রথম প্যাকেজ");
    data.forEach(function (p, i) { var o = el("option", p.name); o.value = i; o.selected = i === chosen; select.appendChild(o); });
    select.addEventListener("change", function () {
      var other = head.querySelectorAll("select")[1 - side];
      if (+select.value === pick[1 - side]) { pick[1 - side] = pick[side]; other.value = pick[side]; }  // একই প্যাকেজ দুই পাশে নয়, তাই জায়গা বদল
      pick[side] = +select.value;
      draw();
    });
    th.appendChild(select); tr.appendChild(th);
  });
  head.appendChild(tr);
  draw();
  root.hidden = false;
})();
