// মোবাইলে মেনু খোলা/বন্ধ। সাইটে আর কোনো জাভাস্ক্রিপ্ট লাইব্রেরি লাগে না।
document.addEventListener("click", function (e) {
  var btn = e.target.closest("[data-nav-toggle]");
  if (btn) document.getElementById("main-nav").classList.toggle("open");
});
