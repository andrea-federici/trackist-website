/* Language menu: close it on a click outside it or on Escape. No request, no storage. */
(function () {
  document.addEventListener("click", function (e) {
    document.querySelectorAll("details.lang-menu[open]").forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll("details.lang-menu[open]").forEach(function (d) { d.open = false; d.querySelector("summary").focus(); });
  });
})();
