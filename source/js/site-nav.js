(function () {
  "use strict";

  if (window.__alistSiteNavLoaded) return;
  window.__alistSiteNavLoaded = true;

  // A festival only gets an entry after its archive page exists.
  var FESTIVAL_ENTRIES = {
    christmas: {
      href: "/christmas/2026/",
      labels: { zh: "圣诞节快乐", en: "Merry Christmas" },
      routeTitles: { zh: "Merry Christmas", en: "Merry Christmas" },
      routeSubs: { zh: "正在走进 2026 年的雪景球…", en: "Stepping into the 2026 snow globe…" }
    }
  };

  var LIBRARY = {
    href: "/library/",
    labels: { zh: "音乐专栏", en: "Music Room" }
  };

  var desktopFestival = null;
  var desktopFestivalLink = null;
  var desktopFestivalLabel = null;
  var quickFestival = null;
  var quickFestivalLabel = null;
  var desktopLibrary = null;
  var desktopLibraryLink = null;
  var mobileLibrary = null;
  var mobileLibraryLabel = null;
  var overlay = null;
  var leaving = false;

  function lang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function festival() {
    return document.documentElement.dataset.alistFestival || "none";
  }

  function isActive(href) {
    var path = window.location.pathname;
    if (href === "/library/") return path.indexOf("/library") === 0;
    return path.indexOf("/christmas/2026") === 0 || path.indexOf("/christmas-2026") === 0;
  }

  function setCurrent(link, active) {
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  function navIcon(className) {
    var icon = document.createElement("span");
    icon.className = className;
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "♫";
    return icon;
  }

  function buildFestivalDesktop() {
    var nav = document.querySelector("#navbar .navbar-nav");
    if (!nav) return;
    desktopFestival = document.createElement("li");
    desktopFestival.className = "nav-item alist-festival-nav";
    desktopFestival.hidden = true;
    desktopFestivalLink = document.createElement("a");
    desktopFestivalLink.className = "nav-link alist-festival-link";
    desktopFestivalLink.setAttribute("data-alist-festival-link", "");
    var icon = document.createElement("span");
    icon.className = "alist-festival-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✦";
    desktopFestivalLabel = document.createElement("span");
    desktopFestivalLink.appendChild(icon);
    desktopFestivalLink.appendChild(desktopFestivalLabel);
    desktopFestival.appendChild(desktopFestivalLink);
    var firstItem = nav.querySelector("li.nav-item");
    if (firstItem) nav.insertBefore(desktopFestival, firstItem);
    else nav.insertBefore(desktopFestival, nav.firstChild);
  }

  function buildFestivalQuick() {
    var toggler = document.getElementById("navbar-toggler-btn");
    if (!toggler || !toggler.parentNode) return;
    quickFestival = document.createElement("a");
    quickFestival.className = "alist-festival-quick";
    quickFestival.setAttribute("data-alist-festival-link", "");
    quickFestival.hidden = true;
    var icon = document.createElement("span");
    icon.className = "alist-festival-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✦";
    quickFestivalLabel = document.createElement("span");
    quickFestival.appendChild(icon);
    quickFestival.appendChild(quickFestivalLabel);
    toggler.parentNode.insertBefore(quickFestival, toggler);
  }

  function buildLibraryDesktop() {
    var nav = document.querySelector("#navbar .navbar-nav");
    if (!nav) return;
    desktopLibrary = document.createElement("li");
    desktopLibrary.className = "nav-item alist-library-nav";
    desktopLibraryLink = document.createElement("a");
    desktopLibraryLink.className = "nav-link alist-library-link";
    desktopLibraryLink.href = LIBRARY.href;
    desktopLibraryLink.appendChild(navIcon("alist-library-icon"));
    desktopLibrary.appendChild(desktopLibraryLink);
    var musicSwitch = document.getElementById("alist-music-switch");
    var musicItem = musicSwitch ? musicSwitch.closest(".nav-item") : null;
    if (musicItem && musicItem.parentNode === nav) {
      nav.insertBefore(desktopLibrary, musicItem);
    } else {
      var search = nav.querySelector("#search-btn");
      nav.insertBefore(desktopLibrary, search || null);
    }
  }

  function buildLibraryMobile() {
    var menu = document.querySelector("#mobile-grid-menu .mobile-grid-menu-inner");
    if (!menu) return;
    var row = menu.querySelector(".row");
    if (!row) return;
    function makeCell() {
      var cell = document.createElement("div");
      cell.className = "col-4 mobile-grid-cell";
      return cell;
    }
    function moveSwitchToCell(selector, cell) {
      var node = menu.querySelector(selector);
      if (!node) return;
      cell.appendChild(node);
      row.appendChild(cell);
    }
    var languageCell = makeCell();
    var languageAnchor = menu.querySelector(".alist-lang-switch-mobile");
    if (languageAnchor) languageCell.appendChild(languageAnchor);
    mobileLibrary = document.createElement("a");
    mobileLibrary.className = "alist-library-mobile";
    mobileLibrary.href = LIBRARY.href;
    var item = document.createElement("div");
    item.className = "mobile-grid-item";
    var icon = navIcon("alist-library-icon");
    mobileLibraryLabel = document.createElement("span");
    item.appendChild(icon);
    item.appendChild(mobileLibraryLabel);
    mobileLibrary.appendChild(item);
    var libraryCell = makeCell();
    libraryCell.appendChild(mobileLibrary);
    row.appendChild(libraryCell);
    moveSwitchToCell(".alist-music-switch-mobile", makeCell());
    if (languageAnchor) row.appendChild(languageCell);
  }

  function render() {
    var language = lang();
    var entry = FESTIVAL_ENTRIES[festival()];
    var label = entry && entry.labels[language];
    var visible = Boolean(label);
    if (desktopFestival) {
      desktopFestival.hidden = !visible;
      if (visible) {
        desktopFestivalLink.href = entry.href;
        desktopFestivalLink.setAttribute("aria-label", label);
        desktopFestivalLabel.textContent = label;
        desktopFestival.classList.toggle("active", isActive(entry.href));
        setCurrent(desktopFestivalLink, isActive(entry.href));
      }
    }
    if (quickFestival) {
      quickFestival.hidden = !visible;
      if (visible) {
        quickFestival.href = entry.href;
        quickFestival.setAttribute("aria-label", label);
        quickFestivalLabel.textContent = label;
      }
      var container = quickFestival.parentNode;
      if (container) container.classList.toggle("has-festival-quick", visible);
    }
    if (desktopLibrary) {
      desktopLibraryLink.setAttribute("aria-label", LIBRARY.labels[language]);
      desktopLibraryLink.title = LIBRARY.labels[language];
      desktopLibrary.classList.toggle("active", isActive(LIBRARY.href));
      setCurrent(desktopLibraryLink, isActive(LIBRARY.href));
    }
    if (mobileLibrary) {
      mobileLibraryLabel.textContent = LIBRARY.labels[language];
      mobileLibrary.setAttribute("aria-label", LIBRARY.labels[language]);
    }
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.className = "alist-route-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<div class="alist-route-card">' +
        '<div class="alist-route-mark" aria-hidden="true">✦</div>' +
        '<p class="alist-route-title"></p>' +
        '<p class="alist-route-sub"></p>' +
        '<div class="alist-route-bar"><i></i></div>' +
      "</div>";
    document.body.appendChild(overlay);
    return overlay;
  }

  function leaveForChristmas(event) {
    if (leaving || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var entry = FESTIVAL_ENTRIES[festival()];
    if (!entry) return;
    event.preventDefault();
    leaving = true;
    var layer = ensureOverlay();
    var language = lang();
    layer.querySelector(".alist-route-title").textContent = entry.routeTitles[language];
    layer.querySelector(".alist-route-sub").textContent = entry.routeSubs[language];
    var bar = layer.querySelector(".alist-route-bar i");
    bar.style.width = "0%";
    layer.classList.add("is-on");
    layer.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { bar.style.width = "100%"; });
    });
    setTimeout(function () {
      window.location.href = entry.href;
    }, 420);
  }

  function prefetchEntry() {
    var entry = FESTIVAL_ENTRIES[festival()];
    if (!entry) return;
    if (document.querySelector('link[data-alist-prefetch="' + entry.href + '"]')) return;
    var link = document.createElement("link");
    link.rel = "prefetch";
    link.href = entry.href;
    link.setAttribute("data-alist-prefetch", entry.href);
    document.head.appendChild(link);
  }

  function init() {
    buildFestivalDesktop();
    buildFestivalQuick();
    buildLibraryDesktop();
    buildLibraryMobile();
    render();
    prefetchEntry();
    window.addEventListener("alist:festival", render);
    window.addEventListener("alist:lang", render);
    document.addEventListener("click", function (event) {
      var target = event.target && event.target.closest ? event.target.closest("[data-alist-festival-link]") : null;
      if (target) leaveForChristmas(event);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
