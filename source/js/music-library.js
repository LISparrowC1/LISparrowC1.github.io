(function () {
  "use strict";

  var root = document.getElementById("music-library");
  if (!root || window.__alistMusicLibraryLoaded) return;
  window.__alistMusicLibraryLoaded = true;
  var TIMBRES = ["piano", "musicbox", "synth"];

  var STR = {
    zh: {
      pageTitle: "音乐专栏",
      lead: "挑一张曲辑，再点开一首歌。谱面会跟着琴声亮起来。",
      categoryLabel: "曲辑",
      openCategory: "进入曲辑",
      trackCount: "{n} 首曲目",
      backHome: "所有曲辑",
      backCategory: "返回{name}",
      songKicker: "歌曲信息",
      play: "播放",
      pause: "暂停",
      restart: "重新开始",
      playAria: "播放 MIDI 演奏",
      pauseAria: "暂停 MIDI 演奏",
      playLoadingAria: "正在加载钢琴音色，{percent}%",
      playRetry: "重试",
      playRetryAria: "重新加载钢琴音色",
      timbreLabel: "音色",
      timbrePiano: "钢琴",
      timbreMusicBox: "音乐盒",
      timbreSynth: "合成器",
      prepared: "钢琴音色已就绪",
      sampleFailed: "钢琴音色加载失败，刷新后再试。",
      engraving: "正在排谱…",
      scoreLabel: "音谱",
      nowPlaying: "正在发光",
      sheetFailed: "乐谱没有排出来，刷新后再试。",
      seekAria: "播放进度",
      scoreAria: "钢琴五线谱",
      loadError: "音乐资料没有加载出来，刷新后再试。",
      empty: "这里还没有曲辑。",
      minutes: "{m} 分 {s} 秒",
      pdf: "原谱 PDF",
      midi: "MIDI 文件",
      pdfDownload: "下载 PDF",
      midiDownload: "下载 MIDI",
      source: "乐谱来源",
      trackOpen: "打开",
      bpmUnit: "BPM"
    },
    en: {
      pageTitle: "Music Room",
      lead: "Pick a collection, then open a piece. The score lights up with the piano.",
      categoryLabel: "Collections",
      openCategory: "Open collection",
      trackCount: "{n} tracks",
      backHome: "All collections",
      backCategory: "Back to {name}",
      songKicker: "Song information",
      play: "Play",
      pause: "Pause",
      restart: "Restart",
      playAria: "Play MIDI performance",
      pauseAria: "Pause MIDI performance",
      playLoadingAria: "Loading piano samples, {percent}%",
      playRetry: "Retry",
      playRetryAria: "Reload piano samples",
      timbreLabel: "Timbre",
      timbrePiano: "Piano",
      timbreMusicBox: "Music box",
      timbreSynth: "Synth",
      prepared: "Piano samples ready",
      sampleFailed: "Piano samples failed to load. Refresh and try again.",
      engraving: "Setting the score…",
      scoreLabel: "Score",
      nowPlaying: "Now glowing",
      sheetFailed: "The score could not be engraved. Refresh and try again.",
      seekAria: "Playback position",
      scoreAria: "Piano staff score",
      loadError: "The music catalog could not load. Refresh and try again.",
      empty: "There are no collections here yet.",
      minutes: "{m} min {s} s",
      pdf: "Original PDF",
      midi: "MIDI file",
      pdfDownload: "Download PDF",
      midiDownload: "Download MIDI",
      source: "Score source",
      trackOpen: "Open",
      bpmUnit: "BPM"
    }
  };

  var state = {
    lang: initialLang(),
    categories: [],
    tracksById: {},
    catalog: null,
    parsed: {},
    parsing: {},
    coverSeq: 0,
    routeName: "home",
    routeCategory: null,
    routeTrack: null,
    track: null,
    trackInfo: null,
    timbre: savedTimbre(),
    controller: null,
    samplesPromise: null,
    samplesReady: false,
    samplesProgress: 0,
    samplesFailed: false,
    renderToken: 0,
    routeToken: 0,
    vexPromise: null,
    noteModels: [],
    litIds: {},
    lastAutoMeasure: -1,
    rafId: 0,
    sheetRendered: false,
    sheetWidth: 0,
    resizeTimer: 0,
    playing: false
  };

  var els = {};

  function initialLang() {
    var saved = localStorage.getItem("alist-lang");
    if (saved === "en" || saved === "zh") return saved;
    return /^en\b/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }

  function savedTimbre() {
    var saved = localStorage.getItem("alist-midi-timbre");
    return TIMBRES.indexOf(saved) !== -1 ? saved : "piano";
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

  function formatTime(seconds) {
    var total = Math.max(0, Math.round(Number(seconds) || 0));
    var minutes = Math.floor(total / 60);
    var secs = total % 60;
    return minutes + ":" + String(secs).padStart(2, "0");
  }

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function scrollPageToTop() {
    var el = document.documentElement;
    var previous = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    el.style.scrollBehavior = previous;
  }

  function localized(value) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[state.lang] || value.zh || value.en || "";
  }

  function getTitle(track) {
    return localized(track.title) || track.id;
  }

  function getSubtitle(track) {
    return localized(track.subtitle) || "";
  }

  function getCategoryTitle(category) {
    return localized(category.title) || category.id;
  }

  function bpmOf(info) {
    if (!info || !info.tempos || !info.tempos.length) return 0;
    var us = Number(info.tempos[0].us);
    return us > 0 ? Math.round(60000000 / us) : 0;
  }

  function skeleton() {
    root.innerHTML =
      '<div class="ml-shell">' +
        '<section id="ml-home" class="ml-view ml-home" aria-labelledby="ml-home-title"></section>' +
        '<section id="ml-category" class="ml-view ml-category" hidden></section>' +
        '<section id="ml-song" class="ml-view ml-song" hidden>' +
          '<div class="ml-topbar">' +
            '<a id="ml-song-back" class="ml-back" href="#/"></a>' +
            '<span id="ml-song-crumb" class="ml-crumb"></span>' +
          '</div>' +
          '<header class="ml-song-info">' +
            '<p class="ml-kicker" data-ml-i18n="songKicker"></p>' +
            '<h1 id="ml-song-title" class="ml-song-title"></h1>' +
            '<p id="ml-song-subtitle" class="ml-song-subtitle"></p>' +
            '<div id="ml-song-meta" class="ml-song-meta"></div>' +
            '<div id="ml-song-links" class="ml-song-links"></div>' +
          '</header>' +
          '<section class="ml-console" aria-label="Playback">' +
            '<button id="ml-play" class="ml-play" type="button" disabled>' +
              '<span id="ml-play-icon" class="ml-play-icon" aria-hidden="true">▶</span>' +
              '<span id="ml-play-label"></span>' +
            '</button>' +
            '<button id="ml-restart" class="ml-restart" type="button">' +
              '<span aria-hidden="true">↺</span><span data-ml-i18n="restart"></span>' +
            '</button>' +
            '<label class="ml-timbre">' +
              '<span class="ml-timbre-label" data-ml-i18n="timbreLabel"></span>' +
              '<select id="ml-timbre" class="ml-timbre-select">' +
                '<option value="piano" data-ml-i18n="timbrePiano"></option>' +
                '<option value="musicbox" data-ml-i18n="timbreMusicBox"></option>' +
                '<option value="synth" data-ml-i18n="timbreSynth"></option>' +
              '</select>' +
            '</label>' +
            '<div class="ml-timeline">' +
              '<span id="ml-time-cur" class="ml-time">0:00</span>' +
              '<input id="ml-seek" class="ml-seek" type="range" min="0" max="1000" step="1" value="0" disabled>' +
              '<span id="ml-time-dur" class="ml-time">0:00</span>' +
            '</div>' +
            '<span id="ml-sample-status" class="ml-sample-status" role="status"></span>' +
          '</section>' +
          '<section class="ml-sheet-section" aria-labelledby="ml-sheet-heading">' +
            '<div class="ml-sheet-head">' +
              '<div class="ml-sheet-head-left">' +
                '<h2 id="ml-sheet-heading" class="ml-sheet-heading" data-ml-i18n="scoreLabel"></h2>' +
                '<div id="ml-sheet-links" class="ml-sheet-links"></div>' +
              '</div>' +
              '<span id="ml-now-notes" class="ml-now-notes"></span>' +
            '</div>' +
            '<div class="ml-sheet-wrap">' +
              '<div id="ml-sheet-loading" class="ml-sheet-loading" role="status">' +
                '<span class="ml-sheet-spinner" aria-hidden="true"></span>' +
                '<span class="ml-sheet-loading-text" data-ml-i18n="engraving"></span>' +
              '</div>' +
              '<div id="ml-sheet" class="ml-sheet" role="img"></div>' +
            '</div>' +
          '</section>' +
        '</section>' +
        '<footer class="ml-foot"><p id="ml-credit" class="ml-credit"></p></footer>' +
      '</div>';
    cacheEls();
    applyStaticLanguage();
  }

  function cacheEls() {
    els.home = document.getElementById("ml-home");
    els.category = document.getElementById("ml-category");
    els.song = document.getElementById("ml-song");
    els.songBack = document.getElementById("ml-song-back");
    els.songCrumb = document.getElementById("ml-song-crumb");
    els.songTitle = document.getElementById("ml-song-title");
    els.songSubtitle = document.getElementById("ml-song-subtitle");
    els.songMeta = document.getElementById("ml-song-meta");
    els.songLinks = document.getElementById("ml-song-links");
    els.play = document.getElementById("ml-play");
    els.playIcon = document.getElementById("ml-play-icon");
    els.playLabel = document.getElementById("ml-play-label");
    els.restart = document.getElementById("ml-restart");
    els.timbre = document.getElementById("ml-timbre");
    els.timeCur = document.getElementById("ml-time-cur");
    els.seek = document.getElementById("ml-seek");
    els.timeDur = document.getElementById("ml-time-dur");
    els.sampleStatus = document.getElementById("ml-sample-status");
    els.nowNotes = document.getElementById("ml-now-notes");
    els.sheetLinks = document.getElementById("ml-sheet-links");
    els.sheet = document.getElementById("ml-sheet");
    els.sheetLoading = document.getElementById("ml-sheet-loading");
    els.sheetLoadingText = els.sheetLoading.querySelector(".ml-sheet-loading-text");
    els.credit = document.getElementById("ml-credit");
  }

  function applyStaticLanguage() {
    if (!root) return;
    root.querySelectorAll("[data-ml-i18n]").forEach(function (node) {
      node.textContent = t(node.getAttribute("data-ml-i18n"));
    });
    els.seek.setAttribute("aria-label", t("seekAria"));
    els.restart.title = t("restart");
    els.timbre.setAttribute("aria-label", t("timbreLabel"));
    els.timbre.value = state.timbre;
    applyCredit();
  }

  function applyCredit() {
    if (!els.credit) return;
    if (!state.catalog || !state.catalog.credit) {
      els.credit.textContent = "";
      return;
    }
    els.credit.textContent = localized(state.catalog.credit);
  }

  function coverSvg(track, index) {
    var a = track.accent || "#33255f";
    var b = track.accent2 || "#f0c568";
    var seq = ++state.coverSeq;
    var gid = "ml-cover-grad-" + seq + "-" + index;
    var rid = "ml-cover-glow-" + seq + "-" + index;
    var motif = track.motif || "bell";
    var inner = "";
    if (motif === "bell") {
      inner =
        '<path d="M160 82c-39 0-61 28-61 70v25l-21 29h164l-21-29v-25c0-42-22-70-61-70z" fill="' + b + '"/>' +
        '<path d="M160 82c-16 0-30 5-41 14 11-9 25-14 41-14zm-47 84h94l8 11h-110z" fill="#fff" opacity=".25"/>' +
        '<rect x="150" y="55" width="20" height="30" rx="8" fill="' + b + '"/>' +
        '<circle cx="160" cy="222" r="14" fill="' + b + '"/>' +
        '<path d="M112 50c20-24 48-24 68 0-10 10-24 16-34 16s-24-6-34-16z" fill="#fff" opacity=".85"/>' +
        '<path d="M238 96l7 18 19 2-15 12 5 19-16-11-17 11 5-19-14-12 19-2z" fill="#fff" opacity=".85"/>' +
        '<circle cx="64" cy="104" r="5" fill="#fff" opacity=".6"/><circle cx="266" cy="188" r="4" fill="#fff" opacity=".5"/>';
    } else if (motif === "sleigh") {
      inner =
        '<circle cx="226" cy="84" r="42" fill="' + b + '" opacity=".9"/>' +
        '<path d="M35 208c48-9 112-9 170 0l29 12H42c-12 0-12-9-7-12zm30-28c54-8 94-8 144 0l10 22h-44l-13-12H92l-18 15H58l7-25z" fill="' + b + '"/>' +
        '<path d="M62 229c80 13 161 13 235 0" fill="none" stroke="' + b + '" stroke-width="8" stroke-linecap="round"/>' +
        '<rect x="104" y="148" width="38" height="32" fill="#fff" opacity=".82"/><rect x="147" y="158" width="28" height="22" fill="#fff" opacity=".55"/>' +
        '<path d="M104 148l19-15 19 15M147 158l14-11 14 11" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>' +
        '<path d="M48 130l6 14 15 2-11 9 4 15-14-8-13 8 4-15-11-9 15-2z" fill="#fff" opacity=".8"/>';
    } else {
      inner =
        '<path d="M100 0v62M160 0v42M220 0v62" stroke="' + b + '" stroke-width="5" opacity=".8"/>' +
        '<path d="M100 58c-28 0-43 22-43 52v20l-15 20h116l-15-20v-20c0-30-15-52-43-52z" fill="' + b + '"/>' +
        '<path d="M160 38c-22 0-34 18-34 42v16l-12 17h92l-12-17V80c0-24-12-42-34-42z" fill="#fff" opacity=".82"/>' +
        '<path d="M220 58c-28 0-43 22-43 52v20l-15 20h116l-15-20v-20c0-30-15-52-43-52z" fill="' + b + '"/>' +
        '<circle cx="100" cy="164" r="10" fill="' + b + '"/><circle cx="220" cy="164" r="10" fill="' + b + '"/>' +
        '<path d="M72 215l8 18 19 2-14 12 4 18-17-10-17 10 4-18-14-12 19-2z" fill="#fff" opacity=".75"/>';
    }
    var lines = "";
    for (var i = 0; i < 5; i++) {
      lines += '<line x1="20" y1="' + (38 + i * 16) + '" x2="300" y2="' + (38 + i * 16) + '" stroke="#fff" stroke-width="1.5" opacity=".13"/>';
    }
    return (
      '<svg viewBox="0 0 320 320" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + a + '" stop-opacity=".68"/>' +
          '<stop offset="1" stop-color="#11101e"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + rid + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="' + b + '" stop-opacity=".9"/><stop offset="1" stop-color="' + b + '" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="320" height="320" rx="42" fill="url(#' + gid + ')"/>' +
      '<circle cx="160" cy="160" r="150" fill="url(#' + rid + ')" opacity=".26"/>' +
      '<g>' + lines + '</g>' + inner +
      '<rect x="1" y="1" width="318" height="318" rx="41" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/>' +
      '</svg>'
    );
  }

  function selectRow(row) {
    var list = row.parentNode ? row.parentNode.querySelectorAll(".ml-song-row") : [];
    for (var i = 0; i < list.length; i++) list[i].classList.toggle("is-selected", list[i] === row);
  }

  function renderHomeView() {
    els.home.hidden = false;
    els.home.innerHTML =
      '<header class="ml-home-head">' +
        '<p class="ml-home-mark" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></p>' +
        '<h1 id="ml-home-title" class="ml-home-title" data-ml-i18n="pageTitle"></h1>' +
        '<p class="ml-lead" data-ml-i18n="lead"></p>' +
      '</header>' +
      '<div id="ml-categories" class="ml-categories"></div>';
    applyStaticLanguage();
    var wrap = document.getElementById("ml-categories");
    if (!state.categories.length) {
      wrap.appendChild(el("p", "ml-empty", t("empty")));
      return;
    }
    state.categories.forEach(function (category) {
      var card = el("a", "ml-category-card");
      card.href = "#/category/" + encodeURIComponent(category.id);
      var firstTrack = (category.tracks && category.tracks[0]) || {};
      card.style.setProperty("--cat-a", firstTrack.accent || "#33255f");
      card.style.setProperty("--cat-b", firstTrack.accent2 || "#8b5cf6");
      var art = el("span", "ml-cat-art");
      art.setAttribute("aria-hidden", "true");
      (category.tracks || []).slice(0, 3).forEach(function (track, index) {
        var disc = el("span", "ml-cat-disc ml-cat-disc--" + index);
        disc.innerHTML = coverSvg(track, "cat-" + category.id + "-" + index);
        art.appendChild(disc);
      });
      var copy = el("span", "ml-cat-copy");
      var meta = el("span", "ml-cat-meta");
      meta.appendChild(el("span", "ml-cat-kind", t("categoryLabel")));
      meta.appendChild(el("span", "ml-cat-count", t("trackCount", { n: (category.tracks || []).length })));
      copy.appendChild(meta);
      copy.appendChild(el("h2", "ml-cat-title", getCategoryTitle(category)));
      copy.appendChild(el("span", "ml-cat-sub", localized(category.subtitle)));
      copy.appendChild(el("span", "ml-cat-desc", localized(category.description)));
      var action = el("span", "ml-cat-action", t("openCategory"));
      action.appendChild(el("span", "ml-cat-action-arrow", "↗"));
      action.setAttribute("aria-hidden", "true");
      copy.appendChild(action);
      card.appendChild(art);
      card.appendChild(copy);
      wrap.appendChild(card);
    });
  }

  function renderCategoryView(category) {
    els.category.hidden = false;
    els.category.innerHTML = "";
    var top = el("div", "ml-topbar");
    var back = el("a", "ml-back", "← " + t("backHome"));
    back.href = "#/";
    top.appendChild(back);
    top.appendChild(el("span", "ml-crumb", t("pageTitle") + " / " + getCategoryTitle(category)));
    els.category.appendChild(top);

    var head = el("header", "ml-cat-head");
    var meta = el("p", "ml-cat-meta");
    meta.appendChild(el("span", "ml-cat-kind", t("categoryLabel")));
    meta.appendChild(el("span", "ml-cat-count", t("trackCount", { n: (category.tracks || []).length })));
    head.appendChild(meta);
    head.appendChild(el("h1", "ml-category-title", getCategoryTitle(category)));
    head.appendChild(el("p", "ml-cat-sub", localized(category.subtitle)));
    head.appendChild(el("p", "ml-cat-desc", localized(category.description)));
    els.category.appendChild(head);

    var list = el("div", "ml-song-list");
    els.category.appendChild(list);
    var rows = [];
    (category.tracks || []).forEach(function (track, index) {
      var row = el("a", "ml-song-row");
      row.href = "#/song/" + encodeURIComponent(track.id);
      row.style.setProperty("--row-a", track.accent || "#33255f");
      row.style.setProperty("--row-b", track.accent2 || "#8b5cf6");
      row.appendChild(el("span", "ml-row-index", String(index + 1).padStart(2, "0")));
      var art = el("span", "ml-row-art");
      art.setAttribute("aria-hidden", "true");
      art.innerHTML = coverSvg(track, "row-" + category.id + "-" + index);
      row.appendChild(art);
      var main = el("span", "ml-row-main");
      main.appendChild(el("span", "ml-row-title", getTitle(track)));
      main.appendChild(el("span", "ml-row-sub", getSubtitle(track)));
      row.appendChild(main);
      var facts = el("span", "ml-row-facts");
      facts.textContent = "…";
      row.appendChild(facts);
      var open = el("span", "ml-row-open");
      open.setAttribute("aria-hidden", "true");
      open.textContent = "→";
      row.appendChild(open);
      row.addEventListener("pointerenter", function () { selectRow(row); });
      row.addEventListener("pointerdown", function () { selectRow(row); });
      row.addEventListener("focus", function () { selectRow(row); });
      list.appendChild(row);
      rows.push({ row: row, facts: facts, track: track });
    });
    if (rows.length) selectRow(rows[0].row);

    rows.forEach(function (entry) {
      loadTrack(entry.track).then(function (info) {
        if (!els.category.contains(entry.row)) return;
        entry.facts.textContent = [
          formatTime(info.duration),
          bpmOf(info) ? bpmOf(info) + " " + t("bpmUnit") : "",
          info.notes.length + " " + (state.lang === "en" ? "notes" : "音符")
        ].filter(Boolean).join("  ·  ");
      }).catch(function () {
        entry.facts.textContent = "";
      });
    });
  }

  function loadTrack(track) {
    if (state.parsed[track.id]) return Promise.resolve(state.parsed[track.id]);
    if (state.parsing[track.id]) return state.parsing[track.id];
    if (!window.AlistMidi || !window.AlistMidi.load) return Promise.reject(new Error("MIDI engine missing"));
    state.parsing[track.id] = window.AlistMidi.load(track.midi).then(function (info) {
      state.parsed[track.id] = info;
      delete state.parsing[track.id];
      return info;
    }).catch(function (error) {
      delete state.parsing[track.id];
      throw error;
    });
    return state.parsing[track.id];
  }

  function clearSongView() {
    state.track = null;
    state.trackInfo = null;
    state.playing = false;
    state.lastAutoMeasure = -1;
    state.litIds = {};
    state.noteModels = [];
    els.songTitle.textContent = "";
    els.songSubtitle.textContent = "";
    els.songMeta.innerHTML = "";
    els.songLinks.innerHTML = "";
    els.nowNotes.textContent = "";
    els.sheet.innerHTML = "";
    els.sheetLoading.hidden = true;
    els.play.disabled = true;
    els.seek.disabled = true;
    els.seek.value = "0";
    els.timeCur.textContent = "0:00";
    els.timeDur.textContent = "0:00";
    updatePlayLabel();
  }

  function stopCurrentSong() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    if (state.controller) {
      try { state.controller.stop(); } catch (error) {}
      try { state.controller.destroy(); } catch (error) {}
      state.controller = null;
    }
    state.routeToken++;
    state.renderToken++;
    clearSongView();
  }

  function songMetaChips(info) {
    var chips = [];
    chips.push(formatTime(info.duration));
    if (bpmOf(info)) chips.push(bpmOf(info) + " " + t("bpmUnit"));
    chips.push(info.notes.length + (state.lang === "en" ? " notes" : " 个音符"));
    chips.push(info.measures.length + (state.lang === "en" ? " bars" : " 小节"));
    return chips;
  }

  function fillSongMeta(info) {
    els.songMeta.innerHTML = "";
    songMetaChips(info).forEach(function (label, index) {
      var chip = el("span", index === 0 ? "ml-chip ml-chip--lead" : "ml-chip", label);
      els.songMeta.appendChild(chip);
    });
  }

  function fillSongLinks(track) {
    els.songLinks.innerHTML = "";
    function addLink(container, href, label, download, external) {
      if (!href) return;
      var link = el("a", "ml-link", label);
      link.href = href;
      if (download) link.setAttribute("download", download);
      if (external) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      container.appendChild(link);
    }
    addLink(els.songLinks, track.source, t("source"), null, true);
    els.sheetLinks.innerHTML = "";
    addLink(els.sheetLinks, track.pdf, t("pdfDownload"), track.pdf ? track.pdf.split("/").pop() : "", false);
    addLink(els.sheetLinks, track.midi, t("midiDownload"), track.midi ? track.midi.split("/").pop() : "", true);
  }

  function renderSongView(track) {
    var category = track._category || null;
    els.songBack.href = category ? "#/category/" + encodeURIComponent(category.id) : "#/";
    els.songBack.textContent = "← " + (category ? t("backCategory", { name: getCategoryTitle(category) }) : t("backHome"));
    els.songCrumb.textContent = category ? t("pageTitle") + " / " + getCategoryTitle(category) : t("pageTitle");
    els.songTitle.textContent = getTitle(track);
    els.songSubtitle.textContent = getSubtitle(track);
    fillSongLinks(track);
    els.songMeta.innerHTML = "";
    els.nowNotes.textContent = "";
    els.sheet.innerHTML = "";
    els.sheetLoading.hidden = false;
    els.sheetLoadingText.textContent = t("engraving");
    els.play.disabled = true;
    els.seek.disabled = true;
    els.seek.value = "0";
    els.timeCur.textContent = "0:00";
    els.timeDur.textContent = "0:00";
    els.timbre.value = state.timbre;
    els.sampleStatus.classList.remove("is-error");
    updateSampleStatus();
    updatePlayLabel();
    updateTransport();
    if (state.timbre === "piano" && !state.samplesReady && !state.samplesPromise) startPreload();
    updatePlayLabel();
  }

  function startPreload() {
    if (state.samplesReady) {
      updateSampleStatus();
      updatePlayLabel();
      return Promise.resolve();
    }
    if (state.samplesPromise) return state.samplesPromise;
    state.samplesFailed = false;
    state.samplesProgress = 0;
    updateSampleStatus();
    updatePlayLabel();
    state.samplesPromise = window.AlistMidi.preloadSamples(function (progress) {
      state.samplesProgress = progress;
      updateSampleStatus();
      updatePlayLabel();
    }).then(function () {
      state.samplesReady = true;
      state.samplesFailed = false;
      state.samplesPromise = null;
      updateSampleStatus();
      updatePlayLabel();
    }).catch(function () {
      state.samplesFailed = true;
      state.samplesPromise = null;
      updateSampleStatus();
      updatePlayLabel();
    });
    updatePlayLabel();
    return state.samplesPromise;
  }

  function updateSampleStatus() {
    if (!els.sampleStatus) return;
    if (state.timbre !== "piano") {
      els.sampleStatus.textContent = "";
      els.sampleStatus.classList.remove("is-error");
      return;
    }
    if (state.samplesFailed) {
      els.sampleStatus.textContent = t("sampleFailed");
      els.sampleStatus.classList.add("is-error");
      return;
    }
    if (state.samplesReady) {
      els.sampleStatus.textContent = t("prepared");
      els.sampleStatus.classList.remove("is-error");
      return;
    }
    els.sampleStatus.classList.remove("is-error");
    els.sampleStatus.textContent = "";
  }

  function isPianoSampleLoading() {
    return state.timbre === "piano" && state.routeName === "song" &&
      !state.samplesReady && !state.samplesFailed && !!state.samplesPromise;
  }

  function updatePlayLabel() {
    if (!els.playIcon) return;
    if (isPianoSampleLoading()) {
      var percent = Math.max(0, Math.min(100, Math.round(state.samplesProgress * 100)));
      els.play.disabled = true;
      els.play.classList.add("is-loading");
      els.playIcon.innerHTML = '<span class="ml-play-spinner" aria-hidden="true"></span>';
      setText(els.playLabel, percent + "%");
      els.play.setAttribute("aria-label", t("playLoadingAria", { percent: percent }));
      return;
    }
    els.play.classList.remove("is-loading");
    if (state.timbre === "piano" && state.samplesFailed) {
      els.play.disabled = !state.controller;
      els.playIcon.textContent = "↻";
      setText(els.playLabel, t("playRetry"));
      els.play.setAttribute("aria-label", t("playRetryAria"));
      return;
    }
    if (!state.controller) {
      els.play.disabled = true;
      els.playIcon.textContent = "▶";
      setText(els.playLabel, t("play"));
      els.play.setAttribute("aria-label", t("playAria"));
      return;
    }
    els.play.disabled = false;
    els.playIcon.textContent = state.playing ? "Ⅱ" : "▶";
    setText(els.playLabel, state.playing ? t("pause") : t("play"));
    els.play.setAttribute("aria-label", state.playing ? t("pauseAria") : t("playAria"));
  }

  function ensureVexFlow() {
    if (window.VexFlow) return document.fonts.ready.then(function () { return window.VexFlow; });
    if (state.vexPromise) return state.vexPromise;
    state.vexPromise = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "/vendor/music/vexflow-bravura.js";
      script.onload = function () {
        document.fonts.ready.then(function () {
          if (window.VexFlow) resolve(window.VexFlow);
          else reject(new Error("VexFlow did not register"));
        });
      };
      script.onerror = function () {
        state.vexPromise = null;
        reject(new Error("VexFlow failed"));
      };
      document.head.appendChild(script);
    });
    return state.vexPromise;
  }

  function noteKey(midi) {
    var names = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
    return names[midi % 12] + "/" + (Math.floor(midi / 12) - 1);
  }

  var DURATION_STEPS = [12, 8, 6, 4, 3, 2, 1];
  var DURATION_MAP = {
    1: { duration: "16", dots: 0 },
    2: { duration: "8", dots: 0 },
    3: { duration: "8", dots: 1 },
    4: { duration: "q", dots: 0 },
    6: { duration: "q", dots: 1 },
    8: { duration: "h", dots: 0 },
    12: { duration: "h", dots: 1 },
    16: { duration: "w", dots: 0 }
  };

  function decompose(ticks) {
    var parts = [];
    var remaining = ticks;
    while (remaining > 0) {
      var part = 0;
      for (var i = 0; i < DURATION_STEPS.length; i++) {
        if (DURATION_STEPS[i] <= remaining) {
          part = DURATION_STEPS[i];
          break;
        }
      }
      if (!part) break;
      parts.push(part);
      remaining -= part;
    }
    return parts;
  }

  function buildSheetModel(trackInfo) {
    var noteTracks = trackInfo.tracks.filter(function (track) { return track.notes > 0; });
    var staveTracks = noteTracks.slice(0, 2).map(function (track) { return track.index; });
    if (!staveTracks.length) staveTracks = [0];
    var clefs = staveTracks.length > 1 ? ["treble", "bass"] : ["treble"];
    var measures = trackInfo.measures;
    var grid = Math.max(1, Math.round(trackInfo.ppq / 4));
    var buckets = measures.map(function () {
      return staveTracks.map(function () { return []; });
    });
    trackInfo.notes.forEach(function (note) {
      var staveIndex = staveTracks.indexOf(note.track);
      if (staveIndex < 0) return;
      for (var m = 0; m < measures.length; m++) {
        if (note.startTick >= measures[m].startTick && note.startTick < measures[m].endTick) {
          buckets[m][staveIndex].push(note);
          break;
        }
      }
    });
    var result = [];
    measures.forEach(function (measure, measureIndex) {
      var slots = Math.max(1, Math.round((measure.endTick - measure.startTick) / grid));
      var voices = [];
      staveTracks.forEach(function (staveTrack, staveIndex) {
        var bySlot = {};
        buckets[measureIndex][staveIndex].forEach(function (note) {
          var slot = clamp(Math.round((note.startTick - measure.startTick) / grid), 0, slots - 1);
          if (!bySlot[slot]) bySlot[slot] = [];
          bySlot[slot].push(note);
        });
        var onsetSlots = Object.keys(bySlot).map(Number).sort(function (a, b) { return a - b; });
        var cursor = 0;
        var onsetIndex = 0;
        var items = [];
        var guard = 0;
        while (cursor < slots && guard < 256) {
          guard++;
          if (onsetIndex < onsetSlots.length && onsetSlots[onsetIndex] === cursor) {
            var nextOnset = onsetIndex + 1 < onsetSlots.length ? onsetSlots[onsetIndex + 1] : slots;
            var gap = Math.max(1, nextOnset - cursor);
            var parts = decompose(gap);
            var first = parts[0] || 1;
            var chord = bySlot[cursor].slice().sort(function (a, b) { return a.midi - b.midi; });
            var seen = {};
            var cleanChord = [];
            chord.forEach(function (note) {
              if (!seen[note.midi]) { seen[note.midi] = true; cleanChord.push(note); }
            });
            var startTime = chord[0].time;
            var endTime = Math.max.apply(null, chord.map(function (note) { return note.time + note.duration; }));
            items.push({ type: "chord", ticks: first, notes: cleanChord, startTime: startTime, endTime: endTime });
            cursor += first;
            for (var restIndex = 1; restIndex < parts.length; restIndex++) {
              items.push({ type: "rest", ticks: parts[restIndex] });
              cursor += parts[restIndex];
            }
            onsetIndex++;
          } else {
            var target = onsetIndex < onsetSlots.length ? onsetSlots[onsetIndex] : slots;
            var restGap = Math.max(1, target - cursor);
            var restParts = decompose(restGap);
            if (!restParts.length) break;
            restParts.forEach(function (part) {
              items.push({ type: "rest", ticks: part });
              cursor += part;
            });
          }
        }
        voices.push({ staveIndex: staveIndex, clef: clefs[staveIndex], items: items });
      });
      result.push({ measure: measure, voices: voices, slots: slots });
    });
    return { measures: result, staveTracks: staveTracks, clefs: clefs };
  }

  function renderSheet(trackInfo) {
    if (!els.sheet || !state.track || state.routeName !== "song" || !trackInfo) return;
    var token = ++state.renderToken;
    var info = trackInfo;
    state.sheetRendered = false;
    state.lastAutoMeasure = -1;
    els.sheetLoading.hidden = false;
    els.sheetLoadingText.textContent = t("engraving");
    els.sheet.innerHTML = "";
    ensureVexFlow().then(function (Vex) {
      if (token !== state.renderToken || !els.sheet) return;
      var width = Math.max(300, Math.floor(els.sheet.clientWidth));
      var minMeasure = width < 700 ? 155 : 195;
      var perSystem = Math.max(1, Math.floor(width / minMeasure));
      var model = buildSheetModel(info);
      var totalMeasures = model.measures.length;
      if (!totalMeasures) {
        els.sheetLoading.hidden = false;
        els.sheetLoadingText.textContent = t("sheetFailed");
        return;
      }
      var systems = Math.ceil(totalMeasures / perSystem);
      var twoStaves = model.clefs.length > 1;
      var systemHeight = twoStaves ? 190 : 130;
      var marginX = 8;
      var measureWidth = (width - marginX * 2) / perSystem;
      var height = systems * systemHeight + 22;
      var renderer = new Vex.Renderer(els.sheet, Vex.Renderer.Backends.SVG);
      renderer.resize(width, height);
      var ctx = renderer.getContext();
      var ink = getComputedStyle(els.sheet).color || "#f4f0ff";
      if (ctx.setFillStyle) ctx.setFillStyle(ink);
      if (ctx.setStrokeStyle) ctx.setStrokeStyle(ink);
      var noteIdCounter = 0;
      var noteModels = [];
      var measureEls = [];
      for (var system = 0; system < systems; system++) {
        var baseY = 18 + system * systemHeight;
        for (var column = 0; column < perSystem; column++) {
          var measureIndex = system * perSystem + column;
          if (measureIndex >= totalMeasures) break;
          var cell = model.measures[measureIndex];
          var measure = cell.measure;
          var x = marginX + column * measureWidth;
          var prev = measureIndex > 0 ? model.measures[measureIndex - 1].measure : null;
          var timeSigChanged = !prev || prev.num !== measure.num || prev.den !== measure.den;
          var columnStaves = [];
          for (var s = 0; s < model.clefs.length; s++) {
            var stave = new Vex.Stave(x, baseY + s * 96, measureWidth);
            if (column === 0) stave.addClef(model.clefs[s]);
            if (timeSigChanged) stave.addTimeSignature(measure.num + "/" + measure.den);
            stave.setContext(ctx).draw();
            var voiceModel = cell.voices[s];
            var voice = new Vex.Voice({ numBeats: measure.num, beatValue: measure.den });
            voice.setMode(Vex.Voice.Mode.SOFT);
            var tickables = voiceModel.items.map(function (item) {
              var dur = DURATION_MAP[item.ticks] || DURATION_MAP[1];
              if (item.type === "rest") {
                return new Vex.StaveNote({
                  keys: [voiceModel.clef === "bass" ? "d/3" : "b/4"],
                  duration: dur.duration,
                  dots: dur.dots || 0,
                  type: "r",
                  clef: voiceModel.clef
                });
              }
              var keys = item.notes.map(function (note) { return noteKey(note.midi); });
              var staveNote = new Vex.StaveNote({
                keys: keys,
                duration: dur.duration,
                dots: dur.dots || 0,
                type: "n",
                clef: voiceModel.clef,
                autoStem: true
              });
              keys.forEach(function (key, i) {
                if (key.indexOf("#") !== -1) staveNote.addModifier(new Vex.Accidental("#"), i);
              });
              var noteId = "ml-vf-note-" + (++noteIdCounter);
              staveNote.setAttribute("id", noteId);
              var avgMidi = item.notes.reduce(function (sum, note) { return sum + note.midi; }, 0) / item.notes.length;
              noteModels.push({
                id: noteId,
                startTime: item.startTime,
                endTime: item.endTime,
                measureIndex: measureIndex,
                names: item.notes.map(function (note) {
                  var names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
                  return names[note.midi % 12] + (Math.floor(note.midi / 12) - 1);
                }),
                hue: Math.round((avgMidi * 41 + 28) % 360)
              });
              return staveNote;
            });
            voice.addTickables(tickables);
            try {
              new Vex.Formatter().joinVoices([voice]).format([voice], Math.max(40, measureWidth - 16));
            } catch (error) {
              new Vex.Formatter().joinVoices([voice]).format([voice], Math.max(40, measureWidth - 8));
            }
            voice.draw(ctx, stave);
            columnStaves.push(stave);
          }
          if (column === 0 && columnStaves.length > 1) {
            new Vex.StaveConnector(columnStaves[0], columnStaves[1]).setType("brace").setContext(ctx).draw();
            new Vex.StaveConnector(columnStaves[0], columnStaves[1]).setType("singleLeft").setContext(ctx).draw();
          }
        }
      }
      state.noteModels = noteModels;
      state.litIds = {};
      noteModels.forEach(function (item) {
        item.el = document.getElementById("vf-" + item.id) || document.getElementById(item.id);
        if (item.el) item.el.style.setProperty("--ml-lit-color", "hsl(" + item.hue + " 96% 67%)");
      });
      state.sheetRendered = true;
      state.sheetWidth = width;
      els.sheetLoading.hidden = true;
      els.sheet.setAttribute("aria-label", t("scoreAria"));
    }).catch(function () {
      if (token !== state.renderToken) return;
      els.sheetLoading.hidden = false;
      els.sheetLoadingText.textContent = t("sheetFailed");
    });
  }

  function recreateController() {
    if (state.controller) {
      state.controller.destroy();
      state.controller = null;
    }
    if (!state.trackInfo) return;
    state.controller = window.AlistMidi.createController(state.trackInfo, {
      timbre: state.timbre,
      onState: function () {
        state.playing = state.controller ? state.controller.isPlaying() : false;
        updateTransport();
        updatePlayLabel();
      },
      onEnded: function () {
        state.playing = false;
        updateTransport();
        updatePlayLabel();
      }
    });
    els.timeDur.textContent = formatTime(state.trackInfo.duration);
    els.timeCur.textContent = "0:00";
    els.seek.value = "0";
    els.seek.disabled = false;
    els.sheetLoading.hidden = true;
  }

  function updateTransport() {
    if (!els.timeCur) return;
    var controller = state.controller;
    var duration = state.trackInfo ? state.trackInfo.duration : 0;
    var current = controller ? controller.getTime() : 0;
    setText(els.timeCur, formatTime(current));
    setText(els.timeDur, formatTime(duration));
    if (document.activeElement !== els.seek) {
      els.seek.value = duration > 0 ? String(Math.round((current / duration) * 1000)) : "0";
    }
    var activeNames = "";
    if (controller && controller.isPlaying()) {
      var active = [];
      state.noteModels.forEach(function (model) {
        if (current >= model.startTime - 0.02 && current <= model.endTime + 0.03) active.push(model);
      });
      state.noteModels.forEach(function (model) {
        var isLit = current >= model.startTime - 0.02 && current <= model.endTime + 0.03;
        if (isLit && !state.litIds[model.id]) {
          state.litIds[model.id] = true;
          if (model.el) model.el.classList.add("is-lit");
        } else if (!isLit && state.litIds[model.id]) {
          delete state.litIds[model.id];
          if (model.el) model.el.classList.remove("is-lit");
        }
      });
      if (active.length) {
        var names = [];
        active.forEach(function (model) { names = names.concat(model.names || []); });
        activeNames = t("nowPlaying") + "  " + Array.from(new Set(names)).join("  ");
      }
      var currentMeasure = active.length ? active[0].measureIndex : -1;
      if (currentMeasure >= 0 && currentMeasure !== state.lastAutoMeasure) {
        state.lastAutoMeasure = currentMeasure;
        var target = active[0].el;
        if (target) {
          var rect = target.getBoundingClientRect();
          if (rect.top < 118 || rect.bottom > window.innerHeight - 130) {
            var top = window.scrollY + rect.top - Math.min(window.innerHeight * 0.28, 230);
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          }
        }
      }
    } else if (Object.keys(state.litIds).length) {
      state.noteModels.forEach(function (model) {
        if (model.el) model.el.classList.remove("is-lit");
      });
      state.litIds = {};
    }
    setText(els.nowNotes, activeNames);
  }

  function startScoreLoop() {
    if (state.rafId) return;
    function frame() {
      if (state.routeName !== "song") {
        state.rafId = 0;
        return;
      }
      updateTransport();
      state.rafId = requestAnimationFrame(frame);
    }
    state.rafId = requestAnimationFrame(frame);
  }

  function setTimbre(value) {
    if (TIMBRES.indexOf(value) === -1) return;
    if (value === state.timbre) {
      els.timbre.value = value;
      return;
    }
    state.timbre = value;
    try { localStorage.setItem("alist-midi-timbre", value); } catch (error) {}
    els.timbre.value = value;
    if (value === "piano" && !state.samplesReady && !state.samplesPromise) startPreload();
    updateSampleStatus();
    updatePlayLabel();
    if (!state.controller) return;
    var pending = state.controller.setTimbre(value);
    if (!pending || !pending.then) return;
    pending.then(function () {
      state.playing = state.controller ? state.controller.isPlaying() : false;
      updateSampleStatus();
      updatePlayLabel();
      updateTransport();
    }).catch(function () {
      state.playing = false;
      updateSampleStatus();
      updatePlayLabel();
    });
  }

  function togglePlay() {
    if (!state.controller) return;
    if (state.controller.isPlaying()) {
      state.controller.pause();
      state.playing = false;
      updatePlayLabel();
      updateTransport();
      return;
    }
    if (state.timbre === "piano" && !state.samplesReady) {
      if (state.samplesFailed && !state.samplesPromise) startPreload();
      updatePlayLabel();
      updateSampleStatus();
      return;
    }
    pauseGlobalMusic();
    state.controller.play().then(function () {
      state.playing = true;
      updatePlayLabel();
      updateTransport();
    }).catch(function () {
      state.playing = false;
      updatePlayLabel();
      updateSampleStatus();
    });
  }

  function pauseGlobalMusic() {
    try {
      if (window.AlistMusic && window.AlistMusic.isPlaying && window.AlistMusic.isPlaying()) {
        if (window.AlistMusic.pause) window.AlistMusic.pause();
      }
    } catch (error) {}
  }

  function parseRoute() {
    var raw = (window.location.hash || "").replace(/^#\/?/, "");
    if (!raw) return { name: "home" };
    var parts;
    try { parts = raw.split("/").map(decodeURIComponent); } catch (error) { return { name: "home" }; }
    if (parts[0] === "category" && parts[1]) {
      var category = state.categories.find(function (item) { return item.id === parts[1]; });
      if (category) return { name: "category", category: category };
    }
    if (parts[0] === "song" && parts[1]) {
      var track = state.tracksById[parts[1]];
      if (track) return { name: "song", track: track, category: track._category || null };
    }
    return { name: "home" };
  }

  function handleRoute() {
    stopCurrentSong();
    var route = parseRoute();
    state.routeName = route.name;
    state.routeCategory = route.category || null;
    state.routeTrack = route.track || null;
    els.home.hidden = route.name !== "home";
    els.category.hidden = route.name !== "category";
    els.song.hidden = route.name !== "song";
    if (route.name === "home") {
      renderHomeView();
      document.title = t("pageTitle") + " · ALIST";
      scrollPageToTop();
      return;
    }
    if (route.name === "category") {
      renderCategoryView(route.category);
      document.title = getCategoryTitle(route.category) + " · " + t("pageTitle") + " · ALIST";
      scrollPageToTop();
      return;
    }
    state.track = route.track;
    renderSongView(route.track);
    document.title = getTitle(route.track) + " · " + t("pageTitle") + " · ALIST";
    scrollPageToTop();
    var token = state.routeToken;
    loadTrack(route.track).then(function (info) {
      if (token !== state.routeToken || state.routeName !== "song") return;
      state.trackInfo = info;
      fillSongMeta(info);
      recreateController();
      updateSampleStatus();
      updatePlayLabel();
      updateTransport();
      renderSheet(info);
      startScoreLoop();
    }).catch(function () {
      if (token !== state.routeToken) return;
      els.sheetLoading.hidden = false;
      els.sheetLoadingText.textContent = t("loadError");
      els.songMeta.innerHTML = "";
      els.play.disabled = true;
    });
  }

  function refreshLanguage() {
    state.lang = initialLang();
    applyStaticLanguage();
    if (!state.catalog) return;
    handleRoute();
  }

  function bindEvents() {
    els.play.addEventListener("click", togglePlay);
    els.timbre.addEventListener("change", function () {
      setTimbre(els.timbre.value);
    });
    els.restart.addEventListener("click", function () {
      if (!state.controller) return;
      state.playing = false;
      state.controller.stop();
      state.controller.seek(0);
      state.lastAutoMeasure = -1;
      updatePlayLabel();
      updateTransport();
    });
    els.seek.addEventListener("input", function () {
      if (!state.trackInfo || !state.controller) return;
      var value = Number(els.seek.value) / 1000;
      state.controller.seek(value * state.trackInfo.duration);
      state.lastAutoMeasure = -1;
      updateTransport();
    });
    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("alist:lang", refreshLanguage);
    window.addEventListener("resize", function () {
      if (state.routeName !== "song" || !state.trackInfo) return;
      clearTimeout(state.resizeTimer);
      state.resizeTimer = setTimeout(function () {
        if (state.routeName !== "song" || !state.trackInfo) return;
        var width = Math.max(300, Math.floor(els.sheet.clientWidth));
        if (Math.abs(width - state.sheetWidth) > 12) renderSheet(state.trackInfo);
      }, 240);
    });
    document.addEventListener("keydown", function (event) {
      if (state.routeName !== "song") return;
      if (event.key === " " && !/^(INPUT|TEXTAREA|BUTTON|A)$/i.test((event.target && event.target.tagName) || "")) {
        event.preventDefault();
        togglePlay();
      }
    });
  }

  function loadCatalog() {
    fetch("/data/music-library.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("catalog");
        return response.json();
      })
      .then(function (data) {
        state.catalog = data;
        state.categories = (data.categories || []).filter(function (category) { return category && category.id; });
        state.categories.forEach(function (category) {
          (category.tracks || []).forEach(function (track) { track._category = category; });
          (category.tracks || []).forEach(function (track) { state.tracksById[track.id] = track; });
        });
        applyCredit();
        handleRoute();
      })
      .catch(function () {
        els.home.hidden = false;
        els.home.innerHTML = "";
        els.home.appendChild(el("p", "ml-empty", t("loadError")));
      });
  }

  skeleton();
  bindEvents();
  loadCatalog();
})();
