(function () {
  "use strict";

  if (window.__alistCalendarLoaded) return;
  window.__alistCalendarLoaded = true;

  var root = document.getElementById("festival-calendar");
  if (!root) return;

  var lib = window.solarLunar && window.solarLunar.default ? window.solarLunar.default : window.solarLunar;
  if (!lib || typeof lib.solar2lunar !== "function") {
    root.innerHTML = '<div class="cal-loading">日历暂时没有加载出来，请刷新后再试。</div>';
    return;
  }

  var SOLAR_FESTIVALS = {
    "1-1": "元旦",
    "2-14": "情人节",
    "3-8": "妇女节",
    "3-12": "植树节",
    "3-15": "消费者权益日",
    "4-1": "愚人节",
    "5-1": "劳动节",
    "5-4": "青年节",
    "6-1": "儿童节",
    "7-1": "建党节",
    "8-1": "建军节",
    "9-10": "教师节",
    "10-1": "国庆节",
    "10-31": "万圣节",
    "12-24": "平安夜",
    "12-25": "圣诞节"
  };

  var LUNAR_FESTIVALS = {
    "1-1": "春节",
    "1-15": "元宵节",
    "2-2": "龙抬头",
    "5-5": "端午节",
    "7-7": "七夕节",
    "8-15": "中秋节",
    "9-9": "重阳节",
    "12-8": "腊八节",
    "12-23": "小年"
  };

  var WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
  var WEEKDAY_NAMES = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"];
  var cache = Object.create(null);
  var state = {};
  var els = {};

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function dateKey(parts) {
    return parts.y + "-" + pad(parts.m) + "-" + pad(parts.d);
  }

  function parseKey(key) {
    var parts = key.split("-");
    return { y: Number(parts[0]), m: Number(parts[1]), d: Number(parts[2]) };
  }

  function utcDate(parts) {
    return new Date(Date.UTC(parts.y, parts.m - 1, parts.d));
  }

  function partsOf(date) {
    return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function weekdayMon0(y, m, d) {
    return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  }

  function addDays(date, days) {
    return new Date(date.getTime() + days * 86400000);
  }

  function addYearsClamped(date, years) {
    var parts = partsOf(date);
    var y = parts.y + years;
    return new Date(Date.UTC(y, parts.m - 1, Math.min(parts.d, daysInMonth(y, parts.m))));
  }

  function monthIndex(parts) {
    return parts.y * 12 + parts.m - 1;
  }

  function todayParts() {
    // The blog and its festivals follow China Standard Time (UTC+8, no DST).
    var shifted = new Date(Date.now() + 8 * 3600000);
    return { y: shifted.getUTCFullYear(), m: shifted.getUTCMonth() + 1, d: shifted.getUTCDate() };
  }

  function floatingSolarFestivals(y, m, d, weekDay) {
    var names = [];
    if (m === 5 && weekDay === 6 && d >= 8 && d <= 14) names.push("母亲节");
    if (m === 6 && weekDay === 6 && d >= 15 && d <= 21) names.push("父亲节");
    if (m === 11 && weekDay === 3 && d >= 22 && d <= 28) names.push("感恩节");
    return names;
  }

  function getInfo(y, m, d) {
    var key = y + "-" + pad(m) + "-" + pad(d);
    if (cache[key]) return cache[key];
    var lunar = lib.solar2lunar(y, m, d);
    if (!lunar || lunar === -1) return null;

    var events = [];
    var solarKey = m + "-" + d;
    if (SOLAR_FESTIVALS[solarKey]) events.push(SOLAR_FESTIVALS[solarKey]);
    events = events.concat(floatingSolarFestivals(y, m, d, weekdayMon0(y, m, d)));

    if (!lunar.isLeap) {
      var lunarKey = lunar.lMonth + "-" + lunar.lDay;
      if (LUNAR_FESTIVALS[lunarKey]) events.push(LUNAR_FESTIVALS[lunarKey]);
    }
    if (lunar.isTerm && lunar.term === "清明") events.push("清明节");

    if (!lunar.isLeap) {
      var next = addDays(utcDate({ y: y, m: m, d: d }), 1);
      var nextLunar = lib.solar2lunar(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
      if (nextLunar && !nextLunar.isLeap && nextLunar.lMonth === 1 && nextLunar.lDay === 1) events.push("除夕");
    }

    var unique = [];
    for (var i = 0; i < events.length; i++) {
      if (unique.indexOf(events[i]) === -1) unique.push(events[i]);
    }

    var info = {
      lunar: lunar,
      events: unique,
      term: lunar.isTerm ? lunar.term : ""
    };
    cache[key] = info;
    return info;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function firstValidInMonth(y, m) {
    var first = new Date(Date.UTC(y, m - 1, 1));
    var last = new Date(Date.UTC(y, m, 0));
    var candidate = first < startDate ? startDate : first;
    var finalDate = candidate > endDate ? endDate : candidate;
    return partsOf(finalDate > last ? last : finalDate);
  }

  function setup() {
    var weekHtml = "";
    for (var i = 0; i < WEEKDAYS.length; i++) {
      weekHtml += '<span class="cal-weekday' + (i >= 5 ? " is-weekend" : "") + '">' + WEEKDAYS[i] + "</span>";
    }
    root.innerHTML =
      '<div class="cal-head">' +
        '<p class="cal-kicker">ALIST · CALENDAR</p>' +
        '<p class="cal-lead">公历与农历并排，把节日标在它们真正落在的那一天。只推算昨天到三年后的日期。</p>' +
      "</div>" +
      '<section class="cal-board" aria-label="月历">' +
        '<div class="cal-toolbar">' +
          '<button class="cal-nav" type="button" id="cal-prev" aria-label="上个月">‹</button>' +
          '<div class="cal-heading"><h2 id="cal-month-label"></h2><p id="cal-lunar-label"></p></div>' +
          '<button class="cal-nav" type="button" id="cal-next" aria-label="下个月">›</button>' +
          '<button class="cal-today" type="button" id="cal-today">回到今天</button>' +
        "</div>" +
        '<div class="cal-weekdays" aria-hidden="true">' + weekHtml + "</div>" +
        '<div id="cal-grid" class="cal-grid"></div>' +
      "</section>" +
      '<section id="cal-detail" class="cal-detail" aria-live="polite"></section>' +
      '<p class="cal-foot" id="cal-range-note"></p>';

    els.monthLabel = document.getElementById("cal-month-label");
    els.lunarLabel = document.getElementById("cal-lunar-label");
    els.prev = document.getElementById("cal-prev");
    els.next = document.getElementById("cal-next");
    els.today = document.getElementById("cal-today");
    els.grid = document.getElementById("cal-grid");
    els.detail = document.getElementById("cal-detail");
    els.rangeNote = document.getElementById("cal-range-note");

    els.prev.addEventListener("click", function () {
      if (els.prev.disabled) return;
      var target = { y: state.y, m: state.m - 1 };
      if (target.m < 1) {
        target.m = 12;
        target.y--;
      }
      state.y = target.y;
      state.m = target.m;
      state.selected = dateKey(firstValidInMonth(state.y, state.m));
      render();
    });

    els.next.addEventListener("click", function () {
      if (els.next.disabled) return;
      var target = { y: state.y, m: state.m + 1 };
      if (target.m > 12) {
        target.m = 1;
        target.y++;
      }
      state.y = target.y;
      state.m = target.m;
      state.selected = dateKey(firstValidInMonth(state.y, state.m));
      render();
    });

    els.today.addEventListener("click", function () {
      state.y = today.y;
      state.m = today.m;
      state.selected = dateKey(today);
      render();
    });

    els.grid.addEventListener("click", function (event) {
      var button = event.target.closest ? event.target.closest("button[data-date]") : null;
      if (!button) return;
      state.selected = button.getAttribute("data-date");
      render();
      var selected = els.grid.querySelector('button[data-date="' + state.selected + '"]');
      if (selected) selected.focus({ preventScroll: true });
    });
  }

  function renderGrid() {
    var fragment = document.createDocumentFragment();
    var offset = weekdayMon0(state.y, state.m, 1);
    var total = daysInMonth(state.y, state.m);
    var selectedParts = parseKey(state.selected);
    var selectedHere = selectedParts.y === state.y && selectedParts.m === state.m;

    for (var i = 0; i < offset; i++) {
      var blank = el("span", "cal-day cal-day--blank");
      blank.setAttribute("aria-hidden", "true");
      fragment.appendChild(blank);
    }

    for (var day = 1; day <= total; day++) {
      var parts = { y: state.y, m: state.m, d: day };
      var date = utcDate(parts);
      var inRange = date >= startDate && date <= endDate;
      var weekDay = weekdayMon0(state.y, state.m, day);

      if (!inRange) {
        var outside = el("span", "cal-day cal-day--outside");
        outside.setAttribute("aria-hidden", "true");
        outside.appendChild(el("span", "cal-day-num", String(day)));
        outside.appendChild(el("span", "cal-lunar", "—"));
        fragment.appendChild(outside);
        continue;
      }

      var info = getInfo(state.y, state.m, day);
      if (!info) continue;
      var lunar = info.lunar;
      var button = el("button", "cal-day");
      button.type = "button";
      button.setAttribute("data-date", dateKey(parts));
      button.setAttribute("aria-pressed", selectedHere && day === selectedParts.d ? "true" : "false");
      if (date.getTime() === todayDate.getTime()) {
        button.classList.add("is-today");
        button.setAttribute("aria-current", "date");
      }
      if (selectedHere && day === selectedParts.d) button.classList.add("is-selected");
      if (weekDay >= 5) button.classList.add("is-weekend");
      if (info.events.length || info.term) button.classList.add("has-festival");

      var label = state.y + "年" + state.m + "月" + day + "日，" + WEEKDAY_NAMES[weekDay] +
        "，农历" + lunar.gzYear + "年" + lunar.monthCn + lunar.dayCn;
      if (info.events.length) label += "，节日：" + info.events.join("、");
      if (info.term) label += "，节气：" + info.term;
      button.setAttribute("aria-label", label);

      button.appendChild(el("span", "cal-day-num", String(day)));
      button.appendChild(el("span", "cal-lunar" + (lunar.lDay === 1 ? " is-first" : ""), lunar.lDay === 1 ? lunar.monthCn : lunar.dayCn));

      if (info.events.length) {
        var events = el("span", "cal-events");
        var visible = Math.min(2, info.events.length);
        for (var e = 0; e < visible; e++) events.appendChild(el("span", "cal-event", info.events[e]));
        if (info.events.length > visible) events.appendChild(el("span", "cal-more", "+" + (info.events.length - visible)));
        button.appendChild(events);
      }
      fragment.appendChild(button);
    }

    while ((offset + total) % 7 !== 0) {
      var endBlank = el("span", "cal-day cal-day--blank");
      endBlank.setAttribute("aria-hidden", "true");
      fragment.appendChild(endBlank);
      offset++;
    }

    els.grid.innerHTML = "";
    els.grid.appendChild(fragment);
  }

  function renderDetail() {
    var parts = parseKey(state.selected);
    var info = getInfo(parts.y, parts.m, parts.d);
    els.detail.innerHTML = "";
    if (!info) return;
    var weekDay = weekdayMon0(parts.y, parts.m, parts.d);
    var dateLine = el("p", "cal-detail-date", parts.y + "年" + parts.m + "月" + parts.d + "日 · " + WEEKDAY_NAMES[weekDay]);
    var lunarLine = el("p", "cal-detail-lunar", "农历" + info.lunar.gzYear + "年" + info.lunar.monthCn + info.lunar.dayCn);
    els.detail.appendChild(dateLine);
    els.detail.appendChild(lunarLine);

    var row = el("div", "cal-detail-events");
    if (info.events.length) {
      for (var i = 0; i < info.events.length; i++) row.appendChild(el("span", "cal-detail-event", info.events[i]));
    } else {
      row.appendChild(el("span", "cal-detail-empty", "这一天没有收录节日。"));
    }
    if (info.term && info.events.indexOf("清明节") === -1) {
      row.appendChild(el("span", "cal-detail-term", "节气：" + info.term));
    }
    els.detail.appendChild(row);
  }

  function render() {
    els.monthLabel.textContent = state.y + "年" + state.m + "月";
    var midInfo = getInfo(state.y, state.m, Math.min(15, daysInMonth(state.y, state.m)));
    els.lunarLabel.textContent = midInfo ? "农历" + midInfo.lunar.gzYear + "年" + midInfo.lunar.monthCn : "";
    els.prev.disabled = monthIndex({ y: state.y, m: state.m }) <= monthIndex(start);
    els.next.disabled = monthIndex({ y: state.y, m: state.m }) >= monthIndex(end);
    renderGrid();
    renderDetail();
  }

  var today = todayParts();
  var todayDate = utcDate(today);
  var startDate = addDays(todayDate, -1);
  var endDate = addYearsClamped(todayDate, 3);
  var start = partsOf(startDate);
  var end = partsOf(endDate);
  state = { y: today.y, m: today.m, selected: dateKey(today) };
  setup();
  els.rangeNote.textContent = "推算范围：" + start.y + "年" + start.m + "月" + start.d + "日 — " + end.y + "年" + end.m + "月" + end.d +
    "日。以北京时间（UTC+8）为准；农历闰月会自动处理，不包含法定节假日与调休安排。";

  render();
})();
