(function () {
  "use strict";

  if (window.__alistSiteNavLoaded) return;
  window.__alistSiteNavLoaded = true;

  // Festival entries link to the current occurrence's year page.
  var FESTIVAL_ENTRIES = {
    cny: {
      labels: { zh: "春节快乐", en: "Lunar New Year" }
    },
    "mid-autumn": {
      labels: { zh: "中秋节快乐", en: "Mid-Autumn" }
    },
    halloween: {
      labels: { zh: "万圣节快乐", en: "Halloween" }
    },
    christmas: {
      labels: { zh: "圣诞节快乐", en: "Merry Christmas" }
    }
  };

  var FESTIVAL_ROUTE_IDS = {
    cny: "spring",
    "mid-autumn": "mid-autumn",
    halloween: "halloween",
    christmas: "christmas"
  };

  var LIBRARY = {
    href: "/library/",
    labels: { zh: "音乐专栏", en: "Music Room" }
  };

  var desktopFestival = null;
  var desktopFestivalLink = null;
  var desktopFestivalLabel = null;
  var desktopFestivalHub = null;
  var mobileFestivalHub = [];
  var quickFestival = null;
  var quickFestivalLabel = null;
  var desktopLibrary = null;
  var desktopLibraryLink = null;
  var mobileLibrary = null;
  var mobileLibraryLabel = null;

  function lang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function festival() {
    return document.documentElement.dataset.alistFestival || "none";
  }

  function festivalBase(type) {
    var id = window.AlistFestivalRoute && window.AlistFestivalRoute.idFor
      ? window.AlistFestivalRoute.idFor(type)
      : FESTIVAL_ROUTE_IDS[type];
    return id ? "/festivals/" + id + "/" : "/festivals/";
  }

  function festivalHref(type) {
    if (window.AlistFestivalRoute && window.AlistFestivalRoute.hrefFor) {
      return window.AlistFestivalRoute.hrefFor(type);
    }
    return festivalBase(type);
  }

  function isActive(type) {
    var path = window.location.pathname;
    return path.indexOf(festivalBase(type)) === 0;
  }

  function setCurrent(link, active) {
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  function navIcon(className) {
    var icon = document.createElement("span");
    icon.className = className;
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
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
    var href = visible ? festivalHref(festival()) : "";
    setFestivalHubVisible(visible);
    if (desktopFestival) {
      desktopFestival.hidden = !visible;
      if (visible) {
        desktopFestivalLink.href = href;
        desktopFestivalLink.setAttribute("aria-label", label);
        desktopFestivalLabel.textContent = label;
        desktopFestival.classList.toggle("active", isActive(festival()));
        setCurrent(desktopFestivalLink, isActive(festival()));
      }
    }
    if (quickFestival) {
      quickFestival.hidden = !visible;
      if (visible) {
        quickFestival.href = href;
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
      mobileLibrary.classList.toggle("is-current", isActive(LIBRARY.href));
      setCurrent(mobileLibrary, isActive(LIBRARY.href));
    }
  }

  function prefetchEntry() {
    var type = festival();
    var entry = FESTIVAL_ENTRIES[type];
    if (!entry) return;
    var href = festivalHref(type);
    if (!href || document.querySelector('link[data-alist-prefetch="' + href + '"]')) return;
    var link = document.createElement("link");
    link.rel = "prefetch";
    link.href = href;
    link.setAttribute("data-alist-prefetch", href);
    document.head.appendChild(link);
  }

  function findFestivalHub() {
    desktopFestivalHub = document.querySelector('#navbar .navbar-nav > li > a.nav-link[href="/festivals/"]:not([data-alist-festival-link])');
    mobileFestivalHub = Array.prototype.slice.call(
      document.querySelectorAll('#mobile-grid-menu a[href="/festivals/"]:not([data-alist-festival-link])')
    );
  }

  function setFestivalHubVisible(visible) {
    if (desktopFestivalHub) {
      var desktopItem = desktopFestivalHub.closest ? desktopFestivalHub.closest("li") : desktopFestivalHub.parentNode;
      if (desktopItem) desktopItem.hidden = visible;
    }
    for (var i = 0; i < mobileFestivalHub.length; i++) {
      var item = mobileFestivalHub[i];
      var cell = item.closest ? item.closest(".mobile-grid-cell") : null;
      (cell || item).hidden = visible;
    }
  }

  function init() {
    buildFestivalDesktop();
    buildFestivalQuick();
    buildLibraryDesktop();
    buildLibraryMobile();
    findFestivalHub();
    render();
    prefetchEntry();
    window.addEventListener("alist:festival", function () {
      render();
      prefetchEntry();
    });
    window.addEventListener("alist:lang", render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
