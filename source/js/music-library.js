(function () {
  "use strict";

  var root = document.getElementById("music-library");
  if (!root || window.__alistMusicLibraryLoaded) return;
  window.__alistMusicLibraryLoaded = true;

  var STR = {
    zh: {
      pageTitle: "音乐专栏",
      kicker: "ALIST · MUSIC ROOM",
      lead: "点开一张唱片，让乐谱在耳边亮起来。",
      shelfTitle: "圣诞曲辑",
      shelfNote: "钢琴独奏 · MIDI 乐谱实时演奏",
      count: "{n} 首曲目",
      loading: "正在整理唱片架…",
      empty: "还没有曲目。把 MIDI 放进 source/music/library/ 即可。",
      loadError: "曲目目录没有加载出来，请刷新后再试。",
      open: "打开乐谱",
      nowReading: "正在演奏",
      back: "返回唱片架",
      play: "播放",
      pause: "暂停",
      restart: "从头开始",
      preparation: "正在准备钢琴音色… {percent}%",
      prepared: "钢琴音色已就绪",
      sampleFailed: "钢琴音色加载失败，请刷新后重试。",
      engraving: "正在用代码刻谱…",
      midiDownload: "下载 MIDI",
      pdfDownload: "下载 PDF",
      sourceLink: "乐谱来源",
      credit: "乐谱与 MIDI 来自 Tuneonmusic；钢琴音色来自 VSCO2 Community Edition（via tonejs-instruments，CC BY 3.0）。",
      durationLabel: "时长",
      bpmLabel: "起始速度",
      notesLabel: "音符",
      difficultyLabel: "难度",
      level: "Lv.{n}",
      scoreAria: "可滚动的钢琴五线谱",
      resume: "继续播放",
      pauseAria: "暂停 MIDI 演奏",
      playAria: "播放 MIDI 演奏",
      nowPlaying: "当前音符",
      timeFormat: "{m}:{s}",
      sheetFailed: "乐谱渲染失败，请刷新后重试。"
    },
    en: {
      pageTitle: "Music Room",
      kicker: "ALIST · MUSIC ROOM",
      lead: "Put a record on. Watch the score light up as it plays.",
      shelfTitle: "Christmas Singles",
      shelfNote: "Solo piano · a MIDI score plays live",
      count: "{n} tracks",
      loading: "Sorting the record shelf…",
      empty: "No tracks yet. Drop a MIDI file into source/music/library/.",
      loadError: "The track catalog did not load. Please refresh and try again.",
      open: "Open score",
      nowReading: "Now reading",
      back: "Back to the shelf",
      play: "Play",
      pause: "Pause",
      restart: "Restart",
      preparation: "Preparing piano samples… {percent}%",
      prepared: "Piano samples are ready",
      sampleFailed: "Piano samples failed to load. Please refresh and try again.",
      engraving: "Engraving the score in code…",
      midiDownload: "Download MIDI",
      pdfDownload: "Download PDF",
      sourceLink: "Score source",
      credit: "Scores and MIDI from Tuneonmusic; piano samples from VSCO2 Community Edition (via tonejs-instruments, CC BY 3.0).",
      durationLabel: "Duration",
      bpmLabel: "Tempo",
      notesLabel: "Notes",
      difficultyLabel: "Difficulty",
      level: "Lv.{n}",
      scoreAria: "Scrollable piano grand staff",
      resume: "Resume",
      pauseAria: "Pause MIDI playback",
      playAria: "Play MIDI playback",
      nowPlaying: "Current notes",
      timeFormat: "{m}:{s}",
      sheetFailed: "The score could not be rendered. Please refresh and try again."
    }
  };

  var state = {
    lang: initialLang(),
    catalog: null,
    cards: {},
    parsed: {},
    selected: null,
    trackInfo: null,
    controller: null,
    samplesPromise: null,
    samplesReady: false,
    samplesProgress: 0,
    samplesFailed: false,
    scoreOpen: false,
    rendering: false,
    renderToken: 0,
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

  function skeleton() {
    root.innerHTML =
      '<div class="ml-backdrop" aria-hidden="true"><span>♫</span><span>♪</span><span>♫</span></div>' +
      '<div class="ml-shell">' +
        '<header class="ml-hero">' +
          '<p class="ml-kicker"><span aria-hidden="true">♫</span><span data-ml-i18n="kicker"></span></p>' +
          '<h1 data-ml-i18n="pageTitle"></h1>' +
          '<p class="ml-lead" data-ml-i18n="lead"></p>' +
        '</header>' +
        '<section class="ml-shelf" aria-labelledby="ml-shelf-title">' +
          '<div class="ml-shelf-head"><div><p class="ml-shelf-kicker" data-ml-i18n="shelfNote"></p><h2 id="ml-shelf-title" data-ml-i18n="shelfTitle"></h2></div><span id="ml-count" class="ml-count"></span></div>' +
          '<div id="ml-tracks" class="ml-tracks" role="list"></div>' +
        '</section>' +
        '<p class="ml-credit" data-ml-i18n="credit"></p>' +
      '</div>' +
      '<section id="ml-scoreview" class="ml-scoreview" hidden aria-modal="true" role="dialog">' +
        '<div class="ml-score-shell">' +
          '<header class="ml-score-header">' +
            '<button type="button" id="ml-back" class="ml-back"></button>' +
            '<div class="ml-score-title-block"><p class="ml-kicker"><span aria-hidden="true">♫</span> <span data-ml-i18n="nowReading"></span></p><h2 id="ml-score-title"></h2><p id="ml-score-sub"></p></div>' +
            '<div id="ml-score-tags" class="ml-score-tags"></div>' +
          '</header>' +
          '<div class="ml-score-stage">' +
            '<div class="ml-sheet-frame">' +
              '<div class="ml-sheet-toolbar"><span id="ml-now-notes" class="ml-now-notes"></span><span id="ml-sample-status" class="ml-sample-status"></span></div>' +
              '<div id="ml-sheet-scroll" class="ml-sheet-scroll" tabindex="0">' +
                '<div id="ml-sheet" class="ml-sheet" role="img"></div>' +
                '<div id="ml-sheet-loading" class="ml-sheet-loading"><span aria-hidden="true">♫</span><span data-ml-i18n="engraving"></span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<footer class="ml-transport">' +
            '<button type="button" id="ml-play" class="ml-play"><span id="ml-play-icon" aria-hidden="true">▶</span><span id="ml-play-label"></span></button>' +
            '<button type="button" id="ml-restart" class="ml-restart" aria-label="Restart">↺</button>' +
            '<span id="ml-time-cur" class="ml-time">0:00</span>' +
            '<input type="range" id="ml-seek" class="ml-seek" min="0" max="1000" step="1" value="0" aria-label="Seek">' +
            '<span id="ml-time-dur" class="ml-time">0:00</span>' +
            '<div class="ml-links"><a id="ml-pdf" download></a><a id="ml-midi" download></a><a id="ml-source" target="_blank" rel="noopener noreferrer"></a></div>' +
          '</footer>' +
        '</div>' +
      '</section>';
  }

  function cacheEls() {
    els.tracks = document.getElementById("ml-tracks");
    els.count = document.getElementById("ml-count");
    els.credit = root.querySelector(".ml-credit");
    els.scoreView = document.getElementById("ml-scoreview");
    els.back = document.getElementById("ml-back");
    els.scoreTitle = document.getElementById("ml-score-title");
    els.scoreSub = document.getElementById("ml-score-sub");
    els.scoreTags = document.getElementById("ml-score-tags");
    els.sheet = document.getElementById("ml-sheet");
    els.sheetScroll = document.getElementById("ml-sheet-scroll");
    els.sheetLoading = document.getElementById("ml-sheet-loading");
    els.sampleStatus = document.getElementById("ml-sample-status");
    els.nowNotes = document.getElementById("ml-now-notes");
    els.play = document.getElementById("ml-play");
    els.playIcon = document.getElementById("ml-play-icon");
    els.playLabel = document.getElementById("ml-play-label");
    els.restart = document.getElementById("ml-restart");
    els.timeCur = document.getElementById("ml-time-cur");
    els.timeDur = document.getElementById("ml-time-dur");
    els.seek = document.getElementById("ml-seek");
    els.pdf = document.getElementById("ml-pdf");
    els.midi = document.getElementById("ml-midi");
    els.source = document.getElementById("ml-source");
  }

  function applyStaticLanguage() {
    root.dataset.mlLang = state.lang;
    els.scoreView.dataset.mlLang = state.lang;
    var nodes = root.querySelectorAll("[data-ml-i18n]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute("data-ml-i18n"));
    var scoreNodes = els.scoreView.querySelectorAll("[data-ml-i18n]");
    for (var si = 0; si < scoreNodes.length; si++) scoreNodes[si].textContent = t(scoreNodes[si].getAttribute("data-ml-i18n"));
    document.title = t("pageTitle") + " · ALIST";
    els.back.textContent = "← " + t("back");
    els.restart.setAttribute("aria-label", t("restart"));
    els.seek.setAttribute("aria-label", t("play"));
    els.sheet.setAttribute("aria-label", t("scoreAria"));
    els.credit.textContent = t("credit");
    root.querySelector(".ml-credit").textContent = t("credit");
    updatePlayLabel();
    updateSampleStatus();
    updateScoreHeader();
    updateTransport();
  }

  function coverSvg(track, index) {
    var a = track.accent || "#8a1f26";
    var b = track.accent2 || "#f0c568";
    var gid = "ml-cover-grad-" + index;
    var rid = "ml-cover-glow-" + index;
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
    } else if (motif === "moon") {
      inner =
        '<circle cx="168" cy="120" r="74" fill="' + b + '"/>' +
        '<circle cx="198" cy="98" r="70" fill="' + a + '"/>' +
        '<path d="M30 236c54-28 96-27 137-4 36 20 83 13 123-12v56H30z" fill="#fff" opacity=".82"/>' +
        '<path d="M215 220c13-33 30-33 43 0z" fill="#fff" opacity=".7"/>' +
        '<path d="M92 58l5 12 13 1-10 8 3 13-11-8-12 8 4-13-10-8 13-1z" fill="#fff" opacity=".9"/>' +
        '<circle cx="256" cy="174" r="4" fill="#fff" opacity=".7"/><circle cx="48" cy="108" r="3" fill="#fff" opacity=".6"/>';
    } else if (motif === "bells") {
      inner =
        '<path d="M100 0v62M160 0v42M220 0v62" stroke="' + b + '" stroke-width="5" opacity=".8"/>' +
        '<path d="M100 58c-28 0-43 22-43 52v20l-15 20h116l-15-20v-20c0-30-15-52-43-52z" fill="' + b + '"/>' +
        '<path d="M160 38c-22 0-34 18-34 42v16l-12 17h92l-12-17V80c0-24-12-42-34-42z" fill="#fff" opacity=".82"/>' +
        '<path d="M220 58c-28 0-43 22-43 52v20l-15 20h116l-15-20v-20c0-30-15-52-43-52z" fill="' + b + '"/>' +
        '<circle cx="100" cy="164" r="10" fill="' + b + '"/><circle cx="220" cy="164" r="10" fill="' + b + '"/>' +
        '<path d="M72 215l8 18 19 2-14 12 4 18-17-10-17 10 4-18-14-12 19-2z" fill="#fff" opacity=".75"/>';
    } else if (motif === "star") {
      inner =
        '<path d="M160 44l18 44 47-18-18 46 44 18-44 18 18 46-47-18-18 46-18-46-47 18 18-46-44-18 44-18-18-46 47 18z" fill="' + b + '"/>' +
        '<circle cx="160" cy="140" r="28" fill="#fff" opacity=".28"/>' +
        '<path d="M18 252c42-24 84-24 126-4 46 22 96 21 158-9v57H18z" fill="#fff" opacity=".75"/>' +
        '<circle cx="63" cy="68" r="4" fill="#fff" opacity=".8"/><circle cx="261" cy="84" r="5" fill="#fff" opacity=".7"/><circle cx="260" cy="198" r="3" fill="#fff" opacity=".7"/>';
    } else {
      inner =
        '<path d="M58 168c42-64 90-78 122-42 28-42 82-30 94 12-8 38-42 62-82 54-18 40-64 56-104 38-26-12-42-34-30-62z" fill="' + b + '" opacity=".92"/>' +
        '<path d="M160 85c-22 30-32 66-25 98 11 4 23 4 35-1 11-33 7-67-10-97z" fill="' + a + '"/>' +
        '<circle cx="117" cy="176" r="13" fill="#b72a2f"/><circle cx="147" cy="195" r="10" fill="#b72a2f"/><circle cx="217" cy="154" r="11" fill="#b72a2f"/>' +
        '<path d="M74 208c34 18 75 21 112 6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/>' +
        '<path d="M250 82l6 14 15 2-11 9 4 15-14-8-13 8 4-15-11-9 15-2z" fill="#fff" opacity=".75"/>';
    }
    var lines = "";
    for (var i = 0; i < 5; i++) lines += '<line x1="20" y1="' + (38 + i * 16) + '" x2="300" y2="' + (38 + i * 16) + '" stroke="#fff" stroke-width="1.5" opacity=".13"/>';
    return (
      '<svg viewBox="0 0 320 320" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="#0e1713"/></linearGradient>' +
      '<radialGradient id="' + rid + '" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + b + '" stop-opacity=".9"/><stop offset="1" stop-color="' + b + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="320" height="320" fill="url(#' + gid + ')"/>' +
      '<circle cx="160" cy="160" r="150" fill="url(#' + rid + ')" opacity=".28"/>' +
      '<g>' + lines + '</g>' + inner +
      '<rect x="0" y="0" width="320" height="320" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/>' +
      "</svg>"
    );
  }

  function getTitle(track) {
    return (track.title && (track.title[state.lang] || track.title.zh || track.title.en)) || track.id;
  }

  function getSubtitle(track) {
    return (track.subtitle && (track.subtitle[state.lang] || track.subtitle.zh || track.subtitle.en)) || "";
  }

  function getDifficulty(track) {
    return (track.difficulty && (track.difficulty[state.lang] || track.difficulty.zh || track.difficulty.en)) || "";
  }

  function renderCards() {
    if (!state.catalog) return;
    els.tracks.innerHTML = "";
    state.cards = {};
    state.catalog.tracks.forEach(function (track, index) {
      var button = el("button", "ml-track");
      button.type = "button";
      button.setAttribute("role", "listitem");
      button.style.setProperty("--ml-accent", track.accent || "#8a1f26");
      button.style.setProperty("--ml-accent-2", track.accent2 || "#f0c568");
      var cover = el("span", "ml-cover");
      cover.innerHTML = coverSvg(track, index);
      button.appendChild(cover);

      var badge = el("span", "ml-track-level", "Lv." + (track.level || 1));
      button.appendChild(badge);

      var body = el("span", "ml-track-body");
      body.appendChild(el("span", "ml-track-title", getTitle(track)));
      body.appendChild(el("span", "ml-track-sub", getSubtitle(track)));
      var meta = el("span", "ml-track-meta");
      var diff = el("span", "ml-track-diff", getDifficulty(track));
      var facts = el("span", "ml-track-facts", "—");
      meta.appendChild(diff);
      meta.appendChild(facts);
      body.appendChild(meta);
      body.appendChild(el("span", "ml-track-open", t("open") + " ↦"));
      button.appendChild(body);
      button.addEventListener("click", function () { openScore(track); });
      els.tracks.appendChild(button);
      state.cards[track.id] = { button: button, facts: facts };
      var parsed = state.parsed[track.id];
      if (parsed) updateCardFacts(track.id, parsed);
    });
    els.count.textContent = t("count", { n: state.catalog.tracks.length });
  }

  function updateCardFacts(id, parsed) {
    var card = state.cards[id];
    if (!card) return;
    var bpm = parsed.tempos && parsed.tempos[0] ? Math.round(60000000 / parsed.tempos[0].us) : 0;
    card.facts.textContent = formatTime(parsed.duration) + " · " + bpm + " BPM · " + parsed.notes.length + " ♪";
  }

  function parseAllTracks() {
    var tracks = state.catalog.tracks;
    tracks.forEach(function (track) {
      AlistMidi.load(track.midi).then(function (parsed) {
        state.parsed[track.id] = parsed;
        updateCardFacts(track.id, parsed);
      }).catch(function () {
        var card = state.cards[track.id];
        if (card) card.facts.textContent = "—";
      });
    });
  }

  function applyScoreHeader(track) {
    els.scoreTitle.textContent = getTitle(track);
    els.scoreSub.textContent = getSubtitle(track);
    els.pdf.href = track.pdf || "#";
    els.pdf.download = track.pdf ? track.pdf.split("/").pop() : "";
    els.midi.href = track.midi;
    els.midi.download = track.midi.split("/").pop();
    els.source.href = track.source || "#";
    var parsed = state.parsed[track.id];
    var tags = [];
    tags.push({ text: getDifficulty(track), cls: "ml-tag ml-tag--level" });
    tags.push({ text: t("level", { n: track.level || 1 }), cls: "ml-tag" });
    if (parsed) {
      var bpm = parsed.tempos && parsed.tempos[0] ? Math.round(60000000 / parsed.tempos[0].us) : 0;
      tags.push({ text: bpm + " BPM", cls: "ml-tag" });
      tags.push({ text: formatTime(parsed.duration), cls: "ml-tag" });
    }
    els.scoreTags.innerHTML = "";
    tags.forEach(function (item) {
      var tag = el("span", item.cls, item.text);
      els.scoreTags.appendChild(tag);
    });
    els.pdf.textContent = "↓ " + t("pdfDownload");
    els.midi.textContent = "↓ " + t("midiDownload");
    els.source.textContent = t("sourceLink") + " ↗";
  }

  function updateScoreHeader() {
    if (!state.selected) return;
    applyScoreHeader(state.selected);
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
        reject(new Error("VexFlow failed to load"));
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
    if (!state.selected || (!trackInfo && !state.trackInfo)) return;
    var token = ++state.renderToken;
    state.sheetRendered = false;
    state.lastAutoMeasure = -1;
    els.sheetLoading.hidden = false;
    els.sheet.innerHTML = "";
    ensureVexFlow().then(function (Vex) {
      if (token !== state.renderToken) return;
      var info = trackInfo || state.trackInfo;
      var width = Math.max(320, Math.floor(els.sheetScroll.clientWidth) - 2);
      var perSystem = width >= 1040 ? 4 : width >= 700 ? 3 : 2;
      var model = buildSheetModel(info);
      var totalMeasures = model.measures.length;
      var systems = Math.ceil(totalMeasures / perSystem);
      var twoStaves = model.clefs.length > 1;
      var systemHeight = twoStaves ? 190 : 130;
      var marginX = 8;
      var measureWidth = (width - marginX * 2) / perSystem;
      var height = systems * systemHeight + 22;
      var renderer = new Vex.Renderer(els.sheet, Vex.Renderer.Backends.SVG);
      renderer.resize(width, height);
      var ctx = renderer.getContext();
      if (ctx.setFillStyle) ctx.setFillStyle("#413025");
      if (ctx.setStrokeStyle) ctx.setStrokeStyle("#413025");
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
              noteModels.push({
                id: noteId,
                startTime: item.startTime,
                endTime: item.endTime,
                measureIndex: measureIndex,
                names: item.notes.map(function (note) {
                  var names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
                  return names[note.midi % 12] + (Math.floor(note.midi / 12) - 1);
                })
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
      });
      state.sheetRendered = true;
      state.sheetWidth = width;
      state.sheetInfo = info;
      els.sheetLoading.hidden = true;
      els.sheet.setAttribute("aria-label", t("scoreAria"));
    }).catch(function (error) {
      if (token !== state.renderToken) return;
      els.sheetLoading.hidden = true;
      els.nowNotes.textContent = t("sheetFailed");
    });
  }

  function recreateController() {
    if (state.controller) {
      state.controller.destroy();
      state.controller = null;
    }
    state.controller = AlistMidi.createController(state.trackInfo, {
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
    els.sheetLoading.hidden = true;
  }

  function ensureSamples() {
    if (state.samplesReady) return Promise.resolve();
    if (!state.samplesPromise) {
      state.samplesPromise = AlistMidi.preloadSamples(function (progress) {
        state.samplesProgress = progress;
        updateSampleStatus();
      }).then(function () {
        state.samplesReady = true;
        updateSampleStatus();
      }).catch(function () {
        state.samplesFailed = true;
        updateSampleStatus();
        throw new Error("samples");
      });
    }
    return state.samplesPromise;
  }

  function startPreload() {
    if (state.samplesPromise && !state.samplesReady && !state.samplesFailed) return state.samplesPromise;
    state.samplesFailed = false;
    state.samplesReady = false;
    state.samplesProgress = 0;
    state.samplesPromise = AlistMidi.preloadSamples(function (progress) {
      state.samplesProgress = progress;
      updateSampleStatus();
    }).then(function () {
      state.samplesReady = true;
      state.samplesFailed = false;
      updateSampleStatus();
    }).catch(function () {
      state.samplesFailed = true;
      state.samplesPromise = null;
      updateSampleStatus();
    });
    return state.samplesPromise;
  }

  function updateSampleStatus() {
    if (!els.sampleStatus) return;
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
    els.sampleStatus.textContent = t("preparation", { percent: Math.round(state.samplesProgress * 100) });
  }

  function updatePlayLabel() {
    if (!els.playIcon) return;
    var paused = state.controller && !state.controller.isPlaying();
    els.playIcon.textContent = state.playing ? "Ⅱ" : "▶";
    els.playLabel.textContent = state.playing ? t("pause") : t("play");
    els.play.setAttribute("aria-label", state.playing ? t("pauseAria") : t("playAria"));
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
        active.forEach(function (model) {
          names = names.concat(model.names || []);
        });
        activeNames = t("nowPlaying") + " · " + Array.from(new Set(names)).join(" ");
      }
      var currentMeasure = active.length ? active[0].measureIndex : -1;
      if (currentMeasure >= 0 && currentMeasure !== state.lastAutoMeasure) {
        state.lastAutoMeasure = currentMeasure;
        var target = active[0].el;
        if (target) {
          var rect = target.getBoundingClientRect();
          var frame = els.sheetScroll.getBoundingClientRect();
          var top = els.sheetScroll.scrollTop + (rect.top - frame.top) - frame.height * 0.42;
          els.sheetScroll.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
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

  function scoreLoop() {
    if (!state.scoreOpen) return;
    updateTransport();
    state.rafId = requestAnimationFrame(scoreLoop);
  }

  function openScore(track) {
    if (state.scoreOpen) return;
    state.selected = track;
    state.scoreOpen = true;
    state.trackInfo = state.parsed[track.id] || null;
    state.playing = false;
    els.scoreView.hidden = false;
    document.documentElement.classList.add("ml-score-open");
    root.classList.add("ml-score-active");
    els.sheetLoading.hidden = false;
    els.sheet.innerHTML = "";
    state.lastAutoMeasure = -1;
    state.sheetRendered = false;
    if (!state.trackInfo) {
      AlistMidi.load(track.midi).then(function (parsed) {
        state.parsed[track.id] = parsed;
        state.trackInfo = parsed;
        applyScoreHeader(track);
        recreateController();
        renderSheet(parsed);
      }).catch(function () {
        els.sheetLoading.hidden = true;
        els.nowNotes.textContent = t("loadError");
      });
    } else {
      applyScoreHeader(track);
      recreateController();
    }
    ensureVexFlow().then(function () {
      if (state.scoreOpen && state.selected === track) {
        applyScoreHeader(track);
        renderSheet(state.trackInfo);
      }
    }).catch(function () {
      els.sheetLoading.hidden = true;
      els.nowNotes.textContent = t("sheetFailed");
    });
    if (!state.samplesPromise) startPreload();
    updatePlayLabel();
    updateTransport();
    els.back.focus({ preventScroll: true });
    if (!state.rafId) scoreLoop();
    els.sheetScroll.scrollTop = 0;
  }

  function closeScore() {
    if (!state.scoreOpen) return;
    if (state.controller) {
      state.controller.stop();
      state.controller.destroy();
      state.controller = null;
    }
    state.playing = false;
    state.scoreOpen = false;
    cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    els.scoreView.hidden = true;
    document.documentElement.classList.remove("ml-score-open");
    root.classList.remove("ml-score-active");
    state.noteModels.forEach(function (model) {
      if (model.el) model.el.classList.remove("is-lit");
    });
    state.litIds = {};
    els.sheet.scrollTop = 0;
    var selectedId = state.selected && state.selected.id;
    var previousCard = selectedId && state.cards[selectedId] ? state.cards[selectedId].button : null;
    if (previousCard) previousCard.focus({ preventScroll: true });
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
    if (!state.samplesReady) {
      if (state.samplesFailed || !state.samplesPromise) startPreload();
      updateSampleStatus();
    }
    AlistMusicPause();
    state.controller.play().then(function () {
      state.samplesReady = true;
      state.samplesFailed = false;
      updateSampleStatus();
      state.playing = true;
      updatePlayLabel();
      updateTransport();
    }).catch(function () {
      state.playing = false;
      updatePlayLabel();
      updateSampleStatus();
    });
  }

  function AlistMusicPause() {
    try {
      if (window.AlistMusic && window.AlistMusic.isPlaying && window.AlistMusic.isPlaying()) {
        if (window.AlistMusic.pause) window.AlistMusic.pause();
      }
    } catch (error) {}
  }

  function bindEvents() {
    els.back.addEventListener("click", closeScore);
    els.play.addEventListener("click", togglePlay);
    els.restart.addEventListener("click", function () {
      if (!state.controller) return;
      state.playing = false;
      state.controller.stop();
      state.controller.seek(0);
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
    window.addEventListener("alist:lang", function () {
      state.lang = initialLang();
      applyStaticLanguage();
      if (state.catalog) renderCards();
      if (state.scoreOpen) renderSheet(state.trackInfo);
    });
    window.addEventListener("resize", function () {
      if (!state.scoreOpen) return;
      clearTimeout(state.resizeTimer);
      state.resizeTimer = setTimeout(function () {
        if (!state.scoreOpen || !state.trackInfo) return;
        var width = Math.max(320, Math.floor(els.sheetScroll.clientWidth) - 2);
        if (Math.abs(width - state.sheetWidth) > 12) renderSheet(state.trackInfo);
      }, 260);
    });
    document.addEventListener("keydown", function (event) {
      if (!state.scoreOpen) return;
      if (event.key === "Escape") {
        closeScore();
        return;
      }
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
        renderCards();
        parseAllTracks();
      })
      .catch(function () {
        els.tracks.appendChild(el("p", "ml-empty", t("loadError")));
      });
  }

  skeleton();
  cacheEls();
  document.body.appendChild(els.scoreView);
  applyStaticLanguage();
  bindEvents();
  loadCatalog();
  startPreload();
})();
