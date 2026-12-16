/* Decision Leaders boot guard: enable JS-only preloader styles and
   guarantee the curtain can never trap the page. Loaded in <head>. */
document.documentElement.classList.add("js");
window.__dlBoot = Date.now();
window.addEventListener("load", function () { window.__dlLoaded = true; });
/* last-resort curtain lift only: the preloader normally finishes
   once the point compass is ready (capped at 5s there) */
setTimeout(function () {
  if (document.body && !document.body.classList.contains("loaded")) {
    document.body.classList.add("loaded");
    var c = document.getElementById("curtain");
    if (c) c.style.display = "none";
  }
}, 5600);

