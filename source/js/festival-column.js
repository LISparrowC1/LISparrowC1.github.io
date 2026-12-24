(function () {
  "use strict";

  if (window.__alistFestivalColumnLoaded) return;
  window.__alistFestivalColumnLoaded = true;

  // A festival only gets a top entry after its archive page is ready.
  var FESTIVAL_ENTRIES = {
    christmas: {
      href: "/christmas-2026/",
      labels: { zh: "圣诞节快乐", en: "Merry Christmas" }
    }
  };

  var desktopItem = null;
  var desktopLabel = null;
  var desktopLink = null;
  var mobileLink = null;
  var mobileLabel = null;

  function currentLang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function currentFestival() {
    return document.documentElement.dataset.alistFestival || "none";
  }

  function buildDesktop() {
    var nav = document.querySelector("#navbar .navbar-nav");
    if (!nav) return;
    desktopItem = document.createElement("li");
    desktopItem.className = "nav-item alist-festival-nav";
    desktopItem.hidden = true;

    desktopLink = document.createElement("a");
    desktopLink.className = "nav-link alist-festival-link";
    var icon = document.createElement("span");
    icon.className = "alist-festival-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✦";
    desktopLabel = document.createElement("span");
    desktopLink.appendChild(icon);
    desktopLink.appendChild(desktopLabel);
    desktopItem.appendChild(desktopLink);

    var anchor = null;
    var links = nav.querySelectorAll("a.nav-link");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href") || "";
      if (href === "/about/" || /\/about\/?$/.test(href)) {
        anchor = links[i].closest(".nav-item");
        break;
      }
    }
    if (anchor && anchor.parentNode === nav) {
      nav.insertBefore(desktopItem, anchor.nextSibling);
    } else {
      var search = nav.querySelector("#search-btn");
      nav.insertBefore(desktopItem, search || null);
    }
  }

  function buildMobile() {
    var menu = document.querySelector("#mobile-grid-menu .mobile-grid-menu-inner");
    if (!menu) return;
    var cell = document.createElement("div");
    cell.className = "col-4 mobile-grid-cell alist-festival-mobile-cell";
    cell.hidden = true;
    mobileLink = document.createElement("a");
    mobileLink.className = "alist-festival-mobile";
    var item = document.createElement("div");
    item.className = "mobile-grid-item";
    var icon = document.createElement("span");
    icon.className = "alist-festival-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✦";
    mobileLabel = document.createElement("span");
    item.appendChild(icon);
    item.appendChild(mobileLabel);
    mobileLink.appendChild(item);
    cell.appendChild(mobileLink);
    var row = menu.querySelector(".row");
    if (row) row.appendChild(cell);
    else menu.appendChild(cell);
  }

  function render() {
    if (!desktopItem && !mobileLink) return;
    var festival = currentFestival();
    var entry = FESTIVAL_ENTRIES[festival];
    var label = entry && entry.labels[currentLang()];
    var visible = Boolean(label);
    if (desktopItem) {
      desktopItem.hidden = !visible;
      if (visible) {
        desktopLabel.textContent = label;
        desktopLink.href = entry.href;
        desktopLink.setAttribute(
          "aria-current",
          window.location.pathname.indexOf("/christmas-2026") === 0 ? "page" : "false"
        );
        desktopItem.classList.toggle(
          "active",
          window.location.pathname.indexOf("/christmas-2026") === 0
        );
      }
    }
    if (mobileLink) {
      var cell = mobileLink.parentNode;
      if (cell) cell.hidden = !visible;
      if (visible) {
        mobileLabel.textContent = label;
        mobileLink.href = entry.href;
        mobileLink.setAttribute(
          "aria-current",
          window.location.pathname.indexOf("/christmas-2026") === 0 ? "page" : "false"
        );
      }
    }
  }

  buildDesktop();
  buildMobile();
  render();

  window.addEventListener("alist:festival", render);
  window.addEventListener("alist:lang", render);
})();
