(function () {
  "use strict";

  var root = document.getElementById("christmas-2026");
  if (!root || window.__alistChristmasArchiveLoaded) return;
  window.__alistChristmasArchiveLoaded = true;

  var API_META = document.querySelector('meta[name="alist-wish-api"]');
  var API = (API_META && API_META.getAttribute("content") || "").trim().replace(/\/+$/, "");
  var SESSION_KEY = "alist-wish-session";
  var DRAFT_KEY = "alist-wish-draft-2026";
  var MAX_CHARS = 120;
  var ORNAMENT_SLOTS = [
    [300, 142], [283, 168], [317, 178], [300, 196], [270, 220], [330, 218],
    [258, 252], [300, 256], [342, 252], [224, 286], [274, 292], [324, 286],
    [376, 282], [204, 326], [252, 326], [300, 330], [348, 326], [394, 320],
    [180, 354], [230, 360], [280, 356], [330, 360], [382, 356], [430, 352],
    [162, 402], [214, 406], [268, 410], [320, 408], [372, 410], [424, 406],
    [452, 432], [190, 448], [244, 450], [298, 452], [352, 452], [406, 448]
  ];
  var GIFT_SLOTS = [
    [152, 490], [202, 490], [252, 490], [348, 490], [398, 490], [448, 490],
    [128, 514], [178, 514], [228, 514], [372, 514], [422, 514], [472, 514],
    [158, 540], [214, 540], [270, 540], [330, 540], [386, 540], [442, 540]
  ];
  var BALL_COLORS = ["red", "gold", "cyan", "pink", "green", "ice"];
  var GIFT_COLORS = ["red", "teal", "gold", "purple", "blue", "snow"];

  var STRINGS = {
    zh: {
      pageTitle: "圣诞节快乐",
      kicker: "ALIST · 2026 圣诞许愿存档",
      lead: "在方块世界里，把一句祝福挂上圣诞树。",
      editionChip: "2026 圣诞存档",
      musicLabel: "圣诞歌",
      musicPlaying: "正在播放 · We Wish You a Merry Christmas",
      musicPaused: "继续播放圣诞歌",
      musicBlocked: "点一下，播放圣诞歌",
      musicStart: "开启圣诞歌",
      musicOff: "音乐已关闭",
      musicUnavailable: "圣诞歌准备中",
      writeKicker: "许愿台",
      writeTitle: "写一句祝福",
      fieldLabel: "我的祝福",
      placeholder: "写一句送给冬天的话…",
      anonymous: "匿名发送",
      anonymousHint: "仍然需要 GitHub 登录，只是不公开显示你的名字和头像。",
      submit: "挂上圣诞树",
      submitLogin: "登录后挂上祝福",
      submitting: "正在挂上…",
      writerFoot: "每条祝福会变成一颗彩球或树下一只礼盒。",
      authLoading: "正在确认 GitHub 登录状态…",
      loginTitle: "用 GitHub 写下祝福",
      loginDesc: "发送祝福需要登录 GitHub。只读取公开名字和头像，不会公开你的邮箱。",
      loginBtn: "使用 GitHub 登录",
      logout: "退出登录",
      signedIn: "已登录 GitHub",
      anonymousShort: "匿名旅人",
      closedTitle: "2026 圣诞愿望已封存",
      closedBody: "新的祝福已经停止接收，雪景球里的每一条祝福仍然可以点开阅读。",
      offline: "许愿服务尚未连接",
      offlineBody: "页面已经布置好，但发送祝福需要配置后台地址。",
      viewAll: "全部祝福",
      viewAllAria: "查看全部 {n} 条祝福",
      count: "已挂上 {n} 条祝福",
      previewDefault: "悬停或点按彩球、礼盒，读一条祝福",
      previewLabel: "{kind}：{text} — {author}",
      ornament: "彩球",
      gift: "礼盒",
      author: "来自 {name}",
      anonymousAuthor: "来自匿名旅人",
      dialogKicker: "来自雪景球的一条祝福",
      dialogClose: "关闭",
      dialogTime: "写于 {time}",
      listTitle: "圣诞树上的全部祝福",
      listSub: "共 {n} 条。点开任意一条，读出完整祝福。",
      listSubOverflow: "共 {n} 条。前 {shown} 条已经变成彩球或礼盒，其余收在这份清单里。",
      listEmpty: "树上还空着。登录 GitHub，挂上第一条祝福吧。",
      listNumber: "第 {n} 条",
      archiveKicker: "2026 存档",
      archiveTitle: "把这一夜留在雪里",
      archiveBody: "圣诞节期间这里可以许愿。节后页面继续保留，作为 2026 年的圣诞存档。",
      archiveOpen: "许愿开放中 · 12 月 26 日封存",
      archiveClosed: "已封存 · 仍可随时查看",
      archiveLoading: "正在读取存档…",
      newsKicker: "Minecraft 快讯",
      newsTitle: "雪球大乱斗",
      newsMeta: "基岩版 · 2026.12.26 — 2027.01.02",
      newsBody: "冬季限时活动在基岩版服务器开打：Arctic Allays、Frosty Foxes、Frozen Frostbite 三队雪球对决，选队后锁定。扔雪球、升级职业、完成每日破冰任务，还能拿到披风。",
      newsLink: "去 Minecraft 官网看原文",
      pageFoot: "ALIST · 2026 圣诞许愿存档",
      backAbout: "关于页存档入口",
      toastSignedIn: "已登录为 {name}，可以写下祝福了。",
      toastLoggedOut: "已退出登录。",
      toastSaved: "祝福已经挂上圣诞树。",
      toastSavedGift: "祝福已经放进树下的礼盒。",
      toastSavedOverflow: "祝福已收进全部祝福清单。",
      errorEmpty: "先写一句祝福再发送。",
      errorTooLong: "祝福最多 120 个字。",
      errorLogin: "请先登录 GitHub，再写下祝福。",
      errorClosed: "2026 圣诞许愿已经封存。",
      errorDuplicate: "这条祝福刚刚发过了，换一句吧。",
      errorDaily: "今天已经挂了很多祝福，明天再来吧。",
      errorRate: "发得有点快，{seconds} 秒后再试。",
      errorNetwork: "网络没有接通，再试一次。",
      errorUnknown: "发送失败，请稍后再试。",
      errorAuth: "GitHub 登录没有完成，请再试一次。"
    },
    en: {
      pageTitle: "Merry Christmas",
      kicker: "ALIST · 2026 Christmas Wish Archive",
      lead: "Hang a wish in a block-built winter world.",
      editionChip: "2026 Christmas archive",
      musicLabel: "Christmas song",
      musicPlaying: "Now playing · We Wish You a Merry Christmas",
      musicPaused: "Resume the Christmas song",
      musicBlocked: "Tap to play the Christmas song",
      musicStart: "Turn on the Christmas song",
      musicOff: "Music is off",
      musicUnavailable: "Christmas song is loading",
      writeKicker: "Wish desk",
      writeTitle: "Write a blessing",
      fieldLabel: "Your wish",
      placeholder: "Leave a line for the winter…",
      anonymous: "Send anonymously",
      anonymousHint: "You still sign in with GitHub; only your name and avatar stay off the public wall.",
      submit: "Hang it on the tree",
      submitLogin: "Sign in to send",
      submitting: "Hanging it up…",
      writerFoot: "Each wish becomes a bauble or a gift beneath the tree.",
      authLoading: "Checking your GitHub session…",
      loginTitle: "Sign in with GitHub",
      loginDesc: "Sending a wish requires GitHub. Only your public name and avatar are used; your email stays private.",
      loginBtn: "Sign in with GitHub",
      logout: "Sign out",
      signedIn: "Signed in with GitHub",
      anonymousShort: "Anonymous traveler",
      closedTitle: "The 2026 Christmas wishes are sealed",
      closedBody: "New wishes are closed, but every bauble and gift can still be opened and read.",
      offline: "Wish service is not connected",
      offlineBody: "The snow globe is ready, but a backend URL is needed before wishes can be sent.",
      viewAll: "All wishes",
      viewAllAria: "View all {n} wishes",
      count: "{n} wishes on the tree",
      previewDefault: "Hover or tap a bauble or gift to read a wish",
      previewLabel: "{kind}: {text} — {author}",
      ornament: "Bauble",
      gift: "Gift",
      author: "From {name}",
      anonymousAuthor: "From an anonymous traveler",
      dialogKicker: "A wish from the snow globe",
      dialogClose: "Close",
      dialogTime: "Written {time}",
      listTitle: "Every wish on the tree",
      listSub: "{n} in all. Open any one to read the whole wish.",
      listSubOverflow: "{n} in all. The first {shown} became baubles or gifts; the rest live in this list.",
      listEmpty: "The tree is still bare. Sign in with GitHub and hang the first wish.",
      listNumber: "Wish {n}",
      archiveKicker: "2026 archive",
      archiveTitle: "Keep this night in the snow",
      archiveBody: "Wishes are open during Christmas. Afterwards this page stays as the 2026 Christmas archive.",
      archiveOpen: "Wishes open · sealed on December 26",
      archiveClosed: "Sealed · still open to read",
      archiveLoading: "Reading the archive…",
      newsKicker: "Minecraft news",
      newsTitle: "Snowball Showdown",
      newsMeta: "Bedrock · Dec 26, 2026 — Jan 2, 2027",
      newsBody: "A limited winter event on a Bedrock server: pick one of three teams — Arctic Allays, Frosty Foxes, or Frozen Frostbite — and you're locked in. Throw snowballs, level up your class, and complete Daily Icebreakers to earn capes.",
      newsLink: "Read the official article on minecraft.net",
      pageFoot: "ALIST · 2026 Christmas Wish Archive",
      backAbout: "Archive link on About",
      toastSignedIn: "Signed in as {name}. You can write a wish now.",
      toastLoggedOut: "Signed out.",
      toastSaved: "Your wish is on the Christmas tree.",
      toastSavedGift: "Your wish is in a gift beneath the tree.",
      toastSavedOverflow: "Your wish is saved in the full wish list.",
      errorEmpty: "Write a blessing before sending.",
      errorTooLong: "A wish can be up to 120 characters.",
      errorLogin: "Sign in with GitHub first.",
      errorClosed: "The 2026 Christmas wishes are sealed.",
      errorDuplicate: "You just sent that wish; try a new one.",
      errorDaily: "You've hung a lot of wishes today. Come back tomorrow.",
      errorRate: "One at a time — try again in {seconds}s.",
      errorNetwork: "Network issue. Please try again.",
      errorUnknown: "Could not send. Please try again.",
      errorAuth: "GitHub sign-in did not finish. Please try again."
    }
  };

  var state = {
    wishes: [],
    total: 0,
    accepting: true,
    user: null,
    loading: true,
    submitting: false,
    apiReady: Boolean(API),
    newWishId: "",
    previewId: "",
    lang: "zh",
    token: "",
    authBusy: false
  };

  var els = {};
  var toastTimer = 0;
  var dialogReturnFocus = null;
  var pendingPreview = "";

  function savedLang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function t(key, vars) {
    var table = STRINGS[state.lang] || STRINGS.zh;
    var value = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : (STRINGS.zh[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        value = value.replace(new RegExp("\\{" + name + "\\}", "g"), String(vars[name]));
      });
    }
    return value;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function px(x, y, w, h, fill, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || "") + "/>";
  }

  function ornamentSvg() {
    return (
      '<svg viewBox="0 0 18 20" aria-hidden="true" focusable="false">' +
      '<rect x="6" y="0" width="6" height="2" fill="#f3d27a"/>' +
      '<rect x="8" y="2" width="2" height="2" fill="#f3d27a"/>' +
      '<path d="M5 4h8v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V8h2V6h2z" fill="currentColor"/>' +
      '<rect x="11" y="9" width="4" height="7" fill="#000" opacity=".2"/>' +
      '<rect x="5" y="6" width="3" height="3" fill="#fff" opacity=".7"/>' +
      "</svg>"
    );
  }

  function giftSvg() {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<rect x="2" y="8" width="20" height="14" fill="var(--cw-gift-a)"/>' +
      '<rect x="2" y="8" width="20" height="3" fill="var(--cw-gift-b)"/>' +
      '<rect x="11" y="8" width="3" height="14" fill="var(--cw-gift-ribbon)"/>' +
      '<rect x="2" y="12" width="20" height="2" fill="var(--cw-gift-ribbon)" opacity=".55"/>' +
      '<rect x="4" y="5" width="16" height="4" fill="var(--cw-gift-a)"/>' +
      '<rect x="4" y="5" width="16" height="2" fill="var(--cw-gift-b)"/>' +
      '<rect x="11" y="4" width="3" height="5" fill="var(--cw-gift-ribbon)"/>' +
      '<rect x="6" y="2" width="6" height="3" fill="var(--cw-gift-ribbon)"/>' +
      '<rect x="13" y="2" width="6" height="3" fill="var(--cw-gift-ribbon)"/>' +
      '<rect x="5" y="10" width="3" height="3" fill="#fff" opacity=".55"/>' +
      "</svg>"
    );
  }

  function newsArtSvg() {
    return (
      '<svg viewBox="0 0 260 72" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      px(0, 0, 260, 72, "#081c30") +
      px(0, 0, 260, 16, "#0a223a") +
      px(18, 10, 4, 4, "#c5e5ff") +
      px(58, 20, 3, 3, "#8cc4e5") +
      px(196, 12, 4, 4, "#d7ecff") +
      px(232, 28, 3, 3, "#82b8db") +
      px(0, 58, 260, 14, "#d9eafa") +
      px(0, 53, 260, 6, "#79a9cb") +
      '<g fill="#eef8ff" opacity=".8">' +
      px(8, 42, 16, 4, "#eef8ff") +
      px(32, 36, 10, 4, "#eef8ff") +
      px(52, 32, 20, 4, "#eef8ff") +
      px(83, 29, 13, 4, "#eef8ff") +
      "</g>" +
      '<g class="cw-news-ball">' +
      px(142, 15, 16, 4, "#f5fbff") +
      px(133, 19, 34, 4, "#eaf6ff") +
      px(124, 23, 52, 21, "#d9edfc") +
      px(133, 44, 34, 4, "#eaf6ff") +
      px(142, 48, 16, 4, "#bddaef") +
      px(154, 28, 14, 11, "#b0d2ea", ' opacity=".55"') +
      px(131, 24, 7, 7, "#fff", ' opacity=".85"') +
      "</g>" +
      '<g class="cw-news-creeper">' +
      px(222, 30, 25, 25, "#53a642") +
      px(228, 36, 5, 5, "#0e2016") +
      px(237, 36, 5, 5, "#0e2016") +
      px(233, 42, 5, 7, "#0e2016") +
      px(228, 48, 5, 4, "#0e2016") +
      px(237, 48, 5, 4, "#0e2016") +
      "</g>" +
      "</svg>"
    );
  }

  function miniPineSvg(cx, top, height, maxW, palette) {
    var out = '<g class="cw-mini-pine">';
    var trunkH = 18;
    var bodyH = height - trunkH;
    out += px(cx - 3, top + bodyH - 4, 6, trunkH + 4, "#4a2e21");
    var rows = 7;
    for (var i = 0; i < rows; i++) {
      var y0 = Math.round(top + (bodyH * i) / rows);
      var y1 = Math.round(top + (bodyH * (i + 1)) / rows);
      var w = Math.round((maxW * (0.28 + (0.72 * (i + 0.5)) / rows)) / 2) * 2;
      var x = Math.round(cx - w / 2);
      out += px(x, y0, w, y1 - y0, palette[i % palette.length]);
      if (i === 0) out += px(x - 1, y0, w + 2, 5, "#e3f1fd");
      if (i === rows - 1) out += px(x + 4, y0 + 2, Math.round(w * 0.36), 4, "#eef8ff", ' opacity=".8"');
      out += px(x + 3, y0, 4, y1 - y0, "#216d50", ' opacity=".65"');
      out += px(x + w - 7, y0, 5, y1 - y0, "#06281f", ' opacity=".65"');
    }
    out += "</g>";
    return out;
  }

  function sceneSvg() {
    var s = [];
    s.push('<svg class="cw-scene-svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">');
    s.push("<defs>");
    s.push('<radialGradient id="cw-fire-glow"><stop offset="0" stop-color="#ffb552" stop-opacity=".85"/><stop offset=".55" stop-color="#ff9d3c" stop-opacity=".28"/><stop offset="1" stop-color="#ff9d3c" stop-opacity="0"/></radialGradient>');
    s.push('<filter id="cw-star-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>');
    s.push("</defs>");
    s.push(px(0, 0, 600, 126, "#061221"));
    s.push(px(0, 126, 600, 108, "#07182c"));
    s.push(px(0, 234, 600, 96, "#0a2138"));
    s.push(px(0, 330, 600, 86, "#0c2943"));
    s.push(px(0, 416, 600, 184, "#0e304b"));

    var seed = 20261224;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (var i = 0; i < 38; i++) {
      var sx = Math.floor(rnd() * 580) + 8;
      var sy = Math.floor(rnd() * 286) + 10;
      var sz = rnd() > 0.8 ? 3 : 2;
      var sc = rnd() > 0.65 ? "#d4ecff" : "#7fb9df";
      var opacity = (0.35 + rnd() * 0.55).toFixed(2);
      s.push(px(sx, sy, sz, sz, sc, ' opacity="' + opacity + '"'));
      if (i % 9 === 0) {
        s.push(px(sx - 2, sy + 1, sz + 4, 1, sc, ' opacity=".55"'));
        s.push(px(sx + 1, sy - 2, 1, sz + 4, sc, ' opacity=".55"'));
      }
    }

    s.push('<g class="cw-moon" filter="url(#cw-star-glow)">');
    s.push(px(462, 58, 26, 6, "#f8e9b8"));
    s.push(px(454, 64, 42, 6, "#f8e9b8"));
    s.push(px(448, 70, 54, 22, "#f8e9b8"));
    s.push(px(454, 92, 42, 6, "#f8e9b8"));
    s.push(px(462, 98, 26, 6, "#f8e9b8"));
    s.push(px(478, 70, 20, 22, "#dcc475", ' opacity=".38"'));
    s.push("</g>");

    s.push('<path d="M0 462V426h24v-24h26v-18h24v-20h26v-20h26v-16h26v20h22v18h24v20h28v22h28v26h34v-20h22v-22h24v-18h24v-22h26v-18h26v-20h28v20h22v18h24v22h22v24h26v20h24v18h16V462z" fill="#0a2743"/>');
    s.push('<path d="M104 336h44v6h-8v8h-10v8h-8v-8h-10v-8h-8z" fill="#bcd9ed" opacity=".9"/>');
    s.push('<path d="M414 322h42v6h-10v8h-10v8h-12v-8h-10z" fill="#bcd9ed" opacity=".9"/>');
    s.push(px(58, 390, 12, 5, "#a9c8e0", ' opacity=".4"'));
    s.push(px(360, 390, 14, 5, "#a9c8e0", ' opacity=".35"'));
    s.push(px(510, 408, 10, 5, "#a9c8e0", ' opacity=".35"'));

    s.push('<path d="M0 472h44v-10h64v-10h80v-7h224v7h84v10h60v11h44v137H0z" fill="#c4ddf1"/>');
    s.push('<path d="M0 500h54v-9h86v-7h92v-5h136v5h94v8h78v9h60v14H0z" fill="#d7eaf8"/>');
    s.push('<path d="M0 516h48v-7h82v-5h94v-5h158v5h92v5h76v8h50v84H0z" fill="#dcedfb"/>');
    s.push('<path d="M0 557h140v-6h118v-5h90v5h126v6h126v43H0z" fill="#edf7ff"/>');
    s.push(px(20, 480, 16, 5, "#eef8ff"));
    s.push(px(256, 466, 12, 4, "#eef8ff"));
    s.push(px(486, 474, 18, 5, "#eef8ff"));
    s.push(px(100, 538, 18, 5, "#f5fbff", ' opacity=".9"'));
    s.push(px(330, 568, 24, 5, "#f5fbff", ' opacity=".9"'));
    s.push(px(444, 536, 12, 4, "#f5fbff", ' opacity=".8"'));

    s.push(miniPineSvg(62, 348, 132, 76, ["#0d4232", "#0a372a", "#093024"]));
    s.push(miniPineSvg(548, 340, 140, 94, ["#0e4635", "#0b3b2c", "#093025"]));

    s.push('<g class="cw-creeper">');
    s.push(px(449, 438, 30, 30, "#5aa945"));
    s.push(px(470, 438, 9, 30, "#3e8136"));
    s.push(px(462, 445, 5, 5, "#0e2016"));
    s.push(px(472, 445, 5, 5, "#0e2016"));
    s.push(px(468, 451, 4, 7, "#0e2016"));
    s.push(px(462, 457, 4, 4, "#0e2016"));
    s.push(px(472, 457, 4, 4, "#0e2016"));
    s.push("</g>");

    s.push('<g class="cw-tree">');
    s.push(px(285, 432, 30, 72, "#543524"));
    s.push(px(301, 432, 14, 72, "#3c251a"));
    s.push(px(280, 497, 40, 8, "#3c251a"));
    var tiers = [
      { top: 116, bottom: 250, rows: 10, startW: 18, endW: 138, p: ["#12573e", "#0f4c37", "#0d432f"] },
      { top: 220, bottom: 360, rows: 11, startW: 70, endW: 240, p: ["#11543d", "#0e4834", "#0c3d2d"] },
      { top: 326, bottom: 474, rows: 12, startW: 116, endW: 338, p: ["#10503a", "#0d4532", "#0a3929"] }
    ];
    tiers.forEach(function (tier) {
      for (var row = 0; row < tier.rows; row++) {
        var y0 = Math.round(tier.top + ((tier.bottom - tier.top) * row) / tier.rows);
        var y1 = Math.round(tier.top + ((tier.bottom - tier.top) * (row + 1)) / tier.rows);
        var w = Math.round((tier.startW + ((tier.endW - tier.startW) * (row + 0.55)) / tier.rows) / 2) * 2;
        var x = Math.round(300 - w / 2);
        s.push(px(x, y0, w, y1 - y0, tier.p[row % 3]));
        if (row < tier.rows - 1) {
          s.push(px(x + 4, y0, 6, y1 - y0, "#227352", ' opacity=".75"'));
          s.push(px(x + w - 12, y0, 8, y1 - y0, "#082f23", ' opacity=".7"'));
        }
        if (row === 0) s.push(px(x - 2, y0, w + 4, 6, "#e7f3ff"));
        if (row === 1) s.push(px(x + 2, y0, Math.max(12, Math.round(w * 0.4)), 4, "#c7e2f6", ' opacity=".92"'));
        if (row >= 2 && row % 3 === 0) {
          s.push(px(x + 8 + ((row * 37) % Math.max(1, w - 28)), y0 + 3, 4, 4, "#eef8ff", ' opacity=".85"'));
        }
      }
    });
    var lights = [
      [300, 140], [281, 174], [324, 186], [252, 244], [351, 255], [236, 292],
      [365, 300], [207, 350], [391, 358], [190, 410], [405, 415], [260, 395],
      [340, 395], [300, 450]
    ];
    lights.forEach(function (pos, index) {
      s.push(px(pos[0] - 4, pos[1] - 4, 8, 8, "#ffd166", ' class="cw-tree-light" opacity=".25"'));
      s.push(px(pos[0] - 2, pos[1] - 2, 4, 4, index % 2 ? "#ffeec2" : "#ffd166", ' class="cw-tree-light"'));
    });
    s.push('<g class="cw-tree-star" filter="url(#cw-star-glow)">');
    s.push(px(294, 74, 12, 12, "#fff3bd"));
    s.push(px(282, 84, 36, 9, "#ffd166"));
    s.push(px(272, 92, 56, 6, "#f7b94c"));
    s.push(px(286, 98, 28, 8, "#ffd166"));
    s.push(px(292, 106, 16, 10, "#ffe28a"));
    s.push(px(294, 80, 6, 6, "#ffffff", ' opacity=".8"'));
    s.push("</g>");
    s.push("</g>");

    s.push('<g class="cw-snowman">');
    s.push(px(24, 508, 84, 8, "#98bddc", ' opacity=".8"'));
    s.push(px(34, 468, 48, 42, "#f7fbff"));
    s.push(px(40, 504, 36, 8, "#d3e5f4"));
    s.push(px(74, 476, 8, 34, "#cbdff0"));
    s.push(px(42, 438, 32, 34, "#f7fbff"));
    s.push(px(66, 446, 8, 26, "#cbdff0"));
    s.push(px(48, 416, 24, 24, "#f7fbff"));
    s.push(px(66, 422, 6, 18, "#cbdff0"));
    s.push(px(46, 436, 28, 6, "#d94b4b"));
    s.push(px(67, 440, 7, 18, "#b63737"));
    s.push(px(54, 423, 4, 4, "#132237"));
    s.push(px(62, 423, 4, 4, "#132237"));
    s.push(px(59, 431, 12, 4, "#f28c28"));
    s.push(px(67, 431, 4, 4, "#d86d16"));
    s.push(px(55, 450, 4, 4, "#132237"));
    s.push(px(55, 460, 4, 4, "#132237"));
    s.push(px(55, 470, 4, 4, "#132237"));
    s.push(px(18, 456, 16, 4, "#6b4429"));
    s.push(px(22, 448, 4, 10, "#6b4429"));
    s.push(px(82, 455, 20, 4, "#6b4429"));
    s.push(px(94, 447, 4, 10, "#6b4429"));
    s.push("</g>");

    s.push('<g class="cw-campfire">');
    s.push('<circle cx="528" cy="534" r="48" fill="url(#cw-fire-glow)" opacity=".9"/>');
    s.push(px(506, 548, 44, 6, "#5a3828"));
    s.push(px(514, 543, 28, 6, "#7b4b31"));
    s.push(px(508, 539, 6, 10, "#5a3828"));
    s.push(px(542, 539, 6, 10, "#5a3828"));
    s.push(px(522, 524, 10, 16, "#ffcf5c", ' class="cw-flame"'));
    s.push(px(516, 531, 6, 12, "#ff9f43", ' class="cw-flame cw-flame--two"'));
    s.push(px(532, 530, 6, 14, "#ffb14f", ' class="cw-flame cw-flame--three"'));
    s.push(px(524, 532, 6, 8, "#fff0b0"));
    s.push(px(520, 516, 4, 4, "#ffd166", ' class="cw-spark" opacity=".8"'));
    s.push(px(534, 512, 3, 3, "#ffe4a0", ' class="cw-spark cw-spark--two" opacity=".7"'));
    s.push("</g>");

    s.push(px(0, 570, 600, 30, "#b3d1e8", ' opacity=".55"'));
    s.push(px(150, 584, 60, 5, "#9ec3df", ' opacity=".55"'));
    s.push(px(420, 580, 80, 5, "#9ec3df", ' opacity=".55"'));
    s.push("</svg>");
    return s.join("");
  }

  function shellHtml() {
    return (
      '<div class="cw-sky-decor" aria-hidden="true"><div class="cw-sky-stars" id="cw-sky-stars"></div><div class="cw-sky-snow" id="cw-sky-snow"></div></div>' +
      '<div class="cw-shell">' +
        '<header class="cw-hero">' +
          '<p class="cw-kicker"><span aria-hidden="true">✦</span><span data-cw-i18n="kicker"></span><span aria-hidden="true">✦</span></p>' +
          '<h1 class="cw-title" id="cw-title" data-cw-i18n="pageTitle"></h1>' +
          '<p class="cw-lead" data-cw-i18n="lead"></p>' +
          '<div class="cw-hero-meta">' +
            '<span class="cw-chip" data-cw-i18n="editionChip"></span>' +
            '<button class="cw-music-btn" id="cw-music-button" type="button" aria-pressed="false"><span aria-hidden="true">♪</span><span id="cw-music-label"></span></button>' +
          '</div>' +
        '</header>' +
        '<div class="cw-layout">' +
          '<aside class="cw-side cw-side--write">' +
            '<section class="cw-panel cw-writer" aria-labelledby="cw-write-title">' +
              '<div class="cw-panel-head"><div><p class="cw-panel-kicker" data-cw-i18n="writeKicker"></p><h2 id="cw-write-title" data-cw-i18n="writeTitle"></h2></div><span class="cw-panel-glyph" aria-hidden="true">✦</span></div>' +
              '<div id="cw-auth" class="cw-auth"></div>' +
              '<div id="cw-closed" class="cw-closed" hidden><h3 data-cw-i18n="closedTitle"></h3><p data-cw-i18n="closedBody"></p></div>' +
              '<form id="cw-wish-form" novalidate>' +
                '<div class="cw-field-head"><label for="cw-wish-text" data-cw-i18n="fieldLabel"></label><span id="cw-char-count" class="cw-char-count">0/120</span></div>' +
                '<textarea id="cw-wish-text" rows="4" maxlength="120" spellcheck="false"></textarea>' +
                '<label class="cw-check" for="cw-anonymous"><input type="checkbox" id="cw-anonymous"><span class="cw-check-box" aria-hidden="true"></span><span class="cw-check-text"><strong data-cw-i18n="anonymous"></strong><small data-cw-i18n="anonymousHint"></small></span></label>' +
                '<p id="cw-form-error" class="cw-error" role="alert" hidden></p>' +
                '<button id="cw-submit" class="cw-btn cw-btn--primary cw-submit" type="submit"></button>' +
              '</form>' +
              '<p class="cw-writer-foot" data-cw-i18n="writerFoot"></p>' +
            '</section>' +
          '</aside>' +
          '<section class="cw-stage" aria-labelledby="cw-title">' +
            '<div class="cw-globe" id="cw-globe">' +
              '<div class="cw-dome">' +
                '<div class="cw-scene" id="cw-scene">' +
                  '<div id="cw-scene-art"></div>' +
                  '<div id="cw-ornaments" class="cw-ornaments"></div>' +
                  '<div id="cw-gifts" class="cw-gifts"></div>' +
                  '<div id="cw-dome-snow" class="cw-dome-snow" aria-hidden="true"></div>' +
                '</div>' +
                '<div class="cw-dome-shine" aria-hidden="true"></div>' +
              '</div>' +
              '<div class="cw-base" aria-hidden="true"><span class="cw-base-shelf"></span><span class="cw-base-face"><span class="cw-base-year">2026</span><span class="cw-base-brand">ALIST</span></span><span class="cw-base-foot"></span></div>' +
              '<span class="cw-globe-spark cw-globe-spark--one" aria-hidden="true">✦</span>' +
              '<span class="cw-globe-spark cw-globe-spark--two" aria-hidden="true">✧</span>' +
            '</div>' +
            '<div class="cw-stage-foot">' +
              '<p id="cw-preview" class="cw-preview" aria-live="polite"></p>' +
              '<div class="cw-stage-actions"><span id="cw-count" class="cw-count"></span><button id="cw-view-all" class="cw-btn cw-btn--small" type="button"></button></div>' +
            '</div>' +
          '</section>' +
          '<aside class="cw-side cw-side--info">' +
            '<section class="cw-panel cw-news" aria-labelledby="cw-news-title">' +
              '<div class="cw-news-art" aria-hidden="true">' + newsArtSvg() + '</div>' +
              '<p class="cw-panel-kicker" data-cw-i18n="newsKicker"></p>' +
              '<h2 id="cw-news-title" data-cw-i18n="newsTitle"></h2>' +
              '<p class="cw-news-meta" data-cw-i18n="newsMeta"></p>' +
              '<p class="cw-news-body" data-cw-i18n="newsBody"></p>' +
              '<a id="cw-news-link" class="cw-news-link" target="_blank" rel="noopener noreferrer" data-cw-i18n="newsLink"></a>' +
            '</section>' +
            '<section class="cw-panel cw-archive">' +
              '<p class="cw-panel-kicker" data-cw-i18n="archiveKicker"></p>' +
              '<h2 data-cw-i18n="archiveTitle"></h2>' +
              '<p data-cw-i18n="archiveBody"></p>' +
              '<p id="cw-archive-status" class="cw-archive-status"></p>' +
              '<a class="cw-about-link" href="/about/" data-cw-i18n="backAbout"></a>' +
            '</section>' +
          '</aside>' +
        '</div>' +
        '<footer class="cw-page-foot"><span data-cw-i18n="pageFoot"></span><span class="cw-foot-dot">·</span><a href="/about/" data-cw-i18n="backAbout"></a><span class="cw-credit">We Wish You a Merry Christmas (music box) — <a href="https://freesound.org/people/MaestroALF/sounds/399114/" target="_blank" rel="noopener noreferrer">MaestroALF</a> · CC0</span></footer>' +
      '</div>' +
      '<dialog id="cw-wish-dialog" class="cw-dialog cw-wish-dialog">' +
        '<div class="cw-dialog-inner">' +
          '<button type="button" class="cw-dialog-close" data-cw-close aria-label="关闭">×</button>' +
          '<p class="cw-dialog-kicker" data-cw-i18n="dialogKicker"></p>' +
          '<div class="cw-dialog-badge" id="cw-dialog-badge"></div>' +
          '<blockquote class="cw-dialog-quote" id="cw-dialog-text"></blockquote>' +
          '<div class="cw-dialog-author" id="cw-dialog-author"></div>' +
          '<p class="cw-dialog-time" id="cw-dialog-time"></p>' +
        '</div>' +
      '</dialog>' +
      '<dialog id="cw-list-dialog" class="cw-dialog cw-list-dialog">' +
        '<div class="cw-dialog-inner">' +
          '<button type="button" class="cw-dialog-close" data-cw-close aria-label="关闭">×</button>' +
          '<p class="cw-dialog-kicker" data-cw-i18n="archiveKicker"></p>' +
          '<h2 class="cw-dialog-title" id="cw-list-title"></h2>' +
          '<p class="cw-dialog-sub" id="cw-list-sub"></p>' +
          '<div class="cw-list-items" id="cw-list-items"></div>' +
        '</div>' +
      '</dialog>' +
      '<div class="cw-toast" id="cw-toast" role="status" aria-live="polite"></div>'
    );
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function cacheEls() {
    els.title = document.getElementById("cw-title");
    els.auth = document.getElementById("cw-auth");
    els.closed = document.getElementById("cw-closed");
    els.form = document.getElementById("cw-wish-form");
    els.textarea = document.getElementById("cw-wish-text");
    els.anonymous = document.getElementById("cw-anonymous");
    els.charCount = document.getElementById("cw-char-count");
    els.error = document.getElementById("cw-form-error");
    els.submit = document.getElementById("cw-submit");
    els.preview = document.getElementById("cw-preview");
    els.count = document.getElementById("cw-count");
    els.viewAll = document.getElementById("cw-view-all");
    els.sceneArt = document.getElementById("cw-scene-art");
    els.ornaments = document.getElementById("cw-ornaments");
    els.gifts = document.getElementById("cw-gifts");
    els.newsLink = document.getElementById("cw-news-link");
    els.archiveStatus = document.getElementById("cw-archive-status");
    els.musicButton = document.getElementById("cw-music-button");
    els.musicLabel = document.getElementById("cw-music-label");
    els.toast = document.getElementById("cw-toast");
    els.listDialog = document.getElementById("cw-list-dialog");
    els.wishDialog = document.getElementById("cw-wish-dialog");
    els.dialogBadge = document.getElementById("cw-dialog-badge");
    els.dialogText = document.getElementById("cw-dialog-text");
    els.dialogAuthor = document.getElementById("cw-dialog-author");
    els.dialogTime = document.getElementById("cw-dialog-time");
    els.listTitle = document.getElementById("cw-list-title");
    els.listSub = document.getElementById("cw-list-sub");
    els.listItems = document.getElementById("cw-list-items");
    els.charCount.textContent = "0/" + MAX_CHARS;
  }

  function langName() {
    return state.lang === "en" ? "en" : "zh";
  }

  function displayName(wish) {
    if (wish.anonymous) return t("anonymousShort");
    var author = wish.author || {};
    return author.name || author.login || t("anonymousShort");
  }

  function authorLine(wish) {
    if (wish.anonymous) return t("anonymousAuthor");
    return t("author", { name: displayName(wish) });
  }

  function isGift(index) {
    return index % 3 === 2;
  }

  function wishMapped(wish) {
    var sorted = sortedWishes();
    var index = sorted.findIndex(function (item) { return item.id === wish.id; });
    if (index < 0) return false;
    var gift = isGift(index);
    var countBefore = 0;
    for (var i = 0; i < index; i++) {
      if (isGift(i) === gift) countBefore++;
    }
    return gift ? countBefore < GIFT_SLOTS.length : countBefore < ORNAMENT_SLOTS.length;
  }

  function sortedWishes() {
    return state.wishes.slice().sort(function (a, b) {
      var at = Date.parse(a.createdAt) || 0;
      var bt = Date.parse(b.createdAt) || 0;
      if (at !== bt) return at - bt;
      return String(a.id).localeCompare(String(b.id));
    });
  }

  function formatTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    try {
      return new Intl.DateTimeFormat(langName() === "en" ? "en-US" : "zh-CN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(date);
    } catch (error) {
      return date.toLocaleString();
    }
  }

  function setPreview(wish) {
    if (!wish) {
      state.previewId = "";
      els.preview.textContent = t("previewDefault");
      els.preview.classList.remove("is-active");
      return;
    }
    state.previewId = wish.id;
    var kind = isGift(sortedWishes().findIndex(function (item) { return item.id === wish.id; })) ? t("gift") : t("ornament");
    els.preview.textContent = t("previewLabel", { kind: kind, text: wish.text, author: authorLine(wish) });
    els.preview.classList.add("is-active");
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 3200);
  }

  function setError(message) {
    els.error.textContent = message || "";
    els.error.hidden = !message;
  }

  function applyStaticText() {
    root.dataset.cwLang = langName();
    var nodes = root.querySelectorAll("[data-cw-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute("data-cw-i18n"));
    }
    els.textarea.placeholder = t("placeholder");
    els.textarea.setAttribute("aria-label", t("fieldLabel"));
    els.newsLink.href = langName() === "en"
      ? "https://www.minecraft.net/en-us/article/snowball-showdown"
      : "https://www.minecraft.net/zh-hans/article/snowball-showdown";
    var closeButtons = root.querySelectorAll("[data-cw-close]");
    for (var j = 0; j < closeButtons.length; j++) {
      closeButtons[j].setAttribute("aria-label", t("dialogClose"));
    }
    els.musicButton.setAttribute("aria-label", t("musicLabel"));
    document.title = t("pageTitle") + " · ALIST";
    updateCharCount();
    updateMusicButton();
  }

  function updateCharCount() {
    var value = els.textarea.value || "";
    els.charCount.textContent = Array.from(value).length + "/" + MAX_CHARS;
  }

  function renderAuth() {
    els.auth.innerHTML = "";
    if (state.loading) {
      els.auth.appendChild(el("p", "cw-auth-note", t("authLoading")));
      return;
    }
    if (!state.apiReady) {
      var offline = el("div", "cw-offline");
      offline.appendChild(el("strong", "", t("offline")));
      offline.appendChild(el("p", "", t("offlineBody")));
      els.auth.appendChild(offline);
      return;
    }
    if (state.user) {
      var card = el("div", "cw-user");
      var id = el("div", "cw-user-id");
      if (state.user.avatar) {
        var img = el("img", "cw-user-avatar");
        img.src = state.user.avatar;
        img.alt = "";
        img.width = 34;
        img.height = 34;
        img.referrerPolicy = "no-referrer";
        id.appendChild(img);
      }
      var meta = el("div", "cw-user-meta");
      meta.appendChild(el("span", "cw-user-eyebrow", t("signedIn")));
      meta.appendChild(el("strong", "", state.user.name || state.user.login));
      var profile = el("a", "cw-user-login", "@" + state.user.login);
      profile.href = "https://github.com/" + encodeURIComponent(state.user.login);
      profile.target = "_blank";
      profile.rel = "noopener noreferrer";
      meta.appendChild(profile);
      id.appendChild(meta);
      card.appendChild(id);
      var logout = el("button", "cw-link-btn", t("logout"));
      logout.type = "button";
      logout.setAttribute("data-cw-logout", "");
      card.appendChild(logout);
      els.auth.appendChild(card);
      return;
    }
    var box = el("div", "cw-login-box");
    box.appendChild(el("h3", "", t("loginTitle")));
    box.appendChild(el("p", "", t("loginDesc")));
    var link = el("a", "cw-btn cw-btn--gh");
    link.setAttribute("data-cw-login", "");
    link.appendChild(el("i", "iconfont icon-github-fill"));
    link.appendChild(el("span", "", t("loginBtn")));
    var back = new URL(window.location.href);
    back.searchParams.delete("wish_auth");
    back.searchParams.delete("wish_auth_error");
    back.hash = "";
    if (state.apiReady) {
      link.href = API + "/api/auth/github?return=" + encodeURIComponent(back.toString());
    }
    box.appendChild(link);
    els.auth.appendChild(box);
  }

  function renderFormState() {
    var closed = !state.loading && !state.accepting;
    els.closed.hidden = !closed;
    els.form.hidden = closed;
    els.auth.hidden = closed;
    els.textarea.disabled = !state.apiReady || state.submitting;
    els.anonymous.disabled = !state.apiReady || state.submitting;
    var label = state.submitting ? t("submitting") : (state.user ? t("submit") : t("submitLogin"));
    els.submit.textContent = label;
    els.submit.disabled = !state.apiReady || state.submitting || !state.user || state.loading;
    els.submit.setAttribute("aria-busy", state.submitting ? "true" : "false");
    els.writerFoot = els.writerFoot || root.querySelector(".cw-writer-foot");
    if (els.writerFoot) els.writerFoot.hidden = closed;
  }

  function renderMetadata() {
    els.count.textContent = t("count", { n: state.total });
    els.viewAll.textContent = t("viewAll");
    els.viewAll.setAttribute("aria-label", t("viewAllAria", { n: state.total }));
    els.viewAll.disabled = state.loading;
    if (state.loading) els.archiveStatus.textContent = t("archiveLoading");
    else els.archiveStatus.textContent = state.accepting ? t("archiveOpen") : t("archiveClosed");
    els.archiveStatus.classList.toggle("is-closed", !state.loading && !state.accepting);
  }

  function addWishButton(wish, index, kind) {
    var sorted = sortedWishes();
    var position = sorted.findIndex(function (item) { return item.id === wish.id; });
    var gift = isGift(position);
    var slotIndex = 0;
    for (var i = 0; i < position; i++) if (isGift(i) === gift) slotIndex++;
    var slots = gift ? GIFT_SLOTS : ORNAMENT_SLOTS;
    var slot = slots[slotIndex];
    if (!slot) return;

    var button = el("button", ("cw-" + (gift ? "gift" : "ornament") + " cw-" + (gift ? "gift" : "ornament") + "--" + (gift ? GIFT_COLORS : BALL_COLORS)[slotIndex % 6]));
    button.type = "button";
    button.dataset.wishId = wish.id;
    button.style.left = ((slot[0] / 600) * 100).toFixed(2) + "%";
    button.style.top = ((slot[1] / 600) * 100).toFixed(2) + "%";
    button.style.setProperty("--cw-delay", ((slotIndex % 7) * -0.6).toFixed(1) + "s");
    button.setAttribute("aria-label", t("previewLabel", { kind: t(gift ? "gift" : "ornament"), text: wish.text, author: authorLine(wish) }));
    button.innerHTML = gift ? giftSvg() : ornamentSvg();
    if (wish.id === state.newWishId) button.classList.add("is-new");
    button.addEventListener("mouseenter", function () { setPreview(wish); });
    button.addEventListener("mouseleave", function () { if (state.previewId === wish.id) setPreview(null); });
    button.addEventListener("focus", function () { setPreview(wish); });
    button.addEventListener("blur", function () { if (state.previewId === wish.id) setPreview(null); });
    button.addEventListener("click", function () { openWishDialog(wish.id, button); });
    (gift ? els.gifts : els.ornaments).appendChild(button);
  }

  function renderScene() {
    els.ornaments.innerHTML = "";
    els.gifts.innerHTML = "";
    var sorted = sortedWishes();
    sorted.forEach(function (wish) {
      addWishButton(wish, 0, isGift(0) ? "gift" : "ornament");
    });
    if (state.previewId) {
      var current = sorted.find(function (item) { return item.id === state.previewId; });
      setPreview(current || null);
    } else {
      setPreview(null);
    }
  }

  function updateMusicButton() {
    if (!els.musicButton) return;
    var api = window.AlistMusic;
    var text = t("musicUnavailable");
    var cls = "cw-music-btn";
    var enabled = false;
    var playing = false;
    var blocked = false;
    if (api) {
      enabled = api.isEnabled();
      playing = api.isPlaying();
      blocked = api.isBlocked();
      if (playing) text = t("musicPlaying");
      else if (blocked) text = t("musicBlocked");
      else if (enabled) text = t("musicPaused");
      else text = t("musicStart");
      if (playing) cls += " is-playing";
      if (blocked) cls += " is-blocked";
      if (!enabled) cls += " is-off";
      els.musicButton.disabled = false;
    } else {
      cls += " is-off";
      els.musicButton.disabled = true;
    }
    els.musicButton.className = cls;
    els.musicButton.setAttribute("aria-pressed", enabled ? "true" : "false");
    els.musicLabel.textContent = text;
  }

  function renderAll() {
    applyStaticText();
    renderAuth();
    renderFormState();
    renderMetadata();
    renderScene();
    updateMusicButton();
  }

  function applyLanguage() {
    state.lang = savedLang();
    applyStaticText();
    renderAuth();
    renderFormState();
    renderMetadata();
    renderScene();
    updateMusicButton();
    closeDialogs();
    if (state.authErrorShown) setError(t("errorAuth"));
  }

  function apiFetch(path, options) {
    var opts = options || {};
    var headers = new Headers(opts.headers || {});
    if (state.token) headers.set("Authorization", "Bearer " + state.token);
    if (opts.body) headers.set("Content-Type", "application/json");
    return fetch(API + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body,
      cache: "no-store"
    }).then(function (response) {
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
    });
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
      state.authErrorShown = true;
      showToast(t("errorAuth"));
      return Promise.resolve();
    }
    if (!state.apiReady) return Promise.resolve();
    return apiFetch("/api/auth/exchange", {
      method: "POST",
      body: JSON.stringify({ code: code })
    }).then(function (res) {
      if (!res.ok || !res.data || !res.data.token) {
        state.authErrorShown = true;
        showToast(t("errorAuth"));
        return;
      }
      state.token = res.data.token;
      state.user = res.data.user || null;
      localStorage.setItem(SESSION_KEY, state.token);
      showToast(t("toastSignedIn", { name: (state.user && (state.user.name || state.user.login)) || "" }));
    }).catch(function () {
      state.authErrorShown = true;
      showToast(t("errorAuth"));
    });
  }

  function loadWishes() {
    if (!state.apiReady) {
      state.loading = false;
      state.accepting = false;
      renderAll();
      return Promise.resolve();
    }
    return apiFetch("/api/wishes").then(function (res) {
      if (!res.ok || !res.data || !Array.isArray(res.data.wishes)) throw new Error("wishes");
      state.wishes = res.data.wishes;
      state.total = Number(res.data.total) || state.wishes.length;
      state.accepting = Boolean(res.data.accepting);
      state.loading = false;
      renderAll();
    }).catch(function () {
      state.loading = false;
      state.accepting = true;
      state.apiReady = false;
      renderAll();
      showToast(t("errorNetwork"));
    });
  }

  function loadMe() {
    if (!state.apiReady || !state.token) return Promise.resolve();
    return apiFetch("/api/me").then(function (res) {
      if (res.ok && res.data && res.data.user) {
        state.user = res.data.user;
      } else if (res.status === 401) {
        clearToken();
      }
      renderAuth();
      renderFormState();
    }).catch(function () {
      // Keep the last known token if the network is temporarily unavailable.
    });
  }

  function start() {
    root.innerHTML = shellHtml();
    cacheEls();
    initDecor();
    var draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null"); } catch (error) { draft = null; }
    if (draft && typeof draft.text === "string") {
      els.textarea.value = draft.text.slice(0, MAX_CHARS);
      els.anonymous.checked = Boolean(draft.anonymous);
      try { sessionStorage.removeItem(DRAFT_KEY); } catch (error) {}
    }
    state.token = localStorage.getItem(SESSION_KEY) || "";
    state.lang = savedLang();
    bindEvents();
    renderAll();
    if (!state.apiReady) {
      // Nothing else to load; the page explains that the wish service is offline.
    } else {
      consumeAuthReturn().then(loadWishes).then(loadMe).then(function () {
        renderAll();
      }).catch(function () {
        state.loading = false;
        renderAll();
      });
    }
    updateMusicButton();
  }

  function makeRng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function initDecor() {
    els.sceneArt.innerHTML = sceneSvg();
    var starBox = document.getElementById("cw-sky-stars");
    var snowBox = document.getElementById("cw-sky-snow");
    var domeSnow = document.getElementById("cw-dome-snow");
    if (starBox) {
      var rng = makeRng(1624);
      for (var i = 0; i < 24; i++) {
        var star = el("i", "cw-sky-star");
        star.style.left = (4 + rng() * 92).toFixed(1) + "%";
        star.style.top = (4 + rng() * 58).toFixed(1) + "%";
        star.style.width = star.style.height = (rng() > 0.75 ? 4 : 2) + "px";
        star.style.setProperty("--cw-twinkle-delay", (-rng() * 5).toFixed(2) + "s");
        star.style.setProperty("--cw-twinkle-duration", (4 + rng() * 5).toFixed(2) + "s");
        starBox.appendChild(star);
      }
    }
    if (snowBox) {
      var rngSnow = makeRng(2412);
      for (var j = 0; j < 26; j++) {
        var flake = el("i", "cw-sky-flake");
        flake.style.left = (rngSnow() * 100).toFixed(1) + "%";
        flake.style.width = (2 + Math.floor(rngSnow() * 4)) + "px";
        flake.style.height = flake.style.width;
        flake.style.setProperty("--cw-fall-duration", (11 + rngSnow() * 14).toFixed(1) + "s");
        flake.style.setProperty("--cw-fall-delay", (-rngSnow() * 24).toFixed(1) + "s");
        flake.style.setProperty("--cw-fall-drift", ((rngSnow() - 0.5) * 60).toFixed(0) + "px");
        flake.style.opacity = (0.25 + rngSnow() * 0.55).toFixed(2);
        snowBox.appendChild(flake);
      }
    }
    if (domeSnow) {
      var rngDome = makeRng(1226);
      for (var k = 0; k < 15; k++) {
        var d = el("i", "cw-dome-flake");
        d.style.left = (8 + rngDome() * 84).toFixed(1) + "%";
        d.style.width = (2 + Math.floor(rngDome() * 3)) + "px";
        d.style.height = d.style.width;
        d.style.setProperty("--cw-flake-duration", (7 + rngDome() * 9).toFixed(1) + "s");
        d.style.setProperty("--cw-flake-delay", (-rngDome() * 14).toFixed(1) + "s");
        d.style.setProperty("--cw-flake-drift", ((rngDome() - 0.5) * 34).toFixed(0) + "px");
        d.style.opacity = (0.35 + rngDome() * 0.5).toFixed(2);
        domeSnow.appendChild(d);
      }
    }
  }

  function closest(node, selector) {
    while (node && node.nodeType === 1) {
      if (node.matches(selector)) return node;
      node = node.parentElement;
    }
    return null;
  }

  function saveDraft() {
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ text: els.textarea.value.slice(0, MAX_CHARS), anonymous: els.anonymous.checked })
      );
    } catch (error) {
      // Drafts are only a convenience when storage is available.
    }
  }

  function handleLogout() {
    var oldToken = state.token;
    clearToken();
    state.authBusy = false;
    if (oldToken) {
      apiFetch("/api/auth/logout", { method: "POST" }).catch(function () {});
    }
    renderAuth();
    renderFormState();
    showToast(t("toastLoggedOut"));
  }

  function handleAuthClick(event) {
    var logout = closest(event.target, "[data-cw-logout]");
    if (logout) {
      event.preventDefault();
      handleLogout();
      return;
    }
    if (closest(event.target, "[data-cw-login]")) saveDraft();
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!state.apiReady) {
      setError(t("offline"));
      return;
    }
    if (!state.user) {
      setError(t("errorLogin"));
      var loginButton = els.auth.querySelector("[data-cw-login]");
      if (loginButton) loginButton.focus();
      return;
    }
    if (!state.accepting) {
      setError(t("errorClosed"));
      renderFormState();
      return;
    }
    var text = (els.textarea.value || "").trim();
    if (!text) {
      setError(t("errorEmpty"));
      els.textarea.focus();
      return;
    }
    if (Array.from(text).length > MAX_CHARS) {
      setError(t("errorTooLong"));
      return;
    }
    if (state.submitting) return;
    state.submitting = true;
    state.authBusy = true;
    renderFormState();
    apiFetch("/api/wishes", {
      method: "POST",
      body: JSON.stringify({ text: text, anonymous: els.anonymous.checked })
    }).then(function (res) {
      state.submitting = false;
      state.authBusy = false;
      if (res.status === 201 && res.data && res.data.wish) {
        var wish = res.data.wish;
        state.wishes.push(wish);
        state.total = Number(res.data.total) || state.total + 1;
        state.newWishId = wish.id;
        els.textarea.value = "";
        updateCharCount();
        renderFormState();
        renderMetadata();
        renderScene();
        var mapped = wishMapped(wish);
        var index = sortedWishes().findIndex(function (item) { return item.id === wish.id; });
        if (!mapped) showToast(t("toastSavedOverflow"));
        else if (isGift(index)) showToast(t("toastSavedGift"));
        else showToast(t("toastSaved"));
        setPreview(wish);
        return;
      }
      renderFormState();
      var errorCode = res.data && res.data.error;
      if (res.status === 401) {
        clearToken();
        renderAuth();
        setError(t("errorLogin"));
      } else if (res.status === 403 && errorCode === "closed") {
        state.accepting = false;
        renderFormState();
        renderMetadata();
        setError(t("errorClosed"));
      } else if (res.status === 409 && errorCode === "duplicate") {
        setError(t("errorDuplicate"));
      } else if (res.status === 429 && errorCode === "daily_limit") {
        setError(t("errorDaily"));
      } else if (res.status === 429) {
        setError(t("errorRate", { seconds: res.retryAfter || 8 }));
      } else if (errorCode === "empty") {
        setError(t("errorEmpty"));
      } else if (errorCode === "too_long") {
        setError(t("errorTooLong"));
      } else {
        setError(t("errorUnknown"));
      }
    }).catch(function () {
      state.submitting = false;
      state.authBusy = false;
      renderFormState();
      setError(t("errorNetwork"));
    });
  }

  function closeDialogs() {
    if (els.wishDialog && els.wishDialog.open) els.wishDialog.close();
    if (els.listDialog && els.listDialog.open) els.listDialog.close();
  }

  function buildAuthorNode(container, wish) {
    container.innerHTML = "";
    if (wish.anonymous) {
      container.appendChild(el("span", "cw-author-mark", "☃"));
      container.appendChild(el("span", "cw-author-name", t("anonymousShort")));
      return;
    }
    var author = wish.author || {};
    if (author.avatar) {
      var img = el("img", "cw-author-avatar");
      img.src = author.avatar;
      img.alt = "";
      img.width = 28;
      img.height = 28;
      img.referrerPolicy = "no-referrer";
      container.appendChild(img);
    }
    container.appendChild(el("span", "cw-author-name", author.name || author.login || t("anonymousShort")));
    if (author.login) {
      var link = el("a", "cw-author-login", "@" + author.login);
      link.href = "https://github.com/" + encodeURIComponent(author.login);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      container.appendChild(link);
    }
  }

  function openWishDialog(id) {
    var wish = state.wishes.find(function (item) { return item.id === id; });
    if (!wish) return;
    if (els.listDialog.open) els.listDialog.close();
    var index = sortedWishes().findIndex(function (item) { return item.id === id; });
    var gift = isGift(index);
    els.dialogBadge.textContent = t(gift ? "gift" : "ornament");
    els.dialogBadge.className = "cw-dialog-badge " + (gift ? "is-gift" : "is-ornament");
    els.dialogText.textContent = wish.text;
    buildAuthorNode(els.dialogAuthor, wish);
    els.dialogTime.textContent = t("dialogTime", { time: formatTime(wish.createdAt) });
    if (!els.wishDialog.open) els.wishDialog.showModal();
  }

  function openListDialog() {
    var sorted = sortedWishes();
    var ornaments = 0;
    var gifts = 0;
    sorted.forEach(function (wish, index) {
      if (isGift(index)) gifts++;
      else ornaments++;
    });
    var shown = Math.min(ornaments, ORNAMENT_SLOTS.length) + Math.min(gifts, GIFT_SLOTS.length);
    els.listTitle.textContent = t("listTitle");
    els.listSub.textContent = sorted.length > shown
      ? t("listSubOverflow", { n: state.total, shown: shown })
      : t("listSub", { n: state.total });
    els.listItems.innerHTML = "";
    if (!sorted.length) {
      els.listItems.appendChild(el("p", "cw-list-empty", t("listEmpty")));
    } else {
      sorted.forEach(function (wish, index) {
        var item = el("button", "cw-list-item");
        item.type = "button";
        item.setAttribute("aria-label", t("previewLabel", { kind: t(isGift(index) ? "gift" : "ornament"), text: wish.text, author: authorLine(wish) }));
        item.appendChild(el("span", "cw-list-index", "#" + String(index + 1).padStart(3, "0")));
        var body = el("span", "cw-list-body");
        body.appendChild(el("span", "cw-list-text", wish.text));
        body.appendChild(el("span", "cw-list-author", authorLine(wish)));
        item.appendChild(body);
        var kind = el("span", "cw-list-kind " + (isGift(index) ? "is-gift" : "is-ornament"), isGift(index) ? "▣" : "●");
        kind.setAttribute("aria-hidden", "true");
        item.appendChild(kind);
        item.addEventListener("click", function () {
          els.listDialog.close();
          openWishDialog(wish.id);
        });
        els.listItems.appendChild(item);
      });
    }
    if (!els.listDialog.open) els.listDialog.showModal();
  }

  function bindEvents() {
    els.form.addEventListener("submit", handleSubmit);
    els.textarea.addEventListener("input", function () {
      updateCharCount();
      if (!els.error.hidden) setError("");
    });
    els.auth.addEventListener("click", handleAuthClick);
    els.viewAll.addEventListener("click", openListDialog);
    els.musicButton.addEventListener("click", function () {
      if (window.AlistMusic) {
        window.AlistMusic.toggle();
        updateMusicButton();
      }
    });
    var closes = root.querySelectorAll("[data-cw-close]");
    for (var i = 0; i < closes.length; i++) {
      closes[i].addEventListener("click", function (event) {
        var dialog = closest(event.target, "dialog");
        if (dialog) dialog.close();
      });
    }
    [els.wishDialog, els.listDialog].forEach(function (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
    });
    window.addEventListener("alist:lang", function () {
      applyLanguage();
    });
    window.addEventListener("alist:music-state", updateMusicButton);
    window.addEventListener("alist:music-blocked", updateMusicButton);
  }

  start();
})();
