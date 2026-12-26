(function () {
  "use strict";

  var root = document.getElementById("christmas-2026");
  if (!root || window.__alistChristmasGateLoaded) return;
  window.__alistChristmasGateLoaded = true;

  var html = document.documentElement;
  var FESTIVAL_NAMES = { zh: "圣诞节", en: "Christmas" };

  function isEn() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved === "en";
    return /^en\b/i.test(html.lang || "");
  }

  function formatDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return value || "";
    try {
      return new Intl.DateTimeFormat(isEn() ? "en-US" : "zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Shanghai"
      }).format(date);
    } catch (error) {
      return date.toISOString();
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function blockedCopy(access) {
    var en = isEn();
    var state = access && access.state;
    var year = access && access.year ? access.year : 2026;
    if (state === "upcoming") {
      return {
        title: en ? year + " Christmas has not opened yet" : year + " 年圣诞节还没有开放",
        body: en
          ? "This year's greeting channel opens at " + formatDate(access.opensAt) + " (UTC+8). The address alone cannot open it early."
          : "这一年的圣诞祝贺通道将在 " + formatDate(access.opensAt) + "（北京时间）开启，提前输入地址也进不去。",
        note: en ? "You can still look through earlier festival cards." : "现在可以先翻看往年节日祝福卡片。"
      };
    }
    if (state === "sealed") {
      return {
        title: en ? year + " Christmas has been sealed" : year + " 年圣诞节已经封存",
        body: en
          ? "The greeting interface for this year is sealed. You can still see earlier festival cards in the archive."
          : "这一年的节日祝贺界面已经封存，不能再进入。往年节日祝福卡片仍然可以查看。",
        note: en ? "The archive keeps the cards." : "过去的卡片留在节日存档里。"
      };
    }
    if (state === "unavailable") {
      return {
        title: en ? "This greeting channel is not built yet" : "这个节日通道还没有做好",
        body: en
          ? "Only the 2026 Christmas greeting interface exists for now. Other year and festival pages will be added later."
          : "现在只有 2026 年圣诞节的祝贺界面。其他年份和其他节日的界面还没有制作，因此这里暂时进不去。",
        note: en ? "You can still look through the festival cards that already exist." : "已经做好的节日祝福卡片仍可以在存档里查看。"
      };
    }
    return {
      title: en ? "The festival channel cannot be checked right now" : "暂时无法确认这个节日通道的状态",
      body: en
        ? "The access check did not answer, so the greeting interface stays closed."
        : "开放状态需要向服务端确认，现在没能确认成功，所以不会打开祝贺界面。",
      note: en ? "Please try again later." : "稍后再来，或先看看往年节日祝福卡片。"
    };
  }

  function showBlocked(access) {
    var copy = blockedCopy(access);
    html.classList.remove("cw-gate-pending");
    html.classList.add("quick-mode");
    html.classList.add("cw-gate-blocked");
    var loader = document.getElementById("alist-loader");
    if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    if (document.getElementById("festival-access-gate")) return;

    var page = el("div", "fq-page fq-gate-page");
    var bg = el("div", "fq-backdrop");
    bg.setAttribute("aria-hidden", "true");
    page.appendChild(bg);
    var card = el("main", "fq-gate");
    card.appendChild(el("p", "fq-kicker", "ALIST · FESTIVAL GATE"));
    var mark = el("span", "fq-gate-mark", "✦");
    mark.setAttribute("aria-hidden", "true");
    card.appendChild(mark);
    card.appendChild(el("h1", "fq-gate-title", copy.title));
    card.appendChild(el("p", "fq-gate-copy", copy.body));
    var actions = el("div", "fq-actions");
    var archive = el("a", "fq-button fq-button--primary", isEn() ? "View earlier festival cards →" : "查看往年节日祝福卡片 →");
    archive.href = "/festivals/";
    actions.appendChild(archive);
    card.appendChild(actions);
    var note = el("p", "fq-note", copy.note);
    card.appendChild(note);
    page.appendChild(card);
    page.id = "festival-access-gate";
    document.body.appendChild(page);
    document.title = copy.title + " · ALIST";
  }

  function scriptUrl(path) {
    var meta = document.querySelector('meta[name="alist-version"]');
    var version = meta && meta.getAttribute("content");
    return path + (version ? "?v=" + encodeURIComponent(version) : "");
  }

  function loadScript(path) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = path;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function allowPage() {
    html.classList.remove("cw-gate-pending");
    html.classList.add("cw-gate-ready");
    loadScript(scriptUrl("/js/christmas-scene.js"))
      .then(function () { return loadScript(scriptUrl("/js/christmas-archive.js")); })
      .catch(function () {
        showBlocked({ state: "unknown" });
      });
  }

  var access = window.AlistFestivalAccess;
  if (!access) {
    showBlocked({ state: "unknown" });
    return;
  }
  access.forFestival("christmas", 2026, 8000).then(function (data) {
    if (data && data.implemented && (data.state === "open" || data.state === "sealed")) allowPage();
    else showBlocked(data || {});
  }).catch(function () {
    showBlocked({ state: "unknown" });
  });
})();
