(function () {
  "use strict";

  var root = document.getElementById("archive-hub");
  if (!root || window.__alistArchiveHubLoaded) return;
  window.__alistArchiveHubLoaded = true;

  var STR = {
    zh: {
      pageTitle: "节日存档",
      kicker: "ALIST · FESTIVAL ARCHIVES",
      lead: "一年一张卡片，把节日里的灯火、愿望和那一刻留下来。",
      tabsAria: "选择节日",
      yearsCount: "{n} 份存档",
      planned: "筹备中",
      active: "正在看",
      emptyTitle: "这一栏还在等它的第一年。",
      emptyBody: "下一个节日到来时，它的存档会出现在这里。",
      open: "开放中 · 至 {date}",
      sealed: "已封存 · 写于 {year}",
      upcoming: "将于 {date} 开启",
      enter: "走进这一年",
      article: "读这次更新的文章",
      archiveLabel: "年度存档",
      credit: "关于页只链接到这份节日总览；新的年份和新的节日都会在这里长出来。",
      loadingError: "节日存档没有加载出来，请刷新后再试。"
    },
    en: {
      pageTitle: "Festival Archives",
      kicker: "ALIST · FESTIVAL ARCHIVES",
      lead: "One card for every year — the lights, the wishes, and the moment a festival left behind.",
      tabsAria: "Choose a festival",
      yearsCount: "{n} archive(s)",
      planned: "In the works",
      active: "Viewing",
      emptyTitle: "This shelf is waiting for its first year.",
      emptyBody: "When the next festival arrives, its archive will appear here.",
      open: "Open · until {date}",
      sealed: "Sealed · written in {year}",
      upcoming: "Opens on {date}",
      enter: "Enter this year",
      article: "Read the update article",
      archiveLabel: "Yearly archive",
      credit: "The About page only links to this overview — new years and new festivals grow from here.",
      loadingError: "The festival archives did not load. Please refresh and try again."
    }
  };

  var state = {
    lang: initialLang(),
    data: null,
    active: festivalFromQuery() || root.dataset.festival || "christmas"
  };

  function initialLang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function festivalFromQuery() {
    try {
      return new URLSearchParams(window.location.search).get("festival") || "";
    } catch (error) {
      return "";
    }
  }

  function showFestival(id) {
    state.active = id;
    render();
    if (window.history && window.history.pushState) {
      var url = new URL(window.location.href);
      url.searchParams.set("festival", id);
      window.history.pushState({ festival: id }, "", url.pathname + url.search + url.hash);
    }
  }

  function t(key, vars) {
    var table = STR[state.lang] || STR.zh;
    var value = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : (STR.zh[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        value = value.replace(new RegExp("\\{" + name + "\\}", "g"), function () {
          return String(vars[name]);
        });
      });
    }
    return value;
  }

  function pick(value) {
    if (!value) return "";
    return value[state.lang] || value.zh || value.en || "";
  }

  function formatDate(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return iso || "";
    try {
      return new Intl.DateTimeFormat(state.lang === "en" ? "en-US" : "zh-CN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "Asia/Shanghai"
      }).format(date);
    } catch (error) {
      return date.toLocaleDateString();
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function statusFor(year) {
    var now = Date.now();
    var from = Date.parse(year.openFrom || "");
    var until = Date.parse(year.openUntil || "");
    if (Number.isFinite(until) && now > until) {
      return { kind: "sealed", text: t("sealed", { year: year.year }) };
    }
    if (Number.isFinite(from) && now < from) {
      return { kind: "upcoming", text: t("upcoming", { date: formatDate(year.openFrom) }) };
    }
    if (Number.isFinite(until)) {
      return { kind: "open", text: t("open", { date: formatDate(year.openUntil) }) };
    }
    return { kind: "sealed", text: t("sealed", { year: year.year }) };
  }

  function render() {
    if (!state.data) return;
    var festivals = state.data.festivals || [];
    var active = festivals.find(function (festival) { return festival.id === state.active; }) || festivals[0];
    if (!active) return;
    state.active = active.id;
    root.style.setProperty("--ah-accent", active.accent || "#86282d");

    root.innerHTML =
      '<div class="ah-glow" aria-hidden="true"></div>' +
      '<div class="ah-shell">' +
        '<header class="ah-hero">' +
          '<p class="ah-kicker"><span aria-hidden="true">✦</span> <span>' + t("kicker") + '</span> <span aria-hidden="true">✦</span></p>' +
          '<h1>' + t("pageTitle") + '</h1>' +
          '<p class="ah-lead">' + t("lead") + '</p>' +
        '</header>' +
        '<nav class="ah-tabs" aria-label="' + t("tabsAria") + '"></nav>' +
        '<section class="ah-panel" aria-live="polite">' +
          '<div class="ah-panel-head">' +
            '<div><p class="ah-tagline"></p><h2 class="ah-festival-name"></h2></div>' +
            '<span class="ah-count"></span>' +
          '</div>' +
          '<div class="ah-years"></div>' +
        '</section>' +
        '<p class="ah-credit">' + t("credit") + '</p>' +
      '</div>';

    var tabs = root.querySelector(".ah-tabs");
    festivals.forEach(function (festival) {
      var tab = el("button", "ah-tab" + (festival.id === active.id ? " is-active" : "") + (festival.planned ? " is-planned" : ""));
      tab.type = "button";
      tab.setAttribute("aria-pressed", festival.id === active.id ? "true" : "false");
      var symbol = el("span", "ah-tab-symbol", festival.symbol || "✦");
      symbol.setAttribute("aria-hidden", "true");
      tab.appendChild(symbol);
      var copy = el("span", "ah-tab-copy");
      copy.appendChild(el("strong", "", pick(festival.names)));
      copy.appendChild(el("small", "", festival.planned && !festival.years.length ? t("planned") : t("yearsCount", { n: festival.years.length })));
      tab.appendChild(copy);
      tab.addEventListener("click", function () {
        showFestival(festival.id);
        var activeTab = root.querySelector(".ah-tab.is-active");
        if (activeTab) activeTab.focus({ preventScroll: true });
      });
      tabs.appendChild(tab);
    });

    root.querySelector(".ah-tagline").textContent = pick(active.taglines);
    root.querySelector(".ah-festival-name").textContent = pick(active.names);
    root.querySelector(".ah-count").textContent = t("yearsCount", { n: active.years.length });
    var yearsBox = root.querySelector(".ah-years");
    var years = (active.years || []).slice().sort(function (a, b) { return b.year - a.year; });
    if (!years.length) {
      var empty = el("div", "ah-empty");
      empty.appendChild(el("span", "ah-empty-symbol", active.symbol || "✦"));
      empty.appendChild(el("h3", "", t("emptyTitle")));
      empty.appendChild(el("p", "", t("emptyBody")));
      yearsBox.appendChild(empty);
    } else {
      years.forEach(function (year) {
        var status = statusFor(year);
        var card = el("article", "ah-year-card");
        var media = el("a", "ah-year-media");
        media.href = year.href;
        media.tabIndex = -1;
        var img = el("img");
        img.src = year.cover || "";
        img.alt = "";
        img.loading = "lazy";
        media.appendChild(img);
        media.appendChild(el("span", "ah-year-number", String(year.year)));
        card.appendChild(media);

        var copy = el("div", "ah-year-copy");
        var meta = el("div", "ah-year-meta");
        meta.appendChild(el("span", "ah-year-status is-" + status.kind, status.text));
        meta.appendChild(el("span", "ah-year-label", t("archiveLabel")));
        copy.appendChild(meta);
        copy.appendChild(el("h3", "", pick(year.title)));
        copy.appendChild(el("p", "ah-year-excerpt", pick(year.excerpt)));
        var actions = el("div", "ah-year-actions");
        var enter = el("a", "ah-btn ah-btn--primary", t("enter") + " →");
        enter.href = year.href;
        actions.appendChild(enter);
        if (year.article) {
          var article = el("a", "ah-btn ah-btn--ghost", t("article") + " ↗");
          article.href = year.article;
          actions.appendChild(article);
        }
        copy.appendChild(actions);
        card.appendChild(copy);
        yearsBox.appendChild(card);
      });
    }

    document.title = t("pageTitle") + " · ALIST";
    root.dataset.ahLang = state.lang;
  }

  function load() {
    fetch("/data/festival-archives.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("archive");
        return response.json();
      })
      .then(function (data) {
        state.data = data;
        if (!data.festivals.some(function (festival) { return festival.id === state.active; })) {
          state.active = data.festivals.some(function (festival) { return festival.id === root.dataset.festival; })
            ? root.dataset.festival
            : (data.festivals[0] && data.festivals[0].id);
        }
        render();
      })
      .catch(function () {
        root.innerHTML = '<div class="archive-loading">' + t("loadingError") + "</div>";
      });
  }

  window.addEventListener("alist:lang", function () {
    state.lang = initialLang();
    render();
  });

  window.addEventListener("popstate", function () {
    var requested = festivalFromQuery() || root.dataset.festival || "christmas";
    if (state.data && state.data.festivals.some(function (festival) { return festival.id === requested; })) {
      state.active = requested;
      render();
    }
  });

  load();
})();
