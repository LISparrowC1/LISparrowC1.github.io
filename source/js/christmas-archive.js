(function () {
  "use strict";

  var root = document.getElementById("christmas-2026");
  if (!root || window.__alistChristmasArchiveV2Loaded) return;
  window.__alistChristmasArchiveV2Loaded = true;

  var API_META = document.querySelector('meta[name="alist-wish-api"]');
  var API = (API_META && API_META.getAttribute("content") || "").trim().replace(/\/+$/, "");
  var SESSION_KEY = "alist-wish-session";
  var DRAFT_KEY = "alist-wish-draft-2026";
  var DELETE_TOKENS_KEY = "alist-wish-delete-tokens-2026";
  var MAX_CHARS = 120;
  var MAX_SOURCE_IMAGE = 3 * 1024 * 1024;
  var MAX_STORED_IMAGE = 690 * 1024;
  var MAX_IMAGE_SIDE = 1280;

  var ORNAMENT_SLOTS = window.AlistChristmasScene && Array.isArray(window.AlistChristmasScene.ornamentSlots)
    ? window.AlistChristmasScene.ornamentSlots
    : [];
  var GIFT_SLOTS = [
    [166, 488], [205, 488], [246, 488], [354, 488], [394, 488], [434, 488],
    [147, 510], [188, 510], [230, 510], [370, 510], [412, 510], [452, 510],
    [162, 533], [205, 533], [248, 533], [352, 533], [394, 533], [436, 533],
    [182, 553], [226, 553], [274, 553], [326, 553], [374, 553], [416, 553]
  ];
  var WISH_COLORS = ["red", "gold", "cyan", "pink", "green", "ice"];

  var NEWS = [
    {
      id: "minecraft-sale",
      image: "/img/christmas-news/minecraft-sale.webp",
      title: { zh: "Minecraft 新年特卖 2026", en: "Minecraft New Year Sale 2026" },
      meta: { zh: "2026.12.17 — 2027.01.12 · PT", en: "Dec 17, 2026 — Jan 12, 2027 · PT" },
      body: {
        zh: "精选内容最高 33% off，每日门廊特惠最高 75% off；部分购买还能获赠 Puffy Pine Parka。",
        en: "Up to 33% off selected content and daily doorbusters up to 75% off, with a Puffy Pine Parka gift for some purchases."
      },
      href: {
        zh: "https://www.minecraft.net/zh-hans/article/new-years-sale-2026",
        en: "https://www.minecraft.net/en-us/article/new-years-sale-2026"
      }
    },
    {
      id: "snowball-showdown",
      image: "/img/christmas-news/snowball.webp",
      title: { zh: "Snowball Showdown 雪球大乱斗", en: "Snowball Showdown" },
      meta: { zh: "2026.12.26 — 2027.01.02 · 基岩版", en: "Dec 26, 2026 — Jan 2, 2027 · Bedrock" },
      body: {
        zh: "基岩版冬季限时雪球对决：选一支队伍就锁定，升级职业、完成每日破冰任务，还能拿到披风。",
        en: "A limited Bedrock winter clash: lock in a team, level up your class, complete Daily Icebreakers and earn capes."
      },
      href: {
        zh: "https://www.minecraft.net/zh-hans/article/snowball-showdown",
        en: "https://www.minecraft.net/en-us/article/snowball-showdown"
      }
    },
    {
      id: "epic-holiday",
      image: "/img/christmas-news/epic-holiday.webp",
      title: { zh: "Epic 假日特卖购物指南", en: "Epic Games Holiday Sale Buyer's Guide" },
      meta: { zh: "2026.12.11 — 2027.01.08 · 北京时间", en: "Dec 11, 2026 — Jan 8, 2027 · UTC+8" },
      body: {
        zh: "精选大作最高 75% off。整个特卖期间还有免费游戏和 Epic 加码好礼，官方指南带你逐个看。",
        en: "Up to 75% off top titles, with free games and Epic Extras throughout the sale. The official guide walks through it all."
      },
      href: {
        zh: "https://store.epicgames.com/news/epic-games-holiday-sale-2026-buyers-guide",
        en: "https://store.epicgames.com/news/epic-games-holiday-sale-2026-buyers-guide"
      }
    },
    {
      id: "steam-winter",
      image: "/img/christmas-news/steam-winter.webp",
      title: { zh: "Steam 冬季特卖 2026", en: "Steam Winter Sale 2026" },
      meta: { zh: "2026.12.17 — 2027.01.04 10:00（PT）", en: "Dec 17, 2026 — Jan 4, 2027, 10:00 PT" },
      body: {
        zh: "冬季特惠现已开幕，选购游戏特惠，同时还可以为 2026 年 Steam 大奖投票。",
        en: "The winter sale is open: shop game discounts and cast your vote in the 2026 Steam Awards."
      },
      href: {
        zh: "https://store.steampowered.com/news/app/593110/view/678517573151623428",
        en: "https://store.steampowered.com/news/app/593110/view/678517573151623428"
      }
    }
  ];

  var STRINGS = {
    zh: {
      pageTitle: "圣诞节快乐",
      loaderScene: "点亮星空与远山…",
      loaderFonts: "正在准备字体…",
      loaderTree: "堆好雪地和圣诞树…",
      loaderWishes: "挂上彩灯与愿望…",
      loaderReady: "圣诞快乐，慢慢看。",
      sceneAria: "像素圣诞雪景球：中央是一棵挂满灯彩的圣诞树，树下有雪人、苦力怕和礼盒，远处有木屋与雪夜山峰。",
      previewDefault: "悬停或点按彩球、礼盒，读一条祝福",
      previewLabel: "{kind}：{text} — {author}",
      ornament: "彩球",
      gift: "礼盒",
      author: "来自 {name}",
      anonymousAuthor: "来自匿名旅人",
      anonymousShort: "匿名旅人",
      count: "已挂上 {n} 条祝福",
      countZero: "还没有祝福，来当第一个许愿的人吧。",
      countLoading: "正在读取愿望…",
      viewAll: "全部祝福",
      viewAllAria: "查看全部 {n} 条祝福",
      deskKicker: "2026 许愿册",
      deskTitle: "写下今年的圣诞愿望",
      deskLead: "在雪景球里选一颗彩球，或是一只礼盒，把想说的话留在 2026 年的冬天。",
      kindLabel: "愿望变成",
      kindOrnHint: "挂在圣诞树上",
      kindGiftHint: "放在圣诞树下",
      colorLabel: "选一种颜色",
      colorRed: "红",
      colorGold: "金",
      colorCyan: "青",
      colorPink: "粉",
      colorGreen: "绿",
      colorIce: "冰",
      livePreview: "将发送为：{kind} · {color}",
      warning: "请保持友善，不合适的祝福会被删除。",
      writerFoot: "每条祝福会变成树上的彩球，或树下的礼盒；带图的祝福会在点开时一起出现。",
      fieldLabel: "我的祝福",
      placeholder: "写一句送给冬天的话…",
      anonymous: "匿名发送（不显示头像和昵称）",
      guestNote: "不用登录。祝福会以匿名旅人的身份留在雪景球里。",
      guestLogin: "用 GitHub 登录",
      guestLoginHint: "登录后可以署名，也能删除自己的祝福。",
      loginBtn: "用 GitHub 登录",
      loginPending: "正在确认登录状态…",
      logout: "退出登录",
      signedIn: "已登录 GitHub",
      ownerBadge: "博主",
      postingAsGuest: "将作为匿名旅人发送",
      postingAsName: "将署名 {name}",
      postingAsAnon: "将以匿名身份发送",
      imagePick: "＋ 添加图片",
      imageChange: "更换图片",
      imageBusy: "正在压缩图片…",
      imageRemove: "移除图片",
      imageHint: "可选 · PNG / JPG / WebP · 原图≤3MB，发送前自动压到 700KB 内",
      imageReady: "{w}×{h} · {kb}KB",
      draftHint: "草稿只保存在本次浏览器会话里。",
      charCount: "{n}/120",
      submitOrnament: "挂上圣诞树",
      submitGift: "放进树下礼盒",
      submitBusy: "正在挂上…",
      submitClosed: "许愿已封存",
      submitOffline: "许愿服务未连接",
      submitLoading: "正在读取愿望…",
      closedTitle: "2026 圣诞愿望已封存",
      closedBody: "今年不再接收新的祝福，但雪景球里的每一条祝福仍然可以点开阅读。",
      offline: "许愿服务没有连接上",
      offlineBody: "页面已经布置好，但暂时读不到愿望。请刷新后再试。",
      authLoading: "正在确认登录状态…",
      errorEmpty: "先写一句祝福再发送。",
      errorTooLong: "祝福最多 120 个字。",
      errorClosed: "2026 圣诞许愿已经封存。",
      errorDuplicate: "这条祝福刚刚发过了，换一句吧。",
      errorDaily: "今天已经挂了很多祝福，明天再来吧。",
      errorRate: "发得有点快，{seconds} 秒后再试。",
      errorNetwork: "网络没有接通，再试一次。",
      errorUnknown: "发送失败，请稍后再试。",
      errorAuth: "GitHub 登录没有完成，请再试一次。",
      errorImageType: "只支持 PNG、JPG 或 WebP 图片。",
      errorImageSourceLarge: "原图不能超过 3MB。",
      errorImageDecode: "这张图片打不开，换一张试试。",
      errorImageCompress: "图片压不到 700KB 以内，请换一张小一点的。",
      errorImageLarge: "图片太大了，请换一张小一点的。",
      errorImageInvalid: "图片格式没有通过检查，请换一张。",
      errorImageBusy: "图片还在处理，请稍等。",
      errorPayload: "内容太大了，请换一张更小的图片。",
      errorLoginRequired: "请直接匿名发送，或先登录 GitHub。",
      toastSignedIn: "已登录为 {name}。",
      toastLoggedOut: "已退出登录。",
      toastSaved: "祝福已经挂上圣诞树。",
      toastSavedGift: "祝福已经放进树下的礼盒。",
      toastSavedOverflow: "祝福已收进全部祝福清单。",
      toastNotFound: "没有找到这条祝福，可能已经被删除了。",
      archiveKicker: "2026 · 存档",
      archiveTitle: "把这一夜留在雪里",
      archiveBody: "圣诞许愿开放到 2026 年 12 月 31 日 23:59（北京时间）。节后页面继续保留，作为 2026 年的圣诞存档。",
      archiveOpen: "许愿开放中 · 12 月 31 日封存",
      archiveClosed: "已封存 · 仍可随时查看",
      archiveLoading: "正在读取存档…",
      archiveHub: "节日存档总览",
      articleLink: "读这次更新的文章",
      musicLink: "去音乐专栏听 MIDI 乐谱",
      newsKicker: "OFFICIAL NEWS",
      newsTitle: "圣诞新闻角",
      newsLead: "把官方的雪、折扣和礼物放在同一张桌上。",
      newsSource: "图片与活动信息来自各平台官方页面。",
      newsRead: "去官网看原文",
      pageFoot: "ALIST · 2026 圣诞许愿存档",
      footerArchive: "节日存档",
      footerMusic: "音乐专栏",
      footerAbout: "关于",
      homeLink: "回到首页",
      dialogClose: "关闭",
      dialogKicker: "雪景球里的一条祝福",
      dialogTime: "写于 {time}",
      dialogOpenImage: "点开看大图",
      dialogListImage: "带图",
      listKicker: "全部祝福",
      listTitle: "雪景球里的全部祝福",
      listSub: "共 {n} 条，点开任意一条读出完整祝福。",
      listSubOverflow: "共 {n} 条，前 {shown} 条已经变成彩球或礼盒，其余收在这份清单里。",
      listEmpty: "树上还空着。匿名写下的第一条祝福，会先亮起来。",
      listNumber: "第 {n} 条",
      share: "复制链接",
      shareCopied: "祝福链接已复制。",
      shareUnsupported: "链接没有复制成功，请长按地址栏手动复制。",
      replyLabel: "博主回复",
      replyPlaceholder: "回复这条祝福（最多 120 字）",
      replySave: "发布回复",
      replySaving: "正在发布…",
      replySaved: "回复已发布。",
      replyRemoved: "回复已删除。",
      replyDelete: "删除回复",
      replyEmpty: "请先写回复内容。",
      replyTooLong: "回复最多 120 个字。",
      replyError: "回复没有保存成功，请重试。",
      replyLoginRequired: "请先用博主账号登录。",
      replyForbidden: "只有博主可以回复。",
      replyListMark: "已回复",
      replyClearConfirm: "确定删除这条回复吗？",
      delete: "删除这条祝福",
      deleteConfirm: "确定删除这条祝福吗？删除后无法恢复。",
      deleteBusy: "正在删除…",
      deleteDone: "这条祝福已经删除了。",
      deleteError: "没有删除成功，请稍后再试。",
      dialogImageAlt: "这条祝福附带的图片",
      toastSignedInSuffix: "",
      timeJustNow: "刚刚",
      errorImageTooMany: "一次只选一张图片。"
    },
    en: {
      pageTitle: "Merry Christmas",
      loaderScene: "Lighting the stars and far hills…",
      loaderFonts: "Preparing the type…",
      loaderTree: "Building the snow and the tree…",
      loaderWishes: "Hanging the lights and wishes…",
      loaderReady: "Merry Christmas. Take your time.",
      sceneAria: "A pixel Christmas snow globe: a lit tree in the middle, with a snow golem, creeper and gifts below, and cabins and snowy mountains beyond.",
      previewDefault: "Hover or tap a bauble or gift to read a wish",
      previewLabel: "{kind}: {text} — {author}",
      ornament: "Bauble",
      gift: "Gift",
      author: "From {name}",
      anonymousAuthor: "From an anonymous traveler",
      anonymousShort: "Anonymous traveler",
      count: "{n} wishes on the tree",
      countZero: "No wishes yet. Be the first to leave one.",
      countLoading: "Reading the wishes…",
      viewAll: "All wishes",
      viewAllAria: "View all {n} wishes",
      deskKicker: "2026 WISH BOOK",
      deskTitle: "Write this year's Christmas wish",
      deskLead: "Choose a bauble or a gift for the snow globe, then leave a few words in the winter of 2026.",
      kindLabel: "Let the wish become",
      kindOrnHint: "Hang it on the tree",
      kindGiftHint: "Put it under the tree",
      colorLabel: "Choose a colour",
      colorRed: "Red",
      colorGold: "Gold",
      colorCyan: "Cyan",
      colorPink: "Pink",
      colorGreen: "Green",
      colorIce: "Ice",
      livePreview: "Will be sent as: {kind} · {color}",
      warning: "Please be kind. Inappropriate wishes may be removed.",
      writerFoot: "Each wish becomes a bauble or a gift beneath the tree; wishes with an image show it when opened.",
      fieldLabel: "My wish",
      placeholder: "Leave a line for the winter…",
      anonymous: "Send anonymously (hide name and avatar)",
      guestNote: "No sign-in needed. Your wish will live in the snow globe as an anonymous traveler.",
      guestLogin: "Sign in with GitHub",
      guestLoginHint: "Signing in lets you add your name and delete your own wishes.",
      loginBtn: "Sign in with GitHub",
      loginPending: "Checking your sign-in…",
      logout: "Sign out",
      signedIn: "Signed in with GitHub",
      ownerBadge: "Owner",
      postingAsGuest: "Sending as an anonymous traveler",
      postingAsName: "Sending as {name}",
      postingAsAnon: "Sending anonymously",
      imagePick: "＋ Add an image",
      imageChange: "Change image",
      imageBusy: "Compressing the image…",
      imageRemove: "Remove image",
      imageHint: "Optional · PNG / JPG / WebP · up to 3MB, compressed below 700KB before sending",
      imageReady: "{w}×{h} · {kb}KB",
      draftHint: "Drafts live only in this browser session.",
      charCount: "{n}/120",
      submitOrnament: "Hang it on the tree",
      submitGift: "Place it under the tree",
      submitBusy: "Hanging it up…",
      submitClosed: "Wishes are sealed",
      submitOffline: "Wish service is offline",
      submitLoading: "Reading the wishes…",
      closedTitle: "The 2026 Christmas wishes are sealed",
      closedBody: "New wishes are closed, but every bauble and gift can still be opened and read.",
      offline: "The wish service is not connected",
      offlineBody: "The page is ready, but the wishes cannot be loaded right now. Please refresh and try again.",
      authLoading: "Checking your sign-in…",
      errorEmpty: "Write a blessing before sending.",
      errorTooLong: "A wish can be up to 120 characters.",
      errorClosed: "The 2026 Christmas wishes are sealed.",
      errorDuplicate: "You just sent that wish; try a new one.",
      errorDaily: "You've hung a lot of wishes today. Come back tomorrow.",
      errorRate: "One at a time — try again in {seconds}s.",
      errorNetwork: "Network issue. Please try again.",
      errorUnknown: "Could not send. Please try again.",
      errorAuth: "GitHub sign-in did not finish. Please try again.",
      errorImageType: "Only PNG, JPG or WebP images are supported.",
      errorImageSourceLarge: "The original image must be 3MB or smaller.",
      errorImageDecode: "This image could not be opened. Try another one.",
      errorImageCompress: "The image cannot be compressed below 700KB. Try a smaller one.",
      errorImageLarge: "The image is too large. Try a smaller one.",
      errorImageInvalid: "The image did not pass the format check. Try another one.",
      errorImageBusy: "The image is still being prepared. One moment.",
      errorPayload: "The content is too large. Try a smaller image.",
      errorLoginRequired: "Send anonymously, or sign in with GitHub first.",
      toastSignedIn: "Signed in as {name}.",
      toastLoggedOut: "Signed out.",
      toastSaved: "Your wish is on the Christmas tree.",
      toastSavedGift: "Your wish is in a gift beneath the tree.",
      toastSavedOverflow: "Your wish is saved in the full list.",
      toastNotFound: "That wish could not be found. It may have been deleted.",
      archiveKicker: "2026 · ARCHIVE",
      archiveTitle: "Keep this night in the snow",
      archiveBody: "Christmas wishes stay open until 23:59 on December 31, 2026 (UTC+8). After the holidays this page remains as the 2026 Christmas archive.",
      archiveOpen: "Wishes open · sealed on December 31",
      archiveClosed: "Sealed · still open to read",
      archiveLoading: "Reading the archive…",
      archiveHub: "Festival archive overview",
      articleLink: "Read the update article",
      musicLink: "Hear the MIDI score in the Music Room",
      newsKicker: "OFFICIAL NEWS",
      newsTitle: "Holiday news desk",
      newsLead: "Official snow, discounts and gifts on one table.",
      newsSource: "Images and event details come from the platforms' official pages.",
      newsRead: "Read the original",
      pageFoot: "ALIST · 2026 Christmas Wish Archive",
      footerArchive: "Festival archives",
      footerMusic: "Music Room",
      footerAbout: "About",
      homeLink: "Home",
      dialogClose: "Close",
      dialogKicker: "A wish from the snow globe",
      dialogTime: "Written {time}",
      dialogOpenImage: "Open the full image",
      dialogListImage: "Image",
      listKicker: "All wishes",
      listTitle: "Every wish in the snow globe",
      listSub: "{n} in all. Open any one to read the whole wish.",
      listSubOverflow: "{n} in all. The first {shown} became baubles or gifts; the rest live in this list.",
      listEmpty: "The tree is still bare. The first anonymous wish will be the first light.",
      listNumber: "Wish {n}",
      share: "Copy link",
      shareCopied: "Wish link copied.",
      shareUnsupported: "Could not copy the link. Copy it from the address bar.",
      replyLabel: "Reply from the host",
      replyPlaceholder: "Reply to this wish (up to 120 characters)",
      replySave: "Post reply",
      replySaving: "Posting…",
      replySaved: "Reply posted.",
      replyRemoved: "Reply removed.",
      replyDelete: "Delete reply",
      replyEmpty: "Write a reply first.",
      replyTooLong: "Replies can be at most 120 characters.",
      replyError: "The reply could not be saved. Try again.",
      replyLoginRequired: "Sign in with the host account first.",
      replyForbidden: "Only the host can reply.",
      replyListMark: "Replied",
      replyClearConfirm: "Remove this reply?",
      delete: "Delete this wish",
      deleteConfirm: "Delete this wish? This cannot be undone.",
      deleteBusy: "Deleting…",
      deleteDone: "The wish was deleted.",
      deleteError: "Deletion did not finish. Please try again.",
      dialogImageAlt: "Image attached to this wish",
      toastSignedInSuffix: "",
      timeJustNow: "just now",
      errorImageTooMany: "Choose just one image at a time."
    }
  };

  var state = {
    wishes: [],
    total: 0,
    accepting: true,
    closesAt: "",
    loading: true,
    submitting: false,
    apiReady: Boolean(API),
    newWishId: "",
    previewId: "",
    lang: "zh",
    token: "",
    authBusy: false,
    user: null,
    kind: "ornament",
    color: WISH_COLORS[Math.floor(Math.random() * WISH_COLORS.length)],
    colorTouched: false,
    anonymous: false,
    imageData: null,
    imageBusy: false,
    activeWishId: "",
    deleteBusy: false,
    replyBusy: false,
    pendingWish: "",
    authErrorShown: false
  };

  var els = {};
  var toastTimer = 0;
  var dialogReturnFocus = null;
  var uploadToken = 0;
  var deleteTokens = {};

  function savedLang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function langName() {
    return state.lang === "en" ? "en" : "zh";
  }

  function t(key, vars) {
    var table = STRINGS[state.lang] || STRINGS.zh;
    var value = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : (STRINGS.zh[key] || key);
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

  function closest(node, selector) {
    while (node && node.nodeType === 1) {
      if (node.matches(selector)) return node;
      node = node.parentElement;
    }
    return null;
  }

  function colorName(color) {
    var keys = { red: "colorRed", gold: "colorGold", cyan: "colorCyan", pink: "colorPink", green: "colorGreen", ice: "colorIce" };
    return t(keys[color] || "colorRed");
  }

  function validColor(color) {
    return WISH_COLORS.indexOf(color) !== -1 ? color : "red";
  }

  function ornamentSvg() {
    return (
      '<svg viewBox="0 0 48 64" aria-hidden="true" focusable="false">' +
      '<path d="M24 0v10" stroke="#e4c987" stroke-width="1.5" fill="none"/>' +
      '<rect x="18" y="8" width="12" height="8" rx="2" fill="#e8c476"/>' +
      '<path d="M24 14c-12 0-20 10-20 23 0 12 8 21 20 21s20-9 20-21c0-13-8-23-20-23z" fill="var(--cw-wish-color,#c8403a)"/>' +
      '<ellipse cx="16" cy="28" rx="4.5" ry="7.5" fill="#fff" opacity=".33" transform="rotate(24 16 28)"/>' +
      '<path d="M8 36c7 5 25 5 32 0" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>' +
      '<path d="M24 14c-5 7-8 19-7 36" stroke="#000" stroke-width="2" fill="none" opacity=".12"/>' +
      '<path d="M36 27l1.5 4 4 .4-3 2.3 1 3.9-3.5-2.2-3.4 2.2 1-3.9-3-2.3 4-.4z" fill="#fff" opacity=".65"/>' +
      "</svg>"
    );
  }

  function giftSvg() {
    return (
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<rect x="9" y="27" width="46" height="33" rx="2" fill="var(--cw-wish-color,#c8403a)"/>' +
      '<rect x="5" y="20" width="54" height="12" rx="2" fill="var(--cw-wish-color,#c8403a)"/>' +
      '<rect x="28" y="20" width="8" height="40" fill="#f9e5ae"/>' +
      '<rect x="5" y="20" width="54" height="4" fill="#fff" opacity=".23"/>' +
      '<path d="M32 21c-5-11-19-10-19-2 0 5 10 5 19 2zm0 0c5-11 19-10 19-2 0 5-10 5-19 2z" fill="#f9e5ae"/>' +
      '<circle cx="32" cy="20" r="4.5" fill="#eec66b"/>' +
      '<rect x="9" y="50" width="46" height="3" fill="#000" opacity=".12"/>' +
      '<path d="M14 29v25" stroke="#fff" stroke-width="2" opacity=".18"/>' +
      "</svg>"
    );
  }

  function tinyArt(kind, color) {
    var tone = "cw-tone cw-tone--" + validColor(color);
    return '<span class="' + tone + '" style="--cw-wish-color:var(--cw-color-' + validColor(color) + ')">' + (kind === "gift" ? giftSvg() : ornamentSvg()) + "</span>";
  }

  function decorLeftSvg() {
    return (
      '<svg class="cw-decor-art" viewBox="0 0 360 330" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="cwdl-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6554c"/><stop offset="1" stop-color="#8d2429"/></linearGradient>' +
        '<linearGradient id="cwdl-teal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3e8f82"/><stop offset="1" stop-color="#155245"/></linearGradient>' +
        '<linearGradient id="cwdl-cream" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe8b9"/><stop offset="1" stop-color="#cf9d64"/></linearGradient>' +
        '<radialGradient id="cwdl-snow" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b8d6e9"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="180" cy="308" rx="168" ry="24" fill="#081a15" opacity=".35"/>' +
      '<path d="M8 296c44-30 89-42 140-28 22 6 37 17 50 26 56-20 113-18 154 8v26H8z" fill="url(#cwdl-snow)"/>' +
      '<path d="M16 303c61-20 108-15 166 4 52 17 105 17 163-7v22H16z" fill="#8fb6d2" opacity=".5"/>' +
      '<g fill="none" stroke-linecap="round">' +
        '<path d="M22 248c-12-31 11-73 40-82M42 197c-24-2-37-14-42-30M42 197c13-21 28-28 46-28" stroke="#174c37" stroke-width="13"/>' +
        '<path d="M16 239c-9-23 7-52 28-62M37 190c-18-2-27-10-32-23M38 190c10-14 21-20 34-20" stroke="#eaf5fc" stroke-width="4" opacity=".8"/>' +
        '<path d="M340 241c17-29 5-69-21-84M322 199c21-4 33-16 36-30M322 199c-13-18-29-23-44-21" stroke="#174c37" stroke-width="12"/>' +
        '<path d="M337 235c13-20 8-47-8-63M323 190c17-3 25-11 29-22" stroke="#eaf5fc" stroke-width="4" opacity=".75"/>' +
      '</g>' +
      '<g transform="rotate(-11 76 190)">' +
        '<path d="M72 274V140c0-42 15-70 48-70 30 0 44 23 44 48" fill="none" stroke="#f7ead1" stroke-width="25" stroke-linecap="round"/>' +
        '<path d="M72 274V140c0-42 15-70 48-70 30 0 44 23 44 48" fill="none" stroke="#bf3c3d" stroke-width="25" stroke-linecap="round" stroke-dasharray="17 19"/>' +
        '<path d="M61 195V142c0-33 14-57 45-61" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".25"/>' +
      '</g>' +
      '<g>' +
        '<rect x="206" y="163" width="118" height="123" rx="3" fill="url(#cwdl-red)"/>' +
        '<rect x="198" y="155" width="134" height="27" rx="3" fill="#b43a38"/>' +
        '<rect x="198" y="155" width="134" height="7" fill="#fff" opacity=".18"/>' +
        '<rect x="254" y="155" width="22" height="131" fill="#f1c975"/>' +
        '<rect x="254" y="155" width="6" height="131" fill="#fff" opacity=".22"/>' +
        '<path d="M265 156c-21-36-63-23-54 4 6 18 30 10 54-4zm0 0c21-36 63-23 54 4-6 18-30 10-54-4z" fill="#f1c975"/>' +
        '<circle cx="265" cy="156" r="12" fill="#e2b15f"/>' +
        '<path d="M211 193h114M211 275h114" stroke="#000" stroke-width="2" opacity=".1"/>' +
        '<path d="M226 167l1 14M232 178l-6-3" stroke="#fff" stroke-width="2" opacity=".55"/>' +
      '</g>' +
      '<g>' +
        '<rect x="29" y="207" width="107" height="82" rx="3" fill="url(#cwdl-teal)"/>' +
        '<rect x="22" y="198" width="121" height="24" rx="3" fill="#2d776b"/>' +
        '<rect x="22" y="198" width="121" height="6" fill="#fff" opacity=".2"/>' +
        '<rect x="76" y="198" width="14" height="91" fill="#f3d795"/>' +
        '<path d="M83 199c-17-31-54-18-46 4 5 15 25 9 46-4zm0 0c17-31 54-18 46 4-5 15-25 9-46-4z" fill="#f3d795"/>' +
        '<circle cx="83" cy="199" r="9" fill="#e9b966"/>' +
        '<path d="M36 228h98" stroke="#000" stroke-width="2" opacity=".1"/>' +
      '</g>' +
      '<g>' +
        '<rect x="130" y="246" width="109" height="58" rx="3" fill="url(#cwdl-cream)"/>' +
        '<rect x="124" y="238" width="121" height="20" rx="3" fill="#f1cc8b"/>' +
        '<rect x="178" y="238" width="14" height="66" fill="#a63235"/>' +
        '<path d="M185 240c-15-27-47-15-40 4 4 13 22 8 40-4zm0 0c15-27 47-15 40 4-4 13-22 8-40-4z" fill="#a63235"/>' +
      '</g>' +
      '<g fill="#fff">' +
        '<path d="M320 35l5 15 16 1-12 10 4 16-13-9-14 9 4-16-12-10 16-1z" opacity=".9"/>' +
        '<path d="M172 82l3 9 10 1-8 6 3 10-8-6-9 6 3-10-7-6 10-1z" opacity=".6"/>' +
      '</g>' +
      '<circle cx="330" cy="92" r="3" fill="#fff" opacity=".55"/><circle cx="34" cy="100" r="4" fill="#fff" opacity=".35"/><circle cx="180" cy="32" r="2" fill="#fff" opacity=".6"/>' +
      "</svg>"
    );
  }

  function decorRightSvg() {
    return (
      '<svg class="cw-decor-art" viewBox="0 0 360 330" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="cwdr-green" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f7a58"/><stop offset="1" stop-color="#0e4732"/></linearGradient>' +
        '<linearGradient id="cwdr-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6bd6c"/><stop offset="1" stop-color="#a5712e"/></linearGradient>' +
        '<linearGradient id="cwdr-pink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d68186"/><stop offset="1" stop-color="#8c303e"/></linearGradient>' +
        '<radialGradient id="cwdr-snow" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b8d6e9"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="180" cy="308" rx="168" ry="24" fill="#081a15" opacity=".35"/>' +
      '<path d="M8 297c48-27 96-37 145-24 24 7 41 16 51 25 53-21 108-20 148 7v25H8z" fill="url(#cwdr-snow)"/>' +
      '<path d="M20 305c48-20 105-14 160 3 48 15 101 13 160-1v23H20z" fill="#8fb6d2" opacity=".5"/>' +
      '<g fill="none" stroke-linecap="round">' +
        '<path d="M332 242c20-29 8-69-19-86M314 198c19-4 31-16 34-30M314 198c-12-17-27-23-41-22" stroke="#174c37" stroke-width="12"/>' +
        '<path d="M329 236c15-20 9-48-8-62M314 190c17-4 25-12 29-23" stroke="#eaf5fc" stroke-width="4" opacity=".75"/>' +
        '<path d="M36 238c-16-27-5-62 20-76M52 197c-19-3-30-13-35-26M52 197c12-16 27-21 40-20" stroke="#154c37" stroke-width="11"/>' +
        '<path d="M39 234c-13-18-7-43 8-57M53 190c-16-3-23-11-27-21" stroke="#eaf5fc" stroke-width="4" opacity=".72"/>' +
      '</g>' +
      '<g transform="rotate(12 292 195)">' +
        '<path d="M292 279V144c0-42-16-69-49-69-30 0-43 24-43 49" fill="none" stroke="#f7ead1" stroke-width="25" stroke-linecap="round"/>' +
        '<path d="M292 279V144c0-42-16-69-49-69-30 0-43 24-43 49" fill="none" stroke="#b83b3e" stroke-width="25" stroke-linecap="round" stroke-dasharray="17 19"/>' +
        '<path d="M304 192V145c0-32-14-56-45-60" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".25"/>' +
      '</g>' +
      '<g>' +
        '<rect x="207" y="167" width="118" height="120" rx="3" fill="url(#cwdr-green)"/>' +
        '<rect x="199" y="158" width="134" height="27" rx="3" fill="#246249"/>' +
        '<rect x="199" y="158" width="134" height="7" fill="#fff" opacity=".18"/>' +
        '<rect x="255" y="158" width="22" height="129" fill="#d64542"/>' +
        '<rect x="255" y="158" width="6" height="129" fill="#fff" opacity=".22"/>' +
        '<path d="M266 159c-21-36-61-23-53 4 6 18 30 10 53-4zm0 0c21-36 61-23 53 4-6 18-30 10-53-4z" fill="#d64542"/>' +
        '<circle cx="266" cy="159" r="12" fill="#b73035"/>' +
        '<path d="M212 197h110M212 276h110" stroke="#000" stroke-width="2" opacity=".1"/>' +
        '<path d="M225 172l1 13M231 182l-6-3" stroke="#fff" stroke-width="2" opacity=".5"/>' +
      '</g>' +
      '<g>' +
        '<rect x="48" y="210" width="111" height="78" rx="3" fill="url(#cwdr-gold)"/>' +
        '<rect x="40" y="200" width="127" height="24" rx="3" fill="#c59245"/>' +
        '<rect x="40" y="200" width="127" height="6" fill="#fff" opacity=".22"/>' +
        '<rect x="97" y="200" width="14" height="88" fill="#356c63"/>' +
        '<path d="M104 202c-16-29-51-17-43 4 4 14 24 8 43-4zm0 0c16-29 51-17 43 4-4 14-24 8-43-4z" fill="#356c63"/>' +
        '<circle cx="104" cy="201" r="9" fill="#2b5c54"/>' +
        '<path d="M116 229h40M116 268h40" stroke="#7a4e22" stroke-width="2" opacity=".55"/>' +
      '</g>' +
      '<g>' +
        '<rect x="118" y="250" width="110" height="54" rx="3" fill="url(#cwdr-pink)"/>' +
        '<rect x="111" y="241" width="124" height="21" rx="3" fill="#c7656d"/>' +
        '<rect x="168" y="241" width="14" height="63" fill="#f8e4b0"/>' +
        '<path d="M175 243c-15-27-47-15-40 4 4 13 22 8 40-4zm0 0c15-27 47-15 40 4-4 13-22 8-40-4z" fill="#f8e4b0"/>' +
      '</g>' +
      '<g transform="translate(19 236) rotate(-8 42 43)">' +
        '<circle cx="42" cy="26" r="22" fill="#bd7741"/><circle cx="42" cy="26" r="17" fill="#d5975e" opacity=".55"/>' +
        '<rect x="20" y="48" width="44" height="46" rx="17" fill="#bd7741"/>' +
        '<path d="M10 70h20M55 70h20" stroke="#bd7741" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M21 96l-9 20M64 96l9 20" stroke="#bd7741" stroke-width="12" stroke-linecap="round"/>' +
        '<circle cx="34" cy="25" r="3.4" fill="#3a2019"/><circle cx="51" cy="25" r="3.4" fill="#3a2019"/>' +
        '<path d="M33 35c6 5 12 5 18 0" stroke="#3a2019" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M42 55v10M42 65l-7 5M42 65l7 5" stroke="#f3d08f" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="42" cy="61" r="3" fill="#b3373b"/>' +
      '</g>' +
      '<g>' +
        '<path d="M218 314c-24-22-45-26-62-12 18 7 39 10 62 12zm0 0c23-22 44-26 61-12-18 7-38 10-61 12z" fill="#2b6d3a"/>' +
        '<circle cx="203" cy="310" r="7" fill="#c63e3e"/><circle cx="231" cy="308" r="6" fill="#c63e3e"/><circle cx="216" cy="318" r="5" fill="#c63e3e"/>' +
      '</g>' +
      '<g fill="#fff">' +
        '<path d="M40 38l5 15 16 1-12 10 4 16-13-9-14 9 4-16-12-10 16-1z" opacity=".85"/>' +
        '<path d="M180 78l3 9 10 1-8 6 3 10-8-6-9 6 3-10-7-6 10-1z" opacity=".5"/>' +
      '</g>' +
      '<circle cx="320" cy="95" r="4" fill="#fff" opacity=".4"/><circle cx="23" cy="108" r="3" fill="#fff" opacity=".6"/><circle cx="185" cy="27" r="2" fill="#fff" opacity=".55"/>' +
      "</svg>"
    );
  }

  function baseSvg() {
    var body = "M18 24 C18 51 126 56 260 56 C394 56 502 51 502 24 C499 74 497 119 494 150 C490 166 392 173 260 173 C128 173 30 166 26 150 C23 119 21 74 18 24 Z";
    var plinth = "M12 151 C12 167 124 176 260 176 C396 176 508 167 508 151 L502 191 C498 209 390 223 260 223 C130 223 22 209 18 191 Z";
    return (
      '<svg class="cw-base-art" viewBox="0 0 520 224" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="cwbase-side" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#ad7546"/><stop offset=".22" stop-color="#8f5a31"/>' +
          '<stop offset=".56" stop-color="#6d3e22"/><stop offset=".83" stop-color="#4e2c19"/>' +
          '<stop offset="1" stop-color="#2a160d"/>' +
        '</linearGradient>' +
        '<linearGradient id="cwbase-rim" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#ffedc0"/><stop offset=".45" stop-color="#d39c5a"/>' +
          '<stop offset="1" stop-color="#6c3e21"/>' +
        '</linearGradient>' +
        '<linearGradient id="cwbase-left" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#ffdc9e" stop-opacity=".32"/><stop offset="1" stop-color="#ffdc9e" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="cwbase-right" x1="1" y1="0" x2="0" y2="0">' +
          '<stop offset="0" stop-color="#170a05" stop-opacity=".48"/><stop offset="1" stop-color="#170a05" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<radialGradient id="cwbase-topglow" cx="50%" cy="0%" r="72%">' +
          '<stop offset="0" stop-color="#ffd79e" stop-opacity=".2"/><stop offset=".72" stop-color="#ffd79e" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="cwbase-plinth-top" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#bb834f"/><stop offset=".52" stop-color="#966134"/>' +
          '<stop offset="1" stop-color="#6a4024"/>' +
        '</linearGradient>' +
        '<linearGradient id="cwbase-plinth-front" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#84502d"/><stop offset=".2" stop-color="#6d4024"/>' +
          '<stop offset=".72" stop-color="#4a2a18"/><stop offset="1" stop-color="#29150d"/>' +
        '</linearGradient>' +
        '<linearGradient id="cwbase-plinth-highlight" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#ffe2ad" stop-opacity=".34"/><stop offset=".22" stop-color="#ffe2ad" stop-opacity=".06"/>' +
          '<stop offset=".72" stop-color="#120703" stop-opacity="0"/><stop offset="1" stop-color="#120703" stop-opacity=".4"/>' +
        '</linearGradient>' +
        '<clipPath id="cwbase-clip"><path d="' + body + '"/></clipPath>' +
        '<clipPath id="cwbase-plinth-clip"><path d="' + plinth + '"/></clipPath>' +
        '<filter id="cwbase-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '</defs>' +
      '<ellipse cx="260" cy="219" rx="250" ry="10" fill="#050302" opacity=".56" filter="url(#cwbase-blur)"/>' +
      '<ellipse cx="260" cy="151" rx="248" ry="22" fill="url(#cwbase-plinth-top)"/>' +
      '<ellipse cx="260" cy="151" rx="248" ry="22" fill="none" stroke="rgba(255,223,171,.28)" stroke-width="1.4"/>' +
      '<path d="' + body + '" fill="url(#cwbase-side)"/>' +
      '<g clip-path="url(#cwbase-clip)">' +
        '<rect x="18" y="24" width="484" height="140" fill="url(#cwbase-topglow)"/>' +
        '<rect x="18" y="24" width="190" height="140" fill="url(#cwbase-left)"/>' +
        '<rect x="330" y="24" width="172" height="140" fill="url(#cwbase-right)"/>' +
        '<g fill="none" stroke-linecap="round">' +
          '<path d="M28 73 C120 90 191 94 302 92 C390 90 455 82 495 64" stroke="#ffda9e" stroke-width="1.6" opacity=".17"/>' +
          '<path d="M24 87 C119 103 194 108 298 107 C386 106 455 96 497 80" stroke="#2a140a" stroke-width="2.2" opacity=".32"/>' +
          '<path d="M29 102 C122 120 217 126 327 122 C407 120 463 110 493 98" stroke="#e8ad69" stroke-width="1.5" opacity=".2"/>' +
          '<path d="M35 120 C122 137 219 143 323 140 C406 138 459 130 489 116" stroke="#2b150b" stroke-width="2" opacity=".28"/>' +
          '<path d="M50 136 C131 149 211 153 293 152 C377 151 441 146 477 135" stroke="#d99a58" stroke-width="1.4" opacity=".16"/>' +
          '<path d="M107 73 C112 93 113 112 108 137" stroke="#3c1e0e" stroke-width="2.4" opacity=".18"/>' +
          '<path d="M388 72 C383 96 384 118 392 142" stroke="#ffd699" stroke-width="1.5" opacity=".16"/>' +
        '</g>' +
        '<g fill="none" stroke="#3a1c0d" opacity=".22">' +
          '<ellipse cx="164" cy="108" rx="20" ry="8"/><ellipse cx="164" cy="108" rx="9" ry="3.5"/>' +
          '<ellipse cx="362" cy="122" rx="25" ry="9"/><ellipse cx="362" cy="122" rx="11" ry="4"/>' +
        '</g>' +
        '<path d="M20 25 C22 50 127 56 260 56 C393 56 498 50 500 25" fill="none" stroke="#1d0d07" stroke-width="7" opacity=".55" filter="url(#cwbase-blur)"/>' +
      '</g>' +
      '<path d="' + body + '" fill="none" stroke="#231109" stroke-width="2" opacity=".5"/>' +
      '<path d="M18 24 C18 51 126 56 260 56 C394 56 502 51 502 24" fill="none" stroke="url(#cwbase-rim)" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M26 28 C27 46 130 51 260 51 C390 51 493 46 494 28" fill="none" stroke="rgba(255,244,214,.38)" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M75 57 C92 84 83 112 100 136" fill="none" stroke="rgba(255,232,188,.14)" stroke-width="7" stroke-linecap="round" filter="url(#cwbase-blur)"/>' +
      '<path d="' + plinth + '" fill="url(#cwbase-plinth-front)"/>' +
      '<g clip-path="url(#cwbase-plinth-clip)">' +
        '<rect x="24" y="149" width="472" height="75" fill="url(#cwbase-plinth-highlight)"/>' +
        '<g fill="none" stroke-linecap="round">' +
          '<path d="M34 167 C132 181 212 184 292 184 C386 184 452 177 488 161" stroke="#ffd59b" stroke-width="1.6" opacity=".18"/>' +
          '<path d="M30 181 C132 195 215 198 296 198 C390 198 455 191 491 176" stroke="#1e0c06" stroke-width="2.2" opacity=".4"/>' +
          '<path d="M45 198 C134 208 218 211 292 211 C376 211 440 204 478 192" stroke="#df9f5a" stroke-width="1.4" opacity=".16"/>' +
        '</g>' +
        '<path d="M62 184 C150 194 238 197 318 196 C391 196 443 190 480 178" fill="none" stroke="rgba(255,220,163,.2)" stroke-width="1"/>' +
      '</g>' +
      '<path d="' + plinth + '" fill="none" stroke="#231109" stroke-width="2.2" opacity=".55"/>' +
      '<path d="M12 151 C12 167 124 176 260 176 C396 176 508 167 508 151" fill="none" stroke="rgba(255,231,189,.22)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M26 192 C102 209 187 217 260 217 C333 217 418 209 494 192" fill="none" stroke="rgba(255,213,155,.16)" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function shellHtml() {
    return (
      '<div class="cw-shell">' +
        '<header class="cw-hero">' +
          '<h1 class="cw-hero-title">Merry Christmas</h1>' +
          '<p class="cw-hero-year">2026</p>' +
        '</header>' +
        '<section class="cw-stage" aria-label="Pixel Christmas snow globe">' +
          '<div class="cw-decor cw-decor--left" aria-hidden="true">' + decorLeftSvg() + '</div>' +
          '<div class="cw-decor cw-decor--right" aria-hidden="true">' + decorRightSvg() + '</div>' +
          '<div class="cw-globe-wrap">' +
            '<div class="cw-dome" id="cw-dome">' +
              '<canvas id="cw-scene" class="cw-scene" width="600" height="600" role="img"></canvas>' +
              '<div id="cw-sprites" class="cw-sprites" aria-hidden="true"></div>' +
              '<div id="cw-snowflakes" class="cw-snowflakes" aria-hidden="true"></div>' +
              '<div id="cw-ornaments" class="cw-ornaments"></div>' +
              '<div id="cw-gifts" class="cw-gifts"></div>' +
              '<div class="cw-glass" aria-hidden="true"><i class="cw-glass-keylight"></i><i class="cw-glass-softbox"></i><i class="cw-glass-rim"></i><i class="cw-glass-bounce"></i><i class="cw-glass-edge"></i></div>' +
            '</div>' +
            '<div class="cw-base">' +
              baseSvg() +
              '<div class="cw-base-engraving" aria-hidden="true"><span>ALIST · 2026 圣诞许愿存档</span></div>' +
            '</div>' +
            '<div class="cw-snow-ledge" aria-hidden="true"></div>' +
          '</div>' +
        '</section>' +
        '<div class="cw-under-globe">' +
          '<div class="cw-preview-wrap"><span class="cw-preview-spark" aria-hidden="true">✦</span><p id="cw-preview" class="cw-preview"></p></div>' +
          '<div class="cw-under-actions"><span id="cw-count" class="cw-count"></span><button id="cw-view-all" class="cw-text-btn" type="button"></button></div>' +
        '</div>' +
        '<section class="cw-wishdesk" id="cw-wishdesk" aria-labelledby="cw-desk-title">' +
          '<div class="cw-book">' +
            '<div class="cw-book-page cw-book-page--left">' +
              '<p class="cw-page-kicker" data-cw-i18n="deskKicker"></p>' +
              '<h2 id="cw-desk-title" class="cw-page-title" data-cw-i18n="deskTitle"></h2>' +
              '<p class="cw-desk-lead" data-cw-i18n="deskLead"></p>' +
              '<div class="cw-picker-block">' +
                '<p class="cw-picker-label" data-cw-i18n="kindLabel"></p>' +
                '<div class="cw-kind-row" role="group">' +
                  '<button type="button" class="cw-kind-option" data-cw-kind="ornament" aria-pressed="true"><span class="cw-kind-art" id="cw-kind-art-ornament"></span><span class="cw-kind-copy"><strong data-cw-i18n="ornament"></strong><small data-cw-i18n="kindOrnHint"></small></span></button>' +
                  '<button type="button" class="cw-kind-option" data-cw-kind="gift" aria-pressed="false"><span class="cw-kind-art" id="cw-kind-art-gift"></span><span class="cw-kind-copy"><strong data-cw-i18n="gift"></strong><small data-cw-i18n="kindGiftHint"></small></span></button>' +
                '</div>' +
              '</div>' +
              '<div class="cw-picker-block">' +
                '<p class="cw-picker-label" data-cw-i18n="colorLabel"></p>' +
                '<div id="cw-palette" class="cw-palette" role="group"></div>' +
                '<p id="cw-color-name" class="cw-color-name"></p>' +
              '</div>' +
              '<div id="cw-live-preview" class="cw-live-preview"></div>' +
              '<p class="cw-warning"><span class="cw-warning-mark" aria-hidden="true">!</span><span data-cw-i18n="warning"></span></p>' +
              '<p class="cw-desk-foot" data-cw-i18n="writerFoot"></p>' +
            '</div>' +
            '<div class="cw-book-page cw-book-page--right">' +
              '<form id="cw-form" class="cw-form" novalidate>' +
                '<label class="cw-field-label" for="cw-text" data-cw-i18n="fieldLabel"></label>' +
                '<textarea id="cw-text" class="cw-text" rows="4" maxlength="120" autocomplete="off" spellcheck="true"></textarea>' +
                '<div class="cw-text-foot"><span id="cw-error" class="cw-error" role="alert" hidden></span><span id="cw-char-count" class="cw-char-count"></span></div>' +
                '<div class="cw-upload">' +
                  '<div class="cw-upload-controls">' +
                    '<input type="file" id="cw-image-input" accept="image/png,image/jpeg,image/webp" hidden>' +
                    '<button type="button" id="cw-image-pick" class="cw-upload-btn" data-cw-i18n="imagePick"></button>' +
                    '<button type="button" id="cw-image-clear" class="cw-upload-clear" data-cw-i18n="imageRemove" hidden></button>' +
                  '</div>' +
                  '<p class="cw-upload-hint" data-cw-i18n="imageHint"></p>' +
                  '<div id="cw-image-preview" class="cw-image-preview" hidden><img id="cw-image-thumb" alt=""><span id="cw-image-meta" class="cw-image-meta"></span></div>' +
                '</div>' +
                '<div id="cw-auth" class="cw-auth"></div>' +
                '<div class="cw-form-actions">' +
                  '<button id="cw-submit" class="cw-btn cw-btn--primary cw-submit" type="submit"></button>' +
                  '<span class="cw-draft-hint" data-cw-i18n="draftHint"></span>' +
                '</div>' +
              '</form>' +
              '<div id="cw-closed" class="cw-closed" hidden><span class="cw-closed-mark" aria-hidden="true">✦</span><h3 data-cw-i18n="closedTitle"></h3><p data-cw-i18n="closedBody"></p></div>' +
            '</div>' +
            '<div class="cw-book-spine" aria-hidden="true"></div>' +
          '</div>' +
        '</section>' +
        '<section class="cw-news" aria-labelledby="cw-news-title">' +
          '<div class="cw-section-head">' +
            '<div><p class="cw-section-kicker" data-cw-i18n="newsKicker"></p><h2 id="cw-news-title" class="cw-section-title" data-cw-i18n="newsTitle"></h2></div>' +
            '<p class="cw-section-lead" data-cw-i18n="newsLead"></p>' +
          '</div>' +
          '<div id="cw-news-grid" class="cw-news-grid"></div>' +
          '<p class="cw-news-source" data-cw-i18n="newsSource"></p>' +
        '</section>' +
        '<section class="cw-archive-note" aria-labelledby="cw-archive-title">' +
          '<div class="cw-archive-copy">' +
            '<p class="cw-section-kicker" data-cw-i18n="archiveKicker"></p>' +
            '<h2 id="cw-archive-title" class="cw-archive-title" data-cw-i18n="archiveTitle"></h2>' +
            '<p class="cw-archive-body" data-cw-i18n="archiveBody"></p>' +
            '<p id="cw-archive-status" class="cw-archive-status"></p>' +
            '<div class="cw-archive-links">' +
              '<a href="/festivals/christmas/" class="cw-archive-link" data-cw-i18n="archiveHub"></a>' +
              '<a href="/2026/12/24/christmas-wish-archive/" class="cw-archive-link" data-cw-i18n="articleLink"></a>' +
              '<a href="/library/" class="cw-archive-link" data-cw-i18n="musicLink"></a>' +
            '</div>' +
          '</div>' +
          '<div class="cw-archive-seal" aria-hidden="true"><span>2026</span><small>ALIST</small></div>' +
        '</section>' +
        '<footer class="cw-foot">' +
          '<p class="cw-foot-mark" data-cw-i18n="pageFoot"></p>' +
          '<nav class="cw-foot-links">' +
            '<a href="/" data-cw-i18n="homeLink"></a>' +
            '<a href="/festivals/christmas/" data-cw-i18n="footerArchive"></a>' +
            '<a href="/library/" data-cw-i18n="footerMusic"></a>' +
            '<a href="/about/" data-cw-i18n="footerAbout"></a>' +
          '</nav>' +
        '</footer>' +
      '</div>' +
      '<dialog id="cw-wish-dialog" class="cw-dialog cw-dialog--wish" aria-labelledby="cw-dialog-text">' +
        '<div class="cw-dialog-card">' +
          '<button type="button" class="cw-dialog-close" data-cw-close>×</button>' +
          '<div class="cw-dialog-ribbon" aria-hidden="true"></div>' +
          '<div class="cw-dialog-top">' +
            '<div id="cw-dialog-art" class="cw-dialog-art"></div>' +
            '<div class="cw-dialog-meta"><p class="cw-dialog-kicker" data-cw-i18n="dialogKicker"></p><p id="cw-dialog-badge" class="cw-dialog-badge"></p><p id="cw-dialog-time" class="cw-dialog-time"></p></div>' +
          '</div>' +
          '<p id="cw-dialog-text" class="cw-dialog-text"></p>' +
          '<div id="cw-dialog-image-wrap" class="cw-dialog-image-wrap" hidden><a id="cw-dialog-image-link" target="_blank" rel="noopener noreferrer"><img id="cw-dialog-image" alt=""></a><span data-cw-i18n="dialogOpenImage"></span></div>' +
          '<div id="cw-reply-view" class="cw-reply" hidden>' +
            '<div class="cw-reply-head"><span class="cw-reply-label" data-cw-i18n="replyLabel"></span><time id="cw-reply-time" class="cw-reply-time"></time></div>' +
            '<p id="cw-reply-text" class="cw-reply-text"></p>' +
          '</div>' +
          '<form id="cw-reply-form" class="cw-reply-form" hidden>' +
            '<label for="cw-reply-input" class="cw-reply-label" data-cw-i18n="replyLabel"></label>' +
            '<textarea id="cw-reply-input" class="cw-reply-input" maxlength="120" rows="2"></textarea>' +
            '<div class="cw-reply-actions">' +
              '<span id="cw-reply-error" class="cw-reply-error" role="alert" hidden></span>' +
              '<button type="submit" id="cw-reply-save" class="cw-btn cw-btn--small cw-btn--paper"></button>' +
              '<button type="button" id="cw-reply-delete" class="cw-btn cw-btn--small cw-btn--danger" hidden></button>' +
            '</div>' +
          '</form>' +
          '<div class="cw-dialog-bottom">' +
            '<div id="cw-dialog-author" class="cw-author"></div>' +
            '<div class="cw-dialog-actions">' +
              '<button type="button" id="cw-share" class="cw-btn cw-btn--small cw-btn--paper"></button>' +
              '<button type="button" id="cw-delete" class="cw-btn cw-btn--small cw-btn--danger" hidden></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</dialog>' +
      '<dialog id="cw-list-dialog" class="cw-dialog cw-dialog--list" aria-labelledby="cw-list-title">' +
        '<div class="cw-dialog-card">' +
          '<button type="button" class="cw-dialog-close" data-cw-close>×</button>' +
          '<p class="cw-dialog-kicker" data-cw-i18n="listKicker"></p>' +
          '<h2 id="cw-list-title" class="cw-list-title"></h2>' +
          '<p id="cw-list-sub" class="cw-list-sub"></p>' +
          '<div id="cw-list-items" class="cw-list-items"></div>' +
        '</div>' +
      '</dialog>' +
      '<div id="cw-toast" class="cw-toast" role="status" aria-live="polite"></div>'
    );
  }

  function cacheEls() {
    els.scene = document.getElementById("cw-scene");
    els.snowflakes = document.getElementById("cw-snowflakes");
    els.ornaments = document.getElementById("cw-ornaments");
    els.gifts = document.getElementById("cw-gifts");
    els.preview = document.getElementById("cw-preview");
    els.count = document.getElementById("cw-count");
    els.viewAll = document.getElementById("cw-view-all");
    els.textarea = document.getElementById("cw-text");
    els.error = document.getElementById("cw-error");
    els.charCount = document.getElementById("cw-char-count");
    els.form = document.getElementById("cw-form");
    els.submit = document.getElementById("cw-submit");
    els.auth = document.getElementById("cw-auth");
    els.closed = document.getElementById("cw-closed");
    els.palette = document.getElementById("cw-palette");
    els.colorName = document.getElementById("cw-color-name");
    els.kindOptions = root.querySelectorAll(".cw-kind-option");
    els.livePreview = document.getElementById("cw-live-preview");
    els.imageInput = document.getElementById("cw-image-input");
    els.imagePick = document.getElementById("cw-image-pick");
    els.imageClear = document.getElementById("cw-image-clear");
    els.imagePreview = document.getElementById("cw-image-preview");
    els.imageThumb = document.getElementById("cw-image-thumb");
    els.imageMeta = document.getElementById("cw-image-meta");
    els.toast = document.getElementById("cw-toast");
    els.newsGrid = document.getElementById("cw-news-grid");
    els.archiveStatus = document.getElementById("cw-archive-status");
    els.wishDialog = document.getElementById("cw-wish-dialog");
    els.listDialog = document.getElementById("cw-list-dialog");
    els.dialogArt = document.getElementById("cw-dialog-art");
    els.dialogBadge = document.getElementById("cw-dialog-badge");
    els.dialogTime = document.getElementById("cw-dialog-time");
    els.dialogText = document.getElementById("cw-dialog-text");
    els.dialogImageWrap = document.getElementById("cw-dialog-image-wrap");
    els.dialogImageLink = document.getElementById("cw-dialog-image-link");
    els.dialogImage = document.getElementById("cw-dialog-image");
    els.dialogAuthor = document.getElementById("cw-dialog-author");
    els.replyView = document.getElementById("cw-reply-view");
    els.replyText = document.getElementById("cw-reply-text");
    els.replyTime = document.getElementById("cw-reply-time");
    els.replyForm = document.getElementById("cw-reply-form");
    els.replyInput = document.getElementById("cw-reply-input");
    els.replySave = document.getElementById("cw-reply-save");
    els.replyDelete = document.getElementById("cw-reply-delete");
    els.replyError = document.getElementById("cw-reply-error");
    els.share = document.getElementById("cw-share");
    els.delete = document.getElementById("cw-delete");
    els.listTitle = document.getElementById("cw-list-title");
    els.listSub = document.getElementById("cw-list-sub");
    els.listItems = document.getElementById("cw-list-items");
  }
  var loader = document.getElementById("cw-loader");
  var loaderBar = document.getElementById("cw-loader-bar");
  var loaderBarWrap = document.getElementById("cw-loader-bar-wrap");
  var loaderStep = document.getElementById("cw-loader-step");

  function setLoader(percent, key) {
    if (!loader) return;
    if (loaderBar) loaderBar.style.width = Math.max(0, Math.min(100, percent)) + "%";
    if (loaderBarWrap) loaderBarWrap.setAttribute("aria-valuenow", String(Math.round(percent)));
    if (loaderStep && key) loaderStep.textContent = t(key);
  }

  function hideLoader() {
    if (!loader) return;
    loader.classList.add("is-done");
    loader.setAttribute("aria-hidden", "true");
    setTimeout(function () {
      if (loader) loader.hidden = true;
    }, 720);
  }

  function waitForDefaultLoader() {
    return new Promise(function (resolve) {
      var globalLoader = document.getElementById("alist-loader");
      if (!globalLoader || !document.body.contains(globalLoader) || globalLoader.classList.contains("is-hidden")) {
        setTimeout(resolve, 0);
        return;
      }
      var settled = false;
      var observer = null;
      var failsafe = 0;
      function finish(delay) {
        if (settled) return;
        var complete = function () {
          if (settled) return;
          settled = true;
          if (observer) observer.disconnect();
          clearTimeout(failsafe);
          resolve();
        };
        if (delay) setTimeout(complete, delay);
        else complete();
      }
      observer = new MutationObserver(function () {
        if (!document.body.contains(globalLoader)) finish(0);
        else if (globalLoader.classList.contains("is-hidden")) finish(0);
      });
      observer.observe(document.body, { childList: true });
      observer.observe(globalLoader, { attributes: true, attributeFilter: ["class", "hidden", "style"] });
      failsafe = setTimeout(function () { finish(0); }, 5000);
      if (globalLoader.classList.contains("is-hidden")) finish(0);
    });
  }

  var initialLoad = {
    fontsDone: false,
    dataDone: false,
    handoff: false,
    shown: false,
    closed: false
  };

  function updateInitialLoader() {
    if (!initialLoad.shown || initialLoad.closed) return;
    var percent = 20 + (initialLoad.fontsDone ? 25 : 0) + (initialLoad.dataDone ? 55 : 0);
    var key = !initialLoad.fontsDone ? "loaderFonts" : !initialLoad.dataDone ? "loaderWishes" : "loaderReady";
    setLoader(percent, key);
    if (initialLoad.fontsDone && initialLoad.dataDone) {
      initialLoad.closed = true;
      setLoader(100, "loaderReady");
      hideLoader();
    }
  }

  function markInitialTask(name) {
    initialLoad[name] = true;
    updateInitialLoader();
  }

  function showInitialLoaderIfNeeded() {
    initialLoad.handoff = true;
    if (initialLoad.fontsDone && initialLoad.dataDone) return;
    if (!loader) return;
    loader.hidden = false;
    loader.classList.remove("is-done");
    loader.setAttribute("aria-hidden", "false");
    initialLoad.shown = true;
    updateInitialLoader();
  }

  function readDraft() {
    try {
      var draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      return draft && typeof draft === "object" ? draft : null;
    } catch (error) {
      return null;
    }
  }

  function saveDraft() {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
        text: (els.textarea.value || "").slice(0, 240),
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

  function readDeleteTokens() {
    try {
      var parsed = JSON.parse(localStorage.getItem(DELETE_TOKENS_KEY) || "{}");
      deleteTokens = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      deleteTokens = {};
    }
  }

  function writeDeleteTokens() {
    try { localStorage.setItem(DELETE_TOKENS_KEY, JSON.stringify(deleteTokens)); } catch (error) {}
  }

  function saveDeleteToken(id, token) {
    if (!id || typeof token !== "string" || !token) return;
    deleteTokens[id] = token;
    writeDeleteTokens();
  }

  function pruneDeleteTokens() {
    var changed = false;
    var ids = {};
    state.wishes.forEach(function (wish) { ids[wish.id] = true; });
    Object.keys(deleteTokens).forEach(function (id) {
      if (!ids[id]) {
        delete deleteTokens[id];
        changed = true;
      }
    });
    if (changed) writeDeleteTokens();
  }

  function canDeleteWish(wish) {
    return Boolean(wish && (wish.canDelete || deleteTokens[wish.id]));
  }

  function displayName(wish) {
    if (!wish || wish.anonymous) return t("anonymousShort");
    var author = wish.author || {};
    return author.name || author.login || t("anonymousShort");
  }

  function authorLine(wish) {
    if (!wish || wish.anonymous) return t("anonymousAuthor");
    return t("author", { name: displayName(wish) });
  }

  function sortedWishes() {
    return state.wishes.slice().sort(function (a, b) {
      var at = Date.parse(a.createdAt) || 0;
      var bt = Date.parse(b.createdAt) || 0;
      if (at !== bt) return at - bt;
      return String(a.id).localeCompare(String(b.id));
    });
  }

  function isGift(wish) {
    return Boolean(wish && wish.kind === "gift");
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
    els.preview.textContent = t("previewLabel", {
      kind: t(isGift(wish) ? "gift" : "ornament"),
      text: wish.text,
      author: authorLine(wish)
    });
    els.preview.classList.add("is-active");
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 3400);
  }

  function setError(message) {
    els.error.textContent = message || "";
    els.error.hidden = !message;
  }

  function updateCharCount() {
    var value = els.textarea.value || "";
    els.charCount.textContent = t("charCount", { n: Array.from(value).length });
  }

  function updateArchiveStatus() {
    if (!els.archiveStatus) return;
    if (state.loading) {
      els.archiveStatus.textContent = t("archiveLoading");
      els.archiveStatus.classList.remove("is-closed");
    } else if (!state.apiReady) {
      els.archiveStatus.textContent = t("offline");
      els.archiveStatus.classList.remove("is-closed");
    } else {
      els.archiveStatus.textContent = state.accepting ? t("archiveOpen") : t("archiveClosed");
      els.archiveStatus.classList.toggle("is-closed", !state.accepting);
    }
  }

  function applyStaticText() {
    root.dataset.cwLang = langName();
    var nodes = root.querySelectorAll("[data-cw-i18n]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute("data-cw-i18n"));
    els.textarea.placeholder = t("placeholder");
    els.textarea.setAttribute("aria-label", t("fieldLabel"));
    els.replyInput.placeholder = t("replyPlaceholder");
    els.replyInput.setAttribute("aria-label", t("replyPlaceholder"));
    els.scene.setAttribute("aria-label", t("sceneAria"));
    els.submit.setAttribute("aria-label", "");
    els.viewAll.textContent = t("viewAll");
    var closeButtons = root.querySelectorAll("[data-cw-close]");
    for (var j = 0; j < closeButtons.length; j++) closeButtons[j].setAttribute("aria-label", t("dialogClose"));
    document.title = t("pageTitle") + " · ALIST";
    updateCharCount();
    updateArchiveStatus();
    setPreview(state.previewId ? state.wishes.find(function (wish) { return wish.id === state.previewId; }) : null);
  }

  function renderNews() {
    if (!els.newsGrid) return;
    els.newsGrid.innerHTML = "";
    NEWS.forEach(function (item, index) {
      var lang = langName();
      var card = el("a", "cw-news-card cw-news-card--" + item.id);
      card.href = item.href[lang] || item.href.zh;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      var media = el("div", "cw-news-media");
      var img = el("img");
      img.src = item.image;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 1280;
      img.height = 720;
      media.appendChild(img);
      media.appendChild(el("span", "cw-news-number", String(index + 1).padStart(2, "0")));
      card.appendChild(media);
      var body = el("div", "cw-news-body");
      body.appendChild(el("p", "cw-news-meta", item.meta[lang] || item.meta.zh));
      body.appendChild(el("h3", "cw-news-title", item.title[lang] || item.title.zh));
      body.appendChild(el("p", "cw-news-copy", item.body[lang] || item.body.zh));
      body.appendChild(el("span", "cw-news-link", t("newsRead") + " ↗"));
      card.appendChild(body);
      els.newsGrid.appendChild(card);
    });
  }

  function buildPalette() {
    els.palette.innerHTML = "";
    WISH_COLORS.forEach(function (color) {
      var button = el("button", "cw-swatch");
      button.type = "button";
      button.dataset.cwColor = color;
      button.style.setProperty("--cw-swatch", "var(--cw-color-" + color + ")");
      var dot = el("span", "cw-swatch-dot");
      dot.setAttribute("aria-hidden", "true");
      var label = el("span", "cw-swatch-label", colorName(color));
      button.appendChild(dot);
      button.appendChild(label);
      els.palette.appendChild(button);
    });
  }

  function updatePicker() {
    for (var i = 0; i < els.kindOptions.length; i++) {
      var option = els.kindOptions[i];
      var active = option.getAttribute("data-cw-kind") === state.kind;
      option.classList.toggle("is-selected", active);
      option.setAttribute("aria-pressed", active ? "true" : "false");
    }
    var artO = document.getElementById("cw-kind-art-ornament");
    var artG = document.getElementById("cw-kind-art-gift");
    if (artO) artO.innerHTML = tinyArt("ornament", state.color);
    if (artG) artG.innerHTML = tinyArt("gift", state.color);
    var swatches = els.palette.querySelectorAll("[data-cw-color]");
    for (var j = 0; j < swatches.length; j++) {
      var chosen = swatches[j].getAttribute("data-cw-color") === state.color;
      swatches[j].classList.toggle("is-selected", chosen);
      swatches[j].setAttribute("aria-pressed", chosen ? "true" : "false");
      var swatchLabel = swatches[j].querySelector(".cw-swatch-label");
      if (swatchLabel) swatchLabel.textContent = colorName(swatches[j].getAttribute("data-cw-color"));
    }
    els.colorName.textContent = colorName(state.color);
    els.palette.setAttribute("aria-label", t("colorLabel"));
    els.livePreview.innerHTML =
      '<span class="cw-live-art cw-tone cw-tone--' + state.color + '" style="--cw-wish-color:var(--cw-color-' + state.color + ')">' +
      (state.kind === "gift" ? giftSvg() : ornamentSvg()) +
      '</span><span class="cw-live-copy"><span class="cw-live-kicker"></span><strong></strong></span>';
    els.livePreview.querySelector(".cw-live-kicker").textContent = t("livePreview", { kind: t(state.kind), color: colorName(state.color) });
    els.livePreview.querySelector("strong").textContent = !state.user
      ? t("postingAsGuest")
      : (state.anonymous ? t("postingAsAnon") : t("postingAsName", { name: state.user.name || state.user.login }));
  }

  function renderAuth() {
    if (!els.auth) return;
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
      var card = el("div", "cw-user-card");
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
      if (state.user.isOwner) meta.appendChild(el("span", "cw-owner-badge", t("ownerBadge")));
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
      var toggle = el("label", "cw-anon-toggle");
      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "cw-anon";
      checkbox.checked = Boolean(state.anonymous);
      toggle.appendChild(checkbox);
      toggle.appendChild(el("span", "", t("anonymous")));
      els.auth.appendChild(toggle);
      els.auth.appendChild(el("p", "cw-posting-as", state.anonymous ? t("postingAsAnon") : t("postingAsName", { name: state.user.name || state.user.login })));
      return;
    }
    var box = el("div", "cw-guest-card");
    box.appendChild(el("p", "cw-guest-note", t("guestNote")));
    var line = el("div", "cw-guest-line");
    var link = el("a", "cw-link-btn cw-login-link");
    link.setAttribute("data-cw-login", "");
    link.appendChild(el("i", "iconfont icon-github-fill"));
    link.appendChild(el("span", "", t("loginBtn")));
    var back = new URL(window.location.href);
    back.searchParams.delete("wish_auth");
    back.searchParams.delete("wish_auth_error");
    back.hash = "";
    if (state.apiReady) link.href = API + "/api/auth/github?return=" + encodeURIComponent(back.toString());
    line.appendChild(link);
    line.appendChild(el("span", "cw-guest-hint", t("guestLoginHint")));
    box.appendChild(line);
    els.auth.appendChild(box);
  }

  function renderFormState() {
    var closed = !state.loading && !state.accepting;
    var disabledBase = !state.apiReady || state.submitting || closed;
    els.closed.hidden = !closed;
    els.form.hidden = closed;
    els.textarea.disabled = disabledBase;
    els.imageInput.disabled = disabledBase || state.imageBusy;
    for (var i = 0; i < els.kindOptions.length; i++) els.kindOptions[i].disabled = disabledBase;
    var swatches = els.palette.querySelectorAll("[data-cw-color]");
    for (var j = 0; j < swatches.length; j++) swatches[j].disabled = disabledBase;
    var label = "";
    if (state.submitting) label = t("submitBusy");
    else if (closed) label = t("submitClosed");
    else if (!state.apiReady) label = t("submitOffline");
    else if (state.loading) label = t("submitLoading");
    else label = state.kind === "gift" ? t("submitGift") : t("submitOrnament");
    els.submit.textContent = label;
    els.submit.disabled = disabledBase || state.imageBusy || state.loading;
    els.submit.setAttribute("aria-busy", state.submitting ? "true" : "false");
    els.imagePick.textContent = state.imageBusy ? t("imageBusy") : (state.imageData ? t("imageChange") : t("imagePick"));
    els.imagePick.disabled = disabledBase || state.imageBusy;
    els.imageClear.textContent = t("imageRemove");
    els.imageClear.hidden = !state.imageData || state.imageBusy;
    els.imageClear.disabled = state.imageBusy || state.submitting;
    els.imagePick.setAttribute("aria-busy", state.imageBusy ? "true" : "false");
    updateImagePreview();
  }

  function updateImagePreview() {
    if (!els.imagePreview) return;
    if (!state.imageData) {
      els.imagePreview.hidden = true;
      els.imageThumb.removeAttribute("src");
      els.imageMeta.textContent = "";
      return;
    }
    els.imagePreview.hidden = false;
    els.imageThumb.src = state.imageData.dataUrl;
    els.imageThumb.alt = t("dialogImageAlt");
    els.imageMeta.textContent = t("imageReady", {
      w: state.imageData.width,
      h: state.imageData.height,
      kb: Math.max(1, Math.round(state.imageData.bytes / 1024))
    });
  }

  function renderMetadata() {
    if (state.loading) els.count.textContent = t("countLoading");
    else if (!state.apiReady) els.count.textContent = t("offline");
    else if (!state.total) els.count.textContent = t("countZero");
    else els.count.textContent = t("count", { n: state.total });
    els.viewAll.disabled = state.loading || !state.apiReady;
    els.viewAll.setAttribute("aria-label", t("viewAllAria", { n: state.total }));
    root.dataset.cwLoading = state.loading ? "true" : "false";
    root.dataset.cwApiReady = state.apiReady ? "true" : "false";
    updateArchiveStatus();
  }

  function addWishButton(wish, slot, gift, orderIndex) {
    if (!slot) return;
    var color = validColor(wish.color);
    var button = el("button", "cw-wish " + (gift ? "cw-wish--gift" : "cw-wish--ornament") + " cw-tone cw-tone--" + color);
    button.type = "button";
    button.dataset.wishId = wish.id;
    button.style.left = ((slot[0] / 600) * 100).toFixed(2) + "%";
    button.style.top = ((slot[1] / 600) * 100).toFixed(2) + "%";
    button.style.setProperty("--cw-wish-color", "var(--cw-color-" + color + ")");
    button.style.setProperty("--cw-delay", ((orderIndex % 7) * -0.55).toFixed(1) + "s");
    button.setAttribute("aria-label", t("previewLabel", {
      kind: t(gift ? "gift" : "ornament"),
      text: wish.text,
      author: authorLine(wish)
    }));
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
    if (state.loading) return;
    function hashString(value) {
      var hash = 2166136261;
      for (var i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return hash >>> 0;
    }
    var sorted = sortedWishes();
    var usedOrnamentSlots = {};
    var counts = { ornament: 0, gift: 0 };
    sorted.forEach(function (wish) {
      var gift = isGift(wish);
      if (gift) {
        var index = counts.gift++;
        addWishButton(wish, GIFT_SLOTS[index], true, index);
        return;
      }
      var order = counts.ornament++;
      var total = ORNAMENT_SLOTS.length;
      var start = hashString(String(wish.id)) % total;
      var position = -1;
      for (var step = 0; step < total; step++) {
        var candidate = (start + step) % total;
        if (!usedOrnamentSlots[candidate]) {
          usedOrnamentSlots[candidate] = true;
          position = candidate;
          break;
        }
      }
      addWishButton(wish, position === -1 ? null : ORNAMENT_SLOTS[position], false, order);
    });
    if (state.previewId) {
      var current = state.wishes.find(function (wish) { return wish.id === state.previewId; });
      setPreview(current || null);
    } else {
      setPreview(null);
    }
  }

  function wishMapped(wish) {
    var sameKind = sortedWishes().filter(function (item) { return isGift(item) === isGift(wish); });
    var index = sameKind.findIndex(function (item) { return item.id === wish.id; });
    return index >= 0 && index < (isGift(wish) ? GIFT_SLOTS.length : ORNAMENT_SLOTS.length);
  }

  function makeSnowflakes() {
    els.snowflakes.innerHTML = "";
    var seed = 20261225;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (var i = 0; i < 72; i++) {
      var flake = el("i", "cw-flake" + (rnd() < 0.32 ? " cw-flake--far" : ""));
      flake.style.setProperty("--cw-flake-x", (rnd() * 98 + 1).toFixed(2) + "%");
      flake.style.setProperty("--cw-flake-size", (rnd() * 3.3 + 2).toFixed(2) + "px");
      flake.style.setProperty("--cw-flake-opacity", (rnd() * 0.4 + 0.52).toFixed(2));
      flake.style.setProperty("--cw-flake-duration", (rnd() * 6 + 5).toFixed(2) + "s");
      flake.style.setProperty("--cw-flake-delay", (-rnd() * 12).toFixed(2) + "s");
      flake.style.setProperty("--cw-flake-drift", (rnd() * 74 - 37).toFixed(1) + "px");
      els.snowflakes.appendChild(flake);
    }
    updateSnowflakeFall();
  }

  function updateSnowflakeFall() {
    var dome = document.getElementById("cw-dome");
    if (!dome || !els.snowflakes) return;
    var fall = Math.max(200, dome.clientHeight + 34);
    var flakes = els.snowflakes.querySelectorAll(".cw-flake");
    for (var i = 0; i < flakes.length; i++) flakes[i].style.setProperty("--cw-flake-fall", fall + "px");
  }

  function apiFetch(path, options) {
    var opts = options || {};
    var headers = new Headers(opts.headers || {});
    if (state.token) headers.set("Authorization", "Bearer " + state.token);
    if (opts.body) headers.set("Content-Type", "application/json");
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, Number(opts.timeout) || 12000) : 0;
    var request = {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body,
      cache: "no-store"
    };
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

  function clearToken() {
    state.token = "";
    state.user = null;
    state.authBusy = false;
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
      state.authErrorShown = false;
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
    return apiFetch("/api/wishes", { timeout: 6000 }).then(function (res) {
      if (!res.ok || !res.data || !Array.isArray(res.data.wishes)) throw new Error("wishes");
      state.wishes = res.data.wishes;
      state.total = Number(res.data.total) || state.wishes.length;
      state.accepting = Boolean(res.data.accepting);
      state.closesAt = res.data.closesAt || "";
      state.loading = false;
      pruneDeleteTokens();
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
    if (!state.apiReady || !state.token) {
      renderAuth();
      renderFormState();
      updatePicker();
      return Promise.resolve();
    }
    return apiFetch("/api/me", { timeout: 6000 }).then(function (res) {
      if (res.ok && res.data && res.data.user) {
        state.user = res.data.user;
      } else if (res.status === 401) {
        clearToken();
      }
      renderAuth();
      renderFormState();
      updatePicker();
    }).catch(function () {
      // Keep the last known token if the network is temporarily unavailable.
    });
  }

  function renderAll() {
    applyStaticText();
    renderNews();
    renderAuth();
    updatePicker();
    renderFormState();
    renderMetadata();
    renderScene();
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

  function handleLogout() {
    var oldToken = state.token;
    clearToken();
    state.anonymous = false;
    if (oldToken) apiFetch("/api/auth/logout", { method: "POST" }).catch(function () {});
    renderAuth();
    updatePicker();
    renderFormState();
    showToast(t("toastLoggedOut"));
    if (state.apiReady) {
      loadWishes().then(function () {
        renderAuth();
        updatePicker();
        renderFormState();
      });
    }
  }

  function submitErrorState(res) {
    var code = res.data && res.data.error;
    if (res.status === 401) {
      clearToken();
      renderAuth();
      updatePicker();
      renderFormState();
      setError(t(code === "login_required" ? "errorLoginRequired" : "errorLogin"));
      return;
    }
    if (res.status === 403 && code === "closed") {
      state.accepting = false;
      renderFormState();
      renderMetadata();
      setError(t("errorClosed"));
      return;
    }
    if (res.status === 409) { setError(t("errorDuplicate")); return; }
    if (res.status === 429 && code === "daily_limit") { setError(t("errorDaily")); return; }
    if (res.status === 429) { setError(t("errorRate", { seconds: res.retryAfter || 8 })); return; }
    if (code === "image_too_large" || code === "payload_too_large" || res.status === 413) {
      setError(t(code === "payload_too_large" ? "errorPayload" : "errorImageLarge"));
      return;
    }
    if (code === "invalid_image") { setError(t("errorImageInvalid")); return; }
    if (code === "empty") { setError(t("errorEmpty")); return; }
    if (code === "too_long") { setError(t("errorTooLong")); return; }
    setError(t("errorUnknown"));
  }

  function scrollToStage() {
    var stage = root.querySelector(".cw-stage");
    if (!stage) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.scrollY > stage.offsetTop - 80) {
      stage.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (state.submitting) return;
    if (!state.apiReady) {
      setError(t("offline"));
      return;
    }
    if (state.loading) {
      setError(t("submitLoading"));
      return;
    }
    if (!state.accepting) {
      setError(t("errorClosed"));
      renderFormState();
      return;
    }
    if (state.imageBusy) {
      setError(t("errorImageBusy"));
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
    state.submitting = true;
    renderFormState();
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
        state.wishes.push(wish);
        state.total = Number(res.data.total) || state.total + 1;
        state.newWishId = wish.id;
        if (res.data.deleteToken) saveDeleteToken(wish.id, res.data.deleteToken);
        els.textarea.value = "";
        state.imageData = null;
        state.imageBusy = false;
        uploadToken++;
        clearDraft();
        if (!state.colorTouched) {
          state.color = WISH_COLORS[Math.floor(Math.random() * WISH_COLORS.length)];
        }
        updateCharCount();
        updatePicker();
        renderFormState();
        renderMetadata();
        renderScene();
        setPreview(wish);
        var mapped = wishMapped(wish);
        if (!mapped) showToast(t("toastSavedOverflow"));
        else if (isGift(wish)) showToast(t("toastSavedGift"));
        else showToast(t("toastSaved"));
        setTimeout(scrollToStage, 260);
        return;
      }
      renderFormState();
      submitErrorState(res);
    }).catch(function () {
      state.submitting = false;
      renderFormState();
      setError(t("errorNetwork"));
    });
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

  function handleImageSelect(event) {
    var file = event.target.files && event.target.files[0];
    els.imageInput.value = "";
    if (!file || state.imageBusy) return;
    setError("");
    if (["image/png", "image/jpeg", "image/webp"].indexOf(file.type) === -1) {
      setError(t("errorImageType"));
      return;
    }
    if (file.size > MAX_SOURCE_IMAGE) {
      setError(t("errorImageSourceLarge"));
      return;
    }
    var token = ++uploadToken;
    state.imageBusy = true;
    renderFormState();
    compressImage(file).then(function (result) {
      if (token !== uploadToken) return;
      state.imageBusy = false;
      state.imageData = result;
      renderFormState();
      setError("");
    }).catch(function (error) {
      if (token !== uploadToken) return;
      state.imageBusy = false;
      renderFormState();
      var allowed = ["errorImageType", "errorImageSourceLarge", "errorImageDecode", "errorImageCompress"];
      setError(t(allowed.indexOf(error.message) !== -1 ? error.message : "errorImageCompress"));
    });
  }

  function removeImage() {
    uploadToken++;
    state.imageData = null;
    state.imageBusy = false;
    els.imageInput.value = "";
    renderFormState();
    setError("");
  }

  function wishImageSrc(wish) {
    if (!wish || !wish.hasImage || !wish.imageUrl) return "";
    var url = String(wish.imageUrl);
    if (url.indexOf("/api/wishes/") !== 0) return "";
    return API + url;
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

  function updateWishQuery(id) {
    try {
      var url = new URL(window.location.href);
      if (id) url.searchParams.set("wish", id);
      else url.searchParams.delete("wish");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (error) {}
  }

  function renderReplyState(wish) {
    if (!els.replyView) return;
    var reply = wish && wish.reply ? wish.reply : null;
    els.replyView.hidden = !reply;
    els.replyText.textContent = reply ? reply.text : "";
    els.replyTime.textContent = reply && reply.createdAt ? formatTime(reply.createdAt) : "";
    var isOwner = Boolean(state.user && state.user.isOwner);
    els.replyForm.hidden = !isOwner;
    if (isOwner) {
      els.replySave.disabled = state.replyBusy;
      els.replyDelete.disabled = state.replyBusy;
      els.replyDelete.hidden = !reply || state.replyBusy;
      els.replySave.textContent = state.replyBusy ? t("replySaving") : t("replySave");
      els.replyDelete.textContent = t("replyDelete");
    }
  }

  function replaceWish(updated) {
    if (!updated || !updated.id) return;
    var index = state.wishes.findIndex(function (item) { return item.id === updated.id; });
    if (index >= 0) state.wishes[index] = updated;
  }

  function showReplyError(message) {
    els.replyError.textContent = message;
    els.replyError.hidden = false;
  }

  function handleReplySubmit(event) {
    event.preventDefault();
    var wish = state.wishes.find(function (item) { return item.id === state.activeWishId; });
    if (!wish || state.replyBusy || !state.user || !state.user.isOwner) return;
    var text = els.replyInput.value.trim();
    if (!text) return showReplyError(t("replyEmpty"));
    if (Array.from(text).length > 120) return showReplyError(t("replyTooLong"));
    state.replyBusy = true;
    els.replyError.hidden = true;
    renderReplyState(wish);
    apiFetch("/api/wishes/" + encodeURIComponent(wish.id) + "/reply", {
      method: "POST",
      body: JSON.stringify({ text: text })
    }).then(function (res) {
      state.replyBusy = false;
      if (res.ok && res.data && res.data.wish) {
        replaceWish(res.data.wish);
        els.replyInput.value = res.data.wish.reply ? res.data.wish.reply.text : "";
        renderReplyState(res.data.wish);
        showToast(t("replySaved"));
        return;
      }
      renderReplyState(wish);
      if (res.data && res.data.error === "too_long") showReplyError(t("replyTooLong"));
      else if (res.status === 401) showReplyError(t("replyLoginRequired"));
      else if (res.status === 403) showReplyError(t("replyForbidden"));
      else showReplyError(t("replyError"));
    }).catch(function () {
      state.replyBusy = false;
      renderReplyState(wish);
      showReplyError(t("replyError"));
    });
  }

  function handleReplyDelete() {
    var wish = state.wishes.find(function (item) { return item.id === state.activeWishId; });
    if (!wish || !wish.reply || state.replyBusy || !state.user || !state.user.isOwner) return;
    if (!window.confirm(t("replyClearConfirm"))) return;
    state.replyBusy = true;
    els.replyError.hidden = true;
    renderReplyState(wish);
    apiFetch("/api/wishes/" + encodeURIComponent(wish.id) + "/reply", { method: "DELETE" }).then(function (res) {
      state.replyBusy = false;
      if (res.ok && res.data && res.data.wish) {
        replaceWish(res.data.wish);
        els.replyInput.value = "";
        renderReplyState(res.data.wish);
        showToast(t("replyRemoved"));
        return;
      }
      renderReplyState(wish);
      showReplyError(t("replyError"));
    }).catch(function () {
      state.replyBusy = false;
      renderReplyState(wish);
      showReplyError(t("replyError"));
    });
  }

  function openWishDialog(id, source) {
    var wish = state.wishes.find(function (item) { return item.id === id; });
    if (!wish) return;
    if (els.listDialog.open) els.listDialog.close();
    state.activeWishId = id;
    dialogReturnFocus = source && source.focus ? source : document.activeElement;
    var gift = isGift(wish);
    var color = validColor(wish.color);
    els.dialogArt.innerHTML = tinyArt(gift ? "gift" : "ornament", color);
    els.dialogBadge.textContent = t(gift ? "gift" : "ornament") + " · " + colorName(color);
    els.dialogBadge.className = "cw-dialog-badge cw-tone cw-tone--" + color;
    els.dialogBadge.style.setProperty("--cw-wish-color", "var(--cw-color-" + color + ")");
    els.dialogText.textContent = wish.text;
    buildAuthorNode(els.dialogAuthor, wish);
    els.dialogTime.textContent = t("dialogTime", { time: formatTime(wish.createdAt) });
    var src = wishImageSrc(wish);
    if (src) {
      els.dialogImageWrap.hidden = false;
      els.dialogImage.src = src;
      els.dialogImage.alt = t("dialogImageAlt");
      els.dialogImageLink.href = src;
    } else {
      els.dialogImageWrap.hidden = true;
      els.dialogImage.removeAttribute("src");
      els.dialogImageLink.removeAttribute("href");
      els.dialogImage.alt = "";
    }
    els.share.textContent = t("share");
    els.delete.textContent = t("delete");
    state.replyBusy = false;
    els.replyInput.value = wish.reply ? wish.reply.text : "";
    els.replyError.hidden = true;
    els.replyError.textContent = "";
    renderReplyState(wish);
    els.delete.hidden = !canDeleteWish(wish);
    els.delete.disabled = false;
    state.deleteBusy = false;
    if (!els.wishDialog.open) els.wishDialog.showModal();
    updateWishQuery(id);
  }

  function openListDialog() {
    if (state.loading || !state.apiReady) return;
    var sorted = sortedWishes();
    var ornaments = 0;
    var gifts = 0;
    sorted.forEach(function (wish) {
      if (isGift(wish)) gifts++;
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
        item.setAttribute("aria-label", t("previewLabel", {
          kind: t(isGift(wish) ? "gift" : "ornament"),
          text: wish.text,
          author: authorLine(wish)
        }));
        var color = validColor(wish.color);
        var dot = el("span", "cw-list-dot cw-tone cw-tone--" + color);
        dot.style.setProperty("--cw-wish-color", "var(--cw-color-" + color + ")");
        dot.setAttribute("aria-hidden", "true");
        item.appendChild(dot);
        var body = el("span", "cw-list-body");
        body.appendChild(el("span", "cw-list-text", wish.text));
        body.appendChild(el("span", "cw-list-author", authorLine(wish)));
        item.appendChild(body);
        var side = el("span", "cw-list-side");
        side.appendChild(el("span", "cw-list-kind", t(isGift(wish) ? "gift" : "ornament")));
        if (wish.reply) side.appendChild(el("span", "cw-list-reply", t("replyListMark")));
        if (wish.hasImage) side.appendChild(el("span", "cw-list-image", t("dialogListImage")));
        item.appendChild(side);
        item.appendChild(el("span", "cw-list-index", "#" + String(index + 1).padStart(3, "0")));
        item.addEventListener("click", function () {
          els.listDialog.close();
          openWishDialog(wish.id, item);
        });
        els.listItems.appendChild(item);
      });
    }
    if (!els.listDialog.open) els.listDialog.showModal();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    var ok = false;
    try {
      area.select();
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function shareCurrentWish() {
    var wish = state.wishes.find(function (item) { return item.id === state.activeWishId; });
    if (!wish) return;
    var shareUrl = window.location.origin + window.location.pathname + "?wish=" + encodeURIComponent(wish.id);
    Promise.resolve(copyText(shareUrl)).then(function (ok) {
      showToast(ok ? t("shareCopied") : t("shareUnsupported"));
    });
  }

  function deleteCurrentWish() {
    var wish = state.wishes.find(function (item) { return item.id === state.activeWishId; });
    if (!wish || state.deleteBusy || !canDeleteWish(wish)) return;
    if (!window.confirm(t("deleteConfirm"))) return;
    state.deleteBusy = true;
    els.delete.disabled = true;
    els.delete.textContent = t("deleteBusy");
    var payload = {};
    if (deleteTokens[wish.id]) payload.deleteToken = deleteTokens[wish.id];
    apiFetch("/api/wishes/" + encodeURIComponent(wish.id), {
      method: "DELETE",
      body: JSON.stringify(payload)
    }).then(function (res) {
      state.deleteBusy = false;
      if (res.ok || res.status === 404) {
        state.wishes = state.wishes.filter(function (item) { return item.id !== wish.id; });
        state.total = Math.max(0, state.total - 1);
        delete deleteTokens[wish.id];
        writeDeleteTokens();
        if (state.previewId === wish.id) state.previewId = "";
        if (state.newWishId === wish.id) state.newWishId = "";
        if (els.wishDialog.open) els.wishDialog.close();
        renderMetadata();
        renderScene();
        showToast(t("deleteDone"));
      } else {
        els.delete.disabled = false;
        els.delete.textContent = t("delete");
        showToast(t("deleteError"));
      }
    }).catch(function () {
      state.deleteBusy = false;
      els.delete.disabled = false;
      els.delete.textContent = t("delete");
      showToast(t("deleteError"));
    });
  }

  function closeDialogs() {
    if (els.wishDialog && els.wishDialog.open) els.wishDialog.close();
    if (els.listDialog && els.listDialog.open) els.listDialog.close();
  }

  function applyLanguage() {
    state.lang = savedLang();
    closeDialogs();
    applyStaticText();
    renderNews();
    renderAuth();
    updatePicker();
    renderFormState();
    renderMetadata();
    renderScene();
    if (state.authErrorShown) setError(t("errorAuth"));
  }

  function openPendingWish() {
    var id = new URLSearchParams(window.location.search).get("wish");
    if (!id) return;
    var wish = state.wishes.find(function (item) { return item.id === id; });
    if (wish) {
      openWishDialog(id, null);
    } else {
      showToast(t("toastNotFound"));
      updateWishQuery("");
    }
  }

  function bindEvents() {
    els.form.addEventListener("submit", handleSubmit);
    els.replyForm.addEventListener("submit", handleReplySubmit);
    els.replyDelete.addEventListener("click", handleReplyDelete);
    els.replyInput.addEventListener("input", function () { els.replyError.hidden = true; });
    els.textarea.addEventListener("input", function () {
      updateCharCount();
      if (!els.error.hidden) setError("");
      saveDraft();
    });
    for (var i = 0; i < els.kindOptions.length; i++) {
      els.kindOptions[i].addEventListener("click", function () {
        var next = this.getAttribute("data-cw-kind");
        if (next !== "gift" && next !== "ornament") return;
        state.kind = next;
        updatePicker();
        renderFormState();
        saveDraft();
      });
    }
    els.palette.addEventListener("click", function (event) {
      var button = closest(event.target, "[data-cw-color]");
      if (!button) return;
      var color = button.getAttribute("data-cw-color");
      if (WISH_COLORS.indexOf(color) === -1) return;
      state.color = color;
      state.colorTouched = true;
      updatePicker();
      renderFormState();
      saveDraft();
    });
    els.auth.addEventListener("click", handleAuthClick);
    els.auth.addEventListener("change", function (event) {
      if (!event.target || event.target.id !== "cw-anon") return;
      state.anonymous = Boolean(event.target.checked);
      updatePicker();
      var posting = els.auth.querySelector(".cw-posting-as");
      if (posting && state.user) {
        posting.textContent = state.anonymous
          ? t("postingAsAnon")
          : t("postingAsName", { name: state.user.name || state.user.login });
      }
      saveDraft();
    });
    els.viewAll.addEventListener("click", openListDialog);
    els.imagePick.addEventListener("click", function () {
      if (!els.imagePick.disabled) els.imageInput.click();
    });
    els.imageInput.addEventListener("change", handleImageSelect);
    els.imageClear.addEventListener("click", removeImage);
    root.addEventListener("click", function (event) {
      var closer = closest(event.target, "[data-cw-close]");
      if (closer) {
        var dialog = closest(closer, "dialog");
        if (dialog) dialog.close();
      }
    });
    [els.wishDialog, els.listDialog].forEach(function (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
    });
    els.wishDialog.addEventListener("close", function () {
      state.activeWishId = "";
      state.deleteBusy = false;
      updateWishQuery("");
      if (dialogReturnFocus && dialogReturnFocus.isConnected && typeof dialogReturnFocus.focus === "function") {
        dialogReturnFocus.focus({ preventScroll: true });
      }
    });
    els.share.addEventListener("click", shareCurrentWish);
    els.delete.addEventListener("click", deleteCurrentWish);
    window.addEventListener("alist:lang", applyLanguage);
    window.addEventListener("resize", updateSnowflakeFall);
  }

  function drawScene() {
    try {
      if (window.AlistChristmasScene) window.AlistChristmasScene.draw(els.scene);
      else els.scene.hidden = true;
    } catch (error) {
      els.scene.hidden = true;
    }
  }

  function buildSprites() {
    var host = document.getElementById("cw-sprites");
    if (!host || !window.AlistChristmasScene || !window.AlistChristmasScene.sprite) return;
    host.innerHTML = "";
    [["snowman", "cw-sprite--snowman"], ["creeper", "cw-sprite--creeper"]].forEach(function (spec) {
      var frame = window.AlistChristmasScene.sprite(spec[0]);
      if (!frame) return;
      var node = el("i", "cw-sprite " + spec[1]);
      node.style.left = ((frame.x / 600) * 100).toFixed(3) + "%";
      node.style.top = ((frame.y / 600) * 100).toFixed(3) + "%";
      node.style.width = ((frame.width / 600) * 100).toFixed(3) + "%";
      node.style.height = ((frame.height / 600) * 100).toFixed(3) + "%";
      node.style.backgroundImage = 'url("' + frame.dataUrl + '")';
      host.appendChild(node);
    });
  }

  function start() {
    state.lang = savedLang();
    state.token = localStorage.getItem(SESSION_KEY) || "";
    readDeleteTokens();
    var draft = readDraft();
    var loaderSequence = waitForDefaultLoader();
    root.innerHTML = shellHtml();
    cacheEls();
    if (draft) {
      if (typeof draft.text === "string") els.textarea.value = Array.from(draft.text).slice(0, MAX_CHARS).join("");
      if (draft.kind === "gift" || draft.kind === "ornament") state.kind = draft.kind;
      if (WISH_COLORS.indexOf(draft.color) !== -1) {
        state.color = draft.color;
        state.colorTouched = Boolean(draft.colorTouched);
      }
      if (typeof draft.anonymous === "boolean") state.anonymous = draft.anonymous;
    }
    bindEvents();
    buildPalette();
    makeSnowflakes();
    drawScene();
    buildSprites();
    applyStaticText();
    renderAll();
    loaderSequence.then(showInitialLoaderIfNeeded);
    var fontsReady = document.fonts && document.fonts.ready
      ? document.fonts.ready.catch(function () {})
      : Promise.resolve();
    fontsReady.then(function () { markInitialTask("fontsDone"); });
    var bootstrap;
    if (!state.apiReady) {
      state.loading = false;
      renderAll();
      bootstrap = Promise.resolve();
    } else {
      bootstrap = consumeAuthReturn().then(loadWishes).then(loadMe).then(function () {
        renderAll();
        openPendingWish();
      }).catch(function () {
        state.loading = false;
        renderAll();
      });
    }
    bootstrap.then(function () { markInitialTask("dataDone"); });
  }

  start();
})();
