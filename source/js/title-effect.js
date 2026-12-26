(function () {
  "use strict";

  var originalTitle = document.title;
  var leaveTitle = "你别走呀 Σσ(・Д・；)!!!";
  var returnTitle = "我知道你还会回来 ٩(๑>◡<๑)۶ ";
  var restoring = false;

  function isQuietPage() {
    return document.documentElement.classList.contains("quick-mode") ||
      document.documentElement.classList.contains("cw-gate-blocked");
  }

  function restore() {
    if (restoring || isQuietPage()) return;
    restoring = true;
    document.title = returnTitle;
    setTimeout(function () {
      document.title = originalTitle;
      restoring = false;
    }, 2000);
  }

  function onVisibility() {
    if (isQuietPage()) return;
    if (document.hidden) {
      document.title = leaveTitle;
    } else {
      restore();
    }
  }

  if ("hidden" in document) {
    document.addEventListener("visibilitychange", onVisibility);
  }

  window.addEventListener("pagehide", function () {
    if (isQuietPage()) return;
    document.title = leaveTitle;
  });

  window.addEventListener("pageshow", function () {
    if (isQuietPage()) return;
    restore();
  });
})();
