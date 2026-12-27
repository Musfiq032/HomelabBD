// অফিস প্যানেলের বাড়তি ছোট কাজ। মেনু, খোঁজা ও দিন/রাতের রঙ staff.js থেকেই চলে।
(function () {
  var root = document.documentElement;
  var each = function (s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); };

  // ছোট করা মেনুতে আইকনে চাপলে মেনু বড় হয়ে সেই ভাগটি খোলে
  each(".sb-app", function (d) {
    d.querySelector("summary").addEventListener("click", function (e) {
      if (root.dataset.side !== "mini" || !matchMedia("(min-width: 1101px)").matches) return;
      e.preventDefault();
      root.dataset.side = "full";
      d.open = true;
    });
  });
  var on = document.querySelector(".sb-app .active");
  if (on) on.scrollIntoView({block: "nearest"});

  // ফিল্টারের তালিকা পর্দার ডান পাশ পেরিয়ে গেলে উল্টো দিকে খোলে; একসাথে একটিই খোলা থাকে
  each(".filter", function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      each(".filter[open]", function (x) { if (x !== d) x.open = false; });
      d.classList.remove("flip");
      d.classList.toggle("flip", d.querySelector(".drop-box").getBoundingClientRect().right > root.clientWidth - 12);
    });
  });
})();
