(function () {
  "use strict";

  var root = document.getElementById("festival-quick");
  if (!root || window.__alistFestivalQuickLoaded) return;
  window.__alistFestivalQuickLoaded = true;

  var API_META = document.querySelector('meta[name="alist-wish-api"]');
  var API = (API_META && API_META.getAttribute("content") || "").trim().replace(/\/+$/, "");
  var SESSION_KEY = "alist-wish-session";
  var DRAFT_KEY = "alist-wish-draft-2026";
  var DELETE_TOKENS_KEY = "alist-wish-delete-tokens-2026";
  var MAX_CHARS = 120;
  var MAX_SOURCE_IMAGE = 3 * 1024 * 1024;
  var MAX_STORED_IMAGE = 690 * 1024;
  var MAX_IMAGE_SIDE = 1280;
  var WISH_COLORS = ["red", "gold", "cyan", "pink", "green", "ice"];
  var FESTIVAL_NAMES = {
    christmas: { zh: "圣诞节", en: "Christmas" },
    spring: { zh: "春节", en: "Lunar New Year" },
    "mid-autumn": { zh: "中秋节", en: "Mid-Autumn Festival" },
    halloween: { zh: "万圣节", en: "Halloween" }
  };
  var STR = {
    zh: {
      pageTitle: "节日快速通道",
      kicker: "ALIST · QUICK COMMENT",
      loadingTitle: "正在确认当前节日…",
      loadingBody: "这个页面只做一件事：快速写祝福。",
      unavailableTitle: "当前没有开放的节日祝贺通道",
      unavailableBody: "现在不是开放中的节日，或者这个节日的祝贺界面还没有做好。可以先去节日存档里翻看往年节日祝福卡片。",
      offlineTitle: "暂时没法确认快速通道",
      offlineBody: "后台没有回应，没能确认当前节日。为了安全，这里不会显示评论框。",
      archiveButton: "查看往年节日祝福卡片 →",
      archiveNote: "快速通道没有博客栏和长加载，只负责写祝福。",
      title: "{year} · {festival}快速评论",
      lead: "只写一句祝福，不加载整棵圣诞树。图片、匿名和登录都保留，颜色和形式收在高级选项里。",
      fullPage: "进入完整页面 →",
      closeNote: "通道开放至 {date}",
      textLabel: "祝福内容",
      placeholder: "写一句想挂在树上的话…",
      charCount: "{count} / 120",
      imageLabel: "图片（可选）",
      imageChoose: "选择图片",
      imageRemove: "移除图片",
      imageHint: "支持 PNG / JPEG / WebP，原图最大 3MB，会自动压缩。",
      advanced: "高级选项 · 颜色与形式",
      kindLabel: "祝福形式",
      ornament: "彩球",
      gift: "礼盒",
      colorLabel: "颜色",
      color_red: "红",
      color_gold: "金",
      color_cyan: "青",
      color_pink: "粉",
      color_green: "绿",
      color_ice: "冰",
      guestNote: "不用登录就能发。默认匿名；登录 GitHub 后可以署名。",
      loginBtn: "用 GitHub 登录",
      loginHint: "登录只用于显示 GitHub 昵称和头像，不会公开你的账号信息。",
      loginFailed: "登录没有完成，可以再试一次。",
      logout: "退出登录",
      anonymous: "匿名发送（不显示头像和昵称）",
      postingAsGuest: "将以匿名旅人的身份发送",
      postingAsAnon: "将以匿名发送",
      postingAsName: "将以 {name} 发送",
      submit: "送出祝福",
      submitting: "正在发送…",
      submitHint: "最多 120 个字符，发送后可以进入完整页面。",
      successTitle: "祝福已经写进 {year} 年的树里",
      successBody: "下面可以进入完整节日页面，看看它挂在树上的样子。",
      successGo: "进入完整节日页面 →",
      successView: "查看刚写的祝福 →",
      successAnother: "再写一条",
      errorEmpty: "先写一句祝福吧。",
      errorTooLong: "祝福最多 120 个字符。",
      errorClosed: "节日通道已经封存，这条祝福没有发送成功。",
      justClosedTitle: "这个节日通道刚刚封存了",
      justClosedBody: "刚才开放时间结束了。祝福没有发送成功，可以去看往年节日祝福卡片。",
      errorLoginRequired: "署名发送需要先登录 GitHub；也可以直接匿名发送。",
      errorLogin: "登录状态失效了，请重新登录。",
      errorDuplicate: "这句话刚刚已经发过了，换一句吧。",
      errorRate: "发得有点快，请 {seconds} 秒后再试。",
      errorDaily: "今天已经发了很多条，明天再来吧。",
      errorImageType: "请选择 PNG、JPEG 或 WebP 图片。",
      errorImageSize: "图片原文件最大 3MB。",
      errorImageBusy: "图片还在处理中，稍等一下。",
      errorImageDecode: "这张图片打不开，请换一张。",
      errorImageCompress: "图片压缩失败，可以换一张小一点的。",
      errorImageLarge: "图片压缩后仍然太大，请换一张。",
      errorPayload: "图片太大了，请换一张。",
      errorUnknown: "发送没有成功，请稍后再试。",
      errorNetwork: "网络没有连上，请稍后再试。",
      langButton: "EN",
      langSwitch: "Switch to English",
      themeToggle: "切换亮暗模式",
      brandHome: "回到 ALIST 首页"
    },
    en: {
      pageTitle: "Festival Quick Channel",
      kicker: "ALIST · QUICK COMMENT",
      loadingTitle: "Checking the current festival…",
      loadingBody: "This page exists for one thing: a quick blessing.",
      unavailableTitle: "No festival greeting channel is open now",
      unavailableBody: "No greeting channel is open today, or this festival's page has not been built yet. You can still look through earlier festival cards in the archive.",
      offlineTitle: "The quick channel cannot be checked right now",
      offlineBody: "The backend did not answer, so the form stays closed for safety.",
      archiveButton: "View earlier festival cards →",
      archiveNote: "No blog bar or long scene here — just a quick blessing.",
      title: "{year} · {festival} quick comment",
      lead: "Write a quick blessing without loading the whole Christmas scene. Images, anonymous sending and sign-in are kept; colour and form live under Advanced options.",
      fullPage: "Open the full page →",
      closeNote: "Open until {date}",
      textLabel: "Your blessing",
      placeholder: "Write a line for the tree…",
      charCount: "{count} / 120",
      imageLabel: "Image (optional)",
      imageChoose: "Choose image",
      imageRemove: "Remove image",
      imageHint: "PNG / JPEG / WebP, original up to 3MB; compressed automatically.",
      advanced: "Advanced options · colour & form",
      kindLabel: "Form",
      ornament: "Bauble",
      gift: "Gift",
      colorLabel: "Colour",
      color_red: "Red",
      color_gold: "Gold",
      color_cyan: "Cyan",
      color_pink: "Pink",
      color_green: "Green",
      color_ice: "Ice",
      guestNote: "No sign-in needed. Sends anonymously by default; sign in with GitHub to add your name.",
      loginBtn: "Sign in with GitHub",
      loginHint: "Sign-in only adds your GitHub name and avatar.",
      loginFailed: "Sign-in did not finish. Please try again.",
      logout: "Sign out",
      anonymous: "Send anonymously (hide name and avatar)",
      postingAsGuest: "Sending as an anonymous traveler",
      postingAsAnon: "Sending anonymously",
      postingAsName: "Sending as {name}",
      submit: "Send blessing",
      submitting: "Sending…",
      submitHint: "Up to 120 characters. After sending you can open the full page.",
      successTitle: "Your blessing is now on the {year} tree",
      successBody: "Open the full festival page to see how it looks on the tree.",
      successGo: "Open the full festival page →",
      successView: "View the blessing I wrote →",
      successAnother: "Write another",
      errorEmpty: "Please write a blessing first.",
      errorTooLong: "Blessings are limited to 120 characters.",
      errorClosed: "The festival channel is sealed. This blessing was not sent.",
      justClosedTitle: "This festival channel has just sealed",
      justClosedBody: "The open window ended. The blessing was not sent, but you can still look through earlier festival cards.",
      errorLoginRequired: "Sign in with GitHub to send with a name, or send anonymously.",
      errorLogin: "The sign-in expired. Please sign in again.",
      errorDuplicate: "That exact blessing was just sent. Try another line.",
      errorRate: "A little too fast — try again in {seconds} seconds.",
      errorDaily: "Many blessings were sent today. Try again tomorrow.",
      errorImageType: "Please choose a PNG, JPEG or WebP image.",
      errorImageSize: "The original image must be 3MB or smaller.",
      errorImageBusy: "The image is still being processed. Please wait.",
      errorImageDecode: "This image could not be opened. Try another one.",
      errorImageCompress: "The image could not be compressed. Try a smaller one.",
      errorImageLarge: "The compressed image is still too large. Try another one.",
      errorPayload: "The image is too large. Try another one.",
      errorUnknown: "The blessing was not sent. Please try again later.",
      errorNetwork: "The network did not answer. Please try again later.",
      langButton: "中文",
      langSwitch: "切换到中文",
      themeToggle: "Toggle light or dark mode",
      brandHome: "Back to ALIST home"
    }
  };

  var state = {
    lang: initialLang(),
    loading: true,
    access: null,
    accessError: "",
    user: null,
    token: localStorage.getItem(SESSION_KEY) || "",
    anonymous: true,
    kind: "ornament",
    color: WISH_COLORS[Math.floor(Math.random() * WISH_COLORS.length)],
    colorTouched: false,
    text: "",
    imageData: null,
    imageBusy: false,
    submitting: false,
    error: "",
    authError: false,
    success: null,
    justClosed: false
  };

  function initialLang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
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

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function colorName(color) {
    return t("color_" + color);
  }

  function festivalName(id) {
    var item = FESTIVAL_NAMES[id] || { zh: id || "", en: id || "" };
    return item[state.lang] || item.zh || id || "";
  }

  function formatDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return value || "";
    try {
      return new Intl.DateTimeFormat(state.lang === "en" ? "en-US" : "zh-CN", {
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

  function apiFetch(path, options) {
    var opts = options || {};
    var headers = new Headers(opts.headers || {});
    if (state.token) headers.set("Authorization", "Bearer " + state.token);
    if (opts.body) headers.set("Content-Type", "application/json");
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, Number(opts.timeout) || 12000) : 0;
    var request = { method: opts.method || "GET", headers: headers, cache: "no-store" };
    if (opts.body) request.body = opts.body;
    if (controller) request.signal = controller.signal;
    return fetch(API + path, request).then(function (response) {
      return response.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (error) { data = null; }
        return {
          ok: response.ok,
          status: response.status,
          data: data,
          retryAfter: Number(response.headers.get("Retry-After")) || 0
        };
      });
    }).then(function (result) {
      if (timer) clearTimeout(timer);
      return result;
    }, function (error) {
      if (timer) clearTimeout(timer);
      throw error;
    });
  }

  function readDraft() {
    try {
      var draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      if (!draft || typeof draft !== "object") return;
      if (typeof draft.text === "string") state.text = draft.text.slice(0, MAX_CHARS);
      if (draft.kind === "gift" || draft.kind === "ornament") state.kind = draft.kind;
      if (WISH_COLORS.indexOf(draft.color) !== -1) state.color = draft.color;
      if (typeof draft.colorTouched === "boolean") state.colorTouched = draft.colorTouched;
      if (typeof draft.anonymous === "boolean") state.anonymous = draft.anonymous;
    } catch (error) {}
  }

  function saveDraft() {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
        text: (state.text || "").slice(0, MAX_CHARS),
        kind: state.kind,
        color: state.color,
        colorTouched: Boolean(state.colorTouched),
        anonymous: Boolean(state.anonymous)
      }));
    } catch (error) {}
  }

  function clearDraft() {
    try { sessionStorage.removeItem(DRAFT_KEY); } catch (error) {}
  }

  function clearToken() {
    state.token = "";
    state.user = null;
    localStorage.removeItem(SESSION_KEY);
  }

  function consumeAuthReturn() {
    var url = new URL(window.location.href);
    var code = url.searchParams.get("wish_auth");
    var authError = url.searchParams.get("wish_auth_error");
    if (!code && !authError) return Promise.resolve();
    url.searchParams.delete("wish_auth");
    url.searchParams.delete("wish_auth_error");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    if (authError) {
      state.authError = true;
      return Promise.resolve();
    }
    return apiFetch("/api/auth/exchange", {
      method: "POST",
      body: JSON.stringify({ code: code })
    }).then(function (res) {
      if (!res.ok || !res.data || !res.data.token) {
        state.authError = true;
        return;
      }
      state.token = res.data.token;
      state.user = res.data.user || null;
      state.authError = false;
      localStorage.setItem(SESSION_KEY, state.token);
    }).catch(function () {
      state.authError = true;
    });
  }

  function loadAccess() {
    if (!window.AlistFestivalAccess) {
      state.access = null;
      state.accessError = "offline";
      return Promise.resolve();
    }
    return window.AlistFestivalAccess.current(8000).then(function (data) {
      state.access = data && data.current && data.current.state === "open" ? data.current : null;
      state.accessError = state.access ? "" : "none";
    }).catch(function () {
      state.access = null;
      state.accessError = "offline";
    });
  }

  function loadMe() {
    if (!state.token) {
      state.user = null;
      return Promise.resolve();
    }
    return apiFetch("/api/me", { timeout: 6000 }).then(function (res) {
      if (res.ok && res.data && res.data.user) state.user = res.data.user;
      else if (res.status === 401) clearToken();
    }).catch(function () {});
  }

  function authHref() {
    var back = new URL(window.location.href);
    back.searchParams.delete("wish_auth");
    back.searchParams.delete("wish_auth_error");
    back.hash = "";
    return API + "/api/auth/github?return=" + encodeURIComponent(back.toString());
  }

  function handleLang() {
    saveDraft();
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("alist-lang", state.lang);
    document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
    render();
  }

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-user-color-scheme");
    if (attr === "light" || attr === "dark") return attr;
    var fallback = document.documentElement.getAttribute("data-default-color-scheme");
    if (fallback === "light" || fallback === "dark") return fallback;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    return "dark";
  }

  function updateThemeButton(button) {
    if (!button) return;
    var light = currentTheme() === "light";
    button.textContent = light ? "☀" : "☾";
    button.setAttribute("aria-label", t("themeToggle"));
    button.title = t("themeToggle");
  }

  function toggleTheme() {
    var next = currentTheme() === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-user-color-scheme", next);
    try { localStorage.setItem("Fluid_Color_Scheme", next); } catch (error) {}
    updateThemeButton(document.querySelector(".fq-theme"));
  }

  function makeHeader() {
    var header = el("header", "fq-head");
    var brand = el("a", "fq-brand");
    brand.href = "/";
    brand.setAttribute("aria-label", t("brandHome"));
    brand.appendChild(el("span", "fq-brand-mark", "✦"));
    brand.appendChild(el("span", "fq-brand-name", "ALIST"));
    brand.appendChild(el("span", "fq-brand-sub", state.lang === "en" ? "QUICK CHANNEL" : "快速通道"));
    header.appendChild(brand);
    var tools = el("div", "fq-head-tools");
    var themeButton = el("button", "fq-theme");
    themeButton.type = "button";
    updateThemeButton(themeButton);
    themeButton.addEventListener("click", toggleTheme);
    tools.appendChild(themeButton);
    var langButton = el("button", "fq-lang", t("langButton"));
    langButton.type = "button";
    langButton.setAttribute("aria-label", t("langSwitch"));
    langButton.addEventListener("click", handleLang);
    tools.appendChild(langButton);
    header.appendChild(tools);
    return header;
  }

  function appendShell(content) {
    root.innerHTML = "";
    var page = el("div", "fq-page");
    var backdrop = el("div", "fq-backdrop");
    backdrop.setAttribute("aria-hidden", "true");
    page.appendChild(backdrop);
    page.appendChild(makeHeader());
    page.appendChild(content);
    root.appendChild(page);
  }

  function renderLoading() {
    document.title = t("pageTitle") + " · ALIST";
    var main = el("main", "fq-main fq-main--center");
    var card = el("section", "fq-card fq-state-card");
    card.appendChild(el("p", "fq-kicker", t("kicker")));
    card.appendChild(el("h1", "fq-title", t("loadingTitle")));
    card.appendChild(el("p", "fq-lead", t("loadingBody")));
    main.appendChild(card);
    appendShell(main);
  }

  function renderUnavailable() {
    var offline = state.accessError === "offline";
    document.title = t(offline ? "offlineTitle" : "unavailableTitle") + " · ALIST";
    var main = el("main", "fq-main fq-main--center");
    var card = el("section", "fq-card fq-state-card");
    card.appendChild(el("p", "fq-kicker", t("kicker")));
    var mark = el("span", "fq-state-mark", offline ? "?" : "☾");
    mark.setAttribute("aria-hidden", "true");
    card.appendChild(mark);
    card.appendChild(el("h1", "fq-title", t(state.justClosed ? "justClosedTitle" : offline ? "offlineTitle" : "unavailableTitle")));
    card.appendChild(el("p", "fq-lead", t(state.justClosed ? "justClosedBody" : offline ? "offlineBody" : "unavailableBody")));
    var actions = el("div", "fq-actions");
    var archive = el("a", "fq-button fq-button--primary", t("archiveButton"));
    archive.href = "/festivals/";
    actions.appendChild(archive);
    card.appendChild(actions);
    card.appendChild(el("p", "fq-note", t("archiveNote")));
    main.appendChild(card);
    appendShell(main);
  }

  function makeIdentity() {
    var wrap = el("div", "fq-identity");
    if (state.user) {
      var person = el("div", "fq-person");
      if (state.user.avatar) {
        var avatar = document.createElement("img");
        avatar.className = "fq-avatar";
        avatar.alt = "";
        avatar.src = state.user.avatar;
        avatar.loading = "lazy";
        person.appendChild(avatar);
      }
      var copy = el("div", "fq-person-copy");
      copy.appendChild(el("strong", "", state.user.name || state.user.login));
      copy.appendChild(el("span", "", "@" + state.user.login));
      person.appendChild(copy);
      wrap.appendChild(person);
      var logout = el("button", "fq-link-button", t("logout"));
      logout.type = "button";
      logout.addEventListener("click", function () {
        apiFetch("/api/auth/logout", { method: "POST" }).catch(function () {}).then(function () {
          clearToken();
          state.anonymous = true;
          state.authError = false;
          saveDraft();
          render();
        });
      });
      wrap.appendChild(logout);
      var anonLabel = el("label", "fq-check");
      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(state.anonymous);
      checkbox.addEventListener("change", function () {
        state.anonymous = checkbox.checked;
        saveDraft();
        render();
      });
      anonLabel.appendChild(checkbox);
      anonLabel.appendChild(el("span", "", t("anonymous")));
      wrap.appendChild(anonLabel);
      wrap.appendChild(el("p", "fq-hint", ""));
    } else {
      var guestText = el("p", "fq-guest-note", t("guestNote"));
      wrap.appendChild(guestText);
      var login = el("a", "fq-login-link", t("loginBtn") + " ↗");
      login.href = authHref();
      login.addEventListener("click", saveDraft);
      wrap.appendChild(login);
      var hint = el("p", "fq-hint", t("loginHint"));
      wrap.appendChild(hint);
    }
    if (state.authError) wrap.appendChild(el("p", "fq-auth-error", t("loginFailed")));
    return wrap;
  }

  function renderForm() {
    var access = state.access;
    var year = access && access.year ? access.year : new Date().getFullYear();
    document.title = t("title", { year: year, festival: festivalName(access.festival) }) + " · ALIST";
    var main = el("main", "fq-main");
    var card = el("section", "fq-card");
    var top = el("div", "fq-card-top");
    var topCopy = el("div", "");
    topCopy.appendChild(el("p", "fq-kicker", t("kicker")));
    topCopy.appendChild(el("h1", "fq-title", t("title", { year: year, festival: festivalName(access.festival) })));
    top.appendChild(topCopy);
    var fullPage = el("a", "fq-full-page", t("fullPage"));
    fullPage.href = access.interfacePath || "/festivals/";
    top.appendChild(fullPage);
    card.appendChild(top);
    card.appendChild(el("p", "fq-lead", t("lead")));
    if (access.closesAt) card.appendChild(el("p", "fq-close-note", t("closeNote", { date: formatDate(access.closesAt) })));
    card.appendChild(makeIdentity());

    var form = el("form", "fq-form");
    form.noValidate = true;
    var textBlock = el("div", "fq-field");
    var textLabel = el("label", "fq-label", t("textLabel"));
    textLabel.htmlFor = "fq-text";
    textBlock.appendChild(textLabel);
    var textarea = document.createElement("textarea");
    textarea.id = "fq-text";
    textarea.className = "fq-textarea";
    textarea.maxLength = MAX_CHARS;
    textarea.rows = 4;
    textarea.placeholder = t("placeholder");
    textarea.value = state.text || "";
    textarea.disabled = state.submitting;
    var count = el("span", "fq-count", t("charCount", { count: Array.from(textarea.value).length }));
    textBlock.appendChild(textarea);
    textBlock.appendChild(count);
    form.appendChild(textBlock);

    textarea.addEventListener("input", function () {
      state.text = Array.from(textarea.value).slice(0, MAX_CHARS).join("");
      count.textContent = t("charCount", { count: Array.from(state.text).length });
      saveDraft();
    });

    var imageBlock = el("div", "fq-field fq-image-field");
    imageBlock.appendChild(el("span", "fq-label", t("imageLabel")));
    var imageRow = el("div", "fq-image-row");
    var imageInput = document.createElement("input");
    imageInput.type = "file";
    imageInput.id = "fq-image";
    imageInput.accept = "image/png,image/jpeg,image/webp";
    imageInput.hidden = true;
    imageRow.appendChild(imageInput);
    var choose = el("label", "fq-button fq-button--small", t("imageChoose"));
    choose.htmlFor = "fq-image";
    imageRow.appendChild(choose);
    if (state.imageData) {
      var remove = el("button", "fq-link-button", t("imageRemove"));
      remove.type = "button";
      remove.addEventListener("click", function () {
        state.imageData = null;
        state.error = "";
        render();
      });
      imageRow.appendChild(remove);
    }
    imageBlock.appendChild(imageRow);
    if (state.imageData) {
      var preview = document.createElement("img");
      preview.className = "fq-image-preview";
      preview.alt = "";
      preview.src = state.imageData.dataUrl;
      imageBlock.appendChild(preview);
    }
    imageBlock.appendChild(el("p", "fq-hint", t("imageHint")));
    form.appendChild(imageBlock);

    imageInput.addEventListener("change", function () {
      var file = imageInput.files && imageInput.files[0];
      if (!file || state.imageBusy) return;
      state.error = "";
      if (["image/png", "image/jpeg", "image/webp"].indexOf(file.type) === -1) {
        state.error = t("errorImageType");
        render();
        return;
      }
      if (file.size > MAX_SOURCE_IMAGE) {
        state.error = t("errorImageSize");
        render();
        return;
      }
      state.imageBusy = true;
      setBusy(true);
      compressImage(file).then(function (result) {
        state.imageData = result;
        state.imageBusy = false;
        state.error = "";
        render();
      }).catch(function (error) {
        state.imageBusy = false;
        var key = error && error.message ? error.message : "";
        state.error = /^errorImage/.test(key) ? t(key) : t("errorImageCompress");
        render();
      });
    });

    var advanced = document.createElement("details");
    advanced.className = "fq-advanced";
    advanced.appendChild(el("summary", "", t("advanced")));
    var options = el("div", "fq-options");
    var kindWrap = el("label", "fq-choice");
    kindWrap.appendChild(el("span", "fq-label", t("kindLabel")));
    var kindSelect = document.createElement("select");
    kindSelect.className = "fq-select";
    var kinds = [["ornament", "ornament"], ["gift", "gift"]];
    kinds.forEach(function (item) {
      var option = document.createElement("option");
      option.value = item[0];
      option.textContent = t(item[1]);
      if (state.kind === item[0]) option.selected = true;
      kindSelect.appendChild(option);
    });
    kindSelect.addEventListener("change", function () {
      state.kind = kindSelect.value;
      saveDraft();
    });
    kindWrap.appendChild(kindSelect);
    options.appendChild(kindWrap);

    var colorWrap = el("label", "fq-choice");
    colorWrap.appendChild(el("span", "fq-label", t("colorLabel")));
    var colorSelect = document.createElement("select");
    colorSelect.className = "fq-select";
    WISH_COLORS.forEach(function (color) {
      var option = document.createElement("option");
      option.value = color;
      option.textContent = colorName(color);
      if (state.color === color) option.selected = true;
      colorSelect.appendChild(option);
    });
    colorSelect.addEventListener("change", function () {
      state.color = colorSelect.value;
      state.colorTouched = true;
      saveDraft();
    });
    colorWrap.appendChild(colorSelect);
    options.appendChild(colorWrap);
    advanced.appendChild(options);
    form.appendChild(advanced);

    if (state.error) {
      var error = el("p", "fq-error", state.error);
      error.setAttribute("role", "alert");
      form.appendChild(error);
    }

    var actions = el("div", "fq-form-actions");
    var submit = el("button", "fq-button fq-button--primary fq-submit", t(state.submitting ? "submitting" : "submit"));
    submit.type = "submit";
    submit.disabled = Boolean(state.submitting || state.imageBusy);
    actions.appendChild(submit);
    var posting = el("span", "fq-posting", !state.user || state.anonymous
      ? t(state.user && state.anonymous ? "postingAsAnon" : "postingAsGuest")
      : t("postingAsName", { name: state.user.name || state.user.login }));
    actions.appendChild(posting);
    form.appendChild(actions);
    form.appendChild(el("p", "fq-hint", t("submitHint")));
    form.addEventListener("submit", handleSubmit);
    card.appendChild(form);
    main.appendChild(card);
    appendShell(main);
  }

  function setBusy(busy) {
    var submit = root.querySelector(".fq-submit");
    if (submit) submit.disabled = busy || state.submitting;
  }

  function renderSuccess() {
    var success = state.success;
    document.title = t("successTitle", { year: state.access.year }) + " · ALIST";
    var main = el("main", "fq-main fq-main--center");
    var card = el("section", "fq-card fq-state-card");
    card.appendChild(el("p", "fq-kicker", t("kicker")));
    var mark = el("span", "fq-state-mark fq-state-mark--ok", "✦");
    mark.setAttribute("aria-hidden", "true");
    card.appendChild(mark);
    card.appendChild(el("h1", "fq-title", t("successTitle", { year: state.access.year })));
    card.appendChild(el("p", "fq-lead", t("successBody")));
    var actions = el("div", "fq-actions fq-success-actions");
    var full = el("a", "fq-button fq-button--primary", t("successGo"));
    full.href = state.access.interfacePath || "/festivals/";
    actions.appendChild(full);
    if (success.wish && success.wish.id) {
      var view = el("a", "fq-button", t("successView"));
      view.href = (state.access.interfacePath || "/festivals/") + "?wish=" + encodeURIComponent(success.wish.id);
      actions.appendChild(view);
    }
    var again = el("button", "fq-button", t("successAnother"));
    again.type = "button";
    again.addEventListener("click", function () {
      state.success = null;
      state.error = "";
      state.justClosed = false;
      render();
    });
    actions.appendChild(again);
    card.appendChild(actions);
    main.appendChild(card);
    appendShell(main);
  }

  function render() {
    document.documentElement.dataset.fqFestival = state.access && state.access.festival ? state.access.festival : "";
    if (state.success) return renderSuccess();
    if (state.loading) return renderLoading();
    if (!state.access) return renderUnavailable();
    return renderForm();
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("errorImageDecode")); };
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          try {
            var srcW = img.naturalWidth || img.width;
            var srcH = img.naturalHeight || img.height;
            if (!srcW || !srcH || srcW > 6000 || srcH > 6000) {
              reject(new Error("errorImageDecode"));
              return;
            }
            var scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(srcW, srcH));
            var attempt = 0;
            var qualities = [0.84, 0.7, 0.56, 0.44, 0.36];
            function tryEncode() {
              var w = Math.max(1, Math.round(srcW * scale));
              var h = Math.max(1, Math.round(srcH * scale));
              var canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              var ctx = canvas.getContext("2d");
              ctx.fillStyle = "#fff8ec";
              ctx.fillRect(0, 0, w, h);
              ctx.drawImage(img, 0, 0, w, h);
              var types = ["image/webp", "image/jpeg"];
              for (var ti = 0; ti < types.length; ti++) {
                for (var qi = 0; qi < qualities.length; qi++) {
                  var url = "";
                  try { url = canvas.toDataURL(types[ti], qualities[qi]); } catch (error) { url = ""; }
                  if (url.indexOf("data:" + types[ti] + ";base64,") !== 0) continue;
                  var bytes = Math.max(0, Math.round((url.length - url.indexOf(",") - 1) * 3 / 4));
                  if (bytes <= MAX_STORED_IMAGE) {
                    resolve({ dataUrl: url, width: w, height: h, bytes: bytes });
                    return;
                  }
                }
              }
              if (attempt < 4) {
                attempt++;
                scale *= 0.78;
                setTimeout(tryEncode, 0);
              } else {
                reject(new Error("errorImageCompress"));
              }
            }
            tryEncode();
          } catch (error) {
            reject(new Error("errorImageCompress"));
          }
        };
        img.onerror = function () { reject(new Error("errorImageDecode")); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function saveDeleteToken(id, token) {
    try {
      var parsed = JSON.parse(localStorage.getItem(DELETE_TOKENS_KEY) || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) parsed = {};
      parsed[id] = token;
      localStorage.setItem(DELETE_TOKENS_KEY, JSON.stringify(parsed));
    } catch (error) {}
  }

  function errorMessage(res) {
    var code = res.data && res.data.error;
    if (res.status === 401) return t(code === "login_required" ? "errorLoginRequired" : "errorLogin");
    if (res.status === 403 && code === "closed") return t("errorClosed");
    if (res.status === 409) return t("errorDuplicate");
    if (res.status === 429 && code === "daily_limit") return t("errorDaily");
    if (res.status === 429) return t("errorRate", { seconds: res.retryAfter || 8 });
    if (code === "image_too_large" || res.status === 413 || code === "payload_too_large") return t("errorPayload");
    if (code === "invalid_image") return t("errorImageLarge");
    if (code === "empty") return t("errorEmpty");
    if (code === "too_long") return t("errorTooLong");
    return t("errorUnknown");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (state.submitting) return;
    state.error = "";
    var text = (state.text || "").trim();
    if (!text) {
      state.error = t("errorEmpty");
      renderForm();
      return;
    }
    if (Array.from(text).length > MAX_CHARS) {
      state.error = t("errorTooLong");
      renderForm();
      return;
    }
    if (state.imageBusy) {
      state.error = t("errorImageBusy");
      renderForm();
      return;
    }
    if (!state.access) {
      renderUnavailable();
      return;
    }
    state.submitting = true;
    state.text = text;
    renderForm();
    var payload = {
      text: text,
      kind: state.kind,
      color: state.color,
      anonymous: state.user ? Boolean(state.anonymous) : true
    };
    if (state.imageData) payload.image = state.imageData.dataUrl;
    apiFetch("/api/wishes", {
      method: "POST",
      body: JSON.stringify(payload)
    }).then(function (res) {
      state.submitting = false;
      if (res.status === 201 && res.data && res.data.wish) {
        var wish = res.data.wish;
        if (res.data.deleteToken) saveDeleteToken(wish.id, res.data.deleteToken);
        state.success = { wish: wish };
        state.text = "";
        state.imageData = null;
        state.colorTouched = false;
        state.error = "";
        state.justClosed = false;
        clearDraft();
        render();
        return;
      }
      if (res.status === 403 && res.data && res.data.error === "closed") {
        state.access = null;
        state.accessError = "none";
        state.justClosed = true;
        state.error = t("errorClosed");
        render();
        return;
      }
      if (res.status === 401) {
        clearToken();
        state.anonymous = true;
      }
      state.error = errorMessage(res);
      renderForm();
    }).catch(function () {
      state.submitting = false;
      state.error = t("errorNetwork");
      renderForm();
    });
  }

  var loaderHeld = false;
  var loaderReleased = false;

  function releaseLoader() {
    if (!loaderHeld || loaderReleased) return;
    loaderReleased = true;
    function release() {
      if (window.AlistLoader && typeof window.AlistLoader.release === "function") {
        window.AlistLoader.release();
      }
    }
    function afterPaint() {
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(release);
        });
      } else {
        setTimeout(release, 0);
      }
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(afterPaint).catch(release);
    } else {
      afterPaint();
    }
  }

  function start() {
    readDraft();
    document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
    render();
    loaderHeld = Boolean(window.AlistLoader);
    consumeAuthReturn().then(function () {
      return Promise.all([loadAccess(), loadMe()]);
    }).then(function () {
      state.loading = false;
      render();
      releaseLoader();
    }).catch(function () {
      state.loading = false;
      state.access = null;
      state.accessError = "offline";
      render();
      releaseLoader();
    });
  }

  start();

  if (window.MutationObserver) {
    new MutationObserver(function () {
      updateThemeButton(document.querySelector(".fq-theme"));
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-user-color-scheme"]
    });
  }
})();
